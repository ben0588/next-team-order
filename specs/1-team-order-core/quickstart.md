# Quickstart: TeamOrder Core

## 1. Google Sheets 設定

1. 建立一份新的 Google 試算表。
2. 建立三個分頁：`Settings`, `Menu`, `Orders`。
3. 依照 `data-model.md` 的欄位名稱設定第一列標題。
4. 在 Google Cloud Console 建立 Service Account，下載 JSON 憑證。
5. 將 Service Account 的 Email 加入試算表的「共用」名單，權限設為「編輯者」。

## 2. 環境變數設定

在專案根目錄建立 `.env.local`：

```env
GOOGLE_SHEET_ID=你的試算表ID
GOOGLE_SERVICE_ACCOUNT_EMAIL=你的ServiceAccountEmail
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n你的私鑰\n-----END PRIVATE KEY-----\n"
```

## 3. 安裝依賴

```bash
npm install google-spreadsheet swr lucide-react
```

## 4. 啟動開發伺服器

```bash
npm run dev
```

頁面將在 `http://localhost:3000` 啟動。
