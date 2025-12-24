<!--
SYNC IMPACT REPORT:
- Version change: 0.0.0 -> 1.0.0
- List of modified principles: Initial definition of TeamOrder principles.
- Added sections: 設計哲學 (Core Principles), 技術堆疊, 視覺與元件規範, 程式碼風格.
- Removed sections: None.
- Templates requiring updates:
    - .specify/templates/plan-template.md (✅ updated)
    - .specify/templates/tasks-template.md (✅ updated)
- Follow-up TODOs: None.
-->

# TeamOrder Constitution

## Core Principles

### I. Appetizing (食慾感)

使用高飽和度的暖色系（如 Orange-500），讓使用者看到介面就產生點餐慾望。視覺元素應強調食物的美味感，避免冷色系主導。

### II. Frictionless (無摩擦)

採用 SPA (單頁應用) 感，減少頁面跳轉；善用 LocalStorage 記憶使用者資訊（如姓名），極小化重複輸入，提升下單速度。

### III. Collaborative (協作感)

強化「社交訊號」，即時顯示湊單進度與他人訂單，利用從眾效應提升參與度。讓使用者感覺是在「一起」訂餐。

### IV. UX First (使用者體驗優先)

所有非同步操作 (API Call) 必須實作 Loading State 與 Error Handling。確保使用者在任何網路狀態下都有明確回饋，避免介面凍結。

### V. Component Consistency (元件一致性)

統一使用 `lucide-react` 圖標 (標準大小 size=20)，並嚴格遵循關鍵元件樣式規範，確保全站視覺語言統一且專業。

## 技術堆疊 (Tech Stack)

- **核心框架**：Next.js 15+ (App Router)
- **語言**：TypeScript (Strict Mode)
- **樣式系統**：Tailwind CSS v3.4+
- **圖標庫**：`lucide-react`
- **資料庫**：Google Sheets (via `google-spreadsheet`)
- **狀態管理**：`SWR` (Polling Interval: 15s)

## 視覺與元件規範 (Visual & Component Guidelines)

### 配色方案 (Color Palette)

- **Primary (行動/食慾)**: `#F97316` (`bg-orange-500`) - 用於 CTA 按鈕、關鍵強調。
- **Success (達成/安心)**: `#10B981` (`text-emerald-500`) - 用於價格、進度條達標、開啟狀態。
- **Alert (注意/公告)**: `#F59E0B` (`bg-amber-500`) - 用於置頂公告。
- **Background**: `#F9FAFB` (`bg-gray-50`) - 全站背景。
- **Text**: `#1F2937` (`text-gray-800`) - 高對比閱讀文字。

### 佈局策略 (Layout Strategy)

- **Mobile-First**: 預設為垂直流動佈局。
- **Desktop Split View**:
  - **左側 (Main)**: 菜單列表 (`grid-cols-2`)。
  - **右側 (Sidebar)**: 固定側邊欄 (`sticky top-24`)，放置進度條與訂單牆。

### 關鍵元件樣式規範 (Component Specs)

- **頂部導航 (Sticky Header)**: `sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200`，包含呼吸燈效果的狀態指示 (`animate-pulse`)。
- **菜單卡片 (Menu Card)**: `bg-white rounded-xl shadow-sm hover:shadow-lg transition-all`，圖片 `aspect-video object-cover`。
- **點餐彈窗 (Order Modal)**: `z-50`, `bg-black/50 backdrop-blur-sm`, `animate-in fade-in zoom-in-95 duration-200`。自動填入姓名，防呆按鈕（送出時 disabled 並顯示 Spinner）。
- **訂單牆 (Social Wall)**: List View, `+1 Feature` 預設隱藏，Hover 時顯示。

## Governance

本憲章為 TeamOrder 專案開發的最高指導原則。

- 所有 PR 與審查必須驗證是否符合本憲章規範。
- 任何違反憲章的設計或程式碼需有極其充分的理由並經過核准。
- 憲章的修改需經過版本化更新，並同步更新相關模板。
- 複雜度必須有合理化理由，優先考慮維護性與使用者體驗。

**Version**: 1.0.0 | **Ratified**: 2025-12-18 | **Last Amended**: 2025-12-18
