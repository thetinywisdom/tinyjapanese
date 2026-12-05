import { lazy, Suspense } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { ProgressNotice } from '@/components/ProgressNotice'
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary'
import { SiteHeader } from '@/components/SiteHeader'
import { Toaster } from '@/components/ui/sonner'
import { ProgressProvider, useProgress } from '@/lib/progress/useProgress'
import { ThemeProvider } from '@/lib/theme-context'
import ComingSoon from '@/pages/ComingSoon'
import DesignPreview from '@/pages/DesignPreview'
import Home from '@/pages/Home'
import Settings from '@/pages/Settings'
import { AppRouter, isPreview } from './router'

const PwaUpdater = lazy(() => import('./components/PwaUpdater'))
const Lesson = lazy(() => import('./pages/Lesson'))
const Review = lazy(() => import('./pages/Review'))
const ProgressPage = lazy(() => import('./pages/Progress'))
const About = lazy(() => import('./pages/About'))

export function AppRoutes() {
  // A new key per page clears a load error once the learner goes somewhere else.
  const { pathname } = useLocation()
  return (
    <RouteErrorBoundary key={pathname}>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/design" element={<DesignPreview />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/learn" element={<Lesson />} />
          <Route path="/review" element={<Review />} />
          <Route path="/diary" element={<ComingSoon title="Diary" />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<ComingSoon title="Page not found" />} />
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  )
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

function Shell() {
  const { progress, update } = useProgress()
  return (
    <ThemeProvider
      choice={progress.settings.theme}
      onChoiceChange={(theme) => update((p) => ({ ...p, settings: { ...p.settings, theme } }))}
    >
      <AppRouter>
        <SiteHeader />
        <GlobalNotice />
        <AppRoutes />
        <Toaster />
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
