import { describe, expect, it } from 'vitest'
import type { Release } from '@core/release/data/ReleaseModel'
import {
  buildCatalog,
  buildRoster,
  catalogRange,
  formatReleaseDate,
  isReleased,
  listenLink,
  releasedOnly,
  todayInParis,
} from './releases'

const release = (overrides: Partial<Release>): Release => ({
  _id: overrides.catalogNumber ?? 'x',
  catalogNumber: 'PYGS001',
  kind: 'single',
  title: 'Title',
  artists: [],
  releaseDate: null,
  cover: null,
  smartUrl: null,
  listenUrl: null,
  playerUrl: null,
  shopUrl: null,
  mastering: null,
  artwork: null,
  note: null,
  ...overrides,
})

describe('todayInParis', () => {
  it('uses Paris time, not the server timezone', () => {
    // 23:30 UTC on Dec 15 is already Dec 16 in Paris
    expect(todayInParis(new Date('2026-12-15T23:30:00Z'))).toBe('2026-12-16')
  })
})

describe('isReleased', () => {
  it('is out on its release day', () => {
    expect(isReleased(release({ releaseDate: '2026-12-16' }), '2026-12-16')).toBe(true)
    expect(isReleased(release({ releaseDate: '2026-12-16' }), '2026-12-15')).toBe(false)
  })
  it('is not out without a date', () => {
    expect(isReleased(release({}), '2026-12-16')).toBe(false)
  })
})

describe('releasedOnly', () => {
  it('drops upcoming, undated and still untitled releases', () => {
    const releases = [
      release({ catalogNumber: 'PYGS006', releaseDate: '2026-12-16' }),
      release({ catalogNumber: 'PYGS007', releaseDate: '2027-01-13' }),
      release({ catalogNumber: 'PYGS008', releaseDate: '2026-12-16', title: '' }),
      release({ catalogNumber: 'PYGS009' }),
    ]
    const numbers = (today: string) => releasedOnly(releases, today).map((r) => r.catalogNumber)
    expect(numbers('2026-12-15')).toEqual([])
    expect(numbers('2026-12-16')).toEqual(['PYGS006'])
    expect(numbers('2027-01-13')).toEqual(['PYGS006', 'PYGS007'])
  })
})

describe('listenLink', () => {
  it('prefers the page with every platform, then SoundCloud', () => {
    const smartUrl = 'https://bfan.link/shapes-pygs006'
    const listenUrl = 'https://soundcloud.com/pygments-records/shapes'
    expect(listenLink(release({ smartUrl, listenUrl }))).toBe(smartUrl)
    expect(listenLink(release({ listenUrl }))).toBe(listenUrl)
    expect(listenLink(release({}))).toBeNull()
  })
})

describe('buildCatalog', () => {
  const releases = [
    release({ catalogNumber: 'PYGS005', releaseDate: '2026-11-11' }),
    release({ catalogNumber: 'PYGS006', releaseDate: '2026-12-16' }),
    release({ catalogNumber: 'PYGVA003', kind: 'va', releaseDate: '2026-12-20' }),
    release({ catalogNumber: 'PYGS004', releaseDate: '2026-10-28' }),
  ]

  it('features the latest single, never a VA', () => {
    expect(buildCatalog(releases).featured?.catalogNumber).toBe('PYGS006')
  })

  it('prefers the latest single that has its artwork', () => {
    const cover = { url: 'https://cdn.sanity.io/cover.jpg', alt: '' }
    const catalog = buildCatalog([
      ...releases,
      release({ catalogNumber: 'PYGS003', releaseDate: '2026-09-09', cover }),
    ])
    expect(catalog.featured?.catalogNumber).toBe('PYGS003')
    expect(catalog.latest?.catalogNumber).toBe('PYGS006')
  })

  it('lists singles newest first and keeps compilations apart', () => {
    const { singles, compilations } = buildCatalog(releases)
    expect(singles.map((r) => r.catalogNumber)).toEqual(['PYGS006', 'PYGS005', 'PYGS004'])
    expect(compilations.map((r) => r.catalogNumber)).toEqual(['PYGVA003'])
  })

  it('keeps EPs apart from singles, but lets them be featured', () => {
    const ep = release({ catalogNumber: 'PYGEP001', kind: 'ep', releaseDate: '2027-02-01' })
    const catalog = buildCatalog([...releases, ep])
    expect(catalog.eps.map((r) => r.catalogNumber)).toEqual(['PYGEP001'])
    expect(catalog.singles).toHaveLength(3)
    expect(catalog.solo).toHaveLength(4)
    expect(catalog.featured?.catalogNumber).toBe('PYGEP001')
  })

  it('has no featured release when nothing is out', () => {
    expect(buildCatalog([]).featured).toBeNull()
  })
})

describe('buildRoster', () => {
  it('lists each artist once, with all their releases', () => {
    const singles = [
      release({ catalogNumber: 'PYGS003', artists: ['HDER'] }),
      release({ catalogNumber: 'PYGS002', artists: ['Von GDK', 'Sara_Labb'] }),
      release({ catalogNumber: 'PYGS001', artists: ['HDER'] }),
    ]
    expect(
      buildRoster(singles).map(({ name, releases }) => [
        name,
        releases.map((r) => r.catalogNumber),
      ]),
    ).toEqual([
      ['HDER', ['PYGS003', 'PYGS001']],
      ['Von GDK', ['PYGS002']],
      ['Sara_Labb', ['PYGS002']],
    ])
  })
})

describe('catalogRange', () => {
  it('goes from the first to the last reference', () => {
    const singles = ['PYGS003', 'PYGS001', 'PYGS002'].map((catalogNumber) =>
      release({ catalogNumber }),
    )
    expect(catalogRange(singles)).toBe('PYGS001 → PYGS003')
    expect(catalogRange([])).toBeNull()
  })
})

describe('formatReleaseDate', () => {
  it('formats as DD.MM.YYYY', () => {
    expect(formatReleaseDate('2026-11-11')).toBe('11.11.2026')
    expect(formatReleaseDate(null)).toBe('')
  })
})
