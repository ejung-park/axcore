import type { ReactNode } from 'react'

import { Heading, Text } from '@/components/ui/typography'

import { cn } from '@/lib/utils'

interface PanelProps {
  title?: string
  description?: ReactNode
  className?: string
  children: ReactNode
}

/** 테두리가 있는 묶음. 제목이 있으면 그 제목이 묶음의 이름이 된다. */
export function Panel({ title, description, className, children }: PanelProps) {
  return (
    <section
      aria-label={title}
      className={cn('flex flex-col gap-3.5 rounded-lg border border-border p-5', className)}
    >
      {title && (
        <div>
          <Heading>{title}</Heading>
          {description && (
            <Text as="div" size="sm" tone="muted">
              {description}
            </Text>
          )}
        </div>
      )}
      {children}
    </section>
  )
}

/** 표를 감싸는 테두리. 좁은 화면에서는 표만 가로로 움직인다. */
export function TableFrame({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto rounded-lg border border-border">{children}</div>
}
