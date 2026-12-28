import { RadioGroupItem } from '@/components/ui/radio-group'
import { Text } from '@/components/ui/typography'

interface ChoiceCardProps {
  value: string
  title: string
  description: string
}

/** 제목과 설명이 있는 선택지 하나. RadioGroup 안에 넣어 쓴다. */
export function ChoiceCard({ value, title, description }: ChoiceCardProps) {
  return (
    <label className="flex items-start gap-3 rounded-lg border border-border p-3.5 has-data-checked:border-primary has-data-checked:bg-accent/40">
      <RadioGroupItem value={value} className="mt-1" />
      <span>
        <Text as="span" weight="semibold" className="block">
          {title}
        </Text>
        <Text as="span" size="sm" tone="muted" className="block">
          {description}
        </Text>
      </span>
    </label>
  )
}
