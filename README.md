# 🍱 Team Order - 智慧揪團，輕鬆湊滿單

一個基於 Next.js 16 與 Google Sheets API 打造的輕量級團隊訂餐系統。專為辦公室、團隊設計，讓湊單、點餐與進度追蹤變得直覺且有趣。

## ✨ 核心功能

- **🚀 即時進度追蹤**：動態進度條即時顯示當前訂單總額，距離免運/外送門檻一目了然。
- **📊 Google Sheets 後端**：無需資料庫，直接使用 Google 試算表管理菜單、設定與訂單資料。
- **🔒 存取控制**：支援 Access Code 驗證，確保只有團隊成員可以參與訂餐。
- **📱 裝置識別**：自動生成 Device ID，使用者無需註冊即可編輯或刪除自己的訂單。
- **🎉 達標慶祝**：當訂單總額達到門檻時，觸發全螢幕彩帶 (Confetti) 與卡片脈衝動畫。
- **🔔 即時通知**：整合 `react-toastify` 提供送出、編輯、刪除訂單的即時回饋。
- **🛠️ 訂單管理**：支援新增、編輯、刪除訂單，並提供備註功能。
- **🎨 響應式設計**：完美適配桌面與行動裝置，具備 Sticky Header 與進度條追蹤。

## 🛠️ 技術堆疊

- **框架**: Next.js 16 (App Router)
- **核心**: React 19
- **樣式**: Tailwind CSS 4
- **資料獲取**: SWR (支援 15s 自動輪詢)
- **後端**: Google Sheets API (google-spreadsheet)
- **動畫**: CSS Keyframes, react-confetti
- **UI 元件**: Lucide React (圖標), SweetAlert2 (對話框), React-Toastify (通知)
- **測試**: Vitest, React Testing Library
- **AI 輔助開發**:
  - GitHub Copilot
    - Claude 4.5 Opus
    - Claude 4.5 Sonnet
    - Gemini 3 Flash

## 🚀 快速開始

### 1. 複製專案

```bash
git clone https://github.com/your-username/next-team-order.git
cd next-team-order
```

### 2. 安裝相依套件

```bash
npm install
```

### 3. 設定環境變數

在專案根目錄建立 `.env.local` 並填入以下資訊：

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@email.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID=your-google-sheet-id
```

### 4. 啟動開發伺服器

```bash
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000) 即可查看結果。

## 📝 試算表結構規範

請確保您的 Google Sheet 包含以下分頁：

1. **Settings**: 包含 `isOpen`, `deliveryThreshold`, `deadline`, `accessCode` 等設定。
2. **Menu**: 包含 `id`, `name`, `price`, `category`, `image_url`, `description` 等菜單資訊。
3. **Orders**: 包含 `id`, `user_name`, `item_id`, `item_name`, `quantity`, `total_price`, `note`, `created_at`, `is_paid`, `device_id`。

## 📜 專案開發憲章

本專案遵循 [.specify/memory/constitution.md](.specify/memory/constitution.md) 進行開發。所有貢獻者必須遵守其設計哲學、技術堆疊與視覺規範。

---

Made with ❤️ for better team lunch.
