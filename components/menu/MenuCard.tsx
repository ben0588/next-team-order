"use client";

import Image from "next/image";
import { Plus, Ban, Utensils } from "lucide-react";
import { parseDescription } from "@/lib/helpers";
import {
  SpicyIcons,
  AllergenIcon,
  VegetarianIcon,
} from "@/components/icons/FoodIcons";
import type { MenuItem } from "@/lib/google-sheet";

interface MenuCardProps {
  item: MenuItem;
  disabled: boolean;
  onOpenModal: (item: MenuItem) => void;
}

/**
 * 菜單卡片
 * 顯示餐點圖片、名稱、價格、標籤、辣度、過敏原
 * 支援已售完、不可下單等狀態
 */
export function MenuCard({ item, disabled, onOpenModal }: MenuCardProps) {
  const isSoldOut = !item.isAvailable;
  const isDisabled = disabled || isSoldOut;
  const desc = parseDescription(item.description);
  const hasAttributes =
    desc.spicyLevel > 0 || desc.isVegetarian || desc.allergens.length > 0;

  return (
    <div
      onClick={() => !isDisabled && onOpenModal(item)}
      className={`group relative overflow-hidden rounded-xl border bg-white shadow-sm transition-all ${
        isDisabled
          ? "cursor-not-allowed border-gray-200 opacity-75 grayscale"
          : "cursor-pointer border-gray-100 hover:-translate-y-1 hover:shadow-md"
      }`}
    >
      {/* 已售完標籤 */}
      {isSoldOut && (
        <span className="absolute top-0 left-0 z-10 flex items-center gap-1 rounded-br-lg bg-gray-600 px-3 py-1.5 text-xs font-bold text-white">
          <Ban size={12} /> 已售完
        </span>
      )}

      {/* 圖片區域 */}
      <div className="relative aspect-4/3 w-full overflow-hidden bg-gray-100">
        {item.imageUrl && item.imageUrl.startsWith("http") ? (
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-300">
            <Utensils size={32} />
          </div>
        )}
        {/* 標籤 */}
        {item.note && !isSoldOut && (
          <span className="bg-primary absolute top-2 left-2 rounded-md px-3 py-1 text-xs font-medium tracking-wide text-black shadow-md backdrop-blur-sm">
            {item.note}
          </span>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-black/40 to-transparent"></div>
        {/* 點餐按鈕 / 補貨中 */}
        <div className="absolute right-2 bottom-2 transition-all duration-300">
          {isSoldOut ? (
            <span className="flex items-center gap-1 rounded-full bg-gray-200 px-3 py-1.5 text-xs font-bold text-gray-400">
              補貨中
            </span>
          ) : (
            <span className="flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-gray-800 shadow-md backdrop-blur-sm">
              <Plus size={14} className="text-orange-500" /> 點餐
            </span>
          )}
        </div>
      </div>

      {/* 內容區域 */}
      <div className="p-3">
        {/* 標題與價格 */}
        <div className="flex items-start justify-between">
          <h3
            className={`line-clamp-1 font-bold ${
              isSoldOut ? "text-gray-400" : "text-gray-900"
            }`}
          >
            {item.name}
          </h3>
          <div className="flex flex-col items-end">
            <span
              className={`font-bold ${
                isSoldOut ? "text-gray-400" : "text-emerald-600"
              }`}
            >
              ${item.price}
            </span>
            {item.alacartePrice > 0 && !isSoldOut && (
              <span className="text-xs text-blue-500">
                單點 ${item.alacartePrice}
              </span>
            )}
          </div>
        </div>

        {/* 屬性列：辣度、素食、過敏原 */}
        {hasAttributes && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {desc.spicyLevel > 0 && (
              <span
                className="inline-flex items-center gap-1 rounded bg-orange-50 px-1.5 py-0.5 text-xs text-orange-600"
                title={`辣度：${["", "微辣", "小辣", "大辣"][desc.spicyLevel]}`}
              >
                <SpicyIcons level={desc.spicyLevel} />
                {["", "微辣", "小辣", "大辣"][desc.spicyLevel]}
              </span>
            )}
            {desc.isVegetarian && <VegetarianIcon />}
            {desc.allergens.slice(0, 3).map((a) => (
              <AllergenIcon key={a} allergen={a} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
