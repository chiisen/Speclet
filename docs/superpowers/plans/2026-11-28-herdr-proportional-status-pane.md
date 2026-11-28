# Herdr Speclet 狀態欄比例寬度 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 讓 Herdr 右側 Speclet 任務狀態欄按主要工作區與狀態欄 4:1 權重分配剩餘寬度，並限制在 280–640px。

**Architecture:** 更新 layout 產生器，識別並配置來源 `main` 的工作區節點，再新增使用 weight 1 的狀態欄。用 Node 測試保護權重、上下限及 fail-fast 行為，更新說明後同步目前 Windows Herdr layout 並分項驗證。

**Tech Stack:** Node.js ES modules、`node:test`、Herdr JSON layout、Speclet CLI。

**Spec:** `docs/superpowers/specs/2026-11-28-herdr-proportional-status-pane-design.md`

## Global Constraints

- 狀態欄相對寬度約為左側固定區之後剩餘寬度的 20%，主要工作區與狀態欄權重為 4:1。
- 狀態欄最小寬度 280px，最大寬度 640px；上下限套用時實際比例可偏離 20%。
- 不修改 Herdr 內建 `main` layout；覆寫既有 `speclet` layout 前先切換離開並建立時間戳備份。
- Repo 內 `integrations/herdr/` 是來源；必須分開核對來源、安裝檔、layout、Herdr 載入及實際畫面。
- 保留使用者既有未提交異動；不執行未經核准的 Git commit。

## Review Focus

- 來源 layout 缺少 `work` 節點時，安裝器必須明確失敗且保留原 layout；由 Task 2 測試覆蓋。
- 來源 `main` 不得因權重調整被修改；由 Task 2 測試檢查輸入物件未變。
- 既有 `speclet` layout 重新產生時仍需備份且錯誤時還原；由 Task 5 的安裝驗證檢查。
- min/max 會讓極小或極寬螢幕偏離 20%；由 Task 4 README 說明。
- Herdr 版本升級可能改動 `main` 結構；由 Task 2 fail-fast 與 Task 5 檢查實際 clone 結果處理。

---

### Task 1: 建立 Speclet change

**Files:**
- Create: `speclet/changes/herdr-status-proportional-width/proposal.md`
- Create: `speclet/changes/herdr-status-proportional-width/tasks.md`
- Create: `speclet/changes/herdr-status-proportional-width/specs/herdr-task-status/spec.md`

**Interfaces:**
- Consumes: 已核准設計 `docs/superpowers/specs/2026-11-28-herdr-proportional-status-pane-design.md`。
- Produces: 可由 `speclet change show herdr-status-proportional-width` 檢視的需求、驗收任務及規格差異。

- [x] **Step 1: 用 Speclet CLI 建立 change**

Run: `speclet change new herdr-status-proportional-width`

Expected: 建立唯一新 change；若名稱已存在，先檢查內容再繼續，不覆寫。

- [x] **Step 2: 寫入 proposal、可驗收 tasks 與 capability 規格差異**

規格需精確記錄 work/status 權重 4:1、status min 280px、max 640px、來源 main 不變，以及安裝後 layout/畫面驗證條件。

- [x] **Step 3: 用 Speclet CLI 核對 change**

Run: `speclet change show herdr-status-proportional-width`

Expected: proposal、tasks 和 spec 差異均有顯示，尚未完成的任務未被勾選。

### Task 2: 為比例 layout 與失效來源先寫測試

**Files:**
- Modify: `integrations/herdr/status.test.js`

**Interfaces:**
- Consumes: `dockLayout(source)`。
- Produces: 測試固定左 sidebar、可調 work 區及新增 `speclet-status` 欄的比例設定。

- [x] **Step 1: 更新 layout fixture 為 root row 的 `sidebar` 與 `work` 節點**

測試 `dockLayout` 保持 sidebar 原設定，將 work 設為 `{ weight: 4 }`，新增狀態欄 `{ weight: 1 }`、`min: 280`、`max: 640`，並驗證原始輸入沒有被改動。

- [x] **Step 2: 增加沒有 `work` 節點時明確失敗的測試**

Run: `node --test integrations/herdr/status.test.js`

Expected: 新的比例及錯誤處理測試先失敗，其他既有測試狀態可辨識。

### Task 3: 實作權重 layout 與 fail-fast

**Files:**
- Modify: `integrations/herdr/scripts/dock-panel.mjs`
- Test: `integrations/herdr/status.test.js`

**Interfaces:**
- Consumes: Task 2 的 layout 測試。
- Produces: `dockLayout(source)` 回傳 work weight 4、status weight 1 且 min/max 符合規格的 layout。

