"use client";

import { User, Clock, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Order } from "@/lib/google-sheet";

interface OrderWallProps {
  orders: Order[];
  onFollowOrder: (itemId: string, quantity: number) => void;
}

/**
 * 訂單牆
 * 顯示所有已訂餐的使用者與餐點
 * 支援 +1 跟單功能
 */
export function OrderWall({ orders, onFollowOrder }: OrderWallProps) {
  // 依時間排序（新的在前）
  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  // 格式化時間
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("zh-TW", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="rounded-xl bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 p-4">
        <h2 className="font-semibold text-gray-900">訂單牆</h2>
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
          {orders.length} 筆
        </span>
      </div>

      {/* 訂單列表 */}
      <div className="max-h-[60vh] overflow-y-auto lg:max-h-[calc(100vh-16rem)]">
        {sortedOrders.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {sortedOrders.map((order) => (
              <li
                key={order.id}
                className="group animate-in flex items-start gap-3 p-4 hover:bg-gray-50"
              >
                {/* 使用者頭像 */}
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                    order.isPaid
                      ? "bg-success/10 text-success"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  <User size={18} />
                </div>

                {/* 訂單資訊 */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">
                      {order.userName}
                    </span>
                    {order.isPaid && (
                      <span className="bg-success/10 text-success rounded px-1.5 py-0.5 text-xs">
                        已付
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-gray-700">
                    {order.itemName}
                    {order.quantity > 1 && (
                      <span className="text-gray-500"> x{order.quantity}</span>
                    )}
                  </p>
                  {order.note && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-gray-400">
                      備註：{order.note}
                    </p>
                  )}
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
                    <Clock size={12} />
                    {formatTime(order.createdAt)}
                    <span className="text-primary ml-1 font-medium">
                      ${order.totalPrice}
                    </span>
                  </div>
                </div>

                {/* +1 按鈕 */}
                <button
                  type="button"
                  onClick={() => onFollowOrder(order.itemId, order.quantity)}
                  className={cn(
                    "flex h-8 items-center gap-1 rounded-full border px-2.5 text-sm font-medium transition-all",
                    "hover:border-primary hover:text-primary border-gray-200 text-gray-500",
                    "opacity-0 group-hover:opacity-100",
                  )}
                  title={`跟單 ${order.itemName}`}
                >
                  <Plus size={14} />
                  <span>+1</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          /* 空狀態 */
          <div className="p-8 text-center">
            <div className="mb-2 text-4xl">🍽️</div>
            <p className="text-sm text-gray-500">還沒有人點餐</p>
            <p className="mt-1 text-xs text-gray-400">成為第一個吧！</p>
          </div>
        )}
      </div>
    </div>
  );
}
