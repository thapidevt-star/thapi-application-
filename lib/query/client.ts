import { QueryClient } from '@tanstack/react-query';

export const STALE = {
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
  wallets: 15 * 1000,
  transactions: 30 * 1000,
  fiveMinutes: 5 * 60 * 1000,
  cards: 60 * 1000,
} as const;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'always',
      retry: false,
      staleTime: STALE.transactions,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
    mutations: { networkMode: 'always', retry: false },
  },
});

export function resetQueryCache(): void {
  void queryClient.cancelQueries();
  queryClient.clear();
}
