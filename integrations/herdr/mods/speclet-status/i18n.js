export const LOCALE_KEY = "speclet-status.locale";

const messages = {
  en: {
    statusTitle: "Task status",
    loadingStatus: "Loading Speclet task status…",
    noProject: "There is no Herdr project to read.",
    uninitialized: "This project has not initialized Speclet. Run speclet init in the project root.",
    missingCli: "The speclet executable was not found. Install the CLI and make sure Herdr can find it on PATH.",
    invalidJson: "The Speclet CLI returned invalid JSON. Update or check the CLI.",
    checkSpecletDirFailed: "Could not check speclet/ (exit code {code}).",
    emptyStatus: "There are no active Speclet changes.",
    loadFailure: "Could not load Speclet status.",
    loadingTasks: "Loading task details…",
    close: "Close",
    tasksTitle: "Tasks",
    noTasks: "There are no tasks.",
    noPendingTasksListed: "No tasks listed yet",
    readyToArchive: "Ready to check and archive",
    nextTask: "Next task: {task}",
    openTaskDetails: "Open task details",
    requirementsTitle: "Requirements",
    noRequirements: "There are no requirements.",
    invalidTaskPath: "Could not identify the task file path for this change.",
    tasksFileMissing: "The tasks.md file for this change was not found.",
    listSpecsFailed: "Could not list spec files (exit code {code}): {detail}",
    invalidSpecPath: "Could not identify the spec delta path: {path}",
    specFileMissing: "The spec delta file was not found: {path}",
    tasksContentInvalid: "The tasks.md content is not text.",
    taskLineInvalid: "Invalid task format on line {line}.",
    specContentInvalid: "The spec.md content is not text.",
    invalidCapability: "Could not identify the capability in spec.md.",
    requirementTypeMissing: "Could not identify the Requirement change type.",
    invalidDeltaType: "Could not identify the spec.md change type.",
    languageEnglish: "English",
    languageTraditionalChinese: "Traditional Chinese",
  },
  "zh-TW": {
    statusTitle: "任務狀態",
    loadingStatus: "正在讀取 Speclet 任務狀態…",
    noProject: "目前沒有可讀取的 Herdr 專案。",
    uninitialized: "這個專案尚未初始化 Speclet。請在專案根目錄執行 speclet init。",
    missingCli: "找不到 speclet 可執行檔。請安裝 CLI，並確認 Herdr 可從 PATH 執行 speclet。",
    invalidJson: "Speclet CLI 回傳的 JSON 格式無效，請更新或檢查 CLI。",
    checkSpecletDirFailed: "檢查 speclet/ 失敗（結束碼 {code}）。",
    emptyStatus: "目前沒有進行中的 Speclet 變更。",
    loadFailure: "無法讀取 Speclet 任務狀態。",
    loadingTasks: "正在讀取任務明細…",
    close: "關閉",
    tasksTitle: "任務",
    noTasks: "目前沒有任務。",
    noPendingTasksListed: "尚未列出待辦",
    readyToArchive: "待確認封存",
    nextTask: "下一項待辦：{task}",
    openTaskDetails: "點擊查看待辦",
    requirementsTitle: "需求",
    noRequirements: "尚無需求。",
    invalidTaskPath: "無法辨識這個變更的任務檔路徑。",
    tasksFileMissing: "找不到這個變更的 tasks.md。",
    listSpecsFailed: "列舉規格差異失敗（結束碼 {code}）：{detail}",
    invalidSpecPath: "無法辨認規格差異路徑：{path}",
    specFileMissing: "找不到規格差異檔：{path}",
    tasksContentInvalid: "tasks.md 內容不是文字。",
    taskLineInvalid: "tasks.md 第 {line} 行任務格式錯誤。",
    specContentInvalid: "spec.md 內容不是文字。",
    invalidCapability: "無法辨認 spec.md 的 capability。",
    requirementTypeMissing: "無法辨認 Requirement 的變更類型。",
    invalidDeltaType: "無法辨認 spec.md 的變更類型。",
    languageEnglish: "英文",
    languageTraditionalChinese: "繁體中文",
  },
};

export function normalizeLocale(locale) {
  return locale === "zh-TW" ? "zh-TW" : "en";
}

export function translate(locale, key, values = {}) {
  const selected = messages[normalizeLocale(locale)];
  const template = selected[key] ?? messages.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_match, name) => String(values[name] ?? ""));
}

export function messageError(key, values = {}) {
  const error = new Error(key);
  error.messageKey = key;
  error.messageValues = values;
  return error;
}

export function errorMessage(error, locale) {
  if (error?.messageKey) return translate(locale, error.messageKey, error.messageValues);
  return String(error?.message ?? error).split("\n")[0] || translate(locale, "loadFailure");
}
