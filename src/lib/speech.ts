export type Speed = "slow" | "normal" | "fast";

export interface SpeedConfig {
  rate: number;       // SpeechSynthesis rate
  gapMs: number;      // gap between numbers (listening)
  flashMs: number;    // visible time per number (flash)
  flashGapMs: number; // blank between numbers (flash)
}

export const SPEEDS: Record<Speed, SpeedConfig> = {
  slow:   { rate: 0.85, gapMs: 1200, flashMs: 900, flashGapMs: 350 },
  normal: { rate: 1.05, gapMs: 750,  flashMs: 600, flashGapMs: 220 },
  fast:   { rate: 1.35, gapMs: 420,  flashMs: 380, flashGapMs: 140 },
};

// Tunable slider bounds (gap between numbers, ms)
export const GAP_MIN = 150;
export const GAP_MAX = 1800;
export const GAP_DEFAULT = SPEEDS.normal.gapMs;

export function gapForPreset(s: Speed): number {
  return SPEEDS[s].gapMs;
}

// Build a full SpeedConfig from a single gap value. Rate scales smoothly so
// faster gaps come with slightly faster speech.
export function buildSpeed(gapMs: number): SpeedConfig {
  const g = Math.max(GAP_MIN, Math.min(GAP_MAX, gapMs));
  // Map gap [GAP_MAX..GAP_MIN] -> rate [0.75..1.5]
  const t = (GAP_MAX - g) / (GAP_MAX - GAP_MIN);
  const rate = +(0.75 + t * 0.75).toFixed(2);
  return {
    rate,
    gapMs: g,
    flashMs: Math.round(g * 0.85),
    flashGapMs: Math.round(g * 0.32),
  };
}

export function labelForGap(gapMs: number): string {
  if (gapMs >= 1000) return "Slow";
  if (gapMs >= 600) return "Normal";
  return "Fast";
}

let cachedVoice: SpeechSynthesisVoice | null = null;
let selectedVoiceURI: string | null = null;

export function listEnglishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  return window.speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
}

export function setVoiceByURI(uri: string | null) {
  selectedVoiceURI = uri;
  cachedVoice = null;
}

export function getSelectedVoiceURI(): string | null {
  return selectedVoiceURI;
}

export function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (selectedVoiceURI) {
    const exact = voices.find(v => v.voiceURI === selectedVoiceURI);
    if (exact) return exact;
  }
  if (cachedVoice) return cachedVoice;

  // Prefer English, female-ish, then any English
  const preferred =
    voices.find(v => /en[-_]/i.test(v.lang) && /(female|samantha|google|zira|karen)/i.test(v.name)) ||
    voices.find(v => /^en/i.test(v.lang)) ||
    voices[0];
  cachedVoice = preferred;
  return preferred;
}

export function primeVoices(): Promise<void> {
  return new Promise(resolve => {
    if (typeof window === "undefined" || !window.speechSynthesis) return resolve();
    const s = window.speechSynthesis;
    if (s.getVoices().length) { pickVoice(); return resolve(); }
    const handler = () => {
      pickVoice();
      s.removeEventListener("voiceschanged", handler);
      resolve();
    };
    s.addEventListener("voiceschanged", handler);
    // Fallback timeout
    setTimeout(() => resolve(), 1500);
  });
}

export function speak(text: string, rate: number): Promise<void> {
  return new Promise(resolve => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      return resolve();
    }
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.rate = rate;
    u.pitch = 1.0;
    u.volume = 1.0;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

export function cancelSpeech() {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function spokenForNumber(n: number): string {
  // For negative numbers, say "minus X"
  if (n < 0) return `minus ${Math.abs(n)}`;
  return `plus ${n}`;
}
