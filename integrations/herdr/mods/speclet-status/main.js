import { View, div, image } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { checking, closeOverlay, exec, focused, openOverlay, panes, props, readTextFile, setShared, shared, spaces, theme } from "herdr";
import { isLegacyListUsage, nextTaskLabel, progressForChange, projectKey, statusFromResult } from "./status.js";
import { closeLegacyOverlay, taskDetailsOverlaySpec } from "./overlay.js";
import { parseTasks } from "./tasks.js";
import { parseRequirements } from "./requirements.js";
import { errorMessage, LOCALE_KEY, messageError, normalizeLocale, translate } from "./i18n.js";
import { changeIconAsset, displayTitle } from "./change-card.js";
import { mascotAsset, taskCardSummary, taskStatusAsset, toggleRequirements } from "./task-cards.js";

const HAS_SPECLET = 'dir=$(pwd -P) || exit 2; while :; do if [ -e "$dir/speclet" ] || [ -L "$dir/speclet" ]; then exit 0; fi; parent=${dir%/*}; [ -n "$parent" ] || parent=/; [ "$parent" != "$dir" ] || exit 1; dir=$parent; done';

function currentProject() {
  const space = spaces().find((entry) => entry.active);
  const focus = focused();
  const pane = focus?.pane ? panes().find((entry) => entry.pane === focus.pane) : null;
  const tabs = new Set(space?.tabs.map((tab) => tab.id) ?? []);
  const firstPane = panes().find((entry) => tabs.has(entry.tab) && entry.cwd);
  return {
    cwd: pane?.cwd || focus?.cwd || firstPane?.cwd || space?.folder || null,
    on: space?.machine ?? null,
  };
}

function projectName(cwd) {
  return cwd?.split(/[\\/]/).filter(Boolean).at(-1) ?? cwd ?? "";
}

export default class SpecletStatus extends View {
  init(_props, cx) {
    const properties = props();
    if (properties?.view === "tasks") {
      this.taskDetails = properties;
      this.taskState = { kind: "loading" };
      this.requirementsExpanded = false;
      this.loadTasks(cx);
      return;
    }
    this.legacyOverlay = closeLegacyOverlay(properties, closeOverlay);
    if (this.legacyOverlay) return;
    this.project = currentProject();
    this.projectId = projectKey(this.project);
    this.requestId = 0;
    this.state = this.project.cwd ? { kind: "loading" } : { kind: "no-project" };
    if (!checking()) {
      this.refresh(cx);
      cx.timer.every(10000, (cx) => {
        if (!this.followProject(cx) && this.project.cwd) this.refresh(cx);
      });
    }
  }

  followProject(cx) {
    const next = currentProject();
    const nextId = projectKey(next);
    if (nextId === this.projectId) return false;
    this.project = next;
    this.projectId = nextId;
    this.state = next.cwd ? { kind: "loading" } : { kind: "no-project" };
    this.refresh(cx);
    return true;
  }

