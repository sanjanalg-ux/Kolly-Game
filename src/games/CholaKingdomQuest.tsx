import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameComponentProps } from '../types/game';
import { playSfx } from '../utils/sound';

// Legend: # wall, . floor, P player, K key, D locked door, T treasure, E exit
const LEVELS: string[][] = [
  [
    '#########',
    '#P..#..T#',
    '#.#.#.#.#',
    '#K#...#D#',
    '#.##.##.#',
    '#...T..E#',
    '#########',
  ],
  [
    '###########',
    '#P..#K.#.T#',
    '#.#.#.##.##',
    '#.#...D...#',
    '#.###.###.#',
    '#T..#...K.#',
    '###.#.###.#',
    '#..D..#..E#',
    '###########',
  ],
];

interface Pos {
  r: number;
  c: number;
}

function parseLevel(layout: string[]) {
  const grid = layout.map((row) => row.split(''));
  let start: Pos = { r: 1, c: 1 };
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === 'P') {
        start = { r, c };
        grid[r][c] = '.';
      }
    }
  }
  return { grid, start };
}

export const CholaKingdomQuest: React.FC<GameComponentProps> = ({
  onScoreUpdate,
  onGameEnd,
  soundEnabled,
}) => {
  const [levelIdx, setLevelIdx] = useState(0);
  const [grid, setGrid] = useState<string[][]>(() => parseLevel(LEVELS[0]).grid);
  const [player, setPlayer] = useState<Pos>(() => parseLevel(LEVELS[0]).start);
  const [keys, setKeys] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState('Find the Brass Key to unlock the Royal Door!');

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const endedRef = useRef(false);
  const onScoreRef = useRef(onScoreUpdate);
  onScoreRef.current = onScoreUpdate;
  const onEndRef = useRef(onGameEnd);
  onEndRef.current = onGameEnd;

  const tryMove = useCallback(
    (dr: number, dc: number) => {
      if (endedRef.current) return;
      const nr = player.r + dr;
      const nc = player.c + dc;
      if (nr < 0 || nr >= grid.length || nc < 0 || nc >= grid[0].length) return;
      const cell = grid[nr][nc];
      if (cell === '#') return;

      if (cell === 'D') {
        if (keys <= 0) {
          setMsg('Locked Door! Collect a Brass Key first.');
          playSfx('hit', soundRef.current);
          return;
        }
        const nextGrid = grid.map((row) => [...row]);
        nextGrid[nr][nc] = '.';
        setGrid(nextGrid);
        setKeys((k) => k - 1);
        setPlayer({ r: nr, c: nc });
        const ns = score + 40;
        setScore(ns);
        onScoreRef.current(ns);
        setMsg('Royal Door unlocked! Onward!');
        playSfx('unlock', soundRef.current);
        return;
      }

      if (cell === 'K') {
        const nextGrid = grid.map((row) => [...row]);
        nextGrid[nr][nc] = '.';
        setGrid(nextGrid);
        setKeys((k) => k + 1);
        setPlayer({ r: nr, c: nc });
        const ns = score + 30;
        setScore(ns);
        onScoreRef.current(ns);
        setMsg('Picked up a Brass Key!');
        playSfx('coin', soundRef.current);
        return;
      }

      if (cell === 'T') {
        const nextGrid = grid.map((row) => [...row]);
        nextGrid[nr][nc] = '.';
        setGrid(nextGrid);
        setPlayer({ r: nr, c: nc });
        const ns = score + 60;
        setScore(ns);
        onScoreRef.current(ns);
        setMsg('Royal Treasure claimed (+60)!');
        playSfx('match', soundRef.current);
        return;
      }

      if (cell === 'E') {
        const ns = score + 100;
        setScore(ns);
        onScoreRef.current(ns);
        if (levelIdx + 1 < LEVELS.length) {
          const next = levelIdx + 1;
          const parsed = parseLevel(LEVELS[next]);
          setLevelIdx(next);
          setGrid(parsed.grid);
          setPlayer(parsed.start);
          setKeys(0);
          setMsg('Stage 2: Deeper inside the Chola Palace!');
          playSfx('unlock', soundRef.current);
        } else {
          endedRef.current = true;
          playSfx('win', soundRef.current);
          onEndRef.current({
            score: ns,
            won: true,
            detail: 'You conquered the Chola Palace maze with royal glory!',
          });
        }
        return;
      }

      setPlayer({ r: nr, c: nc });
    },
    [grid, keys, levelIdx, player, score]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        tryMove(-1, 0);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        tryMove(1, 0);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        tryMove(0, -1);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        tryMove(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tryMove]);

  return (
    <div className="game-stage">
      <div className="game-hud-bar">
        <span className="hud-pill">Palace: <strong>{levelIdx + 1}/{LEVELS.length}</strong></span>
        <span className="hud-pill">Keys: <strong>{keys}</strong></span>
        <span className="hud-pill">Treasure: <strong>{score}</strong></span>
      </div>
      <p className="game-status-note">{msg}</p>
      <div
        className="maze-grid"
        style={{ gridTemplateColumns: `repeat(${grid[0].length}, minmax(26px, 42px))` }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const isPlayer = player.r === r && player.c === c;
            let content = '';
            let cls = 'maze-floor';
            if (cell === '#') cls = 'maze-wall';
            else if (cell === 'K') {
              cls = 'maze-item';
              content = '🔑';
            } else if (cell === 'D') {
              cls = 'maze-door';
              content = '🔒';
            } else if (cell === 'T') {
              cls = 'maze-item';
              content = '👑';
            } else if (cell === 'E') {
              cls = 'maze-exit';
              content = '🚪';
            }
            if (isPlayer) content = '🧭';
            return (
              <div key={`${r}-${c}`} className={`maze-cell ${cls} ${isPlayer ? 'maze-player' : ''}`}>
                {content}
              </div>
            );
          })
        )}
      </div>
      <div className="dpad" aria-label="Maze controls">
        <div />
        <button type="button" className="dpad-btn" onClick={() => tryMove(-1, 0)} aria-label="Up">▲</button>
        <div />
        <button type="button" className="dpad-btn" onClick={() => tryMove(0, -1)} aria-label="Left">◄</button>
        <button type="button" className="dpad-btn" onClick={() => tryMove(1, 0)} aria-label="Down">▼</button>
        <button type="button" className="dpad-btn" onClick={() => tryMove(0, 1)} aria-label="Right">►</button>
      </div>
    </div>
  );
};
