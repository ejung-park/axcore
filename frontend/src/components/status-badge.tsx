import { useTranslation } from 'react-i18next'

import type { AccountStatus } from '@/api'
import { cn } from '@/lib/utils'

const STYLE: Record<AccountStatus, { mark: string; className: string }> = {
  active: { mark: '●', className: 'text-success' },
  invited: { mark: '◐', className: 'text-warning' },
  inactive: { mark: '○', className: 'text-muted-foreground' },
}

/** 계정 상태를 기호와 글자로 함께 보여 준다. 색만으로 구별하지 않는다. */
export function StatusBadge({ status }: { status: AccountStatus }) {
  const { t } = useTranslation()
  const { mark, className } = STYLE[status]
  return (
    <span className={cn('whitespace-nowrap', className)}>
      <span aria-hidden="true">{mark}</span> {t(`status.${status}`)}
    </span>
  )
}
