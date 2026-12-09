# Speclet 專案 Agent 指南

## 功能開發使用 Speclet

新增使用者可見功能或修改既有行為時，請用本 repo 的 Speclet CLI 記錄工作進度：

1. 閱讀 README 的安裝與 PATH 設定說明，並用 `command -v speclet` 確認 CLI 可用。
2. 如果專案還沒有 `speclet/` 資料目錄，請在專案根目錄執行 `speclet init`。若初始化失敗或目錄結構無效，先停止並回報錯誤，不要覆寫現有資料。
3. 若專案已有有效的 `speclet/`，先執行 `speclet context --json`。這個輸出是現行 Requirement 名稱、進行中變更和最近封存變更的索引。依索引路徑開啟需要的規格或變更檔。索引沒有需求正文、提案正文或情境正文；修改某項需求前必須打開對應的 `spec.md`。此索引不證明程式行為符合規格。
4. 使用 `speclet change new <name>` 建立變更。在 `proposal.md` 填寫 `display_title.en` 與 `display_title.zh-TW`（供介面顯示的精簡標題），並說明原因；於 `tasks.md` 列出可驗收的待辦；在每個受影響功能的 `specs/<capability>/spec.md` 記錄規格差異。封存前不得留下空白標題。
5. 實作時，用 `speclet task done` 或 `speclet task undone` 更新待辦狀態。若改變程式行為，請新增或更新測試，並執行相關檢查。
6. 工作完成前，用 `speclet change show <name>` 和 `speclet change list` 檢查變更。所有待辦完成、規格差異也符合實際交付內容後，才執行 `speclet archive <name>`。
7. 完成時回報 Speclet change 名稱、是否已封存，以及哪些檢查未能執行。Speclet 管理本機規格檔案；Git commit、branch 和 push 依使用者指示另行處理。

文件修改或例行維護若不改變產品行為，就不必建立 Speclet change。

`docs/superpowers/` 存放本機規劃草稿。只有任務明確指定時才讀取。現行需求查 `speclet/specs/`，批次待辦依 issue 清單或 Roadmap。

目前的 agent 若尚未安裝 Speclet skill，先執行 `speclet agent skill` 讀取完整指引；若目前 CLI 不支援此命令，再讀 `skills/speclet/SKILL.md`。向使用者說明將安裝的內容，經使用者審核同意後，再依目前的 agent 環境自行安裝。未取得同意前不要寫入。安裝位置與方式由 agent 判斷。

使用者可見的功能仍用 Speclet change，並放在功能分支與 PR。只修改 agent 指引、且該指引不依賴尚未合併的程式時，直接在 `main` 上修改；這包括 `AGENTS.md`、`skills/speclet/` 和 `docs/github-issues.md`。不要為了這類修改建立 Speclet change 或功能分支。指引若描述的命令或檔案還不在 `main`，就和那個功能留在同一分支，避免 `main` 上的 agent 照做不存在的步驟。使用者要求提交時，這類指引直接 commit 並 push 到 `main`。

## Git 更新後同步 Speclet 狀態

在此 repo 執行成功的 `git pull` 或 merge 後，檢查遠端帶入的 Speclet archive 是否已有本機同名 active change，避免 Herdr 面板繼續顯示舊進度：

1. 執行 `speclet change list --json`，並檢查本機同名 change 與新帶入的 `speclet/changes/archive/` 內容。
2. 若 PR 已合併且 archive 的 `tasks.md` 全部完成，而本機 active 副本仍有未完成項目，先確認它確實是同一個 change，再用 `speclet task done <change> <task-id>` 同步完成狀態；不得只因名稱相同就把不同工作標成完成。
3. 若 `speclet archive <change>` 回報封存目標已存在，逐檔比對 active 副本與既有 archive。只有在內容相同，或差異已確認是過時且不含唯一資訊後，才移除重複的 active 副本；有未解差異時保留檔案並回報，不可覆寫或刪除。
4. 再執行 `speclet change list --json` 確認 active 清單正確。Herdr pane 會依目前開啟的專案路徑讀取 CLI 結果；等候面板自動更新後確認畫面。

## 單一任務與 worktree 交付流程

worktree 的選擇依任務類型與驗收方式決定，不以「是否只有一個任務」作為唯一條件。單一任務預設使用目前 checkout；文件類或不需 Herdr 畫面驗收的工作，可在需要隔離時使用 worktree。修改 Herdr mod、layout 或同步行為時，預設留在 Herdr 已開啟的 checkout；只有使用者明確要求 worktree 時才例外使用。

