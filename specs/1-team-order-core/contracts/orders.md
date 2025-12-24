# API Contract: Orders

## POST `/api/orders`

送出新訂單。

### Request Body

```json
{
  "user_name": "小華",
  "item_id": "m1",
  "quantity": 2,
  "note": "去冰"
}
```

### Response (201 Created)

```json
{
  "success": true,
  "order": {
    "id": "o123456",
    "user_name": "小華",
    "item_name": "經典大漢堡",
    "quantity": 2,
    "total_price": 240,
    "created_at": "2025-12-18T10:05:00Z"
  }
}
```

### Error Responses

- **400 Bad Request**: 欄位缺失或驗證失敗。
- **403 Forbidden**: 店家目前為關閉狀態 (`is_open: false`)。
- **500 Internal Server Error**: 寫入 Google Sheets 失敗。
