export function CountdownTiles({ seconds }: { seconds: number }) {
  const values = [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
  return (
    <div
      role="timer"
      aria-label="Campaign countdown"
      className="flex shrink-0 gap-1.5 md:gap-2"
    >
      {values.map((value, index) => (
        <div
          key={index}
          className="flex min-w-14 flex-col items-center rounded-xl bg-brand-night px-2 py-2.5 md:min-w-18 md:py-3"
        >
          <span className="tabular-metrics text-2xl leading-none font-extrabold text-brand-yellow md:text-3xl">
            {String(value).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[9px] tracking-widest text-white/70">
            {["HRS", "MIN", "SEC"][index]}
          </span>
        </div>
      ))}
    </div>
  )
}
