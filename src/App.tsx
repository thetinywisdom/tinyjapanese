import { lazy, Suspense, useState } from 'react'
import { Route, Routes } from 'react-router'
import { SiteHeader } from '@/components/SiteHeader'
import { Toaster } from '@/components/ui/sonner'
import { readSavedTheme, type ThemeChoice } from '@/lib/theme'
import { ThemeProvider } from '@/lib/theme-context'
import ComingSoon from '@/pages/ComingSoon'
import DesignPreview from '@/pages/DesignPreview'
import Home from '@/pages/Home'
import { AppRouter, isPreview } from './router'

const PwaUpdater = lazy(() => import('./components/PwaUpdater'))

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/design" element={<DesignPreview />} />
      <Route path="/learn" element={<ComingSoon title="Learn" />} />
      <Route path="/diary" element={<ComingSoon title="Diary" />} />
      <Route path="/progress" element={<ComingSoon title="Progress" />} />
      <Route path="/about" element={<ComingSoon title="About" />} />
      <Route path="*" element={<ComingSoon title="Page not found" />} />
    </Routes>
  )
}

export default function App() {
  const [theme, setTheme] = useState<ThemeChoice>(readSavedTheme)
  return (
    <ThemeProvider choice={theme} onChoiceChange={setTheme}>
      <AppRouter>
        <SiteHeader />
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
