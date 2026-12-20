import React, { useState } from 'react';
import { ACHIEVEMENTS, GAMES, getGameById } from '../data/games';
import { GameId, SavedData } from '../types/game';
import { GameIllustration } from './GameIllustrations';
import {
  CrownSticker,
  FilmReelSticker,
  KabaddiSticker,
  PopcornSticker,
  RobotSticker,
  StarSticker,
  SunglassesSticker,
  TicketSticker,
} from './Stickers';

interface HomePageProps {
  saved: SavedData;
  onPlayGame: (id: GameId) => void;
  onSaveNickname: (nickname: string) => void;
  onResetScores: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  saved,
  onPlayGame,
  onSaveNickname,
  onResetScores,
}) => {
  const [nameDraft, setNameDraft] = useState(saved.nickname);
  const [savedToast, setSavedToast] = useState(false);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim().slice(0, 20) || 'Kolly Fan';
    onSaveNickname(cleaned);
    setNameDraft(cleaned);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  const totalBest = Object.values(saved.bestScores).reduce((sum, n) => sum + (n ?? 0), 0);
  const totalWins = Object.values(saved.wins).reduce((sum, n) => sum + (n ?? 0), 0);

  return (
    <main>
      {/* HERO */}
      <section className="hero-section">
        <div className="container hero-card">
          {/* Decorative sticker lanes positioned strictly outside text column */}
          <div className="sticker-rail sticker-rail-left" aria-hidden="true">
            <RobotSticker size={54} className="sticker-float float-1" />
            <CrownSticker size={50} className="sticker-float float-2" />
            <KabaddiSticker size={52} className="sticker-float float-3" />
            <TicketSticker size={54} className="sticker-float float-1" />
          </div>

          <div className="hero-content">
            <div className="hero-kicker">
              <StarSticker size={18} color="#FFD166" />
              <span>Kollywood Hits. Gaming Madness!</span>
              <StarSticker size={18} color="#00F5D4" />
            </div>
            <h1 className="hero-title">ENTER THE KOLLYWOOD GAME WORLD!</h1>
            <p className="hero-subtitle">
              Play eight vibrant, fan-inspired Tamil cinema mini-games right in your browser —
              unlock achievements, beat your personal bests, and climb the local arcade board.
            </p>
            <div className="hero-cta-row">
              <a
                href="#games"
                className="btn btn-arcade btn-pink btn-lg"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                ▶ Play Now
              </a>
              <button
                type="button"
                className="btn btn-arcade btn-yellow btn-lg"
                onClick={() => {
                  const pick = GAMES[Math.floor(Math.random() * GAMES.length)];
                  onPlayGame(pick.id);
                }}
              >
                🎲 Surprise Game
              </button>
            </div>
            <div className="hero-stats">
              <div className="stat-chip"><strong>8</strong> Playable Games</div>
              <div className="stat-chip"><strong>{totalBest}</strong> Total Best Score</div>
              <div className="stat-chip"><strong>{totalWins}</strong> Victories</div>
              <div className="stat-chip">
                <strong>{saved.unlockedAchievements.length}/{ACHIEVEMENTS.length}</strong> Badges
              </div>
            </div>
          </div>

          <div className="sticker-rail sticker-rail-right" aria-hidden="true">
            <SunglassesSticker size={58} className="sticker-float float-2" />
            <FilmReelSticker size={52} className="sticker-float float-1" />
            <PopcornSticker size={50} className="sticker-float float-3" />
            <StarSticker size={44} color="#FF3D81" className="sticker-float float-2" />
          </div>
        </div>
      </section>

      {/* EIGHT GAME CARDS */}
      <section id="games" className="section-block">
        <div className="container">
          <div className="section-heading">
            <span className="section-badge">Now Playing</span>
            <h2>Choose Your Arcade Hit</h2>
            <p>Pick any of the 8 original Tamil cinema-inspired games below and start playing instantly.</p>
          </div>

          <div className="games-grid">
            {GAMES.map((game) => {
              const best = saved.bestScores[game.id] ?? 0;
              const won = (saved.wins[game.id] ?? 0) > 0;
              return (
                <article
                  key={game.id}
                  className="game-card"
                  style={{
                    backgroundColor: game.cardBg,
                    borderColor: game.accentColor,
                  }}
                >
                  <div className="game-card-art">
                    <GameIllustration id={game.id} />
                    <span
                      className="game-genre-pill"
                      style={{ backgroundColor: game.accentColor }}
                    >
                      {game.genre}
                    </span>
                    {won && <span className="game-win-badge" title="Won!">🏆</span>}
                  </div>

                  <div className="game-card-body">
                    <span className="game-inspired" style={{ color: game.accentDark }}>
                      {game.inspiredBy}
                    </span>
                    <h3 className="game-card-title">{game.title}</h3>
                    <p className="game-card-desc">{game.shortDesc}</p>

                    <div className="game-card-footer">
                      <div className="best-score-box">
                        <span className="best-label">Best</span>
                        <strong className="best-value">{best}</strong>
                      </div>
                      <button
                        type="button"
                        className="btn btn-arcade btn-card-play"
                        style={{ background: game.gradient }}
                        onClick={() => onPlayGame(game.id)}
                      >
                        Play ▶
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* PLAYER PROFILE + ACHIEVEMENTS + LOCAL LEADERBOARD */}
      <section className="section-block section-alt">
        <div className="container hub-grid">
          {/* Nickname & Profile */}
          <div className="hub-card profile-card">
            <h3>🎟️ Player Profile</h3>
            <p className="hub-note">Your nickname and best scores are saved locally in this browser.</p>
            <form className="nickname-form" onSubmit={handleNameSubmit}>
              <label htmlFor="nickname-input" className="sr-only">Player Nickname</label>
              <input
                id="nickname-input"
                type="text"
                maxLength={20}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Enter nickname"
                className="nickname-input"
              />
              <button type="submit" className="btn btn-arcade btn-purple">
                Save
              </button>
            </form>
            {savedToast && <p className="toast-msg">Nickname saved!</p>}

            <div className="best-mini-grid">
              {GAMES.map((g) => (
                <div key={g.id} className="best-mini-item">
                  <span>{g.badgeIcon} {g.title.split(' ')[0]}</span>
                  <strong>{saved.bestScores[g.id] ?? 0}</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Local Leaderboard */}
          <div id="leaderboard" className="hub-card leaderboard-card">
            <div className="hub-card-head">
              <h3>🏆 Local Leaderboard</h3>
              <span className="local-badge">Local Only (This Browser)</span>
            </div>
            {saved.leaderboard.length === 0 ? (
              <p className="empty-state">
                No scores yet! Play any game to claim the top spot on this device.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="lb-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Player</th>
                      <th>Game</th>
                      <th>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saved.leaderboard.slice(0, 8).map((entry, idx) => (
                      <tr key={`${entry.gameId}-${entry.score}-${idx}`}>
                        <td><strong>{idx + 1}</strong></td>
                        <td>{entry.nickname}</td>
                        <td>{getGameById(entry.gameId)?.title ?? entry.gameId}</td>
                        <td><strong>{entry.score}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {saved.leaderboard.length > 0 && (
              <button
                type="button"
                className="btn-link-reset"
                onClick={onResetScores}
              >
                Clear local scores
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ACHIEVEMENTS */}
      <section id="achievements" className="section-block">
        <div className="container">
          <div className="section-heading">
            <span className="section-badge badge-purple">Badges</span>
            <h2>Arcade Achievements</h2>
            <p>Play games, chase wins, and unlock every shiny Kollywood arcade badge.</p>
          </div>

          <div className="ach-grid">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = saved.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`ach-card ${unlocked ? 'unlocked' : 'locked'}`}
                  style={{ borderColor: unlocked ? ach.color : '#CBD5E1' }}
                >
                  <div
                    className="ach-icon"
                    style={{ backgroundColor: unlocked ? ach.color : '#E2E8F0' }}
                  >
                    {unlocked ? ach.icon : '🔒'}
                  </div>
                  <div>
                    <h4>{ach.title}</h4>
                    <p>{ach.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
