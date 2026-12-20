import React, { useCallback, useState } from 'react';
import { AnniyanSwitchChallenge } from '../games/AnniyanSwitchChallenge';
import { ChittiRobotRun } from '../games/ChittiRobotRun';
import { CholaKingdomQuest } from '../games/CholaKingdomQuest';
import { FestivalFireworks } from '../games/FestivalFireworks';
import { GhilliKabaddiRush } from '../games/GhilliKabaddiRush';
import { JailerEscapeRoom } from '../games/JailerEscapeRoom';
import { MasterCampusDash } from '../games/MasterCampusDash';
import { MersalMagicMatch } from '../games/MersalMagicMatch';
import { ACHIEVEMENTS } from '../data/games';
import { GameMeta } from '../types/game';
import { GameIllustration } from './GameIllustrations';

interface GameShellProps {
  game: GameMeta;
  bestScore: number;
  soundEnabled: boolean;
  onGoHome: () => void;
  onGameStarted: () => void;
  onGameFinished: (score: number, won: boolean) => { isNewBest: boolean; newAchievements: string[] };
}

type Phase = 'intro' | 'playing' | 'ended';

export const GameShell: React.FC<GameShellProps> = ({
  game,
  bestScore,
  soundEnabled,
  onGoHome,
  onGameStarted,
  onGameFinished,
}) => {
  const [phase, setPhase] = useState<Phase>('intro');
  const [sessionId, setSessionId] = useState(0);
  const [liveScore, setLiveScore] = useState(0);
  const [endInfo, setEndInfo] = useState<{
    score: number;
    won: boolean;
    detail?: string;
    isNewBest: boolean;
    newAchievements: string[];
  } | null>(null);

  const startOrRestart = useCallback(() => {
    setLiveScore(0);
    setEndInfo(null);
    setSessionId((n) => n + 1);
    setPhase('playing');
    onGameStarted();
  }, [onGameStarted]);

  const handleGameEnd = useCallback(
    (result: { score: number; won: boolean; detail?: string }) => {
      const outcome = onGameFinished(result.score, result.won);
      setLiveScore(result.score);
      setEndInfo({
        score: result.score,
        won: result.won,
        detail: result.detail,
        isNewBest: outcome.isNewBest,
        newAchievements: outcome.newAchievements,
      });
      setPhase('ended');
    },
    [onGameFinished]
  );

  const renderGame = () => {
    const props = {
      key: `${game.id}-${sessionId}`,
      onScoreUpdate: setLiveScore,
      onGameEnd: handleGameEnd,
      soundEnabled,
      bestScore,
    };
    switch (game.id) {
      case 'chitti-run':
        return <ChittiRobotRun {...props} />;
      case 'ghilli-kabaddi':
        return <GhilliKabaddiRush {...props} />;
      case 'festival-fireworks':
        return <FestivalFireworks {...props} />;
      case 'chola-quest':
        return <CholaKingdomQuest {...props} />;
      case 'mersal-match':
        return <MersalMagicMatch {...props} />;
      case 'master-dash':
        return <MasterCampusDash {...props} />;
      case 'jailer-escape':
        return <JailerEscapeRoom {...props} />;
      case 'anniyan-switch':
        return <AnniyanSwitchChallenge {...props} />;
    }
  };

  return (
    <main className="game-shell-page">
      <div className="container">
        <div className="game-topbar" style={{ borderColor: game.accentColor }}>
          <button type="button" className="btn btn-arcade btn-outline" onClick={onGoHome}>
            ← Home
          </button>
          <div className="game-topbar-title">
            <span className="game-topbar-badge" style={{ background: game.gradient }}>
              {game.badgeIcon}
            </span>
            <div>
              <h1>{game.title}</h1>
              <span className="game-inspired-small">{game.inspiredBy} • {game.genre}</span>
            </div>
          </div>
          <div className="game-topbar-actions">
            <span className="best-pill">Best: <strong>{Math.max(bestScore, liveScore)}</strong></span>
            {phase !== 'intro' && (
              <button type="button" className="btn btn-arcade btn-yellow" onClick={startOrRestart}>
                ↻ Restart
              </button>
            )}
          </div>
        </div>

        <section className="game-panel" style={{ backgroundColor: game.cardBg, borderColor: game.accentColor }}>
          {phase === 'intro' && (
            <div className="game-intro">
              <div className="game-intro-art">
                <GameIllustration id={game.id} />
              </div>
              <div className="game-intro-info">
                <h2>How to Play</h2>
                <ul className="how-to-list">
                  {game.howToPlay.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
                <div className="controls-box">
                  <strong>Controls:</strong> {game.controls}
                </div>
                <div className="intro-actions">
                  <button
                    type="button"
                    className="btn btn-arcade btn-lg"
                    style={{ background: game.gradient, color: '#fff' }}
                    onClick={startOrRestart}
                  >
                    Start Game ▶
                  </button>
                  <button type="button" className="btn btn-arcade btn-outline" onClick={onGoHome}>
                    Back to Arcade
                  </button>
                </div>
              </div>
            </div>
          )}

          {phase === 'playing' && renderGame()}

          {phase === 'ended' && endInfo && (
            <div className="game-end-screen">
              <div className="end-emoji">{endInfo.won ? '🏆' : '🎮'}</div>
              <h2>{endInfo.won ? 'Blockbuster Victory!' : 'Game Over!'}</h2>
              {endInfo.detail && <p className="end-detail">{endInfo.detail}</p>}

              <div className="end-score-row">
                <div className="end-stat">
                  <span>{game.scoreLabel}</span>
                  <strong>{endInfo.score}</strong>
                </div>
                <div className="end-stat">
                  <span>Personal Best</span>
                  <strong>{Math.max(bestScore, endInfo.score)}</strong>
                </div>
              </div>

              {endInfo.isNewBest && endInfo.score > 0 && (
                <div className="new-best-banner">🌟 NEW PERSONAL BEST!</div>
              )}

              {endInfo.newAchievements.length > 0 && (
                <div className="new-ach-banner">
                  <strong>Badge Unlocked:</strong>{' '}
                  {endInfo.newAchievements
                    .map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id)
                    .join(', ')}
                </div>
              )}

              <div className="intro-actions" style={{ justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn btn-arcade btn-lg"
                  style={{ background: game.gradient, color: '#fff' }}
                  onClick={startOrRestart}
                >
                  ↻ Play Again
                </button>
                <button type="button" className="btn btn-arcade btn-outline btn-lg" onClick={onGoHome}>
                  ← All Games
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
