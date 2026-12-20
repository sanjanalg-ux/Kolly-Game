import React, { useRef, useState } from 'react';
import { GameComponentProps } from '../types/game';
import { playSfx } from '../utils/sound';

type ItemId = 'key' | 'note' | 'fuse' | 'keycard';

export const JailerEscapeRoom: React.FC<GameComponentProps> = ({
  onScoreUpdate,
  onGameEnd,
  soundEnabled,
}) => {
  const [room, setRoom] = useState<1 | 2 | 3>(1);
  const [inventory, setInventory] = useState<ItemId[]>([]);
  const [selectedItem, setSelectedItem] = useState<ItemId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [powerOn, setPowerOn] = useState(false);
  const [lockerOpen, setLockerOpen] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [showPad, setShowPad] = useState(false);
  const [gateUnlocked, setGateUnlocked] = useState(false);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState(
    'Room 1 — Security Office: Inspect objects to find the Brass Key and secret clue!'
  );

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

  // Room 1 actions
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

  const clickRoom1Door = () => {
    if (selectedItem === 'key' || (hasItem('key') && !selectedItem)) {
      setRoom(2);
      setSelectedItem(null);
      addScore(50);
      setMsg('Door unlocked! Room 2 — Control Room: Restore power to open the Courtyard Hatch.');
      playSfx('unlock', soundRef.current);
    } else {
      setMsg('The door is locked. Find the Brass Key in the desk first!');
      playSfx('hit', soundRef.current);
    }
  };

  // Room 2 actions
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
      setMsg('Power is already ON! Open the Courtyard Hatch to advance.');
      playSfx('tap', soundRef.current);
      return;
    }
    if (selectedItem === 'fuse' || (hasItem('fuse') && !selectedItem)) {
      setPowerOn(true);
      setSelectedItem(null);
      addScore(50);
      setMsg('Click! Fuse installed — Power is ON! The Courtyard Hatch is now unlocked.');
      playSfx('unlock', soundRef.current);
    } else {
      setMsg('The switch box is missing a fuse. Inspect the red toolbox!');
      playSfx('hit', soundRef.current);
    }
  };

  const clickHatch = () => {
    if (!powerOn) {
      setMsg('The Courtyard Hatch needs power. Restore the Switch Box first!');
      playSfx('hit', soundRef.current);
      return;
    }
    setRoom(3);
    addScore(50);
    setMsg('Room 3 — Courtyard Exit: Grab the Keycard and enter the 3-digit code on the gate!');
    playSfx('unlock', soundRef.current);
  };

  // Room 3 actions
  const inspectLocker = () => {
    if (!lockerOpen) {
      setLockerOpen(true);
      addItem('keycard');
      addScore(40);
      setMsg('Guard locker popped open! You collected the Master Keycard!');
      playSfx('coin', soundRef.current);
    } else {
      setMsg('The guard locker is empty.');
      playSfx('tap', soundRef.current);
    }
  };

  const clickKeypad = () => {
    if (gateUnlocked) {
      setMsg('The keypad lock is already disarmed! Swipe your Keycard at the Grand Exit Gate.');
      playSfx('tap', soundRef.current);
      return;
    }
    setShowPad(true);
    setMsg('Enter the 3-digit escape code on the keypad (hint: check your Clue Note).');
    playSfx('tap', soundRef.current);
  };

  const clickExitGate = () => {
    if (!gateUnlocked) {
      setMsg('First unlock the Security Keypad with the 3-digit code!');
      playSfx('hit', soundRef.current);
      return;
    }
    if (!hasItem('keycard')) {
      setMsg('Keypad is disarmed, but you still need the Master Keycard from the Guard Locker!');
      playSfx('hit', soundRef.current);
      return;
    }
    if (!endedRef.current) {
      endedRef.current = true;
      const finalScore = score + 120;
      setScore(finalScore);
      onScoreUpdate(finalScore);
      playSfx('win', soundRef.current);
      onGameEnd({
        score: finalScore,
        won: true,
        detail: 'You solved all 3 puzzle rooms and escaped the Jailer Compound!',
      });
    }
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
        setMsg('CORRECT CODE (427)! Now click the Grand Exit Gate to escape!');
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
    keycard: { icon: '💳', label: 'Keycard' },
  };

  const ROOM_LABEL =
    room === 1 ? '1/3 Office' : room === 2 ? '2/3 Control' : '3/3 Courtyard';

  return (
    <div className="game-stage">
      <div className="game-hud-bar">
        <span className="hud-pill">Room: <strong>{ROOM_LABEL}</strong></span>
        <span className="hud-pill">Score: <strong>{score}</strong></span>
        <span className="hud-pill">Power: <strong>{powerOn ? 'ON' : 'OFF'}</strong></span>
        <span className="hud-pill">Code: <strong>{gateUnlocked ? 'OPEN' : 'LOCKED'}</strong></span>
      </div>

      <p className="game-status-note">{msg}</p>

      <div className={`escape-room ${room === 1 ? 'room-office' : 'room-yard'}`}>
        {room === 1 && (
          <div className="room-objects">
            <button type="button" className="escape-obj" onClick={inspectPoster}>
              <span className="obj-icon">📋</span>
              <span>Notice Board</span>
            </button>
            <button type="button" className="escape-obj" onClick={inspectDesk}>
              <span className="obj-icon">{drawerOpen ? '📂' : '🗄️'}</span>
              <span>{drawerOpen ? 'Open Desk' : 'Locked Desk'}</span>
            </button>
            <button type="button" className="escape-obj escape-door" onClick={clickRoom1Door}>
              <span className="obj-icon">🚪</span>
              <span>Control Room Door</span>
            </button>
          </div>
        )}

        {room === 2 && (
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
              className={`escape-obj escape-door ${powerOn ? 'obj-lit' : ''}`}
              onClick={clickHatch}
            >
              <span className="obj-icon">{powerOn ? '🔓' : '🔒'}</span>
              <span>Courtyard Hatch</span>
            </button>
          </div>
        )}

        {room === 3 && (
          <div className="room-objects">
            <button
              type="button"
              className={`escape-obj ${lockerOpen ? 'obj-lit' : ''}`}
              onClick={inspectLocker}
            >
              <span className="obj-icon">{lockerOpen ? '💳' : '🗄️'}</span>
              <span>{lockerOpen ? 'Locker Empty' : 'Guard Locker'}</span>
            </button>
            <button
              type="button"
              className={`escape-obj ${gateUnlocked ? 'obj-lit' : ''}`}
              onClick={clickKeypad}
            >
              <span className="obj-icon">{gateUnlocked ? '✅' : '🔢'}</span>
              <span>{gateUnlocked ? 'Code Unlocked' : 'Security Keypad'}</span>
            </button>
            <button
              type="button"
              className={`escape-obj escape-door ${gateUnlocked && hasItem('keycard') ? 'obj-lit' : ''}`}
              onClick={clickExitGate}
            >
              <span className="obj-icon">{gateUnlocked && hasItem('keycard') ? '🟢' : '🚧'}</span>
              <span>Grand Exit Gate</span>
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

      <div className="room-nav-row">
        {room > 1 && (
          <button
            type="button"
            className="inv-slot"
            onClick={() => {
              setRoom((r) => (r === 3 ? 2 : 1));
              playSfx('tap', soundRef.current);
            }}
          >
            ← Back to Room {room - 1}
          </button>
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
