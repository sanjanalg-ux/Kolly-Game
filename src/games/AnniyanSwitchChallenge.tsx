import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameComponentProps } from '../types/game';
import { playSfx } from '../utils/sound';

type Mode = 'calm' | 'turbo' | 'fury';

const W = 680;
const H = 320;
const GROUND_Y = 266;

const MODE_INFO: Record<Mode, { label: string; color: string; perk: string }> = {
  calm: { label: 'Calm (1)', color: '#3B82F6', perk: 'Spike Shield' },
  turbo: { label: 'Turbo (2)', color: '#F59E0B', perk: 'Super Jump' },
  fury: { label: 'Fury (3)', color: '#EC4899', perk: 'Smash Blocks' },
};

interface Gate {
  x: number;
  y: number;
  w: number;
  h: number;
  mode: Mode;
}

interface CrackedBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  smashed: boolean;
}

export const AnniyanSwitchChallenge: React.FC<GameComponentProps> = ({
  onScoreUpdate,
  onGameEnd,
  soundEnabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const touchRef = useRef({ left: false, right: false });
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const onScoreRef = useRef(onScoreUpdate);
  onScoreRef.current = onScoreUpdate;
  const onEndRef = useRef(onGameEnd);
  onEndRef.current = onGameEnd;

  const [mode, setMode] = useState<Mode>('calm');
  const modeRef = useRef<Mode>('calm');
  const [hud, setHud] = useState({ score: 0, lives: 3 });

  const stateRef = useRef({
    running: true,
    px: 34,
    py: GROUND_Y - 40,
    vx: 0,
    vy: 0,
    grounded: true,
    lives: 3,
    score: 0,
    invuln: 0,
    gates: [
      { x: 170, y: GROUND_Y - 96, w: 18, h: 96, mode: 'calm' as Mode },
      { x: 350, y: GROUND_Y - 120, w: 18, h: 120, mode: 'turbo' as Mode },
      { x: 515, y: GROUND_Y - 96, w: 18, h: 96, mode: 'fury' as Mode },
    ] as Gate[],
    blocks: [
      { x: 430, y: GROUND_Y - 56, w: 38, h: 56, smashed: false },
    ] as CrackedBlock[],
    spikes: [
      { x: 245, w: 48 },
    ],
    platforms: [
      { x: 292, y: 186, w: 50, h: 14 },
    ],
    exitX: 606,
    lastTime: 0,
  });

  const switchMode = useCallback((m: Mode) => {
    modeRef.current = m;
    setMode(m);
    playSfx('switch', soundRef.current);
  }, []);

  const triggerJump = useCallback(() => {
    const s = stateRef.current;
    if (!s.running || !s.grounded) return;
    s.vy = modeRef.current === 'turbo' ? -560 : -420;
    s.grounded = false;
    playSfx('jump', soundRef.current);
  }, []);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keysRef.current[e.code] = true;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') triggerJump();
      if (e.key === '1') switchMode('calm');
      if (e.key === '2') switchMode('turbo');
      if (e.key === '3') switchMode('fury');
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    const onBlur = () => {
      keysRef.current = {};
      touchRef.current = { left: false, right: false };
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [switchMode, triggerJump]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;
    s.lastTime = performance.now();

    const draw = () => {
      ctx.fillStyle = '#FDF2F8';
      ctx.fillRect(0, 0, W, H);

      // Floor
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);

      // Elevated platform
      for (const pl of s.platforms) {
        ctx.fillStyle = '#A78BFA';
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 6);
        ctx.fill();
        ctx.stroke();
      }

      // Spikes (Calm mode protects against them!)
      for (const sp of s.spikes) {
        ctx.fillStyle = modeRef.current === 'calm' ? '#93C5FD' : '#EF4444';
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = 2;
        for (let sx = sp.x; sx < sp.x + sp.w; sx += 16) {
          ctx.beginPath();
          ctx.moveTo(sx, GROUND_Y);
          ctx.lineTo(sx + 8, GROUND_Y - 18);
          ctx.lineTo(sx + 16, GROUND_Y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // Colour-coded gates
      for (const g of s.gates) {
        const isOpen = modeRef.current === g.mode;
        ctx.save();
        ctx.globalAlpha = isOpen ? 0.25 : 0.92;
        ctx.fillStyle = MODE_INFO[g.mode].color;
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(g.x, g.y, g.w, g.h, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#1E1B4B';
        ctx.font = 'bold 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(g.mode.toUpperCase(), g.x + g.w / 2, g.y - 6);
      }

      // Cracked blocks (smash with Fury!)
      for (const b of s.blocks) {
        if (b.smashed) continue;
        ctx.fillStyle = '#EC4899';
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = 3;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.beginPath();
        ctx.moveTo(b.x + 8, b.y + 8);
        ctx.lineTo(b.x + 22, b.y + 28);
        ctx.lineTo(b.x + 14, b.y + 46);
        ctx.stroke();
      }

      // Exit Portal
      ctx.fillStyle = '#10B981';
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(s.exitX, GROUND_Y - 76, 44, 76, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF8E7';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EXIT', s.exitX + 22, GROUND_Y - 34);

      // Player
      ctx.save();
      if (s.invuln > 0 && Math.floor(s.invuln * 10) % 2 === 0) ctx.globalAlpha = 0.4;
      ctx.fillStyle = MODE_INFO[modeRef.current].color;
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(s.px, s.py, 28, 40, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF8E7';
      ctx.beginPath();
      ctx.arc(s.px + 10, s.py + 14, 3, 0, Math.PI * 2);
      ctx.arc(s.px + 18, s.py + 14, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      if (!s.running) return;
      const dt = Math.min(0.05, (now - s.lastTime) / 1000);
      s.lastTime = now;
      if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);

      const moveSpeed = modeRef.current === 'turbo' ? 235 : 180;
      let vx = 0;
      if (keysRef.current.ArrowLeft || keysRef.current.KeyA || touchRef.current.left) vx -= moveSpeed;
      if (keysRef.current.ArrowRight || keysRef.current.KeyD || touchRef.current.right) vx += moveSpeed;

      const prevX = s.px;
      s.px = Math.max(8, Math.min(W - 36, s.px + vx * dt));

      // Block against non-matching gates
      for (const g of s.gates) {
        if (modeRef.current !== g.mode) {
          if (s.px + 28 > g.x && s.px < g.x + g.w && s.py + 40 > g.y) {
            s.px = prevX;
          }
        }
      }

      // Cracked blocks
      for (const b of s.blocks) {
        if (b.smashed) continue;
        if (s.px + 28 > b.x && s.px < b.x + b.w && s.py + 40 > b.y) {
          if (modeRef.current === 'fury') {
            b.smashed = true;
            s.score += 75;
            onScoreRef.current(s.score);
            setHud({ score: s.score, lives: s.lives });
            playSfx('match', soundRef.current);
          } else {
            s.px = prevX;
          }
        }
      }

      // Gravity & platforms
      s.vy += 1250 * dt;
      const prevY = s.py;
      s.py += s.vy * dt;
      s.grounded = false;

      for (const pl of s.platforms) {
        if (
          s.vy >= 0 &&
          prevY + 40 <= pl.y + 8 &&
          s.py + 40 >= pl.y &&
          s.px + 24 > pl.x &&
          s.px + 4 < pl.x + pl.w
        ) {
          s.py = pl.y - 40;
          s.vy = 0;
          s.grounded = true;
        }
      }

      if (s.py >= GROUND_Y - 40) {
        s.py = GROUND_Y - 40;
        s.vy = 0;
        s.grounded = true;
      }

      // Spikes hazard (safe in Calm mode)
      if (modeRef.current !== 'calm' && s.invuln <= 0) {
        for (const sp of s.spikes) {
          if (s.px + 24 > sp.x && s.px + 4 < sp.x + sp.w && s.py + 38 > GROUND_Y - 16) {
            s.lives -= 1;
            playSfx('hit', soundRef.current);
            if (s.lives <= 0) {
              s.running = false;
              draw();
              onEndRef.current({
                score: s.score,
                won: false,
                detail: 'Spikes got you! Try Calm (Blue) mode to cross spikes safely.',
              });
              return;
            }
            s.px = 34;
            s.py = GROUND_Y - 40;
            s.invuln = 1.4;
            setHud({ score: s.score, lives: s.lives });
          }
        }
      }

      // Exit portal
      if (s.px + 28 >= s.exitX + 6) {
        const finalScore = s.score + 150 + s.lives * 25;
        s.score = finalScore;
        onScoreRef.current(finalScore);
        s.running = false;
        draw();
        playSfx('win', soundRef.current);
        onEndRef.current({
          score: finalScore,
          won: true,
          detail: 'You mastered all three modes and cleared the exit portal!',
        });
        return;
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
        <span className="hud-pill" style={{ borderColor: MODE_INFO[mode].color }}>
          Mode: <strong>{MODE_INFO[mode].perk}</strong>
        </span>
      </div>

      <div className="mode-switcher" role="group" aria-label="Switch hero mode">
        {(Object.keys(MODE_INFO) as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            className={`mode-btn ${mode === m ? 'active' : ''}`}
            style={{ backgroundColor: MODE_INFO[m].color }}
            onClick={() => switchMode(m)}
          >
            {MODE_INFO[m].label} — {MODE_INFO[m].perk}
          </button>
        ))}
      </div>

      <div className="canvas-frame">
        <canvas ref={canvasRef} width={W} height={H} className="game-canvas" />
      </div>

      <div className="touch-controls-row">
        <button
          type="button"
          className="dpad-btn"
          onPointerDown={() => (touchRef.current.left = true)}
          onPointerUp={() => (touchRef.current.left = false)}
          onPointerLeave={() => (touchRef.current.left = false)}
          onPointerCancel={() => (touchRef.current.left = false)}
          aria-label="Move left"
        >◄</button>
        <button type="button" className="btn btn-arcade btn-pink" onClick={triggerJump}>
          Jump
        </button>
        <button
          type="button"
          className="dpad-btn"
          onPointerDown={() => (touchRef.current.right = true)}
          onPointerUp={() => (touchRef.current.right = false)}
          onPointerLeave={() => (touchRef.current.right = false)}
          onPointerCancel={() => (touchRef.current.right = false)}
          aria-label="Move right"
        >►</button>
      </div>
    </div>
  );
};
