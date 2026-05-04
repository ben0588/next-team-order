/**
 * 共用工具函式
 * 包含日期格式化、UUID 生成、產品描述解析等
 */

// ==================== 日期格式化 ====================

/**
 * 格式化日期字串，加上（週幾）或（今日）
 * 支援格式：YYYY/MM/DD、MM/DD、YYYY-MM-DD、MM-DD
 */
export function formatDateWithDay(dateStr: string): string {
  if (!dateStr) return "";
  const normalized = dateStr.trim().replace(/-/g, "/");
  const parts = normalized.split("/").map(Number);

  let year: number, month: number, day: number;

  if (parts.length === 3) {
    [year, month, day] = parts;
  } else if (parts.length === 2) {
    // MM/DD 格式，自動補上當前年份
    year = new Date().getFullYear();
    [month, day] = parts;
  } else {
    return dateStr;
  }

  if (isNaN(year) || isNaN(month) || isNaN(day)) return dateStr;

  const date = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const dayNames = ["日", "一", "二", "三", "四", "五", "六"];
  const dayOfWeek = dayNames[date.getDay()];

  // 比較是否是今天
  if (date.getTime() === today.getTime()) {
    return `[今日] ${month}/${day}`;
  }

  return `[週${dayOfWeek}] ${month}/${day}`;
}

// ==================== UUID 生成 ====================

/**
 * 生成 UUID v4
 */
export function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ==================== 產品描述解析 ====================

/**
 * 描述解析結果介面
 */
export interface DescriptionIcons {
  spicyLevel: number; // 0-3: 無、微辣、小辣、大辣
  allergens: string[]; // 過敏原列表
  isVegetarian: boolean;
  rawDescription: string; // 原始描述文字
}

/**
 * 解析產品描述中的辣度和過敏原
 */
export function parseDescription(description: string): DescriptionIcons {
  const result: DescriptionIcons = {
    spicyLevel: 0,
    allergens: [],
    isVegetarian: false,
    rawDescription: description,
  };

  const desc = description.toLowerCase();

  // 解析辣度
  if (desc.includes("大辣") || desc.includes("超辣")) {
    result.spicyLevel = 3;
  } else if (desc.includes("小辣") || desc.includes("中辣")) {
    result.spicyLevel = 2;
  } else if (desc.includes("微辣")) {
    result.spicyLevel = 1;
  }

  // 解析過敏原
  if (desc.includes("花生")) result.allergens.push("花生");
  if (desc.includes("堅果")) result.allergens.push("堅果");
  if (desc.includes("牛肉") || desc.includes("含牛"))
    result.allergens.push("牛肉");
  if (desc.includes("豬肉") || desc.includes("含豬"))
    result.allergens.push("豬肉");
  if (desc.includes("海鮮") || desc.includes("蝦") || desc.includes("蟹"))
    result.allergens.push("海鮮");
  if (desc.includes("蛋") || desc.includes("雞蛋")) result.allergens.push("蛋");
  if (desc.includes("奶") || desc.includes("乳製品"))
    result.allergens.push("乳製品");

  // 素食
  if (
    desc.includes("素食") ||
    desc.includes("全素") ||
    desc.includes("蛋奶素")
  ) {
    result.isVegetarian = true;
  }

  return result;
}
