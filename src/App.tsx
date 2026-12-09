import { createElement, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import { DOCK_PATHS, NavDock } from '@/components/NavDock'
import { ProgressNotice } from '@/components/ProgressNotice'
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary'
import { Toaster } from '@/components/ui/sonner'
import { ProgressProvider, useProgress } from '@/lib/progress/useProgress'
import { loadGrammar } from '@/content/grammar'
import { loadAllLevels, needsAllLevels } from '@/content/levels'
import type { Progress } from '@/lib/progress/types'
import { ThemeProvider } from '@/lib/theme-context'
import { cn } from '@/lib/utils'
import ComingSoon from '@/pages/ComingSoon'
import DesignPreview from '@/pages/DesignPreview'
import Home from '@/pages/Home'
import Settings from '@/pages/Settings'
import { AppRouter, isPreview } from './router'

const PwaUpdater = lazy(() => import('./components/PwaUpdater'))
/**
 * A lazy page that can be fetched ahead. Once fetched it renders straight away: React’s lazy
 * suspends on every first render, and a suspended page shows blank for at least 300ms.
 */
function preloadable<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  let ready: ComponentType<P> | null = null
  const get = () =>
    load().then((m) => {
      ready = m.default
      return m
    })
  const Lazy = lazy(get)
  const Page = (props: P) => (ready ? createElement(ready, props) : createElement(Lazy, props))
  return Object.assign(Page, { preload: () => get().catch(() => {}) })
}

// The pages a tap opens. Fetched once the app is idle, so a lesson, review or practice
// opens at once instead of on a blank page while its code arrives.
const Lesson = preloadable(() => import('./pages/Lesson'))
const Review = preloadable(() => import('./pages/Review'))
const PracticePage = preloadable(() => import('./pages/practice/PracticePage'))
const ProgressPage = preloadable(() => import('./pages/Progress'))
const ProgressSection = preloadable(() => import('./pages/ProgressSection'))
const About = preloadable(() => import('./pages/About'))
const Credits = preloadable(() => import('./pages/Credits'))
const Placement = preloadable(() => import('./pages/Placement'))
const Write = preloadable(() => import('./pages/Write'))
const Verbs = preloadable(() => import('./pages/Verbs'))
const Grammar = preloadable(() => import('./pages/Grammar'))
const Celebrations = preloadable(() => import('./pages/Celebrations'))
const Welcome = preloadable(() => import('./pages/Welcome'))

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
  }, [pathname, hash])
}

/** Where each visited page was scrolled to, kept as you scroll, so going back returns there. */
const scrolled = new Map<string, number>()

/** A new page opens at its top, as a full page load would. Going back returns to where you were. */
function useScrollOnNavigate(key: string, pathname: string, hash: string) {
  const type = useNavigationType()
  const last = useRef(pathname)
  const current = useRef(key)
  useEffect(() => {
    const keep = () => scrolled.set(current.current, window.scrollY)
    window.addEventListener('scroll', keep, { passive: true })
    return () => window.removeEventListener('scroll', keep)
  }, [])
  useLayoutEffect(() => {
    // From here on, scrolling belongs to the new page; the old one keeps what it last had.
    current.current = key
    const samePage = last.current === pathname
    last.current = pathname
    // A filter or other change of address on the same page keeps its place.
    if (samePage) return
    if (type !== 'POP') {
      if (!hash) window.scrollTo(0, 0)
      return
    }
    // A page that fills in after its first render is too short at first: keep trying for a
    // moment, until it is tall enough or the learner scrolls themselves.
    const y = scrolled.get(key) ?? 0
    let frame = 0
    let tries = 0
    const stop = () => cancelAnimationFrame(frame)
    const restore = () => {
      window.scrollTo(0, y)
      if (window.scrollY < y - 1 && ++tries < 40) frame = requestAnimationFrame(restore)
    }
    restore()
    window.addEventListener('wheel', stop, { once: true, passive: true })
    window.addEventListener('touchstart', stop, { once: true, passive: true })
    return () => {
      stop()
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
    }
    // Only a change of page scrolls; the type and hash belong to that same change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}

export function AppRoutes() {
  // A new key per page clears a load error once the learner goes somewhere else.
  const { pathname, hash, key } = useLocation()
  useFocusOnNavigate(pathname, hash)
  useScrollOnNavigate(key, pathname, hash)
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
            <Route path="/credits" element={<Credits />} />
            <Route path="/placement" element={<Placement />} />
            <Route path="/placement/first" element={<Placement first />} />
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

/** The top bar, on every page but the first visit’s welcome, where the logo itself grows into the level check. */
/**
 * No logo bar: the name shows on onboarding and at the top of Today, and the dock and each page’s way back do the
 * getting around. Other pages keep a little room at the top (more under a phone’s status bar).
 */
function Header() {
  const { pathname } = useLocation()
  if (pathname === '/welcome' || pathname === '/') return null
  return <div aria-hidden="true" className="h-[max(16px,env(safe-area-inset-top))] shrink-0" />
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

/** Once the first screen has settled, fetch what the next tap needs: session pages, and the data they wait for. */
function usePrefetch(progress: Progress) {
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    const run = () => {
      for (const page of [Lesson, Review, PracticePage, Verbs, Grammar, ProgressPage, ProgressSection, Placement, Write, About]) void page.preload()
      if (needsAllLevels(progress)) loadAllLevels().catch(() => {})
      if (progress.settings.startLevel !== 'kana' || Object.keys(progress.items).some((id) => id.startsWith('grammar:'))) loadGrammar().catch(() => {})
    }
    const idle = window.requestIdleCallback
    if (idle) idle(run, { timeout: 2000 })
    else setTimeout(run, 1000)
  }, [progress])
}

function Shell() {
  const { progress, update } = useProgress()
  usePrefetch(progress)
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
