"use client";

import React from "react";
import Image from "next/image";
import { X, User, Clock } from "lucide-react";
import type { MenuItem, Order } from "@/lib/google-sheet";
import { parseDescription } from "@/lib/helpers";
import { AllergenIcon } from "@/components/icons/FoodIcons";

interface OrderModalProps {
  isOpen: boolean;
  selectedItem: MenuItem | null;
  editingOrder: Order | null;
  userName: string;
  setUserName: (value: string) => void;
  formNote: string;
  setFormNote: React.Dispatch<React.SetStateAction<string>>;
  formQuantity: number;
  setFormQuantity: React.Dispatch<React.SetStateAction<number>>;
  isAlacarte: boolean;
  setIsAlacarte: (value: boolean) => void;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

/**
 * 點餐彈窗
 * 支援新增/編輯模式、套餐/單點切換、過敏原警示
 */
export function OrderModal({
  isOpen,
  selectedItem,
  editingOrder,
  userName,
  setUserName,
  formNote,
  setFormNote,
  formQuantity,
  setFormQuantity,
  isAlacarte,
  setIsAlacarte,
  isSubmitting,
  onClose,
  onSubmit,
}: OrderModalProps) {
  if (!isOpen || !selectedItem) return null;

  const unitPrice = isAlacarte
    ? selectedItem.alacartePrice
    : selectedItem.price;
  const total = unitPrice * formQuantity;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 背景遮罩 */}
      <div
        className="absolute inset-0 cursor-pointer bg-gray-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* 彈窗本體 */}
      <div className="animate-in zoom-in-95 fade-in relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 cursor-pointer rounded-full bg-white/50 p-2 text-gray-600 backdrop-blur-sm transition-colors hover:bg-gray-100"
        >
          <X size={20} />
        </button>

        {/* Header Image */}
        <div className="relative h-56 overflow-hidden bg-gray-100">
          {selectedItem.imageUrl &&
            selectedItem.imageUrl.startsWith("http") && (
              <Image
                src={selectedItem.imageUrl}
                alt={selectedItem.name}
                fill
                className="object-cover opacity-90"
              />
            )}
          <div className="absolute inset-0 bg-linear-to-t from-white via-transparent to-transparent opacity-80" />
        </div>

        {/* Content */}
        <form
          onSubmit={onSubmit}
          className="relative z-10 -mt-10 rounded-t-3xl border-t border-gray-100 bg-white p-6"
        >
          <div className="mb-2 flex items-start justify-between">
            {editingOrder && (
              <span className="mb-2 inline-block rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-600">
                修改訂單
              </span>
            )}
            <h2 className="mb-1 text-2xl font-bold text-gray-900">
              {selectedItem.name}
            </h2>
            <div className="flex flex-col items-end">
              <p className="text-xl font-bold text-emerald-600">${unitPrice}</p>
            </div>
          </div>

          {/* 產品描述與過敏原警示 */}
          {selectedItem.description && (
            <div className="mb-5 space-y-3">
              {(() => {
                const desc = parseDescription(selectedItem.description);
                const hasAllergens = desc.allergens.length > 0;
                return (
                  <>
                    {/* 一般描述 */}
                    <p className="text-sm text-gray-500">
                      {selectedItem.description}
                    </p>
                    {/* 過敏原警示 */}
                    {hasAllergens && (
                      <div className="flex w-full items-center gap-1 rounded-lg py-1">
                        <span className="flex shrink-0 items-center text-sm font-bold text-amber-600">
                          ⚠️ 過敏原提示：
                        </span>
                        <div className="flex items-center gap-2">
                          {desc.allergens.map((a) => (
                            <AllergenIcon key={a} allergen={a} showLabel />
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}

          <div className="space-y-5">
            {/* 套餐 / 單點 切換 */}
            {selectedItem.alacartePrice > 0 && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  點餐方式
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAlacarte(false)}
                    className={`flex-1 cursor-pointer rounded-lg border-2 px-4 py-2.5 text-sm font-bold transition-all ${
                      !isAlacarte
                        ? "border-orange-500 bg-orange-50 text-orange-700"
                        : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    <div>套餐</div>
                    <div className="mt-0.5 text-xs font-medium opacity-75">
                      ${selectedItem.price}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAlacarte(true)}
                    className={`flex-1 cursor-pointer rounded-lg border-2 px-4 py-2.5 text-sm font-bold transition-all ${
                      isAlacarte
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    <div>單點</div>
                    <div className="mt-0.5 text-xs font-medium opacity-75">
                      ${selectedItem.alacartePrice}
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* 姓名輸入 (Identity) */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                您的名字 <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User
                  className="absolute top-2.5 left-3 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="例如: Alex"
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pr-4 pl-10 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* 數量選擇 */}
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-700">
                數量
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFormQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-transform hover:bg-gray-100 active:scale-95"
                >
                  -
                </button>
                <span className="w-8 text-center text-lg font-semibold">
                  {formQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => setFormQuantity((q) => Math.min(99, q + 1))}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-transform hover:bg-gray-100 active:scale-95"
                >
                  +
                </button>
              </div>
            </div>

            {/* 備註輸入 (Customization) */}
            <div className="space-y-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                客製化備註
              </label>
              <input
                type="text"
                value={formNote}
                onChange={(e) => setFormNote(e.target.value)}
                placeholder="例如：不要蔥、微辣"
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-orange-500"
              />
              {/* 常用標籤 (Quick Tags) */}
              <div className="flex flex-wrap gap-2">
                {["不要蔥", "小辣", "飯一半"].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setFormNote((prev) => (prev ? `${prev}, ${tag}` : tag))
                    }
                    className="cursor-pointer rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-200"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Submit Button (CTA) */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`mt-8 flex w-full transform items-center justify-center gap-2 rounded-xl py-3 text-lg font-bold shadow-lg transition-all active:scale-95 ${
              isSubmitting
                ? "cursor-not-allowed bg-gray-300 text-gray-500 shadow-none"
                : editingOrder
                  ? "cursor-pointer bg-blue-500 text-white shadow-blue-200 hover:bg-blue-600 hover:shadow-blue-300"
                  : "cursor-pointer bg-orange-500 text-white shadow-orange-200 hover:bg-orange-600 hover:shadow-orange-300"
            }`}
          >
            {isSubmitting ? (
              <>
                <Clock size={20} className="animate-spin" /> 處理中...
              </>
            ) : editingOrder ? (
              <>確認修改 - ${total}</>
            ) : (
              <>
                送出訂單{isAlacarte ? " (單點)" : ""} - ${total}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
