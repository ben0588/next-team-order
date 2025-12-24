# API Contract: Store Data

## GET `/api/store`

獲取全站初始化資料，包含設定、菜單與訂單。

### Response (200 OK)

```json
{
  "settings": {
    "delivery_threshold": 500,
    "announcement": "今日滿 500 免運，大家快來湊！",
    "is_open": true
  },
  "menu": [
    {
      "id": "m1",
      "name": "經典大漢堡",
      "price": 120,
      "image_url": "https://example.com/burger.jpg",
      "category": "主食",
      "note": "推薦",
      "is_available": true
    }
  ],
  "orders": [
    {
      "id": "o1",
      "user_name": "小明",
      "item_name": "經典大漢堡",
      "quantity": 1,
      "total_price": 120,
      "note": "不要洋蔥",
      "created_at": "2025-12-18T10:00:00Z",
      "is_paid": false
    }
  ],
  "summary": {
    "total_amount": 120,
    "progress_percentage": 24,
    "remaining_amount": 380
  }
}
```

### Error Responses

- **500 Internal Server Error**: Google Sheets 連線失敗或 API 限制。

```json
{ "error": "Failed to fetch store data" }
```
