## MODIFIED

### Requirement: 選用的唯讀 Herdr 任務狀態面板

狀態 pane 必須每 10 秒自動重新讀取目前 Herdr 專案的 Speclet 狀態，切換專案時立即捨棄舊資料並讀取新專案。狀態 pane 不提供手動重新整理按鈕。其他既有的唯讀狀態顯示、錯誤提示與任務卡片行為維持不變。

#### Scenario: 狀態定時自動更新

- **WHEN** 狀態 pane 在目前專案開啟
- **THEN** mod 每 10 秒自動讀取一次 Speclet 狀態，且標題列沒有手動重新整理按鈕

#### Scenario: 切換專案後立即更新

- **WHEN** Herdr 切換目前專案
- **THEN** pane 捨棄前一個專案資料並立即讀取新專案狀態，不需使用者點擊重新整理
