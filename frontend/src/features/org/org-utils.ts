import type { Employee, OrgUnit, Rank } from '@/api'

/** 바로 아래 조직 */
export function childrenOf(units: OrgUnit[], id: string | null): OrgUnit[] {
  return units.filter((u) => u.parentId === id)
}

/** 자기 자신과 그 아래 모든 조직의 ID */
export function subtreeIds(units: OrgUnit[], id: string): string[] {
  return [id, ...childrenOf(units, id).flatMap((child) => subtreeIds(units, child.id))]
}

/** 맨 위 조직부터 자기 자신까지 */
export function pathOf(units: OrgUnit[], id: string): OrgUnit[] {
  const unit = units.find((u) => u.id === id)
  if (!unit) return []
  return unit.parentId ? [...pathOf(units, unit.parentId), unit] : [unit]
}

/** 조직도 순서대로 펼친 목록. depth 는 맨 위가 0 */
export function flattenUnits(
  units: OrgUnit[],
  parentId: string | null = null,
  depth = 0,
): { unit: OrgUnit; depth: number }[] {
  return childrenOf(units, parentId).flatMap((unit) => [
    { unit, depth },
    ...flattenUnits(units, unit.id, depth + 1),
  ])
}

export const rankName = (ranks: Rank[], id: string) => ranks.find((r) => r.id === id)?.name ?? ''

export const unitName = (units: OrgUnit[], id: string) => units.find((u) => u.id === id)?.name ?? ''

export const employeeById = (employees: Employee[], id: string | null) =>
  employees.find((e) => e.id === id) ?? null
