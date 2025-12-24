# Tasks: TeamOrder Core Features

**Input**: Design documents from `specs/1-team-order-core/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- **Constitution Compliance**: Every task must adhere to the TeamOrder Constitution (Appetizing, Frictionless, Collaborative, UX First, Consistency).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Install dependencies: `google-spreadsheet`, `google-auth-library`, `swr`, `react-hook-form`, `lucide-react`, `clsx`, `tailwind-merge`
- [x] T002 [P] Configure Tailwind CSS colors and global styles in `tailwind.config.ts` and `app/globals.css`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [x] T003 Implement Google Sheets authentication singleton in `lib/google-sheet.ts`
- [x] T004 [P] Implement `GET /api/store` with caching in `app/api/store/route.ts`
- [x] T005 [P] Implement `POST /api/orders` with validation in `app/api/orders/route.ts`
- [x] T006 Create custom hook `useStoreData` for SWR polling in `hooks/useStoreData.ts`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - 瀏覽菜單與湊單進度 (Priority: P1) 🎯 MVP

**Goal**: 使用者進入網站後，能立即看到目前的湊單進度以及店家的營業狀態，並能流暢地瀏覽菜單。

**Independent Test**: 使用者開啟首頁，進度條正確顯示，Header 顯示正確的營業狀態呼吸燈。

### Implementation for User Story 1

- [x] T007 [P] [US1] Create `StickyHeader` component with status pulse in `components/ui/StickyHeader.tsx`
- [x] T008 [P] [US1] Create `ProgressBar` component with dynamic colors in `components/ui/ProgressBar.tsx`
- [x] T009 [P] [US1] Create `MenuCard` component with hover effects in `components/menu/MenuCard.tsx`
- [x] T010 [US1] Implement main page layout with RWD Split View in `app/page.tsx`
- [x] T011 [US1] Integrate `useStoreData` and display menu/progress in `app/page.tsx`

**Checkpoint**: User Story 1 should be fully functional and testable independently.

---

## Phase 4: User Story 2 - 快速點餐體驗 (Priority: P1)

**Goal**: 使用者點擊餐點後，能在不跳頁的情況下透過彈窗快速完成點餐，系統應自動記憶使用者姓名。

**Independent Test**: 使用者點擊餐點卡片，彈窗出現，姓名欄位自動填入上次使用的姓名，送出後按鈕進入 Loading 狀態。

### Implementation for User Story 2

- [x] T012 [P] [US2] Create `OrderModal` component with form logic in `components/order/OrderModal.tsx`
- [x] T013 [US2] Implement LocalStorage name persistence in `components/order/OrderModal.tsx`
- [x] T014 [US2] Implement form submission with loading state and防呆 in `components/order/OrderModal.tsx`
- [x] T015 [US2] Connect `OrderModal` to `MenuCard` click event in `app/page.tsx`

**Checkpoint**: User Story 2 should be fully functional and testable independently.

---

## Phase 5: User Story 3 - 社交跟單功能 (Priority: P2)

**Goal**: 使用者可以在訂單牆看到其他人的點餐內容，並能一鍵複製感興趣的餐點。

**Independent Test**: 使用者在訂單牆點擊「+1」按鈕，系統自動開啟點餐彈窗並填入該餐點資訊。

### Implementation for User Story 3

- [x] T016 [P] [US3] Create `OrderWall` component with list view in `components/order/OrderWall.tsx`
- [x] T017 [US3] Implement "+1" follow feature logic in `components/order/OrderWall.tsx`
- [x] T018 [US3] Integrate `OrderWall` into the sidebar in `app/page.tsx`

**Checkpoint**: User Story 3 should be fully functional and testable independently.

---

## Phase 6: Polish & Cross-cutting Concerns

- [x] T019 [P] Add empty states and error handling for data fetching in `app/page.tsx`
- [x] T020 [P] Add micro-animations (animate-in) to components in `components/`

---

## Dependency Graph

```mermaid
graph TD
    Setup[Phase 1: Setup] --> Foundational[Phase 2: Foundational]
    Foundational --> US1[Phase 3: User Story 1]
    US1 --> US2[Phase 4: User Story 2]
    US1 --> US3[Phase 5: User Story 3]
    US2 --> Polish[Phase 6: Polish]
    US3 --> Polish
```

## Parallel Execution Examples

### Per User Story Parallelism

- **US1**: T007, T008, T009 can be developed simultaneously.
- **US2**: T012 can be developed while US1 integration (T010, T011) is finishing.
- **US3**: T016 can be developed independently of US2.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently (Progress bar, Menu display).

### Incremental Delivery

1. Add User Story 2 (Ordering) -> Test independently.
2. Add User Story 3 (Social Wall) -> Test independently.
3. Final Polish.
