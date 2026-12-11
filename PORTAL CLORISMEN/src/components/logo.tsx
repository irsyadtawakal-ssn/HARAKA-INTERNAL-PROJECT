export function Logo({ size = "md", className = "" }: { size?: "md" | "lg"; className?: string }) {
  const word = size === "lg" ? "text-5xl sm:text-6xl" : "text-2xl";
  const badge =
    size === "lg"
      ? "rounded-lg px-2.5 py-1 text-sm sm:text-base tracking-[0.2em]"
      : "rounded-md px-1.5 py-0.5 text-[0.62rem] tracking-[0.18em]";
  return (
    <span className={`inline-flex items-center gap-3 font-display text-white select-none ${className}`} aria-label="Clorismen">
      <span className={`${word} leading-none tracking-tight`}>
        <span className="font-light">Clo</span>
        <span className="font-extrabold">ris</span>
      </span>
      <span className={`bg-sky-brand font-bold text-white shadow-[0_0_24px_-4px_rgb(56_189_248/0.8)] ${badge}`}>MEN</span>
    </span>
  );
}
