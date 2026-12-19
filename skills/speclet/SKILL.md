---
name: speclet
description: >
  在含有 speclet/ 的專案使用 Speclet CLI 推進功能開發。
  使用者提到 Speclet、規格變更、speclet change、speclet context 或 /speclet 時使用。
---

# Speclet

工作區已有有效的 `speclet/` 時才使用本流程。沒有 `speclet/` 時不要執行 `speclet init`，除非使用者明確要求在這個專案採用 Speclet。

1. 確認 `speclet` 可執行。
2. 執行 `speclet context --json`。把它當作現行 Requirement 名稱、進行中變更和最近封存變更的索引。
3. 依索引路徑打開需要的規格或變更檔。若有 `constraintsPath`，在規劃或驗收相關變更時讀取專案品質約束，並用專案工具驗證適用項目。索引沒有需求正文；修改某項需求前必須打開對應的 `spec.md`。
4. 新增或修改使用者可見行為時，用 `speclet change new <name>` 建立變更，並寫提案、待辦和規格差異。
5. 用 `speclet task done` 或 `speclet task undone` 更新待辦。不要手改 checkbox。
6. 待辦都完成且規格差異符合交付內容後，才執行 `speclet archive <name>`。
7. 文件或例行維護若不改變產品行為，不必建立 change。
8. 完成時回報 change 名稱、是否已封存，以及哪些檢查沒有執行。Git commit、branch 和 push 只在使用者要求時進行。

專案自己的 `AGENTS.md` 若有更具體的規則，以該檔為準。
