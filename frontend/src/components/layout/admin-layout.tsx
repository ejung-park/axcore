import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router'

import { LanguageToggle } from '@/components/language-toggle'
import { TextLink } from '@/components/ui/text-link'
import { Heading, Text } from '@/components/ui/typography'
import { useSession } from '@/features/auth/session'
import { cn } from '@/lib/utils'

interface NavItem {
  /** 문구 키 (nav.*) */
  key: string
  /** 아직 만들지 않은 화면은 비워 둔다 */
  to?: string
}

const TOP: NavItem[] = [{ key: 'alerts' }]

const GROUPS: { key: string; items: NavItem[] }[] = [
  {
    key: 'groupOrg',
    items: [{ key: 'org', to: '/admin/org' }, { key: 'admins' }, { key: 'ranks' }],
  },
  {
    key: 'groupBox',
    items: [
      { key: 'boxes' },
      { key: 'subjects' },
      { key: 'matrix' },
      { key: 'check' },
      { key: 'folderUse' },
    ],
  },
  {
    key: 'groupLog',
    items: [
      { key: 'eventsAll' },
      { key: 'usageAll' },
      { key: 'serviceStatus' },
      { key: 'logSettings' },
      { key: 'siteSettings' },
    ],
  },
]

const itemClass = 'block rounded-md px-3 py-2.5'

function NavEntry({ item }: { item: NavItem }) {
  const { t } = useTranslation()
  if (!item.to) {
    return (
      <span aria-disabled="true" className={cn(itemClass, 'text-sidebar-muted-foreground')}>
        {t(`nav.${item.key}`)}
      </span>
    )
  }
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        cn(
          itemClass,
          'outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring/50',
          isActive
            ? 'bg-sidebar-primary font-medium text-sidebar-primary-foreground'
            : 'hover:bg-sidebar-accent',
        )
      }
    >
      {t(`nav.${item.key}`)}
    </NavLink>
  )
}

/** 최고관리자 화면의 틀. 왼쪽에 메뉴를, 오른쪽에 화면 내용을 놓는다. */
export function AdminLayout() {
  const { t } = useTranslation()
  const { session, logout } = useSession()

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <nav
        aria-label={t('nav.label')}
        className="flex shrink-0 flex-col gap-6 bg-sidebar px-4 py-6 text-sidebar-foreground md:sticky md:top-0 md:h-screen md:w-56 md:overflow-y-auto"
      >
        <div className="px-3">
          <Heading as="div">AXCore</Heading>
          <Text as="div" size="caption" className="text-sidebar-muted-foreground">
            {t('nav.console')}
          </Text>
        </div>
        <div className="flex flex-col gap-0.5">
          {TOP.map((item) => (
            <NavEntry key={item.key} item={item} />
          ))}
        </div>
        {GROUPS.map((group) => (
          <div key={group.key} className="flex flex-col gap-0.5">
            <Text as="div" size="caption" className="px-3 pb-1.5 text-sidebar-muted-foreground">
              {t(`nav.${group.key}`)}
            </Text>
            {group.items.map((item) => (
              <NavEntry key={item.key} item={item} />
            ))}
          </div>
        ))}
        <div className="mt-auto flex flex-col gap-2 border-t border-sidebar-border p-3">
          <div>
            <Text as="div" weight="medium">
              {session?.name}
            </Text>
            <Text as="div" size="caption" className="text-sidebar-muted-foreground">
              {session && t(`role.${session.role}`)} · {t('nav.scopeAll')}
            </Text>
          </div>
          <LanguageToggle />
          <TextLink asChild className="self-start py-1.5 text-sm font-normal text-current">
            <button type="button" onClick={() => void logout()}>
              {t('common.logout')}
            </button>
          </TextLink>
        </div>
      </nav>
      <main className="flex min-w-0 flex-1 flex-col gap-5 px-8 pt-7 pb-8">
        <Outlet />
      </main>
    </div>
  )
}
