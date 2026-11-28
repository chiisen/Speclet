# Herdr Speclet 狀態欄比例寬度設計

## 意圖

讓 Herdr 右側 Speclet 任務狀態欄依視窗可用寬度調整，避免不同螢幕尺寸都使用 368px 固定寬度。狀態欄在左側固定欄之後，與主要工作區按 1:4 分配剩餘寬度，約為剩餘寬度的 20%。

## 範圍與成功條件

- 將 `integrations/herdr/scripts/dock-panel.mjs` 產生的 `speclet` layout 改為權重尺寸。
- 主工作區使用 weight 4，Speclet 狀態欄使用 weight 1；狀態欄限制最小 280px、最大 640px。
- 更新 layout 結構測試與 README，說明比例是以固定 sibling 之後的剩餘寬度計算，並受 min/max 限制。
- 在目前 Herdr 安裝目錄產生並切換到新版 `speclet` layout，確認實際 layout 欄位、mod 同步與 Herdr 畫面狀態；畫面無法確認時不得宣稱完成 UI 驗收。

## 非目標

- 不改 Speclet 狀態 mod 的任務資料、文字或更新頻率。
- 不改 Herdr 的 `main` layout、內建 sidebar，或其他 layout 的寬度。
- 不改臨時 `pane.split` 的手動分割行為。

## 方案與取捨

1. **採用：比例權重 4:1，限制 280–640px。** 讓面板隨工作視窗可用寬度變化；下限避免狹窄畫面不可讀，上限避免超寬螢幕分配過大。Herdr layout 支援 `{ "weight": n }`；目前主版面左側 sidebar 固定 268px，工作區與新狀態欄可共享其餘寬度。
2. **固定 320px。** 改動最小、寬度可預期，但螢幕大小改變時仍不會跟著調整，不符合這次提出的比例需求。
3. **比例權重 5:1。** 面板佔剩餘寬度約 16.7%，在較大視窗更窄；但一般視窗可能常碰到 280px 下限，導致比例效果不明顯。

使用者選擇方案 1（20%）；比例採 20% 的計算基準為固定 sidebar 之後的剩餘寬度，不是整個螢幕像素寬度。因 min/max clamp，小視窗和超寬視窗的實際比例會受上下限影響。

## 實作決策

- 從 Herdr `main` layout clone 後，將主要工作區 node 設為 `{ "weight": 4 }`，新增的 `speclet-status` node 設為 `{ "weight": 1, "min": 280, "max": 640 }`。
- 若來源 layout 找不到預期的主要工作區 node，安裝器應 fail fast，保留/還原原有 layout，不可產生一個看似成功但未按 4:1 分配的 layout。
- 在實際同步前備份既有 `layouts/speclet.json`，遵循 repo `AGENTS.md` 和 `integrations/herdr/README.md` 的 Herdr 同步驗證流程。

## 驗證

- Node 測試驗證 workspace/status 權重、min/max、輸入 `main` 未被修改，以及不支援 layout 會明確失敗。
- 執行 `node --test integrations/herdr/status.test.js` 與 `git diff --check`。
- 檢查安裝後 layout 欄位及 mod 檔案雜湊；確認 Herdr 實際切換到 `speclet` layout。最後分開回報磁碟同步、layout 設定與桌面畫面驗收。

