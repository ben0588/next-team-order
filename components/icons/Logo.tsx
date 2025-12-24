import React from "react";
import { Utensils } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: number;
  className?: string;
  variant?: "default" | "icon-only" | "text-only";
  showText?: boolean;
}

/**
 * TeamOrder Logo 元件
 * 可選擇顯示圖示、文字或兩者
 */
export function Logo({
  size = 20,
  className,
  variant = "default",
  showText = true,
}: LogoProps) {
  // Icon only variant
  if (variant === "icon-only" || !showText) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-lg bg-orange-500 p-1.5 text-white",
          className,
        )}
      >
        <Utensils size={size} />
      </div>
    );
  }

  // Text only variant
  if (variant === "text-only") {
    return (
      <span
        className={cn(
          "text-lg font-bold tracking-tight text-gray-900",
          className,
        )}
      >
        TeamOrder
      </span>
    );
  }

  // Default variant with both icon and text
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="rounded-lg bg-orange-500 p-1.5 text-white">
        <Utensils size={size} />
      </div>
      <span className="text-lg font-bold tracking-tight text-gray-900">
        TeamOrder
      </span>
    </div>
  );
}

/**
 * 簡化版 Logo Icon（僅圖示）
 * 用於需要純圖示的場景（如 Header、Favicon 等）
 */
export function LogoIcon({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-lg bg-orange-500 p-1.5 text-white",
        className,
      )}
    >
      <Utensils size={size} />
    </div>
  );
}

/**
 * Logo 文字（僅文字）
 * 用於需要純文字的場景
 */
export function LogoText({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "text-lg font-bold tracking-tight text-gray-900",
        className,
      )}
    >
      TeamOrder
    </span>
  );
}
