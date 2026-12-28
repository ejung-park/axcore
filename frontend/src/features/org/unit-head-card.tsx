import { useTranslation } from 'react-i18next'

import type { Employee, OrgUnit, Rank } from '@/api'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Heading, Text } from '@/components/ui/typography'

import { rankName } from './org-utils'

interface UnitHeadCardProps {
  unit: OrgUnit
  /** 책임자. 정해지지 않았으면 null */
  head: Employee | null
  /** 바로 아래 조직 */
  below: OrgUnit[]
  ranks: Rank[]
  onChangeHead: () => void
  onReadAllChange: (value: boolean) => void
}

/** 조직의 책임자와, 그 책임자가 아래 조직 문서를 읽는 범위를 보여 주는 카드 */
export function UnitHeadCard({
  unit,
  head,
  below,
  ranks,
  onChangeHead,
  onReadAllChange,
}: UnitHeadCardProps) {
  const { t } = useTranslation()

  const readScope = !head
    ? t('org.readNoHead')
    : below.length === 0
      ? t('org.readLeaf')
      : unit.readAllBelow
        ? t('org.readAllOn', { names: below.map((u) => u.name).join(', ') })
        : t('org.readAllOff')

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border px-[18px] py-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <Text as="div" size="sm" tone="muted">
            {t('org.head')}
          </Text>
          <Heading size="sub" as="div">
            {head ? `${head.name} ${rankName(ranks, head.rankId)}` : t('org.headUnset')}
          </Heading>
        </div>
        <Button variant="outline" onClick={onChangeHead}>
          {t('org.change')}
        </Button>
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <Checkbox
          checked={unit.readAllBelow && below.length > 0 && !!head}
          disabled={!head || below.length === 0}
          onCheckedChange={(value) => onReadAllChange(value === true)}
        />
        <Text as="span" size="lg" weight="semibold">
          {t('org.readAll')}
        </Text>
      </label>
      <Text tone="muted">{readScope}</Text>
    </div>
  )
}
