---
display_title:
  en: "Bilingual proposal display titles"
  zh-TW: "變更提案雙語顯示標題"
---

# Change: proposal-display-titles

## Why

Herdr 任務狀態卡片目前以 change slug 作為標題，不利於快速辨識。proposal.md 是變更目的與範圍的來源，適合保存精簡且多語系的顯示標題。既有封存提案和新建提案都需要一致的欄位格式，並由專案規則提醒 AI 填寫。

## What Changes

- 為所有封存的 proposal.md 加上英文和繁體中文的 display_title metadata。
- 更新 Speclet 新建提案範本，使其包含 display_title 欄位。
- 在正式規格及 AGENTS.md 記錄欄位格式、填寫要求與封存前檢查。
