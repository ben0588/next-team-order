import { NextRequest, NextResponse } from "next/server";
import { googleSheetService } from "@/lib/google-sheet";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/orders/[id]
 * 更新訂單（需要 device_id 驗證）
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id: orderId } = await context.params;
    const body = await request.json();
    const { device_id, user_name, quantity, note } = body;

    if (!device_id) {
      return NextResponse.json(
        { error: "device_id is required" },
        { status: 400 },
      );
    }

    // 檢查店家是否開放點餐
    const settings = await googleSheetService.getSettings();
    if (!settings.isOpen) {
      return NextResponse.json(
        { error: "已截單，無法修改訂單" },
        { status: 403 },
      );
    }

    // 更新訂單
    const updatedOrder = await googleSheetService.updateOrder(
      orderId,
      device_id,
      { user_name, quantity, note },
    );

    if (!updatedOrder) {
      return NextResponse.json(
        { error: "訂單不存在或無權限修改" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      order: updatedOrder,
    });
  } catch (error) {
    console.error("[API PATCH /api/orders/[id]] Error:", error);
    return NextResponse.json(
      {
        error: "更新訂單失敗",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/orders/[id]
 * 刪除訂單（需要 device_id 驗證）
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id: orderId } = await context.params;

    // 從 query string 取得 device_id
    const { searchParams } = new URL(request.url);
    const deviceId = searchParams.get("device_id");

    if (!deviceId) {
      return NextResponse.json(
        { error: "device_id is required" },
        { status: 400 },
      );
    }

    // 檢查店家是否開放點餐
    const settings = await googleSheetService.getSettings();
    if (!settings.isOpen) {
      return NextResponse.json(
        { error: "已截單，無法刪除訂單" },
        { status: 403 },
      );
    }

    // 刪除訂單
    const deleted = await googleSheetService.deleteOrder(orderId, deviceId);

    if (!deleted) {
      return NextResponse.json(
        { error: "訂單不存在或無權限刪除" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "訂單已刪除",
    });
  } catch (error) {
    console.error("[API DELETE /api/orders/[id]] Error:", error);
    return NextResponse.json(
      {
        error: "刪除訂單失敗",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
