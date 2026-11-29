import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const model = await import("./mods/speclet-status/status.js").catch(() => ({}));
const overlay = await import("./mods/speclet-status/overlay.js").catch(() => ({}));
const tasks = await import("./mods/speclet-status/tasks.js").catch(() => ({}));
const { dockLayout } = await import("./scripts/dock-panel.mjs");
const manifest = JSON.parse(await readFile(new URL("./mods/speclet-status/mod.json", import.meta.url), "utf8"));

test("status model is available", () => {
  assert.equal(typeof model.statusFromResult, "function");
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
  assert.throws(() => tasks.parseTasks("- [x] missing-id\n"), /格式錯誤/);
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

test("docked layout assigns 20 percent of remaining width to status without mutating main", () => {
  const main = {
    type: "row",
    children: [
      { id: "sidebar", size: { px: 268 } },
      { id: "work", type: "column", size: { px: 800 } },
    ],
    floating: [],
  };
  const docked = dockLayout(main);

  assert.deepEqual(main.children.map(({ id }) => id), ["sidebar", "work"]);
  assert.deepEqual(docked.children[0], main.children[0]);
  assert.deepEqual(docked.children[1], { ...main.children[1], size: { weight: 4 } });
  assert.deepEqual(docked.children[2], {
    id: "speclet-status",
    type: "block",
    size: { weight: 1 },
    min: 280,
    max: 640,
    window_drag: true,
    content: { mod: "speclet-status" },
  });
});

test("docked layout rejects unsupported or ambiguous source structures", () => {
  assert.throws(() => dockLayout({ type: "column", children: [] }), /must be a row/);
  assert.throws(() => dockLayout({ type: "row", children: [{ id: "sidebar" }] }), /exactly one work node/);
  assert.throws(() => dockLayout({
    type: "row",
    children: [{ id: "work" }, { id: "work" }],
  }), /exactly one work node/);
  assert.throws(() => dockLayout({
    type: "row",
    children: [{ id: "speclet-status" }],
  }), /already contains a block named speclet-status/);
});
