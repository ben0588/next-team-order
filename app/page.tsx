"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Utensils, Loader2, Megaphone } from "lucide-react";
import { useStoreData } from "@/hooks/useStoreData";
import type { MenuItem, Order } from "@/lib/google-sheet";
import { generateUUID } from "@/lib/helpers";
import Swal from "sweetalert2";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Confetti from "react-confetti";

// --- 拆分後的子元件 ---
import { AccessCodeGate } from "@/components/ui/AccessCodeGate";
import { MaintenanceOverlay } from "@/components/ui/MaintenanceOverlay";
import { HeroSection } from "@/components/ui/HeroSection";
import { MenuCard } from "@/components/menu/MenuCard";
import { OrderModal } from "@/components/order/OrderModal";
import { ProgressCard } from "@/components/order/ProgressCard";
import { MyOrderCard } from "@/components/order/MyOrderCard";
import { SocialWall } from "@/components/order/SocialWall";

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
  const [isAlacarte, setIsAlacarte] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 慶祝動畫狀態
  const [hasCelebrated, setHasCelebrated] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [shouldAnimateCelebrate, setShouldAnimateCelebrate] = useState(false);
  const prevIsGoalReachedRef = useRef(false);

  // --- Effects (LocalStorage) ---
  useEffect(() => {
    const savedName = localStorage.getItem("teamorder_username");
    if (savedName) setUserName(savedName);

    let storedDeviceId = localStorage.getItem("teamorder_device_id");
    if (!storedDeviceId) {
      storedDeviceId = generateUUID();
      localStorage.setItem("teamorder_device_id", storedDeviceId);
    }
    setDeviceId(storedDeviceId);

    const verified = localStorage.getItem("teamorder_verified");
    if (verified === "true") setIsVerified(true);
  }, []);

  // --- 倒數計時邏輯 ---
  const [remainingTime, setRemainingTime] = useState<string>("");

  useEffect(() => {
    if (!data?.settings?.deadline || !data?.settings?.isTodayOrderDay) {
      setRemainingTime("");
      return;
    }

    const calculateRemaining = () => {
      const deadline = data.settings.deadline;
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

      const diffMs = target.getTime() - now.getTime();

      if (diffMs <= 0) {
        setRemainingTime("已截止");
        mutate();
        return;
      }

      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMinutes / 60);
      const mins = diffMinutes % 60;

      setRemainingTime(
        diffHours >= 1
          ? `剩餘 ${diffHours} 小時 ${mins} 分`
          : `剩餘 ${diffMinutes} 分鐘`,
      );
    };

    calculateRemaining();
    const intervalId = setInterval(calculateRemaining, 60 * 1000);
    return () => clearInterval(intervalId);
  }, [data?.settings.deadline, data?.settings.isTodayOrderDay, mutate]);

  // --- Computed Values ---
  const currentTotal = data?.summary.totalAmount ?? 0;
  const threshold = data?.settings.deliveryThreshold ?? 1000;
  const progressPercent = Math.min((currentTotal / threshold) * 100, 100);
  const remainingAmount = Math.max(threshold - currentTotal, 0);
  const isOpenStatus = data?.settings.isOpen ?? false;
  const isExpired = data?.settings.isExpired ?? false;
  const isTodayOrderDay = data?.settings.isTodayOrderDay ?? false;
  const isGoalReached = remainingAmount === 0;

  // 是否可以點餐（開放 + 未過期）
  const canOrder = isOpenStatus && !isExpired;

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
    const celebrated = localStorage.getItem("teamorder_celebrated");
    const justReachedGoal = isGoalReached && !prevIsGoalReachedRef.current;

    if (justReachedGoal && currentTotal > 0) {
      setShouldAnimateCelebrate(true);
      setTimeout(() => setShouldAnimateCelebrate(false), 1000);

      if (!celebrated && !hasCelebrated) {
        setHasCelebrated(true);
        setShowConfetti(true);
        localStorage.setItem("teamorder_celebrated", "true");
        setTimeout(() => setShowConfetti(false), 5000);
      } else if (celebrated && !hasCelebrated) {
        setHasCelebrated(true);
      }
    } else if (!isGoalReached && currentTotal > 0) {
      if (celebrated) {
        localStorage.removeItem("teamorder_celebrated");
        setHasCelebrated(false);
      }
    }

    prevIsGoalReachedRef.current = isGoalReached;
  }, [isGoalReached, hasCelebrated, currentTotal]);

  // 分類菜單
  const menuByCategory = useMemo(() => {
    if (!data?.menu) return {} as Record<string, MenuItem[]>;
    return data.menu.reduce<Record<string, MenuItem[]>>((acc, item) => {
      const category = item.category || "其他";
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    }, {});
  }, [data?.menu]);

  // --- Handlers ---
  const handleOpenModal = (item: MenuItem) => {
    if (!canOrder) return;
    setSelectedItem(item);
    setFormNote("");
    setFormQuantity(1);
    setIsAlacarte(false);
    setIsModalOpen(true);
  };

  const handlePlusOne = (order: Order) => {
    if (!canOrder) return;
    const item = data?.menu.find((m: MenuItem) => m.id === order.itemId);
    if (item) {
      setSelectedItem(item);
      setFormNote(order.note);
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

    setIsSubmitting(true);
    localStorage.setItem("teamorder_username", userName);

    const isEditing = !!editingOrder;

    try {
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
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_name: userName,
            item_id: selectedItem.id,
            quantity: formQuantity,
            note: formNote,
            device_id: deviceId,
            is_alacarte: isAlacarte,
          }),
        });

        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.error || "送出訂單失敗");
        }

        const result = await response.json();
        if (result.merged) {
          toast.success(
            `已合併訂單：${selectedItem.name} x${result.order.quantity}`,
          );
        } else {
          toast.success(`已點餐：${selectedItem.name}`);
        }
      }

      mutate();
      setIsModalOpen(false);

      if (isEditing) {
        toast.success("已更新訂單內容");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "發生未知錯誤");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditOrder = (order: Order) => {
    if (!canOrder) return;
    const item = data?.menu.find((m: MenuItem) => m.id === order.itemId);
    if (item) {
      setSelectedItem(item);
      setFormNote(order.note);
      setFormQuantity(order.quantity);
      setEditingOrder(order);
      setIsModalOpen(true);
    }
  };

  const handleDeleteOrder = async (order: Order) => {
    if (!canOrder) return;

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

  const handleVerifyAccessCode = () => {
    if (!data?.settings.accessCode) {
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

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingOrder(null);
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
      <AccessCodeGate
        accessCodeInput={accessCodeInput}
        setAccessCodeInput={setAccessCodeInput}
        accessCodeError={accessCodeError}
        onVerify={handleVerifyAccessCode}
      />
    );
  }

  const myOrders = orders.filter((o: Order) => o.deviceId === deviceId);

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
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-500 p-1.5 text-white">
              <Utensils size={18} />
            </div>
            <span className="text-lg font-bold tracking-tight text-gray-900">
              TeamOrder
            </span>
          </div>

          {/* 狀態顯示 */}
          <div
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${
              settings.maintenanceMode
                ? "bg-amber-100 text-amber-700"
                : isError || !data
                  ? "bg-red-100 text-red-600"
                  : "bg-emerald-100 text-emerald-700"
            }`}
          >
            {settings.maintenanceMode ? (
              <>
                <span className="h-2 w-2 rounded-full bg-amber-500" /> 維護中
              </>
            ) : isError || !data ? (
              <>
                <span className="h-2 w-2 rounded-full bg-red-500" />{" "}
                系統異常，請聯繫站長
              </>
            ) : (
              <>
                <span className="(animate-pulse) h-2 w-2 rounded-full bg-emerald-500" />{" "}
                系統正常運行
              </>
            )}
          </div>
        </div>
      </header>

      {settings.maintenanceMode ? (
        <MaintenanceOverlay maintenanceEndTime={settings.maintenanceEndTime} />
      ) : (
        <div>
          {/* 2. 團購資訊 Hero Section */}
          <HeroSection
            settings={settings}
            canOrder={canOrder}
            isExpired={isExpired}
            isTodayOrderDay={isTodayOrderDay}
            remainingTime={remainingTime}
          />

          {/* Main Content Area */}
          <main className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 pb-10 sm:px-6 lg:grid-cols-3">
            {/* 左側：主要內容區 (Menu) - 佔據 2/3 */}
            <div className="space-y-6 lg:col-span-2">
              {/* 公告欄 */}
              {settings.announcement && (
                <div className="flex items-center gap-3 rounded-lg border border-orange-100 bg-orange-50 px-4 py-3 text-sm text-orange-800 shadow-sm">
                  <Megaphone className="shrink-0 text-orange-500" size={18} />
                  <span className="font-medium">團購須知：</span>
                  <span className="truncate">{settings.announcement}</span>
                </div>
              )}

              {/* 菜單標題 */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h2 className="text-xl font-bold text-gray-900">美味菜單</h2>
                <span className="text-sm text-gray-500">
                  共 {data.menu.length} 道料理
                </span>
              </div>

              {/* 菜單列表 Grid */}
              {Object.entries(menuByCategory).map(
                ([category, items]: [string, MenuItem[]]) => (
                  <section key={category}>
                    <h3 className="mb-3 text-lg font-semibold text-gray-700">
                      {category}
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {items.map((item: MenuItem) => (
                        <MenuCard
                          key={item.id}
                          item={item}
                          disabled={!canOrder}
                          onOpenModal={handleOpenModal}
                        />
                      ))}
                    </div>
                  </section>
                ),
              )}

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
              <div className="sticky top-20 space-y-4">
                {/* 1. 湊單進度條 */}
                <ProgressCard
                  currentTotal={currentTotal}
                  threshold={threshold}
                  progressPercent={progressPercent}
                  remainingAmount={remainingAmount}
                  isGoalReached={isGoalReached}
                  shouldAnimateCelebrate={shouldAnimateCelebrate}
                />

                {/* 2. 我的訂單 */}
                <MyOrderCard
                  orders={myOrders}
                  canOrder={canOrder}
                  onEditOrder={handleEditOrder}
                  onDeleteOrder={handleDeleteOrder}
                />

                {/* 3. 訂單牆 (Social Wall) */}
                <SocialWall
                  orders={orders}
                  deviceId={deviceId}
                  canOrder={canOrder}
                  onPlusOne={handlePlusOne}
                />
              </div>
            </aside>
          </main>

          {/* 3. 點餐彈窗 (Modal) */}
          <OrderModal
            isOpen={isModalOpen}
            selectedItem={selectedItem}
            editingOrder={editingOrder}
            userName={userName}
            setUserName={setUserName}
            formNote={formNote}
            setFormNote={setFormNote}
            formQuantity={formQuantity}
            setFormQuantity={setFormQuantity}
            isAlacarte={isAlacarte}
            setIsAlacarte={setIsAlacarte}
            isSubmitting={isSubmitting}
            onClose={handleCloseModal}
            onSubmit={handleSubmit}
          />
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
