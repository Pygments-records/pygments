import type { Release } from '@core/release/data/ReleaseModel'

// Dates are compared as "YYYY-MM-DD" strings in Paris time: a release is out from midnight
// in Paris on its release day, whatever the timezone of the server rendering the page.
export const todayInParis = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)

export const isReleased = (release: Release, today: string): boolean =>
  release.releaseDate !== null && release.releaseDate <= today

// Only what is out may reach the browser: the label reveals the artist, the title and the cover on
// release day. A release also waits for its title, which Make fills in that morning.
export const releasedOnly = (releases: Release[], today: string): Release[] =>
  releases.filter((release) => isReleased(release, today) && Boolean(release.title))

// Where a cover leads: every platform, or at least SoundCloud
export const listenLink = (release: Release): string | null => release.smartUrl ?? release.listenUrl

const byDateDesc = (a: Release, b: Release) =>
  (b.releaseDate ?? '').localeCompare(a.releaseDate ?? '') ||
  b.catalogNumber.localeCompare(a.catalogNumber)

export type LabelCatalog = {
  // Latest single or EP
  latest: Release | null
  // Single or EP shown on top by default: the latest one that has its artwork, so the page never
  // opens on a placeholder. Falls back to the latest one.
  featured: Release | null
  // Every single, newest first
  singles: Release[]
  // Every EP, newest first
  eps: Release[]
  // Singles and EPs together, newest first
  solo: Release[]
  // Every Various Artists compilation, newest first
  compilations: Release[]
}

// Expects releases that are already out (see releasedOnly)
export const buildCatalog = (releases: Release[]): LabelCatalog => {
  const sorted = [...releases].sort(byDateDesc)
  const solo = sorted.filter((release) => release.kind !== 'va')
  const latest = solo[0] ?? null
  return {
    latest,
    featured: solo.find((release) => release.cover !== null) ?? latest,
    singles: solo.filter((release) => release.kind === 'single'),
    eps: solo.filter((release) => release.kind === 'ep'),
    solo,
    compilations: sorted.filter((release) => release.kind === 'va'),
  }
}

export type RosterEntry = {
  name: string
  // Newest first
  releases: Release[]
}

// One line per artist who signed a single or an EP, in the order of the catalog
export const buildRoster = (releases: Release[]): RosterEntry[] => {
  const byName = new Map<string, Release[]>()
  releases.forEach((release) => {
    release.artists.forEach((name) => {
      byName.set(name, [...(byName.get(name) ?? []), release])
    })
  })
  return Array.from(byName, ([name, artistReleases]) => ({ name, releases: artistReleases }))
}

// "PYGS001 → PYGS008"
export const catalogRange = (singles: Release[]): string | null => {
  const numbers = singles.map((release) => release.catalogNumber).sort()
  const first = numbers[0]
  const last = numbers[numbers.length - 1]
  if (first === undefined || last === undefined) return null
  return first === last ? first : `${first} → ${last}`
}

// "2026-11-11" → "11.11.2026"
export const formatReleaseDate = (date: string | null): string => {
  if (date === null) return ''
  const [year, month, day] = date.split('-')
  return `${day}.${month}.${year}`
}

export const releaseYear = (date: string | null): string => (date === null ? '' : date.slice(0, 4))

export const artistLine = (release: Release): string => release.artists.join(' x ')
