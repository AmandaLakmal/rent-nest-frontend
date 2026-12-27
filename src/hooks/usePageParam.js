import { useSearchParams } from 'react-router'

export function usePageParam() {
  const [params] = useSearchParams()
  return Math.max(0, Number.parseInt(params.get('page') ?? '0', 10) || 0)
}
