## ADDED

### Requirement: Herdr mod 同步不得變更 layout

同步入口只安裝及驗證 Speclet mod，不得建立、改寫或切換 Herdr layout。同步前已存在的使用者 layout 必須保持原樣。使用者可透過命令面板或 `herdr-app do pane.split` 在目前 tab 手動開啟狀態 pane。

#### Scenario: 同步保留現有 layout

- **WHEN** 使用者執行 Herdr mod 同步入口
- **THEN** 同步不呼叫 layout 建立、修改或切換命令，且既有 layout 內容保持不變

#### Scenario: 手動開啟狀態 pane

- **WHEN** 使用者從命令面板選取「Speclet：任務狀態」或執行 `herdr-app do pane.split`
- **THEN** 狀態 mod 在目前 tab 開啟為右側 pane
