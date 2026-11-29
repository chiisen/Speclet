import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { checking, closeOverlay, exec, focused, openOverlay, panes, props, readTextFile, spaces, theme } from "herdr";
import { progressForChange, projectKey, statusFromResult } from "./status.js";
import { closeLegacyOverlay, taskDetailsOverlaySpec } from "./overlay.js";
import { parseTasks } from "./tasks.js";
import { parseRequirements } from "./requirements.js";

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
    if (typeof cwd !== "string" || cwd.length === 0
      || typeof changeName !== "string" || changeName.length === 0
      || changeName === "." || changeName === ".." || /[\\/]/.test(changeName)) {
      this.taskState = { kind: "error", message: "無法辨識這個變更的任務檔路徑。" };
      return;
    }
    const root = cwd.replace(/[\\/]+$/, "");
    const file = `${root}/speclet/changes/${changeName}/tasks.md`;
    cx.spawn(async (cx) => {
      try {
        const options = { cwd, on, timeout: 5000 };
        const [taskMarkdown, specFiles] = await Promise.all([
          readTextFile(file, { on }),
          exec("sh", [
            "-c",
            'for file in "speclet/changes/$1/specs/"*/spec.md; do [ -f "$file" ] || continue; printf "%s\\n" "$file"; done',
            "sh",
            changeName,
          ],
          options),
        ]);
        if (taskMarkdown === null) throw new Error("找不到這個變更的 tasks.md。");
        if (specFiles.code !== 0) {
          throw new Error(specFiles.stderr.trim().split("\n")[0] || `列舉規格差異結束碼 ${specFiles.code}`);
        }
        const tasks = parseTasks(taskMarkdown);
        const paths = specFiles.stdout.trim() ? specFiles.stdout.trim().split(/\r?\n/) : [];
        const requirementGroups = await Promise.all(paths.map(async (relativePath) => {
          const match = /^speclet\/changes\/[^/]+\/specs\/([^/]+)\/spec\.md$/.exec(relativePath);
          if (!match) throw new Error(`無法辨認規格差異路徑：${relativePath}`);
          const markdown = await readTextFile(`${root}/${relativePath}`, { on });
          if (markdown === null) throw new Error(`找不到規格差異檔：${relativePath}`);
          return parseRequirements(markdown, match[1]);
        }));
        this.taskState = {
          kind: "details",
          tasks,
          requirements: requirementGroups.flat(),
        };
      } catch (error) {
        this.taskState = { kind: "error", message: String(error?.message ?? error) };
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
          next = { kind: "cli-error", message: directory.stderr.trim().split("\n")[0] || `檢查 speclet/ 結束碼 ${directory.code}` };
        } else {
          const result = await exec("speclet", ["change", "list", "--json"], options);
          next = statusFromResult({ initialized: true, result });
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
    const state = this.state;
    const changeCard = (change) => {
      const progress = progressForChange(change);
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
            .child(div().flex_1().min_w_0().truncate().child(change.name))
            .child(div().flex_none().text_color(t.muted).child(`${change.done}/${change.total}`)),
        )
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
    const message = {
      loading: "讀取 Speclet 任務狀態…",
      "no-project": "目前沒有可讀取的 Herdr 專案。",
      uninitialized: "這個專案尚未初始化 Speclet。請在專案根目錄執行 speclet init。",
      "missing-cli": "找不到 speclet 可執行檔。請依 Speclet README 安裝 CLI，並確認 Herdr 可從 PATH 執行 speclet。",
      "invalid-json": "Speclet CLI 回傳的 JSON 格式無效，請更新或檢查 CLI。",
      empty: "目前沒有進行中的 Speclet 變更。",
      "cli-error": state.message,
    }[state.kind];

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
          .child(v_flex().flex_1().child(div().font_semibold().child("Speclet 任務狀態")).child(
            div().text_size(11).text_color(t.muted).child(projectName(this.project.cwd)),
          ))
          .child(
            div()
              .px(8)
              .py(5)
              .rounded(5)
              .cursor_pointer()
              .hover((style) => style.bg(t.hover))
              .on_click(() => this.refresh(cx))
              .child("重新整理"),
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
            el.child(div().text_color(state.kind === "cli-error" ? t.blocked : t.muted).child(message ?? "讀取失敗。")),
          ),
      );
  }

  renderTaskDetails() {
    const t = theme();
    const state = this.taskState;
    const message = state.kind === "loading" ? "讀取任務內容…" : state.message;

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
              .child("關閉"),
          ),
      )
      .when(state.kind === "details", (el) =>
        el.child(
          v_flex()
            .id("speclet-task-details-list")
            .flex_1()
            .min_h(0)
            .overflow_y_scrollbar()
            .gap(4)
            .child(div().font_semibold().child("任務"))
            .when(state.tasks.length === 0, (list) =>
              list.child(div().text_color(t.muted).child("目前沒有任務。")),
            )
            .children(state.tasks.map((task) =>
              h_flex()
                .id(`task-${task.id}`)
                .items_start()
                .gap(8)
                .px(8)
                .py(6)
                .rounded(5)
                .child(div().flex_none().text_color(task.done ? t.done : t.muted).child(task.done ? "☑" : "☐"))
                .child(div().flex_none().text_color(t.muted).child(task.id))
                .child(div().flex_1().min_w_0().child(task.text)),
            ))
            .child(div().font_semibold().py(4).child("Requirement"))
            .when(state.requirements.length === 0, (list) =>
              list.child(div().text_color(t.muted).child("尚無 Requirement。")),
            )
            .children(state.requirements.map((requirement, index) =>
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
      )
      .when(state.kind !== "details", (el) =>
        el.child(div().text_color(state.kind === "error" ? t.blocked : t.muted).child(message ?? "讀取失敗。")),
      );
  }
}
