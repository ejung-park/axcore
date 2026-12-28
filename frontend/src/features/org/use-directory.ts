import { listEmployees, listOrgUnits, listRanks, type Employee, type OrgUnit, type Rank } from '@/api'
import { useAsync } from '@/lib/use-async'

export interface Directory {
  orgUnits: OrgUnit[]
  employees: Employee[]
  ranks: Rank[]
}

async function loadDirectory(): Promise<Directory> {
  const [orgUnits, employees, ranks] = await Promise.all([
    listOrgUnits(),
    listEmployees(),
    listRanks(),
  ])
  return { orgUnits, employees, ranks }
}

/** 조직, 직원, 직급을 한꺼번에 불러온다. 조직·직원 화면들이 함께 쓴다. */
export function useDirectory() {
  return useAsync(loadDirectory, [])
}
