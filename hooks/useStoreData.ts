import useSWR from "swr";
import type { StoreData } from "@/lib/google-sheet";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const POLLING_INTERVAL = 15000; // 15 秒

/**
 * 店家資料 Hook
 * 使用 SWR 進行 15 秒輪詢
 */
export function useStoreData() {
  const { data, error, isLoading, mutate } = useSWR<StoreData>(
    "/api/store",
    fetcher,
    {
      refreshInterval: POLLING_INTERVAL,
      revalidateOnFocus: true,
      dedupingInterval: 5000,
    },
  );

  return {
    data,
    isLoading,
    isError: !!error,
    error,
    mutate,
  };
}
