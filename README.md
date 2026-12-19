# Speclet

Speclet 是一個本機優先的規格驅動開發 CLI，目標是在單一專案中，以容易閱讀的檔案管理規格、變更提案與任務清單。

## 從一個需求開始

1. **說一次要改什麼、怎樣算完成。** 已經有 GitHub issue，就把連結交給協作的 AI。例如：「移除 Herdr 的重新整理按鈕。切換專案後，面板仍要自動顯示新專案的進度。」
2. **由 AI 選擇需要的紀錄。** 改錯字可以直接改文件。修復已寫入規格的行為，可引用原需求並記錄重跑結果。新增或改變行為時，AI 把原因和 issue 連結寫進提案，把可驗收的工作列為待辦，再把預期行為寫進規格差異。你只需確認摘要符合原意，或補充影響實作的決定。
3. **看進度時，先找下一個動作。** Herdr 卡片上的 `4/5` 表示五項任務已完成四項。右側卡片會列出第一項未完成的待辦，點卡片可看完整清單。終端機可用 `speclet change show <name>` 查看同樣的提示。交接時，AI 應說明由誰接手、做什麼、看到什麼算通過。例如：「等你驗收：切換 Herdr 專案，確認面板顯示新專案的進度。」若下一步由 AI 執行，就由 AI 繼續工作。驗收通過後，AI 更新待辦並封存變更。

自行操作 CLI 可跟著[第一個變更教學](docs/tutorials/first-change.md)練習。與 AI 協作可直接看[功能開發與交接範例](docs/tutorials/ai-feature-workflow.md)。

## 專案狀態

MVP 已採 Go 實作，提供初始化、變更管理、任務追蹤和安全封存功能。

## 示範影片

