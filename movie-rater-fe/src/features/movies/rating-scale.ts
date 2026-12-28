export const RATING_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

/** How much of the given point a rating covers, in halves. */
export function pointFill(point: number, rating: number): 0 | 0.5 | 1 {
  if (rating >= point) return 1
  return rating === point - 0.5 ? 0.5 : 0
}
