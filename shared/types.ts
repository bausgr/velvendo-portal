export interface NavItem {
  title: string
  /** Slugs joined by "/", without the language prefix */
  path: string
  current: boolean
}

export interface PageImageView {
  url: string
  width: number
  height: number
}

export interface PageView {
  title: string
  body: string
  images: PageImageView[]
  sectionSlug: string
  sections: NavItem[]
  groups: NavItem[]
  items: NavItem[]
}
