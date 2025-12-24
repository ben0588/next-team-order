import { NextResponse } from "next/server";
import { googleSheetService } from "@/lib/google-sheet";

/**
 * GET /api/test
 * 測試 Google Sheets 連線
 */
export async function GET() {
  console.log("=== 開始測試 Google Sheets 連線 ===");

  try {
    // 步驟 1: 檢查環境變數
    console.log("步驟 1: 檢查環境變數...");
    const envCheck = {
      hasSheetId: !!process.env.GOOGLE_SHEET_ID,
      hasEmail: !!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      hasPrivateKey: !!process.env.GOOGLE_PRIVATE_KEY,
    };
    console.log("環境變數檢查:", envCheck);

    if (!envCheck.hasSheetId || !envCheck.hasEmail || !envCheck.hasPrivateKey) {
      return NextResponse.json(
        {
          success: false,
          step: "環境變數檢查",
          error: "缺少必要的環境變數",
          envCheck,
        },
        { status: 500 },
      );
    }

    // 步驟 2: 測試基本連線
    console.log("步驟 2: 測試基本連線...");
    const connectionTest = await googleSheetService.testConnection();
    console.log("連線結果:", connectionTest);

    if (!connectionTest.success) {
      return NextResponse.json(
        {
          success: false,
          step: "Google Sheets 連線",
          error: connectionTest.message,
          envCheck,
        },
        { status: 500 },
      );
    }

    // 步驟 3: 嘗試抓取完整資料
    console.log("步驟 3: 抓取完整資料...");
    const storeData = await googleSheetService.getStoreData();
    console.log("資料抓取成功");

    return NextResponse.json({
      success: true,
      connection: connectionTest,
      data: {
        settings: storeData.settings,
        menuCount: storeData.menu.length,
        ordersCount: storeData.orders.length,
        summary: storeData.summary,
      },
      // 顯示前 3 筆菜單作為範例
      sampleMenu: storeData.menu.slice(0, 3),
      // 顯示最近 3 筆訂單
      recentOrders: storeData.orders.slice(-3),
    });
  } catch (error) {
    console.error("測試 API 錯誤:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "未知錯誤",
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}
