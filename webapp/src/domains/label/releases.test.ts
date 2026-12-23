import { describe, expect, it } from 'vitest'
import type { Release } from '@core/release/data/ReleaseModel'
import {
  buildCatalog,
  buildRoster,
  catalogRange,
  formatReleaseDate,
  isReleased,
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
  listenUrl: null,
  playerUrl: null,
  shopUrl: null,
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

describe('buildCatalog', () => {
  const releases = [
    release({ catalogNumber: 'PYGS005', releaseDate: '2026-11-11' }),
    release({ catalogNumber: 'PYGS006', releaseDate: '2026-12-16' }),
    release({ catalogNumber: 'PYGVA003', kind: 'va', releaseDate: '2026-12-02' }),
    release({ catalogNumber: 'PYGS004', releaseDate: '2026-10-28' }),
    release({ catalogNumber: 'PYGS009' }),
  ]

  it('features the latest single that is out, never a VA', () => {
    expect(buildCatalog(releases, '2026-12-10').featured?.catalogNumber).toBe('PYGS005')
    expect(buildCatalog(releases, '2026-12-16').featured?.catalogNumber).toBe('PYGS006')
  })

  it('prefers the latest single that has its artwork', () => {
    const cover = { url: 'https://cdn.sanity.io/cover.jpg', alt: '' }
    const catalog = buildCatalog(
      [...releases, release({ catalogNumber: 'PYGS003', releaseDate: '2026-09-09', cover })],
      '2026-12-16',
    )
    expect(catalog.featured?.catalogNumber).toBe('PYGS003')
    expect(catalog.latest?.catalogNumber).toBe('PYGS006')
  })

  it('lists singles newest first, undated ones on top as upcoming', () => {
    expect(buildCatalog(releases, '2026-12-10').singles.map((r) => r.catalogNumber)).toEqual([
      'PYGS009',
      'PYGS006',
      'PYGS005',
      'PYGS004',
    ])
  })

  it('keeps compilations apart', () => {
    expect(buildCatalog(releases, '2026-12-10').compilations.map((r) => r.catalogNumber)).toEqual([
      'PYGVA003',
    ])
  })

  it('has no featured release when nothing is out', () => {
    expect(buildCatalog([release({ releaseDate: '2027-01-01' })], '2026-12-10').featured).toBeNull()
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
