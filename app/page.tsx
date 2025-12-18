"use client";

import React, { useState, useEffect, useMemo } from "react";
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
} from "lucide-react";

// --- 1. 模擬資料 (Mock Data) ---
const MOCK_MENU = [
  {
    id: 1,
    name: "招牌厚切炸豬排飯",
    price: 120,
    img: "https://images.unsplash.com/photo-1544025162-d76690b6d012?auto=format&fit=crop&q=80&w=600",
    tag: "店長推薦",
  },
  {
    id: 2,
    name: "泰式打拋豬肉飯",
    price: 110,
    img: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&q=80&w=600",
    tag: "微辣",
  },
  {
    id: 3,
    name: "清爽嫩雞胸沙拉",
    price: 130,
    img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=600",
    tag: "健康",
  },
  { id: 4, name: "古早味紅茶", price: 30, img: null, tag: "" }, // 測試無圖片樣式
  {
    id: 5,
    name: "日式唐揚雞塊 (單點)",
    price: 80,
    img: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=600",
    tag: "熱銷",
  },
];

const INITIAL_ORDERS = [
  {
    id: 101,
    name: "Alex",
    itemId: 1,
    itemName: "招牌厚切炸豬排飯",
    price: 120,
    note: "飯一半",
  },
  {
    id: 102,
    name: "Sarah",
    itemId: 3,
    itemName: "清爽嫩雞胸沙拉",
    price: 130,
    note: "醬分開",
  },
  {
    id: 103,
    name: "John",
    itemId: 4,
    itemName: "古早味紅茶",
    price: 30,
    note: "半糖少冰",
  },
  {
    id: 104,
    name: "Mike",
    itemId: 2,
    itemName: "泰式打拋豬肉飯",
    price: 110,
    note: "",
  },
];

const FREE_SHIPPING_THRESHOLD = 1000;

