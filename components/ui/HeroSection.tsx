"use client";

import { Clock, MessageSquareWarning, OctagonMinus } from "lucide-react";
import type { Settings } from "@/lib/google-sheet";
import { formatDateWithDay } from "@/lib/helpers";

interface HeroSectionProps {
  settings: Settings;
  canOrder: boolean;
  isExpired: boolean;
  isTodayOrderDay: boolean;
  remainingTime: string;
}

/**
 * 團購資訊 Hero Section
 * 顯示店家名稱、團購狀態標籤、截止時間
 */
export function HeroSection({
  settings,
  canOrder,
  isExpired,
  isTodayOrderDay,
  remainingTime,
}: HeroSectionProps) {
  return (
    <div className="mx-auto my-6 max-w-5xl px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        {/* 背景裝飾 */}
        <div className="absolute top-0 right-0 h-64 w-64 translate-x-1/3 -translate-y-1/2 rounded-full bg-orange-50 opacity-50 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          {/* 左側：店名與狀態 */}
          <div className="space-y-3">
            <div>
              <span className="mb-2 inline-block rounded bg-orange-100 px-2 py-1 text-xs font-bold text-orange-700">
                {canOrder ? "正在團購" : isExpired ? "已截止" : "未開放"}
              </span>
              <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-gray-900">
                {settings.storeName}
              </h1>
            </div>
          </div>

          {/* 右側：截止時間 */}
          {settings?.deadline && (
            <div className="flex min-w-[200px] flex-col items-start rounded-xl border border-red-100 bg-red-50/50 p-4 md:items-end">
              <div className="mb-1 flex items-center gap-2">
                <Clock size={18} className="text-red-500" />
                <span className="text-sm font-bold text-red-800">截止時間</span>
              </div>
              {isTodayOrderDay ? (
                <>
                  <div className="font-mono text-xl font-bold text-gray-900">
                    {formatDateWithDay(settings?.dateCreate)}{" "}
                    {settings?.deadline}
                  </div>
                  {canOrder && remainingTime && (
                    <p className="mt-1 flex items-center gap-2 text-xs font-medium text-red-600">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
                      </span>
                      {remainingTime}
                    </p>
                  )}
                  {isExpired && (
                    <p className="mt-1 flex items-center gap-2 text-xs font-bold text-red-600">
                      — 點餐已截止 —
                    </p>
                  )}
                </>
              ) : settings?.dateCreate ? (
                <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                  <OctagonMinus size={18} /> 開單日期為{" "}
                  {formatDateWithDay(settings.dateCreate)}
                  ，今天並非開單日。
                </div>
              ) : (
                <div className="font-mono text-2xl font-bold text-gray-900">
                  {settings?.deadline}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
