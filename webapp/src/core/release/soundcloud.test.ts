import { afterEach, describe, expect, it, vi } from 'vitest'
import { resolveSoundcloud, soundcloudTrackUrl } from './soundcloud'

const PUBLIC_LINK = 'https://soundcloud.com/pygments-records/track'
const PRIVATE_LINK = 'https://soundcloud.com/pygments-records/track/s-abc'

const stubFetch = (status: number, body: unknown = {}) => {
  const fetchMock = vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status })))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('soundcloudTrackUrl', () => {
  it('drops tracking parameters', () => {
    expect(soundcloudTrackUrl(`${PRIVATE_LINK}?si=343&utm_source=clipboard`)).toBe(PRIVATE_LINK)
  })

  it('refuses links that are not SoundCloud', () => {
    expect(soundcloudTrackUrl('https://drive.google.com/drive/folders/1tA?usp=sharing')).toBeNull()
    expect(soundcloudTrackUrl('not a url')).toBeNull()
    expect(soundcloudTrackUrl(null)).toBeNull()
  })
})

describe('resolveSoundcloud', () => {
  it('plays private promo links without link, download or share', async () => {
    stubFetch(200, {
      html: '<iframe src="https://w.soundcloud.com/player/?visual=true&url=https%3A%2F%2Fapi.soundcloud.com%2Ftracks%2F1&secret_token=s-abc"></iframe>',
    })
    const { listenUrl, playerUrl } = await resolveSoundcloud(PRIVATE_LINK)
    expect(listenUrl).toBeNull()
    const params = new URL(playerUrl as string).searchParams
    expect(params.get('secret_token')).toBe('s-abc')
    expect(params.get('url')).toBe('https://api.soundcloud.com/tracks/1')
    expect(params.get('download')).toBe('false')
    expect(params.get('sharing')).toBe('false')
  })

  it('removes the link when the track is gone', async () => {
    stubFetch(404)
    expect(await resolveSoundcloud(PRIVATE_LINK)).toEqual({ listenUrl: null, playerUrl: null })
  })

  it('keeps the link without a player when SoundCloud fails', async () => {
    stubFetch(500)
    expect(await resolveSoundcloud(PUBLIC_LINK)).toEqual({
      listenUrl: PUBLIC_LINK,
      playerUrl: null,
    })
  })

  it('never calls SoundCloud for other links', async () => {
    const fetchMock = stubFetch(200)
    await resolveSoundcloud('https://example.com/track')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