1. 在目前 checkout 以 Speclet CLI 建立 change、更新待辦並實作；任務狀態只透過 `speclet task done/undone` 修改。
2. Herdr 狀態面板讀取 Herdr 目前開啟的專案路徑。若使用者要求 Herdr 工作採用 worktree，必須讓 Herdr 開啟該 worktree，再以 `speclet change list --json` 和 Herdr 畫面驗收同一路徑；Herdr 指向 main 時，不得把 main 畫面當作 worktree 狀態驗收。未能切換 Herdr 路徑時，明確回報 UI 驗收受阻。
3. 實作與檢查完成後，先完成所有 Speclet 待辦並封存 change，再檢查差異、提交及依使用者要求 push 或建立 PR。不要為了讓畫面顯示完成而手動改寫 `tasks.md`。
4. PR 合併後更新本機 main，依「Git 更新後同步 Speclet 狀態」核對 active change 與 archive；確認面板狀態已反映更新。只清理已合併的分支。若此任務有使用 worktree，必須先確認 worktree 乾淨且 PR 已合併，再移除該 worktree，最後刪除本地及遠端已合併分支；不得移除其他任務的 worktree。

## 多 Issue 批次執行（Loop Engineering）

使用者要求執行多個 issue，或說「把 issue 的任務全部執行完畢」時，先讀取 [`docs/agent-workflows/loop-engineering-issue-batch-sop.md`](docs/agent-workflows/loop-engineering-issue-batch-sop.md)，再按其中流程逐項執行。每個 issue 都要獨立驗收與 checkpoint；單一 issue 受阻時，不要因此停止其他不相依的 issue。預設為每個通過驗收的 issue 建立 PR 後立即繼續下一個不相依 issue，不等待人工審核或合併；「把 issue 的任務全部執行完畢」本身不授權 AI 合併到預設分支。只有使用者明確要求 AI 合併時，才依 SOP 的授權合併模式處理，且不得繞過分支保護或必要檢查。

