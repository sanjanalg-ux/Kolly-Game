import React from 'react';

interface StickerProps {
  className?: string;
  size?: number;
}

export const RobotSticker: React.FC<StickerProps> = ({ className = '', size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="29" y="5" width="6" height="9" rx="3" fill="#00B8D9" />
    <circle cx="32" cy="5" r="4" fill="#FFD166" stroke="#1E1B4B" strokeWidth="2.5" />
    <rect x="13" y="15" width="38" height="30" rx="10" fill="#7CE8FF" stroke="#1E1B4B" strokeWidth="3" />
    <rect x="19" y="22" width="26" height="14" rx="5" fill="#1E1B4B" />
    <circle cx="26" cy="29" r="3.5" fill="#00F5D4" />
    <circle cx="38" cy="29" r="3.5" fill="#00F5D4" />
    <rect x="25" y="40" width="14" height="3" rx="1.5" fill="#1E1B4B" />
    <rect x="7" y="24" width="6" height="12" rx="3" fill="#FF3D81" stroke="#1E1B4B" strokeWidth="2.5" />
    <rect x="51" y="24" width="6" height="12" rx="3" fill="#FF3D81" stroke="#1E1B4B" strokeWidth="2.5" />
    <rect x="20" y="45" width="24" height="13" rx="5" fill="#FF9F1C" stroke="#1E1B4B" strokeWidth="3" />
    <circle cx="32" cy="51.5" r="3" fill="#FFF8E7" />
  </svg>
);

export const SunglassesSticker: React.FC<StickerProps> = ({ className = '', size = 56 }) => (
  <svg width={size} height={size * 0.55} viewBox="0 0 80 44" fill="none" className={className} aria-hidden="true">
    <path d="M5 10H75" stroke="#1E1B4B" strokeWidth="4" strokeLinecap="round" />
    <rect x="8" y="8" width="28" height="24" rx="9" fill="#1E1B4B" stroke="#FF3D81" strokeWidth="3" />
    <rect x="44" y="8" width="28" height="24" rx="9" fill="#1E1B4B" stroke="#FF3D81" strokeWidth="3" />
    <path d="M14 14L22 24" stroke="#FFD166" strokeWidth="3" strokeLinecap="round" />
    <path d="M50 14L58 24" stroke="#00F5D4" strokeWidth="3" strokeLinecap="round" />
    <path d="M36 16C38 13 42 13 44 16" stroke="#1E1B4B" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

export const CrownSticker: React.FC<StickerProps> = ({ className = '', size = 50 }) => (
  <svg width={size} height={size * 0.85} viewBox="0 0 64 54" fill="none" className={className} aria-hidden="true">
    <path
      d="M8 42L5 16L20 27L32 8L44 27L59 16L56 42H8Z"
      fill="#FFD166"
      stroke="#1E1B4B"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <rect x="8" y="42" width="48" height="8" rx="4" fill="#F59E0B" stroke="#1E1B4B" strokeWidth="3" />
    <circle cx="32" cy="33" r="4" fill="#FF3D81" stroke="#1E1B4B" strokeWidth="2" />
    <circle cx="19" cy="35" r="3" fill="#00B8D9" />
    <circle cx="45" cy="35" r="3" fill="#00B8D9" />
  </svg>
);

export const KabaddiSticker: React.FC<StickerProps> = ({ className = '', size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="14" width="52" height="36" rx="8" fill="#FF8C42" stroke="#1E1B4B" strokeWidth="3" />
    <line x1="32" y1="14" x2="32" y2="50" stroke="#FFF8E7" strokeWidth="3.5" />
    <rect x="10" y="18" width="12" height="28" rx="3" fill="#14B8A6" opacity="0.85" />
    <rect x="42" y="18" width="12" height="28" rx="3" fill="#FFD166" opacity="0.85" />
    <circle cx="32" cy="32" r="7" fill="#FFF8E7" stroke="#1E1B4B" strokeWidth="2.5" />
    <path d="M29 32L35 32M32 29L32 35" stroke="#FF3D81" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const FilmReelSticker: React.FC<StickerProps> = ({ className = '', size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <circle cx="32" cy="32" r="24" fill="#8B5CF6" stroke="#1E1B4B" strokeWidth="3" />
    <circle cx="32" cy="32" r="17" fill="#EDE9FE" stroke="#1E1B4B" strokeWidth="2" />
    <circle cx="32" cy="19" r="4.5" fill="#1E1B4B" />
    <circle cx="32" cy="45" r="4.5" fill="#1E1B4B" />
    <circle cx="19" cy="32" r="4.5" fill="#1E1B4B" />
    <circle cx="45" cy="32" r="4.5" fill="#1E1B4B" />
    <circle cx="32" cy="32" r="5" fill="#FF3D81" stroke="#1E1B4B" strokeWidth="2" />
  </svg>
);

export const PopcornSticker: React.FC<StickerProps> = ({ className = '', size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <circle cx="22" cy="22" r="8" fill="#FFF3B0" stroke="#1E1B4B" strokeWidth="2.5" />
    <circle cx="32" cy="16" r="9" fill="#FFFDF0" stroke="#1E1B4B" strokeWidth="2.5" />
    <circle cx="43" cy="22" r="8" fill="#FFE66D" stroke="#1E1B4B" strokeWidth="2.5" />
    <path d="M14 26H50L45 56H19L14 26Z" fill="#FF3D81" stroke="#1E1B4B" strokeWidth="3" strokeLinejoin="round" />
    <path d="M25 26L27 56" stroke="#FFF8E7" strokeWidth="4" />
    <path d="M39 26L37 56" stroke="#FFF8E7" strokeWidth="4" />
  </svg>
);

export const StarSticker: React.FC<StickerProps & { color?: string }> = ({
  className = '',
  size = 40,
  color = '#FFD166',
}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 6L39.6 21.5L56.7 24L44.3 36.1L47.2 53.2L32 45.2L16.8 53.2L19.7 36.1L7.3 24L24.4 21.5L32 6Z"
      fill={color}
      stroke="#1E1B4B"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <circle cx="27" cy="28" r="2.2" fill="#FFFDF0" />
  </svg>
);

export const TicketSticker: React.FC<StickerProps> = ({ className = '', size = 56 }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 80 50" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 12C6 8.686 8.686 6 12 6H68C71.314 6 74 8.686 74 12V19C70.686 19 68 21.686 68 25C68 28.314 70.686 31 74 31V38C74 41.314 71.314 44 68 44H12C8.686 44 6 41.314 6 38V31C9.314 31 12 28.314 12 25C12 21.686 9.314 19 6 19V12Z"
      fill="#00D2B8"
      stroke="#1E1B4B"
      strokeWidth="3"
    />
    <line x1="25" y1="8" x2="25" y2="42" stroke="#1E1B4B" strokeWidth="2.5" strokeDasharray="4 4" />
    <path
      d="M49 16L51.5 21.2L57.2 22L53.1 26L54.1 31.7L49 29L43.9 31.7L44.9 26L40.8 22L46.5 21.2L49 16Z"
      fill="#FFD166"
      stroke="#1E1B4B"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);
