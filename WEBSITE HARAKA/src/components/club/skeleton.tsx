/** Bayangan halaman selagi dimuat. Baru muncul setelah 200ms supaya perpindahan cepat tidak berkedip. */
export function ClubSkeleton() {
  return (
    <div className="delayed-skeleton animate-pulse blur-[2px]" role="status" aria-label="Memuat">
      <div className="bg-ink-100 mb-2 h-8 w-56 max-w-full rounded-lg" />
      <div className="bg-ink-100 mb-5 h-4 w-80 max-w-full rounded" />
      <div className="grid gap-3 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-ink-100 h-40 rounded-2xl" />
        ))}
      </div>
      <div className="bg-ink-100 mt-3 h-56 rounded-2xl" />
    </div>
  )
}
