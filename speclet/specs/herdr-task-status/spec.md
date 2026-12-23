## Requirement: 進行中變更的機器可讀摘要

CLI 必須提供 `speclet change list --json`，以穩定的機器可讀格式列出進行中的變更。每個陣列項目必須使用小駝峰欄位 `name`、`done` 和 `total`；任務數必須沿用既有的任務計數結果。沒有進行中變更時必須輸出 `[]`。此模式的 stdout 只能包含 JSON；參數無效或互相衝突時，必須將錯誤寫入 stderr 並以非零狀態結束。預設的人類可讀輸出及 `--names-only` 行為必須維持不變。

### Scenario: 以 JSON 列出進行中的變更

- **WHEN** 在已初始化且有進行中變更的專案執行 `speclet change list --json`
- **THEN** stdout 輸出包含正確任務數的進行中變更摘要 JSON 陣列

### Scenario: 以 JSON 列出空專案

- **WHEN** 專案沒有進行中的變更時執行 `speclet change list --json`
- **THEN** stdout 輸出 `[]`，並以換行結尾

### Scenario: 拒絕衝突或不支援的列表參數

- **WHEN** 同時使用 `--json` 與 `--names-only`，或提供不支援的列表參數
- **THEN** CLI 將用法錯誤寫入 stderr、不輸出 stdout，並以非零狀態結束

## Requirement: 選用的唯讀 Herdr 任務狀態面板

本 repo 必須在 `integrations/herdr/` 提供選用的 Herdr mod。Herdr 指令面板必須在目前 tab 的焦點 pane 右側開啟此 mod，使用一般分割 pane，不使用 popup 或 overlay；pane 可由 Herdr 調整、關閉及再次開啟。此 mod 必須判定目前 Herdr 專案的目錄與機器，使用參數陣列呼叫 `speclet` 可執行檔，並以該目錄作為工作目錄；面板必須顯示所有進行中變更的名稱及已完成／總任務數。此 mod 只能讀取專案狀態。未初始化的專案、找不到 CLI、CLI 執行失敗、JSON 無效，以及已初始化但沒有進行中變更，必須各自有明確提示。Herdr 回報 `cannot start speclet` 或 `os error 2` 時，必須使用找不到 CLI 的提示，不得當成一般 CLI 失敗。狀態 pane 必須每 10 秒自動重新讀取目前 Herdr 專案的 Speclet 狀態；切換專案時必須立即清除舊狀態並載入新專案的狀態。狀態 pane 不提供手動重新整理按鈕。

狀態 pane 必須支援英文（`en`）及繁體中文（`zh-TW`）。沒有有效的已儲存偏好時預設為英文。pane 必須提供明確的語系切換控制，並將選擇保存於 Herdr 持久化的 shared state，使偏好在關閉後重開 pane 或重新啟動 Herdr 後保留。使用者介面中的標題、狀態、載入提示和 mod 自有提示須依所選語系顯示；專案名稱、變更名稱及 CLI 原始錯誤內容保留原文。既有唯讀行為、定時更新和專案切換行為維持不變。

### Scenario: 顯示進行中的任務進度

- **WHEN** 目前專案有進行中的 Speclet 變更，且 Speclet CLI 執行成功
- **THEN** 右側 pane 顯示每個變更的名稱及已完成／總任務數

### Scenario: 顯示空清單、未初始化及錯誤狀態

- **WHEN** 專案沒有進行中變更、尚未初始化、找不到 CLI、CLI 執行失敗或輸出無效 JSON
- **THEN** pane 以清楚且不同的方式呈現狀態，不得將 CLI 錯誤顯示成空清單

### Scenario: Herdr 無法啟動 speclet

- **WHEN** 啟動 `speclet` 的錯誤訊息包含 `cannot start speclet` 或 `os error 2`
- **THEN** pane 顯示找不到 CLI 的提示

### Scenario: 切換專案

- **WHEN** Herdr 切換目前專案
- **THEN** 右側 pane 捨棄前一個專案的狀態，並立即載入新專案的狀態

### Scenario: 狀態自動更新且不提供手動按鈕

- **WHEN** 狀態 pane 在目前專案開啟
- **THEN** mod 每 10 秒自動讀取一次 Speclet 狀態，且標題列沒有手動重新整理按鈕

### Scenario: 首次使用預設英文

- **WHEN** Herdr 沒有有效的 Speclet mod 語系偏好
- **THEN** 狀態 pane 和任務明細視窗以英文顯示，且提供切換至繁體中文的控制

