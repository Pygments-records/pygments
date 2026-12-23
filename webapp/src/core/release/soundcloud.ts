export type SoundcloudEmbed = {
  // null when there is nothing to link to: not SoundCloud, track gone, or private promo link
  listenUrl: string | null
  playerUrl: string | null
}

const NOT_PLAYABLE: SoundcloudEmbed = { listenUrl: null, playerUrl: null }

// Only SoundCloud links are kept; tracking parameters (si, utm_*) are dropped.
// Returns null for anything else (e.g. a Google Drive folder pasted in Notion).
export const soundcloudTrackUrl = (listenUrl: string | null): string | null => {
  if (listenUrl === null) return null
  let url: URL
  try {
    url = new URL(listenUrl)
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  if (!['soundcloud.com', 'www.soundcloud.com', 'on.soundcloud.com'].includes(url.hostname)) {
    return null
  }
  const host = url.hostname === 'on.soundcloud.com' ? url.hostname : 'soundcloud.com'
  return `https://${host}${url.pathname.replace(/\/$/, '')}`
}

// Private links are the label's promos, often with downloads enabled: visitors can stream them in
// our player, without download or share buttons, but are never sent to the private page itself.
const isPrivate = (trackUrl: string) => /\/s-[^/]+$/.test(trackUrl)

// The player refuses private links (/s-xxxx) as they are: SoundCloud's oEmbed endpoint turns any
// link into the right player URL, and tells us when a track is gone.
export const resolveSoundcloud = async (listenUrl: string | null): Promise<SoundcloudEmbed> => {
  const trackUrl = soundcloudTrackUrl(listenUrl)
  if (trackUrl === null) return NOT_PLAYABLE
  const publicUrl = isPrivate(trackUrl) ? null : trackUrl
  try {
    const query = new URLSearchParams({ format: 'json', url: trackUrl })
    const response = await fetch(`https://soundcloud.com/oembed?${query.toString()}`)
    if (response.status === 404) return NOT_PLAYABLE
    // SoundCloud is having trouble: keep the link, the page just has no player this time
    if (!response.ok) return { listenUrl: publicUrl, playerUrl: null }
    const { html } = (await response.json()) as { html?: string }
    const src = /src="(https:\/\/w\.soundcloud\.com\/player\/[^"]+)"/.exec(html ?? '')?.[1]
    if (src === undefined) return { listenUrl: publicUrl, playerUrl: null }
    const player = new URL(src.replace(/&amp;/g, '&'))
    player.searchParams.set('visual', 'false')
    player.searchParams.set('color', '#ffbe0b')
    player.searchParams.set('show_comments', 'false')
    player.searchParams.set('hide_related', 'true')
    if (publicUrl === null) {
      player.searchParams.set('download', 'false')
      player.searchParams.set('sharing', 'false')
    }
    return { listenUrl: publicUrl, playerUrl: player.toString() }
  } catch {
    return { listenUrl: publicUrl, playerUrl: null }
  }
}
