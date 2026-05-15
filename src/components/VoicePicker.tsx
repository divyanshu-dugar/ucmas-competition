import { useEffect, useState } from "react";
import { listEnglishVoices, primeVoices, speak } from "../lib/speech";

interface Props {
  voiceURI: string | null;
  onChange: (uri: string | null) => void;
}

export default function VoicePicker({ voiceURI, onChange }: Props) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    let cancelled = false;
    primeVoices().then(() => {
      if (!cancelled) setVoices(listEnglishVoices());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function preview() {
    speak("Plus seven, minus three, plus five. The answer is nine.", 1.05);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="label">Voice</div>
        <button
          type="button"
          onClick={preview}
          className="text-xs text-ucmas-gold hover:underline"
        >
          🔊 Preview
        </button>
      </div>
      <select
        value={voiceURI ?? ""}
        onChange={e => onChange(e.target.value || null)}
        className="field"
      >
        <option value="" className="bg-ucmas-deep">
          Default (auto-pick)
        </option>
        {voices.map(v => (
          <option key={v.voiceURI} value={v.voiceURI} className="bg-ucmas-deep">
            {v.name} — {v.lang}
            {v.localService ? "" : " ☁"}
          </option>
        ))}
      </select>
      {voices.length === 0 && (
        <p className="mt-2 text-[11px] text-white/50">
          No voices loaded yet. Try Preview once to wake the speech engine.
        </p>
      )}
    </div>
  );
}
