// Fetches all tickets + aggregate stats from the API once on mount and exposes
// loading / error / data state. The whole dataset is small (~80 rows), so we
// pull it once and filter/sort on the client for instant interactions.

import { useCallback, useEffect, useState } from 'react'
import { fetchTickets, fetchStats } from '../lib/api'
import type { Ticket, Stats } from '../lib/types'

interface UseTicketsResult {
  tickets: Ticket[]
  stats: Stats | null
  loading: boolean
  error: string | null
  reload: () => void
}

export function useTickets(): UseTicketsResult {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [t, s] = await Promise.all([fetchTickets(), fetchStats()])
      setTickets(t)
      setStats(s)
    } catch (e) {
      setError(
        e instanceof Error
          ? `${e.message}. Is the API server running on :4000? Try "npm run dev".`
          : 'Failed to load tickets.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { tickets, stats, loading, error, reload: load }
}
