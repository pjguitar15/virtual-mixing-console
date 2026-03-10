# Virtual Mixer Project Memory

## Last Updated
- Date: 2026-03-10

## Vision (User Stated)
- Build a web-based virtual mixing board prototype first, before subscription/auth/CRUD features.
- Start with an analog mixer model inspired by Yamaha MG16XU.
- Future phase may include digital mixing board behavior inspired by Allen & Heath SQ5.
- Prototype concept:
  - Two visible stereo PA speakers in a virtual scene.
  - User can play audio and speak through microphone.
  - User can adjust gain, EQ, compressor, fader, and reverb.
  - User hears the result in real-time (or near real-time) in browser.

## Locked Scope (Phase 1 MVP)
- Framework: Next.js (Tailwind-first UI).
- Layout: image-traced MG16XU board using absolute overlays.
- Base image path: `public/images/mg16xu.png`.
- Initial channels: CH1 interactive overlay on top of board image.
- Source for testing: one built-in sample/test audio clip.
- Active controls: Gain knob, 3-band EQ (High/Mid/Low), Pan knob, and channel fader (direct drag).
- Meter: one visual signal meter driven by analyser node.
- Audio behavior: beginner-friendly.
- Output: PA speakers only.
- Platform: desktop only.

## Interaction Model
- Controls are direct-manipulation overlays:
  - Knob and fader values change by click-and-drag up/down on the overlaid control itself.
  - Overlay positions are defined by percentage coordinates and tuned visually.

## Architecture Rules
- Senior-style modular structure is active:
  - `components/mixer/*` for UI primitives and composition.
  - `hooks/useMixerAudio.ts` for audio engine state/behavior.
  - `lib/audio/*` for DSP helpers.
  - `lib/constants/*` for tuneable values.
  - `lib/utils/*` for generic helpers.
  - `docs/engineering-rules.md` for project engineering standards.

## Product Direction
- Phase-first approach:
  1. Audio prototype and interaction realism.
  2. Training/use-case validation.
  3. Platform features (accounts, progress, subscriptions, courses, CRUD).

## Open Questions
- Should we overlay CH2 controls next or complete CH1 with HPF/AUX first?
- Do we want interactive on-image LED meter alignment to MG meter area?

## Research Backlog
- Understand MG16XU signal flow and control behavior.
- Identify practical browser audio architecture for mixer simulation.
- Define realistic MVP controls and DSP scope.
- Compare analog-style channel strip and digital console scene/workflow for future SQ5 phase.

## Decisions Log
- 2026-03-10: Start with prototype-first roadmap focused on MG16XU-inspired analog mixer behavior.
- 2026-03-10: Lock desktop MVP to one channel with gain and fader using sample test audio.
- 2026-03-10: Use Next.js as project framework.
- 2026-03-10: Reset repository and scaffolded from official Next.js initializer (`npx create-next-app@latest`).
- 2026-03-10: Refactored Phase 1 into modular Tailwind components with dedicated audio hook and constants.
- 2026-03-10: Switched from slider widgets to direct drag controls; implemented code-built MG16XU-style board layout.
- 2026-03-10: Added pan control and true left/right speaker activity indicators from channel split analysis.
- 2026-03-10: Added true 3-band EQ (high/mid/low biquad filters).
- 2026-03-10: Switched to image-trace approach with absolute draggable control overlays on MG16XU PNG.

## Current Build Snapshot
- `MixerPrototype` now includes:
  - `next/image` board render from `/images/mg16xu.png`.
  - CH1 overlay controls positioned by percentages.
  - Live values readout for gain/EQ/pan/fader.
  - L/R speaker active indicators and glow based on actual channel level.
  - One looping test clip route: source -> gain -> EQ high -> EQ mid -> EQ low -> pan -> fader -> output.

## Next Actions
- Fine-tune overlay coordinates by visual iteration for tighter alignment.
- Add extra CH1 controls (HPF, AUX/FX send) as overlays.
- Add mic input as alternate source.
