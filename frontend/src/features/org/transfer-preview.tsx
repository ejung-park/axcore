import { useTranslation } from 'react-i18next'

import { previewTransfer, type TransferPreview as TransferPreviewData } from '@/api'
import { AsyncView } from '@/components/async-view'
import { ChoiceCard } from '@/components/choice-card'
import { TableFrame } from '@/components/panel'
import { RadioGroup } from '@/components/ui/radio-group'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Heading, Text } from '@/components/ui/typography'
import { useAsync } from '@/lib/use-async'

interface TransferPreviewProps {
  employeeIds: string[]
  toUnitId: string
  toUnitName: string
  many: boolean
  exception: 'revoke' | 'keep'
  onExceptionChange: (value: 'revoke' | 'keep') => void
}

/**
 * 부서를 옮기면 문서함 권한이 어떻게 바뀌는지 미리 보여 준다.
 * 개인에게 따로 준 권한이 있으면 회수할지 남길지도 여기서 고른다.
 */
export function TransferPreview({
  employeeIds,
  toUnitId,
  toUnitName,
  many,
  exception,
  onExceptionChange,
}: TransferPreviewProps) {
  const { t } = useTranslation()
  const { state, reload } = useAsync<TransferPreviewData>(
    () => previewTransfer(employeeIds, toUnitId),
    [employeeIds.join(','), toUnitId],
  )
  return (
    <AsyncView state={state} onRetry={reload}>
      {({ rows, personalExceptions }) => (
        <>
          {many && (
            <Text size="sm" tone="muted">
              {t('transfer.previewMany')}
            </Text>
          )}
          <TableFrame>
            <Table className="min-w-[520px]">
              <TableHeader>
                <TableRow>
                  <TableHead>{t('transfer.colBox')}</TableHead>
                  <TableHead>{t('transfer.colNow')}</TableHead>
                  <TableHead>{t('transfer.colAfter')}</TableHead>
                  <TableHead>{t('transfer.colAction')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.boxId}>
                    <TableCell className="font-medium">{row.boxName}</TableCell>
                    <TableCell>
                      {row.before
                        ? `${t(`boxLevel.${row.before.level}`)}${row.before.personal ? ` ${t('transfer.personalSuffix')}` : ''}`
                        : t('common.none')}
                    </TableCell>
                    <TableCell>
                      {row.action === 'unchanged' ? (
                        row.after && t(`boxLevel.${row.after}`)
                      ) : row.after ? (
                        <Text as="span" tone="success" weight="medium">
                          {t(`boxLevel.${row.after}`)}
                        </Text>
                      ) : (
                        <Text as="span" tone="danger" weight="medium">
                          {t('common.none')}
                        </Text>
                      )}
                    </TableCell>
                    <TableCell>{t(`transfer.action.${row.action}`, { unit: toUnitName })}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableFrame>

          {personalExceptions.length > 0 && (
            <>
              <div>
                <Heading>{t('transfer.exceptions')}</Heading>
                <Text size="sm" tone="muted">
                  {t('transfer.exceptionsLead', {
                    box: personalExceptions[0].boxName,
                    level: t(`boxLevel.${personalExceptions[0].level}`),
                    date: personalExceptions[0].expiresAt,
                    count: personalExceptions.length,
                  })}
                </Text>
              </div>
              <RadioGroup
                aria-label={t('transfer.exceptions')}
                value={exception}
                onValueChange={(value) => onExceptionChange(value as 'revoke' | 'keep')}
                className="gap-2"
              >
                {(['revoke', 'keep'] as const).map((option) => (
                  <ChoiceCard
                    key={option}
                    value={option}
                    title={t(`transfer.${option}`)}
                    description={t(`transfer.${option}Hint`)}
                  />
                ))}
              </RadioGroup>
            </>
          )}
        </>
      )}
    </AsyncView>
  )
}
