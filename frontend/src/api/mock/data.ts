/**
 * 화면을 만들기 위한 예시 자료. 사람, 회사, 숫자는 모두 지어낸 것이다.
 * 서버가 생기면 이 폴더를 쓰지 않는다.
 */
import type {
  BoxLevel,
  Employee,
  EmployeeChange,
  OrgUnit,
  Rank,
  Role,
  AccountStatus,
} from '../types'

export const ranks: Rank[] = [
  { id: 'r-intern', name: '수습', order: 1 },
  { id: 'r-staff', name: '팀원', order: 2 },
  { id: 'r-lead', name: '팀장', order: 3 },
  { id: 'r-director', name: '본부장', order: 4 },
  { id: 'r-ceo', name: '대표이사', order: 5 },
]

export const orgUnits: OrgUnit[] = [
  { id: 'c', name: '대표이사', parentId: null, headId: 'AX-0001', readAllBelow: true },
  { id: 'h1', name: '경영지원본부', parentId: 'c', headId: 'AX-0009', readAllBelow: true },
  { id: 't1', name: '인사팀', parentId: 'h1', headId: 'AX-0032', readAllBelow: false },
  { id: 't2', name: '구매팀', parentId: 'h1', headId: 'AX-0055', readAllBelow: false },
  { id: 'h2', name: '영업본부', parentId: 'c', headId: 'AX-0007', readAllBelow: true },
  { id: 't3', name: '영업팀', parentId: 'h2', headId: 'AX-0061', readAllBelow: false },
  { id: 'h3', name: '기술본부', parentId: 'c', headId: 'AX-0011', readAllBelow: true },
  { id: 't4', name: '연구개발팀', parentId: 'h3', headId: 'AX-0112', readAllBelow: false },
  { id: 't5', name: '정보보안팀', parentId: 'h3', headId: 'AX-0088', readAllBelow: false },
]

type Row = [
  name: string,
  employeeNo: string,
  orgUnitId: string,
  rankId: string,
  role: Role,
  status: AccountStatus,
  lastLoginAt: string | null,
]

const rows: Row[] = [
  ['서문호', 'AX-0001', 'c', 'r-ceo', 'USER', 'active', '2026-12-23T08:30:00+09:00'],
  ['김도윤', 'AX-0003', 'c', 'r-staff', 'ADMIN_SUPER', 'active', '2026-12-23T09:01:00+09:00'],
  ['권도영', 'AX-0009', 'h1', 'r-director', 'USER', 'active', '2026-12-23T08:55:00+09:00'],
  ['채이현', 'AX-0007', 'h2', 'r-director', 'USER', 'active', '2026-12-23T09:20:00+09:00'],
  ['노은재', 'AX-0011', 'h3', 'r-director', 'USER', 'active', '2026-12-22T17:40:00+09:00'],
  ['유하린', 'AX-0032', 't1', 'r-lead', 'ADMIN', 'active', '2026-12-23T08:58:00+09:00'],
  ['백서윤', 'AX-0140', 't1', 'r-staff', 'USER', 'active', '2026-12-23T09:05:00+09:00'],
  ['임도현', 'AX-0171', 't1', 'r-staff', 'USER', 'active', '2026-12-22T18:02:00+09:00'],
  ['배도경', 'AX-0055', 't2', 'r-lead', 'USER', 'active', '2026-12-23T09:11:00+09:00'],
  ['조은별', 'AX-0129', 't2', 'r-staff', 'USER', 'active', '2026-12-23T08:49:00+09:00'],
  ['정민서', 'AX-0061', 't3', 'r-lead', 'ADMIN', 'active', '2026-12-23T09:04:00+09:00'],
  ['남시온', 'AX-0121', 't3', 'r-staff', 'ADMIN', 'active', '2026-12-23T08:57:00+09:00'],
  ['류아람', 'AX-0134', 't3', 'r-staff', 'USER', 'active', '2026-12-23T09:02:00+09:00'],
  ['서지호', 'AX-0150', 't3', 'r-staff', 'USER', 'active', '2026-12-23T08:44:00+09:00'],
  ['임하윤', 'AX-0166', 't3', 'r-staff', 'USER', 'active', '2026-12-23T08:31:00+09:00'],
  ['한지우', 'AX-0112', 't4', 'r-lead', 'ADMIN', 'active', '2026-12-23T09:12:00+09:00'],
  ['오태린', 'AX-0145', 't4', 'r-staff', 'USER', 'active', '2026-12-23T08:47:00+09:00'],
  ['문가람', 'AX-0158', 't4', 'r-staff', 'USER', 'active', '2026-12-22T18:20:00+09:00'],
  ['서이안', 'AX-0203', 't4', 'r-intern', 'USER', 'invited', null],
  ['배소율', 'AX-0097', 't4', 'r-staff', 'USER', 'inactive', '2026-11-28T10:15:00+09:00'],
  ['강태오', 'AX-0088', 't5', 'r-lead', 'ADMIN', 'active', '2026-12-23T08:52:00+09:00'],
]

export const employees: Employee[] = rows.map(
  ([name, employeeNo, orgUnitId, rankId, role, status, lastLoginAt]) => ({
    id: employeeNo,
    name,
    employeeNo,
    email: `${employeeNo.toLowerCase()}@example.com`,
    orgUnitId,
    rankId,
    role,
    status,
    registeredAt: '2024-03-04',
    lastLoginAt,
    loginFailures: 0,
  }),
)

export const boxes: Record<string, string> = {
  'b-tech': '기술 문서함',
  'b-sec': '보안 문서함',
  'b-sales': '영업 문서함',
  'b-all': '전사 공용',
}

/** 조직에 준 문서함 권한 */
export const orgUnitBoxes: Record<string, Record<string, BoxLevel>> = {
  t3: { 'b-sales': 'use' },
  t4: { 'b-tech': 'use', 'b-sec': 'read' },
  t5: { 'b-sec': 'use', 'b-tech': 'read' },
}

/** 모든 직원이 받는 문서함 권한 */
export const everyoneBoxes: Record<string, BoxLevel> = { 'b-all': 'read' }

/** 개인에게 따로 준 권한 */
export const personalBoxes: Record<
  string,
  { boxId: string; level: BoxLevel; expiresAt: string }[]
> = {
  'AX-0158': [{ boxId: 'b-sales', level: 'read', expiresAt: '2027-01-31' }],
}

export const changes: Record<string, EmployeeChange[]> = {
  'AX-0158': [
    {
      id: 'ch-2',
      at: '2026-12-21T14:05:00+09:00',
      kind: 'boxPermissionAdded',
      values: { box: '영업 문서함' },
      actorName: '김도윤',
    },
    {
      id: 'ch-1',
      at: '2026-09-01T09:00:00+09:00',
      kind: 'transferred',
      values: { from: '정보보안팀', to: '연구개발팀' },
      actorName: '김도윤',
    },
  ],
}

/** 비활성화하기 전에 넘겨야 하는 일 */
export const pendingDocuments: Record<string, number> = { 'AX-0158': 3 }

/**
 * 개발 환경에서만 쓰는 시험용 계정. 운영 환경에는 만들지 않는다.
 * 실제 인증은 서버가 한다.
 */
export const devAccount = { loginId: 'admin', password: '1234', employeeId: 'AX-0003' }
