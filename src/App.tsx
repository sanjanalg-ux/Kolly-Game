import React, { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { GameShell } from './components/GameShell';
import { HomePage } from './components/HomePage';
import { Navbar } from './components/Navbar';
import { getGameById } from './data/games';
import { GameId, SavedData } from './types/game';
import { playSfx } from './utils/sound';
import { loadSavedData, recordGamePlay, recordGameResult, saveData } from './utils/storage';

export const App: React.FC = () => {
  const [saved, setSaved] = useState<SavedData>(() => loadSavedData());
  const [activeGameId, setActiveGameId] = useState<GameId | null>(null);

  useEffect(() => {
    saveData(saved);
  }, [saved]);

  const handleGoHome = useCallback(() => {
    setActiveGameId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScrollToSection = useCallback((id: string) => {
    if (activeGameId !== null) {
      setActiveGameId(null);
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeGameId]);

  const handleToggleSound = useCallback(() => {
    setSaved((prev) => {
      const next = !prev.soundEnabled;
      if (next) playSfx('tap', true);
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const handleSaveNickname = useCallback((nickname: string) => {
    setSaved((prev) => ({ ...prev, nickname }));
  }, []);

  const handleResetScores = useCallback(() => {
    setSaved((prev) => ({
      ...prev,
      bestScores: {},
      wins: {},
      leaderboard: [],
    }));
  }, []);

  const handlePlayGame = useCallback((id: GameId) => {
    setActiveGameId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGameStarted = useCallback(() => {
    if (!activeGameId) return;
    setSaved((prev) => recordGamePlay(prev, activeGameId));
  }, [activeGameId]);

  const handleGameFinished = useCallback(
    (score: number, won: boolean) => {
      if (!activeGameId) return { isNewBest: false, newAchievements: [] };
      const result = recordGameResult(saved, activeGameId, score, won);
      setSaved(result.data);
      return {
        isNewBest: result.isNewBest,
        newAchievements: result.newAchievements,
      };
    },
    [activeGameId, saved]
  );

  const activeGame = activeGameId ? getGameById(activeGameId) : undefined;

  return (
    <div className="app-shell">
      <Navbar
        nickname={saved.nickname}
        soundEnabled={saved.soundEnabled}
        onToggleSound={handleToggleSound}
        onGoHome={handleGoHome}
        onScrollToSection={handleScrollToSection}
      />

      {activeGame ? (
        <GameShell
          game={activeGame}
          bestScore={saved.bestScores[activeGame.id] ?? 0}
          soundEnabled={saved.soundEnabled}
          onGoHome={handleGoHome}
          onGameStarted={handleGameStarted}
          onGameFinished={handleGameFinished}
        />
      ) : (
        <HomePage
          saved={saved}
          onPlayGame={handlePlayGame}
          onSaveNickname={handleSaveNickname}
          onResetScores={handleResetScores}
        />
      )}

      <Footer onGoHome={handleGoHome} onScrollToSection={handleScrollToSection} />
    </div>
  );
};

export default App;
