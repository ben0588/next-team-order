"use client";

import { ShoppingBag, CheckCircle2 } from "lucide-react";

interface ProgressCardProps {
  currentTotal: number;
  threshold: number;
  progressPercent: number;
  remainingAmount: number;
  isGoalReached: boolean;
  shouldAnimateCelebrate: boolean;
}

/**
 * 湊單進度卡片
 * 顯示金額進度條、達標狀態、慶祝動畫
 */
export function ProgressCard({
  currentTotal,
  threshold,
  progressPercent,
  remainingAmount,
  isGoalReached,
  shouldAnimateCelebrate,
}: ProgressCardProps) {
  return (
    <div
      className={`z-10 rounded-2xl border bg-white p-5 shadow-sm transition-all duration-300 ${
        shouldAnimateCelebrate
          ? "animate-celebrate border-emerald-200"
          : isGoalReached
            ? "border-emerald-200"
            : "border-gray-100"
      }`}
    >
      <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
        <ShoppingBag
          size={20}
          className={isGoalReached ? "text-emerald-500" : "text-orange-500"}
        />
        湊單進度
      </h3>

      {/* 金額顯示 */}
      <div className="mb-2 flex items-end justify-between">
        <span className="text-3xl font-bold text-gray-900">
          ${currentTotal}
        </span>
        <span className="mb-1 text-sm text-gray-500">目標 ${threshold}</span>
      </div>

      {/* 進度條 */}
      <div className="mb-3 h-3 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] ${
            shouldAnimateCelebrate
              ? "animate-bounce-once bg-emerald-500"
              : isGoalReached
                ? "bg-emerald-500"
                : "bg-orange-500"
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 提示文字 */}
      {remainingAmount > 0 ? (
        <p className="text-sm text-gray-600">
          還差{" "}
          <span className="font-bold text-orange-600">${remainingAmount}</span>{" "}
          免運，快找人+1！
        </p>
      ) : (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-600">
          <CheckCircle2 size={16} />
          <span>太棒了！已達成單門檻 🎉</span>
        </div>
      )}
    </div>
  );
}
