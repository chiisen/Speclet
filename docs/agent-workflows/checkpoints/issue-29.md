# Issue #29 checkpoint：Herdr 任務狀態 pane 顯示 display_title 與 SVG 圖示

- Issue：https://github.com/chiisen/Speclet/issues/29
- Speclet change：`status-pane-display-title`
- Branch：`issue-29-status-display-title`
- Checkpoint 前 HEAD：`7a19662`
- Roadmap：In Progress；issue 保持 open，等待 PR 合併

## 進度

- 完成：T001 `display_title` 語系解析與 slug fallback、T002 讀取每個 change 的 proposal、T003 狀態卡片顯示標題/slug/SVG、T004 更新 spec/README/CHANGELOG 並執行檢查與同步。
- 完成：T005 由使用者確認目前 Herdr 畫面正常、沒有問題。
- Speclet change 已完成 5/5 並封存至 `speclet/changes/archive/2026-11-30-status-pane-display-title`。
- 右側卡片仍顯示進度數與 progress bar；提案讀取失敗時以 change slug fallback，不阻止卡片顯示。

## 驗收證據

- `node --test`（工作目錄 `integrations/herdr`）：28 項通過，0 項失敗。
- `herdr-app check integrations/herdr/mods/speclet-status`：通過。
- `node integrations/herdr/scripts/sync-herdr.mjs`：modFiles synced、hashes passed、modCheck passed、Herdr PATH 的 Speclet CLI available、activeLayout 為 `speclet`；screen 標示 pending。
- display_title helper 測試涵蓋英文、繁中、proposal 缺少、標題空白及本地 SVG 素材。
- 畫面驗收：使用者確認右側任務狀態目前顯示正常、無問題；本 checkpoint 不記錄未由 agent 親自觀察的截圖細節。

## 恢復步驟

1. PR #31 已完成驗收，描述應含 `Fixes #29` 並保持 `herdr-mod(Herdr 模組)` label。
2. PR 合併後確認 issue #29 自動關閉、Roadmap 狀態變成 Done。
3. 確認 PR 已合併後刪除此暫存 checkpoint。
