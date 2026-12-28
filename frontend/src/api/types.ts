/** 화면과 서버가 주고받는 자료의 모양. 서버가 생기면 이 타입에 맞춰 응답한다. */

export type Role = 'USER' | 'ADMIN' | 'ADMIN_SUPER'
export type AccountStatus = 'active' | 'invited' | 'inactive'

/** 회사가 정한 직급. order 는 보여 주는 순서일 뿐 권한 판단에 쓰지 않는다. */
export interface Rank {
  id: string
  name: string
  order: number
}

/** 조직. 상위 조직으로 이어지는 나무 구조다. */
export interface OrgUnit {
  id: string
  name: string
  parentId: string | null
  /** 책임자의 직원 ID. 정해지지 않았으면 null */
  headId: string | null
  /** 책임자가 아래 조직의 문서를 모두 읽을 수 있는지 */
  readAllBelow: boolean
}

export interface Employee {
  id: string
  name: string
  employeeNo: string
  email: string
  orgUnitId: string
  rankId: string
  role: Role
  status: AccountStatus
  registeredAt: string
  lastLoginAt: string | null
  loginFailures: number
}

export interface Session {
  employeeId: string
  name: string
  role: Role
  /** 이용 기록 안내를 아직 확인하지 않았으면 true */
  needsUsageNotice: boolean
}

export type BoxLevel = 'read' | 'use'

export type PermissionSource =
  | { kind: 'orgUnit'; orgUnitName: string }
  | { kind: 'personal' }
  | { kind: 'everyone' }

export interface BoxPermission {
  boxId: string
  boxName: string
  level: BoxLevel
  source: PermissionSource
  expiresAt: string | null
}

export interface EmployeeChange {
  id: string
  at: string
  /** 화면 문구의 종류와 그 안에 넣을 값. 문장을 그대로 저장하지 않는다. */
  kind: 'boxPermissionAdded' | 'transferred' | 'registered' | 'deactivated'
  values: Record<string, string>
  actorName: string
}

export interface EmployeeDetail {
  employee: Employee
  permissions: BoxPermission[]
  changes: EmployeeChange[]
}

export interface NewEmployee {
  name: string
  employeeNo: string
  email: string
  rankId: string
  orgUnitId: string
  role: Role
  /** ADMIN 일 때 관리 범위가 되는 조직 */
  adminScopeOrgUnitId: string | null
}

export type TransferAction = 'revoked' | 'applied' | 'unchanged'

export interface TransferPreviewRow {
  boxId: string
  boxName: string
  before: { level: BoxLevel; personal: boolean } | null
  after: BoxLevel | null
  action: TransferAction
}

export interface TransferPreview {
  rows: TransferPreviewRow[]
  personalExceptions: BoxPermission[]
}

export interface TransferRequest {
  employeeIds: string[]
  toOrgUnitId: string
  effectiveDate: string
  reason: string
  keepPersonalExceptions: boolean
}

export type DeactivationReason = 'resigned' | 'leave' | 'unused' | 'incident'

export interface HandoverItem {
  kind: 'pendingDocuments' | 'ownedBoxes'
  count: number
}

export interface DeactivationImpact {
  handover: HandoverItem[]
  /** 인계받을 수 있는 같은 조직의 활성 직원 */
  candidates: Employee[]
  /** 마지막 남은 최고관리자면 true. 비활성화할 수 없다. */
  isLastSuperAdmin: boolean
}

export interface DeactivationRequest {
  employeeId: string
  reason: DeactivationReason
  /** 즉시면 null */
  effectiveDate: string | null
  confirmEmployeeNo: string
  handoverTo: Partial<Record<HandoverItem['kind'], string>>
}

/** 서버가 거부했을 때 던지는 오류. code 로 화면 문구를 고른다. */
export class ApiError extends Error {
  readonly code: string

  constructor(code: string) {
    super(code)
    this.name = 'ApiError'
    this.code = code
  }
}
