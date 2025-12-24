"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { X, Minus, Plus, Loader2 } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { MenuItem } from "@/lib/google-sheet";

interface OrderModalProps {
  isOpen: boolean;
  item: MenuItem | null;
  prefillQuantity?: number;
  onClose: () => void;
  onSuccess: () => void;
  isStoreOpen: boolean;
}

interface OrderFormData {
  user_name: string;
  quantity: number;
  note: string;
}

const LOCALSTORAGE_NAME_KEY = "teamorder_username";

/**
 * 點餐彈窗
 * 使用 react-hook-form 進行表單管理
 * 自動記憶使用者姓名至 LocalStorage
 */
export function OrderModal({
  isOpen,
  item,
  prefillQuantity = 1,
  onClose,
  onSuccess,
  isStoreOpen,
}: OrderModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<OrderFormData>({
    defaultValues: {
      user_name: "",
      quantity: prefillQuantity,
      note: "",
    },
  });

  const quantity = watch("quantity");

  // 從 LocalStorage 載入姓名
  useEffect(() => {
    const savedName = localStorage.getItem(LOCALSTORAGE_NAME_KEY);
    if (savedName) {
      setValue("user_name", savedName);
    }
  }, [setValue]);

  // 控制 dialog 開關
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      dialog.showModal();
      setValue("quantity", prefillQuantity);
      setError(null);
    } else {
      dialog.close();
    }
  }, [isOpen, prefillQuantity, setValue]);

  // 更新數量
  const updateQuantity = (delta: number) => {
    const newQty = Math.max(1, Math.min(99, quantity + delta));
    setValue("quantity", newQty);
  };

  // 送出表單
  const onSubmit = async (formData: OrderFormData) => {
    if (!item) return;

    setIsSubmitting(true);
    setError(null);

    try {
      // 儲存姓名到 LocalStorage
      localStorage.setItem(LOCALSTORAGE_NAME_KEY, formData.user_name);

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_name: formData.user_name,
          item_id: item.id,
          quantity: formData.quantity,
          note: formData.note,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "送出訂單失敗");
      }

      reset();
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生未知錯誤");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 處理 dialog backdrop 點擊
  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  if (!item) return null;

  const totalPrice = item.price * quantity;

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 m-0 h-full max-h-full w-full max-w-full bg-transparent p-0 backdrop:bg-black/50"
    >
      <div className="flex min-h-full items-end justify-center sm:items-center sm:p-4">
        <div className="animate-slide-up w-full max-w-md rounded-t-2xl bg-white sm:rounded-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-100 p-4">
            <h2 className="text-lg font-semibold text-gray-900">確認點餐</h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="p-4">
              {/* 餐點資訊 */}
              <div className="flex gap-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="text-2xl">🍽️</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col">
                  <h3 className="font-medium text-gray-900">{item.name}</h3>
                  <p className="text-primary text-lg font-bold">
                    ${item.price}
                  </p>
                </div>
              </div>

              {/* 數量選擇 */}
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-gray-600">數量</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => updateQuantity(-1)}
                    disabled={quantity <= 1}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full border",
                      quantity <= 1
                        ? "border-gray-200 text-gray-300"
                        : "border-gray-300 text-gray-600 hover:bg-gray-100",
                    )}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-8 text-center text-lg font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(1)}
                    disabled={quantity >= 99}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* 姓名輸入 */}
              <div className="mt-4">
                <label className="mb-1 block text-sm text-gray-600">
                  姓名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="請輸入姓名 (2-10字)"
                  {...register("user_name", {
                    required: "請輸入姓名",
                    minLength: { value: 2, message: "姓名至少 2 個字" },
                    maxLength: { value: 10, message: "姓名最多 10 個字" },
                  })}
                  className={cn(
                    "w-full rounded-lg border px-3 py-2 text-sm transition-colors outline-none",
                    errors.user_name
                      ? "border-red-300 focus:border-red-500"
                      : "focus:border-primary border-gray-300",
                  )}
                />
                {errors.user_name && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.user_name.message}
                  </p>
                )}
              </div>

              {/* 備註 */}
              <div className="mt-4">
                <label className="mb-1 block text-sm text-gray-600">備註</label>
                <input
                  type="text"
                  placeholder="例如：不要洋蔥、去冰"
                  {...register("note")}
                  className="focus:border-primary w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none"
                />
              </div>

              {/* 錯誤訊息 */}
              {error && (
                <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* 店家休息警告 */}
              {!isStoreOpen && (
                <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                  ⚠️ 店家目前休息中，暫時無法點餐
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 p-4">
              <button
                type="submit"
                disabled={isSubmitting || !isStoreOpen}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-xl py-3 text-base font-semibold transition-colors",
                  isSubmitting || !isStoreOpen
                    ? "bg-gray-200 text-gray-500"
                    : "bg-primary text-white hover:bg-orange-600",
                )}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    處理中...
                  </>
                ) : (
                  <>確認點餐 - ${totalPrice}</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </dialog>
  );
}
