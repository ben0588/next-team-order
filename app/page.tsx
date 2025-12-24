"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import {
  ShoppingBag,
  Megaphone,
  Plus,
  User,
  Utensils,
  X,
  CheckCircle2,
  Clock,
  ThumbsUp,
  Loader2,
  Copy,
  Trash2,
  Lock,
  Pencil,
  Flame,
  Beef,
  Fish,
  Egg,
  Milk,
  Leaf,
  Ban,
  Nut,
  PiggyBank,
} from "lucide-react";
import { useStoreData } from "@/hooks/useStoreData";
import type { MenuItem, Order } from "@/lib/google-sheet";
import Swal from "sweetalert2";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Confetti from "react-confetti";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

// --- 生成 UUID ---
function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// --- 解析產品描述中的辣度和過敏原 ---
interface DescriptionIcons {
  spicyLevel: number; // 0-3: 無、微辣、小辣、大辣
  allergens: string[]; // 過敏原列表
  isVegetarian: boolean;
  rawDescription: string; // 原始描述文字
}

function parseDescription(description: string): DescriptionIcons {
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

// 取得辣度 icon（使用 Lucide Flame）
function SpicyIcons({ level }: { level: number }) {
  if (level === 0) return null;
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: level }).map((_, i) => (
        <Flame key={i} size={12} className="text-orange-500" />
      ))}
    </span>
  );
}

