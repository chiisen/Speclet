import { translate } from "./i18n.js";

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
