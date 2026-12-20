import React from 'react';
import { TicketSticker } from './Stickers';

interface NavbarProps {
  nickname: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onGoHome: () => void;
  onScrollToSection: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  nickname,
  soundEnabled,
  onToggleSound,
  onGoHome,
  onScrollToSection,
}) => {
  return (
    <header className="site-header">
      <div className="container nav-inner">
        <button type="button" className="brand-btn" onClick={onGoHome} aria-label="THIRAI PLAY Home">
          <TicketSticker size={38} className="brand-sticker" />
          <span className="brand-text">
            THIRAI <span className="brand-accent">PLAY</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          <button type="button" className="nav-link" onClick={onGoHome}>Home</button>
          <button type="button" className="nav-link" onClick={() => onScrollToSection('games')}>Games</button>
          <button type="button" className="nav-link" onClick={() => onScrollToSection('leaderboard')}>Scores</button>
          <button type="button" className="nav-link" onClick={() => onScrollToSection('achievements')}>Badges</button>
        </nav>

        <div className="nav-actions">
          <span className="nav-player-pill" title="Current player nickname">
            🎮 {nickname}
          </span>
          <button
            type="button"
            className={`sound-toggle ${soundEnabled ? 'on' : 'off'}`}
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? '🔊 SFX On' : '🔇 SFX Off'}
          </button>
        </div>
      </div>
    </header>
  );
};
