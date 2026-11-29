---
display_title:
  en: "Remove automatic Herdr status layout"
  zh-TW: "移除 Herdr 自動固定狀態面板"
---
# Change: 移除 Herdr 自動固定狀態 pane

## 原因

Herdr 同步入口仍執行 `dock-panel.mjs`，每次同步都會重建 `speclet` layout 並固定加入狀態 pane，導致使用者移除 pane 後又重新出現。

## 調整內容

- 同步入口只負責安裝及驗證 Speclet mod，不建立、修改或切換 layout。
- 移除固定 layout 實作，保留命令面板與 `pane.split` 的手動開啟方式。
- 更新 Herdr 文件、Agent 指南與變更紀錄，避免後續同步再次加回固定 pane。
