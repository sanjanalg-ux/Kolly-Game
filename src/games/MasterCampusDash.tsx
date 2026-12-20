import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameComponentProps } from '../types/game';
import { playSfx } from '../utils/sound';

const W = 680;
const H = 300;
const GROUND_Y = 248;
const FINISH_DIST = 1800;

interface WorldItem {
  x: number;
  kind: 'hurdle' | 'badge' | 'checkpoint';
  done?: boolean;
  label?: string;
}

function buildCourse(): WorldItem[] {
  return [
    { x: 380, kind: 'badge' },
    { x: 520, kind: 'hurdle' },
    { x: 700, kind: 'badge' },
    { x: 820, kind: 'checkpoint', label: 'CP1' },
    { x: 960, kind: 'hurdle' },
    { x: 1120, kind: 'badge' },
    { x: 1210, kind: 'hurdle' },
    { x: 1360, kind: 'checkpoint', label: 'CP2' },
    { x: 1500, kind: 'hurdle' },
    { x: 1640, kind: 'badge' },
    { x: 1710, kind: 'hurdle' },
  ];
}

export const MasterCampusDash: React.FC<GameComponentProps> = ({
  onScoreUpdate,
  onGameEnd,
  soundEnabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const onScoreRef = useRef(onScoreUpdate);
  onScoreRef.current = onScoreUpdate;
  const onEndRef = useRef(onGameEnd);
  onEndRef.current = onGameEnd;

  const stateRef = useRef({
    running: true,
    progress: 0,
    checkpointX: 0,
    playerY: GROUND_Y - 48,
    vy: 0,
    grounded: true,
    lives: 3,
    score: 0,
    invuln: 0,
    items: buildCourse(),
    lastTime: 0,
  });

  const [hud, setHud] = useState({ score: 0, lives: 3, pct: 0, cp: 'Start' });
  const lastHudRef = useRef({ score: 0, lives: 3, pct: 0, cp: 'Start' });

  const jump = useCallback(() => {
    const s = stateRef.current;
    if (!s.running) return;
    if (s.grounded) {
      s.vy = -530;
      s.grounded = false;
      playSfx('jump', soundRef.current);
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [jump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;
    s.lastTime = performance.now();

    const draw = () => {
      // Sky
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#CCFBF1');
      g.addColorStop(1, '#E0F2FE');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Campus buildings parallax
      const bOff = (s.progress * 0.25) % 220;
      ctx.fillStyle = 'rgba(20, 184, 166, 0.18)';
      for (let x = -bOff; x < W + 220; x += 220) {
        ctx.fillRect(x, 120, 110, GROUND_Y - 120);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fillRect(x + 18, 145, 20, 26);
        ctx.fillRect(x + 56, 145, 20, 26);
        ctx.fillStyle = 'rgba(20, 184, 166, 0.18)';
      }

      // Ground
      ctx.fillStyle = '#0F766E';
      ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
      ctx.fillStyle = '#FFD166';
      ctx.fillRect(0, GROUND_Y, W, 6);

      const playerScreenX = 110;

      // Finish arch
      const finishScreenX = playerScreenX + (FINISH_DIST - s.progress);
      if (finishScreenX < W + 80) {
        ctx.fillStyle = '#FF3D81';
        ctx.fillRect(finishScreenX, GROUND_Y - 110, 14, 110);
        ctx.fillRect(finishScreenX + 52, GROUND_Y - 110, 14, 110);
        ctx.fillStyle = '#FFD166';
        ctx.fillRect(finishScreenX - 6, GROUND_Y - 122, 78, 24);
        ctx.fillStyle = '#1E1B4B';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FINISH', finishScreenX + 33, GROUND_Y - 106);
      }

      // World items
      for (const item of s.items) {
        const sx = playerScreenX + (item.x - s.progress);
        if (sx < -60 || sx > W + 60) continue;

        if (item.kind === 'hurdle') {
          ctx.fillStyle = '#FF6B2B';
          ctx.strokeStyle = '#1E1B4B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(sx, GROUND_Y - 38, 30, 38, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFF8E7';
          ctx.fillRect(sx + 4, GROUND_Y - 26, 22, 6);
        } else if (item.kind === 'badge' && !item.done) {
          ctx.fillStyle = '#FFD166';
          ctx.strokeStyle = '#1E1B4B';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(sx + 12, GROUND_Y - 96, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#1E1B4B';
          ctx.font = 'bold 14px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('★', sx + 12, GROUND_Y - 91);
        } else if (item.kind === 'checkpoint') {
          ctx.fillStyle = '#1E1B4B';
          ctx.fillRect(sx, GROUND_Y - 82, 5, 82);
          ctx.fillStyle = item.done ? '#10B981' : '#3B82F6';
          ctx.beginPath();
          ctx.moveTo(sx + 5, GROUND_Y - 82);
          ctx.lineTo(sx + 42, GROUND_Y - 68);
          ctx.lineTo(sx + 5, GROUND_Y - 54);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFF8E7';
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.fillText(item.label ?? 'CP', sx + 18, GROUND_Y - 65);
        }
      }

      // Player
      ctx.save();
      if (s.invuln > 0 && Math.floor(s.invuln * 10) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.translate(playerScreenX, s.playerY);
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 3;
      ctx.fillStyle = '#FF3D81';
      ctx.beginPath();
      ctx.roundRect(4, 18, 24, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(16, 10, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Legs
      const swing = s.grounded ? Math.sin(s.progress * 0.08) * 6 : 4;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(11, 40);
      ctx.lineTo(11 + swing, 48);
      ctx.moveTo(21, 40);
      ctx.lineTo(21 - swing, 48);
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      if (!s.running) return;
      const dt = Math.min(0.05, (now - s.lastTime) / 1000);
      s.lastTime = now;

      if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);

      s.progress += 220 * dt;
      s.vy += 1450 * dt;
      s.playerY += s.vy * dt;
      if (s.playerY >= GROUND_Y - 48) {
        s.playerY = GROUND_Y - 48;
        s.vy = 0;
        s.grounded = true;
      }

      const px = s.progress;
      const py = s.playerY;

      for (const item of s.items) {
        if (item.kind === 'checkpoint' && !item.done && px >= item.x) {
          item.done = true;
          s.checkpointX = Math.max(0, item.x - 100);
          s.score += 50;
          onScoreRef.current(s.score);
          playSfx('unlock', soundRef.current);
        } else if (item.kind === 'badge' && !item.done) {
          if (Math.abs(px - item.x) < 26 && py < GROUND_Y - 68) {
            item.done = true;
            s.score += 40;
            onScoreRef.current(s.score);
            playSfx('coin', soundRef.current);
          }
        } else if (item.kind === 'hurdle' && s.invuln <= 0) {
          if (px + 22 > item.x && px < item.x + 26 && py + 44 > GROUND_Y - 36) {
            s.lives -= 1;
            playSfx('hit', soundRef.current);
            if (s.lives <= 0) {
              s.running = false;
              draw();
              onEndRef.current({
                score: s.score,
                won: false,
                detail: `Ran ${Math.floor((s.progress / FINISH_DIST) * 100)}% of the campus track!`,
              });
              return;
            }
            // Respawn at last checkpoint
            s.progress = s.checkpointX;
            s.invuln = 1.6;
            s.playerY = GROUND_Y - 48;
            s.vy = 0;
          }
        }
      }

      if (s.progress >= FINISH_DIST) {
        s.score += 150 + s.lives * 30;
        onScoreRef.current(s.score);
        s.running = false;
        draw();
        playSfx('win', soundRef.current);
        onEndRef.current({
          score: s.score,
          won: true,
          detail: `Crossed the Finish Arch with ${s.lives} lives left!`,
        });
        return;
      }

      const pct = Math.min(100, Math.floor((s.progress / FINISH_DIST) * 100));
      const cp = s.checkpointX >= 1200 ? 'CP2' : s.checkpointX >= 700 ? 'CP1' : 'Start';
      const lh = lastHudRef.current;
      if (lh.score !== s.score || lh.lives !== s.lives || lh.pct !== pct || lh.cp !== cp) {
        lastHudRef.current = { score: s.score, lives: s.lives, pct, cp };
        setHud({ score: s.score, lives: s.lives, pct, cp });
      }

      draw();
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
        <span className="hud-pill">Score: <strong>{hud.score}</strong></span>
        <span className="hud-pill">Lives: <strong>{'❤️'.repeat(hud.lives)}</strong></span>
        <span className="hud-pill">Checkpoint: <strong>{hud.cp}</strong></span>
        <span className="hud-pill">Track: <strong>{hud.pct}%</strong></span>
      </div>
      <div
        className="canvas-frame"
        onPointerDown={(e) => {
          e.preventDefault();
          jump();
        }}
      >
        <canvas ref={canvasRef} width={W} height={H} className="game-canvas" />
      </div>
      <div className="touch-action-row">
        <button type="button" className="btn btn-arcade btn-teal" onClick={jump}>
          Jump (Space / Tap)
        </button>
      </div>
    </div>
  );
};
