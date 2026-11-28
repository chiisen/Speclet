# Speclet Herdr 任務狀態

這是 Speclet 的選用 Herdr mod。它會在目前 tab 的右側 pane 顯示目前專案的進行中變更及已完成／總任務數。Speclet CLI 本身不依賴 Herdr。

## 安裝

先依 repo 根目錄 README 安裝可執行的 `speclet` CLI，再安裝 mod。Herdr 主機執行 `speclet` 時必須能從 `PATH` 找到 CLI；遠端 space 需在遠端機器安裝 CLI。

macOS／Linux 將 repo 路徑代換為此 repo 的位置：

~~~sh
HERDR_APP_HOME="$HOME/.config/herdr-app"
mkdir -p "$HERDR_APP_HOME/mods"
cp -R /path/to/Speclet/integrations/herdr/mods/speclet-status "$HERDR_APP_HOME/mods/"
~~~

Windows PowerShell 範例：

~~~powershell
$repo = 'D:\path\to\Speclet'
$herdrHome = if ($env:HERDR_APP_HOME) { $env:HERDR_APP_HOME } else { Join-Path $HOME '.config\herdr-app' }
$mods = Join-Path $herdrHome 'mods'
New-Item -ItemType Directory -Force -Path $mods | Out-Null
Copy-Item -Recurse (Join-Path $repo 'integrations\herdr\mods\speclet-status') $mods
~~~

## 建立比例式右側面板版面

先安裝 Herdr mod，並確認 Node.js 與 Herdr 都可從目前終端機使用。從 repo 根目錄、在 Herdr 開啟時執行：

~~~sh
node integrations/herdr/scripts/dock-panel.mjs
~~~

腳本會複製 Herdr 內建的 `main` layout 為 `speclet`，將主要工作區與 Speclet 狀態欄設成 4:1 權重，讓狀態欄分配固定 sidebar 之後可用寬度的約 20%，然後切換到新 layout。狀態欄限制在 280–640px；觸及上下限時實際比例會偏離 20%。Herdr 的 `main` 和內建 mods 不會被修改。來源 layout 必須恰有一個 `work` 節點，否則腳本會停止且不寫入 layout。若 `speclet` layout 已存在，腳本會先切回 `main`，並將舊檔備份為 `layouts/speclet.json.old-<時間>` 再重建。Herdr 更新後可重跑腳本，從新版 `main` 重新產生。

切回內建版面：

~~~sh
herdr-app do layout.switch '{"name":"main"}'
~~~

若 Herdr 沒有自動切換成功，可執行 `herdr-app do layout.switch '{"name":"speclet"}'`。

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
