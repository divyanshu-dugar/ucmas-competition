import { useState } from "react";
import Runner from "../components/Runner";
import type { RunnerMode } from "../components/Runner";
import { GAP_DEFAULT } from "../lib/speech";
import SpeedControl from "../components/SpeedControl";
import VoicePicker from "../components/VoicePicker";
import { generate } from "../lib/generator";
import type { Formula } from "../data/competition";

const FORMULAS: Formula[] = [
  "Free",
  "Without Formula",
  "+SF",
  "+/- SF",
  "+BF",
  "Mixed Family",
];

export default function Practice({
  onBack,
  voiceURI,
  onVoiceChange,
}: {
  onBack: () => void;
  voiceURI: string | null;
  onVoiceChange: (uri: string | null) => void;
}) {
  const [mode, setMode] = useState<RunnerMode>("listening");
  const [gapMs, setGapMs] = useState<number>(GAP_DEFAULT);
  const [digits, setDigits] = useState(1);
  const [rows, setRows] = useState(5);
  const [formula, setFormula] = useState<Formula>("Free");

  const [running, setRunning] = useState(false);
  const [question, setQuestion] = useState(() => generate(1, 5, "Free"));

  function startRun() {
    setQuestion(generate(digits, rows, formula));
    setRunning(true);
  }
  function nextRun() {
    setQuestion(generate(digits, rows, formula));
    // restart by toggling
    setRunning(false);
    setTimeout(() => setRunning(true), 0);
  }

  return (
    <div className="px-4 sm:px-8 pb-16 max-w-5xl mx-auto">
      <button onClick={onBack} className="btn btn-secondary !py-2 !px-3 text-sm mb-6">
        ← Home
      </button>

      {!running ? (
        <div className="glass p-6 sm:p-8">
          <h2 className="text-2xl font-bold mb-1">Practice</h2>
          <p className="text-white/60 text-sm mb-6">
            Configure your drill and press Start.
          </p>

          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Mode">
              <div className="flex gap-2">
                {(["listening", "flash"] as RunnerMode[]).map(m => (
                  <Toggle key={m} active={mode === m} onClick={() => setMode(m)}>
                    {m === "listening" ? "🎧 Listening" : "⚡ Flash"}
                  </Toggle>
                ))}
              </div>
            </Field>

            <div className="sm:col-span-1">
              <SpeedControl gapMs={gapMs} onChange={setGapMs} />
            </div>

            <Field label="Digits">
              <input
                type="number"
                min={1}
                max={6}
                value={digits}
                onChange={e => setDigits(clamp(parseInt(e.target.value || "1", 10), 1, 6))}
                className="field"
              />
            </Field>

            <Field label="Rows">
              <input
                type="number"
                min={2}
                max={50}
                value={rows}
                onChange={e => setRows(clamp(parseInt(e.target.value || "2", 10), 2, 50))}
                className="field"
              />
            </Field>

            <Field label="Formula">
              <select
                value={formula}
                onChange={e => setFormula(e.target.value as Formula)}
                className="field"
              >
                {FORMULAS.map(f => (
                  <option key={f} value={f} className="bg-ucmas-deep">
                    {f}
                  </option>
                ))}
              </select>
            </Field>

            <div className="sm:col-span-2">
              <VoicePicker voiceURI={voiceURI} onChange={onVoiceChange} />
            </div>
          </div>

          <button onClick={startRun} className="btn btn-primary mt-8 w-full sm:w-auto">
            Start Practice
          </button>
        </div>
      ) : (
        <Runner
          mode={mode}
          gapMs={gapMs}
          question={question}
          questionLabel="Practice"
          onNext={nextRun}
          onCancel={() => setRunning(false)}
        />
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label mb-2">{label}</div>
      {children}
    </div>
  );
}

function Toggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-xl px-3 py-2.5 font-semibold border transition ${
        active
          ? "bg-ucmas-gold text-ucmas-deep border-ucmas-gold"
          : "bg-white/5 text-white/80 border-white/10 hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}

function clamp(n: number, lo: number, hi: number) {
  if (Number.isNaN(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}
