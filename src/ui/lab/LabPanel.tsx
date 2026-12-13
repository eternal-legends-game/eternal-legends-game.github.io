import { useEffect, useState } from 'preact/hooks';
import { labBus, type LabStatus } from '../../view/lab/labBus';

const ANIM_LABELS: Record<string, string> = {
  idle: 'Idle',
  attack: 'Attack',
  skill: 'Skill: Aegis Charge',
  hit: 'Hit',
  victory: 'Victory',
  death: 'Death',
  ult_pose: 'Ult pose only',
};

/** Control panel for the Animation Test Lab (DOM overlay). */
export function LabPanel() {
  const [status, setStatus] = useState<LabStatus | null>(null);
  const [speed, setSpeed] = useState(1);
  const [pivots, setPivots] = useState(false);
  const [life, setLife] = useState(true);
  const [loop, setLoop] = useState(false);
  const [open, setOpen] = useState(true);

  useEffect(() => labBus.onStatus(setStatus), []);

  // The scene may finish loading after the panel; once it reports in, re-send panel settings
  // so the two never disagree (e.g. speed slider moved during loading).
  const ready = status !== null;
  useEffect(() => {
    if (!ready) return;
    labBus.send({ type: 'speed', value: speed });
    labBus.send({ type: 'life', on: life });
    labBus.send({ type: 'loop', on: loop });
    labBus.send({ type: 'pivots', on: pivots });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (!open) {
    return (
      <button class="lab-toggle" onClick={() => setOpen(true)}>
        ☰ Lab
      </button>
    );
  }

  return (
    <div class="lab-panel">
      <div class="lab-head">
        <strong>Animation Test Lab</strong>
        <button class="lab-x" onClick={() => setOpen(false)} aria-label="Hide panel">
          ✕
        </button>
      </div>

      <div class="lab-row lab-ult">
        <button class="lab-btn gold" onClick={() => labBus.send({ type: 'ultimate' })}>
          ★ ULTIMATE: Valor of Aegis
        </button>
      </div>

      <div class="lab-label">Animation</div>
      <div class="lab-row">
        {(status?.anims ?? Object.keys(ANIM_LABELS)).map((a) => (
          <button
            key={a}
            class={`lab-btn ${status?.anim === a ? 'on' : ''}`}
            onClick={() => labBus.send({ type: 'play', anim: a })}
          >
            {ANIM_LABELS[a] ?? a}
          </button>
        ))}
      </div>

      <div class="lab-label">Expression</div>
      <div class="lab-row">
        {(status?.faces ?? ['neutral']).map((f) => (
          <button key={f} class={`lab-btn ${status?.face === f ? 'on' : ''}`} onClick={() => labBus.send({ type: 'face', face: f })}>
            {f}
          </button>
        ))}
      </div>

      <div class="lab-label">
        Speed <span class="lab-val">{speed.toFixed(2)}×</span>
      </div>
      <input
        class="lab-range"
        type="range"
        min="0.1"
        max="2"
        step="0.05"
        value={speed}
        onInput={(e) => {
          const v = Number((e.target as HTMLInputElement).value);
          setSpeed(v);
          labBus.send({ type: 'speed', value: v });
        }}
      />

      <div class="lab-row lab-checks">
        <label>
          <input
            type="checkbox"
            checked={life}
            onChange={(e) => {
              const on = (e.target as HTMLInputElement).checked;
              setLife(on);
              labBus.send({ type: 'life', on });
            }}
          />
          Life layers
        </label>
        <label>
          <input
            type="checkbox"
            checked={loop}
            onChange={(e) => {
              const on = (e.target as HTMLInputElement).checked;
              setLoop(on);
              labBus.send({ type: 'loop', on });
            }}
          />
          Loop
        </label>
        <label>
          <input
            type="checkbox"
            checked={pivots}
            onChange={(e) => {
              const on = (e.target as HTMLInputElement).checked;
              setPivots(on);
              labBus.send({ type: 'pivots', on });
            }}
          />
          Pivots
        </label>
      </div>

      <div class="lab-status">
        {status ? `${status.anim} · ${status.time.toFixed(2)}s · ${status.fps} FPS` : 'loading…'}
      </div>
    </div>
  );
}
