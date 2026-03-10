'use client';

import type { KeyboardEvent, PointerEvent } from 'react';
import { useRef } from 'react';

import { DRAG_SENSITIVITY } from '@/lib/constants/mixer';
import { clamp, snapToStep } from '@/lib/utils/range';

type FaderControlProps = {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
};

type DragState = {
  pointerId: number;
  startY: number;
  startValue: number;
};

const FADER_SCALE = ['+10', '+5', '0', '-5', '-10', '-20', '-30'];

export function FaderControl({ id, label, min, max, step, value, onChange }: FaderControlProps) {
  const dragRef = useRef<DragState | null>(null);
  const normalized = (value - min) / (max - min);
  const handleBottom = 10 + normalized * 152;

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

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setNextValue(value + step);
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setNextValue(value - step);
    }
  };

  const clearDrag = () => {
    dragRef.current = null;
  };

  return (
    <div className="flex items-end gap-1">
      <div className="mb-1 flex h-44 flex-col justify-between text-[7px] font-semibold text-slate-500">
        {FADER_SCALE.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>

      <div className="flex flex-col items-center gap-1">
        <span className="text-[8px] font-bold uppercase tracking-wide text-slate-300">{label}</span>

        <button
          id={id}
          type="button"
          aria-label={`${label} fader`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={clearDrag}
          onPointerCancel={clearDrag}
          onKeyDown={onKeyDown}
          className="relative h-48 w-11 select-none rounded border border-slate-700 bg-[#151d2b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <span className="absolute left-1/2 top-2 h-[154px] w-[2px] -translate-x-1/2 rounded bg-slate-500" />
          {Array.from({ length: 13 }).map((_, idx) => (
            <span
              key={idx}
              className="absolute left-1/2 h-px w-2 -translate-x-1/2 bg-slate-500/70"
              style={{ top: `${12 + idx * 12}px` }}
            />
          ))}
          <span
            className="absolute left-1/2 h-6 w-8 -translate-x-1/2 rounded-[4px] border border-slate-500 bg-[linear-gradient(180deg,#f3f4f6,#9ca3af)] shadow"
            style={{ bottom: `${handleBottom}px` }}
          >
            <span className="absolute left-1/2 top-1/2 h-3 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded bg-slate-700" />
          </span>
        </button>

        <span className="text-[8px] tabular-nums text-slate-300">{value.toFixed(2)}</span>
      </div>
    </div>
  );
}
