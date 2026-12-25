import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const bookmarkdHtmlPlugin = (isBookmarkd) => ({
  name: 'bookmarkd-pwa-html',
  transformIndexHtml(html) {
    if (!isBookmarkd) return html

    return html
      .replace(
        /<link rel="icon"[^>]*>/i,
        '<link rel="icon" type="image/png" href="/bookmarkd-icon-192.png" />\n    <link rel="apple-touch-icon" href="/bookmarkd-icon-192.png" />\n    <link rel="manifest" href="/bookmarkd-manifest.webmanifest" />\n    <meta name="theme-color" content="#7C2D36" />'
      )
      .replace(
        /<title>[\s\S]*?<\/title>/i,
        "<title>Bookmark'd by MD</title>"
      )
      .replace(
        /<meta\s+name="description"[\s\S]*?\/>/i,
        '<meta name="description" content="Bookmark\'d by MD — Your quiet corner for books loved, pages turned, and thoughts worth keeping." />'
      )
  },
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const appTarget = process.env.VITE_APP_TARGET || env.VITE_APP_TARGET || ''
  const isBookmarkd = appTarget === 'book-tracker'

  return {
    plugins: [react(), bookmarkdHtmlPlugin(isBookmarkd)],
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
