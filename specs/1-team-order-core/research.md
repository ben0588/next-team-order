# Research: TeamOrder Core Implementation

## Decision 1: Google Sheets Integration Pattern

- **Decision**: 使用 `google-spreadsheet` 搭配 Service Account (JWT) 驗證，並實作 Singleton 模式。
- **Rationale**: Service Account 適合伺服器端操作，Singleton 模式可避免重複建立連線，提升效能。
- **Alternatives considered**: 直接使用 REST API (過於繁瑣)、OAuth2 (適合個人資料，不適合公用訂單)。

## Decision 2: Caching Strategy

- **Decision**: 使用 Next.js 15 的 `unstable_cache` 封裝讀取操作，並針對不同資料設定不同 revalidate 時間。
- **Rationale**: `google-spreadsheet` 不使用 `fetch`，無法自動利用 Next.js 的快取。`unstable_cache` 可手動將結果存入 Data Cache。
- **Settings/Menu**: 600s - 3600s.
- **Orders**: 15s (或不快取，依賴 SWR 輪詢)。

## Decision 3: Real-time Updates & Optimistic UI

- **Decision**: 使用 SWR 進行 15s 輪詢，並在下單時使用 `mutate` 的 `optimisticData`。
- **Rationale**: 15s 輪詢在 API 配額與即時感之間取得平衡。樂觀 UI 可消除 Google Sheets 寫入的延遲感。
- **Alternatives considered**: WebSockets (架構過於複雜)。

## Decision 4: State Management

- **Decision**: SWR 作為伺服器狀態的全域管理中心，React Context/State 處理本地 UI 狀態（如購物車、Modal 開關）。
- **Rationale**: SWR 的 Key-based 快取天然具備全域共享特性，無需額外引入 Zustand 或 Redux。

## Decision 5: Error Handling (Rate Limits)

- **Decision**: 實作指數退避 (Exponential Backoff) 機制處理 429 錯誤。
- **Rationale**: Google Sheets API 有每分鐘 300 次的限制，高併發時需有重試機制。
