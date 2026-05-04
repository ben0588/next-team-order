"use client";

import React from "react";
import {
  Flame,
  Beef,
  Fish,
  Egg,
  Milk,
  Leaf,
  Nut,
  PiggyBank,
} from "lucide-react";

/**
 * 辣度圖示（使用 Lucide Flame）
 */
export function SpicyIcons({ level }: { level: number }) {
  if (level === 0) return null;
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: level }).map((_, i) => (
        <Flame key={i} size={12} className="text-orange-500" />
      ))}
    </span>
  );
}

/**
 * 過敏原圖示元件（使用 Lucide SVG）
 */
export function AllergenIcon({
  allergen,
  showLabel = false,
  variant = "default",
}: {
  allergen: string;
  showLabel?: boolean;
  variant?: "default" | "warning";
}) {
  const iconMap: Record<string, { icon: React.ReactNode; label: string }> = {
    花生: { icon: <Nut size={12} />, label: "含花生" },
    堅果: { icon: <Nut size={12} />, label: "含堅果" },
    牛肉: { icon: <Beef size={12} />, label: "含牛肉" },
    豬肉: { icon: <PiggyBank size={12} />, label: "含豬肉" },
    海鮮: { icon: <Fish size={12} />, label: "含海鮮" },
    蛋: { icon: <Egg size={12} />, label: "含蛋" },
    乳製品: { icon: <Milk size={12} />, label: "含乳製品" },
  };
  const item = iconMap[allergen];
  if (!item) return null;

  const styles =
    variant === "warning"
      ? "rounded bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800"
      : "rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500";

  return (
    <span className={`inline-flex items-center gap-1 ${styles}`}>
      {item.icon}
      {showLabel && <span>{item.label}</span>}
    </span>
  );
}

/**
 * 素食圖示元件
 */
export function VegetarianIcon({ showLabel = false }: { showLabel?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-green-50 px-1.5 py-0.5 text-xs text-green-600">
      <Leaf size={12} />
      {showLabel && <span>素食</span>}
    </span>
  );
}
