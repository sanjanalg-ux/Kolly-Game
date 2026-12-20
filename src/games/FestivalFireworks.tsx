import React, { useEffect, useRef, useState } from 'react';
import { GameComponentProps } from '../types/game';
import { playSfx } from '../utils/sound';

type TargetKind = 'cracker' | 'star' | 'decoy';

interface Target {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: TargetKind;
  life: number;
}

interface Burst {
  id: number;
  x: number;
  y: number;
  label: string;
  color: string;
}

export const FestivalFireworks: React.FC<GameComponentProps> = ({
  onScoreUpdate,
  onGameEnd,
  soundEnabled,
}) => {
  const [targets, setTargets] = useState<Target[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);

  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);
  const hitsRef = useRef(0);
  const timeLeftRef = useRef(30);
  const burstTimersRef = useRef<number[]>([]);
  const endedRef = useRef(false);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const onScoreRef = useRef(onScoreUpdate);
  onScoreRef.current = onScoreUpdate;
  const onEndRef = useRef(onGameEnd);
  onEndRef.current = onGameEnd;

  useEffect(() => {
    endedRef.current = false;
    timeLeftRef.current = 30;
    scoreRef.current = 0;
    hitsRef.current = 0;

    const spawn = () => {
      const r = Math.random();
      const kind: TargetKind = r < 0.22 ? 'star' : r < 0.45 ? 'decoy' : 'cracker';
      const id = nextIdRef.current++;
      const t: Target = {
        id,
        x: 10 + Math.random() * 80,
        y: 14 + Math.random() * 72,
        vx: (Math.random() - 0.5) * 28,
        vy: (Math.random() - 0.5) * 22,
        kind,
        life: kind === 'star' ? 2.1 : 2.7,
      };
      setTargets((prev) => (prev.length >= 7 ? [...prev.slice(1), t] : [...prev, t]));
    };

    spawn();
    spawn();
    const spawnTimer = window.setInterval(spawn, 650);

    const moveTimer = window.setInterval(() => {
      setTargets((prev) =>
        prev
          .map((t) => {
            let nx = t.x + t.vx * 0.08;
            let ny = t.y + t.vy * 0.08;
            let nvx = t.vx;
            let nvy = t.vy;
            if (nx < 8 || nx > 92) {
              nvx = -nvx;
              nx = Math.max(8, Math.min(92, nx));
            }
            if (ny < 12 || ny > 88) {
              nvy = -nvy;
              ny = Math.max(12, Math.min(88, ny));
            }
            return { ...t, x: nx, y: ny, vx: nvx, vy: nvy, life: t.life - 0.08 };
          })
          .filter((t) => t.life > 0)
      );
    }, 80);

    const clockTimer = window.setInterval(() => {
      const nextTime = Math.max(0, timeLeftRef.current - 1);
      timeLeftRef.current = nextTime;
      setTimeLeft(nextTime);
      if (nextTime <= 0 && !endedRef.current) {
        endedRef.current = true;
        window.clearInterval(spawnTimer);
        window.clearInterval(moveTimer);
        window.clearInterval(clockTimer);
        const finalScore = scoreRef.current;
        playSfx(finalScore >= 120 ? 'win' : 'lose', soundRef.current);
        onEndRef.current({
          score: finalScore,
          won: finalScore >= 120,
          detail: `Popped ${hitsRef.current} festive targets in 30 seconds!`,
        });
      }
    }, 1000);

    return () => {
      window.clearInterval(spawnTimer);
      window.clearInterval(moveTimer);
      window.clearInterval(clockTimer);
      for (const tid of burstTimersRef.current) window.clearTimeout(tid);
      burstTimersRef.current = [];
    };
  }, []);

  const handleTap = (t: Target) => {
    if (endedRef.current) return;
    setTargets((prev) => prev.filter((item) => item.id !== t.id));

    let delta = 10;
    let color = '#FFD166';
    if (t.kind === 'star') {
      delta = 25;
      color = '#00F5D4';
      hitsRef.current += 1;
      playSfx('coin', soundRef.current);
    } else if (t.kind === 'decoy') {
      delta = -15;
      color = '#FF6B6B';
      playSfx('hit', soundRef.current);
    } else {
      hitsRef.current += 1;
      playSfx('tap', soundRef.current);
    }

    const next = Math.max(0, scoreRef.current + delta);
    scoreRef.current = next;
    setScore(next);
    setHits(hitsRef.current);
    onScoreRef.current(next);

    const burstId = nextIdRef.current++;
    setBursts((prev) => [
      ...prev,
      { id: burstId, x: t.x, y: t.y, label: delta > 0 ? `+${delta}` : `${delta}`, color },
    ]);
    const tid = window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
      burstTimersRef.current = burstTimersRef.current.filter((id) => id !== tid);
    }, 550);
    burstTimersRef.current.push(tid);
  };

  return (
    <div className="game-stage">
      <div className="game-hud-bar">
        <span className="hud-pill">Score: <strong>{score}</strong></span>
        <span className="hud-pill">Hits: <strong>{hits}</strong></span>
        <span className="hud-pill timer-pill">Time: <strong>{timeLeft}s</strong></span>
        <span className="hud-pill">Goal: <strong>120+</strong></span>
      </div>
      <div className="fireworks-sky" role="application" aria-label="Festival Fireworks sky arena">
        {targets.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`fw-target fw-${t.kind}`}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
            onPointerDown={(e) => {
              e.stopPropagation();
              handleTap(t);
            }}
            aria-label={t.kind === 'star' ? 'Bonus Star' : t.kind === 'decoy' ? 'Decoy avoid' : 'Firework target'}
          >
            {t.kind === 'star' ? '⭐' : t.kind === 'decoy' ? '💨' : '🎆'}
          </button>
        ))}
        {bursts.map((b) => (
          <span
            key={b.id}
            className="fw-burst"
            style={{ left: `${b.x}%`, top: `${b.y}%`, color: b.color }}
          >
            {b.label}
          </span>
        ))}
      </div>
      <div className="legend-row">
        <span>🎆 Rocket +10</span>
        <span>⭐ Star +25</span>
        <span>💨 Decoy -15</span>
      </div>
    </div>
  );
};
