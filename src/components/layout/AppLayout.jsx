import { Bell } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { LiveDeviceProvider } from '../../context/LiveDeviceContext'
import { NotificationsProvider } from '../../context/NotificationsContext'
import { useAuth } from '../../hooks/useAuth'
import { useNotifications } from '../../hooks/useNotifications'
import Toast from '../common/Toast'
import AppHeader from './AppHeader'
import SectionNav from './SectionNav'

/**
 * After an interactive sign-in, shows "You have N new notifications" once,
 * as soon as the first notification load completes.
 */
function LoginSummary({ onView, hidden }) {
  const { consumeJustSignedIn } = useAuth()
  const { loaded, newCount, markSeen } = useNotifications()
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    if (!loaded) return
    if (consumeJustSignedIn() && newCount > 0) {
      // One-off reaction to the first load after sign-in, not derived state.
      // oxlint-disable-next-line react/set-state-in-effect
      setSummary(newCount)
    }
  }, [loaded, newCount, consumeJustSignedIn])

  const close = useCallback(() => setSummary(null), [])
  if (!summary || hidden) return null

  return (
    <Toast
      icon={Bell}
      title={`You have ${summary} new notification${summary === 1 ? '' : 's'}`}
      message="Open the bell to see what happened while you were away."
      action={{
        label: 'View notifications',
        onClick: () => {
          close()
          markSeen()
          onView()
        },
      }}
      onClose={close}
    />
  )
}

/** Shell for every signed-in page: header (device health, bell, profile) + page content. */
export default function AppLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  const [openMenu, setOpenMenu] = useState(null) // 'notifications' | null
  // Once the bell has been opened the login summary has done its job.
  const [bellSeen, setBellSeen] = useState(false)

  const changeMenu = useCallback((menu) => {
    if (menu === 'notifications') setBellSeen(true)
    setOpenMenu(menu)
  }, [])

  return (
    <LiveDeviceProvider>
      <NotificationsProvider>
        <div className="min-h-dvh bg-canvas">
          <AppHeader openMenu={openMenu} onOpenMenuChange={changeMenu} />
          <SectionNav />
          <Outlet />
          <LoginSummary hidden={bellSeen} onView={() => changeMenu('notifications')} />
        </div>
      </NotificationsProvider>
    </LiveDeviceProvider>
  )
}
