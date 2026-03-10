export const MIXER_DEFAULTS = {
  gain: 1,
  fader: 0.75,
  pan: 0,
  eqHigh: 0,
  eqMid: 0,
  eqLow: 0,
} as const;

export const MIXER_LIMITS = {
  gain: { min: 0, max: 2, step: 0.01 },
  fader: { min: 0, max: 1, step: 0.01 },
  pan: { min: -1, max: 1, step: 0.01 },
  eq: { min: -15, max: 15, step: 0.5 },
} as const;

export const METER_SEGMENTS = 14;

export const DRAG_SENSITIVITY = {
  knobPixels: 120,
  faderPixels: 220,
} as const;
