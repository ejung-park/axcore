import type { ReactNode } from 'react'

import { Heading, Text } from '@/components/ui/typography'

interface PageHeaderProps {
  /** 제목 위에 작게 보이는 위치 안내 */
  breadcrumb?: string
  title: string
  description?: ReactNode
  /** 오른쪽에 놓는 버튼들 */
  actions?: ReactNode
}

/** 화면 맨 위의 제목 줄. 모든 관리자 화면이 같은 모양을 쓴다. */
export function PageHeader({ breadcrumb, title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        {breadcrumb && (
          <Text as="div" size="sm" tone="muted">
            {breadcrumb}
          </Text>
        )}
        <Heading size="page">{title}</Heading>
        {description && (
          <Text as="div" tone="muted">
            {description}
          </Text>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}
