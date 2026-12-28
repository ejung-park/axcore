import type { ReactNode } from 'react'

import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/typography'

interface FormFieldProps {
  /** 입력 칸의 id. 이름표와 안내, 오류 문구를 이 값으로 잇는다. */
  id: string
  label: string
  hint?: string
  error?: string | null
  children: ReactNode
}

/**
 * 이름표, 입력 칸, 안내, 오류 문구를 한 묶음으로 놓는다.
 * 입력 칸에는 같은 id 를 주고, 안내나 오류가 있으면
 * aria-describedby 에 fieldDescribedBy(id, hint, error) 를 넣는다.
 */
export function FormField({ id, label, hint, error, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>
        {label}
      </Label>
      {children}
      {hint && !error && (
        <Text id={`${id}-hint`} size="sm" tone="muted">
          {hint}
        </Text>
      )}
      {error && (
        <Text id={`${id}-error`} role="alert" size="sm" tone="danger">
          {error}
        </Text>
      )}
    </div>
  )
}

/** 입력 칸의 aria-describedby 값을 만든다. 붙일 문구가 없으면 undefined */
export function fieldDescribedBy(id: string, hint?: string, error?: string | null) {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}
