import type { OrgUnit } from '@/api'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { flattenUnits, pathOf } from './org-utils'

interface OrgUnitSelectProps {
  id: string
  units: OrgUnit[]
  value: string
  onChange: (id: string) => void
  placeholder: string
  /** 고를 수 없게 할 조직 */
  disabledIds?: string[]
  invalid?: boolean
  describedBy?: string
}

/**
 * 조직 하나를 고르는 선택 칸. 조직 단계 수가 회사마다 달라서
 * 단계별 칸을 따로 두지 않고 위 조직부터의 경로를 한 줄로 보여 준다.
 */
export function OrgUnitSelect({
  id,
  units,
  value,
  onChange,
  placeholder,
  disabledIds = [],
  invalid,
  describedBy,
}: OrgUnitSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} aria-invalid={invalid || undefined} aria-describedby={describedBy}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {flattenUnits(units).map(({ unit }) => (
          <SelectItem key={unit.id} value={unit.id} disabled={disabledIds.includes(unit.id)}>
            {pathOf(units, unit.id)
              .map((u) => u.name)
              .join(' / ')}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
