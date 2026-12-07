import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/http'
import type { Journal } from '@/shared/types'

const parseJournal = (response: unknown): Journal => {
  let value = response

  for (let depth = 0; depth < 3; depth++) {
    if (Array.isArray(value)) return value as Journal

    if (typeof value === 'string') {
      try {
        value = JSON.parse(value) as unknown
        continue
      } catch {
        break
      }
    }

    if (value && typeof value === 'object') {
      const wrapped = value as Record<string, unknown>
      value = wrapped.data ?? wrapped.result
      continue
    }

    break
  }

  throw new Error('Journal response is not an array')
}

export const useJournal = () => {
  return useQuery<Journal>({
    queryKey: ['journal'],
    queryFn: async () => {
      const response = await http.get<unknown>('/api/journal')
      return parseJournal(response.data)
    },
    staleTime: 1000 * 60 * 5,
    refetchInterval: 1000 * 60 * 5,
  })
}
