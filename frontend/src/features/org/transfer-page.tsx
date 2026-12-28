import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router'

import { transferEmployees } from '@/api'
import { AsyncView } from '@/components/async-view'
import { fieldDescribedBy, FormField } from '@/components/form-field'
import { Message } from '@/components/message'
import { PageHeader } from '@/components/page-header'
import { Panel } from '@/components/panel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/typography'
import { errorMessage } from '@/lib/error-message'
import { todayISO } from '@/lib/format'

import { OrgUnitSelect } from './org-unit-select'
import { rankName, unitName } from './org-utils'
import { TransferPreview } from './transfer-preview'
import { useDirectory, type Directory } from './use-directory'

const FORM_ID = 'transfer-form'

export function TransferPage() {
  const { state, reload } = useDirectory()
  return (
    <AsyncView state={state} onRetry={reload}>
      {(directory) => <TransferForm directory={directory} />}
    </AsyncView>
  )
}

function TransferForm({ directory }: { directory: Directory }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { orgUnits, employees, ranks } = directory
  const ids = (params.get('ids') ?? '').split(',').filter(Boolean)
  const targets = employees.filter((e) => ids.includes(e.id) && e.status !== 'inactive')

  const [toUnitId, setToUnitId] = useState('')
  const [date, setDate] = useState(todayISO())
  const [reason, setReason] = useState('')
  const [exception, setException] = useState<'revoke' | 'keep'>('revoke')
  const [submitted, setSubmitted] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (targets.length === 0) {
    return <Text tone="muted">{t('common.notFound')}</Text>
  }

  const first = targets[0]
  const single = targets.length === 1
  const backTo = single ? `/admin/org/employees/${first.id}` : '/admin/org'
  const unitError = submitted && !toUnitId ? t('error.requiredFields') : null
  const dateError = submitted && !date ? t('error.requiredFields') : null
  const reasonError = submitted && !reason.trim() ? t('error.reasonRequired') : null
  // 모두 같은 조직에 있을 때만 그 조직을 고르지 못하게 한다.
  const sameUnit = targets.every((e) => e.orgUnitId === first.orgUnitId)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    setFailure(null)
    if (!toUnitId || !date || !reason.trim()) return
    setBusy(true)
    try {
      await transferEmployees({
        employeeIds: targets.map((e) => e.id),
        toOrgUnitId: toUnitId,
        effectiveDate: date,
        reason,
        keepPersonalExceptions: exception === 'keep',
      })
      navigate(backTo, { state: { note: t('org.note.transferred', { count: targets.length }) } })
    } catch (cause) {
      setFailure(errorMessage(cause, t))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={`${t('detail.breadcrumbRoot')} / ${first.name}`}
        title={t('transfer.title')}
        description={
          single
            ? t('transfer.target', {
                name: first.name,
                unit: unitName(orgUnits, first.orgUnitId),
                rank: rankName(ranks, first.rankId),
              })
            : t('transfer.targetMany', { name: first.name, count: targets.length - 1 })
        }
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to={backTo}>{t('common.cancel')}</Link>
            </Button>
            <Button type="submit" form={FORM_ID} disabled={busy}>
              {t('transfer.submit')}
            </Button>
          </>
        }
      />
      <Message tone="error">{failure}</Message>
      <form id={FORM_ID} onSubmit={submit} noValidate className="flex flex-wrap items-start gap-6">
        <Panel title={t('transfer.destination')} className="min-w-[280px] flex-[1_1_320px]">
          <FormField id="tr-unit" label={t('transfer.unit')} error={unitError}>
            <OrgUnitSelect
              id="tr-unit"
              units={orgUnits}
              value={toUnitId}
              onChange={setToUnitId}
              placeholder={t('register.choose')}
              disabledIds={sameUnit ? [first.orgUnitId] : []}
              invalid={!!unitError}
              describedBy={fieldDescribedBy('tr-unit', undefined, unitError)}
            />
          </FormField>
          <FormField id="tr-date" label={t('transfer.date')} hint={t('transfer.dateHint')} error={dateError}>
            <Input
              id="tr-date"
              type="date"
              value={date}
              aria-invalid={dateError ? true : undefined}
              aria-describedby={fieldDescribedBy('tr-date', t('transfer.dateHint'), dateError)}
              onChange={(e) => setDate(e.target.value)}
            />
          </FormField>
          <FormField
            id="tr-reason"
            label={`${t('transfer.reason')} ${t('common.required')}`}
            error={reasonError}
          >
            <Input
              id="tr-reason"
              value={reason}
              aria-required="true"
              aria-invalid={reasonError ? true : undefined}
              aria-describedby={fieldDescribedBy('tr-reason', undefined, reasonError)}
              onChange={(e) => setReason(e.target.value)}
            />
          </FormField>
        </Panel>

        <Panel
          title={t('transfer.preview')}
          description={t('transfer.previewLead')}
          className="min-w-0 flex-[2_1_480px]"
        >
          {toUnitId ? (
            <TransferPreview
              employeeIds={targets.map((e) => e.id)}
              toUnitId={toUnitId}
              toUnitName={unitName(orgUnits, toUnitId)}
              many={!single}
              exception={exception}
              onExceptionChange={setException}
            />
          ) : (
            <Text tone="muted">{t('transfer.previewEmpty')}</Text>
          )}
        </Panel>
      </form>
    </>
  )
}
