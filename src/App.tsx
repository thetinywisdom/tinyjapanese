import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { DOCK_PATHS, NavDock } from '@/components/NavDock'
import { ProgressNotice } from '@/components/ProgressNotice'
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary'
import { SiteHeader } from '@/components/SiteHeader'
import { Toaster } from '@/components/ui/sonner'
import { ProgressProvider, useProgress } from '@/lib/progress/useProgress'
import { ThemeProvider } from '@/lib/theme-context'
import { cn } from '@/lib/utils'
import ComingSoon from '@/pages/ComingSoon'
import DesignPreview from '@/pages/DesignPreview'
import Home from '@/pages/Home'
import Settings from '@/pages/Settings'
import { AppRouter, isPreview } from './router'

const PwaUpdater = lazy(() => import('./components/PwaUpdater'))
const Lesson = lazy(() => import('./pages/Lesson'))
const Review = lazy(() => import('./pages/Review'))
const PracticePage = lazy(() => import('./pages/practice/PracticePage'))
const ProgressPage = lazy(() => import('./pages/Progress'))
const ProgressSection = lazy(() => import('./pages/ProgressSection'))
const About = lazy(() => import('./pages/About'))
const Placement = lazy(() => import('./pages/Placement'))
const Write = lazy(() => import('./pages/Write'))
const Verbs = lazy(() => import('./pages/Verbs'))
const Grammar = lazy(() => import('./pages/Grammar'))
const Celebrations = lazy(() => import('./pages/Celebrations'))
const Welcome = lazy(() => import('./pages/Welcome'))

/**
 * After going to another page, focus moves to its heading and the tab takes its name, as a
 * full page load would. Lazy pages arrive a moment later, so it waits a few frames for them.
 * A link to a place on the page (/settings#start) leaves focus to the page, which moves it there.
 */
function useFocusOnNavigate(pathname: string, hash: string) {
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    let frame = 0
    let tries = 0
    const find = () => {
      const h1 = document.querySelector<HTMLElement>('main h1')
      if (!h1) {
        if (++tries < 60) frame = requestAnimationFrame(find)
        return
      }
      const name = h1.textContent?.trim()
      document.title = name && name !== 'Komichi' ? `${name} · Komichi` : 'Komichi'
      if (!h1.hasAttribute('tabindex')) h1.tabIndex = -1
      h1.classList.add('outline-none')
      if (!hash) h1.focus({ preventScroll: true })
    }
    frame = requestAnimationFrame(find)
    return () => cancelAnimationFrame(frame)
  }, [pathname])
}

export function AppRoutes() {
  // A new key per page clears a load error once the learner goes somewhere else.
  const { pathname, hash } = useLocation()
  useFocusOnNavigate(pathname, hash)
  // Every page after the first arrives with a short fade and rise; the first load shows at once.
  const [arrived] = useState(pathname)
  const [moved, setMoved] = useState(false)
  if (!moved && pathname !== arrived) setMoved(true)
  // Today and Settings get the dock here; Progress renders its own, holding its filter. Pages with a dock
  // keep room at the bottom so the last row can scroll clear of it.
  const docked = pathname === '/' || pathname === '/settings'
  return (
    <RouteErrorBoundary key={pathname}>
      <div className={cn('contents', moved && '[&>main]:animate-page', docked && '[&>main]:pb-28!')}>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/design" element={<DesignPreview />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/learn" element={<Lesson />} />
            <Route path="/review" element={<Review />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/diary" element={<ComingSoon title="Diary" />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/progress/:section" element={<ProgressSection />} />
            <Route path="/about" element={<About />} />
            <Route path="/placement" element={<Placement />} />
            <Route path="/placement/verbs" element={<Placement area="verbs" />} />
            <Route path="/placement/grammar" element={<Placement area="grammar" />} />
            <Route path="/write" element={<Write />} />
            <Route path="/verbs" element={<Verbs />} />
            <Route path="/grammar" element={<Grammar />} />
            <Route path="/celebrations" element={<Celebrations />} />
            <Route path="/welcome" element={<Welcome />} />
            <Route path="*" element={<ComingSoon title="Page not found" note={null} />} />
          </Routes>
        </Suspense>
      </div>
      {docked && <NavDock />}
    </RouteErrorBoundary>
  )
}

/** The top bar, on every page but the first visit's welcome, where the logo itself grows into the level check. */
function Header() {
  const { pathname } = useLocation()
  return pathname === '/welcome' ? null : <SiteHeader />
}

/** The storage notice, shown on every page except Settings, which has its own. */
function GlobalNotice() {
  const { pathname } = useLocation()
  if (pathname === '/settings') return null
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pb-4 empty:hidden sm:px-6">
      <ProgressNotice />
    </div>
  )
}

/** On pages with a dock, toasts rise above it so Undo never covers the way around. */
function DockedToaster() {
  const { pathname } = useLocation()
  const lift = DOCK_PATHS.includes(pathname) ? { bottom: 104 } : undefined
  return <Toaster offset={lift} mobileOffset={lift} />
}

function Shell() {
  const { progress, update } = useProgress()
  return (
    <ThemeProvider
      choice={progress.settings.theme}
      onChoiceChange={(theme) => update((p) => ({ ...p, settings: { ...p.settings, theme } }))}
      color={progress.settings.color}
      onColorChange={(color) => update((p) => ({ ...p, settings: { ...p.settings, color } }))}
    >
      <AppRouter>
        <Header />
        <GlobalNotice />
        <AppRoutes />
        <DockedToaster />
        {!isPreview && (
          <Suspense fallback={null}>
            <PwaUpdater />
          </Suspense>
        )}
      </AppRouter>
    </ThemeProvider>
  )
}

export default function App() {
  return (
    <ProgressProvider>
      <Shell />
    </ProgressProvider>
  )
}
