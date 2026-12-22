import { html, type Safe } from './html.js'
import type { Locale } from '../shared/locales.js'

export const COPYRIGHT = '© 2026 by Chris Vasdaris'

const FONT = 'https://fonts.googleapis.com/css2?family=Alegreya:wght@400;500;700&display=swap'

export function layout(doc: { locale: Locale; title: string; meta?: { title: string; description: string }; head?: Safe; body: Safe; bodyClass?: string; footer?: boolean }): string {
  return '<!doctype html>\n' + html`<html lang="${doc.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>${doc.title}</title>
${doc.meta && html`<meta name="description" content="${doc.meta.description}">
<meta property="og:title" content="${doc.meta.title}">
<meta property="og:description" content="${doc.meta.description}">`}
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONT}">
<link rel="stylesheet" href="/css/app.css">
${doc.head}
</head>
<body class="${doc.bodyClass}">
${doc.body}
${doc.footer !== false && html`<footer class="px-4 py-4 text-center text-sm text-white">${COPYRIGHT}</footer>`}
</body>
</html>`.value
}
