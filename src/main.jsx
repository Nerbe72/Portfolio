import { StrictMode } from 'react'
import { MotionConfig } from 'framer-motion'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './refinement.css'
import './afterglow.css'
import { startVisitLog } from './utils/visitLog'

if (import.meta.env.PROD) startVisitLog(import.meta.env.VITE_VISIT_ENDPOINT)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
