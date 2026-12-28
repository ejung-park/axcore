import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import type { Employee, Rank } from '@/api'
import { TableFrame } from '@/components/panel'
import { StatusBadge } from '@/components/status-badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { TextLink } from '@/components/ui/text-link'
import { Text } from '@/components/ui/typography'
import { formatDateTime } from '@/lib/format'

import { rankName } from './org-utils'

interface EmployeeTableProps {
  employees: Employee[]
  ranks: Rank[]
  /** 체크한 직원의 ID */
  selected: string[]
  onToggle: (id: string, on: boolean) => void
  /** 보여 줄 직원이 없을 때의 문구 */
  emptyText: string
}

/** 직원 목록 표. 이름을 누르면 그 직원의 상세 화면으로 간다. 비활성 계정은 고를 수 없다. */
export function EmployeeTable({ employees, ranks, selected, onToggle, emptyText }: EmployeeTableProps) {
  const { t, i18n } = useTranslation()
  return (
    <TableFrame>
      <Table className="min-w-[660px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-[8%]">{t('org.col.select')}</TableHead>
            <TableHead className="w-[27%]">{t('org.col.name')}</TableHead>
            <TableHead className="w-[13%]">{t('org.col.rank')}</TableHead>
            <TableHead className="w-[18%]">{t('org.col.role')}</TableHead>
            <TableHead className="w-[15%]">{t('org.col.status')}</TableHead>
            <TableHead className="w-[19%]">{t('org.col.lastLogin')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.map((employee) => (
            <TableRow key={employee.id}>
              <TableCell>
                <Checkbox
                  aria-label={t('org.selectOne', { name: employee.name })}
                  checked={selected.includes(employee.id)}
                  disabled={employee.status === 'inactive'}
                  onCheckedChange={(value) => onToggle(employee.id, value === true)}
                />
              </TableCell>
              <TableCell>
                <TextLink asChild>
                  <Link to={`/admin/org/employees/${employee.id}`}>{employee.name}</Link>
                </TextLink>
                <Text as="div" size="caption" tone="muted">
                  {employee.employeeNo}
                </Text>
              </TableCell>
              <TableCell>{rankName(ranks, employee.rankId)}</TableCell>
              <TableCell>{t(`role.${employee.role}`)}</TableCell>
              <TableCell>
                <StatusBadge status={employee.status} />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {formatDateTime(employee.lastLoginAt, i18n.language) ?? t('common.none')}
              </TableCell>
            </TableRow>
          ))}
          {employees.length === 0 && (
            <TableRow>
              <TableCell colSpan={6}>
                <Text tone="muted">{emptyText}</Text>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableFrame>
  )
}
