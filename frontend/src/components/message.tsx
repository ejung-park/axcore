import type { ReactNode } from 'react'

import { Text } from '@/components/ui/typography'
import { cn } from '@/lib/utils'

interface MessageProps {
  /** success 는 처리 결과, error 는 실패나 입력 오류 */
  tone: 'success' | 'error'
  /** 문구가 없을 때도 한 줄 높이를 비워 두어 화면이 밀리지 않게 한다 */
  reserve?: boolean
  id?: string
  className?: string
  children?: ReactNode
}

/**
 * 처리 결과나 오류를 알리는 한 줄 문구. 화면 읽기 프로그램이 바뀐 내용을 읽어 준다.
 * reserve 가 없으면 문구가 있을 때만 그린다.
 */
export function Message({ tone, reserve, id, className, children }: MessageProps) {
  if (!reserve && !children) return null
  return (
    <Text
      id={id}
      role={tone === 'error' ? 'alert' : 'status'}
      tone={tone === 'error' ? 'danger' : 'success'}
      weight="medium"
      className={cn(reserve && 'min-h-6', className)}
    >
      {children}
    </Text>
  )
}
