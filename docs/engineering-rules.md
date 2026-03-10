# Engineering Rules

These are project rules for building this app with a senior-engineering mindset.

1. Keep `app/` pages thin and push behavior into reusable components and hooks.
2. Store tuneable values in `lib/constants/` instead of hardcoding in components.
3. Keep audio/DSP logic in `hooks/` and `lib/audio/`, not in presentational components.
4. Build features incrementally behind clear phases, and update `memory.md` after each milestone.
5. Prefer clear names, single-purpose modules, and low coupling between UI and audio engine.
6. Validate changes with `npm run lint` before handoff.
