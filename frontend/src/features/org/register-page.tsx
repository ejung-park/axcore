import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router'

import {
  ApiError,
  getOrgUnitBoxPermissions,
  registerEmployee,
  type BoxPermission,
  type Role,
} from '@/api'
import { AsyncView } from '@/components/async-view'
import { ChoiceCard } from '@/components/choice-card'
import { fieldDescribedBy, FormField } from '@/components/form-field'
import { Message } from '@/components/message'
import { PageHeader } from '@/components/page-header'
import { Panel } from '@/components/panel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RadioGroup } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Text } from '@/components/ui/typography'
import { BoxPermissionTable } from '@/features/boxes/box-permission-table'
import { errorMessage } from '@/lib/error-message'
import { useAsync } from '@/lib/use-async'

import { OrgUnitSelect } from './org-unit-select'
import { unitName } from './org-utils'
import { useDirectory, type Directory } from './use-directory'

const FORM_ID = 'register-form'
const ROLES: { role: Role; description: string }[] = [
  { role: 'USER', description: 'register.roleUser' },
  { role: 'ADMIN', description: 'register.roleAdmin' },
  { role: 'ADMIN_SUPER', description: 'register.roleSuper' },
]

export function RegisterPage() {
  const { state, reload } = useDirectory()
  return (
    <AsyncView state={state} onRetry={reload}>
      {(directory) => <RegisterForm directory={directory} />}
    </AsyncView>
  )
}

