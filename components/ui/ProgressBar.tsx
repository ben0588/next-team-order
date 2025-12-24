"use client";

import { cn } from "@/lib/utils";

interface ProgressBarProps {
  currentAmount: number;
  targetAmount: number;
  progressPercentage: number;
  remainingAmount: number;
}

/**
 * 湊單進度條
 * 根據進度顯示不同顏色：
 * - 0-49%: 橘色 (primary)
 * - 50-99%: 橘色漸變
 * - 100%: 綠色 (success)
 */
export function ProgressBar({
  currentAmount,
  targetAmount,
  progressPercentage,
  remainingAmount,
}: ProgressBarProps) {
  const isComplete = progressPercentage >= 100;

  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      {/* 標題與金額 */}
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-600">湊單進度</span>
        <span className="text-sm text-gray-500">目標 ${targetAmount}</span>
      </div>

      {/* 進度條 */}
      <div className="relative h-3 overflow-hidden rounded-full bg-gray-100">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            isComplete ? "bg-success" : "bg-primary",
          )}
          style={{ width: `${Math.min(progressPercentage, 100)}%` }}
        />
      </div>

      {/* 進度資訊 */}
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-baseline gap-1">
          <span
            className={cn(
              "text-2xl font-bold",
              isComplete ? "text-success" : "text-primary",
            )}
          >
            ${currentAmount}
          </span>
          <span className="text-sm text-gray-400">({progressPercentage}%)</span>
        </div>

        {isComplete ? (
          <span className="bg-success/10 text-success rounded-full px-3 py-1 text-sm font-medium">
            🎉 已達標
          </span>
        ) : (
          <span className="text-sm text-gray-500">
            還差{" "}
            <span className="text-primary font-medium">${remainingAmount}</span>
          </span>
        )}
      </div>
    </div>
  );
}
