import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const model = await import("./mods/speclet-status/status.js").catch(() => ({}));
const overlay = await import("./mods/speclet-status/overlay.js").catch(() => ({}));
const tasks = await import("./mods/speclet-status/tasks.js").catch(() => ({}));
const requirements = await import("./mods/speclet-status/requirements.js").catch(() => ({}));
const changeCard = await import("./mods/speclet-status/change-card.js").catch(() => ({}));
const cards = await import("./mods/speclet-status/task-cards.js").catch(() => ({}));
const locale = await import("./mods/speclet-status/i18n.js").catch(() => ({}));
const manifest = JSON.parse(await readFile(new URL("./mods/speclet-status/mod.json", import.meta.url), "utf8"));
const mainSource = await readFile(new URL("./mods/speclet-status/main.js", import.meta.url), "utf8");

test("status model is available", () => {
  assert.equal(typeof model.statusFromResult, "function");
});

test("change cards show pending, empty, completed, and older CLI states", () => {
  assert.equal(model.nextTaskLabel({ done: 4, total: 5, nextTask: "T005 驗收畫面" }, "zh-TW"), "下一項待辦：T005 驗收畫面");
  assert.equal(model.nextTaskLabel({ done: 0, total: 0 }, "zh-TW"), "尚未列出待辦");
  assert.equal(model.nextTaskLabel({ done: 5, total: 5 }, "zh-TW"), "待確認封存");
  assert.equal(model.nextTaskLabel({ done: 4, total: 5 }, "en"), "Open task details");
  assert.equal(model.isLegacyListUsage({ code: 1, stderr: "用法：speclet change list [--names-only | --json]" }), true);
  assert.equal(model.isLegacyListUsage({ code: 1, stderr: "tasks.md has an invalid checkbox" }), false);
  assert.match(mainSource, /nextTaskLabel\(change, locale\)/);
});

test("uninitialized project is distinct from an empty change list", () => {
  assert.deepEqual(model.statusFromResult({ initialized: false }), { kind: "uninitialized" });
  assert.deepEqual(model.statusFromResult({ initialized: true, result: { code: 0, stdout: "[]\n" } }), { kind: "empty" });
});

test("missing Speclet executable gives an actionable state", () => {
  const error = Object.assign(new Error("spawn speclet ENOENT"), { code: "ENOENT" });
  assert.deepEqual(model.statusFromResult({ initialized: true, error }), { kind: "missing-cli" });
  const herdr = new Error("herdr.exec: cannot start speclet: No such file or directory (os error 2)");
  assert.deepEqual(model.statusFromResult({ initialized: true, error: herdr }), { kind: "missing-cli" });
});

test("CLI failure and invalid JSON are not treated as an empty list", () => {
  assert.deepEqual(model.statusFromResult({
    initialized: true,
    result: { code: 2, stdout: "[]\n", stderr: "invalid project data" },
  }), { kind: "cli-error", message: "invalid project data" });
  assert.deepEqual(model.statusFromResult({
    initialized: true,
    result: { code: 0, stdout: "not json", stderr: "" },
  }), { kind: "invalid-json" });
  assert.deepEqual(model.statusFromResult({
    initialized: true,
    result: { code: 0, stdout: '[{"name":"broken","done":"2","total":3}]', stderr: "" },
  }), { kind: "invalid-json" });
});

test("valid JSON preserves all change names and task counts", () => {
  assert.deepEqual(model.statusFromResult({
    initialized: true,
    result: {
      code: 0,
      stdout: '[{"name":"herdr-task-status","done":2,"total":4},{"name":"付款 checkout","done":0,"total":3}]\n',
      stderr: "",
    },
  }), {
    kind: "changes",
    changes: [
      { name: "herdr-task-status", done: 2, total: 4 },
      { name: "付款 checkout", done: 0, total: 3 },
    ],
  });
});

