'use client'

import React, { type FC, type PropsWithChildren, useEffect, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { clearStoredGrades } from '@/lib/browser-cache'
import { useRouter } from 'next-nprogress-bar'

const QueryProvider: FC<PropsWithChildren> = ({ children }) => {
  const router = useRouter()

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: false,
            refetchInterval: 300000, // 5 mins
            throwOnError: (error) => {
              if (error.message === 'UNAUTHORIZED') {
                queryClient.removeQueries()
                router.push('/login')
              }

              return false
            },
          },
        },
      }),
  )

  useEffect(() => {
    void clearStoredGrades().catch(() => undefined)
  }, [])

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

export default QueryProvider
