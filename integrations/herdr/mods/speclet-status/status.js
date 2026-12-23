import { translate } from "./i18n.js";

// Keep paths native to the Herdr machine, even when sh uses MSYS paths.
export const projectProbe = `
start=$(pwd -P) || exit 2
dir=$start
while :; do
  child="$dir/speclet"
  if [ ! -e "$child" ] && [ ! -L "$child" ] && [ "$dir" = "$start" ] && [ -e "$dir/Speclet/.git" ]; then
    child="$dir/Speclet"
  fi
  if [ -e "$child" ] || [ -L "$child" ]; then
    for marker in config.yaml specs changes; do
      if [ -e "$child/$marker" ] || [ -L "$child/$marker" ]; then exit 0; fi
    done
    if [ ! -L "$child" ] && [ -e "$child/.git" ] && [ -f "$child/speclet/config.yaml" ]; then
      [ "$dir" = "$start" ] || exit 1
      if [ Speclet -ef "$child" ]; then echo Speclet; else echo speclet; fi
    fi
    exit 0
  fi
  parent=\${dir%/*}
  [ -n "$parent" ] || parent=/
  [ "$parent" != "$dir" ] || exit 1
  dir=$parent
done`;

export function projectCwd(space, focus, panes) {
  const tab = space?.tabs.find((entry) => entry.active)?.id ?? focus?.tab;
  const current = panes.filter((entry) => entry.tab === tab && entry.cwd);
  return current.find((entry) => entry.pane === focus?.pane)?.cwd
    || current[0]?.cwd || (focus?.tab === tab && focus?.cwd) || space?.folder || null;
}

export function projectRoot(cwd, output) {
  const child = output.trim();
  if (child !== "Speclet" && child !== "speclet") return cwd;
  return cwd.replace(/[\\/]+$/, "") + (cwd.includes("\\") ? "\\" : "/") + child;
}

export function projectKey(project) {
  return JSON.stringify([project?.on ?? null, project?.cwd ?? null]);
}

export function nextTaskLabel({ done, total, nextTask }, locale) {
  if (total === 0) return translate(locale, "noPendingTasksListed");
  if (done === total) return translate(locale, "readyToArchive");
  if (typeof nextTask === "string" && nextTask.trim()) {
    return translate(locale, "nextTask", { task: nextTask });
  }
  return translate(locale, "openTaskDetails");
}

export function isLegacyListUsage(result) {
  return result.code !== 0
    && result.stderr?.trim().endsWith("speclet change list [--names-only | --json]");
}

export function progressForChange({ done, total }) {
  const color = done === 0 ? "muted" : done === total ? "done" : "working";
  return { color, ratio: total === 0 ? null : done / total };
}

export function statusFromResult({ initialized, result, error }) {
  if (!initialized) return { kind: "uninitialized" };
  if (error) {
    const message = String(error?.message ?? error);
    if (error?.code === "ENOENT" || /\bENOENT\b|os error 2|cannot start speclet|command not found|executable not found|program not installed/i.test(message)) {
      return { kind: "missing-cli" };
    }
    return { kind: "cli-error", message: message.split("\n")[0] || "無法啟動 Speclet CLI" };
  }
  if (!result || result.code !== 0) {
    const message = result?.stderr?.trim().split("\n")[0]
      || `speclet change list --json 結束碼 ${result?.code ?? "unknown"}`;
    return { kind: "cli-error", message };
  }

  let changes;
  try {
    changes = JSON.parse(result.stdout);
  } catch {
    return { kind: "invalid-json" };
  }
  if (!Array.isArray(changes) || !changes.every((change) =>
    change !== null
      && typeof change === "object"
      && typeof change.name === "string"
      && change.name.trim() !== ""
      && Number.isSafeInteger(change.done)
      && change.done >= 0
      && Number.isSafeInteger(change.total)
      && change.total >= change.done,
  )) {
    return { kind: "invalid-json" };
  }
  return changes.length === 0 ? { kind: "empty" } : { kind: "changes", changes };
}
