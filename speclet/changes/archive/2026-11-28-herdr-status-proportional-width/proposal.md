---
display_title:
  en: "Proportional Herdr status pane width"
  zh-TW: "Herdr 任務狀態欄比例寬度"
---
# Herdr 任務狀態欄比例寬度

## 動機

目前 Herdr 的 Speclet 任務狀態欄固定為 368px。不同螢幕和視窗大小會讓它佔用不合適的空間；改為依剩餘寬度按比例分配，讓使用者能在不同螢幕維持較平衡的工作區。

## 範圍

- 主要工作區與狀態欄使用 4:1 權重，狀態欄約佔固定 sidebar 以外空間的 20%。
- 狀態欄最小寬度 280px，最大寬度 640px。
- 從 Herdr `main` 複製 layout；不修改內建 layout。
- 來源 layout 若沒有且僅有一個 `work` 節點，安裝腳本必須停止且不寫入錯誤 layout。
- 保留重建既有 `speclet` layout 前先備份的行為。

## 驗收

- 自動化測試驗證 4:1 權重、280–640px 範圍、來源不變，以及不支援 layout 結構會失敗。
- README 和 CHANGELOG 說明比例計算及上下限。
- Windows Herdr layout 同步後指向新版 `speclet` layout，並檢視實際畫面。
