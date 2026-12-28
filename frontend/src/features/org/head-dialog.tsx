import { useTranslation } from 'react-i18next'

import type { Employee, OrgUnit, Rank } from '@/api'
import { Message } from '@/components/message'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Heading } from '@/components/ui/typography'

import { EmployeePicker } from './employee-picker'
import { employeeById, subtreeIds } from './org-utils'

interface HeadDialogProps {
  unit: OrgUnit
  orgUnits: OrgUnit[]
  employees: Employee[]
  ranks: Rank[]
  error: string | null
  onAssign: (employeeId: string | null) => void
  onClose: () => void
}

/** 조직의 책임자를 고르거나 비우는 창 */
export function HeadDialog({
  unit,
  orgUnits,
  employees,
  ranks,
  error,
  onAssign,
  onClose,
}: HeadDialogProps) {
  const { t } = useTranslation()
  const head = employeeById(employees, unit.headId)
  const inside = subtreeIds(orgUnits, unit.id)
  const candidates = employees
    .filter((e) => e.status === 'active' && e.id !== unit.headId)
    // 이 조직과 그 아래에 속한 사람을 먼저 보여 준다.
    .sort((a, b) => Number(inside.includes(b.orgUnitId)) - Number(inside.includes(a.orgUnitId)))

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle asChild>
            <Heading size="dialog">{t('org.headDialog.title')}</Heading>
          </DialogTitle>
          <DialogDescription>
            {t('org.headDialog.current', {
              unit: unit.name,
              head: head ? head.name : t('org.headUnset'),
            })}
          </DialogDescription>
        </DialogHeader>
        <EmployeePicker
          candidates={candidates}
          orgUnits={orgUnits}
          ranks={ranks}
          actionLabel={t('org.headDialog.assign')}
          blockedReason={(e) => (e.role === 'ADMIN_SUPER' ? t('org.headDialog.superBlocked') : null)}
          onPick={(e) => onAssign(e.id)}
        />
        <Message tone="error">{error}</Message>
        <DialogFooter>
          <Button variant="outline" disabled={!unit.headId} onClick={() => onAssign(null)}>
            {t('org.headDialog.clear')}
          </Button>
          <Button variant="outline" onClick={onClose}>
            {t('common.close')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
