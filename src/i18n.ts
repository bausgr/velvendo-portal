import type { Locale } from './shared/locales.js'

export interface Strings {
  skip: string
  home: string
  language: string
  sections: string
  groups: string
  items: string
  previous: string
  next: string
  more: string
  photoAlt: string
  notFound: string
  back: string
}

export const STRINGS: Record<Locale, Strings> = {
  el: {
    skip: 'Μετάβαση στο περιεχόμενο', home: 'Δήμος Βελβεντού, αρχική', language: 'Γλώσσα', sections: 'Ενότητες', groups: 'Υποενότητες', items: 'Σελίδες',
    previous: 'Προηγούμενη φωτογραφία', next: 'Επόμενη φωτογραφία', more: 'άλλες φωτογραφίες', photoAlt: '{title}, φωτογραφία {n} από {total}',
    notFound: 'Η σελίδα δεν βρέθηκε', back: 'Επιστροφή στην αρχική',
  },
  en: {
    skip: 'Skip to content', home: 'Municipality of Velvendo, home', language: 'Language', sections: 'Sections', groups: 'Subsections', items: 'Pages',
    previous: 'Previous photo', next: 'Next photo', more: 'more photos', photoAlt: '{title}, photo {n} of {total}',
    notFound: 'Page not found', back: 'Back to the start page',
  },
  fr: {
    skip: 'Aller au contenu', home: 'Municipalité de Velvendo, accueil', language: 'Langue', sections: 'Rubriques', groups: 'Sous-rubriques', items: 'Pages',
    previous: 'Photo précédente', next: 'Photo suivante', more: 'autres photos', photoAlt: '{title}, photo {n} sur {total}',
    notFound: 'Page introuvable', back: 'Retour à l’accueil',
  },
  de: {
    skip: 'Zum Inhalt springen', home: 'Gemeinde Velvendo, Startseite', language: 'Sprache', sections: 'Bereiche', groups: 'Unterbereiche', items: 'Seiten',
    previous: 'Vorheriges Foto', next: 'Nächstes Foto', more: 'weitere Fotos', photoAlt: '{title}, Foto {n} von {total}',
    notFound: 'Seite nicht gefunden', back: 'Zurück zur Startseite',
  },
}
