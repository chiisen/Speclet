# Changelog

本檔記錄 Speclet 的重要變更，格式依 Keep a Changelog。

## [未發布]

### 新增

- `speclet context --json` 可透過 `constraintsPath` 索引選用的專案品質約束檔，不載入正文。

- CLI 新增 `speclet agent skill`，可在任意工作目錄輸出完整 Speclet skill。
- Herdr 右側卡片與 CLI 的 `change show` 顯示下一項待辦，並區分空清單與待封存。

- Herdr 右側任務狀態 pane 顯示雙語 proposal `display_title`、change slug 次要識別與本地 SVG 圖示；標題缺漏時回退到 change slug。
- Herdr 任務明細改用本地 SVG 小夥伴與狀態圖示呈現精簡遊戲任務卡，顯示雙語提案標題和進度，Requirement 預設收合。
- Speclet proposal 範本新增英文與繁體中文 `display_title` metadata。
- Herdr Speclet 任務狀態 mod 支援英文與繁體中文切換，預設英文並保存使用者偏好。
- Herdr 任務明細視窗列出變更規格差異中的 Requirement。
- Herdr 任務狀態可點擊變更卡片查看唯讀任務內容。
- Herdr 任務狀態以卡片和主題色進度條顯示各變更完成度。
- CLI 新增唯讀命令 `speclet context` 與 `speclet context --json`，輸出現行規格、進行中變更和最近封存變更的索引。
- CLI 新增简体中文（`zh-CN`）語系及訊息翻譯。
- CLI 的 `--version` 與 help 顯示版本；開發建置標記短 SHA，正式建置使用 Git tag。

### 調整

- Herdr 面板使用目前分頁的目錄，從上一層開啟時能辨識同名的 Speclet Git 儲存庫，避免誤讀其他分頁或兄弟專案。

- Speclet 封存內容改為本機資料。新增 Windows 與 macOS 清理腳本，預設預覽，明確執行時清理本機封存與 Superpowers 草稿。
- `docs/superpowers/` 改為本機規劃草稿目錄，停止 Git 追蹤並在 Agent 指引說明查閱時機。
- README 與入門教學補充從既有 issue 開始協作、依行為變更準備文件，以及人工驗收的交接範例。

- 修正 Herdr 任務狀態語系變更的規格封存內容，保留原有狀態、專案切換與唯讀任務明細要求。
- Herdr Speclet 任務狀態 pane 移除手動重新整理按鈕，保留定時與專案切換更新。
- 新增多 Issue Loop Engineering SOP，明確規範 PR 建立後續行、AI 合併授權與交付狀態。
- Loop Engineering SOP 新增 Herdr 畫面驗收與 Windows 鎖定處理流程，避免鎖定阻塞整批 issue。
- README 補充 Herdr 待驗版本的同步、畫面確認與 PR 合併時機。
- Herdr 任務狀態 mod 更新時自動關閉仍開啟的舊版 popup 浮層。
- Herdr 任務狀態 mod 與安裝驗證改由單一同步入口管理；layout 不由同步入口管理。
- Herdr 任務狀態把 `cannot start speclet` 與 `os error 2` 顯示為找不到 CLI。
- Herdr 任務狀態可由命令面板在目前 tab 手動開啟為右側 pane。
- README 補充更新全域安裝版本的方式及暫存建置檔的差異。
- Herdr 同步只更新 Speclet mod，不再建立固定右側 layout；任務狀態 pane 改由使用者手動開啟。
