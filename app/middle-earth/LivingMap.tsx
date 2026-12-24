'use client';

import { useEffect, useRef, useState } from 'react';
import { places, type Place, type Work } from '@/data/middle-earth';
import type { createWorld } from './terrain';
import s from './atlas.module.css';

const landmarks = new Set([
  'The Shire',
  'Rivendell',
  'Erebor',
  'Mirkwood',
  'Isengard',
  'Edoras',
  'Minas Tirith',
  'Mount Doom',
  'Lothlórien',
  'Lindon',
]);

export default function LivingMap({
  work,
  place,
  choose,
  flat,
  chooseJourney,
}: {
  work?: Work;
  place: Place | null;
  choose: (name: Place) => void;
  flat: React.ReactNode;
  chooseJourney: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pins = useRef<HTMLDivElement>(null);
  const world = useRef<ReturnType<typeof createWorld> | null>(null);
  const [mode, setMode] = useState<'3d' | 'paper' | 'unavailable'>('3d');
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setExpanded(false);
      }
    }
    window.addEventListener('keydown', close, true);
    return () => window.removeEventListener('keydown', close, true);
  }, [expanded]);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const stops = work?.stops;
  const stop = step === null ? undefined : stops?.[step];
  const active = stop?.[0] ?? (work && !work.stops.some(([p]) => p === place) ? null : place);
  useEffect(() => {
    if (mode !== '3d') return;
    let alive = true;
    const el = canvas.current!;
    const failed = () => {
      if (alive) {
        setReady(false);
        setMode('unavailable');
      }
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || (!el.closest('[data-expanded=true]') && !event.shiftKey)) return;
      event.preventDefault();
      world.current?.zoom((event.deltaY || event.deltaX) < 0 ? 1.09 : 0.92);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('webglcontextlost', failed);
    if (!el.getContext('webgl2', { alpha: true, antialias: true })) failed();
    else
      import('./terrain')
        .then(({ createWorld }) => {
          if (alive)
            world.current = createWorld(
              el,
              Array.from(pins.current!.querySelectorAll('button')),
              () => setReady(true),
              failed,
            );
        })
        .catch(failed);
    return () => {
      alive = false;
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('webglcontextlost', failed);
      world.current?.dispose();
      world.current = null;
    };
  }, [mode]);
  const pending = useRef(false);
  useEffect(() => {
    if (pending.current && work) {
      pending.current = false;
      setStep(0);
      setPlaying(true);
    } else {
      setStep(null);
      setPlaying(false);
    }
  }, [work, place, mode]);
  useEffect(() => {
    if (ready) world.current?.focus(stops?.map(([p]) => p) ?? [], active);
  }, [ready, stops, active]);
  useEffect(() => {
    if (!playing || !stops || step === null) return;
    const id = setTimeout(() => {
      if (step === stops.length - 1) setPlaying(false);
      else setStep(step + 1);
    }, 4200);
    return () => clearTimeout(id);
  }, [playing, step, stops]);
  function reset() {
    setStep(null);
    setPlaying(false);
    world.current?.reset();
  }
  function fly() {
    setStep(0);
    setPlaying(true);
  }
  return (
    <>
      {mode === '3d' ? (
        <div className={s.world} data-ready={ready} data-expanded={expanded}>
          <canvas
            ref={canvas}
            aria-label="3D terrain of Middle-earth"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              world.current?.pan(e.clientX - drag.current.x, e.clientY - drag.current.y);
              drag.current = { x: e.clientX, y: e.clientY };
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          />
          <div className={s.markers} ref={pins}>
            {(Object.keys(places) as Place[]).map((name) => {
              const number = stops?.findIndex(([p]) => p === name) ?? -1;
              const major = landmarks.has(name) || number >= 0 || active === name;
              return (
                <button
                  key={name}
                  data-name={name}
                  aria-label={name}
                  data-major={major}
                  data-focus={active === name}
                  data-number={number >= 0}
                  onClick={() => {
                    if (number >= 0) {
                      setStep(number);
                      setPlaying(false);
                    } else {
                      setExpanded(false);
                      choose(name);
                    }
                  }}
                >
                  <span>{name}</span>
                  <i>{number >= 0 ? number + 1 : ''}</i>
                </button>
              );
            })}
          </div>
          {!ready && <div className={s.loading}>✧ &nbsp; Raising the mountains…</div>}
          <div className={s.navigator}>
            <button
              aria-label={expanded ? 'Exit fullscreen' : 'Fullscreen'}
              title={expanded ? 'Exit fullscreen' : 'Fullscreen'}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? '×' : '⛶'}
            </button>
            <button aria-label="Rotate view" title="Rotate view" onClick={() => world.current?.rotate()}>
              ↻
            </button>
            <button onClick={reset} aria-label="Reset camera" title="Reset camera">
              ✥
            </button>
            <button onClick={() => world.current?.zoom(1.3)} aria-label="Zoom in">
              +
            </button>
            <button onClick={() => world.current?.zoom(1 / 1.3)} aria-label="Zoom out">
              −
            </button>
          </div>
          {stop && stops && step !== null && (
            <div className={s.story} aria-live="polite">
              <button
                aria-label="Previous stop"
                disabled={!step}
                onClick={() => {
                  setPlaying(false);
                  setStep(step - 1);
                }}
              >
                ‹
              </button>
              <div>
                <small>
                  {step + 1} / {stops.length} · {stop[0]}
                </small>
                <br />
                {stop[1]}
              </div>
              <button
                aria-label="Next stop"
                disabled={step === stops.length - 1}
                onClick={() => {
                  setPlaying(false);
                  setStep(step + 1);
                }}
              >
                ›
              </button>
              <button aria-label="End journey" onClick={reset}>
                ×
              </button>
            </div>
          )}
        </div>
      ) : (
        flat
      )}
      <div className={s.switches}>
        {mode === '3d' && ready && (
          <button
            className={s.fly}
            onClick={() => {
              if (!work) {
                pending.current = true;
                chooseJourney();
                return;
              }
              if (playing) setPlaying(false);
              else if (step !== null && step < work.stops.length - 1) setPlaying(true);
              else fly();
            }}
          >
            {playing
              ? 'Ⅱ Pause'
              : step !== null && step < (stops?.length ?? 0) - 1
                ? '▶ Resume'
                : work
                  ? '▶ Fly route'
                  : '▶ Follow Frodo'}
          </button>
        )}
        {mode !== 'unavailable' && (
          <button
            onClick={() => {
              setExpanded(false);
              setReady(false);
              setMode(mode === '3d' ? 'paper' : '3d');
            }}
          >
            {mode === '3d' ? 'Parchment' : '3D world'}
          </button>
        )}
      </div>
    </>
  );
}
