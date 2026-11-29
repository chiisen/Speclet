## MODIFIED

### Requirement: 選用的唯讀 Herdr 任務狀態面板

本 repo 必須在 `integrations/herdr/` 提供選用的 Herdr mod。Herdr 指令面板必須在目前 tab 的焦點 pane 右側開啟此 mod，使用一般分割 pane，不使用 popup 或 overlay；pane 可由 Herdr 調整、關閉及再次開啟。此 mod 必須判定目前 Herdr 專案的目錄與機器，使用參數陣列呼叫 `speclet` 可執行檔，並以該目錄作為工作目錄；面板必須顯示所有進行中變更的名稱及已完成／總任務數。此 mod 只能讀取專案狀態。未初始化的專案、找不到 CLI、CLI 執行失敗、JSON 無效，以及已初始化但沒有進行中變更，必須各自有明確提示。Herdr 回報 `cannot start speclet` 或 `os error 2` 時，必須使用找不到 CLI 的提示，不得當成一般 CLI 失敗。狀態 pane 必須每 10 秒自動重新讀取目前 Herdr 專案的 Speclet 狀態；切換專案時必須立即清除舊狀態並載入新專案的狀態。狀態 pane 不提供手動重新整理按鈕。

狀態 pane 必須支援英文（`en`）及繁體中文（`zh-TW`）。沒有有效的已儲存偏好時預設為英文。pane 必須提供明確的語系切換控制，並將選擇保存於 Herdr 持久化的 shared state，使偏好在關閉後重開 pane 或重新啟動 Herdr 後保留。使用者介面中的標題、狀態、載入提示和 mod 自有提示須依所選語系顯示；專案名稱、變更名稱及 CLI 原始錯誤內容保留原文。既有唯讀行為、定時更新和專案切換行為維持不變。

#### Scenario: 顯示進行中的任務進度

- **WHEN** 目前專案有進行中的 Speclet 變更，且 Speclet CLI 執行成功
- **THEN** 右側 pane 顯示每個變更的名稱及已完成／總任務數

#### Scenario: 顯示空清單、未初始化及錯誤狀態

- **WHEN** 專案沒有進行中變更、尚未初始化、找不到 CLI、CLI 執行失敗或輸出無效 JSON
- **THEN** pane 以清楚且不同的方式呈現狀態，不得將 CLI 錯誤顯示成空清單

#### Scenario: Herdr 無法啟動 speclet

- **WHEN** 啟動 `speclet` 的錯誤訊息包含 `cannot start speclet` 或 `os error 2`
- **THEN** pane 顯示找不到 CLI 的提示

#### Scenario: 切換專案

- **WHEN** Herdr 切換目前專案
- **THEN** 右側 pane 捨棄前一個專案的狀態，並立即載入新專案的狀態

#### Scenario: 狀態自動更新且不提供手動按鈕

- **WHEN** 狀態 pane 在目前專案開啟
- **THEN** mod 每 10 秒自動讀取一次 Speclet 狀態，且標題列沒有手動重新整理按鈕

#### Scenario: 首次使用預設英文

- **WHEN** Herdr 沒有有效的 Speclet mod 語系偏好
- **THEN** 狀態 pane 和任務明細視窗以英文顯示，且提供切換至繁體中文的控制

#### Scenario: 切換並保存語系

- **WHEN** 使用者選擇繁體中文或英文
- **THEN** mod 立即以選擇的語系顯示介面，並將偏好保存供後續開啟使用

#### Scenario: 語系化狀態與 mod 提示

- **WHEN** 使用者選擇英文或繁體中文
- **THEN** pane 的狀態、載入及 mod 自有提示使用該語系；專案名稱、變更名稱和 CLI 原始錯誤內容保留原文

#### Scenario: 重開後沿用上次選擇

- **GIVEN** 使用者已保存語系偏好
- **WHEN** 關閉後重開狀態 pane 或重新啟動 Herdr
- **THEN** mod 沿用上次保存的語系

## MODIFIED

### Requirement: 點擊變更卡片查看唯讀任務內容

點擊進行中變更卡片時，Herdr 必須以 popup 顯示該變更 `speclet/changes/<name>/tasks.md` 的任務 ID、完成狀態及文字。讀取必須使用目前 Herdr 專案目錄與機器，且只讀取檔案；不得修改任務或呼叫 `speclet task done`。檔案不存在、任務格式無效或讀取失敗時，popup 必須顯示明確錯誤，且不得改變右側狀態摘要。空任務檔可以顯示尚無任務。

任務明細視窗的標題、載入提示、關閉控制、空任務提示、Requirement 標籤及 mod 自有錯誤提示必須使用目前保存的語系。任務 ID、任務文字、Requirement 標題與內容維持原文。讀取、檢視和既有唯讀行為不變。

#### Scenario: 查看進行中變更的任務

- **WHEN** 使用者點擊有有效 `tasks.md` 的變更卡片
- **THEN** popup 顯示每個任務的 ID、完成狀態與文字

#### Scenario: 讀取任務內容失敗

- **WHEN** 任務檔不存在、讀取失敗或任務清單格式無效
- **THEN** popup 顯示錯誤，右側進度摘要保持不變

#### Scenario: 顯示空任務檔

- **WHEN** 任務檔有效但沒有任務
- **THEN** popup 顯示尚無任務

#### Scenario: 任務明細遵循已選語系

- **WHEN** 使用者以英文或繁體中文開啟任務明細
- **THEN** 視窗中的介面提示以同一語系顯示，任務及規格原文不被翻譯