### Scenario: 切換並保存語系

- **WHEN** 使用者選擇繁體中文或英文
- **THEN** mod 立即以選擇的語系顯示介面，並將偏好保存供後續開啟使用

### Scenario: 語系化狀態與 mod 提示

- **WHEN** 使用者選擇英文或繁體中文
- **THEN** pane 的狀態、載入及 mod 自有提示使用該語系；專案名稱、變更名稱和 CLI 原始錯誤內容保留原文

### Scenario: 重開後沿用上次選擇

- **GIVEN** 使用者已保存語系偏好
- **WHEN** 關閉後重開狀態 pane 或重新啟動 Herdr
- **THEN** mod 沿用上次保存的語系

## Requirement: 進行中變更以卡片顯示完成度

存在進行中變更時，每個變更必須以卡片呈現依目前介面語系選出的 proposal `display_title`、作為次要識別的 change slug、已完成／總任務數及進度條。若 proposal 檔案、`display_title` 欄位或目前語系值缺少、空白或無法讀取，標題必須回退為 change slug，不能留下空白標題。每張卡片必須顯示 mod 內的本地 SVG 圖示；不依賴外部圖片服務。長標題須在 pane 寬度內截斷而不遮住 slug、進度數字或操作區。點擊卡片仍開啟對應唯讀任務明細。

進度條顏色只依完成度變化：`done === 0` 使用 `muted`、`0 < done < total` 使用 `working`、`done === total` 使用 `done`。卡片與標題維持一般表面和前景色，不隨完成度改色。`total === 0` 時不計算比例，顯示 `0/0` 並呈現空進度條。

### Scenario: 依語系顯示提案標題及 change slug

- **WHEN** 目前專案有進行中變更，且 proposal 含英文與繁體中文 `display_title`
- **THEN** 每張卡片以目前 pane 語系顯示對應標題，並保留 change slug 作次要識別及原有 `done/total` 進度

### Scenario: 提案標題缺少或空白時使用 change slug

- **WHEN** proposal 檔案不存在、`display_title` 欄位或目前語系值缺少、空白，或檔案無法讀取
- **THEN** 卡片顯示 change slug 作為主標題，並保留 SVG 圖示、任務數與進度條

### Scenario: 使用本地 SVG 圖示並配合 pane 寬度

- **WHEN** 變更摘要卡片在不同 pane 寬度顯示或離線使用
- **THEN** 卡片顯示隨 mod 同步的 SVG 圖示，長標題在卡片內截斷，不遮住進度數字或操作；不向外部服務載入圖片

### Scenario: 零任務變更

- **WHEN** 進行中變更的 `total` 為 0
- **THEN** 卡片顯示 `0/0`，不計算完成比例，進度條保持空白

### Scenario: 其他狀態提示維持文字呈現

- **WHEN** 專案未初始化、CLI 缺失或失敗、JSON 無效，或變更清單為空
- **THEN** pane 維持目前對應的文字提示，不將這些狀態轉為進度卡片
## Requirement: 以固定寬度 layout 停靠任務狀態

以 layout 停靠 Speclet 任務狀態時，狀態欄必須位於主要工作區右側。主要工作區與狀態欄使用 4:1 權重分配固定 sidebar 以外的可用寬度；狀態欄最小為 280px、最大為 640px。若來源 `main` layout 沒有且僅有一個 `work` 節點，安裝腳本必須停止且不寫入錯誤 layout。複製 `main`、在建立前備份既有自訂 layout、切換至 `speclet` 的保護行為維持不變。

### Scenario: 產生比例式 Speclet 版面

- **WHEN** 使用者在 Herdr 開啟時執行 `node integrations/herdr/scripts/dock-panel.mjs`
- **THEN** 腳本以內建 `main` 為來源建立 `speclet` layout，主要工作區與最右側 `speclet-status` 欄以 4:1 權重分配，且狀態欄範圍為 280–640px

### Scenario: 拒絕不支援或模糊的 main 結構

- **WHEN** Herdr `main` layout 不是 row、缺少 `work` 節點或包含多個 `work` 節點
- **THEN** 腳本停止並顯示清楚錯誤，不寫入錯誤 layout

## Requirement: 單一套件同步並驗證 Herdr 狀態面板

Herdr 整合必須以單一 `speclet-status` 套件及同步入口提供 UI mod 與右側 layout。同步入口可安裝或更新目前電腦的 Herdr mod，建立或更新符合既有 4:1 work/status 權重與 280–640px 限制的 `speclet` layout，並以來源與安裝檔雜湊及 `herdr-app check` 驗證。部署至 Herdr `mods/` 的範圍只包含 mod 自身檔案；不得刪除或覆寫未受管理的檔案。layout 更新前必須備份使用者既有的 `speclet` layout，並保留內建 `main` layout 不變。

