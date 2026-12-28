interface HeroBackdropProps {
  src: string | null
}

/** The API returns a medium size; full-width artwork needs the larger TMDB rendition. */
const toLargeBackdrop = (url: string) => url.replace('/w780/', '/w1280/')

/** Full-bleed artwork that fades into the page so text stays readable on top of it. */
export function HeroBackdrop({ src }: HeroBackdropProps) {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-card">
      {src && (
        <img
          src={toLargeBackdrop(src)}
          alt=""
          fetchPriority="high"
          className="size-full object-cover object-[center_20%]"
        />
      )}
      <div className="absolute inset-0 bg-linear-to-r from-background/85 via-background/40 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-background via-background/30 via-45% to-transparent" />
    </div>
  )
}
