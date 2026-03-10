type TransportControlsProps = {
  isReady: boolean;
  status: string;
  onInitAudio: () => void;
  onPlay: () => void;
  onStop: () => void;
};

const BUTTON_BASE =
  'rounded-lg border px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40';

export function TransportControls({
  isReady,
  status,
  onInitAudio,
  onPlay,
  onStop,
}: TransportControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/50 p-3">
      <button
        type="button"
        onClick={onInitAudio}
        className={`${BUTTON_BASE} border-cyan-600/70 bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/30`}
      >
        Enable Audio
      </button>
      <button
        type="button"
        onClick={onPlay}
        disabled={!isReady}
        className={`${BUTTON_BASE} border-emerald-600/70 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30`}
      >
        Play Test Clip
      </button>
      <button
        type="button"
        onClick={onStop}
        disabled={!isReady}
        className={`${BUTTON_BASE} border-slate-600 bg-slate-700/60 text-slate-100 hover:bg-slate-600/70`}
      >
        Stop
      </button>
      <span className="ml-1 text-sm text-slate-300">{status}</span>
    </div>
  );
}