### Scenario: 功能完成時自動同步

- **WHEN** Herdr 功能修改完成並執行專案定義的同步入口
- **THEN** 目前電腦 Herdr 設定目錄中的受管理 mod 檔案與 repo 來源一致，並建立或更新固定右側 `speclet` layout

### Scenario: 驗證磁碟安裝版本

- **WHEN** 同步入口完成檔案部署
- **THEN** 它比對受管理檔案雜湊、執行 `herdr-app check` 並確認 `speclet` layout 指向 `speclet-status`；任一檢查失敗時以失敗狀態結束

### Scenario: Herdr 執行中的畫面尚未驗證

- **WHEN** Herdr 未執行或同步工具無法確認執行中的 layout／畫面
- **THEN** 同步結果明確標示磁碟安裝狀態及待驗證的執行狀態，不得宣稱畫面已載入新版

### Scenario: 沙箱無法讀取 Herdr 設定目錄

- **WHEN** Agent 存取 Herdr 設定目錄時收到權限拒絕
- **THEN** Agent 以核准的升權方式重試唯讀檢查或同步；若仍無法存取，狀態必須標示為未知或受阻，不可回報未安裝

## Requirement: 更新後自動關閉舊版任務狀態浮層

當已開啟的舊版 Speclet 任務狀態 popup overlay 因 mod 更新而重新載入時，更新後的 mod 必須使用 Herdr 提供的 overlay ID 關閉該舊浮層，避免它與右側 pane 同時顯示。此清理只能關閉目前 Speclet 狀態 mod 自己的舊 overlay，不得關閉其他 overlay。一般右側 pane 與固定 layout 載入時，不得執行 overlay 關閉。

### Scenario: 更新後關閉舊版狀態 popup

- **GIVEN** 舊版 Speclet 任務狀態 popup overlay 正在顯示
- **WHEN** Herdr 重新載入已更新的 `speclet-status` mod
- **THEN** mod 使用 `props().overlay` 關閉自己的舊 popup，且只留下目前 layout 或 pane 中的狀態面板

### Scenario: 沒有舊版 overlay 時不關閉其他視窗

- **GIVEN** `speclet-status` mod 以一般 pane 或固定 layout 載入，且沒有 overlay ID
- **WHEN** mod 初始化
- **THEN** 不呼叫 Herdr overlay 關閉介面

## Requirement: 點擊變更卡片查看唯讀任務內容

點擊進行中變更卡片時，Herdr 必須以 popup 顯示該變更 `speclet/changes/<name>/tasks.md` 的任務 ID、完成狀態及文字。讀取必須使用目前 Herdr 專案目錄與機器，且只讀取檔案；不得修改任務或呼叫 `speclet task done`。檔案不存在、任務格式無效或讀取失敗時，popup 必須顯示明確錯誤，且不得改變右側狀態摘要。空任務檔可以顯示尚無任務。

任務明細視窗必須使用精簡的遊戲任務卡片版面。標題區顯示依目前介面語系選出的 proposal `display_title`、change slug 次要識別、小夥伴 SVG 插畫與 `done/total` 進度。若 `display_title` 欄位、語系值或 proposal 檔案不存在，標題退回 change slug。任務列使用本地 SVG 狀態圖示呈現完成狀態，並保持任務 ID 和文字完整可讀。整體進度為零時呈現待開始插畫，有未完成任務時呈現進行中插畫，所有任務完成時呈現完成插畫；`total` 為零時視為待開始。

Requirement 內容必須放在與任務目標分開的可展開區塊，預設收合。任務明細視窗的標題、載入提示、關閉控制、空任務提示、Requirement 標籤及 mod 自有錯誤提示必須使用目前保存的語系。任務 ID、任務文字、Requirement 標題與內容維持原文。SVG 檔案必須隨受管理 mod 一起同步，不依賴外部圖片服務，並能依視窗大小縮放。讀取、檢視和既有唯讀行為不變；不得增加虛構點數、經驗值或獎勵。

### Scenario: 任務卡片顯示本地化標題與進度

- **WHEN** 使用者以英文或繁體中文開啟某個進行中 change 的任務明細
- **THEN** 標題使用對應語系的 `display_title`，缺少或無效時顯示 change slug，並呈現任務完成數與進度

