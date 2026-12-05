import { Route, Routes } from 'react-router'
import { AppRouter } from './router'
import Home from './pages/Home'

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
    </AppRouter>
  )
}
