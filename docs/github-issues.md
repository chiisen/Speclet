# 建立 GitHub issue 與 PR

這份文件說明 `chiisen/Speclet` 的 issue type 與 label。`AGENTS.md` 只要求建立時必須設定它們；名稱與限制以這份文件為準。

## 建立 issue

每張新 issue 必須同時有：

- 一個現有的 issue type。
- 至少一個範圍 label：`cli(命令列)`、`docs(文件)` 或 `herdr-mod(Herdr 模組)`。

先查是否已有相同 issue。沒有才建立。內容寫明受影響版本、最小重現步驟、預期與實際結果，以及影響。不要放入密鑰或個人資料。

`gh issue create` 不能在建立時帶 type。建立後立刻查這個 repo 的 `issueTypes`，用 issue 的 node id 呼叫 `updateIssue`，設定對應的 `issueTypeId`。Label 用 `gh issue edit <編號> --add-label "cli(命令列)"` 這類完整名稱設定。

## Issue type

Type 屬於 GitHub 帳號 `chiisen`，不是 Speclet 專用。改名會影響這個帳號底下的其他 repo。Agent 不得自行改名、停用或刪除 type。

| 名稱 | 使用時機 |
| --- | --- |
| `bug(缺陷)` | 已確認的缺陷 |
| `feature(功能)` | 新功能或行為變更 |
| `task(任務)` | 文件、說明或例行維護 |

搜尋時寫出完整名稱，例如 `is:issue type:"bug(缺陷)"`。`type:pr` 的意思是「這筆是 pull request」，不是缺陷。

尚未確認的現象不要開 `bug(缺陷)`。有具體影響時先寫進任務回報。

## Label

名稱格式是 `英文鍵(中文)`，括號前不加空格。`herdr-mod(Herdr 模組)` 用連字號，因為它指的是 Speclet 的選用 Herdr mod，不是整個 Herdr 應用程式。只能使用下表已有的名稱。

範圍 label 是每張 issue 至少要有一個的：

| 名稱 | 使用時機 |
| --- | --- |
| `cli(命令列)` | Speclet CLI |
| `docs(文件)` | 文件與說明 |
| `herdr-mod(Herdr 模組)` | `integrations/herdr/` 的 mod、layout 或同步工具 |

一件工作同時碰到多個範圍時，貼上所有對應的範圍 label。

其餘 label 只在該情況成立時才貼，不代替範圍 label，也不要因為 type 是 `bug(缺陷)` 就再貼同名 label。Type 回答「這是哪一種工作」，label 回答「改到哪裡」或「現在是什麼狀況」。

| 名稱 | 使用時機 |
| --- | --- |
| `bug(缺陷)` | 不使用。種類改由 issue type 表示 |
| `enhancement(增強)` | 不使用。種類改由 issue type 表示 |
| `duplicate(重複)` | 已有相同的 issue 或 PR |
| `invalid(無效)` | 不成立 |
| `question(提問)` | 需要更多資訊 |
| `wontfix(不處理)` | 不會進行 |
| `accessibility(無障礙)` | 影響身心障礙者使用 |
| `good first issue(適合入門)` | 適合新人的第一項工作 |
| `help wanted(需要協助)` | 需要額外協助 |

`good first issue(適合入門)` 和 `help wanted(需要協助)` 已不是 GitHub 原本的固定名稱，不會再被當成給新貢獻者的特殊標記。

## 建立 PR

PR 沒有 issue type。`Fixes #<編號>` 只建立連結；合併後可關閉該 issue，但不會複製 label。

建立 PR 時，把每張所連結 issue 的 label 照抄到 PR。多張 issue 的 label 取聯集。`gh pr edit --add-label` 若因 Projects classic 的 API 失敗，改對 `repos/chiisen/Speclet/issues/<PR 編號>/labels` 送出 REST 請求。PR 與 issue 的 label 使用同一組 issue API。

沒有連結 issue 的 PR 仍要依修改範圍貼範圍 label，並在回報中說明它沒有對應 issue。

PR 清單不能用 issue type 篩選。用 label 或標題，例如 `label:"cli(命令列)"` 或 `is:pr cli in:title`。
