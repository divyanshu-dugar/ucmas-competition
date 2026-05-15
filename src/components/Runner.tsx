import { useEffect, useMemo, useRef, useState } from "react";
import type { Question } from "../lib/generator";
import { buildSpeed, cancelSpeech, labelForGap, speak } from "../lib/speech";

export type RunnerMode = "listening" | "flash";

type Phase =
  | "idle"
  | "countdown"
  | "playing"
  | "ready"
  | "set"
  | "show"
  | "awaiting-reveal"
  | "answer"
  | "done";

interface Props {
  mode: RunnerMode;
  gapMs: number;
  question: Question;
  questionLabel?: string;
  onNext: () => void;
  onCancel: () => void;
  isLast?: boolean;
}

const fmt = (n: number) => (n < 0 ? `−${Math.abs(n)}` : `+${n}`);

export default function Runner({
  mode,
  gapMs,
  question,
  questionLabel,
  onNext,
  onCancel,
  isLast,
}: Props) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [countdown, setCountdown] = useState(3);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const cancelRef = useRef(false);

  const cfg = useMemo(() => buildSpeed(gapMs), [gapMs]);

  // reset when question changes
  useEffect(() => {
    cancelRef.current = false;
    setPhase("idle");
    setCurrentIndex(-1);
    setCountdown(3);
  }, [question]);

  useEffect(() => {
    return () => {
      cancelRef.current = true;
      cancelSpeech();
    };
  }, []);

  async function start() {
    cancelRef.current = false;
    setPhase("countdown");
    for (let n = 3; n >= 1; n--) {
      if (cancelRef.current) return;
      setCountdown(n);
      await wait(700);
    }
    if (cancelRef.current) return;

    setPhase("playing");
    let lastSign: 1 | -1 | 0 = 0;
    for (let i = 0; i < question.numbers.length; i++) {
      if (cancelRef.current) return;
      setCurrentIndex(i);
      const num = question.numbers[i];
      if (mode === "listening") {
        const sign: 1 | -1 = num < 0 ? -1 : 1;
        // Speak sign word only on the first number's negative case, or whenever
        // the sign changes from the previous number. Otherwise speak just the digits.
        const sayWord =
          (i === 0 && sign === -1) || (i > 0 && sign !== lastSign);
        const text = sayWord
          ? `${sign === -1 ? "minus" : "plus"} ${Math.abs(num)}`
          : `${Math.abs(num)}`;
        lastSign = sign;
        await speak(text, cfg.rate);
        await wait(cfg.gapMs);
      } else {
        await wait(cfg.flashMs);
        setCurrentIndex(-1); // blank
        await wait(cfg.flashGapMs);
      }
    }
    if (cancelRef.current) return;
    setCurrentIndex(-1);

    // Ready / Set / Show sequence
    setPhase("ready");
    await wait(700);
    if (cancelRef.current) return;
    setPhase("set");
    await wait(700);
    if (cancelRef.current) return;
    setPhase("show");
    await speak("Show!", 1.1);
    await wait(250);
    if (cancelRef.current) return;
    // Wait for the student/judge to press Reveal Answer.
    setPhase("awaiting-reveal");
  }

  function reveal() {
    setPhase("answer");
    speak(`The answer is ${question.answer}`, 1.0);
  }

  function handleNext() {
    cancelRef.current = true;
    cancelSpeech();
    onNext();
  }

  function handleReplay() {
    cancelRef.current = true;
    cancelSpeech();
    // give the in-flight loop a tick to bail before restarting
    setTimeout(() => {
      cancelRef.current = false;
      setCurrentIndex(-1);
      setPhase("idle");
      // small delay so any pending speech is fully cancelled
      setTimeout(() => start(), 50);
    }, 30);
  }

  function handleCancel() {
    cancelRef.current = true;
    cancelSpeech();
    onCancel();
  }

  return (
    <div className="glass p-6 sm:p-10 max-w-3xl mx-auto w-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex flex-wrap gap-2">
          {questionLabel && <span className="chip">{questionLabel}</span>}
          <span className="chip">{question.digits} digit</span>
          <span className="chip">{question.rows} rows</span>
          <span className="chip">{question.formula}</span>
          <span className="chip uppercase">{mode}</span>
          <span className="chip uppercase">{labelForGap(gapMs)} · {gapMs}ms</span>
        </div>
        <button onClick={handleCancel} className="btn btn-secondary !py-2 !px-3 text-sm">
          Exit
        </button>
      </div>

      <div className="min-h-[260px] sm:min-h-[340px] flex items-center justify-center select-none">
        {phase === "idle" && (
          <button onClick={start} className="btn btn-gold text-xl px-10 py-5">
            ▶ Start
          </button>
        )}

        {phase === "countdown" && (
          <div className="text-7xl sm:text-9xl font-extrabold text-ucmas-gold animate-pop" key={countdown}>
            {countdown}
          </div>
        )}

        {phase === "playing" && (
          <div className="text-center">
            {mode === "flash" ? (
              currentIndex >= 0 ? (
                <div
                  key={currentIndex}
                  className="font-digit text-7xl sm:text-9xl font-bold animate-flashIn text-white"
                >
                  {fmt(question.numbers[currentIndex])}
                </div>
              ) : (
                <div className="text-7xl sm:text-9xl opacity-20">·</div>
              )
            ) : (
              <div className="flex flex-col items-center gap-4">
                <div className="text-6xl animate-floatY">🎧</div>
                <div className="text-white/70 font-medium">Listening… stay focused</div>
                <div className="text-sm text-white/40">
                  {currentIndex + 1} / {question.numbers.length}
                </div>
              </div>
            )}
          </div>
        )}

        {(phase === "ready" || phase === "set" || phase === "show") && (
          <div
            key={phase}
            className={`text-6xl sm:text-8xl font-extrabold animate-pop ${
              phase === "ready"
                ? "text-ucmas-gold"
                : phase === "set"
                ? "text-orange-400"
                : "text-ucmas-red"
            }`}
          >
            {phase === "ready" ? "Ready" : phase === "set" ? "Set" : "Show!"}
          </div>
        )}

        {phase === "awaiting-reveal" && (
          <div className="text-center">
            <div className="label mb-4">Tap when you're ready</div>
            <button
              onClick={reveal}
              className="btn btn-gold text-2xl px-10 py-6 animate-pop"
            >
              👁 Reveal Answer
            </button>
            <div className="mt-3 text-xs text-white/50">
              The answer stays hidden until you press.
            </div>
          </div>
        )}

        {phase === "answer" && (
          <div className="text-center">
            <div className="label mb-3">Answer</div>
            <div className="font-digit text-7xl sm:text-9xl font-bold text-ucmas-gold animate-pop">
              {question.answer}
            </div>
          </div>
        )}
      </div>

      {phase === "awaiting-reveal" && (
        <div className="mt-6 flex justify-center">
          <button onClick={handleReplay} className="btn btn-secondary">
            ↻ Repeat the question
          </button>
        </div>
      )}

      {phase === "answer" && (
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <details className="text-sm text-white/70">
            <summary className="cursor-pointer select-none">Show called numbers</summary>
            <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-2 font-digit">
              {question.numbers.map((n, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-lg py-1.5 text-center">
                  {fmt(n)}
                </div>
              ))}
            </div>
          </details>
          <div className="flex gap-2">
            <button onClick={handleReplay} className="btn btn-secondary text-lg">
              ↻ Repeat
            </button>
            <button onClick={handleNext} className="btn btn-primary text-lg">
              {isLast ? "Finish" : "Next ▶"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function wait(ms: number) {
  return new Promise<void>(r => setTimeout(r, ms));
}
