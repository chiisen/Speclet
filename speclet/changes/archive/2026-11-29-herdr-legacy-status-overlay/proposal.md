---
display_title:
  en: "Close legacy Herdr status overlay"
  zh-TW: "關閉舊版 Herdr 狀態浮層"
---
# Change: herdr-legacy-status-overlay

## Why

更新到右側 pane 版後，已開啟的舊版 popup overlay 仍留在 Herdr 畫面，造成同一個任務狀態同時出現兩份。

## What Changes

- 更新後的 `speclet-status` mod 偵測自身是否由舊 popup overlay 載入，並使用 Herdr 提供的 overlay ID 關閉該舊視窗。
- 一般右側 pane 與固定 layout 不受影響；不關閉其他 mod 或 Herdr 對話框的 overlay。
