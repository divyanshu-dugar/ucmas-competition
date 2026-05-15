interface Props {
  onPractice: () => void;
  onCompetition: () => void;
}

export default function Home({ onPractice, onCompetition }: Props) {
  return (
    <div className="px-4 sm:px-8 pb-16">
      <section className="max-w-5xl mx-auto text-center pt-10 sm:pt-16">
        <div className="inline-flex chip mb-6">
          <span>🇨🇦</span> UCMAS Abacus & Mental Math · 2026
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold leading-tight">
          Train your mind. <span className="text-ucmas-gold">Win the round.</span>
        </h1>
        <p className="mt-5 text-white/70 max-w-2xl mx-auto text-lg">
          Listening and Flash anzan practice — built for UCMAS students. Pick a category and run
          through the official competition rounds, or practice freely with your own digits, rows
          and speed.
        </p>

        <div className="mt-10 grid sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
          <button
            onClick={onCompetition}
            className="glass p-7 text-left hover:bg-white/[0.12] transition group"
          >
            <div className="text-3xl mb-3">🏆</div>
            <div className="text-xl font-bold">Competition Mode</div>
            <p className="text-white/70 mt-2 text-sm">
              Walk through every round of a UCMAS category — Pre-Foundation through Advance —
              just like the real Listening / Flash event.
            </p>
            <div className="mt-4 text-ucmas-gold text-sm font-semibold opacity-80 group-hover:opacity-100">
              Start competition →
            </div>
          </button>

          <button
            onClick={onPractice}
            className="glass p-7 text-left hover:bg-white/[0.12] transition group"
          >
            <div className="text-3xl mb-3">🎯</div>
            <div className="text-xl font-bold">Practice Mode</div>
            <p className="text-white/70 mt-2 text-sm">
              Choose your digits, rows, formula and speed. Listening or Flash — drill exactly what
              you want to improve.
            </p>
            <div className="mt-4 text-ucmas-gold text-sm font-semibold opacity-80 group-hover:opacity-100">
              Start practice →
            </div>
          </button>
        </div>

        <div className="mt-14 grid sm:grid-cols-3 gap-4 text-left max-w-4xl mx-auto">
          <FeatureCard
            emoji="🎧"
            title="Listening (Anzan)"
            text="Numbers are called out one at a time. The official UCMAS listening event."
          />
          <FeatureCard
            emoji="⚡"
            title="Flash"
            text="Numbers flash on screen one by one — train your visual speed."
          />
          <FeatureCard
            emoji="⚙️"
            title="Slow · Normal · Fast"
            text="Three real speeds that actually change the gap between numbers."
          />
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ emoji, title, text }: { emoji: string; title: string; text: string }) {
  return (
    <div className="glass p-5">
      <div className="text-2xl">{emoji}</div>
      <div className="font-bold mt-2">{title}</div>
      <p className="text-sm text-white/70 mt-1">{text}</p>
    </div>
  );
}
