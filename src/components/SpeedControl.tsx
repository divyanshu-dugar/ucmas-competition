import { GAP_MAX, GAP_MIN, SPEEDS, buildSpeed, gapForPreset, labelForGap } from "../lib/speech";
import type { Speed } from "../lib/speech";

interface Props {
  gapMs: number;
  onChange: (g: number) => void;
}

export default function SpeedControl({ gapMs, onChange }: Props) {
  const cfg = buildSpeed(gapMs);
  const presets: Speed[] = ["slow", "normal", "fast"];
  const activePreset = presets.find(p => SPEEDS[p].gapMs === gapMs);

  // Slider is "tempo" (higher = faster). Invert gap range for intuitive direction.
  const tempo = GAP_MAX + GAP_MIN - gapMs;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="label">Speed</div>
        <div className="text-xs text-white/60 font-mono">
          {gapMs} ms gap · {cfg.rate.toFixed(2)}× rate
        </div>
      </div>

      <div className="flex gap-2 mb-3">
        {presets.map(p => (
          <button
            key={p}
            type="button"
            onClick={() => onChange(gapForPreset(p))}
            className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold border transition ${
              activePreset === p
                ? "bg-ucmas-gold text-ucmas-deep border-ucmas-gold"
                : "bg-white/5 text-white/80 border-white/10 hover:bg-white/10"
            }`}
          >
            {p[0].toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-[11px] text-white/50 w-10 text-right">🐢 Slow</span>
        <input
          type="range"
          min={GAP_MIN}
          max={GAP_MAX}
          step={10}
          value={tempo}
          onChange={e => onChange(GAP_MAX + GAP_MIN - parseInt(e.target.value, 10))}
          className="ucmas-range flex-1"
          aria-label="Custom speed"
          style={{ ["--val" as any]: `${((tempo - GAP_MIN) / (GAP_MAX - GAP_MIN)) * 100}%` }}
        />
        <span className="text-[11px] text-white/50 w-10">Fast 🐇</span>
      </div>

      <div className="mt-2 text-center text-xs">
        <span className="chip">{labelForGap(gapMs)} · custom</span>
      </div>
    </div>
  );
}
