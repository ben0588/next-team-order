"use client";

import { Lock } from "lucide-react";

interface AccessCodeGateProps {
  accessCodeInput: string;
  setAccessCodeInput: (value: string) => void;
  accessCodeError: string;
  onVerify: () => void;
}

/**
 * Access Code 驗證頁面
 * 用於設有通行碼的私人團購
 */
export function AccessCodeGate({
  accessCodeInput,
  setAccessCodeInput,
  accessCodeError,
  onVerify,
}: AccessCodeGateProps) {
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
              onKeyDown={(e) => e.key === "Enter" && onVerify()}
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
            onClick={onVerify}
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
