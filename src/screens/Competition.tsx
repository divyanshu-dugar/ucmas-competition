import { useMemo, useState } from "react";
import { CATEGORIES } from "../data/competition";
import type { CategoryGroup, Round } from "../data/competition";
import Runner from "../components/Runner";
import type { RunnerMode } from "../components/Runner";
import { GAP_DEFAULT } from "../lib/speech";
import SpeedControl from "../components/SpeedControl";
import VoicePicker from "../components/VoicePicker";
import { generate } from "../lib/generator";
import type { Question } from "../lib/generator";

type Stage = "pick-category" | "pick-options" | "running" | "done";

export default function Competition({
  onBack,
  voiceURI,
  onVoiceChange,
}: {
  onBack: () => void;
  voiceURI: string | null;
  onVoiceChange: (uri: string | null) => void;
}) {
  const [stage, setStage] = useState<Stage>("pick-category");
  const [category, setCategory] = useState<CategoryGroup | null>(null);
  const [mode, setMode] = useState<RunnerMode>("listening");
  const [gapMs, setGapMs] = useState<number>(GAP_DEFAULT);

  const [roundIndex, setRoundIndex] = useState(0);
  const [question, setQuestion] = useState<Question | null>(null);
  const [chosenRows, setChosenRows] = useState<number | null>(null);

  function pickCategory(cat: CategoryGroup) {
    setCategory(cat);
    setStage("pick-options");
  }

  function startCompetition() {
    if (!category) return;
    setRoundIndex(0);
    const r = category.rounds[0];
    const rows = r.rowOptions[Math.floor(Math.random() * r.rowOptions.length)];
    setChosenRows(rows);
    setQuestion(generate(r.digits, rows, r.formula || "Free"));
    setStage("running");
  }

  function nextRound() {
    if (!category) return;
    const next = roundIndex + 1;
    if (next >= category.rounds.length) {
      setStage("done");
      return;
    }
    const r = category.rounds[next];
    const rows = r.rowOptions[Math.floor(Math.random() * r.rowOptions.length)];
    setRoundIndex(next);
    setChosenRows(rows);
    setQuestion(generate(r.digits, rows, r.formula || "Free"));
  }

  return (
    <div className="px-4 sm:px-8 pb-16 max-w-5xl mx-auto">
      <button onClick={onBack} className="btn btn-secondary !py-2 !px-3 text-sm mb-6">
        ← Home
      </button>

      {stage === "pick-category" && (
        <CategoryPicker onPick={pickCategory} />
      )}

      {stage === "pick-options" && category && (
        <OptionsPicker
          category={category}
          mode={mode}
          gapMs={gapMs}
          setMode={setMode}
          setGapMs={setGapMs}
          voiceURI={voiceURI}
          onVoiceChange={onVoiceChange}
          onBack={() => setStage("pick-category")}
          onStart={startCompetition}
        />
      )}

      {stage === "running" && category && question && (
        <RunningView
          category={category}
          round={category.rounds[roundIndex]}
          chosenRows={chosenRows!}
          totalRounds={category.rounds.length}
          mode={mode}
          gapMs={gapMs}
          setGapMs={setGapMs}
          question={question}
          onNext={nextRound}
          onCancel={() => setStage("pick-options")}
          isLast={roundIndex === category.rounds.length - 1}
        />
      )}

      {stage === "done" && category && (
        <DoneView
          category={category}
          onAgain={() => setStage("pick-options")}
          onHome={onBack}
        />
      )}
    </div>
  );
}

