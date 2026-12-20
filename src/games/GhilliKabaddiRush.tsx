import React, { useEffect, useRef, useState } from 'react';
import { GameComponentProps } from '../types/game';
import { playSfx } from '../utils/sound';

interface Defender {
  x: number;
  y: number;
  vx: number;
  vy: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

const W = 640;
const H = 360;
const PLAYER_R = 16;
const DEF_R = 16;
const HOME_X = 96;
const RAID_X = 540;

export const GhilliKabaddiRush: React.FC<GameComponentProps> = ({
  onScoreUpdate,
  onGameEnd,
  soundEnabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const touchDirRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const onScoreRef = useRef(onScoreUpdate);
  onScoreRef.current = onScoreUpdate;
  const onEndRef = useRef(onGameEnd);
  onEndRef.current = onGameEnd;

  const [hud, setHud] = useState({ score: 0, round: 1, timer: 18, phase: 'RAID' });

  const makeDefenders = (round: number): Defender[] => {
    const spd = 110 + (round - 1) * 35;
    const list: Defender[] = [
      { x: 250, y: 100, vx: 0, vy: spd, minX: 250, maxX: 250, minY: 42, maxY: H - 42 },
      { x: 370, y: 240, vx: 0, vy: -spd * 1.1, minX: 370, maxX: 370, minY: 42, maxY: H - 42 },
      { x: 475, y: 160, vx: 0, vy: spd * 0.95, minX: 475, maxX: 475, minY: 42, maxY: H - 42 },
    ];
    if (round >= 2) {
      list.push({ x: 310, y: 180, vx: spd * 0.85, vy: 0, minX: 165, maxX: 490, minY: 180, maxY: 180 });
    }
    return list;
  };

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keysRef.current[e.code] = true;
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const onBlur = () => {
      keysRef.current = {};
      touchDirRef.current = { dx: 0, dy: 0 };
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = {
      running: true,
      px: 52,
      py: H / 2,
      taggedRaidZone: false,
      round: 1,
      score: 0,
      timer: 18,
      defenders: makeDefenders(1),
      lastTime: performance.now(),
      uiTick: 0,
    };

    const draw = () => {
      // Court bg
      ctx.fillStyle = '#FED7AA';
      ctx.fillRect(0, 0, W, H);

      // Court border
      ctx.strokeStyle = '#FFF8E7';
      ctx.lineWidth = 6;
      ctx.strokeRect(14, 14, W - 28, H - 28);

      // Home zone
      ctx.fillStyle = state.taggedRaidZone ? 'rgba(20, 184, 166, 0.35)' : 'rgba(59, 130, 246, 0.18)';
      ctx.fillRect(17, 17, HOME_X - 17, H - 34);

      // Raid scoring zone
      ctx.fillStyle = state.taggedRaidZone ? 'rgba(255, 255, 255, 0.18)' : 'rgba(16, 185, 129, 0.38)';
      ctx.fillRect(RAID_X, 17, W - 17 - RAID_X, H - 34);

      // Center line
      ctx.strokeStyle = '#FFF8E7';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W / 2, 17);
      ctx.lineTo(W / 2, H - 17);
      ctx.stroke();

      // Zone labels
      ctx.fillStyle = '#1E1B4B';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOME', 56, 38);
      ctx.fillText('RAID', 582, 38);
      ctx.fillText('ZONE', 582, 54);

      // Target arrow hint
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillStyle = state.taggedRaidZone ? '#0D7369' : '#166534';
      ctx.fillText(
        state.taggedRaidZone ? '⬅ RACE BACK HOME!' : 'REACH RAID ZONE ➡',
        W / 2,
        H - 26
      );

      // Defenders
      for (const d of state.defenders) {
        ctx.fillStyle = '#FF3D81';
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(d.x, d.y, DEF_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF8E7';
        ctx.beginPath();
        ctx.arc(d.x - 5, d.y - 3, 2.5, 0, Math.PI * 2);
        ctx.arc(d.x + 5, d.y - 3, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Player
      ctx.fillStyle = state.taggedRaidZone ? '#14B8A6' : '#1E1B4B';
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(state.px, state.py, PLAYER_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF8E7';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.fillText('YOU', state.px, state.py + 3.5);
    };

    const tick = (now: number) => {
      if (!state.running) return;
      const dt = Math.min(0.05, (now - state.lastTime) / 1000);
      state.lastTime = now;

      state.timer -= dt;
      if (state.timer <= 0) {
        state.running = false;
        draw();
        playSfx('lose', soundRef.current);
        onEndRef.current({
          score: state.score,
          won: state.round > 3,
          detail: `Time up on Round ${state.round}!`,
        });
        return;
      }

      // Move player
      let dx = touchDirRef.current.dx;
      let dy = touchDirRef.current.dy;
      const k = keysRef.current;
      if (k.ArrowLeft || k.KeyA) dx -= 1;
      if (k.ArrowRight || k.KeyD) dx += 1;
      if (k.ArrowUp || k.KeyW) dy -= 1;
      if (k.ArrowDown || k.KeyS) dy += 1;
      const len = Math.hypot(dx, dy);
      if (len > 0) {
        dx /= len;
        dy /= len;
      }
      const pSpeed = 230;
      state.px = Math.max(26 + PLAYER_R, Math.min(W - 26 - PLAYER_R, state.px + dx * pSpeed * dt));
      state.py = Math.max(26 + PLAYER_R, Math.min(H - 26 - PLAYER_R, state.py + dy * pSpeed * dt));

      // Check Raid Zone touch
      if (!state.taggedRaidZone && state.px >= RAID_X + 6) {
        state.taggedRaidZone = true;
        state.score += 50;
        onScoreRef.current(state.score);
        playSfx('coin', soundRef.current);
      }

      // Check return home
      if (state.taggedRaidZone && state.px <= HOME_X - 8) {
        const timeBonus = Math.ceil(state.timer) * 5;
        state.score += 100 + timeBonus;
        onScoreRef.current(state.score);
        playSfx('win', soundRef.current);
        if (state.round >= 3) {
          state.running = false;
          draw();
          onEndRef.current({
            score: state.score,
            won: true,
            detail: 'All 3 Kabaddi raids completed like a champion!',
          });
          return;
        }
        state.round += 1;
        state.taggedRaidZone = false;
        state.timer = Math.max(14, 19 - state.round);
        state.px = 52;
        state.py = H / 2;
        state.defenders = makeDefenders(state.round);
        state.uiTick = 0.1;
      }

      // Move defenders & check collision
      for (const d of state.defenders) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y <= d.minY || d.y >= d.maxY) {
          d.vy *= -1;
          d.y = Math.max(d.minY, Math.min(d.maxY, d.y));
        }
        if (d.x <= d.minX || d.x >= d.maxX) {
          d.vx *= -1;
          d.x = Math.max(d.minX, Math.min(d.maxX, d.x));
        }
        if (Math.hypot(state.px - d.x, state.py - d.y) < PLAYER_R + DEF_R - 4) {
          state.running = false;
          draw();
          playSfx('hit', soundRef.current);
          onEndRef.current({
            score: state.score,
            won: false,
            detail: `Tagged by a defender on Round ${state.round}!`,
          });
          return;
        }
      }

      state.uiTick += dt;
      if (state.uiTick >= 0.1) {
        state.uiTick = 0;
        setHud({
          score: state.score,
          round: state.round,
          timer: Math.max(0, Math.ceil(state.timer)),
          phase: state.taggedRaidZone ? 'RETURN HOME!' : 'REACH RAID ZONE',
        });
      }

      draw();
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      state.running = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const setDir = (dx: number, dy: number) => {
    touchDirRef.current = { dx, dy };
  };

  return (
    <div className="game-stage">
      <div className="game-hud-bar">
        <span className="hud-pill">Round: <strong>{hud.round}/3</strong></span>
        <span className="hud-pill">Points: <strong>{hud.score}</strong></span>
        <span className="hud-pill timer-pill">Time: <strong>{hud.timer}s</strong></span>
        <span className="hud-pill">{hud.phase}</span>
      </div>
      <div className="canvas-frame">
        <canvas ref={canvasRef} width={W} height={H} className="game-canvas" />
      </div>
      <div className="dpad" aria-label="Touch direction pad">
        <div />
        <button
          type="button"
          className="dpad-btn"
          onPointerDown={() => setDir(0, -1)}
          onPointerUp={() => setDir(0, 0)}
          onPointerLeave={() => setDir(0, 0)}
          onPointerCancel={() => setDir(0, 0)}
          aria-label="Move up"
        >▲</button>
        <div />
        <button
          type="button"
          className="dpad-btn"
          onPointerDown={() => setDir(-1, 0)}
          onPointerUp={() => setDir(0, 0)}
          onPointerLeave={() => setDir(0, 0)}
          onPointerCancel={() => setDir(0, 0)}
          aria-label="Move left"
        >◄</button>
        <button
          type="button"
          className="dpad-btn"
          onPointerDown={() => setDir(0, 1)}
          onPointerUp={() => setDir(0, 0)}
          onPointerLeave={() => setDir(0, 0)}
          onPointerCancel={() => setDir(0, 0)}
          aria-label="Move down"
        >▼</button>
        <button
          type="button"
          className="dpad-btn"
          onPointerDown={() => setDir(1, 0)}
          onPointerUp={() => setDir(0, 0)}
          onPointerLeave={() => setDir(0, 0)}
          onPointerCancel={() => setDir(0, 0)}
          aria-label="Move right"
        >►</button>
      </div>
    </div>
  );
};