// --- 2. 主元件 (Main Component) ---
export default function TeamOrderPage() {
  // --- State Management ---
  const [isOpenStatus, setIsOpenStatus] = useState(true); // 餐廳狀態
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [userName, setUserName] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<
    (typeof MOCK_MENU)[0] | null
  >(null);

  // 表單狀態
  const [formNote, setFormNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false); // 防止 Race Condition

  // --- Effects (LocalStorage) ---
  useEffect(() => {
    const savedName = localStorage.getItem("teamorder_username");
    if (savedName) setUserName(savedName);
  }, []);

  // --- Computed Values ---
  const currentTotal = useMemo(
    () => orders.reduce((acc, curr) => acc + curr.price, 0),
    [orders],
  );
  const progressPercent = Math.min(
    (currentTotal / FREE_SHIPPING_THRESHOLD) * 100,
    100,
  );
  const remainingAmount = Math.max(FREE_SHIPPING_THRESHOLD - currentTotal, 0);

  // --- Handlers ---
  const handleOpenModal = (item: (typeof MOCK_MENU)[0]) => {
    if (!isOpenStatus) return; // 已截止不能點
    setSelectedItem(item);
    setFormNote("");
    setIsModalOpen(true);
  };

  const handlePlusOne = (order: (typeof INITIAL_ORDERS)[0]) => {
    if (!isOpenStatus) return;
    const item = MOCK_MENU.find((m) => m.id === order.itemId);
    if (item) {
      setSelectedItem(item);
      setFormNote(order.note); // 複製備註
      setIsModalOpen(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) {
      alert("請輸入您的尊姓大名！");
      return;
    }

    // 模擬 API 請求 & Race Condition 防止
    setIsSubmitting(true);

    // 儲存姓名到 LocalStorage
    localStorage.setItem("teamorder_username", userName);

    // 模擬網路延遲 (1秒)
    await new Promise((resolve) => setTimeout(resolve, 800));

    const newOrder = {
      id: Date.now(),
      name: userName,
      itemId: selectedItem!.id,
      itemName: selectedItem!.name,
      price: selectedItem!.price,
      note: formNote,
    };

    setOrders([newOrder, ...orders]); // 新訂單插在最前面
    setIsSubmitting(false);
    setIsModalOpen(false);
  };

  // --- UI Components ---

  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-sans text-gray-800 md:pb-10">
      {/* 1. 頂部導航 (Sticky Header) */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-500 p-1.5 text-white">
              <Utensils size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              TeamOrder
            </h1>
          </div>

          {/* 狀態切換開關 (模擬後台設定) */}
          <button
            onClick={() => setIsOpenStatus(!isOpenStatus)}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              isOpenStatus
                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {isOpenStatus ? (
              <>
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />{" "}
                開放點餐中
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-gray-400" /> 已截止
              </>
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-6 lg:grid-cols-3">
        {/* 左側：主要內容區 (Menu) */}
        <div className="space-y-6 lg:col-span-2">
          {/* 公告欄 (Announcement) */}
          <div className="flex items-start gap-3 rounded-r-lg border-l-4 border-amber-500 bg-amber-50 p-4 shadow-sm">
            <Megaphone className="mt-0.5 shrink-0 text-amber-500" size={20} />
            <div>
              <h3 className="text-sm font-bold text-amber-800">今日公告</h3>
              <p className="mt-1 text-sm text-amber-700">
                老闆心情好！今日訂單滿 $1000 免運費，大家盡量點！截止時間
                12:00。
              </p>
            </div>
          </div>

          {/* 菜單標題 */}
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">美味菜單</h2>
            <span className="text-sm text-gray-500">
              共 {MOCK_MENU.length} 道料理
            </span>
          </div>

          {/* 菜單列表 Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {MOCK_MENU.map((item) => (
              <div
                key={item.id}
                onClick={() => handleOpenModal(item)}
                className={`group relative cursor-pointer overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-all hover:shadow-lg ${!isOpenStatus && "cursor-not-allowed opacity-60 grayscale"}`}
              >
                {/* 圖片區域 (處理無圖片狀況) */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-100">
                  {item.img ? (
                    <img
                      src={item.img}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-300">
                      <Utensils size={40} />
                    </div>
                  )}
                  {item.tag && (
                    <span className="absolute top-2 left-2 rounded-md bg-black/70 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      {item.tag}
                    </span>
                  )}
                </div>

                {/* 內容區域 */}
                <div className="p-4">
                  <div className="mb-2 flex items-start justify-between">
                    <h3 className="line-clamp-1 font-bold text-gray-900 transition-colors group-hover:text-orange-600">
                      {item.name}
                    </h3>
                    <span className="font-bold text-emerald-600">
                      ${item.price}
                    </span>
                  </div>
                  <div className="flex items-center justify-end">
                    <button className="flex items-center gap-1 text-sm font-medium text-orange-500 group-hover:underline">
                      <Plus size={16} /> 點餐
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 右側：側邊欄 (Sidebar - Stats & Orders) */}
        <aside className="space-y-6 lg:col-span-1">
          {/* 1. 湊單進度條 (Sticky on Desktop) */}
          <div className="sticky top-24 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
              <ShoppingBag size={20} className="text-orange-500" />
              湊單進度
            </h3>

            {/* 金額顯示 */}
            <div className="mb-2 flex items-end justify-between">
              <span className="text-3xl font-bold text-gray-900">
                ${currentTotal}
              </span>
              <span className="mb-1 text-sm text-gray-500">
                目標 ${FREE_SHIPPING_THRESHOLD}
              </span>
            </div>

            {/* 進度條本體 */}
            <div className="mb-3 h-3 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out ${
                  remainingAmount === 0 ? "bg-emerald-500" : "bg-orange-500"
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
                <span>太棒了！已達免運門檻 🎉</span>
              </div>
            )}
          </div>

          {/* 2. 訂單牆 (Social Wall) */}
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="border-b border-gray-100 bg-gray-50/50 p-4">
              <h3 className="font-bold text-gray-900">大家點了什麼</h3>
              <p className="text-xs text-gray-500">點擊右側按鈕快速跟單</p>
            </div>

            <div className="max-h-[400px] divide-y divide-gray-50 overflow-y-auto">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="group flex items-center justify-between p-4 transition-colors hover:bg-gray-50"
                >
                  <div className="min-w-0 flex-1 pr-4">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-800">
                        {order.name}
                      </span>
                      <span className="font-mono text-xs text-gray-400">
                        {new Date(order.id).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <div className="truncate text-sm text-gray-600">
                      {order.itemName}
                    </div>
                    {order.note && (
                      <div className="mt-0.5 text-xs text-gray-400">
                        備註: {order.note}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="text-sm font-medium text-gray-900">
                      ${order.price}
                    </span>
                    {/* +1 跟單按鈕 */}
                    {isOpenStatus && (
                      <button
                        onClick={() => handlePlusOne(order)}
                        className="flex items-center gap-1 rounded bg-orange-100 px-2 py-1 text-xs font-bold text-orange-600 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-orange-500 hover:text-white"
                        title="跟單 +1"
                      >
                        <ThumbsUp size={10} /> +1
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {orders.length === 0 && (
                <div className="p-8 text-center text-sm text-gray-400">
                  目前還沒人點餐，搶頭香！
                </div>
              )}
            </div>
          </div>
        </aside>
      </main>

      {/* --- 3. 點餐彈窗 (Modal) --- */}
      {isModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* 背景遮罩 */}
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsModalOpen(false)}
          />

          {/* 彈窗本體 */}
          <div className="animate-in fade-in zoom-in-95 relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl duration-200">
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            >
              <X size={20} />
            </button>

            {/* Header Image */}
            <div className="relative h-32 overflow-hidden bg-gray-100">
              {selectedItem.img && (
                <img
                  src={selectedItem.img}
                  alt=""
                  className="h-full w-full object-cover opacity-90"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent" />
            </div>

            {/* Content */}
            <form onSubmit={handleSubmit} className="p-6 pt-2">
              <div className="mb-6">
                <h2 className="mb-1 text-2xl font-bold text-gray-900">
                  {selectedItem.name}
                </h2>
                <p className="text-lg font-bold text-emerald-600">
                  ${selectedItem.price}
                </p>
              </div>

              <div className="space-y-4">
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
                  {userName && (
                    <p className="mt-1 ml-1 text-xs text-gray-400">
                      * 系統已記住您的名字，下次不用重填
                    </p>
                  )}
                </div>

                {/* 備註輸入 (Customization) */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    客製化備註
                  </label>
                  <input
                    type="text"
                    value={formNote}
                    onChange={(e) => setFormNote(e.target.value)}
                    placeholder="例如：不要蔥、微辣、飯少"
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 transition-all outline-none focus:border-transparent focus:ring-2 focus:ring-orange-500"
                  />
                  {/* 常用標籤 (Quick Tags) */}
                  <div className="mt-2 flex gap-2">
                    {["不要蔥", "小辣", "飯一半"].map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setFormNote((prev) =>
                            prev ? `${prev}, ${tag}` : tag,
                          )
                        }
                        className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600 transition-colors hover:bg-gray-200"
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
                    : "bg-orange-500 text-white shadow-orange-200 hover:bg-orange-600 hover:shadow-orange-300"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Clock size={20} className="animate-spin" /> 處理中...
                  </>
                ) : (
                  <>送出訂單 - ${selectedItem.price}</>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
