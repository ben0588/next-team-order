"use client";

import { User, Pencil, Trash2 } from "lucide-react";
import type { Order } from "@/lib/google-sheet";

interface MyOrderCardProps {
  orders: Order[];
  canOrder: boolean;
  onEditOrder: (order: Order) => void;
  onDeleteOrder: (order: Order) => void;
}

/**
 * 我的訂單卡片
 * 顯示當前裝置的所有訂單，支援編輯和刪除
 */
export function MyOrderCard({
  orders,
  canOrder,
  onEditOrder,
  onDeleteOrder,
}: MyOrderCardProps) {
  if (orders.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-orange-100 bg-white shadow-sm">
      {/* 標題區 */}
      <div className="flex items-center justify-between border-b border-gray-100 bg-orange-50/30 px-4 py-3">
        <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800">
          <User size={16} className="text-orange-500" />
          我的餐點 ({orders.length})
        </h3>
        <span className="text-sm font-bold text-emerald-600">
          ${orders.reduce((sum, o) => sum + o.totalPrice, 0)}
        </span>
      </div>

      <div className="divide-y divide-gray-50">
        {orders.map((myOrder) => (
          <div
            key={myOrder.id}
            className="group p-3 transition-colors hover:bg-orange-50/50"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
                {myOrder.itemName}
                {myOrder.quantity > 1 && (
                  <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                    x{myOrder.quantity}
                  </span>
                )}
                {myOrder.isPaid && (
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-700">
                    已付款
                  </span>
                )}
              </div>
              <div className="text-sm font-bold text-gray-900">
                ${myOrder.totalPrice}
              </div>
            </div>

            <div className="mt-1 flex items-end justify-between">
              <div className="max-w-[120px] truncate text-xs text-gray-500">
                {myOrder.note || "無備註"}
              </div>

              {/* 操作按鈕組 */}
              {canOrder && (
                <div className="flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => onEditOrder(myOrder)}
                    className="cursor-pointer text-gray-400 transition-colors hover:text-orange-600"
                    title="修改"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => onDeleteOrder(myOrder)}
                    className="cursor-pointer text-gray-400 transition-colors hover:text-red-500"
                    title="刪除"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
