const taskLinePattern = /^\s*[-*+]\s+\[([ xX])\]\s+(\S+)\s+(.+?)\s*$/;
const checkboxLinePattern = /^\s*[-*+]\s+\[[^\]]*\]/;

export function parseTasks(markdown) {
  if (typeof markdown !== "string") throw new Error("tasks.md 內容不是文字");
  const tasks = [];

  for (const [index, line] of markdown.split(/\r?\n/).entries()) {
    if (!checkboxLinePattern.test(line)) continue;
    const match = taskLinePattern.exec(line);
    if (!match) throw new Error(`tasks.md 第 ${index + 1} 行任務格式錯誤`);
    tasks.push({ id: match[2], done: match[1].toLowerCase() === "x", text: match[3] });
  }

  return tasks;
}
