# Implementation Plan: TeamOrder Core Features

**Branch**: `1-team-order-core` | **Date**: 2025-12-18 | **Spec**: [spec.md](spec.md)

## Summary

本計畫旨在實作 TeamOrder 的核心功能，包含基於 Google Sheets 的菜單與訂單管理、具備「食慾感」的進度條、以及「無摩擦」的快速點餐流程。技術上將採用 Next.js 15 App Router，並透過 SWR 進行資料輪詢與狀態管理。

## Technical Context

**Language/Version**: TypeScript (Strict Mode)  
**Primary Dependencies**: Next.js 15+, Tailwind CSS v3.4+, `google-spreadsheet`, `swr`, `lucide-react`  
**Storage**: Google Sheets (via `google-spreadsheet`)  
**Testing**: Vitest  
**Target Platform**: Web (Next.js App Router)
**Project Type**: Web App  
**Performance Goals**: SWR Polling Interval: 15s, Modal 開啟 < 200ms  
**Constraints**: Mobile-First 佈局, Desktop Split View (左側菜單, 右側側邊欄)

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

- [x] **Appetizing**: 是否使用高飽和度暖色系 (Orange-500)？ (計畫中使用 `bg-orange-500`)
- [x] **Frictionless**: 是否減少跳轉並利用 LocalStorage？ (使用 Modal 點餐並記憶姓名)
- [x] **Collaborative**: 是否有即時湊單進度或社交訊號？ (實作進度條與訂單牆)
- [x] **UX First**: 非同步操作是否有 Loading/Error 處理？ (按鈕防呆與 SWR 狀態處理)
- [x] **Consistency**: 是否統一使用 `lucide-react` (size=20)？ (規範於元件開發中)

## Project Structure

### Documentation (this feature)

```text
specs/1-team-order-core/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
app/
├── api/                 # API Routes (Google Sheets integration)
├── components/          # UI Components (Header, Menu, Modal, etc.)
├── hooks/               # Custom Hooks (useStoreData, useCart)
└── lib/                 # Shared Utilities (google-sheet.ts)
```

## Phase 0: Outline & Research

### Research Tasks

1. **Google Sheets API Best Practices**: 研究 `google-spreadsheet` 在 Next.js API Routes 中的最佳實作，特別是服務帳號 (Service Account) 的安全設定。
2. **SWR Polling & Optimistic UI**: 研究如何優化 15s 輪詢的體驗，以及在下單後如何立即更新本地狀態（Optimistic UI）。
3. **Tailwind CSS v3.4+ Patterns**: 確認 RWD Split View 的最佳實作方式（使用 `sticky` 與 `grid`）。

## Phase 1: Design & Contracts

### Data Model (`data-model.md`)

- 定義 Settings, Menu, Orders 的欄位結構與驗證規則。

### API Contracts (`/contracts/`)

- `GET /api/store`: 獲取設定、菜單與訂單。
- `POST /api/order`: 送出新訂單。

### Quickstart (`quickstart.md`)

- 設定 Google Sheets 憑證與環境變數的步驟。

## Phase 2: Implementation Planning (Tasks)

- 將在 `tasks.md` 中詳細列出開發步驟。