test("change progress uses completion state and avoids dividing by zero", () => {
  assert.deepEqual(model.progressForChange({ done: 0, total: 4 }), { color: "muted", ratio: 0 });
  assert.deepEqual(model.progressForChange({ done: 2, total: 4 }), { color: "working", ratio: 0.5 });
  assert.deepEqual(model.progressForChange({ done: 4, total: 4 }), { color: "done", ratio: 1 });
  assert.deepEqual(model.progressForChange({ done: 0, total: 0 }), { color: "muted", ratio: null });
});

test("change card title uses the selected display_title language", () => {
  const proposal = `---\n\ndisplay_title:\n  en: "Readable task title"\n  zh-TW: "易讀任務標題"\n---\n`;

  assert.equal(changeCard.displayTitle(proposal, "en", "my-change"), "Readable task title");
  assert.equal(changeCard.displayTitle(proposal, "zh-TW", "my-change"), "易讀任務標題");
});

test("change card title falls back to slug when proposal metadata is missing or blank", () => {
  assert.equal(changeCard.displayTitle(null, "en", "my-change"), "my-change");
  assert.equal(changeCard.displayTitle("# Proposal\n", "en", "my-change"), "my-change");
  assert.equal(changeCard.displayTitle(
    `---\n\ndisplay_title:\n  en: ""\n  zh-TW: "可用標題"\n---\n`,
    "en",
    "my-change",
  ), "my-change");
  assert.equal(changeCard.displayTitle(
    `---\n\ndisplay_title:\n  zh-TW: "可用標題"\n---\n`,
    "en",
    "my-change",
  ), "my-change");
});

