import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { APP_TARGET, isStandaloneTarget } from './shared/config/appTarget'

if (
  isStandaloneTarget() &&
  APP_TARGET === 'book-tracker' &&
  'serviceWorker' in navigator
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/bookmarkd-sw.js').catch(() => {
      // Ignore registration failure on unsupported/insecure local origins
    })
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