  loadTasks(cx) {
    const { cwd, on, changeName } = this.taskDetails;
    let locale = normalizeLocale(shared(LOCALE_KEY));
    if (typeof cwd !== "string" || cwd.length === 0
      || typeof changeName !== "string" || changeName.length === 0
      || changeName === "." || changeName === ".." || /[\\/]/.test(changeName)) {
      this.taskState = { kind: "error", message: translate(locale, "invalidTaskPath") };
      return;
    }
    const root = cwd.replace(/[\\/]+$/, "");
    const file = `${root}/speclet/changes/${changeName}/tasks.md`;
    cx.spawn(async (cx) => {
      try {
        const options = { cwd, on, timeout: 5000 };
        const [taskMarkdown, proposal, specFiles] = await Promise.all([
          readTextFile(file, { on }),
          readTextFile(`${root}/speclet/changes/${changeName}/proposal.md`, { on }).catch(() => null),
          exec("sh", [
            "-c",
            'for file in "speclet/changes/$1/specs/"*/spec.md; do [ -f "$file" ] || continue; printf "%s\\n" "$file"; done',
            "sh",
            changeName,
          ],
          options),
        ]);
        if (taskMarkdown === null) throw messageError("tasksFileMissing");
        if (specFiles.code !== 0) {
          throw messageError("listSpecsFailed", {
            code: specFiles.code,
            detail: specFiles.stderr.trim().split("\n")[0] || "",
          });
        }
        const tasks = parseTasks(taskMarkdown);
        const paths = specFiles.stdout.trim() ? specFiles.stdout.trim().split(/\r?\n/) : [];
        const requirementGroups = await Promise.all(paths.map(async (relativePath) => {
          const match = /^speclet\/changes\/[^/]+\/specs\/([^/]+)\/spec\.md$/.exec(relativePath);
          if (!match) throw messageError("invalidSpecPath", { path: relativePath });
          const markdown = await readTextFile(`${root}/${relativePath}`, { on });
          if (markdown === null) throw messageError("specFileMissing", { path: relativePath });
          return parseRequirements(markdown, match[1]);
        }));
        this.taskState = {
          kind: "details",
          proposal,
          tasks,
          requirements: requirementGroups.flat(),
          summary: taskCardSummary(tasks),
        };
      } catch (error) {
        locale = normalizeLocale(shared(LOCALE_KEY));
        this.taskState = { kind: "error", message: errorMessage(error, locale) };
      }
      cx.notify();
    });
  }

  refresh(cx) {
    const project = this.project;
    const id = projectKey(project);
    const requestId = ++this.requestId;
    if (!project.cwd) {
      this.state = { kind: "no-project" };
      cx.notify();
      return;
    }
    cx.spawn(async (cx) => {
      let next;
      const options = { cwd: project.cwd, on: project.on, timeout: 5000 };
      try {
        const directory = await exec("sh", ["-c", HAS_SPECLET], options);
        if (directory.code === 1) {
          next = statusFromResult({ initialized: false });
        } else if (directory.code !== 0) {
          next = {
            kind: "cli-error",
            message: directory.stderr.trim().split("\n")[0]
              || translate(normalizeLocale(shared(LOCALE_KEY)), "checkSpecletDirFailed", { code: directory.code }),
          };
        } else {
          let result = await exec("speclet", ["change", "list", "--json", "--with-next-task"], options);
          if (isLegacyListUsage(result)) {
            result = await exec("speclet", ["change", "list", "--json"], options);
          }
          next = statusFromResult({ initialized: true, result });
          if (next.kind === "changes") {
            const proposals = await Promise.all(next.changes.map(({ name }) =>
              readTextFile(`${project.cwd.replace(/[\\/]+$/, "")}/speclet/changes/${name}/proposal.md`, { on: project.on })
                .catch(() => null),
            ));
            next = {
              ...next,
              changes: next.changes.map((change, index) => ({ ...change, proposal: proposals[index] })),
            };
          }
        }
      } catch (error) {
        next = statusFromResult({ initialized: true, error });
      }
      if (requestId !== this.requestId || id !== projectKey(currentProject())) return;
      this.state = next;
      cx.notify();
    });
  }

