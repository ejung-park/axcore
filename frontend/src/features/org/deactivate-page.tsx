import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'

import {
  ApiError,
  deactivateEmployee,
  getDeactivationImpact,
  getEmployeeDetail,
  type DeactivationImpact,
  type DeactivationReason,
  type Employee,
} from '@/api'
import { AsyncView } from '@/components/async-view'
import { fieldDescribedBy, FormField } from '@/components/form-field'
import { Message } from '@/components/message'
import { PageHeader } from '@/components/page-header'
import { Panel, TableFrame } from '@/components/panel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { Text } from '@/components/ui/typography'
import { errorMessage } from '@/lib/error-message'
import { todayISO } from '@/lib/format'
import { useAsync } from '@/lib/use-async'

import { HandoverTable, type HandoverChoice } from './handover-table'
import { rankName, unitName } from './org-utils'
import { useDirectory, type Directory } from './use-directory'

const FORM_ID = 'deactivate-form'
const REASONS: DeactivationReason[] = ['resigned', 'leave', 'unused', 'incident']
const EFFECTS = ['e1', 'e2', 'e3', 'e4'] as const

export function DeactivatePage() {
  const { id = '' } = useParams()
  const directory = useDirectory()
  const target = useAsync(
    async () => {
      const [detail, impact] = await Promise.all([getEmployeeDetail(id), getDeactivationImpact(id)])
      return { employee: detail.employee, impact }
    },
    [id],
  )
  return (
    <AsyncView state={directory.state} onRetry={directory.reload}>
      {(dir) => (
        <AsyncView state={target.state} onRetry={target.reload}>
          {({ employee, impact }) => (
            <DeactivateForm directory={dir} employee={employee} impact={impact} />
          )}
        </AsyncView>
      )}
    </AsyncView>
  )
}

interface DeactivateFormProps {
  directory: Directory
  employee: Employee
  impact: DeactivationImpact
}

function DeactivateForm({ directory, employee, impact }: DeactivateFormProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { orgUnits, ranks } = directory
  const detailPath = `/admin/org/employees/${employee.id}`

  const [reason, setReason] = useState<DeactivationReason>('resigned')
  const [timing, setTiming] = useState<'now' | 'onDate'>('now')
  const [date, setDate] = useState(todayISO())
  const [confirmNo, setConfirmNo] = useState('')
  const [handoverTo, setHandoverTo] = useState<HandoverChoice>({})
  const [failure, setFailure] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)

  const failureCode = failure instanceof ApiError ? failure.code : null
  const confirmError = failureCode === 'employeeNoMismatch' ? t('error.employeeNoMismatch') : null
  const otherFailure = failure && !confirmError ? errorMessage(failure, t) : null

  async function submit(event: FormEvent) {
    event.preventDefault()
    setFailure(null)
    setBusy(true)
    try {
      await deactivateEmployee({
        employeeId: employee.id,
        reason,
        effectiveDate: timing === 'onDate' ? date : null,
        confirmEmployeeNo: confirmNo.trim(),
        handoverTo,
      })
      navigate('/admin/org', { state: { note: t('org.note.deactivated', { name: employee.name }) } })
    } catch (cause) {
      setFailure(cause)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={`${t('detail.breadcrumbRoot')} / ${employee.name}`}
        title={t('deactivate.title')}
        description={t('transfer.target', {
          name: employee.name,
          unit: unitName(orgUnits, employee.orgUnitId),
          rank: rankName(ranks, employee.rankId),
        })}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to={detailPath}>{t('common.cancel')}</Link>
            </Button>
            <Button
              type="submit"
              form={FORM_ID}
              disabled={busy || impact.isLastSuperAdmin || employee.status === 'inactive'}
              variant="danger"
            >
              {t('deactivate.submit')}
            </Button>
          </>
        }
      />
      <Message tone="error">{otherFailure}</Message>
      <form id={FORM_ID} onSubmit={submit} noValidate className="flex flex-wrap items-start gap-6">
        <Panel title={t('deactivate.info')} className="min-w-[280px] flex-[1_1_320px]">
          <FormField id="de-reason" label={`${t('deactivate.reason')} ${t('common.required')}`}>
            <Select value={reason} onValueChange={(value) => setReason(value as DeactivationReason)}>
              <SelectTrigger id="de-reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REASONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {t(`deactivate.reasons.${option}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField id="de-timing" label={t('deactivate.timing')}>
            <Select value={timing} onValueChange={(value) => setTiming(value as 'now' | 'onDate')}>
              <SelectTrigger id="de-timing">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="now">{t('deactivate.now')}</SelectItem>
                <SelectItem value="onDate">{t('deactivate.onDate')}</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
          {timing === 'onDate' && (
            <FormField id="de-date" label={t('deactivate.date')}>
              <Input
                id="de-date"
                type="date"
                min={todayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </FormField>
          )}
          <FormField id="de-confirm" label={t('deactivate.confirmNo')} error={confirmError}>
            <Input
              id="de-confirm"
              autoComplete="off"
              placeholder={employee.employeeNo}
              value={confirmNo}
              aria-invalid={confirmError ? true : undefined}
              aria-describedby={fieldDescribedBy('de-confirm', undefined, confirmError)}
              onChange={(e) => setConfirmNo(e.target.value)}
            />
          </FormField>
        </Panel>

        <div className="flex min-w-0 flex-[2_1_480px] flex-col gap-5">
          <Panel title={t('deactivate.effects')}>
            <TableFrame>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('deactivate.colItem')}</TableHead>
                    <TableHead>{t('deactivate.colEffect')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {EFFECTS.map((key) => (
                    <TableRow key={key}>
                      <TableCell className="font-medium">{t(`deactivate.${key}`)}</TableCell>
                      <TableCell>{t(`deactivate.${key}v`)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableFrame>
          </Panel>

          <Panel title={t('deactivate.handover')} description={t('deactivate.handoverLead')}>
            <HandoverTable
              items={impact.handover}
              candidates={impact.candidates}
              ranks={ranks}
              value={handoverTo}
              onChange={(kind, employeeId) =>
                setHandoverTo((prev) => ({ ...prev, [kind]: employeeId }))
              }
            />
            <Text size="sm" tone="muted" className="rounded-lg bg-secondary p-3">
              {t('error.lastSuperAdmin')}
            </Text>
          </Panel>
        </div>
      </form>
    </>
  )
}
