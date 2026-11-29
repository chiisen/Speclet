## MODIFIED

### Requirement: 選用的唯讀 Herdr 任務狀態面板

Herdr Speclet 狀態 pane 必須支援英文（`en`）及繁體中文（`zh-TW`）。沒有有效的已儲存偏好時預設為英文。pane 必須提供明確的語系切換控制，並將選擇保存於 Herdr 持久化的 shared state，使偏好在關閉後重開 pane 或重新啟動 Herdr 後保留。使用者介面中的標題、載入狀態和 mod 自有提示須依所選語系顯示；專案名稱、變更名稱及 CLI 原始錯誤內容保留原文。現有定時更新、專案切換和唯讀行為維持不變。

#### Scenario: 首次使用預設英文

- **WHEN** Herdr 沒有有效的 Speclet mod 語系偏好
- **THEN** 狀態 pane 和任務明細視窗以英文顯示，且提供切換至繁體中文的控制

#### Scenario: 切換並保存語系

- **WHEN** 使用者選擇繁體中文或英文
- **THEN** mod 立即以選擇的語系顯示介面，並將偏好保存供後續開啟使用

#### Scenario: 重開後沿用上次選擇

- **GIVEN** 使用者已保存語系偏好
- **WHEN** 關閉後重開狀態 pane 或重新啟動 Herdr
- **THEN** mod 沿用上次保存的語系

## MODIFIED

### Requirement: 點擊變更卡片查看唯讀任務內容

任務明細視窗的標題、載入提示、關閉控制、空任務提示、Requirement 標籤及 mod 自有錯誤提示必須使用目前保存的語系。任務 ID、任務文字、Requirement 標題與內容維持原文。讀取、檢視和既有唯讀行為不變。

#### Scenario: 任務明細遵循已選語系

- **WHEN** 使用者以英文或繁體中文開啟任務明細
- **THEN** 視窗中的介面提示以同一語系顯示，任務及規格原文不被翻譯
