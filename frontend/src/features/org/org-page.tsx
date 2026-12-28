import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'

import { setOrgUnitHead, setReadAllBelow } from '@/api'
import { AsyncView } from '@/components/async-view'
import { Message } from '@/components/message'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Heading, Text } from '@/components/ui/typography'
import { errorMessage } from '@/lib/error-message'

import { EmployeeTable } from './employee-table'
import { HeadDialog } from './head-dialog'
import { OrgTree } from './org-tree'
import { childrenOf, employeeById, pathOf, subtreeIds } from './org-utils'
import { UnitHeadCard } from './unit-head-card'
import { useDirectory, type Directory } from './use-directory'

export function OrgPage() {
  const { state, reload } = useDirectory()
  return (
    <AsyncView state={state} onRetry={reload}>
      {(directory) => <OrgContent directory={directory} reload={reload} />}
    </AsyncView>
  )
}

function OrgContent({ directory, reload }: { directory: Directory; reload: () => void }) {
  const { t } = useTranslation()
  const location = useLocation()
  const { orgUnits, employees, ranks } = directory
  const root = childrenOf(orgUnits, null)[0]

  // 화면이 기억하는 값
  const [unitId, setUnitId] = useState(root.id)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [note, setNote] = useState<string | null>(
    (location.state as { note?: string } | null)?.note ?? null,
  )
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogError, setDialogError] = useState<string | null>(null)

  // 위 값에서 계산해 내는 값
  const unit = orgUnits.find((u) => u.id === unitId) ?? root
  const head = employeeById(employees, unit.headId)
  const below = childrenOf(orgUnits, unit.id)
  const scope = subtreeIds(orgUnits, unit.id)
  const members = employees.filter((e) => scope.includes(e.orgUnitId))
  const keyword = query.trim()
  const visible = members.filter(
    (e) => !keyword || e.name.includes(keyword) || e.employeeNo.includes(keyword.toUpperCase()),
  )

  function selectUnit(id: string) {
    setUnitId(id)
    setSelected([])
    setQuery('')
  }

  function toggle(id: string, on: boolean) {
    setSelected((prev) => (on ? [...prev, id] : prev.filter((x) => x !== id)))
  }

  async function assignHead(employeeId: string | null) {
    try {
      await setOrgUnitHead(unit.id, employeeId)
      const next = employeeById(employees, employeeId)
      setNote(
        !next
          ? t('org.note.headCleared', { unit: unit.name })
          : head
            ? t('org.note.headSetReplaced', { name: next.name, unit: unit.name, previous: head.name })
            : t('org.note.headSet', { name: next.name, unit: unit.name }),
      )
      setDialogOpen(false)
      reload()
    } catch (cause) {
      setDialogError(errorMessage(cause, t))
    }
  }

  async function changeReadAll(value: boolean) {
    if (!head) return
    try {
      await setReadAllBelow(unit.id, value)
      setNote(t(value ? 'org.note.readAllOn' : 'org.note.readAllOff', { name: head.name }))
      reload()
    } catch (cause) {
      setNote(errorMessage(cause, t))
    }
  }

  return (
    <>
      <PageHeader
        title={t('org.title')}
        description={t('org.summary', { units: orgUnits.length, employees: employees.length })}
        actions={
          <>
            <Button variant="outline" disabled>
              {t('org.addUnit')}
            </Button>
            <Button asChild>
              <Link to={`/admin/org/register?unit=${unit.id}`}>{t('org.register')}</Link>
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-start gap-6">
        <OrgTree
          orgUnits={orgUnits}
          employees={employees}
          ranks={ranks}
          currentId={unit.id}
          onSelect={selectUnit}
        />

        <section aria-label={unit.name} className="flex min-w-0 flex-[999_1_560px] flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <Text as="div" size="sm" tone="muted">
                {pathOf(orgUnits, unit.id)
                  .map((u) => u.name)
                  .join(' / ')}
              </Text>
              <Heading>
                {unit.name}{' '}
                <Text as="span" size="body" tone="muted" weight="normal">
                  {t('common.people', { count: members.length })}
                </Text>
              </Heading>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" disabled>
                {t('org.editUnit')}
              </Button>
              <Button variant="outline" disabled>
                {t('org.addChild')}
              </Button>
            </div>
          </div>

          <UnitHeadCard
            unit={unit}
            head={head}
            below={below}
            ranks={ranks}
            onChangeHead={() => {
              setDialogError(null)
              setDialogOpen(true)
            }}
            onReadAllChange={(value) => void changeReadAll(value)}
          />

          <Message tone="success" reserve>
            {note}
          </Message>

          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="search"
              className="min-w-0 flex-[1_1_220px]"
              aria-label={t('org.search')}
              placeholder={t('org.searchPlaceholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {selected.length > 0 && (
              <>
                <Text as="span" tone="accent" weight="medium">
                  {t('org.selected', { count: selected.length })}
                </Text>
                <Button variant="outline" asChild>
                  <Link to={`/admin/org/transfer?ids=${selected.join(',')}`}>{t('org.transfer')}</Link>
                </Button>
                {selected.length === 1 && (
                  <Button variant="outline" asChild>
                    <Link to={`/admin/org/employees/${selected[0]}/deactivate`}>
                      {t('org.deactivate')}
                    </Link>
                  </Button>
                )}
              </>
            )}
          </div>

          <EmployeeTable
            employees={visible}
            ranks={ranks}
            selected={selected}
            onToggle={toggle}
            emptyText={members.length === 0 ? t('org.empty') : t('common.noSearchResult')}
          />
          <Text size="sm" tone="muted">
            {t('org.shown', { total: members.length, shown: visible.length })}
          </Text>
        </section>
      </div>

      {dialogOpen && (
        <HeadDialog
          unit={unit}
          orgUnits={orgUnits}
          employees={employees}
          ranks={ranks}
          error={dialogError}
          onAssign={(id) => void assignHead(id)}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </>
  )
}
