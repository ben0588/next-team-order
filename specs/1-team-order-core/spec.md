# Feature Specification: TeamOrder Core Features

**Feature Branch**: `1-team-order-core`  
**Created**: 2025-12-18  
**Status**: Draft  
**Input**: User description: "# 功能規格書 (Functional Specifications) ..."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 瀏覽菜單與湊單進度 (Priority: P1)

使用者進入網站後，能立即看到目前的湊單進度（距離免運門檻還差多少）以及店家的營業狀態，並能流暢地瀏覽菜單。

**Why this priority**: 這是核心的「食慾感」與「協作感」來源，讓使用者知道是否可以開始訂餐。

**Independent Test**: 使用者開啟首頁，進度條正確顯示（基於目前訂單總額與免運門檻），Header 顯示正確的營業狀態呼吸燈。

**Acceptance Scenarios**:

1. **Given** 網站已設定免運門檻為 500 元，目前訂單總額為 200 元，**When** 使用者進入首頁，**Then** 進度條應顯示 40% 並提示「還差 300 元免運」。
2. **Given** 店家目前為營業中，**When** 使用者查看 Header，**Then** 應看到綠色的呼吸燈指示。

---

### User Story 2 - 快速點餐體驗 (Priority: P1)

使用者點擊餐點後，能在不跳頁的情況下透過彈窗快速完成點餐，系統應自動記憶使用者姓名以減少輸入。

**Why this priority**: 這是「無摩擦」體驗的核心，確保下單過程極速且直覺。

**Independent Test**: 使用者點擊餐點卡片，彈窗出現，姓名欄位自動填入上次使用的姓名，送出後按鈕進入 Loading 狀態。

**Acceptance Scenarios**:

1. **Given** 使用者上次點餐輸入過姓名「小明」，**When** 使用者再次點擊餐點卡片，**Then** 點餐彈窗的姓名欄位應預設顯示「小明」。
2. **Given** 使用者填妥點餐資訊，**When** 按下送出按鈕，**Then** 按鈕應立即變為不可點擊狀態並顯示轉圈動畫，直到訂單成功送出。

---

### User Story 3 - 社交跟單功能 (Priority: P2)

使用者可以在訂單牆看到其他人的點餐內容，並能一鍵複製感興趣的餐點到自己的點餐彈窗中。

**Why this priority**: 強化「社交訊號」與「從眾效應」，讓猶豫不決的使用者能快速跟風。

**Independent Test**: 使用者在訂單牆將滑鼠移至他人訂單，點擊出現的「+1」按鈕，系統自動開啟點餐彈窗並填入該餐點資訊。

**Acceptance Scenarios**:

1. **Given** 訂單牆有一筆「大冰奶」的訂單，**When** 使用者點擊該訂單旁的「+1」按鈕，**Then** 應開啟點餐彈窗且餐點已選定為「大冰奶」。

---

### Edge Cases

- **免運門檻達成**: 當訂單總額超過免運門檻時，進度條應顯示滿格（100%）並呈現成功顏色（綠色）。
- **店家關閉**: 當店家狀態為關閉時，應明確提示使用者目前無法下單，或隱藏下單按鈕。
- **LocalStorage 缺失**: 若使用者是第一次訪問或清除過快取，姓名欄位應為空白並提示輸入。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系統必須在首頁顯著位置顯示湊單進度條，並根據 `delivery_threshold` 計算百分比。
- **FR-002**: 系統必須在 Header 顯示店家狀態呼吸燈（Open/Closed）。
- **FR-003**: 點擊菜單卡片必須觸發 Modal 彈窗，不得重新導向頁面。
- **FR-004**: 系統必須使用 LocalStorage 儲存並自動填入使用者姓名。
- **FR-005**: 點餐表單送出時，按鈕必須實作防呆機制（Disabled + Loading Spinner）。
- **FR-006**: 訂單牆必須即時顯示他人訂單，並提供「+1」跟單功能。
- **FR-007**: 系統必須支援 RWD 佈局，手機版為垂直流動，桌機版為左右分割視圖。

### Key Entities *(include if feature involves data)*

- **Settings**: 包含 `delivery_threshold` (免運門檻) 與 `announcement` (公告內容)。
- **Menu Item**: 包含 `image_url` (圖片), `category` (分類), `note` (備註標籤, 如推薦/微辣)。
- **Order**: 包含 `user_name` (訂購人), `items_summary` (餐點摘要), `is_paid` (付款狀態)。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 使用者從點擊餐點到完成下單（含姓名輸入）的平均時間應低於 15 秒。
- **SC-002**: 90% 的回訪使用者不需要手動輸入姓名即可完成下單。
- **SC-003**: 頁面在不同裝置（手機/平板/桌機）上的佈局切換應流暢且無破圖。
- **SC-004**: 訂單牆的「+1」功能點擊後，點餐彈窗應在 200ms 內開啟。
