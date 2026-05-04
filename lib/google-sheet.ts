import { JWT } from "google-auth-library";
import { GoogleSpreadsheet, GoogleSpreadsheetRow } from "google-spreadsheet";

// ==================== 型別定義 ====================

export interface Settings {
  storeName: string;
  hostName: string;
  hostPhone: string;
  deliveryThreshold: number;
  announcement: string;
  deadline: string;
  dateCreate: string; // 開單日期，例如 "2026/03/02"
  status: boolean; // true = 開放點餐, false = 已截止
  maintenanceMode: boolean; // true = 維護中
  maintenanceEndTime: string; // 預計網站維護完成時間
  isOpen: boolean; // 計算屬性：status && !maintenanceMode && !isExpired
  isExpired: boolean; // 計算屬性：日期+截止時間已過
  isTodayOrderDay: boolean; // 計算屬性：今天是否為開單日
  accessCode: string; // Pin Code 用於私人社團鎖
}

export interface MenuItem {
  id: string;
  name: string;
  description: string; // 產品描述，例如 "微辣", "含花生", "素食"
  price: number;
  alacartePrice: number; // 單點價格，0 表示不提供單點
  imageUrl: string;
  category: string;
  note: string; // 標籤，例如 "推薦", "熱銷"
  isAvailable: boolean;
}

export interface Order {
  id: string;
  userName: string;
  itemId: string;
  itemName: string;
  quantity: number;
  totalPrice: number;
  note: string;
  createdAt: string;
  isPaid: boolean;
  deviceId: string; // 使用者裝置 ID，用於識別訂單擁有者
}

export interface StoreSummary {
  totalAmount: number;
  progressPercentage: number;
  remainingAmount: number;
}

export interface StoreData {
  settings: Settings;
  menu: MenuItem[];
  orders: Order[];
  summary: StoreSummary;
}

// ==================== Google Sheets 服務 ====================

const SCOPES = [
  "https://www.googleapis.com/auth/spreadsheets",
  "https://www.googleapis.com/auth/drive.file",
];

class GoogleSheetService {
  private static instance: GoogleSheetService;
  private doc: GoogleSpreadsheet | null = null;

  private constructor() {}

  public static getInstance(): GoogleSheetService {
    if (!GoogleSheetService.instance) {
      GoogleSheetService.instance = new GoogleSheetService();
    }
    return GoogleSheetService.instance;
  }

