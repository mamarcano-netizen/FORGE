export default function manifest() {
  return {
    name: 'FORGE — Learn to Code with AI',
    short_name: 'FORGE',
    description: 'AI-powered coding education for schools',
    start_url: '/',
    display: 'standalone',
    background_color: '#07090d',
    theme_color: '#34d399',
    orientation: 'portrait',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
