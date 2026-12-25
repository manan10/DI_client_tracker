import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const STANDALONE_HTML_META = {
  'book-tracker': {
    icon: '/bookmarkd-icon-192.png',
    manifest: '/bookmarkd-manifest.webmanifest',
    themeColor: '#7C2D36',
    title: "Bookmark'd by MD",
    description:
      "Bookmark'd by MD — Your quiet corner for books loved, pages turned, and thoughts worth keeping.",
  },
  'tv-ranker': {
    icon: '/plottwist-icon-192.png',
    manifest: '/plottwist-manifest.webmanifest',
    themeColor: '#DB2777',
    title: 'PlotTwist — Screen Vault',
    description:
      'PlotTwist — Rate movies and TV shows, rank your favorites, and keep a clean personal watchlist.',
  },
  'sous-chef': {
    icon: '/souschef-icon-192.png',
    manifest: '/souschef-manifest.webmanifest',
    themeColor: '#1C1917',
    title: 'Sous Chef — Shahi Rasoi',
    description:
      'Sous Chef — Curate family recipes, scale portions dynamically, match pantry items, and cook hands-free.',
  },
  'expense-tracker': {
    icon: '/kharcha-icon-192.png',
    manifest: '/kharcha-manifest.webmanifest',
    themeColor: '#15803D',
    title: 'Kharcha Paani — Household Ledger',
    description:
      'Kharcha Paani — Cash reserves, active accounts, and monthly household spending in one editorial ledger.',
  },
  'client-tracker': {
    icon: '/copilot-icon-192.png',
    manifest: '/copilot-manifest.webmanifest',
    themeColor: '#0284C7',
    title: 'Dalal Investments Co-Pilot',
    description:
      'Dalal Investments Co-Pilot — Internal Mutual Fund & Client CRM Portal.',
  },
}

const standaloneHtmlPlugin = (appTarget) => ({
  name: 'standalone-pwa-html',
  transformIndexHtml(html) {
    const meta = STANDALONE_HTML_META[appTarget]
    if (!meta) return html

    return html
      .replace(
        /<link rel="icon"[^>]*>/i,
        `<link rel="icon" type="image/png" href="${meta.icon}" />\n    <link rel="apple-touch-icon" href="${meta.icon}" />\n    <link rel="manifest" href="${meta.manifest}" />\n    <meta name="theme-color" content="${meta.themeColor}" />`
      )
      .replace(
        /<title>[\s\S]*?<\/title>/i,
        `<title>${meta.title}</title>`
      )
      .replace(
        /<meta\s+name="description"[\s\S]*?\/>/i,
        `<meta name="description" content="${meta.description}" />`
      )
  },
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const appTarget = process.env.VITE_APP_TARGET || env.VITE_APP_TARGET || ''

  return {
    plugins: [react(), standaloneHtmlPlugin(appTarget)],
    server: {
      watch: {
        usePolling: true,
        interval: 100, // checks every 100ms
      },
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
