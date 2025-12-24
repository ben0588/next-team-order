# TeamOrder Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-12-18

## Active Technologies

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS v3.4+
- **Icons**: `lucide-react`
- **Data Fetching**: `SWR`
- **Database**: Google Sheets (via `google-spreadsheet`)

## Project Structure

```text
app/
├── api/                 # API Routes (Google Sheets integration)
├── components/          # UI Components (Header, Menu, Modal, etc.)
├── hooks/               # Custom Hooks (useStoreData, useCart)
└── lib/                 # Shared Utilities (google-sheet.ts)
specs/
└── 1-team-order-core/   # Core feature specification and plan
```

## Commands

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm test`: Run Vitest tests

## Code Style

- **Components**: Functional Components with Tailwind CSS.
- **Hooks**: Logic extraction into Custom Hooks.
- **UX**: Mandatory Loading/Error states for async operations.
- **Icons**: `lucide-react` with `size={20}`.

## Recent Changes

- **1-team-order-core**: Initial core feature planning (Google Sheets, SWR, UI Components).

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