  render(cx) {
    if (this.legacyOverlay) return div();
    if (this.taskDetails) return this.renderTaskDetails();
    this.followProject(cx);
    const t = theme();
    const locale = normalizeLocale(shared(LOCALE_KEY));
    const state = this.state;
    const changeCard = (change) => {
      const progress = progressForChange(change);
      const title = displayTitle(change.proposal, locale, change.name);
      return v_flex()
        .id(`change-${change.name}`)
        .cursor_pointer()
        .on_click(() => openOverlay(taskDetailsOverlaySpec({
          cwd: this.project.cwd,
          on: this.project.on,
          changeName: change.name,
        })))
        .gap(6)
        .px(8)
        .py(7)
        .rounded(5)
        .child(
          h_flex()
            .items_center()
            .gap(8)
            .child(image(changeIconAsset()).flex_none().w(18).h(18))
            .child(
              v_flex()
                .flex_1()
                .min_w_0()
                .gap(2)
                .child(div().min_w_0().truncate().child(title))
                .when(title !== change.name, (details) =>
                  details.child(div().min_w_0().truncate().text_size(10).text_color(t.muted).child(change.name)),
                ),
            )
            .child(div().flex_none().text_color(t.muted).child(`${change.done}/${change.total}`)),
        )
        .child(div().min_w_0().text_size(11).text_color(t.muted).child(nextTaskLabel(change, locale)))
        .child(
          div()
            .w_full()
            .h(4)
            .rounded_full()
            .overflow_hidden()
            .bg(t.border)
            .when(progress.ratio !== null, (track) =>
              track.child(
                div()
                  .h_full()
                  .w(`${progress.ratio * 100}%`)
                  .bg(t[progress.color]),
              ),
            ),
        );
    };
    const message = state.kind === "cli-error"
      ? state.message
      : translate(locale, {
        loading: "loadingStatus",
        "no-project": "noProject",
        uninitialized: "uninitialized",
        "missing-cli": "missingCli",
        "invalid-json": "invalidJson",
        empty: "emptyStatus",
      }[state.kind] ?? "loadFailure");
    const languageOption = (target, label) =>
      div()
        .id(`locale-${target}`)
        .px(4)
        .py(4)
        .rounded(4)
        .cursor_pointer()
        .bg(locale === target ? t.hover : t.popover)
        .on_click(() => setShared(LOCALE_KEY, target))
        .child(label);

    return v_flex()
      .size_full()
      .bg(t.popover)
      .text_color(t.foreground)
      .text_size(13)
      .p(10)
      .gap(8)
      .child(
        h_flex()
          .flex_none()
          .items_center()
          .gap(8)
          .child(v_flex().flex_1().child(div().font_semibold().child(translate(locale, "statusTitle"))).child(
            div().text_size(11).text_color(t.muted).child(projectName(this.project.cwd)),
          ))
          .child(
            h_flex()
              .items_center()
              .gap(2)
              .child(languageOption("en", "EN"))
              .child(languageOption("zh-TW", "繁中")),
          )
      )
      .child(
        v_flex()
          .id("speclet-status-body")
          .flex_1()
          .min_h(0)
          .overflow_y_scrollbar()
          .gap(4)
          .when(state.kind === "changes", (el) =>
            el.children(state.changes.map(changeCard)),
          )
          .when(state.kind !== "changes", (el) =>
            el.child(div().text_color(state.kind === "cli-error" ? t.blocked : t.muted).child(message ?? translate(locale, "loadFailure"))),
          ),
      );
  }

