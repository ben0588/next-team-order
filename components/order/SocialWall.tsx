"use client";

import type { Order } from "@/lib/google-sheet";

interface SocialWallProps {
  orders: Order[];
  deviceId: string;
  canOrder: boolean;
  onPlusOne: (order: Order) => void;
}

/**
 * 訂單牆 — 顯示其他人的訂單
 * 支援 +1 跟單功能
 */
export function SocialWall({
  orders,
  deviceId,
  canOrder,
  onPlusOne,
}: SocialWallProps) {
  const otherOrders = orders.filter((o) => o.deviceId !== deviceId);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="border-b border-gray-100 bg-gray-50/50 p-4">
        <h3 className="text-sm font-bold text-gray-900">大家點了什麼</h3>
      </div>

      <div className="max-h-75 divide-y divide-gray-50 overflow-y-auto">
        {otherOrders.map((order) => (
          <div
            key={order.id}
            className="flex items-center justify-between p-3 transition-colors hover:bg-gray-50"
          >
            <div className="min-w-0 flex-1 pr-3">
              <div className="mb-0.5 flex items-center gap-2">
                <span className="text-sm font-bold text-gray-700">
                  {order.userName}
                </span>
                {order.isPaid && (
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-700">
                    已付款
                  </span>
                )}
              </div>
              <div className="truncate text-xs text-gray-600">
                {order.itemName}
                {order.quantity > 1 && (
                  <span className="text-gray-400"> x{order.quantity}</span>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              <span className="text-sm font-medium text-gray-900">
                ${order.totalPrice}
              </span>
              {/* +1 跟單按鈕 */}
              {canOrder && (
                <button
                  onClick={() => onPlusOne(order)}
                  className="cursor-pointer text-xs font-bold text-orange-500 hover:text-orange-600"
                  title="跟單 +1"
                >
                  +1
                </button>
              )}
            </div>
          </div>
        ))}

        {otherOrders.length === 0 && (
          <div className="p-6 text-center text-xs text-gray-400">
            尚無其他訂單
          </div>
        )}
      </div>
    </div>
  );
}
