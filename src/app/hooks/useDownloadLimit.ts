import { getStoredUser } from "../services/api";

const DAILY_LIMIT = 5;

interface DownloadLimitData {
  count: number;
  date: string; // YYYY-MM-DD
}

function getStorageKey(userId: number | string): string {
  return `aq_dl_limit_${userId}`;
}

function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

function getLimitData(userId: number | string): DownloadLimitData {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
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

function saveLimitData(userId: number | string, data: DownloadLimitData) {
  localStorage.setItem(getStorageKey(userId), JSON.stringify(data));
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
  const userId = user?.user_id;

  // If no user is logged in, treat as no downloads allowed (edge case)
  const limitData = userId ? getLimitData(userId) : { count: 0, date: getTodayString() };
  const downloadsUsed = isPro ? 0 : limitData.count;
  const downloadsLeft = isPro ? Infinity : Math.max(0, DAILY_LIMIT - limitData.count);
  const canDownload = isPro || (!!userId && limitData.count < DAILY_LIMIT);

  const recordDownload = (): boolean => {
    if (isPro || !userId) return isPro;
    const current = getLimitData(userId);
    if (current.count >= DAILY_LIMIT) return false;
    saveLimitData(userId, { count: current.count + 1, date: getTodayString() });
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
