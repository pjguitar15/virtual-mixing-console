'use client';

import type { KeyboardEvent, PointerEvent } from 'react';
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';

import { SignalMeter } from '@/components/mixer/SignalMeter';
import { TransportControls } from '@/components/mixer/TransportControls';
import { useMixerAudio } from '@/hooks/useMixerAudio';
import { DRAG_SENSITIVITY, MIXER_DEFAULTS, MIXER_LIMITS } from '@/lib/constants/mixer';
import { clamp, snapToStep } from '@/lib/utils/range';

type SpeakerProps = {
  label: string;
  level: number;
};

type OverlayKnobProps = {
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  color: string;
  left: number;
  top: number;
  label: string;
  onChange: (value: number) => void;
};

type OverlayFaderProps = {
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  left: number;
  top: number;
  height: number;
  onChange: (value: number) => void;
};

type DragState = {
  pointerId: number;
  startY: number;
  startValue: number;
};

function Speaker({ label, level }: SpeakerProps) {
  const active = level > 0.05;

  return (
    <div
      className="relative grid h-36 place-items-center rounded-md border-2 border-slate-700 bg-gradient-to-b from-slate-800 to-slate-950 font-semibold text-slate-200"
      style={{ boxShadow: active ? `0 0 ${24 * level}px rgba(56,189,248,0.45)` : undefined }}
    >
      <span>{label}</span>
      <div className="absolute bottom-2 flex items-center gap-2 text-[10px] uppercase tracking-wide">
        <span className={`h-2 w-2 rounded-full ${active ? 'bg-emerald-400' : 'bg-slate-600'}`} />
        <span className={active ? 'text-emerald-300' : 'text-slate-400'}>{active ? 'Active' : 'Idle'}</span>
      </div>
    </div>
  );
}

function OverlayKnob({ id, value, min, max, step, color, left, top, label, onChange }: OverlayKnobProps) {
  const dragRef = useRef<DragState | null>(null);
  const normalized = (value - min) / (max - min);
  const angle = normalized * 270 - 135;

  const setNextValue = (nextValue: number) => {
    const snapped = snapToStep(nextValue, step);
    const clamped = clamp(snapped, min, max);
    onChange(Number(clamped.toFixed(4)));
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startValue: value,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaY = drag.startY - event.clientY;
    const ratio = deltaY / DRAG_SENSITIVITY.knobPixels;
    const next = drag.startValue + ratio * (max - min);
    setNextValue(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
      event.preventDefault();
      setNextValue(value + step);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
      event.preventDefault();
      setNextValue(value - step);
    }
  };

  return (
    <button
      id={id}
      type="button"
      title={label}
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={() => {
        dragRef.current = null;
      }}
      onPointerCancel={() => {
        dragRef.current = null;
      }}
      onKeyDown={onKeyDown}
      className="absolute z-10 grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-black/50 shadow-[0_1px_3px_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      style={{ left: `${left}%`, top: `${top}%`, background: color }}
    >
      <span
        className="absolute h-2 w-[1.5px] rounded-full bg-black"
        style={{ transform: `rotate(${angle}deg) translateY(-5px)` }}
      />
      <span className="h-[2px] w-[2px] rounded-full bg-black/70" />
    </button>
  );
}

function OverlayFader({ id, value, min, max, step, left, top, height, onChange }: OverlayFaderProps) {
  const dragRef = useRef<DragState | null>(null);
  const normalized = (value - min) / (max - min);
  const handleTop = (1 - normalized) * height;

  const setNextValue = (nextValue: number) => {
    const snapped = snapToStep(nextValue, step);
    const clamped = clamp(snapped, min, max);
    onChange(Number(clamped.toFixed(4)));
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startValue: value,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaY = drag.startY - event.clientY;
    const ratio = deltaY / DRAG_SENSITIVITY.faderPixels;
    const next = drag.startValue + ratio * (max - min);
    setNextValue(next);
  };

  return (
    <div className="absolute z-10 -translate-x-1/2" style={{ left: `${left}%`, top: `${top}%` }}>
      <button
        id={id}
        type="button"
        title="Channel 1 Fader"
        aria-label="Channel 1 Fader"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => {
          dragRef.current = null;
        }}
        onPointerCancel={() => {
          dragRef.current = null;
        }}
        className="relative w-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        style={{ height: `${height}px` }}
      >
        <span className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 rounded bg-black/65" />
        <span
          className="absolute left-1/2 h-3.5 w-5 -translate-x-1/2 rounded-[2px] border border-black/70 bg-[linear-gradient(180deg,#f3f4f6,#9ca3af)]"
          style={{ top: `${handleTop - 7}px` }}
        />
      </button>
    </div>
  );
}

