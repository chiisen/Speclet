## ADDED

### Requirement: 簡體中文 CLI 語系

#### Scenario: 列出並設定簡體中文

- **WHEN** 使用者執行語系列表命令
- **THEN** CLI 將 `zh-CN`（简体中文）列為支援語系

- **WHEN** 使用者執行 `speclet config language set zh-CN`
- **THEN** CLI 保存此偏好，之後的命令使用簡體中文顯示名稱、說明、狀態、錯誤和診斷訊息

#### Scenario: 簡體中文目錄涵蓋既有訊息

- **WHEN** CLI 以 `zh-CN` 顯示任何目前已有繁體中文翻譯的訊息
- **THEN** CLI 顯示對應的簡體中文文字，不退回英文

#### Scenario: 保持預設與機器輸出

- **WHEN** 使用者未設定語系或切回 `en`
- **THEN** CLI 維持英文預設

- **WHEN** 使用者以 `--names-only` 或 `--json` 查詢，或讀寫規格標記
- **THEN** 名稱、命令、檔案路徑、JSON 欄位和規格標記不因顯示語系而改變
