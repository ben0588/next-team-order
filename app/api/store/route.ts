import { NextResponse } from "next/server";
import { googleSheetService, StoreData } from "@/lib/google-sheet";

// ==================== 快取設定 ====================
const CACHE_ENABLED = false; // 設為 false 可關閉快取
const CACHE_TTL_MS = 5000; // 快取時間 5 秒

let cachedData: StoreData | null = null;
let cacheTimestamp = 0;

/**
 * GET /api/store
 * 獲取完整店家資料：設定、菜單、訂單與進度
 * 支援 5 秒快取以減少 Google Sheets API 請求
 */
export async function GET() {
  try {
    const now = Date.now();

    // 檢查快取是否有效
    if (CACHE_ENABLED && cachedData && now - cacheTimestamp < CACHE_TTL_MS) {
      return NextResponse.json(cachedData, {
        status: 200,
        headers: {
          "X-Cache": "HIT",
          "X-Cache-Age": String(now - cacheTimestamp),
        },
      });
    }

    // 快取過期或無效，重新抓取資料
    const storeData = await googleSheetService.getStoreData();

    // 更新快取
    if (CACHE_ENABLED) {
      cachedData = storeData;
      cacheTimestamp = now;
    }

    return NextResponse.json(storeData, {
      status: 200,
      headers: {
        "X-Cache": "MISS",
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("[API /api/store] Error:", error);

    // 提供更詳細的錯誤訊息
    let errorMessage = "Failed to fetch store data";
    let userFriendlyMessage = "無法載入店家資料，請稍後再試";

    if (error instanceof Error) {
      errorMessage = error.message;

      if (error.message.includes("Duplicate header")) {
        userFriendlyMessage = "Google Sheets 資料結構錯誤：有重複的欄位名稱";
        console.error(
          "\n⚠️  請檢查 Google Sheets 各分頁的第一列（標題列），確保沒有重複的欄位名稱。\n",
        );
      } else if (error.message.includes("找不到")) {
        userFriendlyMessage = "Google Sheets 分頁設定錯誤";
      }
    }

    return NextResponse.json(
      {
        error: errorMessage,
        message: userFriendlyMessage,
        details: error instanceof Error ? error.stack : String(error),
      },
      { status: 500 },
    );
  }
}
