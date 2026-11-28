## ADDED

### Requirement: 單一套件同步並驗證 Herdr 狀態面板

Herdr 整合必須以單一 `speclet-status` 套件及同步入口提供 UI mod 與右側 layout。同步入口可安裝或更新目前電腦的 Herdr mod，建立或更新符合既有 4:1 work/status 權重與 280–640px 限制的 `speclet` layout，並以來源與安裝檔雜湊及 `herdr-app check` 驗證。部署至 Herdr `mods/` 的範圍只包含 mod 自身檔案；不得刪除或覆寫未受管理的檔案。layout 更新前必須備份使用者既有的 `speclet` layout，並保留內建 `main` layout 不變。

#### Scenario: 功能完成時自動同步

- **WHEN** Herdr 功能修改完成並執行專案定義的同步入口
- **THEN** 目前電腦 Herdr 設定目錄中的受管理 mod 檔案與 repo 來源一致，並建立或更新固定右側 `speclet` layout

#### Scenario: 驗證磁碟安裝版本

- **WHEN** 同步入口完成檔案部署
- **THEN** 它比對受管理檔案雜湊、執行 `herdr-app check` 並確認 `speclet` layout 指向 `speclet-status`；任一檢查失敗時以失敗狀態結束

#### Scenario: Herdr 執行中的畫面尚未驗證

- **WHEN** Herdr 未執行或同步工具無法確認執行中的 layout／畫面
- **THEN** 同步結果明確標示磁碟安裝狀態及待驗證的執行狀態，不得宣稱畫面已載入新版

#### Scenario: 沙箱無法讀取 Herdr 設定目錄

- **WHEN** Agent 存取 Herdr 設定目錄時收到權限拒絕
- **THEN** Agent 以核准的升權方式重試唯讀檢查或同步；若仍無法存取，狀態必須標示為未知或受阻，不可回報未安裝
