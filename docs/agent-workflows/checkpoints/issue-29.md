# Issue #29 checkpoint：Herdr 任務狀態 pane 顯示 display_title 與 SVG 圖示

- Issue：https://github.com/chiisen/Speclet/issues/29
- Speclet change：`status-pane-display-title`
- Branch：`issue-29-status-display-title`
- Checkpoint 前 HEAD：`7a19662`
- Roadmap：In Progress；issue 保持 open

## 進度

- 完成：T001 `display_title` 語系解析與 slug fallback、T002 讀取每個 change 的 proposal、T003 狀態卡片顯示標題/slug/SVG、T004 更新 spec/README/CHANGELOG 並執行檢查與同步。
- 未完成：T005 Herdr 畫面驗收；Windows 桌面鎖定，尚未檢查右側 pane 實際畫面、窄寬度及卡片點擊。
- 右側卡片仍顯示進度數與 progress bar；提案讀取失敗時以 change slug fallback，不阻止卡片顯示。

## 驗收證據

- `node --test`（工作目錄 `integrations/herdr`）：28 項通過，0 項失敗。
- `herdr-app check integrations/herdr/mods/speclet-status`：通過。
- `node integrations/herdr/scripts/sync-herdr.mjs`：modFiles synced、hashes passed、modCheck passed、Herdr PATH 的 Speclet CLI available、activeLayout 為 `speclet`；screen 標示 pending。
- display_title helper 測試涵蓋英文、繁中、proposal 缺少、標題空白及本地 SVG 素材；Herdr 畫面 fallback 尚未手動驗收。

## 恢復步驟

1. 解鎖 Windows，確認 Herdr 目前開啟 `D:\github\chiisen\Speclet` 並使用右側「Speclet：任務狀態」pane。
2. 確認目前變更卡片主標題顯示 `display_title.zh-TW`、slug 作次要識別、本地 SVG 顯示，任務數/進度/點擊明細仍正常。
3. 檢查窄 pane 下長標題不遮住 slug 與進度；以 helper 測試補足 missing/blank metadata fallback，必要時建立臨時 fixture pane 驗證實際 fallback。
4. 重跑 Herdr 畫面驗收後完成 T005、封存 Speclet change，將 PR 改為正式 PR 並加入 `Fixes #29`；合併後刪除此 checkpoint。
