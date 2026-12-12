import { createRoot } from 'react-dom/client'
import template from './gen/template.html?raw'
import makeLogic from './gen/logic.js'
import { Page } from './runtime'
import { countVisit } from './count'
import './gen/landing.css'

countVisit('home')

// No StrictMode: the page logic starts its timers once, when it mounts.
createRoot(document.getElementById('landing')!).render(<Page template={template} makeLogic={makeLogic} />)
