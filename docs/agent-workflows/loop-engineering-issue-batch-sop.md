# 多 Issue 執行 SOP：Loop Engineering

## 目的

讓 AI 逐項完成一批 issue，對每個 issue 分別實作、驗收和保存進度。單一 issue 驗收失敗時，先保存可恢復的 checkpoint，再繼續其他不相依的 issue；只有剩餘工作都受阻或需要使用者介入時才停止整批。

## 觸發與範圍

適用於使用者指定多個 issue，或要求「把 issue 的任務全部執行完畢」的情境。

1. 使用者列出 issue 編號時，只處理該清單，並保留使用者指定順序。
2. 使用者要求完成全部 issue 但未列編號時，從 GitHub Projects 的 `Speclet Roadmap` 取得 Status 為 `In Progress` 或 `Todo` 的 issue。先排 `In Progress`，再依 Priority（P1、P2、P3）與 issue 編號排序；不擴大到 Roadmap 之外的 issue。
3. 開始前讀取 repo 根目錄 `AGENTS.md`、本 SOP、目標 issue、Roadmap 卡片、相關 Speclet change，並檢查工作目錄與分支。保留使用者既有變更。
4. 建立依賴關係。逐項執行，不平行修改共用 checkout。分支、worktree 和 Herdr 驗收依根目錄 `AGENTS.md` 的規定處理。

## PR 與合併模式

多 Issue 批次的預設模式是「建立 PR、繼續執行」：

- 每個 issue 通過驗收後，完成 Speclet tasks、規格和必要檢查，封存 change，commit+push 並建立 PR。
- PR 建立且狀態已記錄後，立即開始下一個不相依的 issue；不等待人類審核、批准或合併。PR 等待審核不是批次停下來的理由。
- 「把 issue 的任務全部執行完畢」只授權執行與建立 PR，不代表授權 AI 合併 PR 到預設分支。整批可以在所有實作都完成、PR 等待審核時結束，回報中須標示「實作已完成，等待 PR 審核／合併」，不得稱為已合併交付。
- 只有使用者明確要求 AI 合併（例如「這批 PR 通過檢查後由你合併」），才採用「AI 合併」模式。此時逐一確認必要 CI、審核及分支保護條件皆已滿足後再合併；不得略過、偽造或繞過任何必要條件。若分支保護要求人類審核、檢查失敗或權限不足，保留 PR 等待處理，繼續下一個不相依 issue，並回報受阻狀態。
- 在 AI 合併模式下，每個 PR 合併到預設分支後，才確認 issue 關閉與 Roadmap 為 Done，再繼續批次。一般 PR 模式則等人類之後合併；在那之前 issue 維持 open，Roadmap 維持非 Done。

## Herdr 畫面驗收與 Windows 鎖定

Herdr 畫面驗收需要桌面工作階段可互動。Windows 鎖定時，UI automation 無法替代實際畫面驗收；不可為了跑驗收停用日常電腦的鎖定。