function RegisterForm({ directory }: { directory: Directory }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { orgUnits, ranks } = directory
  const initialUnit = params.get('unit') ?? ''

  const [name, setName] = useState('')
  const [employeeNo, setEmployeeNo] = useState('')
  const [email, setEmail] = useState('')
  const [rankId, setRankId] = useState('')
  const [orgUnitId, setOrgUnitId] = useState(
    orgUnits.some((u) => u.id === initialUnit) ? initialUnit : '',
  )
  const [role, setRole] = useState<Role>('USER')
  const [scopeId, setScopeId] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [failure, setFailure] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)

  const missing = !name.trim() || !employeeNo.trim() || !email.trim() || !rankId || !orgUnitId
  const scopeMissing = role === 'ADMIN' && !scopeId
  const failureCode = failure instanceof ApiError ? failure.code : null
  const scopeError = submitted && scopeMissing ? t('error.adminScopeRequired') : null
  const required = (empty: boolean) => (submitted && empty ? t('error.requiredFields') : null)
  const employeeNoError =
    failureCode === 'duplicateEmployeeNo' ? t('error.duplicateEmployeeNo') : required(!employeeNo.trim())
  const emailError =
    failureCode === 'duplicateEmail' ? t('error.duplicateEmail') : required(!email.trim())
  const otherFailure =
    failure && failureCode !== 'duplicateEmployeeNo' && failureCode !== 'duplicateEmail'
      ? errorMessage(failure, t)
      : null

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    setFailure(null)
    if (missing || scopeMissing) return
    setBusy(true)
    try {
      const created = await registerEmployee({
        name,
        employeeNo,
        email,
        rankId,
        orgUnitId,
        role,
        adminScopeOrgUnitId: role === 'ADMIN' ? scopeId : null,
      })
      navigate('/admin/org', { state: { note: t('org.note.registered', { name: created.name }) } })
    } catch (cause) {
      setFailure(cause)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={[t('detail.breadcrumbRoot'), unitName(orgUnits, orgUnitId)].filter(Boolean).join(' / ')}
        title={t('register.title')}
        description={t('register.lead')}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/admin/org">{t('common.cancel')}</Link>
            </Button>
            <Button type="submit" form={FORM_ID} disabled={busy}>
              {t('register.submit')}
            </Button>
          </>
        }
      />
      <Message tone="error">{otherFailure}</Message>
      <div className="flex flex-wrap items-start gap-6">
        <form
          id={FORM_ID}
          onSubmit={submit}
          noValidate
          className="flex min-w-0 flex-[2_1_480px] flex-col gap-5"
        >
          <Panel title={t('register.basic')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="reg-name" label={t('register.name')} error={required(!name.trim())}>
                <Input
                  id="reg-name"
                  autoComplete="off"
                  value={name}
                  aria-invalid={required(!name.trim()) ? true : undefined}
                  aria-describedby={fieldDescribedBy('reg-name', undefined, required(!name.trim()))}
                  onChange={(e) => setName(e.target.value)}
                />
              </FormField>
              <FormField
                id="reg-no"
                label={t('register.employeeNo')}
                hint={t('register.employeeNoHint')}
                error={employeeNoError}
              >
                <Input
                  id="reg-no"
                  autoComplete="off"
                  value={employeeNo}
                  aria-invalid={employeeNoError ? true : undefined}
                  aria-describedby={fieldDescribedBy('reg-no', t('register.employeeNoHint'), employeeNoError)}
                  onChange={(e) => setEmployeeNo(e.target.value)}
                />
              </FormField>
              <FormField id="reg-email" label={t('register.email')} error={emailError}>
                <Input
                  id="reg-email"
                  type="email"
                  autoComplete="off"
                  value={email}
                  aria-invalid={emailError ? true : undefined}
                  aria-describedby={fieldDescribedBy('reg-email', undefined, emailError)}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </FormField>
              <FormField
                id="reg-rank"
                label={t('register.rank')}
                hint={t('register.rankHint')}
                error={required(!rankId)}
              >
                <Select value={rankId} onValueChange={setRankId}>
                  <SelectTrigger
                    id="reg-rank"
                    aria-invalid={required(!rankId) ? true : undefined}
                    aria-describedby={fieldDescribedBy('reg-rank', t('register.rankHint'), required(!rankId))}
                  >
                    <SelectValue placeholder={t('register.choose')} />
                  </SelectTrigger>
                  <SelectContent>
                    {ranks.map((rank) => (
                      <SelectItem key={rank.id} value={rank.id}>
                        {rank.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>
          </Panel>

          <Panel title={t('register.unitSection')}>
            <FormField id="reg-unit" label={t('register.unit')} error={required(!orgUnitId)}>
              <OrgUnitSelect
                id="reg-unit"
                units={orgUnits}
                value={orgUnitId}
                onChange={setOrgUnitId}
                placeholder={t('register.choose')}
                invalid={!!required(!orgUnitId)}
                describedBy={fieldDescribedBy('reg-unit', undefined, required(!orgUnitId))}
              />
            </FormField>
          </Panel>

          <Panel title={t('register.roleSection')}>
            <RadioGroup
              aria-label={t('register.roleSection')}
              value={role}
              onValueChange={(value) => setRole(value as Role)}
              className="gap-2"
            >
              {ROLES.map(({ role: option, description }) => (
                <ChoiceCard
                  key={option}
                  value={option}
                  title={t(`role.${option}`)}
                  description={t(description)}
                />
              ))}
            </RadioGroup>
            {role === 'ADMIN' && (
              <FormField
                id="reg-scope"
                label={t('register.adminScope')}
                hint={t('register.adminScopeHint')}
                error={scopeError}
              >
                <OrgUnitSelect
                  id="reg-scope"
                  units={orgUnits}
                  value={scopeId}
                  onChange={setScopeId}
                  placeholder={t('register.choose')}
                  invalid={!!scopeError}
                  describedBy={fieldDescribedBy('reg-scope', t('register.adminScopeHint'), scopeError)}
                />
              </FormField>
            )}
          </Panel>
        </form>

        <Panel
          title={t('register.after')}
          description={
            orgUnitId
              ? t('register.afterLead', { unit: unitName(orgUnits, orgUnitId) })
              : t('register.afterNoUnit')
          }
          className="min-w-[280px] flex-[1_1_300px]"
        >
          {orgUnitId && <GrantedBoxes orgUnitId={orgUnitId} />}
          <Text size="sm" tone="muted">
            {t('register.rankNote')}
          </Text>
        </Panel>
      </div>
    </>
  )
}

function GrantedBoxes({ orgUnitId }: { orgUnitId: string }) {
  const { state, reload } = useAsync<BoxPermission[]>(
    () => getOrgUnitBoxPermissions(orgUnitId),
    [orgUnitId],
  )
  return (
    <AsyncView state={state} onRetry={reload}>
      {(permissions) => <BoxPermissionTable permissions={permissions} />}
    </AsyncView>
  )
}
