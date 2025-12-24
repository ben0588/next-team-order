# Data Model: TeamOrder Core

## Entities

### 1. Settings (Sheet: `Settings`)

儲存全站全域設定。

| Field         | Type          | Description                           | Validation       |
| :------------ | :------------ | :------------------------------------ | :--------------- |
| `key`         | String        | 設定鍵名 (e.g., `delivery_threshold`) | Required, Unique |
| `value`       | String/Number | 設定值                                | Required         |
| `description` | String        | 設定描述                              | Optional         |

**Key Values**:

- `store_name`: 店家名稱 (String)。
- `host_name`: 團主姓名 (String)。
- `host_phone`: 團主電話 (String)。
- `delivery_threshold`: 免運門檻金額 (Number)。
- `announcement`: 置頂公告文字 (String)。
- `deadline`: 截止時間顯示文字，例如 "12:00" (String)。
- `status`: 是否開放點餐 (Boolean: "true"/"false")。
- `maintenance_mode`: 是否維護中 (Boolean: "true"/"false")。
- `access_code`: 私人團購密碼，用於存取驗證 (String，可選)。

### 2. Menu Item (Sheet: `Menu`)

菜單內容。

| Field          | Type    | Description             | Validation           |
| :------------- | :------ | :---------------------- | :------------------- |
| `id`           | String  | 唯一識別碼              | Required, Unique     |
| `name`         | String  | 餐點名稱                | Required             |
| `price`        | Number  | 單價                    | Required, > 0        |
| `image_url`    | String  | 圖片連結                | Required, URL format |
| `category`     | String  | 分類 (e.g., 主食, 飲料) | Required             |
| `note`         | String  | 標籤 (e.g., 推薦, 微辣) | Optional             |
| `is_available` | Boolean | 是否供應中              | Default: TRUE        |

### 3. Order (Sheet: `Orders`)

使用者訂單紀錄。

| Field         | Type    | Description                         | Validation                   |
| :------------ | :------ | :---------------------------------- | :--------------------------- |
| `id`          | String  | 訂單 ID (Timestamp + Random)        | Required, Unique             |
| `user_name`   | String  | 訂購人姓名                          | Required, 2-10 chars         |
| `item_id`     | String  | 餐點 ID                             | Required, must exist in Menu |
| `item_name`   | String  | 餐點名稱 (冗餘儲存，方便查看)       | Required                     |
| `quantity`    | Number  | 數量                                | Required, > 0                |
| `total_price` | Number  | 總金額                              | Required                     |
| `note`        | String  | 使用者備註                          | Optional                     |
| `created_at`  | ISO8601 | 訂單時間                            | Required                     |
| `is_paid`     | Boolean | 是否已付款                          | Default: FALSE               |
| `device_id`   | String  | 使用者裝置 UUID，用於識別訂單擁有者 | Required                     |

## State Transitions

### Order Flow

1. **Pending**: 使用者送出訂單，寫入 Google Sheets。
2. **Confirmed**: 管理員在 Google Sheets 手動勾選 `is_paid`，前端顯示綠色勾勾。
