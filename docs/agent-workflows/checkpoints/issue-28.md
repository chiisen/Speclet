# Issue #28 checkpoint：Herdr 任務明細改為 SVG 遊戲任務卡片

- Issue：https://github.com/chiisen/Speclet/issues/28
- Speclet change：`herdr-svg-game-cards`
- Branch：`issue-28-svg-game-cards`
- Checkpoint 前 HEAD：`7a19662`
- Roadmap：In Progress；issue 保持 open

## 進度

- 完成：T001 display_title 解析與 fallback、T002 本地 mascot/task SVG、T003 任務卡與 Requirement toggle 實作、T004 規格/README/CHANGELOG/同步檢查。
- 未完成：T005 Herdr 畫面驗收；修正後尚未能實際確認 Requirement 點擊展開。
- Requirement 點擊修正：改用 `on_click` 提供的事件 context 呼叫 `notify()`；測試確認 toggle 狀態切換會呼叫事件 context 的通知。實際 Herdr 點擊驗收待解鎖桌面後重跑。

## 驗收證據

- `node --test`（工作目錄 `integrations/herdr`）：29 項通過，0 項失敗。
- `git diff --check`：通過。
- `node integrations/herdr/scripts/sync-herdr.mjs`：modFiles synced、hashes passed、modCheck passed、Herdr PATH 的 Speclet CLI available、activeLayout 為 `speclet`；screen 標示 pending。
- 同步入口中的 `herdr-app check`：通過。
- 修正前的 Herdr 截圖曾確認繁中 `display_title`、本地 SVG mascot/task icon 與預設收合狀態正常；Requirement 點擊未展開。修正後 Windows 桌面進入鎖定畫面，依 Computer Use 規範停止 UI 操作，因此不能把點擊互動標為已驗收。

## 恢復步驟

1. 解鎖 Windows，確認 Herdr 視窗仍開啟並指向 `D:\github\chiisen\Speclet`。
2. 在任務明細視窗點擊 Requirement 標題，確認區塊能展開及收合；再檢查英文/繁中標題、SVG、任務唯讀與視窗縮放。
3. 重跑 `node --test`（`integrations/herdr`）、`herdr-app check`、Herdr 同步入口及實際畫面驗收。
4. 通過後完成 T005、封存 Speclet change，更新此 PR 為正式 PR 並加入 `Fixes #28`，合併後移除此 checkpoint。
