import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate } from 'react-router'

import { acknowledgeUsageNotice, login, requestPasswordReset } from '@/api'
import { LanguageToggle } from '@/components/language-toggle'
import { Message } from '@/components/message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TextLink } from '@/components/ui/text-link'
import { Heading, Text } from '@/components/ui/typography'
import { errorMessage } from '@/lib/error-message'

import { useSession } from './session'

type View = 'signIn' | 'reset'

const AFTER_LOGIN = '/admin/org'

export function LoginPage() {
  const { session } = useSession()
  const [view, setView] = useState<View>('signIn')

  if (session === undefined) return null
  if (session && !session.needsUsageNotice) return <Navigate to={AFTER_LOGIN} replace />

  return (
    <div className="theme-user flex min-h-screen flex-col bg-secondary">
      <header className="flex items-center justify-between px-6 py-4">
        <Heading as="div">AXCore</Heading>
        <LanguageToggle />
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pt-[8vh] pb-10">
        <div className="flex w-full max-w-[420px] flex-col gap-5 rounded-xl border border-border bg-card p-8">
          {session?.needsUsageNotice ? (
            <UsageNotice />
          ) : view === 'reset' ? (
            <ResetForm onBack={() => setView('signIn')} />
          ) : (
            <SignInForm onForgot={() => setView('reset')} />
          )}
        </div>
      </main>
    </div>
  )
}

function SignInForm({ onForgot }: { onForgot: () => void }) {
  const { t } = useTranslation()
  const { setSession } = useSession()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!loginId.trim() || !password) {
      setError(t('error.loginEmpty'))
      return
    }
    setBusy(true)
    setError(null)
    try {
      setSession(await login(loginId, password))
    } catch (cause) {
      setError(errorMessage(cause, t))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div>
        <Heading size="page">{t('login.title')}</Heading>
        <Text tone="muted">{t('login.subtitle')}</Text>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="login-id">{t('login.email')}</Label>
        <Input
          id="login-id"
          inputSize="lg"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={loginId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'login-error' : undefined}
          onChange={(e) => setLoginId(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="login-password">
          {t('login.password')}
        </Label>
        <Input
          id="login-password"
          type="password"
          inputSize="lg"
          autoComplete="current-password"
          value={password}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'login-error' : undefined}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <Message id="login-error" tone="error" reserve>
        {error}
      </Message>
      <Button type="submit" size="xl" className="w-full" disabled={busy}>
        {t('login.title')}
      </Button>
      <TextLink asChild className="self-center px-2 py-1.5">
        <button type="button" onClick={onForgot}>
          {t('login.forgot')}
        </button>
      </TextLink>
      <Text size="sm" tone="muted" className="border-t border-border pt-4">
        {t('login.hint')}
      </Text>
    </form>
  )
}

function UsageNotice() {
  const { t } = useTranslation()
  const { setSession } = useSession()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    try {
      setSession(await acknowledgeUsageNotice())
      navigate(AFTER_LOGIN, { replace: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div>
        <Heading size="page">{t('login.notice.title')}</Heading>
        <Text tone="muted">{t('login.notice.lead')}</Text>
      </div>
      <ul className="flex list-disc flex-col gap-1.5 pl-5">
        <li>{t('login.notice.item1')}</li>
        <li>{t('login.notice.item2')}</li>
        <li>{t('login.notice.item3')}</li>
        <li>{t('login.notice.item4')}</li>
      </ul>
      <Text size="sm" tone="muted" className="rounded-lg bg-secondary p-3">
        {t('login.notice.foot')}
      </Text>
      <Button size="xl" className="w-full" onClick={confirm} disabled={busy}>
        {t('login.notice.confirm')}
      </Button>
    </>
  )
}

function ResetForm({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation()
  const [loginId, setLoginId] = useState('')
  const [sent, setSent] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    await requestPasswordReset(loginId)
    setSent(true)
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div>
        <Heading size="page">{t('login.reset.title')}</Heading>
        <Text tone="muted">{t('login.reset.lead')}</Text>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="reset-id">
          {t('login.email')}
        </Label>
        <Input
          id="reset-id"
          inputSize="lg"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
        />
      </div>
      <Message tone="success" reserve>
        {sent && t('login.reset.sent')}
      </Message>
      <Button type="submit" size="xl" className="w-full">
        {t('login.reset.send')}
      </Button>
      <TextLink asChild className="self-center px-2 py-1.5">
        <button type="button" onClick={onBack}>
          {t('login.reset.back')}
        </button>
      </TextLink>
    </form>
  )
}
