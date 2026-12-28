import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { Employee, OrgUnit, Rank } from '@/api'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/typography'

import { rankName, unitName } from './org-utils'

interface EmployeePickerProps {
  /** 고를 수 있는 후보. 보여 줄 순서대로 넘긴다. */
  candidates: Employee[]
  orgUnits: OrgUnit[]
  ranks: Rank[]
  /** 고를 때 오른쪽에 보이는 말. 예: 지정 */
  actionLabel: string
  /** 고를 수 없는 사람이면 그 이유를, 고를 수 있으면 null 을 돌려준다. */
  blockedReason?: (employee: Employee) => string | null
  onPick: (employee: Employee) => void
}

/** 이름으로 찾아 직원 한 사람을 고르는 목록 */
export function EmployeePicker({
  candidates,
  orgUnits,
  ranks,
  actionLabel,
  blockedReason,
  onPick,
}: EmployeePickerProps) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const keyword = query.trim()
  const shown = candidates.filter((e) => !keyword || e.name.includes(keyword))

  return (
    <>
      <Input
        aria-label={t('org.headDialog.search')}
        placeholder={t('org.headDialog.search')}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul className="max-h-72 overflow-y-auto rounded-lg border border-border">
        {shown.map((candidate) => {
          const reason = blockedReason?.(candidate) ?? null
          return (
            <li key={candidate.id} className="border-b border-border last:border-b-0">
              <button
                type="button"
                disabled={!!reason}
                onClick={() => onPick(candidate)}
                className="flex min-h-12 w-full items-center gap-3 px-3.5 text-left outline-none hover:bg-muted focus-visible:bg-muted disabled:hover:bg-transparent"
              >
                <Text as="span" weight="medium" tone={reason ? 'muted' : 'default'}>
                  {candidate.name}
                </Text>
                <Text as="span" size="sm" tone="muted" className="flex-1">
                  {unitName(orgUnits, candidate.orgUnitId)} {rankName(ranks, candidate.rankId)}
                </Text>
                {reason ? (
                  <Text as="span" size="sm" tone="muted">
                    {reason}
                  </Text>
                ) : (
                  <Text as="span" weight="medium" className="text-primary">
                    {actionLabel}
                  </Text>
                )}
              </button>
            </li>
          )
        })}
        {shown.length === 0 && (
          <li className="p-3.5">
            <Text tone="muted">{t('common.noSearchResult')}</Text>
          </li>
        )}
      </ul>
    </>
  )
}