test("change card icon uses a bundled local SVG asset", async () => {
  const asset = changeCard.changeIconAsset();
  assert.equal(asset, "mods/speclet-status/assets/change-card.svg");
  const contents = await readFile(new URL("./mods/speclet-status/assets/change-card.svg", import.meta.url), "utf8");
  assert.match(contents, /<svg\b[^>]*viewBox=/);
  assert.doesNotMatch(contents, /(?:href|src)\s*=\s*["']https?:/i);
});

test("task parser returns ids, completion state, and text", () => {
  assert.deepEqual(tasks.parseTasks(`# Tasks\n\n- [x] T001 First task\n- [ ] T002 Second task\n`), [
    { id: "T001", done: true, text: "First task" },
    { id: "T002", done: false, text: "Second task" },
  ]);
});

test("task parser treats an empty task file as an empty list", () => {
  assert.deepEqual(tasks.parseTasks("# Tasks\n\n"), []);
});

test("task parser rejects malformed task checkbox lines", () => {
  assert.throws(() => tasks.parseTasks("- [x] missing-id\n"), (error) => error.messageKey === "taskLineInvalid");
});

test("task card title uses the selected display title and falls back to the change name", () => {
  const proposal = `---\n\ndisplay_title:\n  en: "SVG quest cards"\n  zh-TW: "SVG 遊戲任務卡片"\n---\n`;

  assert.equal(cards.displayTitle(proposal, "en", "herdr-svg-game-cards"), "SVG quest cards");
  assert.equal(cards.displayTitle(proposal, "zh-TW", "herdr-svg-game-cards"), "SVG 遊戲任務卡片");
  assert.equal(cards.displayTitle(proposal, "ja", "herdr-svg-game-cards"), "herdr-svg-game-cards");
  assert.equal(cards.displayTitle(null, "en", "herdr-svg-game-cards"), "herdr-svg-game-cards");
});

test("task card progress maps unfinished, complete, and empty lists to mascot states", () => {
  assert.deepEqual(cards.taskCardSummary([]), { done: 0, total: 0, state: "idle" });
  assert.deepEqual(cards.taskCardSummary([
    { done: false },
    { done: false },
  ]), { done: 0, total: 2, state: "idle" });
  assert.deepEqual(cards.taskCardSummary([
    { done: true },
    { done: false },
  ]), { done: 1, total: 2, state: "working" });
  assert.deepEqual(cards.taskCardSummary([
    { done: true },
    { done: true },
  ]), { done: 2, total: 2, state: "complete" });
});

test("Requirement toggle updates its state and notifies the current event context", () => {
  const view = { requirementsExpanded: false };
  let notifications = 0;
  const eventContext = { notify: () => { notifications += 1; } };

  cards.toggleRequirements(view, eventContext);
  assert.equal(view.requirementsExpanded, true);
  cards.toggleRequirements(view, eventContext);
  assert.equal(view.requirementsExpanded, false);
  assert.equal(notifications, 2);
});

test("task card helpers resolve bundled mascot and task SVGs", async () => {
  const assets = [
    cards.mascotAsset("idle"),
    cards.mascotAsset("working"),
    cards.mascotAsset("complete"),
    cards.taskStatusAsset(true),
    cards.taskStatusAsset(false),
  ];

  assert.deepEqual(assets, [
    "mods/speclet-status/assets/mascot-idle.svg",
    "mods/speclet-status/assets/mascot-working.svg",
    "mods/speclet-status/assets/mascot-complete.svg",
    "mods/speclet-status/assets/task-done.svg",
    "mods/speclet-status/assets/task-todo.svg",
  ]);
  for (const asset of assets) {
    const contents = await readFile(new URL(`./mods/speclet-status/assets/${asset.split("/").at(-1)}`, import.meta.url), "utf8");
    assert.match(contents, /<svg\b[^>]*viewBox=/);
    assert.doesNotMatch(contents, /(?:href|src)\s*=\s*["']https?:/i);
  }
});

test("requirement parser preserves delta type, capability, title, and scenarios", () => {
  assert.deepEqual(requirements.parseRequirements(
    "## ADDED\n\n### Requirement: Read-only details\n\nText.\n\n#### Scenario: Shows tasks\n\n- **WHEN** clicked\n- **THEN** content appears\n",
    "herdr-task-status",
  ), [{
    capability: "herdr-task-status",
    operation: "ADDED",
    title: "Read-only details",
    body: "Text.\n\n#### Scenario: Shows tasks\n\n- **WHEN** clicked\n- **THEN** content appears",
  }]);
});

test("requirement parser ignores heading-like text inside code fences", () => {
  assert.deepEqual(requirements.parseRequirements(
    "## ADDED\n\n### Requirement: Visible\nBody.\n\n```md\n### Requirement: Example\n```\n",
    "herdr-task-status",
  ).map(({ title }) => title), ["Visible"]);
});

test("requirement parser rejects unrecognized delta formats", () => {
  assert.throws(
    () => requirements.parseRequirements("### Requirement: Missing type\nBody\n", "cap"),
    (error) => error.messageKey === "requirementTypeMissing",
  );
});

test("Herdr resolves a direct Speclet checkout without hiding invalid layouts", (t) => {
  const parent = mkdtempSync(join(tmpdir(), "herdr root "));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const repo = join(parent, "Speclet");
  mkdirSync(join(repo, "speclet"), { recursive: true });
  mkdirSync(join(repo, ".git"));
  writeFileSync(join(repo, "speclet", "config.yaml"), "version: 1\n");
  const probe = (cwd) => execFileSync("sh", ["-c", model.projectProbe], { cwd, encoding: "utf8" });
  const output = probe(parent);
  assert.equal(model.projectRoot(parent, output), repo);
  assert.equal(model.projectRoot("/Users/sam/GitHub/", output), "/Users/sam/GitHub/Speclet");
  assert.equal(model.projectRoot("D:\\GitHub", output), "D:\\GitHub\\Speclet");
  assert.equal(model.projectRoot(repo, probe(repo)), repo);
  const sibling = join(parent, "other");
  mkdirSync(sibling);
  assert.throws(() => probe(sibling), { status: 1 });
  mkdirSync(join(repo, "changes"));
  assert.equal(model.projectRoot(parent, probe(parent)), parent);
  rmSync(join(repo, "changes"), { recursive: true });
  writeFileSync(join(repo, "config.yaml"), "broken");
  assert.equal(model.projectRoot(parent, probe(parent)), parent);
});

test("a focused mod uses the current tab, never another tab's terminal", () => {
  const space = { tabs: [{ id: "old" }, { id: "new", active: true }], folder: "/fallback" };
  const panes = [
    { tab: "old", cwd: "/other" },
    { tab: "new", pane: "first", cwd: "/GitHub" },
    { tab: "new", pane: "second", cwd: "/work" },
  ];
  assert.equal(model.projectCwd(space, { tab: "new", pane: "mod" }, panes), "/GitHub");
  assert.equal(model.projectCwd(space, { tab: "new", pane: "second" }, panes), "/work");
  assert.equal(model.projectCwd(space, null, panes.slice(0, 1)), "/fallback");
});

test("project key includes machine and working directory", () => {
  assert.notEqual(model.projectKey({ cwd: "/work/a", on: null }), model.projectKey({ cwd: "/work/b", on: null }));
  assert.notEqual(model.projectKey({ cwd: "/work/a", on: "remote" }), model.projectKey({ cwd: "/work/a", on: null }));
});

test("palette opens the status mod in a right split pane", () => {
  const command = manifest.palette.find(({ title }) => title === "Speclet：任務狀態");
  assert.ok(command);
  assert.equal(command.command, "pane.split");
  assert.deepEqual(command.args, { direction: "right", mod: "speclet-status" });
  assert.equal("overlay" in manifest, false);
});

test("status pane updates automatically without a manual refresh control", () => {
  assert.match(mainSource, /cx\.timer\.every\(10000,/);
  assert.doesNotMatch(mainSource, /重新整理/);
});

test("language preference defaults to English and preserves supported choices", () => {
  assert.equal(locale.normalizeLocale(undefined), "en");
  assert.equal(locale.normalizeLocale("en"), "en");
  assert.equal(locale.normalizeLocale("zh-TW"), "zh-TW");
  assert.equal(locale.normalizeLocale("fr"), "en");
});

test("status interface has English and Traditional Chinese translations", () => {
  assert.equal(locale.translate("en", "statusTitle"), "Task status");
  assert.equal(locale.translate("zh-TW", "statusTitle"), "任務狀態");
  assert.equal(locale.translate("en", "taskLineInvalid", { line: 3 }), "Invalid task format on line 3.");
  assert.equal(locale.translate("zh-TW", "taskLineInvalid", { line: 3 }), "tasks.md 第 3 行任務格式錯誤。");
});

test("status pane reads and persists its language in Herdr shared storage", () => {
  assert.match(mainSource, /shared\(LOCALE_KEY\)/);
  assert.match(mainSource, /setShared\(LOCALE_KEY, target\)/);
  assert.match(mainSource, /languageOption\("en", "EN"\)/);
  assert.match(mainSource, /languageOption\("zh-TW", "繁中"\)/);
});

test("updated status mod closes only its legacy popup overlay", () => {
  assert.equal(typeof overlay.closeLegacyOverlay, "function");
  const closed = [];

  assert.equal(overlay.closeLegacyOverlay({ overlay: "speclet-status-popup" }, (id) => closed.push(id)), true);
  assert.deepEqual(closed, ["speclet-status-popup"]);
  assert.equal(overlay.closeLegacyOverlay({}, (id) => closed.push(id)), false);
  assert.equal(overlay.closeLegacyOverlay({ overlay: "" }, (id) => closed.push(id)), false);
  assert.deepEqual(closed, ["speclet-status-popup"]);
});

test("task details use a sized floating window so the task list can render", () => {
  assert.equal(typeof overlay.taskDetailsOverlaySpec, "function");
  assert.deepEqual(overlay.taskDetailsOverlaySpec({
    cwd: "D:/Speclet",
    on: null,
    changeName: "herdr-task-details",
  }), {
    mod: "speclet-status",
    kind: "window",
    width: 520,
    height: 600,
    at: "pointer",
    props: {
      view: "tasks",
      cwd: "D:/Speclet",
      on: null,
      changeName: "herdr-task-details",
    },
  });
});
