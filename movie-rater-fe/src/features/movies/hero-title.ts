/** Short titles get poster-sized type; long ones step down so they stay on a few lines. */
export function heroTitleSize(title: string): string {
  if (title.length <= 12) return 'text-[clamp(3.5rem,13vw,11rem)] leading-[0.85]'
  if (title.length <= 26) return 'text-[clamp(2.75rem,8vw,7rem)] leading-[0.9]'
  return 'text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.95]'
}
