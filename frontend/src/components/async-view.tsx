import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/typography'
import type { AsyncState } from '@/lib/use-async'

interface AsyncViewProps<T> {
  state: AsyncState<T>
  onRetry: () => void
  children: (data: T) => ReactNode
}

/**
 * 불러오는 중, 실패, 완료 세 상태를 같은 모양으로 보여 준다.
 * useAsync 가 돌려준 state 를 그대로 넘긴다.
 */
export function AsyncView<T>({ state, onRetry, children }: AsyncViewProps<T>) {
  const { t } = useTranslation()
  if (state.status === 'loading') {
    return (
      <Text role="status" tone="muted">
        {t('common.loading')}
      </Text>
    )
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3">
        <Text tone="danger">{t('common.loadFailed')}</Text>
        <Button variant="outline" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      </div>
    )
  }
  return <>{children(state.data)}</>
}
