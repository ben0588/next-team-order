"use client";

import { DotLottieReact } from "@lottiefiles/dotlottie-react";

interface MaintenanceOverlayProps {
  maintenanceEndTime: string;
}

/**
 * 維護中全屏覆蓋層
 * 顯示動畫 + 預計恢復時間
 */
export function MaintenanceOverlay({
  maintenanceEndTime,
}: MaintenanceOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-orange-50/95 backdrop-blur-sm">
      <div className="mb-6 h-64 w-64">
        <DotLottieReact src="/chef.lottie" loop autoplay />
      </div>

      <h2 className="mb-2 text-3xl font-bold text-gray-800">系統升級中 🚧</h2>
      <p className="mb-8 text-lg text-gray-600">
        廚師正在整理廚房，請稍候片刻...
      </p>

      <div className="flex items-center gap-2 rounded-full border border-orange-100 bg-white px-6 py-3 shadow-md">
        <span className="h-3 w-3 animate-pulse rounded-full bg-red-500"></span>
        <span className="font-medium text-gray-700">
          預計開放時間：{maintenanceEndTime || "待定"}
        </span>
      </div>
    </div>
  );
}
