import { useEffect, useState } from "react";
import Header from "./components/Header";
import Home from "./screens/Home";
import Practice from "./screens/Practice";
import Competition from "./screens/Competition";
import { primeVoices, setVoiceByURI } from "./lib/speech";

type Screen = "home" | "practice" | "competition";

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [voiceURI, setVoiceURIState] = useState<string | null>(null);

  function changeVoice(uri: string | null) {
    setVoiceURIState(uri);
    setVoiceByURI(uri);
  }

  useEffect(() => {
    primeVoices();
  }, []);

  return (
    <div className="min-h-full flex flex-col">
      <Header onHome={() => setScreen("home")} />
      <main className="flex-1">
        {screen === "home" && (
          <Home
            onPractice={() => setScreen("practice")}
            onCompetition={() => setScreen("competition")}
          />
        )}
        {screen === "practice" && (
          <Practice onBack={() => setScreen("home")} voiceURI={voiceURI} onVoiceChange={changeVoice} />
        )}
        {screen === "competition" && (
          <Competition onBack={() => setScreen("home")} voiceURI={voiceURI} onVoiceChange={changeVoice} />
        )}
      </main>
      <footer className="text-center text-xs text-white/40 py-6">
        UCMAS Competition · Listening &amp; Flash · Built for students &amp; coaches
      </footer>
    </div>
  );
}
