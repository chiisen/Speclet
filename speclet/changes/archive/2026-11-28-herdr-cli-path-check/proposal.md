---
display_title:
  en: "Herdr CLI PATH validation"
  zh-TW: "Herdr CLI PATH 驗證"
---
# Change: herdr-cli-path-check

## Why

Herdr 圖形介面的 PATH 與 agent 終端機不同。`speclet` 不在前者時，任務狀態 pane 顯示 `cannot start speclet` 與 `os error 2`，既有規則只要求回報，沒有要求 AI 自行安裝並用同一種 PATH 再驗證。該訊息也沒被判成找不到 CLI。

## What Changes

- `AGENTS.md` 的 Herdr 同步驗證加入：用 Herdr 程序會用到的 PATH 執行 `speclet`；找不到時直接安裝並再驗證，不先詢問。
- 任務狀態 mod 把 `os error 2` 與 `cannot start speclet` 判成缺少 CLI。
