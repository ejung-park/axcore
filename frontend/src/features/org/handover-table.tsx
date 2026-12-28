import { useTranslation } from 'react-i18next'

import type { Employee, HandoverItem, Rank } from '@/api'
import { TableFrame } from '@/components/panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { rankName } from './org-utils'

/** 인계할 항목마다 고른 새 담당자의 직원 ID */
export type HandoverChoice = Partial<Record<HandoverItem['kind'], string>>

interface HandoverTableProps {
  items: HandoverItem[]
  /** 새 담당자로 고를 수 있는 직원 */
  candidates: Employee[]
  ranks: Rank[]
  value: HandoverChoice
  onChange: (kind: HandoverItem['kind'], employeeId: string) => void
}

/** 계정을 비활성화하기 전에 넘겨야 하는 일과 새 담당자를 고르는 표 */
export function HandoverTable({ items, candidates, ranks, value, onChange }: HandoverTableProps) {
  const { t } = useTranslation()
  return (
    <TableFrame>
      <Table className="min-w-[480px]">
        <TableHeader>
          <TableRow>
            <TableHead>{t('deactivate.colHandItem')}</TableHead>
            <TableHead>{t('deactivate.colCount')}</TableHead>
            <TableHead>{t('deactivate.colNew')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.kind}>
              <TableCell className="font-medium">{t(`deactivate.${item.kind}`)}</TableCell>
              <TableCell>
                {item.count > 0 ? t('common.cases', { count: item.count }) : t('common.none')}
              </TableCell>
              <TableCell>
                {item.count === 0 ? (
                  t('deactivate.notNeeded')
                ) : (
                  <Select
                    value={value[item.kind] ?? ''}
                    onValueChange={(employeeId) => onChange(item.kind, employeeId)}
                  >
                    <SelectTrigger
                      aria-label={t('deactivate.newOwnerFor', { item: t(`deactivate.${item.kind}`) })}
                    >
                      <SelectValue placeholder={t('deactivate.chooseNew')} />
                    </SelectTrigger>
                    <SelectContent>
                      {candidates.map((candidate) => (
                        <SelectItem key={candidate.id} value={candidate.id}>
                          {candidate.name} {rankName(ranks, candidate.rankId)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableFrame>
  )
}
