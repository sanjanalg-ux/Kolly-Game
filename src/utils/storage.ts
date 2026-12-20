import { ACHIEVEMENTS } from '../data/games';
import { GameId, LeaderboardEntry, SavedData } from '../types/game';

const STORAGE_KEY = 'thirai-play-save-v1';

export const DEFAULT_SAVED_DATA: SavedData = {
  nickname: 'Kolly Fan',
  soundEnabled: false,
  bestScores: {},
  playCounts: {},
  wins: {},
  leaderboard: [],
  unlockedAchievements: [],
};

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function loadSavedData(): SavedData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVED_DATA };
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) return { ...DEFAULT_SAVED_DATA };

    const nickname =
      typeof parsed.nickname === 'string' && parsed.nickname.trim().length > 0
        ? parsed.nickname.trim().slice(0, 20)
        : DEFAULT_SAVED_DATA.nickname;

    const soundEnabled = typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : false;

    const bestScores: Partial<Record<GameId, number>> = {};
    if (isObject(parsed.bestScores)) {
      for (const [k, v] of Object.entries(parsed.bestScores)) {
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          bestScores[k as GameId] = Math.floor(v);
        }
      }
    }

    const playCounts: Partial<Record<GameId, number>> = {};
    if (isObject(parsed.playCounts)) {
      for (const [k, v] of Object.entries(parsed.playCounts)) {
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          playCounts[k as GameId] = Math.floor(v);
        }
      }
    }

    const wins: Partial<Record<GameId, number>> = {};
    if (isObject(parsed.wins)) {
      for (const [k, v] of Object.entries(parsed.wins)) {
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          wins[k as GameId] = Math.floor(v);
        }
      }
    }

    const leaderboard: LeaderboardEntry[] = [];
    if (Array.isArray(parsed.leaderboard)) {
      for (const item of parsed.leaderboard) {
        if (
          isObject(item) &&
          typeof item.nickname === 'string' &&
          typeof item.gameId === 'string' &&
          typeof item.score === 'number' &&
          Number.isFinite(item.score) &&
          typeof item.date === 'string'
        ) {
          leaderboard.push({
            nickname: item.nickname.slice(0, 20),
            gameId: item.gameId as GameId,
            score: Math.floor(item.score),
            date: item.date,
          });
        }
      }
    }

    const unlockedAchievements = Array.isArray(parsed.unlockedAchievements)
      ? parsed.unlockedAchievements.filter((id): id is string => typeof id === 'string')
      : [];

    const data: SavedData = {
      nickname,
      soundEnabled,
      bestScores,
      playCounts,
      wins,
      leaderboard: leaderboard.sort((a, b) => b.score - a.score).slice(0, 20),
      unlockedAchievements,
    };
    return recomputeAchievements(data);
  } catch {
    return { ...DEFAULT_SAVED_DATA };
  }
}

export function saveData(data: SavedData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-browsing errors safely.
  }
}

export function recomputeAchievements(data: SavedData): SavedData {
  const unlocked = new Set(data.unlockedAchievements);
  for (const ach of ACHIEVEMENTS) {
    if (ach.check(data)) unlocked.add(ach.id);
  }
  return { ...data, unlockedAchievements: Array.from(unlocked) };
}

export function recordGamePlay(current: SavedData, gameId: GameId): SavedData {
  const next: SavedData = {
    ...current,
    playCounts: {
      ...current.playCounts,
      [gameId]: (current.playCounts[gameId] ?? 0) + 1,
    },
  };
  return recomputeAchievements(next);
}

export function recordGameResult(
  current: SavedData,
  gameId: GameId,
  score: number,
  won: boolean
): { data: SavedData; isNewBest: boolean; newAchievements: string[] } {
  const cleanScore = Math.max(0, Math.floor(score));
  const prevBest = current.bestScores[gameId] ?? 0;
  const isNewBest = cleanScore > prevBest;

  const entry: LeaderboardEntry = {
    nickname: current.nickname || 'Kolly Fan',
    gameId,
    score: cleanScore,
    date: new Date().toLocaleDateString(),
  };

  const nextLeaderboard = cleanScore > 0
    ? [...current.leaderboard, entry].sort((a, b) => b.score - a.score).slice(0, 20)
    : [...current.leaderboard];

  const prevAch = new Set(current.unlockedAchievements);

  const updated: SavedData = recomputeAchievements({
    ...current,
    bestScores: {
      ...current.bestScores,
      [gameId]: isNewBest ? cleanScore : prevBest,
    },
    wins: won
      ? { ...current.wins, [gameId]: (current.wins[gameId] ?? 0) + 1 }
      : { ...current.wins },
    leaderboard: nextLeaderboard,
  });

  const newAchievements = updated.unlockedAchievements.filter((id) => !prevAch.has(id));
  return { data: updated, isNewBest, newAchievements };
}
