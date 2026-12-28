const SLOTS = 4

/** The first posters of a list side by side. Missing ones stay as empty frames. */
export function ListCover({ posterUrls }: { posterUrls: string[] }) {
  return (
    <div aria-hidden="true" className="grid grid-cols-4 gap-1 overflow-hidden rounded-lg">
      {Array.from({ length: SLOTS }, (_, i) => (
        <div key={i} className="aspect-[2/3] overflow-hidden bg-popover">
          {posterUrls[i] && (
            <img
              src={posterUrls[i]}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-104"
            />
          )}
        </div>
      ))}
    </div>
  )
}
