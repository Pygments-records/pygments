export type ReleaseKind = 'single' | 'ep' | 'va'

export type ReleaseCover = {
  url: string
  alt: string
  lqip?: string
}

export type Release = {
  _id: string
  catalogNumber: string
  kind: ReleaseKind
  title: string | null
  artists: string[]
  // "YYYY-MM-DD"
  releaseDate: string | null
  cover: ReleaseCover | null
  // Page with every streaming platform (bfan.link), where covers and « Listen » buttons lead
  smartUrl: string | null
  // SoundCloud track
  listenUrl: string | null
  // SoundCloud player matching listenUrl, resolved when the page is rendered on the server
  playerUrl: string | null
  shopUrl: string | null
  mastering: string | null
  artwork: string | null
  note: string | null
}

export type LabelPageContent = {
  manifesto: string | null
  demoText: string | null
  demoFormUrl: string | null
}
