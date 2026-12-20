import React, { useRef, useState } from 'react';
import { GameComponentProps } from '../types/game';
import { playSfx } from '../utils/sound';

type ItemId = 'key' | 'note' | 'fuse';

export const JailerEscapeRoom: React.FC<GameComponentProps> = ({
  onScoreUpdate,
  onGameEnd,
  soundEnabled,
}) => {
  const [room, setRoom] = useState<1 | 2>(1);
  const [inventory, setInventory] = useState<ItemId[]>([]);
  const [selectedItem, setSelectedItem] = useState<ItemId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [powerOn, setPowerOn] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [showPad, setShowPad] = useState(false);
  const [gateUnlocked, setGateUnlocked] = useState(false);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState('You are locked inside the Security Office. Inspect objects to find your way out!');

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const endedRef = useRef(false);

  const addScore = (pts: number) => {
    setScore((prev) => {
      const next = prev + pts;
      onScoreUpdate(next);
      return next;
    });
  };

  const addItem = (item: ItemId) => {
    setInventory((prev) => (prev.includes(item) ? prev : [...prev, item]));
  };

  const hasItem = (item: ItemId) => inventory.includes(item);

  const inspectDesk = () => {
    if (!drawerOpen) {
      setDrawerOpen(true);
      addItem('key');
      addScore(30);
      setMsg('You slid open the desk drawer and found a Brass Key!');
      playSfx('coin', soundRef.current);
    } else {
      setMsg('The desk drawer is empty now.');
      playSfx('tap', soundRef.current);
    }
  };

  const inspectPoster = () => {
    if (!hasItem('note')) {
      addItem('note');
      addScore(30);
      setMsg('Behind the notice board you found a Clue Note: "CODE = 4-2-7".');
      playSfx('coin', soundRef.current);
    } else {
      setMsg('Clue Note reads: CODE = 4-2-7.');
      playSfx('tap', soundRef.current);
    }
  };

  const clickRoomDoor = () => {
    if (selectedItem === 'key' || (hasItem('key') && !selectedItem)) {
      setRoom(2);
      setSelectedItem(null);
      addScore(50);
      setMsg('Door unlocked! You entered the Courtyard Control Room.');
      playSfx('unlock', soundRef.current);
    } else {
      setMsg('The office door is locked. Find the Brass Key and select it!');
      playSfx('hit', soundRef.current);
    }
  };

  const inspectToolbox = () => {
    if (!hasItem('fuse')) {
      addItem('fuse');
      addScore(30);
      setMsg('Inside the red toolbox you grabbed a spare Power Fuse!');
      playSfx('coin', soundRef.current);
    } else {
      setMsg('Toolbox is empty.');
      playSfx('tap', soundRef.current);
    }
  };

  const clickSwitchBox = () => {
    if (powerOn) {
      setMsg('Power is already ON! Use the Keypad on the Main Gate.');
      playSfx('tap', soundRef.current);
      return;
    }
    if (selectedItem === 'fuse' || hasItem('fuse')) {
      setPowerOn(true);
      setSelectedItem(null);
      addScore(50);
      setMsg('Click! Fuse installed — the Main Gate Keypad is now powered!');
      playSfx('unlock', soundRef.current);
    } else {
      setMsg('The power box is missing a fuse. Check the toolbox!');
      playSfx('hit', soundRef.current);
    }
  };

  const clickGate = () => {
    if (gateUnlocked) {
      if (!endedRef.current) {
        endedRef.current = true;
        const finalScore = score + 100;
        setScore(finalScore);
        onScoreUpdate(finalScore);
        playSfx('win', soundRef.current);
        onGameEnd({
          score: finalScore,
          won: true,
          detail: 'You solved every clue and escaped the Jailer Compound!',
        });
      }
      return;
    }
    if (!powerOn) {
      setMsg('The gate keypad has no power. Restore the switch box first!');
      playSfx('hit', soundRef.current);
      return;
    }
    setShowPad(true);
    setMsg('Enter the 3-digit escape code on the keypad.');
    playSfx('tap', soundRef.current);
  };

  const submitCode = (digit: string) => {
    if (digit === 'C') {
      setCodeInput('');
      return;
    }
    const next = (codeInput + digit).slice(0, 3);
    setCodeInput(next);
    playSfx('tap', soundRef.current);
    if (next.length === 3) {
      if (next === '427') {
        setGateUnlocked(true);
        setShowPad(false);
        addScore(60);
        setMsg('CORRECT CODE! Click the open Courtyard Gate to escape!');
        playSfx('unlock', soundRef.current);
      } else {
        setMsg('Wrong code! Check the Clue Note in your inventory.');
        playSfx('hit', soundRef.current);
        window.setTimeout(() => setCodeInput(''), 350);
      }
    }
  };

  const ITEM_META: Record<ItemId, { icon: string; label: string }> = {
    key: { icon: '🔑', label: 'Brass Key' },
    note: { icon: '📝', label: 'Note (427)' },
    fuse: { icon: '⚡', label: 'Power Fuse' },
  };

  return (
    <div className="game-stage">
      <div className="game-hud-bar">
        <span className="hud-pill">Room: <strong>{room === 1 ? '1. Office' : '2. Courtyard'}</strong></span>
        <span className="hud-pill">Score: <strong>{score}</strong></span>
        <span className="hud-pill">Power: <strong>{powerOn ? 'ON' : 'OFF'}</strong></span>
      </div>

      <p className="game-status-note">{msg}</p>

      <div className={`escape-room ${room === 1 ? 'room-office' : 'room-yard'}`}>
        {room === 1 ? (
          <div className="room-objects">
            <button type="button" className="escape-obj" onClick={inspectPoster}>
              <span className="obj-icon">📋</span>
              <span>Notice Board</span>
            </button>
            <button type="button" className="escape-obj" onClick={inspectDesk}>
              <span className="obj-icon">{drawerOpen ? '📂' : '🗄️'}</span>
              <span>{drawerOpen ? 'Open Desk' : 'Locked Desk'}</span>
            </button>
            <button type="button" className="escape-obj escape-door" onClick={clickRoomDoor}>
              <span className="obj-icon">🚪</span>
              <span>Exit to Courtyard</span>
            </button>
          </div>
        ) : (
          <div className="room-objects">
            <button type="button" className="escape-obj" onClick={inspectToolbox}>
              <span className="obj-icon">🧰</span>
              <span>Red Toolbox</span>
            </button>
            <button
              type="button"
              className={`escape-obj ${powerOn ? 'obj-lit' : ''}`}
              onClick={clickSwitchBox}
            >
              <span className="obj-icon">{powerOn ? '💡' : '🔌'}</span>
              <span>Switch Box ({powerOn ? 'ON' : 'OFF'})</span>
            </button>
            <button
              type="button"
              className={`escape-obj escape-door ${gateUnlocked ? 'obj-lit' : ''}`}
              onClick={clickGate}
            >
              <span className="obj-icon">{gateUnlocked ? '🟢' : '🔒'}</span>
              <span>{gateUnlocked ? 'Escape Gate!' : 'Keypad Gate'}</span>
            </button>
          </div>
        )}

        {showPad && (
          <div className="keypad-overlay">
            <div className="keypad-card">
              <div className="keypad-display">{codeInput.padEnd(3, '_')}</div>
              <div className="keypad-grid">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0'].map((d) => (
                  <button key={d} type="button" className="keypad-btn" onClick={() => submitCode(d)}>
                    {d}
                  </button>
                ))}
                <button type="button" className="keypad-btn keypad-close" onClick={() => setShowPad(false)}>
                  ✕
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="inventory-bar">
        <span className="inv-label">Inventory:</span>
        {inventory.length === 0 ? (
          <span className="inv-empty">Empty — click objects above to collect clues!</span>
        ) : (
          inventory.map((id) => (
            <button
              key={id}
              type="button"
              className={`inv-slot ${selectedItem === id ? 'active' : ''}`}
              onClick={() => {
                setSelectedItem(selectedItem === id ? null : id);
                if (id === 'note') setMsg('Clue Note reads: CODE = 4-2-7.');
                playSfx('tap', soundRef.current);
              }}
            >
              {ITEM_META[id].icon} {ITEM_META[id].label}
            </button>
          ))
        )}
      </div>
    </div>
  );
};
