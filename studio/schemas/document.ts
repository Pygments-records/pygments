export type BaseDocument = {
  name: string
  title: string
}
export const commonDocumentKeys = ['event', 'release', 'artist', 'music_genre', 'staff'] as const
export const singletonDocumentKeys = ['home', 'label_page'] as const
export const documentKeys = [...commonDocumentKeys, ...singletonDocumentKeys] as const

export type CommonDocumentKeys = (typeof commonDocumentKeys)[number]
export type SingletonDocumentKeys = (typeof singletonDocumentKeys)[number]
export type DocumentKeys = (typeof documentKeys)[number]

export const documents: Record<DocumentKeys, BaseDocument> = {
  event: {
    name: 'event',
    title: 'Event',
  },
  artist: {
    name: 'artist',
    title: 'Artist',
  },
  music_genre: {
    name: 'music_genre',
    title: 'Music Genre',
  },
  staff: {
    name: 'staff',
    title: 'Staff',
  },
  home: {
    name: 'home',
    title: 'Home Page',
  },
  release: {
    name: 'release',
    title: 'Release (Label)',
  },
  label_page: {
    name: 'label_page',
    title: 'Label Page',
  },
}
