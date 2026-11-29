import { messageError } from "./i18n.js";

const taskLinePattern = /^\s*[-*+]\s+\[([ xX])\]\s+(\S+)\s+(.+?)\s*$/;
const checkboxLinePattern = /^\s*[-*+]\s+\[[^\]]*\]/;

export function parseTasks(markdown) {
  if (typeof markdown !== "string") throw messageError("tasksContentInvalid");
  const tasks = [];

  for (const [index, line] of markdown.split(/\r?\n/).entries()) {
    if (!checkboxLinePattern.test(line)) continue;
    const match = taskLinePattern.exec(line);
    if (!match) throw messageError("taskLineInvalid", { line: index + 1 });
    tasks.push({ id: match[2], done: match[1].toLowerCase() === "x", text: match[3] });
  }

  return tasks;
}
