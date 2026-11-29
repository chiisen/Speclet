---
display_title:
  en: "CLI language preferences"
  zh-TW: "CLI 語系設定"
---
# 設定 CLI 顯示語系

## 原因

Speclet 目前的 CLI 文字固定使用英文。使用者需要能選擇熟悉的語系，並讓設定保存在自己的電腦上，之後在不同專案執行時仍沿用。

## 修改內容

- 沒有設定時使用英文。
- 首版支援 `en`（English）和 `zh-TW`（繁體中文）。
- 在使用者設定目錄保存語系偏好，不寫入專案的 `speclet/config.yaml`。
- 提供列出、查看和設定語系的命令；只能設定清單中已支援的語系。
- 翻譯 CLI 的說明、狀態、錯誤與診斷文字。規格標記和 `--names-only` 輸出維持原樣。
