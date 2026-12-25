import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { APP_TARGET, isStandaloneTarget } from './shared/config/appTarget'

const SERVICE_WORKERS = {
  'book-tracker': '/bookmarkd-sw.js',
  'tv-ranker': '/plottwist-sw.js',
  'sous-chef': '/souschef-sw.js',
  'expense-tracker': '/kharcha-sw.js',
  'client-tracker': '/copilot-sw.js',
}

const swPath = SERVICE_WORKERS[APP_TARGET]

if (isStandaloneTarget && swPath && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(swPath).catch(() => {
      // Ignore registration failure on unsupported/insecure local origins
    })
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
