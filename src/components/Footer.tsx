import React from 'react';
import { FilmReelSticker, PopcornSticker, StarSticker } from './Stickers';

interface FooterProps {
  onGoHome: () => void;
  onScrollToSection: (id: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onGoHome, onScrollToSection }) => {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <FilmReelSticker size={30} />
            <span>THIRAI PLAY</span>
          </div>
          <p className="footer-tagline">Kollywood Hits. Gaming Madness!</p>
          <p className="footer-disclaimer">
            Unofficial fan-inspired arcade. All illustrations, characters, and sound effects are
            original. No commercial movie assets, posters, or soundtracks are used.
          </p>
        </div>
        <div className="footer-links">
          <button type="button" onClick={onGoHome}>Home</button>
          <button type="button" onClick={() => onScrollToSection('games')}>All 8 Games</button>
          <button type="button" onClick={() => onScrollToSection('leaderboard')}>Local Leaderboard</button>
          <button type="button" onClick={() => onScrollToSection('achievements')}>Achievements</button>
        </div>
        <div className="footer-stickers" aria-hidden="true">
          <PopcornSticker size={38} />
          <StarSticker size={30} color="#FFD166" />
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} THIRAI PLAY — Made for local browser fun</span>
      </div>
    </footer>
  );
};
