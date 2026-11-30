---
display_title:
  en: "SVG quest-style task cards"
  zh-TW: "SVG 遊戲任務卡片"
---

# Change: herdr-svg-game-cards

## Why

Herdr 任務明細目前是一般文字清單，資訊正確但缺少任務日誌的視覺層次。Issue #28 希望加入可愛 SVG 插畫，並保留任務原文、進度和唯讀行為。使用者選擇精簡卡牌方向，以配合目前 520×600 的明細視窗。

## What Changes

- 在標題與進度區放置小型全彩 SVG 任務夥伴；依整體進度顯示待開始、進行中或完成的表情／姿態。
- 以 proposal `display_title` 作為標題，保留 change slug 作次要識別，並依目前語系選擇 en 或 zh-TW；缺漏時退回 change slug。
- 將任務列呈現為精簡目標卡，使用小型 SVG 狀態圖示；任務 ID 和原始文字保持可讀。
- 將 Requirement 移入可展開的獨立區塊，預設收合以保留任務清單的可視空間。
- SVG 素材隨 mod 一起同步，依 Herdr 視窗大小縮放，不從外部載入圖片。
- 保持任務明細唯讀，不加入分數、經驗值或獎勵機制。
