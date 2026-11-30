export { displayTitle } from "./change-card.js";

export function taskCardSummary(tasks) {
  const total = tasks.length;
  const done = tasks.reduce((count, task) => count + (task.done ? 1 : 0), 0);
  const state = total > 0 && done === total ? "complete" : done > 0 ? "working" : "idle";
  return { done, total, state };
}

export function mascotAsset(state) {
  const selected = ["idle", "working", "complete"].includes(state) ? state : "idle";
  return `mods/speclet-status/assets/mascot-${selected}.svg`;
}

export function taskStatusAsset(done) {
  return `mods/speclet-status/assets/task-${done ? "done" : "todo"}.svg`;
}

export function toggleRequirements(view, eventContext) {
  view.requirementsExpanded = !view.requirementsExpanded;
  eventContext.notify();
}
