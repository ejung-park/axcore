import { useTranslation } from 'react-i18next'

import type { Employee, OrgUnit, Rank } from '@/api'
import { Text } from '@/components/ui/typography'
import { cn } from '@/lib/utils'

import { childrenOf, employeeById, flattenUnits, rankName, subtreeIds } from './org-utils'

interface OrgTreeProps {
  orgUnits: OrgUnit[]
  employees: Employee[]
  ranks: Rank[]
  /** 지금 고른 조직의 ID */
  currentId: string
  onSelect: (id: string) => void
}

/** 조직도. 조직마다 책임자와 그 아래까지 합친 직원 수를 보여 준다. */
export function OrgTree({ orgUnits, employees, ranks, currentId, onSelect }: OrgTreeProps) {
  const { t } = useTranslation()

  const countOf = (id: string) => {
    const ids = subtreeIds(orgUnits, id)
    return employees.filter((e) => ids.includes(e.orgUnitId)).length
  }

  const headLabel = (unit: OrgUnit) => {
    const head = employeeById(employees, unit.headId)
    if (!head) return t('org.headUnset')
    const label = `${head.name} ${rankName(ranks, head.rankId)}`
    const readsBelow = unit.readAllBelow && childrenOf(orgUnits, unit.id).length > 0
    return readsBelow ? `${label}, ${t('org.readAllShort')}` : label
  }

  return (
    <nav
      aria-label={t('org.tree')}
      className="flex min-w-[280px] flex-1 flex-col gap-0.5 rounded-lg border border-border p-3"
    >
      {flattenUnits(orgUnits).map(({ unit, depth }) => {
        const current = unit.id === currentId
        return (
          <button
            key={unit.id}
            type="button"
            aria-current={current ? 'true' : undefined}
            onClick={() => onSelect(unit.id)}
            // 단계가 깊을수록 안쪽으로 들여 쓴다.
            style={{ paddingLeft: 10 + depth * 18 }}
            className={cn(
              'flex min-h-[52px] items-center justify-between gap-2.5 rounded-md py-1.5 pr-2.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
              current && 'bg-accent hover:bg-accent',
            )}
          >
            <span>
              <Text as="span" weight={current ? 'semibold' : 'medium'} className="block">
                {unit.name}
              </Text>
              <Text as="span" size="caption" tone="muted" className="block">
                {headLabel(unit)}
              </Text>
            </span>
            <Text as="span" tone="muted">
              {t('common.people', { count: countOf(unit.id) })}
            </Text>
          </button>
        )
      })}
    </nav>
  )
}
