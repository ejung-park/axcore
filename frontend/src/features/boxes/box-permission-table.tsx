import { useTranslation } from 'react-i18next'

import type { BoxPermission, PermissionSource } from '@/api'
import { TableFrame } from '@/components/panel'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface BoxPermissionTableProps {
  permissions: BoxPermission[]
  /** 출처와 만료일 칸까지 보여 줄지. 기본은 문서함과 권한 두 칸만 보여 준다. */
  detailed?: boolean
}

/**
 * 문서함별 권한을 보여 주는 표. 직원 한 사람의 권한과 조직이 받은 권한에 함께 쓴다.
 *
 * @example
 * <BoxPermissionTable permissions={permissions} detailed />
 */
export function BoxPermissionTable({ permissions, detailed = false }: BoxPermissionTableProps) {
  const { t } = useTranslation()

  const sourceLabel = (source: PermissionSource) =>
    source.kind === 'orgUnit'
      ? t('boxes.sourceOrgUnit', { name: source.orgUnitName })
      : source.kind === 'personal'
        ? t('boxes.sourcePersonal')
        : t('boxes.sourceEveryone')

  return (
    <TableFrame>
      <Table className={detailed ? 'min-w-[480px]' : undefined}>
        <TableHeader>
          <TableRow>
            <TableHead>{t('boxes.colBox')}</TableHead>
            <TableHead>{t('boxes.colLevel')}</TableHead>
            {detailed && <TableHead>{t('boxes.colSource')}</TableHead>}
            {detailed && <TableHead>{t('boxes.colExpires')}</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {permissions.map((permission) => (
            <TableRow key={`${permission.boxId}-${permission.source.kind}`}>
              <TableCell className="font-medium">{permission.boxName}</TableCell>
              <TableCell>{t(`boxLevel.${permission.level}`)}</TableCell>
              {detailed && <TableCell>{sourceLabel(permission.source)}</TableCell>}
              {detailed && <TableCell>{permission.expiresAt ?? t('common.none')}</TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableFrame>
  )
}
