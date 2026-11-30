## MODIFIED

### Requirement: 進行中變更以卡片顯示完成度

存在進行中變更時，每個變更必須以卡片呈現依目前介面語系選出的 proposal `display_title`、作為次要識別的 change slug、已完成／總任務數及進度條。若 proposal 檔案、`display_title` 欄位或目前語系值缺少、空白或無法讀取，標題必須回退為 change slug，不能留下空白標題。每張卡片必須顯示 mod 內的本地 SVG 圖示；不依賴外部圖片服務。長標題須在 pane 寬度內截斷而不遮住 slug、進度數字或操作區。點擊卡片仍開啟對應唯讀任務明細。

進度條顏色只依完成度變化：`done === 0` 使用 `muted`、`0 < done < total` 使用 `working`、`done === total` 使用 `done`。卡片與標題維持一般表面和前景色，不隨完成度改色。`total === 0` 時不計算比例，顯示 `0/0` 並呈現空進度條。

#### Scenario: 依語系顯示提案標題及 change slug

- **WHEN** 目前專案有進行中變更，且 proposal 含英文與繁體中文 `display_title`
- **THEN** 每張卡片以目前 pane 語系顯示對應標題，並保留 change slug 作次要識別及原有 `done/total` 進度

#### Scenario: 提案標題缺少或空白時使用 change slug

- **WHEN** proposal 檔案不存在、`display_title` 欄位或目前語系值缺少、空白，或檔案無法讀取
- **THEN** 卡片顯示 change slug 作為主標題，並保留 SVG 圖示、任務數與進度條

#### Scenario: 使用本地 SVG 圖示並配合 pane 寬度

- **WHEN** 變更摘要卡片在不同 pane 寬度顯示或離線使用
- **THEN** 卡片顯示隨 mod 同步的 SVG 圖示，長標題在卡片內截斷，不遮住進度數字或操作；不向外部服務載入圖片

#### Scenario: 零任務變更

- **WHEN** 進行中變更的 `total` 為 0
- **THEN** 卡片顯示 `0/0`，不計算完成比例，進度條保持空白

#### Scenario: 其他狀態提示維持文字呈現

- **WHEN** 專案未初始化、CLI 缺失或失敗、JSON 無效，或變更清單為空
- **THEN** pane 維持目前對應的文字提示，不將這些狀態轉為進度卡片
