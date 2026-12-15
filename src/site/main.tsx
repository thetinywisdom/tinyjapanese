import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Home } from './Home'

createRoot(document.getElementById('page')!).render(
  <StrictMode>
    <Home />
  </StrictMode>,
)
