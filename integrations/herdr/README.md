# Speclet Herdr 任務狀態

這是 Speclet 的選用 Herdr mod。它會在目前 tab 的右側 pane 顯示目前專案的進行中變更及已完成／總任務數。Speclet CLI 本身不依賴 Herdr。

## 安裝或更新

先依 repo 根目錄 README 安裝可執行的 `speclet` CLI，並確認 Herdr 主機的 `PATH` 能找到它；遠端 space 需在遠端機器安裝 CLI。從 repo 根目錄執行唯一同步入口：

~~~sh
node integrations/herdr/scripts/sync-herdr.mjs
~~~

入口只更新 `mods/speclet-status` 內 repo 管理的檔案，保留 Herdr 或使用者放入的其他檔案；不建立、不修改或切換 layout。同步後需在 Herdr 使用「Speclet：任務狀態」命令，於目前 tab 手動開啟右側 pane。

同步報告分開列出受管理檔案、雜湊、`herdr-app check`、目前終端機的 `speclet change list --json` 及作用中 layout（僅供參考）。`ready` 代表 mod 檔案、載入檢查和 CLI 檢查通過；不代表畫面已載入或完成視覺驗收。若 Herdr 未執行或 CLI 無法連線，報告會標示未知／未完成並以非零狀態結束。入口可安全重跑且不會改寫 layout。

## 單次開啟右側 pane

- Windows／Linux：在 Herdr 按 Ctrl+Shift+P。
- macOS：在 Herdr 按 Command+Shift+P。
- 搜尋並選取「Speclet：任務狀態」。

也可以從目前焦點 pane 右側臨時開啟：

~~~sh
herdr-app do pane.split '{"direction":"right","mod":"speclet-status"}'
~~~

臨時 pane 留在目前 tab，可使用 Herdr pane 控制調整、關閉或再次開啟。分割比例由 Herdr 決定。pane 會跟隨目前 Herdr 專案；切換專案時清除舊資料並重新讀取。每 10 秒自動更新，不提供手動重新整理按鈕。介面支援英文與繁體中文，首次使用預設英文；語系偏好會保存在 Herdr shared state，並在下次開啟時沿用。任務名稱和內容維持原文。

右側 pane 的每張變更卡片依目前語系顯示 proposal 的 `display_title`，change slug 作為次要識別並附本地 SVG 圖示。若提案或目前語系標題缺漏、空白或無法讀取，卡片使用 change slug，仍保留任務數、進度條及點擊開啟唯讀明細。卡片也會顯示第一項未完成的待辦。零項任務時顯示「尚未列出待辦」，全數完成時顯示「待確認封存」。若使用舊版 Speclet CLI，請點卡片查看待辦，或更新 CLI 以直接在卡片看見摘要。

## 限制

- mod 只執行 `speclet change list --json` 和檢查 `speclet/` 是否存在；不會寫入 Speclet 資料、勾選任務、派工或呼叫 agent。
- 專案未初始化、CLI 不存在、CLI 失敗和輸出不是有效 JSON 會顯示不同提示，不會把錯誤當成空清單。
- Herdr 桌面 pane 需在 Herdr 中實際開啟才完成畫面驗收；純 Node 測試不代表桌面畫面已驗證。

點擊變更卡片時，任務明細以精簡遊戲任務卡顯示 proposal 的雙語 `display_title`、change slug、任務完成數與本地 SVG 小夥伴。任務列保留 ID 與原文，完成狀態以本地 SVG 圖示呈現；Requirement 區預設收合，點擊標題列展開。若提案標題缺漏或無法讀取，會使用 change slug。素材隨 `speclet-status` mod 同步，不連線下載，也不加入點數或獎勵。

## 畫面驗收與 Windows 鎖定

PR 標示「畫面待驗收」，表示還需要在 Herdr 桌面查看或操作。同步報告可能同時顯示 `overall: ready` 和 `screen: pending`，表示 mod 檔案、雜湊、載入與 CLI 檢查已通過，實際畫面仍待確認。Windows 鎖定時可先完成可執行的檢查、保留驗收清單，並繼續其他不相依的 issue。等方便時再解鎖操作，平時可照常鎖定電腦。

1. 確認 PR 列出的待驗 commit（提交版本）與專案路徑。後續 issue 的同步可能已更新同一份本機 mod。
2. 從待驗版本的 repo 根目錄重跑[同步指令](#安裝或更新)，確認報告顯示 `hashes: passed`。在 Herdr 開啟同一個專案路徑，關閉舊的狀態 pane，再用「Speclet：任務狀態」開啟。
3. 依 PR 清單檢查改動，例如標題與 SVG 是否正確、點擊 Requirement 是否能展開及收合。回覆「畫面驗收通過」，或指出哪個項目與預期不同。
4. 畫面通過後，維護者會完成 Speclet 封存並更新同一個 PR，加入 `Fixes #N`，再將 [Draft PR（草稿合併請求）](../../README.md#draft-pr草稿合併請求) 轉成 Ready for review。這時再合併。若 PR 已提早合併，畫面驗收仍須完成。Issue 會保持 open、Roadmap 維持 In Progress，等驗收通過並合併封存的收尾 PR 後再結案。

## 測試

~~~sh
cd integrations/herdr
node --test
~~~