function CategoryPicker({ onPick }: { onPick: (c: CategoryGroup) => void }) {
  return (
    <div>
      <h2 className="text-2xl sm:text-3xl font-extrabold mb-2">Choose your category</h2>
      <p className="text-white/60 mb-6">
        Each category runs through its official rounds (digits × rows × formula).
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        {CATEGORIES.map(c => (
          <button
            key={c.id}
            onClick={() => onPick(c)}
            className="glass p-5 text-left hover:bg-white/[0.12] transition"
          >
            <div className="flex items-center justify-between">
              <div className="text-xl font-bold">{c.name}</div>
              <span className="chip">{c.letters}</span>
            </div>
            <div className="text-white/60 text-sm mt-1">{c.description}</div>
            <div className="text-xs text-white/50 mt-3">
              {c.rounds.length} rounds · {c.mode}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function OptionsPicker({
  category,
  mode,
  gapMs,
  setMode,
  setGapMs,
  voiceURI,
  onVoiceChange,
  onBack,
  onStart,
}: {
  category: CategoryGroup;
  mode: RunnerMode;
  gapMs: number;
  setMode: (m: RunnerMode) => void;
  setGapMs: (g: number) => void;
  voiceURI: string | null;
  onVoiceChange: (uri: string | null) => void;
  onBack: () => void;
  onStart: () => void;
}) {
  return (
    <div className="glass p-6 sm:p-8">
      <button onClick={onBack} className="text-sm text-white/60 hover:text-white mb-3">
        ← Categories
      </button>
      <h2 className="text-2xl font-extrabold">{category.name}</h2>
      <div className="text-white/60 text-sm">{category.description}</div>
      <div className="flex flex-wrap gap-2 mt-3">
        <span className="chip">{category.letters}</span>
        <span className="chip">{category.mode}</span>
        {category.formulas && <span className="chip">{category.formulas}</span>}
        <span className="chip">{category.rounds.length} rounds</span>
      </div>

      <div className="grid sm:grid-cols-2 gap-5 mt-7">
        <div>
          <div className="label mb-2">Mode</div>
          <div className="flex gap-2">
            {(["listening", "flash"] as RunnerMode[]).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 rounded-xl px-3 py-2.5 font-semibold border transition ${
                  mode === m
                    ? "bg-ucmas-gold text-ucmas-deep border-ucmas-gold"
                    : "bg-white/5 text-white/80 border-white/10 hover:bg-white/10"
                }`}
              >
                {m === "listening" ? "🎧 Listening" : "⚡ Flash"}
              </button>
            ))}
          </div>
        </div>
        <div>
          <SpeedControl gapMs={gapMs} onChange={setGapMs} />
        </div>
        <div className="sm:col-span-2">
          <VoicePicker voiceURI={voiceURI} onChange={onVoiceChange} />
        </div>
      </div>

      <div className="mt-7">
        <div className="label mb-2">Round preview</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {category.rounds.map(r => (
            <div key={r.index} className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm">
              <div className="font-semibold">Round {r.index}</div>
              <div className="text-white/60 text-xs">
                {r.digits}D · {r.rowOptions.join("/")} rows
                {r.formula ? ` · ${r.formula}` : ""}
              </div>
            </div>
          ))}
        </div>
      </div>

      <button onClick={onStart} className="btn btn-primary mt-8 w-full sm:w-auto text-lg">
        Begin Competition
      </button>
    </div>
  );
}

function RunningView({
  category,
  round,
  chosenRows,
  totalRounds,
  mode,
  gapMs,
  setGapMs,
  question,
  onNext,
  onCancel,
  isLast,
}: {
  category: CategoryGroup;
  round: Round;
  chosenRows: number;
  totalRounds: number;
  mode: RunnerMode;
  gapMs: number;
  setGapMs: (g: number) => void;
  question: Question;
  onNext: () => void;
  onCancel: () => void;
  isLast: boolean;
}) {
  const progress = useMemo(
    () => Math.round(((round.index - 1) / totalRounds) * 100),
    [round.index, totalRounds]
  );
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-sm text-white/60">{category.name} · {category.letters}</div>
          <div className="text-2xl font-extrabold">
            Round {round.index} <span className="text-white/40">/ {totalRounds}</span>
          </div>
        </div>
        <span className="chip">{chosenRows} rows · {round.digits}D</span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-ucmas-gold transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      <Runner
        mode={mode}
        gapMs={gapMs}
        question={question}
        questionLabel={`Round ${round.index}`}
        onNext={onNext}
        onCancel={onCancel}
        isLast={isLast}
      />
      <details className="mt-4 max-w-3xl mx-auto">
        <summary className="cursor-pointer text-xs text-white/60 hover:text-white/80">
          Adjust speed mid-competition
        </summary>
        <div className="glass mt-3 p-4">
          <SpeedControl gapMs={gapMs} onChange={setGapMs} />
          <p className="mt-2 text-[11px] text-white/50">
            New speed applies from the next round.
          </p>
        </div>
      </details>
    </div>
  );
}

function DoneView({
  category,
  onAgain,
  onHome,
}: {
  category: CategoryGroup;
  onAgain: () => void;
  onHome: () => void;
}) {
  return (
    <div className="glass p-8 sm:p-12 text-center">
      <div className="text-6xl mb-4">🏅</div>
      <h2 className="text-3xl font-extrabold">Competition complete!</h2>
      <p className="text-white/70 mt-2">
        You finished all {category.rounds.length} rounds of {category.name}.
      </p>
      <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
        <button onClick={onAgain} className="btn btn-gold">Run again</button>
        <button onClick={onHome} className="btn btn-secondary">Home</button>
      </div>
    </div>
  );
}