// 過敏原 icon 元件（使用 Lucide SVG）
function AllergenIcon({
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

// 素食 icon 元件
function VegetarianIcon({ showLabel = false }: { showLabel?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-green-50 px-1.5 py-0.5 text-xs text-green-600">
      <Leaf size={12} />
      {showLabel && <span>素食</span>}
    </span>
  );
}

// --- 主元件 (Main Component) ---
export default function TeamOrderPage() {
  // --- Data Fetching (SWR) ---
  const { data, isLoading, isError, mutate } = useStoreData();

  // --- State Management ---
  const [userName, setUserName] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  // Access Code 驗證
  const [isVerified, setIsVerified] = useState(false);
  const [accessCodeInput, setAccessCodeInput] = useState("");
  const [accessCodeError, setAccessCodeError] = useState("");

  // 編輯訂單模式
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  // 表單狀態
  const [formNote, setFormNote] = useState("");
  const [formQuantity, setFormQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 慶祝動畫狀態
  const [hasCelebrated, setHasCelebrated] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [shouldAnimateCelebrate, setShouldAnimateCelebrate] = useState(false);
  const prevIsGoalReachedRef = useRef(false);

  // --- Effects (LocalStorage) ---
  useEffect(() => {
    // 載入使用者名稱
    const savedName = localStorage.getItem("teamorder_username");
    if (savedName) setUserName(savedName);

    // 載入或生成 Device ID
    let storedDeviceId = localStorage.getItem("teamorder_device_id");
    if (!storedDeviceId) {
      storedDeviceId = generateUUID();
      localStorage.setItem("teamorder_device_id", storedDeviceId);
    }
    setDeviceId(storedDeviceId);

    // 檢查 Access Code 驗證狀態
    const verified = localStorage.getItem("teamorder_verified");
    if (verified === "true") {
      setIsVerified(true);
    }
  }, []);

  // --- 倒數計時邏輯 ---
  const [remainingTime, setRemainingTime] = useState<string>("");

  useEffect(() => {
    if (!data?.settings?.deadline) return;

    const calculateRemaining = () => {
      const deadline = data.settings.deadline; // e.g., "12:00"
      if (!deadline) {
        setRemainingTime("");
        return;
      }

      const [hours, minutes] = deadline.split(":").map(Number);

      if (isNaN(hours) || isNaN(minutes)) {
        setRemainingTime("");
        return;
      }

      const now = new Date();
      const target = new Date();
      target.setHours(hours, minutes, 0, 0);

      // 如果目標時間已過，可能是明天的時間（可選邏輯）
      // 這裡假設截止時間是今天
      const diffMs = target.getTime() - now.getTime();

      if (diffMs <= 0) {
        setRemainingTime("已截止");
        return;
      }

      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMinutes / 60);
      const mins = diffMinutes % 60;

      if (diffHours >= 1) {
        setRemainingTime(`剩餘 ${diffHours} 小時 ${mins} 分`);
      } else {
        setRemainingTime(`剩餘 ${diffMinutes} 分鐘`);
      }
    };

    // 初始計算
    calculateRemaining();

    // 每分鐘更新一次
    const intervalId = setInterval(calculateRemaining, 60 * 1000);

    return () => clearInterval(intervalId);
  }, [data?.settings.deadline]);

  // --- Computed Values ---
  const currentTotal = data?.summary.totalAmount ?? 0;
  const threshold = data?.settings.deliveryThreshold ?? 1000;
  const progressPercent = Math.min((currentTotal / threshold) * 100, 100);
  const remainingAmount = Math.max(threshold - currentTotal, 0);
  const isOpenStatus = data?.settings.isOpen ?? false;
  const isGoalReached = remainingAmount === 0;

  // --- 獲取視窗大小 (for Confetti) ---
  useEffect(() => {
    const updateWindowSize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    updateWindowSize();
    window.addEventListener("resize", updateWindowSize);
    return () => window.removeEventListener("resize", updateWindowSize);
  }, []);

  // --- 達標慶祝動畫 Effect ---
  useEffect(() => {
    // 從 localStorage 讀取是否已慶祝過
    const celebrated = localStorage.getItem("teamorder_celebrated");

    // 檢測是否從「未達標」變成「達標」
    const justReachedGoal = isGoalReached && !prevIsGoalReachedRef.current;

    if (justReachedGoal && currentTotal > 0) {
      // 達標時觸發進度條動畫
      setShouldAnimateCelebrate(true);
      // 1 秒後關閉動畫 class
      setTimeout(() => setShouldAnimateCelebrate(false), 1000);

      // 達標了，且還沒慶祝過
      if (!celebrated && !hasCelebrated) {
        setHasCelebrated(true);
        setShowConfetti(true);
        localStorage.setItem("teamorder_celebrated", "true");

        // 5 秒後關閉彩帶動畫
        setTimeout(() => {
          setShowConfetti(false);
        }, 5000);
      } else if (celebrated && !hasCelebrated) {
        // 已經慶祝過（從 localStorage 讀取），更新 state
        setHasCelebrated(true);
      }
    } else if (!isGoalReached && currentTotal > 0) {
      // 未達標，清除慶祝記錄（下次達標時可以再次慶祝）
      if (celebrated) {
        localStorage.removeItem("teamorder_celebrated");
        setHasCelebrated(false);
      }
    }

    // 更新 ref 以追蹤狀態變化
    prevIsGoalReachedRef.current = isGoalReached;
  }, [isGoalReached, hasCelebrated, currentTotal]);

  // 分類菜單
  const menu = data?.menu;
  const menuByCategory = useMemo(() => {
    if (!menu) return {};
    return menu.reduce(
      (acc, item) => {
        const category = item.category || "其他";
        if (!acc[category]) acc[category] = [];
        acc[category].push(item);
        return acc;
      },
      {} as Record<string, MenuItem[]>,
    );
  }, [menu]);

  // --- Handlers ---
  const handleOpenModal = (item: MenuItem) => {
    if (!isOpenStatus) return; // 已截止不能點
    setSelectedItem(item);
    setFormNote("");
    setFormQuantity(1);
    setIsModalOpen(true);
  };

  const handlePlusOne = (order: Order) => {
    if (!isOpenStatus) return;
    const item = data?.menu.find((m) => m.id === order.itemId);
    if (item) {
      setSelectedItem(item);
      setFormNote(order.note); // 複製備註
      setFormQuantity(order.quantity);
      setIsModalOpen(true);
    } else {
      alert("找不到對應的餐點，可能已下架");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) {
      toast.error("請輸入您的尊姓大名！");
      return;
    }
    if (!selectedItem) return;

    // 防止重複提交
    setIsSubmitting(true);

    // 儲存姓名到 LocalStorage
    localStorage.setItem("teamorder_username", userName);

    const isEditing = !!editingOrder;
    const itemName = selectedItem.name;

    try {
      // 如果是編輯模式
      if (editingOrder) {
        const response = await fetch(`/api/orders/${editingOrder.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            device_id: deviceId,
            user_name: userName,
            quantity: formQuantity,
            note: formNote,
          }),
        });

        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.error || "更新訂單失敗");
        }

        setEditingOrder(null);
      } else {
        // 新增訂單
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_name: userName,
            item_id: selectedItem.id,
            quantity: formQuantity,
            note: formNote,
            device_id: deviceId,
          }),
        });

        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.error || "送出訂單失敗");
        }

        // 檢查是否為合併訂單
        const result = await response.json();
        if (result.merged) {
          toast.success(`已合併訂單：${itemName} x${result.order.quantity}`);
        } else {
          toast.success(`已點餐：${itemName}`);
        }
      }

      // 成功後刷新資料
      mutate();
      setIsModalOpen(false);

      // 顯示 Toast 提示（只有編輯模式才在這裡顯示）
      if (isEditing) {
        toast.success("已更新訂單內容");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "發生未知錯誤");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 編輯訂單
  const handleEditOrder = (order: Order) => {
    if (!isOpenStatus) return;
    const item = data?.menu.find((m) => m.id === order.itemId);
    if (item) {
      setSelectedItem(item);
      setFormNote(order.note);
      setFormQuantity(order.quantity);
      setEditingOrder(order);
      setIsModalOpen(true);
    }
  };

  // 刪除訂單
  const handleDeleteOrder = async (order: Order) => {
    if (!isOpenStatus) return;

    // 使用 SweetAlert2 確認彈窗
    const result = await Swal.fire({
      title: "確定要刪除嗎？",
      text: `將刪除「${order.itemName}」這筆訂單`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "確定刪除",
      cancelButtonText: "取消",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetch(
        `/api/orders/${order.id}?device_id=${deviceId}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "刪除訂單失敗");
      }

      mutate();
      toast.success("已刪除該筆訂單");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "發生未知錯誤");
    }
  };

  // Access Code 驗證
  const handleVerifyAccessCode = () => {
    if (!data?.settings.accessCode) {
      // 如果沒有設定 access_code，直接通過
      setIsVerified(true);
      localStorage.setItem("teamorder_verified", "true");
      return;
    }

    if (accessCodeInput === data.settings.accessCode) {
      setIsVerified(true);
      localStorage.setItem("teamorder_verified", "true");
      setAccessCodeError("");
    } else {
      setAccessCodeError("密碼錯誤，請重新輸入");
    }
  };

  // --- Loading State ---
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="animate-spin text-orange-500" />
          <p className="text-sm text-gray-500">載入中...</p>
        </div>
      </div>
    );
  }

  // --- Error State ---
  if (isError || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-lg font-medium text-gray-900">無法載入店家資料</p>
          <p className="mt-1 text-sm text-gray-500">請稍後再試</p>
          <button
            onClick={() => mutate()}
            className="mt-4 cursor-pointer rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
          >
            重新載入
          </button>
        </div>
      </div>
    );
  }

  const { settings, orders } = data;

  // --- Access Code 驗證頁面 ---
  if (settings.accessCode && !isVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
              <Lock size={32} className="text-orange-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">專屬團購</h1>
            <p className="mt-2 text-sm text-gray-500">
              請輸入通行碼，一起參與點餐！
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <input
                type="password"
                value={accessCodeInput}
                onChange={(e) => setAccessCodeInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleVerifyAccessCode()}
                placeholder="請輸入通行碼"
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-center text-lg tracking-widest outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500"
                autoFocus
              />
              {accessCodeError && (
                <p className="mt-2 text-center text-sm text-red-500">
                  {accessCodeError}
                </p>
              )}
            </div>

            <button
              onClick={handleVerifyAccessCode}
              className="w-full cursor-pointer rounded-lg bg-orange-500 py-3 font-bold text-white transition-colors hover:bg-orange-600"
            >
              解鎖並點餐
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-gray-400">
            不知道通行碼？請轉身問一下團主喔！
          </p>
        </div>
      </div>
    );
  }

  // --- UI Render ---
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gray-50 pb-20 font-sans text-gray-800 md:pb-10">
      {/* ✨ 慶祝彩帶動畫 ✨ */}
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={350}
          gravity={0.15}
          colors={["#f97316", "#22c55e", "#3b82f6", "#eab308", "#ec4899"]}
          className="pointer-events-none fixed top-0 left-0 z-50"
        />
      )}

      {/* 1. 頂部導航 (Sticky Header) */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 shadow-sm backdrop-blur-md">
        {/* 回歸 max-w-5xl 保持聚焦感 */}
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-500 p-1.5 text-white">
              <Utensils size={18} />
            </div>
            <span className="text-lg font-bold tracking-tight text-gray-900">
              TeamOrder
            </span>
          </div>

          {/* 營業狀態顯示 */}
          <div
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${
              isOpenStatus
                ? "bg-emerald-100 text-emerald-700"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {isOpenStatus ? (
              <>
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />{" "}
                開放點餐中
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-gray-400" />{" "}
                {settings.maintenanceMode ? "維護中" : "已截止"}
              </>
            )}
          </div>
        </div>
      </header>

      {settings.maintenanceMode ? (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-orange-50/95 backdrop-blur-sm">
          <div className="mb-6 h-64 w-64">
            <DotLottieReact src="/chef.lottie" loop autoplay />
          </div>

          <h2 className="mb-2 text-3xl font-bold text-gray-800">
            系統升級中 🚧
          </h2>
          <p className="mb-8 text-lg text-gray-600">
            廚師正在整理廚房，請稍候片刻...
          </p>

          <div className="flex items-center gap-2 rounded-full border border-orange-100 bg-white px-6 py-3 shadow-md">
            <span className="h-3 w-3 animate-pulse rounded-full bg-red-500"></span>
            <span className="font-medium text-gray-700">
              預計開放時間：{settings?.maintenanceEndTime || "待定"}
            </span>
          </div>
        </div>
      ) : (
        <div>
          {/* 2. 團購資訊 Hero Section */}
          {/* 這裡也回歸 max-w-5xl，並加上 my-6 讓它獨立出來，更有層次 */}
          <div className="mx-auto my-6 max-w-5xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              {/* 背景裝飾 */}
              <div className="absolute top-0 right-0 h-64 w-64 translate-x-1/3 -translate-y-1/2 rounded-full bg-orange-50 opacity-50 blur-3xl" />

              <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                {/* 左側：店名與團主 */}
                <div className="space-y-3">
                  <div>
                    <span className="mb-2 inline-block rounded bg-orange-100 px-2 py-1 text-xs font-bold text-orange-700">
                      {isOpenStatus ? "正在團購" : "已截止"}
                    </span>
                    <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-gray-900">
                      {settings.storeName}
                    </h1>
                  </div>

                  {/* 團主資訊 */}
                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                    <div className="flex items-center gap-1.5 rounded-lg border border-gray-100 bg-gray-50 px-3 py-1.5">
                      <User size={16} className="text-blue-500" />
                      <span className="font-medium text-gray-900">
                        團主：{settings.hostName}
                      </span>
                    </div>
                    {settings.hostPhone && (
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(settings.hostPhone);
                          alert("已複製電話號碼！");
                        }}
                        className="flex cursor-pointer items-center gap-1.5 text-gray-500 transition-colors hover:text-blue-600"
                        title="點擊複製"
                      >
                        <Copy size={14} />
                        <span>{settings.hostPhone}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 右側：截止時間 */}
                {settings?.deadline && (
                  <div className="flex min-w-[200px] flex-col items-start rounded-xl border border-red-100 bg-red-50/50 p-4 md:items-end">
                    <div className="mb-1 flex items-center gap-2">
                      <Clock size={18} className="text-red-500" />
                      <span className="text-sm font-bold text-red-800">
                        截止時間
                      </span>
                    </div>
                    <div className="font-mono text-2xl font-bold text-gray-900">
                      {settings?.deadline}
                    </div>
                    {isOpenStatus && remainingTime && (
                      <p className="mt-1 flex items-center gap-2 text-xs font-medium text-red-600">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
                        </span>
                        {remainingTime}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          {/* 回歸 max-w-5xl 與 2:1 的欄位比例 (grid-cols-3) */}
          <main className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 pb-10 sm:px-6 lg:grid-cols-3">
            {/* 左側：主要內容區 (Menu) - 佔據 2/3 */}
            <div className="space-y-6 lg:col-span-2">
              {/* 公告欄 (Announcement) - ✨ 極簡化設計 ✨ */}
              {/* 把原本大塊的黃色區域改成細緻的 Alert 條，增加高級感 */}
              {settings.announcement && (
                <div className="flex items-center gap-3 rounded-lg border border-orange-100 bg-orange-50 px-4 py-3 text-sm text-orange-800 shadow-sm">
                  {/*  <div className="flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700 shadow-sm"> */}
                  <Megaphone className="shrink-0 text-orange-500" size={18} />
                  <span className="font-medium">團購須知：</span>
                  <span className="truncate">{settings.announcement}</span>
                </div>
              )}

              {/* 菜單標題與分類 */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h2 className="text-xl font-bold text-gray-900">美味菜單</h2>
                <span className="text-sm text-gray-500">
                  共 {data.menu.length} 道料理
                </span>
              </div>

              {/* 菜單列表 Grid */}
              {/* 在 5xl 寬度下，使用 grid-cols-2 剛好，不會太擁擠也不會太空 */}
              {Object.entries(menuByCategory).map(([category, items]) => (
                <section key={category}>
                  <h3 className="mb-3 text-lg font-semibold text-gray-700">
                    {category}
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {items.map((item) => {
                      const isSoldOut = !item.isAvailable;
                      const isDisabled = !isOpenStatus || isSoldOut;
                      const desc = parseDescription(item.description);
                      const hasAttributes =
                        desc.spicyLevel > 0 ||
                        desc.isVegetarian ||
                        desc.allergens.length > 0;

                      return (
                        <div
                          key={item.id}
                          onClick={() => !isDisabled && handleOpenModal(item)}
                          className={`group relative overflow-hidden rounded-xl border bg-white shadow-sm transition-all ${
                            isDisabled
                              ? "cursor-not-allowed border-gray-200 opacity-75 grayscale"
                              : "cursor-pointer border-gray-100 hover:-translate-y-1 hover:shadow-md"
                          }`}
                        >
                          {/* 已售完標籤 */}
                          {isSoldOut && (
                            <span className="absolute top-0 left-0 z-10 flex items-center gap-1 rounded-br-lg bg-gray-600 px-3 py-1.5 text-xs font-bold text-white">
                              <Ban size={12} /> 已售完
                            </span>
                          )}

                          {/* 圖片區域 */}
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                            {item.imageUrl &&
                            item.imageUrl.startsWith("http") ? (
                              <Image
                                src={item.imageUrl}
                                alt={item.name}
                                fill
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-gray-300">
                                <Utensils size={32} />
                              </div>
                            )}
                            {/* 提示區塊（優惠標籤等） */}
                            {item.note && !isSoldOut && (
                              <span className="bg-primary absolute top-2 left-2 rounded-md px-3 py-1 text-xs font-medium tracking-wide text-black shadow-md backdrop-blur-sm">
                                {item.note}
                              </span>
                            )}
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent"></div>
                            {/* 點餐按鈕 / 補貨中 */}
                            <div className="absolute right-2 bottom-2 transition-all duration-300">
                              {isSoldOut ? (
                                <span className="flex items-center gap-1 rounded-full bg-gray-200 px-3 py-1.5 text-xs font-bold text-gray-400">
                                  補貨中
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-gray-800 shadow-md backdrop-blur-sm">
                                  <Plus size={14} className="text-orange-500" />{" "}
                                  點餐
                                </span>
                              )}
                            </div>
                          </div>

                          {/* 內容區域 */}
                          <div className="p-3">
                            {/* 標題與價格 */}
                            <div className="flex items-start justify-between">
                              <h3
                                className={`line-clamp-1 font-bold ${
                                  isSoldOut ? "text-gray-400" : "text-gray-900"
                                }`}
                              >
                                {item.name}
                              </h3>
                              <span
                                className={`font-bold ${
                                  isSoldOut
                                    ? "text-gray-400"
                                    : "text-emerald-600"
                                }`}
                              >
                                ${item.price}
                              </span>
                            </div>

                            {/* 屬性列：辣度、素食、過敏原 */}
                            {hasAttributes && (
                              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                {desc.spicyLevel > 0 && (
                                  <span
                                    className="inline-flex items-center gap-1 rounded bg-orange-50 px-1.5 py-0.5 text-xs text-orange-600"
                                    title={`辣度：${["", "微辣", "小辣", "大辣"][desc.spicyLevel]}`}
                                  >
                                    <SpicyIcons level={desc.spicyLevel} />
                                    {
                                      ["", "微辣", "小辣", "大辣"][
                                        desc.spicyLevel
                                      ]
                                    }
                                  </span>
                                )}
                                {desc.isVegetarian && <VegetarianIcon />}
                                {desc.allergens.slice(0, 3).map((a) => (
                                  <AllergenIcon key={a} allergen={a} />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}

              {/* 空菜單狀態 */}
              {Object.keys(menuByCategory).length === 0 && (
                <div className="rounded-xl bg-white p-8 text-center shadow-sm">
                  <Utensils size={40} className="mx-auto mb-2 text-gray-300" />
                  <p className="text-gray-500">目前沒有可供應的餐點</p>
                </div>
              )}
            </div>

            {/* 右側：側邊欄 (Sidebar) - 佔據 1/3 */}
            <aside className="lg:col-span-1">
              {/* Sticky 容器包裹所有側邊欄內容 */}
              <div className="sticky top-20 space-y-4">
                {/* 1. 湊單進度條 */}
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
                      className={
                        isGoalReached ? "text-emerald-500" : "text-orange-500"
                      }
                    />
                    湊單進度
                  </h3>

                  {/* 金額顯示 */}
                  <div className="mb-2 flex items-end justify-between">
                    <span className="text-3xl font-bold text-gray-900">
                      ${currentTotal}
                    </span>
                    <span className="mb-1 text-sm text-gray-500">
                      目標 ${threshold}
                    </span>
                  </div>

                  {/* 進度條本體 */}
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
                      <span className="font-bold text-orange-600">
                        ${remainingAmount}
                      </span>{" "}
                      免運，快找人+1！
                    </p>
                  ) : (
                    <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-600">
                      <CheckCircle2 size={16} />
                      <span>太棒了！已達成單門檻 🎉</span>
                    </div>
                  )}
                </div>

                {/* 2. 我的訂單 (My Order Card) */}
                {(() => {
                  const myOrders = orders.filter(
                    (o) => o.deviceId === deviceId,
                  );

                  if (myOrders.length === 0) {
                    // 精簡版 Empty State
                    return null;
                    // 或者保留原本的提示，但樣式做小一點
                  }

                  return (
                    <div className="overflow-hidden rounded-2xl border-2 border-orange-100 bg-white shadow-sm">
                      {/* 標題區 */}
                      <div className="flex items-center justify-between border-b border-gray-100 bg-orange-50/30 px-4 py-3">
                        <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800">
                          <User size={16} className="text-orange-500" />
                          我的餐點 ({myOrders.length})
                        </h3>
                        <span className="text-sm font-bold text-emerald-600">
                          ${myOrders.reduce((sum, o) => sum + o.totalPrice, 0)}
                        </span>
                      </div>

                      <div className="divide-y divide-gray-50">
                        {myOrders.map((myOrder) => (
                          <div
                            key={myOrder.id}
                            className="group p-3 transition-colors hover:bg-orange-50/50"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2 text-sm font-medium text-gray-900">
                                {myOrder.itemName}
                                {myOrder.quantity > 1 && (
                                  <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                                    x{myOrder.quantity}
                                  </span>
                                )}
                                {myOrder.isPaid && (
                                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-700">
                                    已付款
                                  </span>
                                )}
                              </div>
                              <div className="text-sm font-bold text-gray-900">
                                ${myOrder.totalPrice}
                              </div>
                            </div>

                            <div className="mt-1 flex items-end justify-between">
                              <div className="max-w-[120px] truncate text-xs text-gray-500">
                                {myOrder.note || "無備註"}
                              </div>

                              {/* 操作按鈕組 */}
                              {isOpenStatus ? (
                                <div className="flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                                  <button
                                    onClick={() => handleEditOrder(myOrder)}
                                    className="cursor-pointer text-gray-400 transition-colors hover:text-orange-600"
                                    title="修改"
                                  >
                                    <Pencil size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteOrder(myOrder)}
                                    className="cursor-pointer text-gray-400 transition-colors hover:text-red-500"
                                    title="刪除"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* 3. 訂單牆 (Social Wall) */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                  <div className="border-b border-gray-100 bg-gray-50/50 p-4">
                    <h3 className="text-sm font-bold text-gray-900">
                      大家點了什麼
                    </h3>
                  </div>

                  <div className="max-h-[300px] divide-y divide-gray-50 overflow-y-auto">
                    {orders
                      .filter((order) => order.deviceId !== deviceId) // 過濾掉自己的訂單
                      .map((order) => {
                        return (
                          <div
                            key={order.id}
                            className="flex items-center justify-between p-3 transition-colors hover:bg-gray-50"
                          >
                            <div className="min-w-0 flex-1 pr-3">
                              <div className="mb-0.5 flex items-center gap-2">
                                <span className="text-sm font-bold text-gray-700">
                                  {order.userName}
                                </span>
                                {order.isPaid && (
                                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-700">
                                    已付款
                                  </span>
                                )}
                              </div>
                              <div className="truncate text-xs text-gray-600">
                                {order.itemName}
                                {order.quantity > 1 && (
                                  <span className="text-gray-400">
                                    {" "}
                                    x{order.quantity}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1">
                              <span className="text-sm font-medium text-gray-900">
                                ${order.totalPrice}
                              </span>
                              {/* +1 跟單按鈕 (精簡版) */}
                              {isOpenStatus && (
                                <button
                                  onClick={() => handlePlusOne(order)}
                                  className="cursor-pointer text-xs font-bold text-orange-500 hover:text-orange-600"
                                  title="跟單 +1"
                                >
                                  +1
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}

                    {orders.filter((o) => o.deviceId !== deviceId).length ===
                      0 && (
                      <div className="p-6 text-center text-xs text-gray-400">
                        尚無其他訂單
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </aside>
          </main>

          {/* --- 3. 點餐彈窗 (Modal) --- */}
          {isModalOpen && selectedItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* 背景遮罩 */}
              <div
                className="absolute inset-0 cursor-pointer bg-gray-900/40 backdrop-blur-sm transition-opacity"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingOrder(null);
                }}
              />

              {/* 彈窗本體 */}
              <div className="animate-in zoom-in-95 fade-in relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl duration-200">
                {/* Close Button */}
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingOrder(null);
                  }}
                  className="absolute top-3 right-3 z-20 cursor-pointer rounded-full bg-white/50 p-2 text-gray-400 backdrop-blur-sm transition-colors hover:bg-gray-100 hover:text-gray-600"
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
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent opacity-80" />
                </div>

                {/* Content */}
                <form
                  onSubmit={handleSubmit}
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
                    <p className="text-xl font-bold text-emerald-600">
                      ${selectedItem.price}
                    </p>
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
                                    <AllergenIcon
                                      key={a}
                                      allergen={a}
                                      showLabel
                                    />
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
                          onClick={() =>
                            setFormQuantity((q) => Math.max(1, q - 1))
                          }
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-transform hover:bg-gray-100 active:scale-95"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-lg font-semibold">
                          {formQuantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setFormQuantity((q) => Math.min(99, q + 1))
                          }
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
                              setFormNote((prev) =>
                                prev ? `${prev}, ${tag}` : tag,
                              )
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
                      <>確認修改 - ${selectedItem.price * formQuantity}</>
                    ) : (
                      <>送出訂單 - ${selectedItem.price * formQuantity}</>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
      {/* Toast 通知容器 */}
      <ToastContainer
        position="top-center"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss={false}
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
}