[![觀看 Speclet 示範影片](https://img.youtube.com/vi/ESzDe011Svw/hqdefault.jpg)](https://www.youtube.com/watch?v=ESzDe011Svw)

點擊縮圖觀看 YouTube 示範影片。

## 安裝

需要 Go 1.27 或更新版本。在 repo 根目錄執行：

```sh
go install -buildvcs=true ./cmd/speclet
```

`go install` 會把執行檔安裝到 Go 的 bin 目錄。預設位置是 `$(go env GOPATH)/bin`；若有設定 `GOBIN`，則使用 `GOBIN` 指定的位置。安裝後確認命令可用：

```sh
command -v speclet
speclet help
speclet --version
```

如果 zsh 顯示 `command not found: speclet`，先確認 `go install -buildvcs=true ./cmd/speclet` 已成功執行。若執行檔已安裝，但 Go 的 bin 目錄尚未加入 `PATH`，可先在目前終端機暫時加入預設目錄：

```sh
export PATH="$(go env GOPATH)/bin:$PATH"
```

確認可執行後，將這行加入 `~/.zshrc`，並執行 `source ~/.zshrc`，之後開啟的新終端機也會套用設定。如果有設定 `GOBIN`，請改為將該目錄加入 `PATH`。

也可以建置獨立執行檔：

```sh
go build -buildvcs=true -o /tmp/speclet ./cmd/speclet
```

### 更新全域安裝版本

在 Speclet 原始碼目錄重新執行 `go install -buildvcs=true ./cmd/speclet`，會更新 Go 全域執行檔目錄中的 Speclet。安裝位置是 `GOBIN`；未設定時為 `GOPATH/bin`。執行 `command -v speclet` 確認終端機實際找到的檔案；若 zsh 仍使用快取的舊位置，執行 `rehash` 後再確認。`/tmp/speclet` 是獨立的暫存建置檔，不會更新全域安裝版本。

### 版本資訊與正式建置

`speclet --version` 及 help 會顯示執行檔版本。一般 Go 建置以 `dev+` 和 Git commit 短 SHA 標示；沒有 VCS revision 時顯示 `dev`。請以 `-buildvcs=true` 建置，確保 Go 將 revision 寫入 build info。

正式版使用 `vMAJOR.MINOR.PATCH` Git tag 作為版本，例如快速演進期間的 `v0.1.0`。在標籤所指向的 commit 建置；沒有精確 tag 時，以下命令會停止，不會產生未標記的正式版本。

Windows PowerShell：

```powershell
$version = git describe --tags --exact-match HEAD
if ($LASTEXITCODE -ne 0) { throw '目前 commit 沒有正式版本 tag。' }
if ($version -cnotmatch '^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$') { throw "標籤不是 vMAJOR.MINOR.PATCH 語意化版本：$version" }
New-Item -ItemType Directory -Force bin | Out-Null
go build -buildvcs=true -ldflags "-X github.com/chiisen/speclet/internal/version.tag=$version" -o "bin\speclet-$version.exe" ./cmd/speclet
```

macOS／Linux：

```sh
version=$(git describe --tags --exact-match HEAD) || exit 1
printf '%s\n' "$version" | grep -Eq '^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$' || { printf 'tag must be vMAJOR.MINOR.PATCH: %s\n' "$version" >&2; exit 1; }
mkdir -p ./bin
go build -buildvcs=true -ldflags "-X github.com/chiisen/speclet/internal/version.tag=$version" -o "./bin/speclet-$version" ./cmd/speclet
```

## 快速開始

第一次使用可以跟著[第一個 Speclet 變更](docs/tutorials/first-change.md)操作。
AI coding agent 的功能開發流程另見[使用 Speclet 開發功能](docs/tutorials/ai-feature-workflow.md)。
只想看任務狀態範例，請參考[用 Speclet 管理任務狀態](docs/tutorials/task-status.md)。

在要管理規格的專案根目錄初始化資料並建立變更：

```sh
cd /path/to/your-project
speclet init
speclet change new payment-checkout
```

以下是填好規格並封存過變更後的目錄示意。`change new` 先建立提案、空的待辦檔與空的 `specs/` 目錄。開發者或協作的 AI 再為受影響的功能加入規格差異。

```text
speclet/
  config.yaml
  specs/<capability>/spec.md
  changes/<change-name>/
    proposal.md
    tasks.md
    specs/<capability>/spec.md
  changes/archive/<YYYY-MM-DD>-<change-name>/
```

編輯變更目錄裡的 `proposal.md`、`tasks.md` 和規格差異。任務使用平面 checkbox，並為每項工作指定唯一 ID：

```markdown
- [ ] T001 新增付款流程
- [ ] T002 驗證送出有效付款資料後會建立付款紀錄
```

規格差異使用 `ADDED`、`MODIFIED`、`REMOVED` 區段。例如新增需求：

```markdown
## ADDED

### Requirement: Customer can start a payment

#### Scenario: Valid payment details
- **WHEN** the customer submits valid details
- **THEN** a payment is created
```

完成工作並封存：

```sh
speclet change list
speclet change list --json
speclet change show payment-checkout
speclet task done payment-checkout T001
speclet task done payment-checkout T002
speclet archive payment-checkout
```

`archive` 會先確認所有任務已完成、需求名稱符合新增／修改／移除規則，且目標規格路徑有效；驗證通過後才更新正式規格，並將變更移到日期封存目錄。失敗時會保留進行中的變更和正式規格。

同一專案的任務狀態更新與封存會互斥執行。若程序遭強制終止而留下 `speclet/.operation.lock/`，先確認沒有其他 Speclet 寫入程序，再移除該鎖目錄後重試。

## 命令

```text
speclet init [PATH]
speclet change new <name>
speclet change list
speclet change show <name>
speclet task done <change> <task-id>
speclet task undone <change> <task-id>
speclet archive <name>
speclet agent skill
speclet context [--json]
speclet help
```

`speclet agent skill` 會將 CLI 隨附的完整 `skills/speclet/SKILL.md` 輸出到 stdout。AI agent 可在任意工作目錄執行，不必先進入含有 `speclet/` 的專案；命令不會安裝 Skill 或修改設定。

`speclet change list` 會列出進行中的變更和任務進度。加上 `--names-only` 後，每行只輸出一個完整名稱，方便腳本讀取；加上 `--json` 後則輸出穩定的 JSON 摘要格式。兩個旗標不能同時使用。預設輸出與 `--names-only` 沒有變更；沒有進行中的變更時，前者顯示提示、後者輸出空白，JSON 模式輸出 `[]`。變更名稱含空格或 Unicode 時會保留。

執行 `speclet change show <name>` 可查看進度、第一項未完成待辦和相關檔案路徑。空清單會提示尚未列出待辦，全部完成後會提示待確認封存。整合工具可使用 `speclet change list --json --with-next-task`，有待辦時會額外取得 `nextTask` 欄位。

JSON 每筆使用小駝峰欄位 `name`、`done` 和 `total`：

```json
[{"name":"payment-checkout","done":2,"total":4}]
```

`speclet context` 輸出目前專案的規格索引，給人閱讀。`speclet context --json` 輸出單一 JSON 物件，固定欄位是 `capabilities`、`changes` 和 `archive`。它只包含 capability、Requirement 名稱、進行中變更的任務進度與 delta 操作，以及最近 10 筆封存變更。提案正文、需求正文和情境正文都不在索引裡。這個命令只讀取資料，不建立或修改 Speclet 檔案。

若要讓多項需求共用品質約束，可自行建立 `speclet/constraints.md`，寫明適用範圍、門檻與驗證方式。例如「公開 API 必須向後相容，發布前執行契約測試」。有這個一般檔案時，JSON 會另含 `"constraintsPath": "speclet/constraints.md"`，供 Agent 按需開啟。缺檔、目錄或符號連結都會省略此欄位。`init` 不建檔，CLI 不解析或執行約束，驗證仍由專案工具負責。

### Herdr 選用整合

`integrations/herdr/` 提供只讀的 Herdr 任務狀態 pane，顯示目前專案的進行中變更和任務完成數。這是獨立選用的 mod，不是 Speclet CLI 的執行期依賴。

在執行 Herdr 桌面程式的電腦上，從 Speclet repo 根目錄安裝或更新 mod（Windows、macOS 和 Linux 適用）：

~~~sh
node integrations/herdr/scripts/sync-herdr.mjs
~~~

在 Windows／Linux 按 Ctrl+Shift+P，或在 macOS 按 Command+Shift+P 開啟指令面板，搜尋「Speclet：任務狀態」。也可以執行：

~~~sh
herdr-app do pane.split '{"direction":"right","mod":"speclet-status"}'
~~~

面板會出現在目前 tab 焦點 pane 的右側，並隨目前 Herdr 專案切換而重新讀取狀態。分割比例由 Herdr 決定，可拖曳分隔線調整。任務狀態每 10 秒自動更新。Herdr 執行環境必須能從 `PATH` 找到 `speclet` CLI。完整安裝與限制見 [Herdr 整合 README](integrations/herdr/README.md)。

如果 PR 標示「Herdr 畫面待驗收」，請在方便時解鎖 Windows，依 PR 指定的版本同步 mod，再用 Herdr 檢查。等畫面確認、Speclet 封存和 PR 更新完成後，再合併 PR。詳見 [畫面驗收與 Windows 鎖定](integrations/herdr/README.md#畫面驗收與-windows-鎖定)。

#### Draft PR（草稿合併請求）

Pull request（PR，合併請求）是開發者在 GitHub 上提出的建議，請團隊檢查某個分支的改動，再決定是否併入目標分支，例如 `main`。**Draft** 是「草稿」。看到 **Draft PR** 時，你可以打開 **Files changed** 查看改了哪些檔案，在 PR 留言，或依清單試用功能。開發者可以繼續把修正推到同一個分支，這些修正會出現在同一個 PR。

**看到「Draft pull requests cannot be merged」時該怎麼做？** GitHub 會在草稿階段停用合併。先看 PR 說明還有哪個項目待確認。例如 Herdr 任務卡已寫好，但 Windows 鎖定前還沒確認 Requirement 能否展開。這時你可以等方便時解鎖，操作 PR 指定的版本，再回覆「點擊後能展開，再點一次能收合」。

驗收通過後，維護者會完成 Speclet 封存，在原 PR 按 **Ready for review**（準備好接受審查）。按下後，改動仍在 PR 分支。等專案要求的審查和檢查通過，再執行 **Merge**（合併），改動才會進入目標分支。更多說明見 [GitHub 草稿 PR 文件](https://docs.github.com/en/pull-requests/reference/pull-requests#draft-pull-requests)。

### 語系設定

Speclet 預設以英文顯示。可先查詢支援語系，再設定繁體中文；設定會保存在目前電腦的使用者設定目錄，套用到之後執行的所有專案：

```sh
speclet config language list
speclet config language show
speclet config language set zh-TW
```

目前支援 `en`（English）、`zh-TW`（繁體中文）和 `zh-CN`（简体中文）。設定會保存在目前電腦的使用者設定目錄；要切換成簡體中文時執行 `speclet config language set zh-CN`，切回英文時執行 `speclet config language set en`。未列出的語系代碼會被拒絕，不會改動既有設定。

Speclet 不會操作 Git commit、branch 或 push，也不會呼叫 AI 模型。AI coding agent 可透過這些檔案和命令參與工作流程。
