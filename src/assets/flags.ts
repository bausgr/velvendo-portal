import type { Locale } from '../shared/locales.js'

/** Inline SVG (Windows does not draw flag emoji): code, name, viewBox, fixed markup safe for v-html. */
export const FLAGS: [Locale, string, string, string][] = [
  ['el', 'Ελληνικά', '0 0 27 18', '<path fill="#0d5eaf" d="M0 0h27v18H0z"/><path fill="#fff" d="M0 2h27v2H0zM0 6h27v2H0zM0 10h27v2H0zM0 14h27v2H0z"/><path fill="#0d5eaf" d="M0 0h10v10H0z"/><path fill="#fff" d="M4 0h2v10H4zM0 4h10v2H0z"/>'],
  ['en', 'English', '0 0 60 30', '<path fill="#012169" d="M0 0h60v30H0z"/><path stroke="#fff" stroke-width="6" d="M0 0 60 30M60 0 0 30"/><path stroke="#c8102e" stroke-width="2" d="M0 0 60 30M60 0 0 30"/><path stroke="#fff" stroke-width="10" d="M30 0v30M0 15h60"/><path stroke="#c8102e" stroke-width="6" d="M30 0v30M0 15h60"/>'],
  ['fr', 'Français', '0 0 3 2', '<path fill="#fff" d="M0 0h3v2H0z"/><path fill="#0055a4" d="M0 0h1v2H0z"/><path fill="#ef4135" d="M2 0h1v2H2z"/>'],
  ['de', 'Deutsch', '0 0 3 3', '<path d="M0 0h3v1H0z"/><path fill="#d00" d="M0 1h3v1H0z"/><path fill="#ffce00" d="M0 2h3v1H0z"/>'],
]
