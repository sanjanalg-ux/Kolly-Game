import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameComponentProps } from '../types/game';
import { playSfx } from '../utils/sound';

const SIZE = 8;
const TILE_ICONS = ['🎬', '⭐', '💎', '🎭', '🎟️'];
const TILE_COLORS = ['#FF3D81', '#FFD166', '#00B8D9', '#8B5CF6', '#14B8A6'];

const LEVEL_TARGETS = [
  { target: 220, moves: 15 },
  { target: 460, moves: 18 },
  { target: 740, moves: 20 },
];

type Board = number[][];

function randomTile(): number {
  return Math.floor(Math.random() * TILE_ICONS.length);
}

function findMatches(board: Board): Set<string> {
  const matched = new Set<string>();
  // Horizontal
  for (let r = 0; r < SIZE; r++) {
    let run = 1;
    for (let c = 1; c <= SIZE; c++) {
      if (c < SIZE && board[r][c] !== -1 && board[r][c] === board[r][c - 1]) {
        run++;
      } else {
        if (run >= 3) {
          for (let k = c - run; k < c; k++) matched.add(`${r},${k}`);
        }
        run = 1;
      }
    }
  }
  // Vertical
  for (let c = 0; c < SIZE; c++) {
    let run = 1;
    for (let r = 1; r <= SIZE; r++) {
      if (r < SIZE && board[r][c] !== -1 && board[r][c] === board[r - 1][c]) {
        run++;
      } else {
        if (run >= 3) {
          for (let k = r - run; k < r; k++) matched.add(`${k},${c}`);
        }
        run = 1;
      }
    }
  }
  return matched;
}

function createCleanBoard(): Board {
  const b: Board = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => randomTile())
  );
  // Eliminate initial matches
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      while (
        (c >= 2 && b[r][c] === b[r][c - 1] && b[r][c] === b[r][c - 2]) ||
        (r >= 2 && b[r][c] === b[r - 1][c] && b[r][c] === b[r - 2][c])
      ) {
        b[r][c] = randomTile();
      }
    }
  }
  return b;
}

function collapseAndRefill(board: Board, matched: Set<string>): Board {
  const next: Board = board.map((row) => [...row]);
  matched.forEach((key) => {
    const [r, c] = key.split(',').map(Number);
    next[r][c] = -1;
  });
  for (let c = 0; c < SIZE; c++) {
    const colVals: number[] = [];
    for (let r = SIZE - 1; r >= 0; r--) {
      if (next[r][c] !== -1) colVals.push(next[r][c]);
    }
    while (colVals.length < SIZE) colVals.push(randomTile());
    for (let r = SIZE - 1; r >= 0; r--) {
      next[r][c] = colVals[SIZE - 1 - r];
    }
  }
  return next;
}

