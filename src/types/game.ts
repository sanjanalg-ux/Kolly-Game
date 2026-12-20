export type GameId =
  | 'chitti-run'
  | 'ghilli-kabaddi'
  | 'festival-fireworks'
  | 'chola-quest'
  | 'mersal-match'
  | 'master-dash'
  | 'jailer-escape'
  | 'anniyan-switch';

export interface GameMeta {
  id: GameId;
  title: string;
  inspiredBy: string;
  genre: string;
  shortDesc: string;
  howToPlay: string[];
  controls: string;
  accentColor: string;
  accentDark: string;
  gradient: string;
  cardBg: string;
  scoreLabel: string;
  badgeIcon: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  check: (data: SavedData) => boolean;
}

export interface LeaderboardEntry {
  nickname: string;
  gameId: GameId;
  score: number;
  date: string;
}

export interface SavedData {
  nickname: string;
  soundEnabled: boolean;
  bestScores: Partial<Record<GameId, number>>;
  playCounts: Partial<Record<GameId, number>>;
  wins: Partial<Record<GameId, number>>;
  leaderboard: LeaderboardEntry[];
  unlockedAchievements: string[];
}

export interface GameComponentProps {
  onScoreUpdate: (score: number) => void;
  onGameEnd: (result: { score: number; won: boolean; detail?: string }) => void;
  onRestartRegister?: (fn: () => void) => void;
  soundEnabled: boolean;
  bestScore: number;
}