- [x] **Step 1: 在 `dockLayout(source)` 驗證唯一的 `work` 節點**

缺少或重複 `work` 節點時拋出清楚錯誤，不寫 layout；保留現有 row 檢查與重複 status block 檢查。

- [x] **Step 2: 設定 work 與新增 status block 權重**

將複製後的 work node 設為 `{ weight: 4 }`，新增 `speclet-status` block 的 `size` 為 `{ weight: 1 }`、`min: 280`、`max: 640`。只修改複製後的物件，不修改 source。

- [x] **Step 3: 執行 Herdr Node 測試**

Run: `node --test integrations/herdr/status.test.js`

Expected: 比例、範圍、輸入不變、無效 layout 測試及其他既有 Node 測試全部通過。

### Task 4: 更新文件、CHANGELOG 與 Speclet 進度

**Files:**
- Modify: `integrations/herdr/README.md`
- Modify: `CHANGELOG.md`
- Modify: `speclet/changes/herdr-status-proportional-width/tasks.md`

**Interfaces:**
- Consumes: Task 3 實際產生的 layout 欄位。
- Produces: 使用者可照做的繁體中文比例說明與精確驗收狀態。

- [x] **Step 1: 更新 README 的 layout 尺寸說明**

說明 work/status 權重 4:1、20% 計算的是固定 sibling 後的剩餘空間、狀態欄 280–640px clamp，並保留原有同步入口和備份操作。

- [x] **Step 2: 在繁體中文 CHANGELOG 記錄 responsive pane width**

只追加本次狀態欄比例尺寸變更，不覆蓋現有未提交內容。

- [x] **Step 3: 完成對應 Speclet tasks**

只勾選已由程式、文件及檢查輸出證明完成的項目；同步與畫面驗收留到 Task 5。

### Task 5: 同步目前 Herdr 並驗證實際 layout

**Files:**
- Runtime: `%HERDR_APP_HOME%\layouts\speclet.json`；未設定 `HERDR_APP_HOME` 時使用 `$HOME\.config\herdr-app\layouts\speclet.json`。
- Runtime: `%HERDR_APP_HOME%\mods\speclet-status\` 的受管理檔案；只在 source 有變動時同步。

**Interfaces:**
- Consumes: Task 3 的 layout 產生器，以及 Task 4 的使用方式。
- Produces: 安裝的 `speclet.json` 含 work/status weight 4:1、min/max 280/640，Herdr 指向新版 `speclet` layout。

- [x] **Step 1: 確認 Herdr app 執行中且 `herdr-app` CLI 可用**

Run: `Get-Process herdr-app` 與 `Get-Command herdr-app`。

若 Herdr 未執行，不宣稱畫面已驗收；若安裝目錄拒絕沙箱讀取，使用核准升權檢查，不得推論為檔案不存在。

- [x] **Step 2: 從 repo 根目錄產生並切換 layout**

Run: `node integrations/herdr/scripts/dock-panel.mjs`

Expected: 產生 `layouts/speclet.json` 並切換至 `speclet`；若原先有同名 layout，先備份；`main` 不變。本次沒有既有 `speclet.json`，因此不需建立備份。

- [x] **Step 3: 驗證安裝 layout 與 mod**

檢查安裝 layout 中 work/status 權重及 min/max；比對受管理 mod 的來源與安裝檔雜湊；執行 `herdr-app check <安裝的 mod 目錄>` 並記錄此環境是否能提供有效結果。

- [x] **Step 4: 驗證 Herdr layout 與畫面，更新 Speclet tasks**

確認 layout 狀態為 `speclet`，在桌面實際查看狀態欄寬度隨視窗可用寬度變化且內容可讀。畫面無法確認時，回報為待驗證，不得勾選 UI 驗收任務。

### Task 6: 最終差異驗證與回報

**Files:**
- Review: `integrations/herdr/scripts/dock-panel.mjs`
- Review: `integrations/herdr/status.test.js`
- Review: `integrations/herdr/README.md`
- Review: `CHANGELOG.md`
- Review: `speclet/changes/herdr-status-proportional-width/`

**Interfaces:**
- Consumes: 前述所有 tasks 的變更與驗證結果。
- Produces: 已核對的 diff、Speclet change 狀態及明確的磁碟／layout／mod／畫面結果。

- [x] **Step 1: 執行完整相關驗證**

Run: `node --test integrations/herdr/status.test.js`、`git diff --check`、`speclet change show herdr-status-proportional-width`。

- [x] **Step 2: 對照 working tree 並回報**

不改動既有無關工作、不 commit；回報 Speclet change 完成度、repo 測試、layout 安裝／狀態、mod 檢查和 Herdr 畫面驗收各自的結果。
