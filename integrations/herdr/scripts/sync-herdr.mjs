import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { installDockedLayout } from "./dock-panel.mjs";

export function syncManagedFiles(sourceDir, destinationDir) {
  const files = [];

  function copyDirectory(currentSource, currentDestination) {
    mkdirSync(currentDestination, { recursive: true });
    for (const entry of readdirSync(currentSource, { withFileTypes: true })) {
      const sourcePath = path.join(currentSource, entry.name);
      const destinationPath = path.join(currentDestination, entry.name);
      if (entry.isDirectory()) {
        copyDirectory(sourcePath, destinationPath);
      } else if (entry.isFile()) {
        copyFileSync(sourcePath, destinationPath);
        files.push(path.relative(sourceDir, sourcePath).split(path.sep).join("/"));
      } else {
        throw new Error(`Unsupported managed mod entry: ${sourcePath}`);
      }
    }
  }

  copyDirectory(sourceDir, destinationDir);
  return { files: files.sort() };
}

function listManagedFiles(directory, relative = "") {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const entryRelative = path.join(relative, entry.name);
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...listManagedFiles(absolute, entryRelative));
    else if (entry.isFile()) files.push(entryRelative.split(path.sep).join("/"));
    else throw new Error(`Unsupported managed mod entry: ${absolute}`);
  }
  return files;
}

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

export function verifyManagedFiles(sourceDir, installedDir) {
  const missing = [];
  const mismatched = [];
  for (const relative of listManagedFiles(sourceDir)) {
    const sourceFile = path.join(sourceDir, relative);
    const installedFile = path.join(installedDir, relative);
    try {
      if (sha256(sourceFile) !== sha256(installedFile)) mismatched.push(relative);
    } catch (error) {
      if (error.code === "ENOENT") missing.push(relative);
      else throw error;
    }
  }
  return {
    matches: missing.length === 0 && mismatched.length === 0,
    missing,
    mismatched,
  };
}

function runHerdr(command, args = []) {
  try {
    const stdout = execFileSync("herdr-app", [command, ...args], { encoding: "utf8" });
    return { code: 0, stdout, stderr: "" };
  } catch (error) {
    return {
      code: error.status ?? 1,
      stdout: error.stdout?.toString() ?? "",
      stderr: error.stderr?.toString() ?? error.message,
    };
  }
}

export function checkSpecletCli(run = (command, args) => spawnSync(command, args, { encoding: "utf8" })) {
  const result = run("speclet", ["change", "list", "--json"]);
  return result.error
    ? { status: "missing", message: result.error.message }
    : result.status === 0
      ? { status: "available", message: "speclet change list --json succeeded" }
      : { status: "failed", message: (result.stderr || "speclet change list --json failed").trim() };
}

function parseActiveLayout(output) {
  try {
    const status = JSON.parse(output);
    return status.layout ?? status.activeLayout ?? status.window?.layout ?? null;
  } catch {
    const match = output.match(/(?:active\s+)?layout\s*[:=]\s*["']?([\w-]+)/i);
    return match?.[1] ?? null;
  }
}

function verifyLayout(layoutFile) {
  if (!existsSync(layoutFile)) return { status: "missing" };
  let layout;
  try {
    layout = JSON.parse(readFileSync(layoutFile, "utf8"));
  } catch (error) {
    return { status: "invalid", message: error.message };
  }
  const status = layout.children?.find((child) => child.id === "speclet-status");
  const work = layout.children?.find((child) => child.id === "work");
  if (!status || status.content?.mod !== "speclet-status" || status.size?.weight !== 1 || work?.size?.weight !== 4) {
    return { status: "invalid", message: "speclet layout does not contain the expected 4:1 speclet-status pane" };
  }
  return { status: "verified", file: layoutFile };
}

export function synchronizeHerdr({
  sourceModDir = path.resolve("integrations", "herdr", "mods", "speclet-status"),
  home = process.env.HERDR_APP_HOME || path.join(homedir(), ".config", "herdr-app"),
  runHerdr: runHerdrCommand = runHerdr,
  checkSpecletCli: checkCli = checkSpecletCli,
  installLayout = (targetHome) => installDockedLayout(targetHome, (command, args) => {
    const result = runHerdrCommand("do", [command, JSON.stringify(args)]);
    if (result.code !== 0) throw new Error(result.stderr || `herdr-app do ${command} failed`);
    return result;
  }),
} = {}) {
  const installedModDir = path.join(home, "mods", "speclet-status");
  const copied = syncManagedFiles(sourceModDir, installedModDir);
  const hashes = verifyManagedFiles(sourceModDir, installedModDir);
  const cli = checkCli();
  const modCheckResult = runHerdrCommand("check", [installedModDir]);
  let layoutResult;
  try {
    layoutResult = installLayout(home);
  } catch (error) {
    layoutResult = { layoutFile: path.join(home, "layouts", "speclet.json"), error: error.message };
  }
  const layout = verifyLayout(layoutResult?.layoutFile || path.join(home, "layouts", "speclet.json"));
  const statusResult = runHerdrCommand("status");
  const activeName = statusResult.code === 0 ? parseActiveLayout(statusResult.stdout) : null;
  const activeLayout = activeName === "speclet"
    ? { status: "speclet" }
    : activeName
      ? { status: activeName }
      : { status: "unknown", message: statusResult.stderr || "Herdr window status is unavailable" };
  const modCheck = modCheckResult.code === 0
    ? { status: "passed" }
    : { status: "failed", message: modCheckResult.stderr };
  const herdrCli = cli;
  const screen = { status: "pending", message: "Capture and inspect the Herdr window to confirm the rendered pane." };
  const ready = hashes.matches && modCheck.status === "passed" && layout.status === "verified"
    && activeLayout.status === "speclet" && herdrCli.status === "available";

  return {
    modFiles: { status: "synced", files: copied.files, directory: installedModDir },
    hashes: { status: hashes.matches ? "passed" : "failed", ...hashes },
    modCheck,
    herdrCli,
    layout: layoutResult?.error ? { ...layout, message: layoutResult.error } : layout,
    activeLayout,
    backup: layoutResult?.backupFile ? { status: "created", file: layoutResult.backupFile } : { status: "not-needed" },
    screen,
    overall: ready ? "ready" : "incomplete",
  };
}

function printReport(report) {
  for (const [key, value] of Object.entries(report)) {
    const detail = value && typeof value === "object"
      ? [value.status, value.message].filter(Boolean).join(" — ")
      : value;
    console.log(`${key}: ${detail}`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    const report = synchronizeHerdr();
    printReport(report);
    if (report.overall !== "ready") process.exitCode = 1;
  } catch (error) {
    console.error(`Herdr sync failed: ${error.message}`);
    process.exitCode = 1;
  }
}
