import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useParams } from 'react-router'

import { getEmployeeDetail, sendPasswordResetMail, type EmployeeDetail } from '@/api'
import { AsyncView } from '@/components/async-view'
import { Message } from '@/components/message'
import { PageHeader } from '@/components/page-header'
import { Panel, TableFrame } from '@/components/panel'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { BoxPermissionTable } from '@/features/boxes/box-permission-table'
import { HistoryTable } from '@/features/history/history-table'
import { formatDateTime } from '@/lib/format'
import { useAsync } from '@/lib/use-async'

import { pathOf, rankName, unitName } from './org-utils'
import { useDirectory, type Directory } from './use-directory'

export function EmployeeDetailPage() {
  const { id = '' } = useParams()
  const directory = useDirectory()
  const detail = useAsync(() => getEmployeeDetail(id), [id])
  return (
    <AsyncView state={directory.state} onRetry={directory.reload}>
      {(dir) => (
        <AsyncView state={detail.state} onRetry={detail.reload}>
          {(data) => <DetailContent directory={dir} detail={data} />}
        </AsyncView>
      )}
    </AsyncView>
  )
}

function DetailContent({ directory, detail }: { directory: Directory; detail: EmployeeDetail }) {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const { orgUnits, ranks } = directory
  const { employee, permissions, changes } = detail
  const [note, setNote] = useState<string | null>(
    (location.state as { note?: string } | null)?.note ?? null,
  )
  const active = employee.status !== 'inactive'

  async function sendReset() {
    await sendPasswordResetMail(employee.id)
    setNote(t('detail.resetSent'))
  }

  const rows: [string, string][] = [
    [t('detail.rank'), rankName(ranks, employee.rankId)],
    [t('detail.role'), t(`role.${employee.role}`)],
    [t('detail.email'), employee.email],
    [t('detail.registeredAt'), employee.registeredAt],
    [t('detail.lastLogin'), formatDateTime(employee.lastLoginAt, i18n.language) ?? t('common.none')],
    [t('detail.loginFailures'), t('common.times', { count: employee.loginFailures })],
  ]

  return (
    <>
      <PageHeader
        breadcrumb={[
          t('detail.breadcrumbRoot'),
          ...pathOf(orgUnits, employee.orgUnitId)
            .slice(1)
            .map((u) => u.name),
        ].join(' / ')}
        title={employee.name}
        description={
          <>
            {employee.employeeNo} · {unitName(orgUnits, employee.orgUnitId)}{' '}
            {rankName(ranks, employee.rankId)} · <StatusBadge status={employee.status} />
          </>
        }
        actions={
          <>
            {active && (
              <>
                <Button variant="outline" asChild>
                  <Link to={`/admin/org/transfer?ids=${employee.id}`}>{t('org.transfer')}</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to={`/admin/org/employees/${employee.id}/deactivate`}>
                    {t('org.deactivate')}
                  </Link>
                </Button>
              </>
            )}
            <Button disabled>{t('detail.edit')}</Button>
          </>
        }
      />
      <Message tone="success" reserve>
        {note}
      </Message>
      <div className="flex flex-wrap items-start gap-6">
        <Panel title={t('detail.account')} className="min-w-[280px] flex-[1_1_320px]">
          <TableFrame>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('detail.colItem')}</TableHead>
                  <TableHead>{t('detail.colValue')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(([label, value]) => (
                  <TableRow key={label}>
                    <TableHead scope="row" className="bg-transparent font-medium text-foreground">
                      {label}
                    </TableHead>
                    <TableCell>{value}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableFrame>
          {active && (
            <Button variant="outline" className="self-start" onClick={() => void sendReset()}>
              {t('detail.sendReset')}
            </Button>
          )}
        </Panel>

        <div className="flex min-w-0 flex-[2_1_480px] flex-col gap-5">
          <Panel title={t('detail.permissions')} description={t('detail.permissionsLead')}>
            <BoxPermissionTable permissions={permissions} detailed />
          </Panel>

          <Panel title={t('detail.changes')}>
            <HistoryTable items={changes} />
          </Panel>
        </div>
      </div>
    </>
  )
}
