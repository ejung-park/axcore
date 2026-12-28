import { useCallback, useEffect, useRef, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: T }

/**
 * 화면이 열릴 때 자료를 불러오고, 불러오는 중과 실패 상태를 함께 돌려준다.
 *
 * deps 가 바뀌면 처음부터 다시 불러온다. reload 는 보이던 자료를 그대로 둔 채
 * 새 자료로 바꾼다. 저장한 뒤 화면을 새로 맞출 때 쓴다.
 *
 * @param load 자료를 불러오는 함수
 * @param deps load 가 기대는 값
 * @example
 * const { state, reload } = useAsync(() => listEmployees(), [])
 */
export function useAsync<T>(load: () => Promise<T>, deps: readonly unknown[]) {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' })
  const [tick, setTick] = useState(0)
  const lastTick = useRef(0)

  useEffect(() => {
    let cancelled = false
    const isReload = lastTick.current !== tick
    lastTick.current = tick
    setState((prev) => (isReload && prev.status === 'ready' ? prev : { status: 'loading' }))
    load().then(
      (data) => {
        if (!cancelled) setState({ status: 'ready', data })
      },
      () => {
        if (!cancelled) setState({ status: 'error' })
      },
    )
    return () => {
      cancelled = true
    }
    // load 는 렌더링마다 새로 만들어지므로 deps 로만 다시 불러올 때를 정한다.
  }, [...deps, tick])

  const reload = useCallback(() => setTick((n) => n + 1), [])
  return { state, reload }
}
