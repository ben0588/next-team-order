"use client";

import { Store, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface StickyHeaderProps {
  storeName?: string;
  isOpen: boolean;
  announcement?: string;
  deadline?: string;
  maintenanceMode?: boolean;
}

/**
 * 頂部黏著標題列
 * 顯示店家名稱、團購狀態呼吸燈與公告
 */
export function StickyHeader({
  storeName = "TeamOrder",
  isOpen,
  announcement,
  deadline,
  maintenanceMode = false,
}: StickyHeaderProps) {
  // 取得狀態文字
  const getStatusText = () => {
    if (maintenanceMode) return "維護中";
    if (isOpen) return "系統正常運行";
    return "系統異常，請聯繫網站擁有者";
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 py-3">
        <div className="flex items-center justify-between">
          {/* 左側：Logo 與店家名稱 */}
          <div className="flex items-center gap-2">
            <Store size={20} className="text-primary" />
            <h1 className="text-lg font-bold text-gray-900">{storeName}</h1>
          </div>

          {/* 右側：團購狀態 */}
          <div className="flex items-center gap-2">
            {deadline && (
              <>
                <Clock size={16} className="text-gray-500" />
                <span className="text-xs text-gray-400">截止: {deadline}</span>
              </>
            )}
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  isOpen ? "animate-pulse-slow bg-success" : "bg-gray-400",
                )}
              />
              <span
                className={cn(
                  "text-sm font-medium",
                  isOpen ? "text-success" : "text-gray-500",
                )}
              >
                {getStatusText()}
              </span>
            </div>
          </div>
        </div>

        {/* 公告區 */}
        {announcement && (
          <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2">
            <p className="text-sm text-amber-800">📢 {announcement}</p>
          </div>
        )}
      </div>
    </header>
  );
}
