export const LOCALES = ['el', 'en', 'fr', 'de'] as const
export type Locale = (typeof LOCALES)[number]