  renderTaskDetails() {
    const t = theme();
    const locale = normalizeLocale(shared(LOCALE_KEY));
    const state = this.taskState;
    const message = state.kind === "loading" ? translate(locale, "loadingTasks") : state.message;
    const title = state.kind === "details"
      ? displayTitle(state.proposal, locale, this.taskDetails.changeName)
      : this.taskDetails.changeName;
    const summary = state.kind === "details" ? state.summary : null;

    return v_flex()
      .size_full()
      .bg(t.popover)
      .text_color(t.foreground)
      .text_size(13)
      .p(12)
      .gap(8)
      .child(
        h_flex()
          .flex_none()
          .items_center()
          .gap(8)
          .child(div().flex_1().min_w_0().truncate().font_semibold().child(this.taskDetails.changeName))
          .child(
            div()
              .px(8)
              .py(5)
              .rounded(5)
              .cursor_pointer()
              .hover((style) => style.bg(t.hover))
              .on_click(() => {
                if (typeof this.taskDetails.overlay === "string") closeOverlay(this.taskDetails.overlay);
              })
              .child(translate(locale, "close")),
          ),
      )
      .when(state.kind === "details", (el) =>
        el.child(
          v_flex()
            .id("speclet-task-card-summary")
            .flex_none()
            .gap(8)
            .p(10)
            .rounded(8)
            .bg(t.hover)
            .child(
              h_flex()
                .items_center()
                .gap(10)
                .child(image(mascotAsset(summary.state)).w(56).h(56))
                .child(
                  v_flex()
                    .flex_1()
                    .min_w_0()
                    .gap(4)
                    .child(div().font_semibold().truncate().child(title))
                    .child(div().text_size(11).text_color(t.muted).truncate().child(this.taskDetails.changeName))
                    .child(div().text_size(12).text_color(t.muted).child(`${summary.done}/${summary.total} ${translate(locale, "tasksTitle")}`)),
                ),
            )
            .child(
              div()
                .w_full()
                .h(5)
                .rounded_full()
                .overflow_hidden()
                .bg(t.border)
                .when(summary.total > 0, (track) =>
                  track.child(
                    div()
                      .h_full()
                      .w(`${summary.done / summary.total * 100}%`)
                      .bg(t[summary.state === "complete" ? "done" : summary.state === "working" ? "working" : "muted"]),
                  ),
                ),
            ),
        ).child(
          v_flex()
            .id("speclet-task-details-list")
            .flex_1()
            .min_h(0)
            .overflow_y_scrollbar()
            .gap(6)
            .child(div().font_semibold().child(translate(locale, "tasksTitle")))
            .when(state.tasks.length === 0, (list) =>
              list.child(div().text_color(t.muted).child(translate(locale, "noTasks"))),
            )
            .children(state.tasks.map((task) =>
              h_flex()
                .id(`task-${task.id}`)
                .items_start()
                .gap(8)
                .px(8)
                .py(7)
                .rounded(6)
                .bg(t.hover)
                .child(image(taskStatusAsset(task.done)).flex_none().w(18).h(18))
                .child(div().flex_none().text_size(11).text_color(t.muted).child(task.id))
                .child(div().flex_1().min_w_0().child(task.text)),
            ))
            .child(
              h_flex()
                .id("speclet-requirements-toggle")
                .items_center()
                .gap(8)
                .px(8)
                .py(7)
                .rounded(6)
                .bg(t.hover)
                .cursor_pointer()
                .on_click((_event, eventCx) => toggleRequirements(this, eventCx))
                .child(div().flex_1().font_semibold().child(translate(locale, "requirementsTitle")))
                .child(div().text_color(t.muted).child(this.requirementsExpanded ? "▾" : "▸")),
            )
            .when(this.requirementsExpanded && state.requirements.length === 0, (list) =>
              list.child(div().px(8).text_color(t.muted).child(translate(locale, "noRequirements"))),
            )
            .when(this.requirementsExpanded, (list) =>
              list.children(state.requirements.map((requirement, index) =>
                v_flex()
                  .id(`requirement-${index}`)
                  .gap(4)
                  .px(8)
                  .py(6)
                  .rounded(5)
                  .child(
                    h_flex()
                      .items_center()
                      .gap(8)
                      .child(div().flex_1().min_w_0().text_color(t.muted).child(requirement.capability))
                      .child(div().flex_none().text_color(t.muted).child(requirement.operation)),
                  )
                  .child(div().font_semibold().child(requirement.title))
                  .children(requirement.body.split(/\r?\n/).map((line, lineIndex) =>
                    div().id(`requirement-${index}-line-${lineIndex}`).child(line),
                  )),
              )),
            ),
        ),
      )
      .when(state.kind !== "details", (el) =>
        el.child(div().text_color(state.kind === "error" ? t.blocked : t.muted).child(message ?? translate(locale, "loadFailure"))),
      );
  }
}
