export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-white select-none ${className}`} aria-label="Clorismen">
      <span className="text-2xl leading-none tracking-tight">
        <span className="font-light">Clo</span>
        <span className="font-extrabold">ris</span>
      </span>
      <span className="rounded-md bg-sky-brand px-1.5 py-0.5 text-[0.62rem] font-bold tracking-[0.18em] text-white shadow-[0_0_20px_-4px_rgb(56_189_248/0.8)]">
        MEN
      </span>
    </span>
  );
}
