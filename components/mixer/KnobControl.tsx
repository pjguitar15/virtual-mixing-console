'use client';

import type { KeyboardEvent, PointerEvent } from 'react';
import { useRef } from 'react';

import { DRAG_SENSITIVITY } from '@/lib/constants/mixer';
import { clamp, snapToStep } from '@/lib/utils/range';

type KnobControlProps = {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
  color?: 'white' | 'blue' | 'green' | 'orange' | 'gray';
};

type DragState = {
  pointerId: number;
  startY: number;
  startValue: number;
};

export function KnobControl({
  id,
  label,
  min,
  max,
  step,
  value,
  onChange,
  formatValue = (next) => next.toFixed(2),
  color = 'white',
}: KnobControlProps) {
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

  const clearDrag = () => {
    dragRef.current = null;
  };

  const knobColorClass = {
    white: 'bg-[radial-gradient(circle_at_28%_28%,#f8fafc,#cbd5e1)] border-slate-400',
    blue: 'bg-[radial-gradient(circle_at_28%_28%,#dbeafe,#60a5fa)] border-blue-300',
    green: 'bg-[radial-gradient(circle_at_28%_28%,#dcfce7,#4ade80)] border-green-300',
    orange: 'bg-[radial-gradient(circle_at_28%_28%,#ffedd5,#fb923c)] border-orange-300',
    gray: 'bg-[radial-gradient(circle_at_28%_28%,#e5e7eb,#9ca3af)] border-slate-400',
  }[color];

  return (
    <div className="flex flex-col items-center gap-0.5">
      {label ? <span className="text-[8px] font-bold uppercase tracking-wide text-slate-300">{label}</span> : null}

      <button
        id={id}
        type="button"
        aria-label={`${label || 'mixer'} knob`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={clearDrag}
        onPointerCancel={clearDrag}
        onKeyDown={onKeyDown}
        className={`relative grid h-8 w-8 select-none place-items-center rounded-full border shadow-[inset_0_0_4px_rgba(255,255,255,0.7),0_2px_5px_rgba(0,0,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${knobColorClass}`}
      >
        <span className="absolute inset-[3px] rounded-full border border-slate-500/70" />
        <span
          className="absolute h-2.5 w-[1.5px] rounded-full bg-slate-900"
          style={{ transform: `rotate(${angle}deg) translateY(-8.5px)` }}
        />
        <span className="h-[2px] w-[2px] rounded-full bg-slate-700" />
      </button>

      <span className="text-[8px] tabular-nums text-slate-300">{formatValue(value)}</span>
    </div>
  );
}
