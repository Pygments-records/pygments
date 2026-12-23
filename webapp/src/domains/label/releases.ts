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

const byDateDesc = (a: Release, b: Release) =>
  (b.releaseDate ?? '9999').localeCompare(a.releaseDate ?? '9999') ||
  b.catalogNumber.localeCompare(a.catalogNumber)

export type LabelCatalog = {
  // Latest single that is out
  latest: Release | null
  // Single shown on top by default: the latest one out that has its artwork, so the page never
  // opens on a placeholder. Falls back to the latest one out.
  featured: Release | null
  // Every single, newest first (upcoming ones included, they are shown as "soon")
  singles: Release[]
  // Every Various Artists compilation, newest first
  compilations: Release[]
}

export const buildCatalog = (releases: Release[], today: string): LabelCatalog => {
  const sorted = [...releases].sort(byDateDesc)
  const singles = sorted.filter((release) => release.kind === 'single')
  const out = singles.filter((release) => isReleased(release, today))
  const latest = out[0] ?? null
  return {
    latest,
    featured: out.find((release) => release.cover !== null) ?? latest,
    singles,
    compilations: sorted.filter((release) => release.kind === 'va'),
  }
}

export type RosterEntry = {
  name: string
  // Newest first
  releases: Release[]
}

// One line per artist who signed a single, in the order of the catalog
export const buildRoster = (singles: Release[]): RosterEntry[] => {
  const byName = new Map<string, Release[]>()
  singles.forEach((release) => {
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
