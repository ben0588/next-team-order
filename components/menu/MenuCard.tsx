"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MenuItem } from "@/lib/google-sheet";

interface MenuCardProps {
  item: MenuItem;
  onClick: (item: MenuItem) => void;
}

/**
 * 菜單卡片
 * 顯示餐點圖片、名稱、價格與標籤
 * 具備 hover 放大效果
 */
export function MenuCard({ item, onClick }: MenuCardProps) {
  return (
    <button
      type="button"
      onClick={() => onClick(item)}
      className={cn(
        "group relative flex w-full flex-col overflow-hidden rounded-xl bg-white shadow-sm",
        "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
        "focus:ring-primary focus:ring-2 focus:ring-offset-2 focus:outline-none",
      )}
    >
      {/* 圖片區域 */}
      <div className="relative aspect-4/3 w-full overflow-hidden bg-gray-100">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-4xl">🍽️</span>
          </div>
        )}

        {/* 標籤 */}
        {item.note && (
          <span className="bg-primary absolute top-2 left-2 rounded-full px-2 py-0.5 text-xs font-medium text-white">
            {item.note}
          </span>
        )}

        {/* Hover 加入按鈕 */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg">
            <Plus size={24} className="text-primary" />
          </div>
        </div>
      </div>

      {/* 資訊區域 */}
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-1 text-left text-sm font-medium text-gray-900">
          {item.name}
        </h3>
        <p className="text-primary mt-1 text-left text-lg font-bold">
          ${item.price}
        </p>
      </div>
    </button>
  );
}
