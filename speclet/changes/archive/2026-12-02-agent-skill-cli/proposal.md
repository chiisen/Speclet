---
display_title:
  en: "Read the Speclet skill from the CLI"
  zh-TW: "透過 CLI 查閱 Speclet skill"
---

# 變更：agent-skill-cli

## 原因

尚未安裝 Speclet skill 的 AI agent，需要透過 CLI 讀取完整工作流程指引。Skill 檔案維持唯一來源，並保留 YAML front matter。

## 變更內容

- 新增 `speclet agent skill`，將完整嵌入的 `skills/speclet/SKILL.md` 輸出到 stdout。
- 讓命令可在 Speclet 專案以外執行，並更新 CLI help 與 README 說明。