1. 對影響畫面或互動的變更，在首次同步出可用版本後儘早做短版冒煙測試。依變更檢查標題、SVG、主要互動、語系、視窗縮放及唯讀行為，及早發現 UI/API 問題。
2. 若 Windows 已鎖定或 Herdr 無法操作，完成當下可執行的自動化測試、mod 同步、雜湊與 `herdr-app check`。在 checkpoint／PR 記下待驗 commit、專案路徑，並明列實際通過項目、未驗收畫面項目和解除阻塞的具體動作；不要把待驗收項目勾為完成或封存 change。
3. UI 不可用不得中止其他不相依 issue。先保存目前 issue 的 checkpoint，接著繼續批次；恢復驗收時，從待驗 commit 重新同步 mod，確認雜湊通過且 Herdr 開啟同一個專案路徑，再檢查畫面。
4. 只剩必要畫面驗收時，維持 [Draft PR（草稿合併請求）](../../README.md#draft-pr草稿合併請求)，讓使用者可檢視程式並按清單驗收。PR 必須明確標示畫面驗收待確認；在確認前不加 `Fixes #N`，issue 保持 open，Roadmap 保持 In Progress。
5. 使用者明確回覆畫面驗收通過，或 agent 已實際完成畫面檢查後，在同一 PR branch 用 Speclet CLI 完成相應 task、封存 change，更新 PR 內容加入 `Fixes #N`，再轉成 Ready for review，依本輪授權的模式合併。
6. 若使用者在驗收／封存前已合併 PR，保持未驗收 task 未完成、issue open、Roadmap 為 In Progress。確認合併版本的畫面驗收通過後，從最新 main 建立收尾 PR，補齊 Speclet 封存並以 `Fixes #N` 關聯 issue。長期無人值守驗收可另行評估專用測試 VM 或 UI 自動化，不要求日常 Windows 工作階段保持解鎖。

## 單一 Issue 內層迴圈

對每個 issue 執行以下循環：

1. 整理可驗收條件、相依項目和需要的使用者輸入；在 Speclet change 的 `tasks.md` 記錄工作。只用 Speclet CLI 更新 task 狀態。
2. 實作一小段後執行相關驗證。失敗時先檢查輸出、重現案例和資料流程，再提出不同根因假設；不要重複執行同一個失敗命令，當作新的嘗試。
3. 若有安全且具體的下一個診斷或修正步驟，繼續內層迴圈並重新驗證。修正未經同一驗收重新執行，不可標記為通過。
4. 遇到下列情況之一，將目前 issue 標記為受阻並保存 checkpoint：
   - 必須由使用者調整 prompt、操作 UI、提供資料或授權。
   - 依賴的 issue 尚未完成，且無法安全地先做獨立部分。
   - 驗收條件含糊、可能超出已核准範圍，或牽涉需使用者決定的取捨。
   - 同一失敗經三種不同根因假設仍無進展，或已沒有安全可行的下一步。

## 受阻 Issue 的持久 Checkpoint

受阻不代表整批停止。先記錄以下內容，再切換到下一個不相依的 issue：

- issue 編號與標題、Speclet change 名稱、當前分支與 commit。
- 已完成及未完成的 task；未完成工作不可勾選或封存。
- 實際驗收命令、完整錯誤／結果、已嘗試的根因假設及每次結果。
- 通過、失敗、尚未執行的檢查，以及解除阻塞所需的具體下一步。

持久化方式：

- 有程式或文件差異時，將可恢復的目前狀態 commit 到該 issue 的 WIP branch 並 push。存在可審查差異時建立或更新 draft PR；PR 內容必須列明上述驗收狀態與下一步。驗收未通過時，不使用 `Fixes #N`，不關閉 issue，也不將 Roadmap 設為 Done。
- 沒有可推送的程式差異，但阻塞證據必須跨會話保存時，在 WIP branch 新增 `docs/agent-workflows/checkpoints/issue-<N>.md`，記錄上述資訊並 push。issue 完成並合併後，移除此暫存 checkpoint，除非使用者要求保留為正式文件。
- 將 Roadmap 維持在 `In Progress`。此專案目前沒有 `Blocked` 狀態；在 draft PR 或 checkpoint 標題中清楚標示受阻。
- `.agent_task_state.md` 被 `.gitignore` 排除，只能當本機快取。遺失時，從 Roadmap、issue、已 push 的 branch／PR 和 Speclet 檔案重建進度，不得把暫存檔當成唯一證據。

使用者介入後，回到該 issue 重跑原本失敗的驗收，再更新 checkpoint。未重新驗證前，維持受阻狀態。

## 外層 Issue 迴圈

每個 issue 完成或保存受阻 checkpoint 後：

1. 更新本輪佇列與依賴狀態。
2. 若有下一個不相依且可執行的 issue，切換到它並開始新的內層迴圈。受阻 issue 不得中止其他 issue。
3. 若下一個 issue 依賴受阻項目，先略過該項並繼續其他可執行項目；記錄其依賴原因。
4. 每個 issue 通過驗收後，完成 Speclet tasks、規格和必要檢查，封存 change，commit+push 並建立 PR。依「PR 與合併模式」決定是否等待合併；預設不等待，繼續下一個不相依 issue。
5. PR body 以 `Fixes #<issue-number>` 將最終 PR 連到 issue，並確認 Roadmap 的 `Linked pull requests` 顯示該 PR。這是 GitHub 關聯欄位；若欄位沒有顯示，從 issue 的 Development 區手動建立 PR 關聯，不嘗試直接改寫該欄位。
6. 只有最終 PR 合併到 repo 預設分支後，issue 才算交付完成。等待合併期間可標示為「實作已完成、PR 待審／待合併」，但 issue 保持 open、Roadmap 保持非 Done。GitHub 的關閉關鍵字只會在 PR 目標為預設分支時生效。若是 stacked PR，先讓 PR 合併到 feature branch 並保持 issue open；確保最終合併到預設分支的 PR 含 `Fixes #<issue-number>`。合併後確認 issue 已關閉；若因 base branch、PR body 或其他設定而未自動關閉，手動以 completed 關閉。
7. issue 關閉後確認 Roadmap Status 為 `Done`。若 GitHub Project 的狀態同步沒有自動更新，就明確將該 item 設為 `Done`。之後清理已合併分支與依規定使用的 worktree。

若該 issue 已完成驗收且確定不需要 PR，直接以 completed 關閉 issue，將 Roadmap 設為 `Done`，並在最終回報說明沒有 PR 及原因。若建立了 PR，除非使用者明確要求 AI 合併，否則不自行合併；人類之後合併時再確認 issue 關閉及 Roadmap `Done`。

不要在驗收失敗、WIP PR 尚未合併或只合併到非預設分支時關閉 issue，也不要把 Roadmap 設為 Done。

## 停止條件與回報

當目標佇列全部完成，或剩餘 issue 全部因使用者輸入、權限、外部狀態或相依阻塞而無法繼續時，結束本輪。單一 issue 失敗本身不是整批停止條件。

若執行環境、時間或工具限制迫使本輪中止，先為目前 issue 保存 checkpoint，列出可繼續的下一步。

最終回報逐項列出：issue 狀態、Speclet change、branch／commit／PR、驗收結果、受阻原因和下一步。明確區分已合併完成、已 push 但未合併，以及受阻；不得把後兩者稱為完成。
