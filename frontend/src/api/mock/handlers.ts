/**
 * 서버를 흉내 내는 함수들. 화면은 `@/api` 만 부르고 이 파일을 직접 부르지 않는다.
 * 자료는 메모리에만 있어서 새로 고치면 처음으로 돌아간다.
 * 여기의 검사는 화면 흐름을 보여 주려는 것이다. 실제 권한과 검증은 서버가 한다.
 */
import {
  ApiError,
  type BoxPermission,
  type DeactivationImpact,
  type DeactivationRequest,
  type Employee,
  type EmployeeDetail,
  type NewEmployee,
  type OrgUnit,
  type Rank,
  type Session,
  type TransferPreview,
  type TransferPreviewRow,
  type TransferRequest,
} from '../types'
import * as db from './data'

const SESSION_KEY = 'axcore.mock.session'
const NOTICE_KEY = 'axcore.mock.noticeSeen'

const wait = <T,>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), 120))

const findEmployee = (id: string): Employee => {
  const found = db.employees.find((e) => e.id === id)
  if (!found) throw new ApiError('notFound')
  return found
}

const unitName = (id: string) => db.orgUnits.find((u) => u.id === id)?.name ?? ''

const today = () => new Date().toISOString().slice(0, 10)

function permissionsOf(employee: Employee, orgUnitId = employee.orgUnitId): BoxPermission[] {
  const fromUnit = Object.entries(db.orgUnitBoxes[orgUnitId] ?? {}).map(
    ([boxId, level]): BoxPermission => ({
      boxId,
      boxName: db.boxes[boxId],
      level,
      source: { kind: 'orgUnit', orgUnitName: unitName(orgUnitId) },
      expiresAt: null,
    }),
  )
  const personal = (db.personalBoxes[employee.id] ?? [])
    .filter((p) => p.expiresAt >= today())
    .map(
      (p): BoxPermission => ({
        boxId: p.boxId,
        boxName: db.boxes[p.boxId],
        level: p.level,
        source: { kind: 'personal' },
        expiresAt: p.expiresAt,
      }),
    )
  const everyone = Object.entries(db.everyoneBoxes).map(
    ([boxId, level]): BoxPermission => ({
      boxId,
      boxName: db.boxes[boxId],
      level,
      source: { kind: 'everyone' },
      expiresAt: null,
    }),
  )
  return [...fromUnit, ...personal, ...everyone]
}

// ---------- 로그인

export async function getSession(): Promise<Session | null> {
  const raw = sessionStorage.getItem(SESSION_KEY)
  return wait(raw ? (JSON.parse(raw) as Session) : null)
}

export async function login(loginId: string, password: string): Promise<Session> {
  const ok =
    import.meta.env.DEV &&
    loginId.trim() === db.devAccount.loginId &&
    password === db.devAccount.password
  // 틀린 비밀번호, 없는 계정, 비활성 계정을 구별하지 않는다.
  if (!ok) throw new ApiError('loginFailed')
  const me = findEmployee(db.devAccount.employeeId)
  const session: Session = {
    employeeId: me.id,
    name: me.name,
    role: me.role,
    needsUsageNotice: sessionStorage.getItem(NOTICE_KEY) !== '1',
  }
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return wait(session)
}

export async function acknowledgeUsageNotice(): Promise<Session> {
  const raw = sessionStorage.getItem(SESSION_KEY)
  if (!raw) throw new ApiError('unauthenticated')
  const session: Session = { ...(JSON.parse(raw) as Session), needsUsageNotice: false }
  sessionStorage.setItem(NOTICE_KEY, '1')
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return wait(session)
}

export async function logout(): Promise<void> {
  sessionStorage.removeItem(SESSION_KEY)
  return wait(undefined)
}

/** 등록된 이메일인지 알려 주지 않는다. 언제나 같은 결과를 돌려준다. */
export async function requestPasswordReset(_loginId: string): Promise<void> {
  return wait(undefined)
}

// ---------- 조직과 직원

export const listRanks = (): Promise<Rank[]> => wait(db.ranks)
export const listOrgUnits = (): Promise<OrgUnit[]> => wait(db.orgUnits)
export const listEmployees = (): Promise<Employee[]> => wait(db.employees)

export async function setOrgUnitHead(orgUnitId: string, employeeId: string | null): Promise<OrgUnit> {
  const unit = db.orgUnits.find((u) => u.id === orgUnitId)
  if (!unit) throw new ApiError('notFound')
  if (employeeId) {
    const candidate = findEmployee(employeeId)
    if (candidate.role === 'ADMIN_SUPER') throw new ApiError('superAdminCannotBeHead')
    if (candidate.status !== 'active') throw new ApiError('inactiveAccount')
  }
  unit.headId = employeeId
  return wait(unit)
}

export async function setReadAllBelow(orgUnitId: string, value: boolean): Promise<OrgUnit> {
  const unit = db.orgUnits.find((u) => u.id === orgUnitId)
  if (!unit) throw new ApiError('notFound')
  unit.readAllBelow = value
  return wait(unit)
}

export async function getOrgUnitBoxPermissions(orgUnitId: string): Promise<BoxPermission[]> {
  const sample: Employee = { ...db.employees[0], id: '', orgUnitId }
  return wait(permissionsOf(sample, orgUnitId))
}

