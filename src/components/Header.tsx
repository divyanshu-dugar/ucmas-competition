interface Props {
  onHome: () => void;
}

export default function Header({ onHome }: Props) {
  return (
    <header className="px-4 sm:px-8 py-4 flex items-center justify-between">
      <button onClick={onHome} className="flex items-center gap-3 group">
        <div className="w-10 h-10 rounded-xl bg-ucmas-red text-white grid place-items-center font-extrabold shadow-lg shadow-red-900/40 group-hover:scale-105 transition">
          U
        </div>
        <div className="leading-tight text-left">
          <div className="font-extrabold tracking-wide">UCMAS</div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-white/60">
            Listening · Flash
          </div>
        </div>
      </button>
      <a
        href="https://ucmas.ca"
        target="_blank"
        rel="noreferrer"
        className="text-xs text-white/50 hover:text-white/80"
      >
        ucmas.ca ↗
      </a>
    </header>
  );
}
