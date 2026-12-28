import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'

import { getSession, logout as requestLogout, type Role, type Session } from '@/api'

interface SessionContextValue {
  /** 확인 중이면 undefined, 로그인하지 않았으면 null */
  session: Session | null | undefined
  setSession: (session: Session | null) => void
  logout: () => Promise<void>
}

const SessionContext = createContext<SessionContextValue | null>(null)

/** 로그인 상태를 앱 전체에 알려 준다. 앱의 가장 바깥에 한 번만 둔다. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    getSession().then(setSession, () => setSession(null))
  }, [])

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      setSession,
      logout: async () => {
        await requestLogout()
        setSession(null)
      },
    }),
    [session],
  )

  return <SessionContext value={value}>{children}</SessionContext>
}

/** 로그인 상태를 읽는다. SessionProvider 안에서만 쓴다. */
export function useSession(): SessionContextValue {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useSession must be used inside SessionProvider')
  return value
}

/**
 * 정해진 역할만 들어올 수 있는 화면 묶음.
 * 화면을 가리는 것일 뿐이며 권한 판단은 서버가 한다.
 */
export function RequireRole({ role }: { role: Role }) {
  const { session } = useSession()
  const location = useLocation()
  if (session === undefined) return null
  if (!session || session.needsUsageNotice) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (session.role !== role) return <Navigate to="/login" replace />
  return <Outlet />
}
