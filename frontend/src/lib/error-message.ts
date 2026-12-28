import type { TFunction } from 'i18next'

import { ApiError } from '@/api'

/** 서버가 돌려준 오류를 화면 문구로 바꾼다. 모르는 오류는 일반 문구로 보여 준다. */
export function errorMessage(error: unknown, t: TFunction): string {
  if (error instanceof ApiError) {
    return t(`error.${error.code}`, { defaultValue: t('error.unknown') })
  }
  return t('error.unknown')
}
