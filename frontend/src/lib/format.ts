/** 날짜와 시각을 화면 언어에 맞춰 보여 준다. 값이 없으면 null 을 돌려준다. */
export function formatDateTime(iso: string | null, language: string): string | null {
  if (!iso) return null
  return new Intl.DateTimeFormat(language, {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso))
}

/** 오늘 날짜를 날짜 입력 칸에 넣는 모양(YYYY-MM-DD)으로 돌려준다. */
export function todayISO(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
