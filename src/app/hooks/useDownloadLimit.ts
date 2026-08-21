import { getStoredUser } from "../services/api";

const STORAGE_KEY = "aq_dl_limit";
const DAILY_LIMIT = 5;

interface DownloadLimitData {
  count: number;
  date: string; // YYYY-MM-DD
}

function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

function getLimitData(): DownloadLimitData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { count: 0, date: getTodayString() };
    const parsed: DownloadLimitData = JSON.parse(raw);
    // Reset if it's a new day
    if (parsed.date !== getTodayString()) {
      return { count: 0, date: getTodayString() };
    }
    return parsed;
  } catch {
    return { count: 0, date: getTodayString() };
  }
}

function saveLimitData(data: DownloadLimitData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export interface DownloadLimitResult {
  isPro: boolean;
  canDownload: boolean;
  downloadsUsed: number;
  downloadsLeft: number;
  dailyLimit: number;
  recordDownload: () => boolean; // returns false if limit already hit
}

export function useDownloadLimit(): DownloadLimitResult {
  const user = getStoredUser();
  const isPro = Boolean(user?.is_pro);

  const limitData = getLimitData();
  const downloadsUsed = isPro ? 0 : limitData.count;
  const downloadsLeft = isPro ? Infinity : Math.max(0, DAILY_LIMIT - limitData.count);
  const canDownload = isPro || limitData.count < DAILY_LIMIT;

  const recordDownload = (): boolean => {
    if (isPro) return true;
    const current = getLimitData();
    if (current.count >= DAILY_LIMIT) return false;
    saveLimitData({ count: current.count + 1, date: getTodayString() });
    return true;
  };

  return {
    isPro,
    canDownload,
    downloadsUsed,
    downloadsLeft,
    dailyLimit: DAILY_LIMIT,
    recordDownload,
  };
}