  /**
   * 取得 Google Spreadsheet 文件實例 (Singleton)
   */
  public async getDoc(): Promise<GoogleSpreadsheet> {
    if (this.doc) return this.doc;

    const sheetId = process.env.GOOGLE_SHEET_ID;
    const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    let privateKey = process.env.GOOGLE_PRIVATE_KEY;

    if (!sheetId || !clientEmail || !privateKey) {
      throw new Error("缺少 Google Sheets 環境變數設定");
    }

    // 處理私鑰中的換行符號
    // 1. 移除首尾引號（如果有的話）
    privateKey = privateKey.replace(/^["']|["']$/g, "");
    // 2. 將字面上的 \n 轉換為實際換行符號
    privateKey = privateKey.replace(/\\n/g, "\n");

    const auth = new JWT({
      email: clientEmail,
      key: privateKey,
      scopes: SCOPES,
    });

    const doc = new GoogleSpreadsheet(sheetId, auth);
    await doc.loadInfo();
    this.doc = doc;
    return doc;
  }

  /**
   * 取得 Settings 分頁資料
   */
  public async getSettings(): Promise<Settings> {
    try {
      const doc = await this.getDoc();
      const sheet = doc.sheetsByTitle["Settings"];

      if (!sheet) {
        console.error("[GoogleSheet] 找不到 Settings 分頁");
        return this.getDefaultSettings();
      }

      const rows = await sheet.getRows();
      const settingsMap: Record<string, string> = {};

      // 讀取所有 key-value 設定（不再判斷 is_active）
      rows.forEach((row: GoogleSpreadsheetRow) => {
        const key = row.get("key");
        const value = row.get("value");
        if (key && value !== undefined) {
          settingsMap[key] = value;
        }
      });

      // 解析 boolean 欄位 (true/false 字串)
      const status = settingsMap["status"]?.toLowerCase() === "true";
      const maintenanceMode =
        settingsMap["maintenance_mode"]?.toLowerCase() === "true";

      const dateCreate = settingsMap["date_create"] || "";
      const deadline = settingsMap["deadline"] || "";

      // 計算今天是否為開單日 & 是否已過截止時間
      const { isTodayOrderDay, isExpired } = this.checkDeadlineStatus(
        dateCreate,
        deadline,
      );

      // 計算是否開放點餐（含日期、截止時間判斷）
      const isOpen =
        status && !maintenanceMode && isTodayOrderDay && !isExpired;

      return {
        storeName: settingsMap["store_name"] || "TeamOrder",
        hostName: settingsMap["host_name"] || "團主",
        hostPhone: settingsMap["host_phone"] || "",
        deliveryThreshold: Number(settingsMap["delivery_threshold"]) || 500,
        announcement: settingsMap["announcement"] || "",
        deadline,
        dateCreate,
        status,
        maintenanceMode,
        maintenanceEndTime: settingsMap["maintenance_end_time"] || "",
        isOpen,
        isExpired,
        isTodayOrderDay,
        accessCode: settingsMap["access_code"] || "",
      };
    } catch (error) {
      console.error("[GoogleSheet] getSettings 錯誤:", error);
      return this.getDefaultSettings();
    }
  }

  /**
   * 檢查截止時間狀態
   * 支援日期格式：YYYY/MM/DD、MM/DD、YYYY-MM-DD、MM-DD
   * @returns isTodayOrderDay: 今天是否為開單日, isExpired: 是否已過截止時間
   */
  private checkDeadlineStatus(
    dateCreate: string,
    deadline: string,
  ): { isTodayOrderDay: boolean; isExpired: boolean } {
    // 如果沒設定開單日期，不做日期限制（向下相容）
    if (!dateCreate) {
      return { isTodayOrderDay: true, isExpired: false };
    }

    const now = new Date();

    // 統一日期格式為 "/" 分隔進行比較
    const normalizedDateCreate = dateCreate.trim().replace(/-/g, "/");

    // 解析開單日期（支援 YYYY/MM/DD 和 MM/DD 格式）
    const parts = normalizedDateCreate.split("/").map(Number);
    let year: number, month: number, day: number;

    if (parts.length === 3) {
      [year, month, day] = parts;
    } else if (parts.length === 2) {
      // MM/DD 格式，自動補上當前年份
      year = now.getFullYear();
      [month, day] = parts;
    } else {
      return { isTodayOrderDay: true, isExpired: false };
    }

    if (isNaN(year) || isNaN(month) || isNaN(day)) {
      return { isTodayOrderDay: true, isExpired: false };
    }

    const orderDate = new Date(year, month - 1, day);
    const todayDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );

    // 如果開單日已過（不是今天且日期在過去）→ 已過期
    if (orderDate.getTime() < todayDate.getTime()) {
      return { isTodayOrderDay: false, isExpired: true };
    }

    // 如果開單日是未來 → 尚未開放，未過期但不是今天
    if (orderDate.getTime() > todayDate.getTime()) {
      return { isTodayOrderDay: false, isExpired: false };
    }

    // 今天就是開單日，檢查截止時間
    if (deadline) {
      const [hours, minutes] = deadline.split(":").map(Number);
      if (!isNaN(hours) && !isNaN(minutes)) {
        const deadlineTime = new Date();
        deadlineTime.setHours(hours, minutes, 0, 0);
        if (now.getTime() > deadlineTime.getTime()) {
          return { isTodayOrderDay: true, isExpired: true };
        }
      }
    }

    return { isTodayOrderDay: true, isExpired: false };
  }

  /**
   * 取得預設 Settings（降級方案）
   */
  private getDefaultSettings(): Settings {
    return {
      storeName: "TeamOrder",
      hostName: "團主",
      hostPhone: "",
      deliveryThreshold: 500,
      announcement: "系統正在載入中，請稍後...",
      deadline: "",
      dateCreate: "",
      status: false,
      maintenanceMode: true,
      maintenanceEndTime: "",
      isOpen: false,
      isExpired: false,
      isTodayOrderDay: false,
      accessCode: "",
    };
  }

  /**
   * 取得 Menu 分頁資料
   */
  public async getMenu(): Promise<MenuItem[]> {
    try {
      const doc = await this.getDoc();
      const sheet = doc.sheetsByTitle["Menu"];

      if (!sheet) {
        console.error("[GoogleSheet] 找不到 Menu 分頁");
        return [];
      }

      const rows = await sheet.getRows();

      return rows.map((row: GoogleSpreadsheetRow) => ({
        id: row.get("id") || "",
        name: row.get("name") || "",
        description: row.get("description") || "",
        price: Number(row.get("price")) || 0,
        alacartePrice: Number(row.get("alacarte_price")) || 0,
        imageUrl: row.get("image_url") || "",
        category: row.get("category") || "",
        note: row.get("note") || "",
        isAvailable: row.get("is_available")?.toUpperCase() !== "FALSE",
      }));
    } catch (error) {
      console.error("[GoogleSheet] getMenu 錯誤:", error);
      if (
        error instanceof Error &&
        error.message.includes("Duplicate header")
      ) {
        console.error("\n⚠️  Google Sheets Menu 分頁有重複的欄位名稱！");
        console.error(
          "請檢查 Menu 分頁的第一列（標題列），確保沒有重複的欄位名稱。\n",
        );
      }
      // 返回空陣列作為降級方案
      return [];
    }
  }

  /**
   * 取得 Orders 分頁資料
   */
  public async getOrders(): Promise<Order[]> {
    try {
      const doc = await this.getDoc();
      const sheet = doc.sheetsByTitle["Orders"];

      if (!sheet) {
        console.error("[GoogleSheet] 找不到 Orders 分頁");
        return [];
      }

      const rows = await sheet.getRows();

      return rows.map((row: GoogleSpreadsheetRow) => ({
        id: row.get("id") || "",
        userName: row.get("user_name") || "",
        itemId: row.get("item_id") || "",
        itemName: row.get("item_name") || "",
        quantity: Number(row.get("quantity")) || 1,
        totalPrice: Number(row.get("total_price")) || 0,
        note: row.get("note") || "",
        createdAt: row.get("created_at") || new Date().toISOString(),
        isPaid: row.get("is_paid")?.toUpperCase() === "TRUE",
        deviceId: row.get("device_id") || "",
      }));
    } catch (error) {
      console.error("[GoogleSheet] getOrders 錯誤:", error);
      if (
        error instanceof Error &&
        error.message.includes("Duplicate header")
      ) {
        console.error("\n⚠️  Google Sheets Orders 分頁有重複的欄位名稱！");
        console.error(
          "請檢查 Orders 分頁的第一列（標題列），確保沒有重複的欄位名稱。\n",
        );
      }
      return [];
    }
  }

  /**
   * 取得完整的店家資料（含計算進度）
   */
  public async getStoreData(): Promise<StoreData> {
    const [settings, menu, orders] = await Promise.all([
      this.getSettings(),
      this.getMenu(),
      this.getOrders(),
    ]);

    // 計算湊單進度
    const totalAmount = orders.reduce(
      (sum, order) => sum + order.totalPrice,
      0,
    );
    const remainingAmount = Math.max(
      0,
      settings.deliveryThreshold - totalAmount,
    );
    const progressPercentage = Math.min(
      100,
      Math.round((totalAmount / settings.deliveryThreshold) * 100),
    );

    return {
      settings,
      menu: menu.filter((item) => item.isAvailable),
      orders,
      summary: {
        totalAmount,
        progressPercentage,
        remainingAmount,
      },
    };
  }

  /**
   * 新增訂單
   */
  public async addOrder(orderData: {
    userName: string;
    itemId: string;
    itemName: string;
    quantity: number;
    totalPrice: number;
    note?: string;
    deviceId: string;
  }): Promise<Order> {
    const doc = await this.getDoc();
    const sheet = doc.sheetsByTitle["Orders"];

    if (!sheet) {
      throw new Error("找不到 Orders 分頁");
    }

    const newOrder: Order = {
      id: `o${Date.now()}`,
      userName: orderData.userName,
      itemId: orderData.itemId,
      itemName: orderData.itemName,
      quantity: orderData.quantity,
      totalPrice: orderData.totalPrice,
      note: orderData.note || "",
      createdAt: new Date().toISOString(),
      isPaid: false,
      deviceId: orderData.deviceId,
    };

    await sheet.addRow({
      id: newOrder.id,
      user_name: newOrder.userName,
      item_id: newOrder.itemId,
      item_name: newOrder.itemName,
      quantity: newOrder.quantity,
      total_price: newOrder.totalPrice,
      note: newOrder.note,
      created_at: newOrder.createdAt,
      is_paid: "FALSE",
      device_id: newOrder.deviceId,
    });

    return newOrder;
  }

  /**
   * 更新訂單
   */
  public async updateOrder(
    orderId: string,
    deviceId: string,
    updateData: {
      user_name?: string;
      quantity?: number;
      note?: string;
      itemId?: string;
    },
  ): Promise<Order | null> {
    const doc = await this.getDoc();
    const sheet = doc.sheetsByTitle["Orders"];

    if (!sheet) {
      throw new Error("找不到 Orders 分頁");
    }

    const rows = await sheet.getRows();
    const row = rows.find(
      (r: GoogleSpreadsheetRow) =>
        r.get("id") === orderId && r.get("device_id") === deviceId,
    );

    if (!row) {
      return null; // 訂單不存在或不屬於該裝置
    }

    // 更新欄位
    if (updateData.user_name !== undefined) {
      row.set("user_name", updateData.user_name);
    }
    if (updateData.quantity !== undefined) {
      const price =
        Number(row.get("total_price")) / Number(row.get("quantity"));
      row.set("quantity", updateData.quantity);
      row.set("total_price", price * updateData.quantity);
    }
    if (updateData.note !== undefined) {
      row.set("note", updateData.note);
    }

    await row.save();

    return {
      id: row.get("id"),
      userName: row.get("user_name"),
      itemId: row.get("item_id"),
      itemName: row.get("item_name"),
      quantity: Number(row.get("quantity")),
      totalPrice: Number(row.get("total_price")),
      note: row.get("note") || "",
      createdAt: row.get("created_at"),
      isPaid: row.get("is_paid")?.toUpperCase() === "TRUE",
      deviceId: row.get("device_id") || "",
    };
  }

  /**
   * 刪除訂單
   */
  public async deleteOrder(
    orderId: string,
    deviceId: string,
  ): Promise<boolean> {
    const doc = await this.getDoc();
    const sheet = doc.sheetsByTitle["Orders"];

    if (!sheet) {
      throw new Error("找不到 Orders 分頁");
    }

    const rows = await sheet.getRows();
    const row = rows.find(
      (r: GoogleSpreadsheetRow) =>
        r.get("id") === orderId && r.get("device_id") === deviceId,
    );

    if (!row) {
      return false; // 訂單不存在或不屬於該裝置
    }

    await row.delete();
    return true;
  }

  /**
   * 測試連線
   */
  public async testConnection(): Promise<{
    success: boolean;
    message: string;
    sheets: string[];
  }> {
    try {
      const doc = await this.getDoc();
      const sheetTitles = doc.sheetsByIndex.map((sheet) => sheet.title);

      return {
        success: true,
        message: `成功連線至試算表: ${doc.title}`,
        sheets: sheetTitles,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "連線失敗",
        sheets: [],
      };
    }
  }
}

export const googleSheetService = GoogleSheetService.getInstance();
