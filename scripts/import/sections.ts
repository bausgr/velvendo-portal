import type { Locale } from '../../src/shared/locales.js'

/** Section names, hand-checked: some old ones mix Greek and Latin letters. Key order is menu order. */
export const SECTION_TITLES: Record<string, Record<Locale, string>> = {
  proistorikoi_xronoi: { el: 'Προϊστορικοί χρόνοι', en: 'Prehistorical period', fr: 'Temps préhistoriques', de: 'Prähistorische Epoche' },
  politismos: { el: 'Πολιτισμός', en: 'Culture', fr: 'Culture', de: 'Kultur' },
  ekklisies: { el: 'Εκκλησίες', en: 'Churches', fr: 'Églises', de: 'Kirchen' },
  ktiria: { el: 'Κτίρια', en: 'Buildings', fr: 'Bâtiments', de: 'Gebäude' },
  laografiko_mouseio: { el: 'Λαογραφικό μουσείο', en: 'Folk Museum', fr: "Musée d'art folklorique", de: 'Museum für Laographie' },
  proionta: { el: 'Προϊόντα – οικονομία', en: 'Local products and economy', fr: 'Produits locaux – Économie', de: 'Lokale Produkte, Wirtschaft' },
  fisi: { el: 'Φύση', en: 'Nature', fr: 'Nature', de: 'Natur' },
  monopatia: { el: 'Μονοπάτια', en: 'Footpaths', fr: 'Sentiers internationaux', de: 'Internationale Pfade' },
}