### Scenario: 任務狀態搭配 SVG 夥伴插畫

- **WHEN** 任務清單分別為尚未開始、部分完成、全部完成或零任務
- **THEN** 視窗顯示對應狀態的小夥伴 SVG 與任務狀態圖示，文字內容保持完整可讀

### Scenario: Requirement 區塊預設收合

- **WHEN** 使用者開啟任務明細
- **THEN** Requirement 位於與任務目標分開的可展開區塊，預設收合

### Scenario: SVG 隨視窗縮放且保持離線可用

- **WHEN** Herdr 明細視窗大小改變或無網路連線
- **THEN** 本地 SVG 素材隨視窗縮放並正常顯示，不向外部圖片服務請求素材
## Requirement: 任務明細 popup 顯示變更規格需求

查看進行中變更時，任務明細 popup 必須唯讀讀取該變更 `specs/<capability>/spec.md` 內所有 Requirement。每筆顯示 capability、變更類型（`ADDED`、`MODIFIED`、`REMOVED`）、標題，以及到下一個 Requirement 前的內文，包含 Scenario。程式碼圍欄內看似 Requirement 的標題不算需求。若沒有規格差異或 Requirement，顯示尚無 Requirement；檔案讀取失敗或格式無法辨認時顯示錯誤，不改變右側任務摘要。

### Scenario: 顯示多個 capability 的所有 Requirement

- **WHEN** 進行中變更包含一個或多個 capability 的有效 `spec.md`
- **THEN** popup 顯示每項 Requirement 的 capability、delta 類型、標題與完整內文

### Scenario: 忽略 code fence 內的 Requirement 標題

- **WHEN** `spec.md` 的程式碼圍欄內包含 `Requirement:` 標題
- **THEN** parser 不將該標題建立為 Requirement

### Scenario: 顯示空狀態與規格讀取錯誤

- **WHEN** 變更沒有 spec.md 或沒有 Requirement
- **THEN** popup 顯示尚無 Requirement
- **WHEN** spec.md 無法讀取或無法辨認其 delta 與 Requirement 格式
- **THEN** popup 顯示錯誤，右側任務摘要保持不變

## Requirement: Herdr mod 同步不得變更 layout

同步入口只安裝及驗證 Speclet mod，不得建立、改寫或切換 Herdr layout。同步前已存在的使用者 layout 必須保持原樣。使用者可透過命令面板或 `herdr-app do pane.split` 在目前 tab 手動開啟狀態 pane。

### Scenario: 同步保留現有 layout

- **WHEN** 使用者執行 Herdr mod 同步入口
- **THEN** 同步不呼叫 layout 建立、修改或切換命令，且既有 layout 內容保持不變

### Scenario: 手動開啟狀態 pane

- **WHEN** 使用者從命令面板選取「Speclet：任務狀態」或執行 `herdr-app do pane.split`
- **THEN** 狀態 mod 在目前 tab 開啟為右側 pane

## Requirement: 變更卡片顯示下一項待辦

右側卡片應顯示 CLI 提供的第一項未完成待辦。若沒有任務，顯示尚未列出待辦。若任務已全部完成且變更仍在清單上，顯示待確認封存。保留點擊開啟唯讀明細的操作。

### Scenario: 使用不支援待辦摘要的舊版 CLI

- **WHEN** 舊版 CLI 拒絕待辦摘要選項
- **THEN** 面板改讀既有摘要並保留進度，提示點擊查看待辦

## Requirement: Herdr 辨識同名 Speclet 儲存庫

當目前目錄的直接子目錄 speclet 是 Git 專案，內有 speclet/config.yaml，且外層沒有設定或規格資料時，面板必須以該專案讀取清單、提案與任務明細。不可切到兄弟專案或跳過損壞的設定。

### Scenario: 從儲存庫上一層開啟

- **WHEN** Windows 或 macOS 將 speclet 匹配到直接子目錄 Speclet 儲存庫
- **THEN** 面板使用該儲存庫內的規格資料

### Scenario: 外層設定損壞

- **WHEN** 外層已有 config.yaml 但內容無效
- **THEN** 保留 CLI 原始錯誤

### Scenario: 面板取得焦點
- **WHEN** 面板取得焦點且另一分頁也有終端機
- **THEN** 優先讀取作用中分頁的終端機目錄，不使用其他分頁的目錄

### Scenario: 未初始化的兄弟專案
- **WHEN** 向上搜尋只找到另一個同名 Speclet 儲存庫
- **THEN** 顯示未初始化，不載入該儲存庫的變更
