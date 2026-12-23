export type ReleaseKind = 'single' | 'va'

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
  listenUrl: string | null
  // SoundCloud player matching listenUrl, resolved when the page is rendered on the server
  playerUrl: string | null
  shopUrl: string | null
  note: string | null
}

export type LabelTeamMember = {
  _id: string
  name: string
  role: string
  pictureUrl: string | null
}

export type LabelPageContent = {
  manifesto: string | null
  demoText: string | null
  demoFormUrl: string | null
  team: LabelTeamMember[]
}
