---
display_title:
  en: "Remove refresh button from the status pane"
  zh-TW: "移除任務狀態重新整理按鈕"
---
# Change: herdr-status-no-refresh-button

## Why

Herdr 狀態 pane 已每 10 秒自動更新，但標題列仍提供手動「重新整理」按鈕，佔用窄版 pane 空間，也讓使用者誤以為需要手動更新。

## What Changes

- 移除狀態 pane 的「重新整理」按鈕與專屬點擊處理。
- 保留每 10 秒自動更新及切換專案時立即重新讀取。
- 更新 Herdr 文件與規格，明確說明 pane 不提供手動重新整理控制。
