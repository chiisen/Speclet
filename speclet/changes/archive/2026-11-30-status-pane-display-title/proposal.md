---
display_title:
  en: "Show change titles in the status pane"
  zh-TW: "狀態面板顯示變更標題"
---

# Change: status-pane-display-title

## Why

右側常駐的 Speclet 任務狀態 pane 目前只顯示 change slug。使用提案中已填寫的雙語 `display_title` 作為卡片主標題，並加入本地 SVG 圖示，能讓多個進行中任務更容易辨認。

## What Changes

- 依目前語系從 `proposal.md` 顯示 `display_title`，並保留 change slug 作為次要識別。
- 提案或目前語系標題為空、缺漏或無法讀取時，退回 change slug。
- 在每張變更摘要卡片加入隨 mod 同步的本地 SVG 圖示。
- 保留任務數、進度條、點擊開啟唯讀任務明細及現有錯誤行為。
