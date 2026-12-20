import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameComponentProps } from '../types/game';
import { playSfx } from '../utils/sound';

interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'cone' | 'drone';
}

interface Battery {
  x: number;
  y: number;
  collected: boolean;
}

const W = 680;
const H = 300;
const GROUND_Y = 248;

export const ChittiRobotRun: React.FC<GameComponentProps> = ({
  onScoreUpdate,
  onGameEnd,
  soundEnabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const stateRef = useRef<{
    running: boolean;
    playerY: number;
    playerVy: number;
    grounded: boolean;
    speed: number;
    distance: number;
    bonus: number;
    spawnTimer: number;
    batteryTimer: number;
    obstacles: Obstacle[];
    batteries: Battery[];
    lastTime: number;
    lastScoreReport: number;
  }>({
    running: true,
    playerY: GROUND_Y - 52,
    playerVy: 0,
    grounded: true,
    speed: 280,
    distance: 0,
    bonus: 0,
    spawnTimer: 1.0,
    batteryTimer: 0.7,
    obstacles: [],
    batteries: [],
    lastTime: 0,
    lastScoreReport: -1,
  });

  const [hud, setHud] = useState({ score: 0, batteries: 0, speed: 1 });
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const onScoreRef = useRef(onScoreUpdate);
  onScoreRef.current = onScoreUpdate;
  const onEndRef = useRef(onGameEnd);
  onEndRef.current = onGameEnd;

  const jump = useCallback(() => {
    const s = stateRef.current;
    if (!s.running) return;
    if (s.grounded) {
      s.playerVy = -540;
      s.grounded = false;
      playSfx('jump', soundRef.current);
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [jump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;
    s.lastTime = performance.now();

    const drawFrame = () => {
      // Sky gradient
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#E0F7FF');
      grad.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Background neon lab pillars
      ctx.fillStyle = 'rgba(0, 184, 217, 0.14)';
      const offset = (s.distance * 18) % 120;
      for (let x = -offset; x < W + 120; x += 120) {
        ctx.fillRect(x, 40, 26, GROUND_Y - 40);
        ctx.fillStyle = 'rgba(59, 130, 246, 0.12)';
        ctx.fillRect(x + 48, 86, 42, GROUND_Y - 86);
        ctx.fillStyle = 'rgba(0, 184, 217, 0.14)';
      }

      // Ground
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
      ctx.fillStyle = '#00F5D4';
      const dashOff = (s.distance * 60) % 70;
      for (let x = -dashOff; x < W + 70; x += 70) {
        ctx.fillRect(x, GROUND_Y + 12, 36, 6);
      }

      // Batteries
      for (const b of s.batteries) {
        if (b.collected) continue;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.fillStyle = '#00F5D4';
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(0, 5, 22, 26, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFD166';
        ctx.fillRect(6, 0, 10, 5);
        ctx.strokeRect(6, 0, 10, 5);
        ctx.fillStyle = '#1E1B4B';
        ctx.beginPath();
        ctx.moveTo(12, 10);
        ctx.lineTo(7, 19);
        ctx.lineTo(11, 19);
        ctx.lineTo(10, 27);
        ctx.lineTo(16, 17);
        ctx.lineTo(12, 17);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Obstacles
      for (const o of s.obstacles) {
        ctx.save();
        if (o.kind === 'cone') {
          ctx.fillStyle = '#FF3D81';
          ctx.strokeStyle = '#1E1B4B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(o.x, o.y + o.h);
          ctx.lineTo(o.x + o.w / 2, o.y);
          ctx.lineTo(o.x + o.w, o.y + o.h);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = '#8B5CF6';
          ctx.strokeStyle = '#1E1B4B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(o.x, o.y, o.w, o.h, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFD166';
          ctx.beginPath();
          ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Player Robot
      const px = 86;
      const py = s.playerY;
      ctx.save();
      ctx.translate(px, py);
      // Antenna
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(20, -10);
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(20, -12, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = '#E0F7FF';
      ctx.beginPath();
      ctx.roundRect(3, 0, 34, 24, 8);
      ctx.fill();
      ctx.stroke();
      // Visor
      ctx.fillStyle = '#1E1B4B';
      ctx.beginPath();
      ctx.roundRect(8, 6, 24, 11, 4);
      ctx.fill();
      ctx.fillStyle = '#00F5D4';
      ctx.beginPath();
      ctx.arc(15, 11.5, 3, 0, Math.PI * 2);
      ctx.arc(25, 11.5, 3, 0, Math.PI * 2);
      ctx.fill();
      // Body
      ctx.fillStyle = '#00B8D9';
      ctx.beginPath();
      ctx.roundRect(8, 25, 24, 20, 6);
      ctx.fill();
      ctx.stroke();
      // Legs
      const legSwing = s.grounded ? Math.sin(s.distance * 5) * 6 : 4;
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(14, 45);
      ctx.lineTo(14 + legSwing, 52);
      ctx.moveTo(26, 45);
      ctx.lineTo(26 - legSwing, 52);
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      if (!s.running) return;
      const dt = Math.min(0.05, (now - s.lastTime) / 1000);
      s.lastTime = now;

      // Speed increases gradually
      s.speed = Math.min(540, 280 + s.distance * 2.2);
      s.distance += dt * (s.speed / 60);

      // Gravity & player physics
      s.playerVy += 1500 * dt;
      s.playerY += s.playerVy * dt;
      if (s.playerY >= GROUND_Y - 52) {
        s.playerY = GROUND_Y - 52;
        s.playerVy = 0;
        s.grounded = true;
      }

      // Spawn obstacles
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0) {
        const isDrone = s.distance > 18 && Math.random() < 0.35;
        if (isDrone) {
          s.obstacles.push({ x: W + 20, y: GROUND_Y - 78, w: 38, h: 28, kind: 'drone' });
        } else {
          const h = 34 + Math.random() * 14;
          s.obstacles.push({ x: W + 20, y: GROUND_Y - h, w: 30, h, kind: 'cone' });
        }
        const minGap = Math.max(0.8, 1.55 - s.distance * 0.008);
        s.spawnTimer = minGap + Math.random() * 0.7;
      }

      // Spawn batteries
      s.batteryTimer -= dt;
      if (s.batteryTimer <= 0) {
        const high = Math.random() < 0.65;
        s.batteries.push({
          x: W + 20,
          y: high ? GROUND_Y - 125 : GROUND_Y - 62,
          collected: false,
        });
        s.batteryTimer = 1.4 + Math.random() * 1.1;
      }

      // Update obstacles & batteries
      for (const o of s.obstacles) o.x -= s.speed * dt;
      s.obstacles = s.obstacles.filter((o) => o.x + o.w > -20);

      for (const b of s.batteries) b.x -= s.speed * dt;
      s.batteries = s.batteries.filter((b) => !b.collected && b.x > -40);

      // Player hitbox (forgiving inner box)
      const px = 92;
      const py = s.playerY + 6;
      const pw = 28;
      const ph = 42;

      for (const b of s.batteries) {
        if (!b.collected && px < b.x + 22 && px + pw > b.x && py < b.y + 31 && py + ph > b.y) {
          b.collected = true;
          s.bonus += 25;
          playSfx('coin', soundRef.current);
        }
      }

      const totalScore = Math.floor(s.distance * 4) + s.bonus;
      if (totalScore !== s.lastScoreReport) {
        s.lastScoreReport = totalScore;
        onScoreRef.current(totalScore);
        setHud({
          score: totalScore,
          batteries: Math.floor(s.bonus / 25),
          speed: Number((s.speed / 280).toFixed(1)),
        });
      }

      for (const o of s.obstacles) {
        if (px < o.x + o.w - 4 && px + pw > o.x + 4 && py < o.y + o.h - 4 && py + ph > o.y + 4) {
          s.running = false;
          drawFrame();
          playSfx('hit', soundRef.current);
          onEndRef.current({
            score: totalScore,
            won: totalScore >= 300,
            detail: `Ran ${Math.floor(s.distance)}m and collected ${Math.floor(s.bonus / 25)} batteries!`,
          });
          return;
        }
      }

      drawFrame();
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      s.running = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="game-stage">
      <div className="game-hud-bar">
        <span className="hud-pill">Distance Score: <strong>{hud.score}</strong></span>
        <span className="hud-pill">Batteries: <strong>{hud.batteries}</strong></span>
        <span className="hud-pill">Speed: <strong>{hud.speed}x</strong></span>
      </div>
      <div
        className="canvas-frame"
        onPointerDown={(e) => {
          e.preventDefault();
          jump();
        }}
        role="application"
        aria-label="Chitti Robot Run game area"
      >
        <canvas ref={canvasRef} width={W} height={H} className="game-canvas" />
      </div>
      <div className="touch-action-row">
        <button type="button" className="btn btn-arcade btn-cyan" onClick={jump}>
          Jump (Space / Tap)
        </button>
      </div>
    </div>
  );
};