function formatEq(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)} dB`;
}

export function MixerPrototype() {
  const [gain, setGain] = useState(MIXER_DEFAULTS.gain);
  const [fader, setFader] = useState(MIXER_DEFAULTS.fader);
  const [pan, setPan] = useState(MIXER_DEFAULTS.pan);
  const [eqHigh, setEqHigh] = useState(MIXER_DEFAULTS.eqHigh);
  const [eqMid, setEqMid] = useState(MIXER_DEFAULTS.eqMid);
  const [eqLow, setEqLow] = useState(MIXER_DEFAULTS.eqLow);

  const { isReady, status, meterLevel, speakerLevels, initAudio, playClip, stopClip, updateLevels } = useMixerAudio();

  useEffect(() => {
    if (!isReady) return;
    updateLevels(gain, fader, pan, eqHigh, eqMid, eqLow);
  }, [isReady, gain, fader, pan, eqHigh, eqMid, eqLow, updateLevels]);

  const panLabel = useMemo(() => {
    if (pan < -0.08) return `L ${Math.round(Math.abs(pan) * 100)}%`;
    if (pan > 0.08) return `R ${Math.round(Math.abs(pan) * 100)}%`;
    return 'Center';
  }, [pan]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col gap-4 px-6 py-8">
      <header className="rounded-md border border-slate-700 bg-[#1f2734] p-4">
        <div className="flex items-baseline justify-between">
          <h1 className="text-xl font-black tracking-wide text-white">YAMAHA MG16XU - IMAGE TRACE PROTOTYPE</h1>
          <span className="text-xs font-bold text-slate-300">Overlay Controls on Real Board</span>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Expected image path: <code className="text-slate-200">public/images/yamaha-mg16xu.png</code>
        </p>
      </header>

      <section className="rounded-md border border-slate-700 bg-[#202938] p-3">
        <div className="relative mx-auto w-full max-w-[860px] overflow-hidden rounded-md border border-slate-700">
          <div className="relative aspect-[574/594] w-full bg-slate-900">
            <Image
              src="/images/yamaha-mg16xu.png"
              alt="Yamaha MG16XU"
              fill
              className="object-contain"
              sizes="(max-width: 900px) 100vw, 860px"
              priority
            />

            <OverlayKnob
              id="gainKnob"
              label={`Gain ${gain.toFixed(2)}x`}
              value={gain}
              min={MIXER_LIMITS.gain.min}
              max={MIXER_LIMITS.gain.max}
              step={MIXER_LIMITS.gain.step}
              onChange={setGain}
              left={7.5}
              top={25.8}
              color="radial-gradient(circle at 30% 30%, #f8fafc, #d1d5db)"
            />

            <OverlayKnob
              id="eqHigh"
              label={`EQ High ${formatEq(eqHigh)}`}
              value={eqHigh}
              min={MIXER_LIMITS.eq.min}
              max={MIXER_LIMITS.eq.max}
              step={MIXER_LIMITS.eq.step}
              onChange={setEqHigh}
              left={7.5}
              top={44.4}
              color="radial-gradient(circle at 30% 30%, #dbeafe, #60a5fa)"
            />

            <OverlayKnob
              id="eqMid"
              label={`EQ Mid ${formatEq(eqMid)}`}
              value={eqMid}
              min={MIXER_LIMITS.eq.min}
              max={MIXER_LIMITS.eq.max}
              step={MIXER_LIMITS.eq.step}
              onChange={setEqMid}
              left={7.5}
              top={49.9}
              color="radial-gradient(circle at 30% 30%, #ffedd5, #fb923c)"
            />

            <OverlayKnob
              id="eqLow"
              label={`EQ Low ${formatEq(eqLow)}`}
              value={eqLow}
              min={MIXER_LIMITS.eq.min}
              max={MIXER_LIMITS.eq.max}
              step={MIXER_LIMITS.eq.step}
              onChange={setEqLow}
              left={7.5}
              top={55.2}
              color="radial-gradient(circle at 30% 30%, #dcfce7, #4ade80)"
            />

            <OverlayKnob
              id="panKnob"
              label={`Pan ${panLabel}`}
              value={pan}
              min={MIXER_LIMITS.pan.min}
              max={MIXER_LIMITS.pan.max}
              step={MIXER_LIMITS.pan.step}
              onChange={setPan}
              left={7.5}
              top={62.1}
              color="radial-gradient(circle at 30% 30%, #ffedd5, #fb923c)"
            />

            <OverlayFader
              id="channelFader"
              value={fader}
              min={MIXER_LIMITS.fader.min}
              max={MIXER_LIMITS.fader.max}
              step={MIXER_LIMITS.fader.step}
              onChange={setFader}
              left={7.6}
              top={75.2}
              height={95}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-300">
          <span>Gain: {gain.toFixed(2)}x</span>
          <span>High: {formatEq(eqHigh)}</span>
          <span>Mid: {formatEq(eqMid)}</span>
          <span>Low: {formatEq(eqLow)}</span>
          <span>Pan: {panLabel}</span>
          <span>Fader: {fader.toFixed(2)}</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-6">
          <Speaker label="PA L" level={speakerLevels.left} />
          <Speaker label="PA R" level={speakerLevels.right} />
        </div>

        <div className="mt-4 flex justify-end">
          <div className="w-20">
            <SignalMeter level={meterLevel} />
          </div>
        </div>
      </section>

      <section className="rounded-md border border-slate-700 bg-[#1f2734] p-4">
        <TransportControls
          isReady={isReady}
          status={status}
          onInitAudio={initAudio}
          onPlay={playClip}
          onStop={stopClip}
        />
      </section>
    </main>
  );
}


