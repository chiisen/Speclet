## ADDED

### Requirement: Herdr 同步時確認 CLI 可被圖形介面啟動

同步或驗證 Herdr mod 時，AI coding agent 必須用 Herdr 桌面程序會繼承的 PATH 執行 `speclet`，不得只依目前互動 shell 的 `command -v`。macOS 上該 PATH 由 `/etc/paths` 與 `/etc/paths.d` 組成。若因此找不到執行檔，或 pane 回報無法啟動 `speclet`，agent 必須依 README 安裝 CLI，把執行檔放到該 PATH 上，並用同一方式再執行一次。`herdr-app check` 不能代替這項檢查。

#### Scenario: 圖形介面 PATH 找不到 speclet

- **WHEN** 以 Herdr 桌面程序的 PATH 執行 `speclet` 失敗，或任務狀態 pane 顯示無法啟動 `speclet`
- **THEN** agent 安裝 CLI、使其位於該 PATH，並用同一 PATH 再驗證成功後才回報 CLI 就緒