export async function registerEmployee(input: NewEmployee): Promise<Employee> {
  if (db.employees.some((e) => e.employeeNo === input.employeeNo.trim())) {
    throw new ApiError('duplicateEmployeeNo')
  }
  if (db.employees.some((e) => e.email === input.email.trim().toLowerCase())) {
    throw new ApiError('duplicateEmail')
  }
  if (input.role === 'ADMIN' && !input.adminScopeOrgUnitId) {
    throw new ApiError('adminScopeRequired')
  }
  const created: Employee = {
    id: input.employeeNo.trim(),
    name: input.name.trim(),
    employeeNo: input.employeeNo.trim(),
    email: input.email.trim().toLowerCase(),
    orgUnitId: input.orgUnitId,
    rankId: input.rankId,
    role: input.role,
    status: 'invited',
    registeredAt: today(),
    lastLoginAt: null,
    loginFailures: 0,
  }
  db.employees.push(created)
  return wait(created)
}

export async function getEmployeeDetail(id: string): Promise<EmployeeDetail> {
  const employee = findEmployee(id)
  return wait({
    employee,
    permissions: permissionsOf(employee),
    changes: db.changes[id] ?? [],
  })
}

export async function sendPasswordResetMail(id: string): Promise<void> {
  findEmployee(id)
  return wait(undefined)
}

export async function previewTransfer(
  employeeIds: string[],
  toOrgUnitId: string,
): Promise<TransferPreview> {
  // 여러 명이면 첫 사람을 기준으로 보여 준다. 실제 계산은 서버가 사람마다 한다.
  const employee = findEmployee(employeeIds[0])
  const before = permissionsOf(employee)
  const after = permissionsOf(employee, toOrgUnitId).filter((p) => p.source.kind !== 'personal')
  const boxIds = [...new Set([...before, ...after].map((p) => p.boxId))]
  const rows = boxIds.map((boxId): TransferPreviewRow => {
    const was = before.find((p) => p.boxId === boxId && p.source.kind !== 'personal') ??
      before.find((p) => p.boxId === boxId)
    const will = after.find((p) => p.boxId === boxId)
    const action =
      was && will && was.level === will.level && was.source.kind !== 'personal'
        ? 'unchanged'
        : will
          ? 'applied'
          : 'revoked'
    return {
      boxId,
      boxName: db.boxes[boxId],
      before: was ? { level: was.level, personal: was.source.kind === 'personal' } : null,
      after: will?.level ?? null,
      action,
    }
  })
  return wait({
    rows,
    personalExceptions: before.filter((p) => p.source.kind === 'personal'),
  })
}

export async function transferEmployees(request: TransferRequest): Promise<void> {
  if (!request.reason.trim()) throw new ApiError('reasonRequired')
  for (const id of request.employeeIds) {
    const employee = findEmployee(id)
    const from = unitName(employee.orgUnitId)
    employee.orgUnitId = request.toOrgUnitId
    if (!request.keepPersonalExceptions) delete db.personalBoxes[id]
    // 옮긴 사람이 책임자였다면 그 자리를 비운다.
    for (const unit of db.orgUnits) {
      if (unit.headId === id && unit.id !== request.toOrgUnitId) unit.headId = null
    }
    db.changes[id] = [
      {
        id: `ch-${Date.now()}-${id}`,
        at: new Date().toISOString(),
        kind: 'transferred',
        values: { from, to: unitName(request.toOrgUnitId) },
        actorName: findEmployee(db.devAccount.employeeId).name,
      },
      ...(db.changes[id] ?? []),
    ]
  }
  return wait(undefined)
}

export async function getDeactivationImpact(id: string): Promise<DeactivationImpact> {
  const employee = findEmployee(id)
  const activeSupers = db.employees.filter(
    (e) => e.role === 'ADMIN_SUPER' && e.status === 'active',
  )
  return wait({
    handover: [
      { kind: 'pendingDocuments', count: db.pendingDocuments[id] ?? 0 },
      { kind: 'ownedBoxes', count: 0 },
    ],
    candidates: db.employees.filter(
      (e) => e.orgUnitId === employee.orgUnitId && e.id !== id && e.status === 'active',
    ),
    isLastSuperAdmin:
      employee.role === 'ADMIN_SUPER' && activeSupers.length === 1 && activeSupers[0].id === id,
  })
}

export async function deactivateEmployee(request: DeactivationRequest): Promise<void> {
  const employee = findEmployee(request.employeeId)
  if (request.confirmEmployeeNo !== employee.employeeNo) throw new ApiError('employeeNoMismatch')
  const impact = await getDeactivationImpact(employee.id)
  if (impact.isLastSuperAdmin) throw new ApiError('lastSuperAdmin')
  const missing = impact.handover.some((h) => h.count > 0 && !request.handoverTo[h.kind])
  if (missing) throw new ApiError('handoverRequired')
  employee.status = 'inactive'
  delete db.pendingDocuments[employee.id]
  for (const unit of db.orgUnits) {
    if (unit.headId === employee.id) unit.headId = null
  }
  return wait(undefined)
}
