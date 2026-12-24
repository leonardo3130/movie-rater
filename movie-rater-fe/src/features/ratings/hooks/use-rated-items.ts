import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRatedItems } from '../../../api/endpoints/ratings'
import type { RatedItemsQueryDto } from '@src/types/rating'

export function useRatedItems(query: RatedItemsQueryDto) {
  return useQuery({
    queryKey: ['ratings', query],
    queryFn: () => getRatedItems(query),
    placeholderData: keepPreviousData,
  })
}
