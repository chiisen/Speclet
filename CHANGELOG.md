# Changelog

本檔記錄 Speclet 的重要變更，格式依 Keep a Changelog。

## [未發布]

### 新增

- Herdr 任務狀態可點擊變更卡片查看唯讀任務內容。
- Herdr 任務狀態以卡片和主題色進度條顯示各變更完成度。
- CLI 新增唯讀命令 `speclet context` 與 `speclet context --json`，輸出現行規格、進行中變更和最近封存變更的索引。
- CLI 新增简体中文（`zh-CN`）語系及訊息翻譯。
- CLI 的 `--version` 與 help 顯示版本；開發建置標記短 SHA，正式建置使用 Git tag。
- 新增 Herdr layout 腳本，將 Speclet 任務狀態固定停靠於右側。

### 調整

- Herdr 任務狀態 mod 更新時自動關閉仍開啟的舊版 popup 浮層。
- Herdr 任務狀態 mod、4:1 右側 layout 與安裝驗證改由單一同步入口管理。
- Herdr 任務狀態把 `cannot start speclet` 與 `os error 2` 顯示為找不到 CLI。
- Herdr 任務狀態改為目前 tab 右側常駐 pane。
- Herdr 常駐任務狀態欄改為依剩餘寬度比例調整，並限制在 280–640px。
- README 補充更新全域安裝版本的方式及暫存建置檔的差異。
