---
display_title:
  en: "Task status language switch"
  zh-TW: "任務狀態語系切換"
---
# Change: herdr-status-locales

## Why

Herdr Speclet 狀態 mod 的介面文字目前固定為繁體中文。使用者需要在英文和繁體中文之間切換，並在再次開啟 Herdr 後沿用上次選擇。

## What Changes

- 首次使用時以英文顯示狀態 pane 與任務明細視窗。
- 提供英文／繁體中文切換控制，並以 Herdr 持久化的 shared state 儲存選擇。
- 讓狀態、載入、錯誤和任務明細 UI 使用所選語言；任務名稱、任務文字及規格內容保留原文。
