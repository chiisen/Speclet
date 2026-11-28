# Speclet Herdr 任務狀態

這是 Speclet 的選用 Herdr mod。它會在目前 tab 的右側 pane 顯示目前專案的進行中變更及已完成／總任務數。Speclet CLI 本身不依賴 Herdr。

## 安裝或更新

先依 repo 根目錄 README 安裝可執行的 `speclet` CLI，並確認 Herdr 主機的 `PATH` 能找到它；遠端 space 需在遠端機器安裝 CLI。從 repo 根目錄執行唯一同步入口：

~~~sh
node integrations/herdr/scripts/sync-herdr.mjs
~~~

入口會更新 `mods/speclet-status` 內 repo 管理的檔案，不會刪除 Herdr 或使用者放入的其他檔案；然後建立／更新 `speclet` layout，讓 `work` 與狀態欄維持 4:1 權重。狀態欄限制在 280–640px；觸及上下限時實際比例會偏離 20%。若 `speclet` layout 已存在，入口先要求 Herdr 切回 `main`，再將舊檔備份為 `layouts/speclet.json.old-<時間>` 後重建；Herdr 的 `main` 和內建 mods 不會被修改。來源 layout 必須恰有一個 `work` 節點，否則不會寫入新 layout。

同步報告分開列出受管理檔案、雜湊、`herdr-app check`、目前終端機的 `speclet change list --json`、layout 檔案及作用中 layout。`ready` 代表這些檢查通過；它不代表畫面已載入或完成視覺驗收。若 Herdr 未執行或 CLI 無法連線，報告會標示未知／未完成並以非零狀態結束。入口可安全重跑。

切回內建版面：

~~~sh
herdr-app do layout.switch '{"name":"main"}'
~~~

如果自動切換未完成，可執行 `herdr-app do layout.switch '{"name":"speclet"}'`，再用 `herdr-app status` 確認。`dock-panel.mjs` 是同步入口使用的 layout 實作模組，不作為獨立安裝指令執行。

## 單次開啟右側 pane

- Windows／Linux：在 Herdr 按 Ctrl+Shift+P。
- macOS：在 Herdr 按 Command+Shift+P。
- 搜尋並選取「Speclet：任務狀態」。

也可以從目前焦點 pane 右側臨時開啟：

~~~sh
herdr-app do pane.split '{"direction":"right","mod":"speclet-status"}'
~~~

臨時 pane 留在目前 tab，可使用 Herdr pane 控制調整、關閉或再次開啟。分割比例由 Herdr 決定。固定 layout 和臨時 pane 都會跟隨目前 Herdr 專案；切換專案時清除舊資料並重新讀取。每 10 秒自動更新，也可以按「重新整理」。

## 限制

- mod 只執行 `speclet change list --json` 和檢查 `speclet/` 是否存在；不會寫入 Speclet 資料、勾選任務、派工或呼叫 agent。
- 專案未初始化、CLI 不存在、CLI 失敗和輸出不是有效 JSON 會顯示不同提示，不會把錯誤當成空清單。
- Herdr 桌面 pane 需在 Herdr 中實際開啟才完成畫面驗收；純 Node 測試不代表桌面畫面已驗證。

## 測試

~~~sh
cd integrations/herdr
node --test
~~~
