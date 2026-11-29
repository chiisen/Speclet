---
display_title:
  en: "Herdr status mod synchronization"
  zh-TW: "Herdr 狀態 mod 同步"
---
# Change: herdr-docked-status

## Why

目前任務狀態 mod 可透過 `pane.split` 開啟；獨立 pane 的寬度由 Herdr 決定。固定 layout 已改為主要工作區與狀態欄 4:1 分配，讓狀態欄約佔固定 sidebar 以外空間的 20%。這個 change 接續處理套件整合與可靠同步，避免 repo 來源和目前電腦的 Herdr 安裝狀態不一致。

## What Changes

- 保留既有 `dock-panel.mjs` 及右側 `speclet` layout；work/status 權重維持 4:1，狀態欄限制為 280–640px，不再定義固定像素寬度。
- 統一 Herdr UI mod 與 layout 的同步入口；同步只能更新受管理檔案，並保留使用者的其他 mod 檔案。
- 同步入口建立或更新 layout 前先切回 `main` 並備份既有 `speclet` layout；Herdr `main` 不會被修改。
- 在 Herdr README 說明單一同步入口、受管理檔案範圍、layout 備份及驗證方式。
- 整合成單一 `speclet-status` Herdr 套件與同步入口；套件包含 UI mod、layout 安裝及同步驗證，但部署到 Herdr `mods/` 的仍只有 UI mod。
- Herdr 功能完成時自動同步至目前電腦的 Herdr 設定目錄，驗證安裝檔雜湊、Herdr mod 載入檢查及 layout 狀態，並清楚區分磁碟同步成功與畫面尚未載入。
