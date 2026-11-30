## MODIFIED

### Requirement: 點擊變更卡片查看唯讀任務內容

點擊進行中變更卡片時，Herdr 必須以 popup 顯示該變更 `speclet/changes/<name>/tasks.md` 的任務 ID、完成狀態及文字。讀取必須使用目前 Herdr 專案目錄與機器，且只讀取檔案；不得修改任務或呼叫 `speclet task done`。檔案不存在、任務格式無效或讀取失敗時，popup 必須顯示明確錯誤，且不得改變右側狀態摘要。空任務檔可以顯示尚無任務。

任務明細視窗必須使用精簡的遊戲任務卡片版面。標題區顯示依目前介面語系選出的 proposal `display_title`、change slug 次要識別、小夥伴 SVG 插畫與 `done/total` 進度。若 `display_title` 欄位、語系值或 proposal 檔案不存在，標題退回 change slug。任務列使用本地 SVG 狀態圖示呈現完成狀態，並保持任務 ID 和文字完整可讀。整體進度為零時呈現待開始插畫，有未完成任務時呈現進行中插畫，所有任務完成時呈現完成插畫；`total` 為零時視為待開始。

Requirement 內容必須放在與任務目標分開的可展開區塊，預設收合。任務明細視窗的標題、載入提示、關閉控制、空任務提示、Requirement 標籤及 mod 自有錯誤提示必須使用目前保存的語系。任務 ID、任務文字、Requirement 標題與內容維持原文。SVG 檔案必須隨受管理 mod 一起同步，不依賴外部圖片服務，並能依視窗大小縮放。讀取、檢視和既有唯讀行為不變；不得增加虛構點數、經驗值或獎勵。

#### Scenario: 任務卡片顯示本地化標題與進度

- **WHEN** 使用者以英文或繁體中文開啟某個進行中 change 的任務明細
- **THEN** 標題使用對應語系的 `display_title`，缺少或無效時顯示 change slug，並呈現任務完成數與進度

#### Scenario: 任務狀態搭配 SVG 夥伴插畫

- **WHEN** 任務清單分別為尚未開始、部分完成、全部完成或零任務
- **THEN** 視窗顯示對應狀態的小夥伴 SVG 與任務狀態圖示，文字內容保持完整可讀

#### Scenario: Requirement 區塊預設收合

- **WHEN** 使用者開啟任務明細
- **THEN** Requirement 位於與任務目標分開的可展開區塊，預設收合

#### Scenario: SVG 隨視窗縮放且保持離線可用

- **WHEN** Herdr 明細視窗大小改變或無網路連線
- **THEN** 本地 SVG 素材隨視窗縮放並正常顯示，不向外部圖片服務請求素材
