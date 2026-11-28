## ADDED

### Requirement: 更新後自動關閉舊版任務狀態浮層

當已開啟的舊版 Speclet 任務狀態 popup overlay 因 mod 更新而重新載入時，更新後的 mod 必須使用 Herdr 提供的 overlay ID 關閉該舊浮層，避免它與右側 pane 同時顯示。此清理只能關閉目前 Speclet 狀態 mod 自己的舊 overlay，不得關閉其他 overlay。一般右側 pane 與固定 layout 載入時，不得執行 overlay 關閉。

#### Scenario: 更新後關閉舊版狀態 popup

- **GIVEN** 舊版 Speclet 任務狀態 popup overlay 正在顯示
- **WHEN** Herdr 重新載入已更新的 `speclet-status` mod
- **THEN** mod 使用 `props().overlay` 關閉自己的舊 popup，且只留下目前 layout 或 pane 中的狀態面板

#### Scenario: 沒有舊版 overlay 時不關閉其他視窗

- **GIVEN** `speclet-status` mod 以一般 pane 或固定 layout 載入，且沒有 overlay ID
- **WHEN** mod 初始化
- **THEN** 不呼叫 Herdr overlay 關閉介面
