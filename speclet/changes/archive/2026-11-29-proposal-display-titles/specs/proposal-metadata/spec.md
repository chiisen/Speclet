## ADDED

### Requirement: 雙語提案顯示標題

每個 active 或 archived change 的 `proposal.md` 必須以 YAML front matter 提供 `display_title` 欄位，且包含 `en` 與 `zh-TW` 兩個語系值。標題應精簡表達變更目的，作為人類可讀的介面顯示名稱；change 目錄名稱仍是穩定識別碼，不得以顯示標題取代。`speclet change new` 必須在新提案範本中產生這兩個空欄位。提案作者須在封存前填妥兩種語言，封存流程必須保留 metadata。

#### Scenario: 建立提案時包含雙語欄位

- **WHEN** 使用者執行 `speclet change new <name>`
- **THEN** 新建的 `proposal.md` front matter 包含 `display_title.en` 與 `display_title.zh-TW` 欄位

#### Scenario: 封存前填妥顯示標題

- **WHEN** change 準備封存
- **THEN** proposal 的英文與繁體中文標題均已填寫，且精簡表達該 change 的目的

#### Scenario: 封存保留顯示標題

- **WHEN** change 已封存
- **THEN** archived proposal.md 保留原有的雙語 `display_title` 值
