import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { AppRouter, isPreview } from './router'
import Home from './pages/Home'

const PwaUpdater = lazy(() => import('./components/PwaUpdater'))

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppRouter>
      <AppRoutes />
      {!isPreview && (
        <Suspense fallback={null}>
          <PwaUpdater />
        </Suspense>
      )}
    </AppRouter>
  )
}
