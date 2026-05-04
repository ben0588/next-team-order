import { NextRequest, NextResponse } from "next/server";
import { googleSheetService } from "@/lib/google-sheet";

/**
 * POST /api/orders
 * 送出新訂單
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 驗證必填欄位
    const { user_name, item_id, quantity, note, device_id, is_alacarte } = body;

    if (!user_name || typeof user_name !== "string") {
      return NextResponse.json(
        { error: "user_name is required" },
        { status: 400 },
      );
    }

    if (user_name.length < 2 || user_name.length > 10) {
      return NextResponse.json(
        { error: "user_name must be 2-10 characters" },
        { status: 400 },
      );
    }

    if (!item_id || typeof item_id !== "string") {
      return NextResponse.json(
        { error: "item_id is required" },
        { status: 400 },
      );
    }

    if (!quantity || typeof quantity !== "number" || quantity < 1) {
      return NextResponse.json(
        { error: "quantity must be a positive number" },
        { status: 400 },
      );
    }

    if (!device_id || typeof device_id !== "string") {
      return NextResponse.json(
        { error: "device_id is required" },
        { status: 400 },
      );
    }

    // 取得店家資料以驗證餐點是否存在
    const storeData = await googleSheetService.getStoreData();

    // 檢查店家是否營業
    if (!storeData.settings.isOpen) {
      return NextResponse.json(
        { error: "Store is currently closed" },
        { status: 403 },
      );
    }

    // 查找餐點
    const menuItem = storeData.menu.find((item) => item.id === item_id);
    if (!menuItem) {
      return NextResponse.json(
        { error: "Menu item not found" },
        { status: 400 },
      );
    }

    // 決定單價（套餐 vs 單點）
    const unitPrice =
      is_alacarte && menuItem.alacartePrice > 0
        ? menuItem.alacartePrice
        : menuItem.price;
    const itemDisplayName =
      is_alacarte && menuItem.alacartePrice > 0
        ? `${menuItem.name} (單點)`
        : menuItem.name;

    // 檢查是否已有相同用戶+相同品項+相同點餐方式的訂單（訂單合併功能）
    const existingOrder = storeData.orders.find(
      (order) =>
        order.userName === user_name &&
        order.itemId === item_id &&
        order.deviceId === device_id &&
        order.itemName === itemDisplayName,
    );

    if (existingOrder) {
      // 合併訂單：更新數量和總價
      const newQuantity = existingOrder.quantity + quantity;
      const newTotalPrice = unitPrice * newQuantity;

      const updatedOrder = await googleSheetService.updateOrder(
        existingOrder.id,
        device_id,
        {
          quantity: newQuantity,
          // 保留原訂單的備註
        },
      );

      if (!updatedOrder) {
        return NextResponse.json(
          { error: "Failed to merge order" },
          { status: 500 },
        );
      }

      return NextResponse.json(
        {
          success: true,
          merged: true,
          order: {
            id: updatedOrder.id,
            user_name: updatedOrder.userName,
            item_name: updatedOrder.itemName,
            quantity: updatedOrder.quantity,
            total_price: newTotalPrice,
            created_at: updatedOrder.createdAt,
          },
        },
        { status: 200 },
      );
    }

    // 計算總價
    const totalPrice = unitPrice * quantity;

    // 新增訂單
    const newOrder = await googleSheetService.addOrder({
      userName: user_name,
      itemId: item_id,
      itemName: itemDisplayName,
      quantity,
      totalPrice,
      note: note || "",
      deviceId: device_id,
    });

    return NextResponse.json(
      {
        success: true,
        order: {
          id: newOrder.id,
          user_name: newOrder.userName,
          item_name: newOrder.itemName,
          quantity: newOrder.quantity,
          total_price: newOrder.totalPrice,
          created_at: newOrder.createdAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[API /api/orders] Error:", error);

    return NextResponse.json(
      {
        error: "Failed to create order",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
