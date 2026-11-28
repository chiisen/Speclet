## MODIFIED

### Requirement: 以固定寬度 layout 停靠任務狀態

以 layout 停靠 Speclet 任務狀態時，狀態欄必須位於主要工作區右側。主要工作區與狀態欄使用 4:1 權重分配固定 sidebar 以外的可用寬度；狀態欄最小為 280px、最大為 640px。若來源 `main` layout 沒有且僅有一個 `work` 節點，安裝腳本必須停止且不寫入錯誤 layout。複製 `main`、在建立前備份既有自訂 layout、切換至 `speclet` 的保護行為維持不變。

#### Scenario: 產生比例式 Speclet 版面

- **WHEN** 使用者在 Herdr 開啟時執行 `node integrations/herdr/scripts/dock-panel.mjs`
- **THEN** 腳本以內建 `main` 為來源建立 `speclet` layout，主要工作區與最右側 `speclet-status` 欄以 4:1 權重分配，且狀態欄範圍為 280–640px

#### Scenario: 拒絕不支援或模糊的 main 結構

- **WHEN** Herdr `main` layout 不是 row、缺少 `work` 節點或包含多個 `work` 節點
- **THEN** 腳本停止並顯示清楚錯誤，不寫入錯誤 layout