- 使用者明列的 issue 清單是本輪範圍。使用者說要完成全部 issue 但未列編號時，以 Speclet Roadmap 中非 Done 的 issue 為佇列；依 In Progress 優先、再依 Priority 和 issue 編號排序。不要擴大到 Roadmap 以外的 GitHub issue。
- 驗收失敗時，記錄實際命令、完整錯誤與已嘗試的不同修正；保留未完成的 Speclet task，issue 保持 open，Roadmap 保持 In Progress。若有變更，提交並 push 到該 issue 的 WIP branch；有可審查差異時建立或更新 [Draft PR（草稿合併請求）](README.md#draft-pr草稿合併請求)，清楚記錄通過、失敗、未執行項目和下一步，不加 `Fixes #N`。
- 受阻 issue checkpoint 完成後，繼續下一個不相依的 issue。若沒有安全可行的下一步、需要使用者決定／操作，或相同失敗在三種不同根因假設下仍無進展，先通知受阻原因，再繼續其他可執行項目。
- `.agent_task_state.md` 已列入 `.gitignore`，只能當本機暫存提示，不能作為唯一或持久進度紀錄。跨會話狀態以 GitHub Roadmap、issue、已 push 的 branch／PR 及 repo 內 Speclet tasks/archive 為準；必要的阻塞證據依 SOP 保存。
- 驗收通過且最終 PR 合併到預設分支後，確認 issue 已關閉；若 GitHub 未自動關閉，手動以 completed 關閉，再確認 Roadmap 為 Done。`Linked pull requests` 應反映 issue 關聯的 PR；若未顯示，依 SOP 修復 issue–PR 關聯，不把它當成可手動切換的 URL 欄位。
- 整批結束時分別回報實作已完成但 PR 待審／待合併、已合併交付與受阻的 issue，以及 commit／PR、Roadmap 與 issue 狀態、驗收證據和下一步。

## Herdr mod 同步與驗證（獨立於 Speclet）

此流程適用於 `integrations/herdr/` 下會改變 mod、layout 或同步工具行為的程式修改，不依賴是否建立或完成 Speclet change。單純編輯文件不必同步。

1. Repo 內的 `integrations/herdr/` 是來源，不代表目前電腦的 Herdr 已更新。Herdr 設定目錄優先使用環境變數 `HERDR_APP_HOME`；未設定時使用 `$HOME/.config/herdr-app`。Windows 使用 PowerShell 時，預設為 `$HOME\.config\herdr-app`。
2. Herdr 功能實作完成後、回報完成前，執行 `integrations/herdr/README.md` 定義的同步入口。只更新專案管理的 mod 檔案並保留其他檔案；同步入口不得建立、改寫或切換使用者 layout。Speclet 狀態 pane 由使用者透過命令面板或 `herdr-app do pane.split` 手動開啟，不要在 mod 載入生命週期改寫 layout。
3. 分開驗證受管理來源檔與安裝檔雜湊一致、`herdr-app check <安裝的 mod 目錄>` 通過、Herdr 桌面程序的 PATH 能執行 `speclet`、手動開啟 pane 的命令可用，以及 Herdr 實際畫面顯示新版。layout 由使用者管理，不要求同步入口建立或切換 layout。`herdr-app check` 不等於畫面驗收，也不等於 CLI 找得到；Herdr 未執行或無法確認畫面時，明確回報畫面待驗證。
4. CLI 檢查不得只用目前互動 shell 的 `command -v`。macOS 以 `/etc/paths` 與 `/etc/paths.d` 組成 PATH 後執行 `env -i HOME="$HOME" PATH="$gui_path" speclet change list --json`。找不到執行檔，或 pane 出現 `cannot start speclet`、`No such file or directory`、`os error 2` 時，直接依 README 安裝 CLI，並把執行檔放到該 PATH 上（macOS 可連結到 `/opt/homebrew/bin/speclet`），再用同一 PATH 重跑。不要先詢問要不要安裝。這項結果與其他驗證分開回報。
5. 沙箱回報拒絕存取時，狀態是未知，不可推論為檔案不存在或未安裝。使用者已授權同步時，直接以核准的升權方式重試檢查／同步，不要要求使用者重複提醒；若升權遭拒或仍失敗，回報受阻且不可宣稱同步完成。
6. Herdr mod 安裝在執行桌面 Herdr 的本機；若目前專案位於遠端 space，另確認遠端機器能執行 Speclet CLI。最終回報分別列出磁碟同步、CLI 載入檢查、Herdr PATH 上的 CLI、手動 pane 命令和畫面狀態，不可用其中一項代替其他項。
7. Repo 根目錄的 `AGENTS.md` 是專案規則；`$HERDR_APP_HOME/AGENTS.md` 是 Herdr 產生的 app 使用指南，兩者用途不同，不要把專案規則寫進 app 產生檔。Herdr 文件會在 app 啟動時重寫其指南。
8. 若 `AGENTS.md` 在工作途中更新，現有 agent 的上下文不一定同步更新。繼續 Herdr 工作或執行同步前，重新讀取最新的 repo `AGENTS.md`；若目前 harness 無法刷新指引，重新啟動 agent/session 後再繼續。

### Herdr 畫面驗收與 Windows 鎖定

- 變更影響 Herdr 畫面或互動時，在首次同步出可用版本後儘早做短版畫面冒煙測試；不要把第一次實際操作留到 issue 收尾。
- Windows 鎖定或 Herdr 畫面無法操作時，不要停用日常電腦的鎖定，也不要宣稱畫面驗收通過。先完成可執行的測試、同步與載入檢查，記錄待驗收項目，並繼續其他不相依 issue。
- 必要畫面驗收未完成時，維持 Draft PR。記下待驗 commit、專案路徑及操作清單。恢復驗收時從該版本重新同步 mod，確認雜湊和 Herdr 開啟的路徑。
- 使用者明確確認畫面正常，或 agent 實際完成畫面檢查後，才用 Speclet CLI 完成對應 task、封存 change，並在同一個 PR 加入 `Fixes #<issue-number>`，再轉成 Ready for review。驗收前保持 issue open、Roadmap 為 In Progress，不封存未完成的 change。
- 若 PR 在 Speclet change 封存前已合併，保持剩餘 task 未完成。確認畫面驗收通過後，從最新 main 建立收尾 PR 完成封存。長期無人值守的 UI 驗收應另評估專用測試 VM／自動化；不可要求日常 Windows 工作階段長時間保持解鎖。

多 Issue 批次的 checkpoint、PR 與續跑細節見 [`docs/agent-workflows/loop-engineering-issue-batch-sop.md`](docs/agent-workflows/loop-engineering-issue-batch-sop.md)。

## 處理 Speclet 工作中發現的缺陷

按照目前任務已確認的範圍與驗收條件處理：

- **缺陷在目前範圍內，且影響驗收。** 在這次 change 中修復，重跑原本會失敗的案例，並回報結果；不必另開 issue。
- **缺陷擋住驗收，修復又需要擴大範圍。** 說明目前卡住的部分和所需修改，讓使用者決定是否納入本次工作。其他不受影響的工作可以繼續。
- **已確認的缺陷與本次無關，也不影響驗收。** 先查 `chiisen/Speclet` 是否已有相同缺陷的 issue。有的話回報連結；沒有的話建立 GitHub issue，寫明受影響版本、最小重現步驟、預期與實際結果，以及影響。不要放入密鑰或個人資料。建立 issue 後繼續原任務，修復時程由使用者決定。如果無法查重或建立 issue，附上可直接提交的草稿，並說明原因。
- **還沒確認的現象或改進想法。** 若有具體影響，寫進任務回報。確認是缺陷後才開 type 為 `bug(缺陷)` 的 issue。
- **建立新的 GitHub issue。** 必須設定一個現有的 issue type，以及至少一個現有的範圍 label。不可留空，也不可自創新名稱。建立 PR 時，把所連結 issue 的 label 照抄到該 PR。GitHub 不會自動帶過去。名稱、選項和操作步驟見 `docs/github-issues.md`。

之後修復已追蹤的缺陷時，記錄重跑原案例的結果。修復已驗證且 PR 以預設分支為目標時，在 PR 使用 `Fixes #<issue-number>`，讓 issue 在合併時關閉。這不會把 issue 的 label 複製到 PR。
