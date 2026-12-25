import { QueryClient } from '@tanstack/react-query'

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        // 4xx повторять бессмысленно
        retry: (count, error) => count < 2 && !(error.response?.status >= 400 && error.response.status < 500),
      },
    },
  })
