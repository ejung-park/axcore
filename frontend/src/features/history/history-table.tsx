import { useTranslation } from 'react-i18next'

import type { EmployeeChange } from '@/api'
import { TableFrame } from '@/components/panel'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Text } from '@/components/ui/typography'
import { formatDateTime } from '@/lib/format'

interface HistoryTableProps {
  /** 최근 것이 먼저 오도록 정렬된 이력 */
  items: EmployeeChange[]
}

/**
 * 누가 언제 무엇을 바꿨는지 보여 주는 표. 이력을 보여 주는 화면이 함께 쓴다.
 * 변경 내용은 종류(kind)와 값(values)으로 받아 화면 언어에 맞는 문장으로 만든다.
 * 질문과 답변 원문은 이 표에 넣지 않는다.
 */
export function HistoryTable({ items }: HistoryTableProps) {
  const { t, i18n } = useTranslation()
  return (
    <TableFrame>
      <Table className="min-w-[480px]">
        <TableHeader>
          <TableRow>
            <TableHead>{t('history.colAt')}</TableHead>
            <TableHead>{t('history.colChange')}</TableHead>
            <TableHead>{t('history.colActor')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium whitespace-nowrap">
                {formatDateTime(item.at, i18n.language)}
              </TableCell>
              <TableCell>{t(`history.change.${item.kind}`, item.values)}</TableCell>
              <TableCell>{item.actorName}</TableCell>
            </TableRow>
          ))}
          {items.length === 0 && (
            <TableRow>
              <TableCell colSpan={3}>
                <Text tone="muted">{t('history.empty')}</Text>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableFrame>
  )
}
