import React from 'react';
import { GameId } from '../types/game';

interface Props {
  id: GameId;
}

export const GameIllustration: React.FC<Props> = ({ id }) => {
  switch (id) {
    case 'chitti-run':
      return (
        <svg viewBox="0 0 240 130" className="game-illus-svg" aria-hidden="true">
          <defs>
            <linearGradient id="bg-chitti" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00D2FF" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>
          <rect width="240" height="130" rx="18" fill="url(#bg-chitti)" />
          <circle cx="195" cy="28" r="18" fill="#7CE8FF" opacity="0.35" />
          <rect x="0" y="96" width="240" height="34" fill="#1E1B4B" opacity="0.35" />
          <line x1="12" y1="108" x2="48" y2="108" stroke="#7CE8FF" strokeWidth="4" strokeLinecap="round" />
          <line x1="78" y1="108" x2="120" y2="108" stroke="#7CE8FF" strokeWidth="4" strokeLinecap="round" />
          <line x1="150" y1="108" x2="195" y2="108" stroke="#7CE8FF" strokeWidth="4" strokeLinecap="round" />
          {/* Robot hero */}
          <g transform="translate(46, 30)">
            <line x1="25" y1="-6" x2="25" y2="4" stroke="#1E1B4B" strokeWidth="4" />
            <circle cx="25" cy="-8" r="5" fill="#FFD166" stroke="#1E1B4B" strokeWidth="2.5" />
            <rect x="7" y="4" width="36" height="28" rx="9" fill="#E0F7FF" stroke="#1E1B4B" strokeWidth="3" />
            <rect x="12" y="11" width="26" height="12" rx="4" fill="#1E1B4B" />
            <circle cx="19" cy="17" r="3" fill="#00F5D4" />
            <circle cx="31" cy="17" r="3" fill="#00F5D4" />
            <rect x="13" y="34" width="24" height="24" rx="6" fill="#00B8D9" stroke="#1E1B4B" strokeWidth="3" />
            <path d="M16 58L8 70M34 58L44 66" stroke="#1E1B4B" strokeWidth="5" strokeLinecap="round" />
          </g>
          {/* Obstacle */}
          <polygon points="148,96 164,62 180,96" fill="#FF3D81" stroke="#1E1B4B" strokeWidth="3" strokeLinejoin="round" />
          {/* Battery */}
          <g transform="translate(188, 42) rotate(-12)">
            <rect x="0" y="6" width="24" height="32" rx="5" fill="#00F5D4" stroke="#1E1B4B" strokeWidth="2.5" />
            <rect x="7" y="1" width="10" height="5" rx="2" fill="#FFD166" stroke="#1E1B4B" strokeWidth="2" />
            <path d="M13 13L7 23H12L10 31L17 20H12L13 13Z" fill="#1E1B4B" />
          </g>
        </svg>
      );

    case 'ghilli-kabaddi':
      return (
        <svg viewBox="0 0 240 130" className="game-illus-svg" aria-hidden="true">
          <defs>
            <linearGradient id="bg-ghilli" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF9A3C" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
          </defs>
          <rect width="240" height="130" rx="18" fill="url(#bg-ghilli)" />
          <rect x="20" y="20" width="200" height="90" rx="10" fill="#FDBA74" stroke="#FFF8E7" strokeWidth="3" />
          <line x1="120" y1="20" x2="120" y2="110" stroke="#FFF8E7" strokeWidth="3" />
          <rect x="176" y="23" width="41" height="84" rx="7" fill="#10B981" opacity="0.7" />
          {/* Raider */}
          <circle cx="62" cy="65" r="14" fill="#1E1B4B" stroke="#FFF8E7" strokeWidth="3" />
          <circle cx="62" cy="65" r="6" fill="#00F5D4" />
          {/* Motion lines */}
          <path d="M28 58H42M24 66H40M30 74H42" stroke="#FFF8E7" strokeWidth="3" strokeLinecap="round" />
          {/* Defenders */}
          <circle cx="142" cy="44" r="12" fill="#FF3D81" stroke="#1E1B4B" strokeWidth="3" />
          <circle cx="148" cy="86" r="12" fill="#FF3D81" stroke="#1E1B4B" strokeWidth="3" />
          {/* Flag in raid zone */}
          <path d="M196 42L210 49L196 56Z" fill="#FFD166" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="196" y1="42" x2="196" y2="86" stroke="#1E1B4B" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'festival-fireworks':
      return (
        <svg viewBox="0 0 240 130" className="game-illus-svg" aria-hidden="true">
          <defs>
            <linearGradient id="bg-fw" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF3D81" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <rect width="240" height="130" rx="18" fill="url(#bg-fw)" />
          {/* Burst 1 */}
          <g transform="translate(74, 52)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line
                key={a}
                x1="0"
                y1="-10"
                x2="0"
                y2="-28"
                stroke="#FFD166"
                strokeWidth="4"
                strokeLinecap="round"
                transform={`rotate(${a})`}
              />
            ))}
            <circle cx="0" cy="0" r="8" fill="#FFF8E7" />
          </g>
          {/* Burst 2 */}
          <g transform="translate(170, 46)">
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line
                key={a}
                x1="0"
                y1="-8"
                x2="0"
                y2="-24"
                stroke="#00F5D4"
                strokeWidth="4"
                strokeLinecap="round"
                transform={`rotate(${a})`}
              />
            ))}
            <circle cx="0" cy="0" r="7" fill="#FFD166" />
          </g>
          {/* Rocket */}
          <g transform="translate(120, 80) rotate(-32)">
            <rect x="-8" y="-12" width="16" height="30" rx="4" fill="#FFF8E7" stroke="#1E1B4B" strokeWidth="2.5" />
            <polygon points="-11,-12 0,-28 11,-12" fill="#FF9F1C" stroke="#1E1B4B" strokeWidth="2.5" />
            <rect x="-8" y="4" width="16" height="6" fill="#FF3D81" />
          </g>
          <path d="M36 96L41 106L52 108L44 115L46 125L36 120L26 125L28 115L20 108L31 106Z" fill="#FFD166" />
        </svg>
      );

    case 'chola-quest':
      return (
        <svg viewBox="0 0 240 130" className="game-illus-svg" aria-hidden="true">
          <defs>
            <linearGradient id="bg-chola" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <rect width="240" height="130" rx="18" fill="url(#bg-chola)" />
          {/* Palace maze tiles */}
          <rect x="28" y="20" width="184" height="90" rx="10" fill="#78350F" opacity="0.28" />
          <rect x="36" y="28" width="24" height="74" rx="4" fill="#92400E" />
          <rect x="36" y="28" width="90" height="18" rx="4" fill="#92400E" />
          <rect x="148" y="28" width="56" height="18" rx="4" fill="#92400E" />
          <rect x="180" y="28" width="24" height="50" rx="4" fill="#92400E" />
          {/* Golden Crown */}
          <g transform="translate(88, 52)">
            <path d="M6 34L4 12L18 22L28 4L38 22L52 12L50 34H6Z" fill="#FFF3B0" stroke="#1E1B4B" strokeWidth="3" strokeLinejoin="round" />
            <rect x="6" y="34" width="44" height="8" rx="3" fill="#F59E0B" stroke="#1E1B4B" strokeWidth="3" />
          </g>
          {/* Key */}
          <g transform="translate(154, 62)">
            <circle cx="10" cy="10" r="8" fill="#00F5D4" stroke="#1E1B4B" strokeWidth="2.5" />
            <rect x="17" y="7" width="20" height="6" rx="2" fill="#00F5D4" stroke="#1E1B4B" strokeWidth="2.5" />
            <rect x="29" y="13" width="5" height="6" fill="#00F5D4" stroke="#1E1B4B" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'mersal-match':
      return (
        <svg viewBox="0 0 240 130" className="game-illus-svg" aria-hidden="true">
          <defs>
            <linearGradient id="bg-mersal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <rect width="240" height="130" rx="18" fill="url(#bg-mersal)" />
          {/* Match-3 grid */}
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const colors = ['#FF3D81', '#FFD166', '#00F5D4', '#FF9F1C'];
              const fill = colors[(r + c) % colors.length];
              return (
                <rect
                  key={`${r}-${c}`}
                  x={52 + c * 36}
                  y={16 + r * 34}
                  width="30"
                  height="28"
                  rx="8"
                  fill={fill}
                  stroke="#1E1B4B"
                  strokeWidth="2.5"
                />
              );
            })
          )}
          {/* Sparkle highlight */}
          <path d="M120 8L124 20L136 24L124 28L120 40L116 28L104 24L116 20Z" fill="#FFFDF0" stroke="#1E1B4B" strokeWidth="2" />
        </svg>
      );

    case 'master-dash':
      return (
        <svg viewBox="0 0 240 130" className="game-illus-svg" aria-hidden="true">
          <defs>
            <linearGradient id="bg-master" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <rect width="240" height="130" rx="18" fill="url(#bg-master)" />
          <rect x="0" y="96" width="240" height="34" fill="#0F766E" />
          {/* Campus pillars */}
          <rect x="24" y="42" width="16" height="54" fill="#FFF8E7" opacity="0.45" />
          <rect x="50" y="42" width="16" height="54" fill="#FFF8E7" opacity="0.45" />
          <polygon points="16,42 45,20 74,42" fill="#FFF8E7" opacity="0.6" />
          {/* Runner */}
          <circle cx="110" cy="48" r="10" fill="#FFD166" stroke="#1E1B4B" strokeWidth="3" />
          <path d="M108 58L102 78M108 62L124 68M102 78L90 92M102 78L116 88" stroke="#1E1B4B" strokeWidth="6" strokeLinecap="round" />
          {/* Checkpoint Flag */}
          <line x1="178" y1="36" x2="178" y2="96" stroke="#1E1B4B" strokeWidth="4" />
          <path d="M178 36H212L204 49L212 62H178V36Z" fill="#FF3D81" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Collectible badge */}
          <circle cx="146" cy="42" r="9" fill="#FFD166" stroke="#1E1B4B" strokeWidth="2.5" />
        </svg>
      );

    case 'jailer-escape':
      return (
        <svg viewBox="0 0 240 130" className="game-illus-svg" aria-hidden="true">
          <defs>
            <linearGradient id="bg-jailer" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <rect width="240" height="130" rx="18" fill="url(#bg-jailer)" />
          {/* Cell bars */}
          {[46, 76, 106, 136, 166, 196].map((x) => (
            <rect key={x} x={x} y="12" width="7" height="106" rx="3" fill="#CBD5E1" stroke="#1E1B4B" strokeWidth="2" />
          ))}
          {/* Big golden padlock */}
          <g transform="translate(88, 34)">
            <path d="M14 28V18C14 8 50 8 50 18V28" stroke="#FFD166" strokeWidth="8" fill="none" strokeLinecap="round" />
            <rect x="6" y="28" width="52" height="44" rx="10" fill="#FFD166" stroke="#1E1B4B" strokeWidth="3.5" />
            <circle cx="32" cy="48" r="6" fill="#1E1B4B" />
            <rect x="29" y="50" width="6" height="12" rx="2" fill="#1E1B4B" />
          </g>
        </svg>
      );

    case 'anniyan-switch':
      return (
        <svg viewBox="0 0 240 130" className="game-illus-svg" aria-hidden="true">
          <defs>
            <linearGradient id="bg-anniyan" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <rect width="240" height="130" rx="18" fill="url(#bg-anniyan)" />
          {/* 3 colour-coded gates */}
          <rect x="34" y="26" width="44" height="78" rx="10" fill="#3B82F6" stroke="#1E1B4B" strokeWidth="3" />
          <circle cx="56" cy="54" r="10" fill="#DBEAFE" />
          <rect x="98" y="26" width="44" height="78" rx="10" fill="#FFD166" stroke="#1E1B4B" strokeWidth="3" />
          <polygon points="120,42 132,64 108,64" fill="#1E1B4B" />
          <rect x="162" y="26" width="44" height="78" rx="10" fill="#FF3D81" stroke="#1E1B4B" strokeWidth="3" />
          <path d="M174 44L194 64M194 44L174 64" stroke="#FFF8E7" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
  }
};
