import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const syncModule = await import("./scripts/sync-herdr.mjs").catch(() => ({}));

test("sync copies managed files, preserves extra files, and can be rerun", async () => {
  assert.equal(typeof syncModule.syncManagedFiles, "function");

  const root = await mkdtemp(path.join(tmpdir(), "herdr-sync-test-"));
  const source = path.join(root, "source");
  const installed = path.join(root, "installed");
  const nested = path.join(source, "assets");
  await mkdir(nested, { recursive: true });
  await mkdir(installed, { recursive: true });
  await writeFile(path.join(source, "main.js"), "new main");
  await writeFile(path.join(nested, "icon.svg"), "managed asset");
  await writeFile(path.join(installed, "main.js"), "old main");
  await writeFile(path.join(installed, "user-note.txt"), "keep this");

  try {
    const first = syncModule.syncManagedFiles(source, installed);
    const second = syncModule.syncManagedFiles(source, installed);

    assert.deepEqual(first.files.sort(), ["assets/icon.svg", "main.js"]);
    assert.deepEqual(second.files.sort(), first.files.sort());
    assert.equal(await readFile(path.join(installed, "main.js"), "utf8"), "new main");
    assert.equal(await readFile(path.join(installed, "assets", "icon.svg"), "utf8"), "managed asset");
    assert.equal(await readFile(path.join(installed, "user-note.txt"), "utf8"), "keep this");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("managed file hash verification ignores unowned files and reports managed differences", async () => {
  assert.equal(typeof syncModule.verifyManagedFiles, "function");

  const root = await mkdtemp(path.join(tmpdir(), "herdr-hash-test-"));
  const source = path.join(root, "source");
  const installed = path.join(root, "installed");
  await mkdir(source, { recursive: true });
  await mkdir(installed, { recursive: true });
  await writeFile(path.join(source, "main.js"), "expected");
  await writeFile(path.join(installed, "main.js"), "expected");
  await writeFile(path.join(installed, "user-note.txt"), "unowned");

  try {
    assert.deepEqual(syncModule.verifyManagedFiles(source, installed), {
      matches: true,
      missing: [],
      mismatched: [],
    });
    await writeFile(path.join(installed, "main.js"), "different");
    assert.deepEqual(syncModule.verifyManagedFiles(source, installed), {
      matches: false,
      missing: [],
      mismatched: ["main.js"],
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("Speclet CLI validation runs its JSON change-list command", () => {
  assert.equal(typeof syncModule.checkSpecletCli, "function");
  let called;
  const result = syncModule.checkSpecletCli((command, args) => {
    called = [command, args];
    return { status: 0, stdout: "[]", stderr: "" };
  });

  assert.deepEqual(called, ["speclet", ["change", "list", "--json"]]);
  assert.equal(result.status, "available");
});

test("sync result separates verified installation from pending screen review", async () => {
  assert.equal(typeof syncModule.synchronizeHerdr, "function");

  const root = await mkdtemp(path.join(tmpdir(), "herdr-report-test-"));
  const source = path.join(root, "source");
  const home = path.join(root, "herdr-home");
  await mkdir(source, { recursive: true });
  await writeFile(path.join(source, "main.js"), "managed");

  try {
    const report = syncModule.synchronizeHerdr({
      sourceModDir: source,
      home,
      runHerdr: (command) => {
        if (command === "check") return { code: 0, stdout: "", stderr: "" };
        if (command === "status") return { code: 0, stdout: '{"layout":"speclet","errors":[]}', stderr: "" };
        return { code: 0, stdout: "", stderr: "" };
      },
      checkSpecletCli: () => ({ status: "available", version: "test" }),
    });

    assert.equal(report.modFiles.status, "synced");
    assert.equal(report.hashes.status, "passed");
    assert.equal(report.modCheck.status, "passed");
    assert.equal(report.layout.status, "not-managed");
    assert.equal(report.activeLayout.status, "speclet");
    assert.equal(report.herdrCli.status, "available");
    assert.equal(report.screen.status, "pending");
    assert.equal(report.overall, "ready");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("sync does not install a fixed layout or rewrite the user's layout", async () => {
  assert.equal(typeof syncModule.synchronizeHerdr, "function");

  const root = await mkdtemp(path.join(tmpdir(), "herdr-sync-layout-test-"));
  const source = path.join(root, "source");
  const home = path.join(root, "herdr-home");
  const layoutFile = path.join(home, "layouts", "speclet.json");
  const layout = JSON.stringify({ type: "row", children: [{ id: "work" }] });
  await mkdir(source, { recursive: true });
  await mkdir(path.dirname(layoutFile), { recursive: true });
  await writeFile(path.join(source, "main.js"), "managed");
  await writeFile(layoutFile, layout);
  let layoutCommandCalled = false;

  try {
    syncModule.synchronizeHerdr({
      sourceModDir: source,
      home,
      runHerdr: (command) => {
        if (command === "check") return { code: 0, stdout: "", stderr: "" };
        if (command === "do") layoutCommandCalled = true;
        return { code: 0, stdout: '{"layout":"main","errors":[]}', stderr: "" };
      },
      checkSpecletCli: () => ({ status: "available" }),
    });

    assert.equal(layoutCommandCalled, false);
    assert.equal(await readFile(layoutFile, "utf8"), layout);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