export const MersalMagicMatch: React.FC<GameComponentProps> = ({
  onScoreUpdate,
  onGameEnd,
  soundEnabled,
}) => {
  const [board, setBoard] = useState<Board>(() => createCleanBoard());
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [levelIdx, setLevelIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(LEVEL_TARGETS[0].moves);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Swap adjacent tiles to match 3 or more!');

  const timerRef = useRef<number | null>(null);
  const endedRef = useRef(false);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const onScoreRef = useRef(onScoreUpdate);
  onScoreRef.current = onScoreUpdate;
  const onEndRef = useRef(onGameEnd);
  onEndRef.current = onGameEnd;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const checkOutcome = useCallback(
    (finalScore: number, nextMoves: number, curLevel: number) => {
      const cfg = LEVEL_TARGETS[curLevel];
      if (finalScore >= cfg.target) {
        if (curLevel + 1 < LEVEL_TARGETS.length) {
          const nextLvl = curLevel + 1;
          setLevelIdx(nextLvl);
          setMovesLeft(LEVEL_TARGETS[nextLvl].moves);
          setBoard(createCleanBoard());
          setStatusMsg(`Level ${nextLvl + 1} unlocked! Target: ${LEVEL_TARGETS[nextLvl].target}`);
          playSfx('unlock', soundRef.current);
        } else {
          endedRef.current = true;
          playSfx('win', soundRef.current);
          onEndRef.current({
            score: finalScore,
            won: true,
            detail: 'All 3 magical levels cleared!',
          });
        }
      } else if (nextMoves <= 0) {
        endedRef.current = true;
        playSfx('lose', soundRef.current);
        onEndRef.current({
          score: finalScore,
          won: false,
          detail: `Out of moves on Level ${curLevel + 1} (${finalScore}/${cfg.target}).`,
        });
      }
      setBusy(false);
    },
    []
  );

  const runCascades = useCallback(
    (startBoard: Board, startScore: number, nextMoves: number, curLevel: number, combo = 1) => {
      const matches = findMatches(startBoard);
      if (matches.size === 0) {
        setBoard(startBoard);
        checkOutcome(startScore, nextMoves, curLevel);
        return;
      }
      const gained = matches.size * 10 * combo;
      const newScore = startScore + gained;
      setScore(newScore);
      onScoreRef.current(newScore);
      setStatusMsg(combo > 1 ? `Magic Cascade x${combo}! +${gained}` : `Matched ${matches.size}! +${gained}`);
      playSfx('match', soundRef.current);

      const refilled = collapseAndRefill(startBoard, matches);
      setBoard(refilled);

      timerRef.current = window.setTimeout(() => {
        runCascades(refilled, newScore, nextMoves, curLevel, combo + 1);
      }, 260);
    },
    [checkOutcome]
  );

  const handleTileClick = (r: number, c: number) => {
    if (busy || endedRef.current) return;
    if (!selected) {
      setSelected({ r, c });
      playSfx('tap', soundRef.current);
      return;
    }
    if (selected.r === r && selected.c === c) {
      setSelected(null);
      return;
    }
    const dist = Math.abs(selected.r - r) + Math.abs(selected.c - c);
    if (dist !== 1) {
      setSelected({ r, c });
      playSfx('tap', soundRef.current);
      return;
    }

    // Attempt adjacent swap
    const swapped = board.map((row) => [...row]);
    const tmp = swapped[selected.r][selected.c];
    swapped[selected.r][selected.c] = swapped[r][c];
    swapped[r][c] = tmp;

    const matches = findMatches(swapped);
    setSelected(null);

    if (matches.size === 0) {
      setStatusMsg('No match there — try a different swap!');
      playSfx('hit', soundRef.current);
      return;
    }

    const nextMoves = movesLeft - 1;
    setMovesLeft(nextMoves);
    setBusy(true);
    setBoard(swapped);
    runCascades(swapped, score, nextMoves, levelIdx, 1);
  };

  const cfg = LEVEL_TARGETS[levelIdx];

  return (
    <div className="game-stage">
      <div className="game-hud-bar">
        <span className="hud-pill">Level: <strong>{levelIdx + 1}/{LEVEL_TARGETS.length}</strong></span>
        <span className="hud-pill">Score: <strong>{score}/{cfg.target}</strong></span>
        <span className="hud-pill timer-pill">Moves: <strong>{movesLeft}</strong></span>
      </div>
      <p className="game-status-note">{statusMsg}</p>
      <div className="match-grid" role="grid" aria-label="Mersal Magic Match board">
        {board.map((row, r) =>
          row.map((tile, c) => {
            const isSel = selected?.r === r && selected?.c === c;
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                className={`match-tile ${isSel ? 'selected' : ''}`}
                style={{ backgroundColor: TILE_COLORS[tile] ?? '#E2E8F0' }}
                onClick={() => handleTileClick(r, c)}
                disabled={busy}
                aria-label={`Tile ${r + 1},${c + 1}`}
              >
                {TILE_ICONS[tile] ?? ''}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
