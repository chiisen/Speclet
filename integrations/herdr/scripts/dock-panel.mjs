#!/usr/bin/env node
// Clone Herdr's main layout and add a proportional Speclet status panel at the right.
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const NAME = "speclet";
const MOD = "speclet-status";
const WORK = "work";

export function dockLayout(source) {
  if (source?.type !== "row" || !Array.isArray(source.children)) {
    throw new Error("Herdr main layout must be a row with a children array; no layout was written.");
  }
  if (source.children.some((child) => child?.id === MOD)) {
    throw new Error(`Herdr main layout already contains a block named ${MOD}; no layout was written.`);
  }
  const workNodes = source.children.filter((child) => child?.id === WORK);
  if (workNodes.length !== 1) {
    throw new Error(`Herdr main layout must contain exactly one ${WORK} node; no layout was written.`);
  }

  return {
    ...source,
    children: [
      ...source.children.map((child) => child?.id === WORK
        ? { ...child, size: { weight: 4 } }
        : child),
      {
        id: MOD,
        type: "block",
        size: { weight: 1 },
        min: 280,
        max: 640,
        window_drag: true,
        content: { mod: MOD },
      },
    ],
  };
}

function nextBackupPath(file) {
  const base = `${file}.old-${Date.now()}`;
  let candidate = base;
  let suffix = 1;
  while (existsSync(candidate)) candidate = `${base}-${suffix++}`;
  return candidate;
}

export function installDockedLayout(home, runHerdrDo) {
  const layoutsDir = path.join(home, "layouts");
  const layoutFile = path.join(layoutsDir, `${NAME}.json`);
  let backupFile = null;
  let layoutWritten = false;

  if (existsSync(layoutFile)) {
    runHerdrDo("layout.switch", { name: "main" });
    backupFile = nextBackupPath(layoutFile);
    renameSync(layoutFile, backupFile);
  }

  try {
    runHerdrDo("layout.clone", { name: "main", as: NAME });
    const source = JSON.parse(readFileSync(layoutFile, "utf8"));
    const layout = dockLayout(source);
    writeFileSync(layoutFile, `${JSON.stringify(layout, null, 2)}\n`);
    layoutWritten = true;
  } catch (error) {
    if (existsSync(layoutFile)) rmSync(layoutFile);
    if (backupFile && existsSync(backupFile)) renameSync(backupFile, layoutFile);
    throw error;
  }

  try {
    runHerdrDo("layout.switch", { name: NAME });
    return { layoutFile, backupFile, layoutWritten, switched: true };
  } catch (error) {
    return { layoutFile, backupFile, layoutWritten, switched: false, switchError: error.message };
  }
}
