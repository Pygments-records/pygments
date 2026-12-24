import { request } from '@core/api/apiClient'
import type { LabelPageContent, Release } from '@core/release/data/ReleaseModel'

// Releases are written by hand in the Studio or by the Make scenario « WEBSITE RELEASE »
// (Notion « Sorties » → Sanity): any field may be missing or an empty string, always return the full shape.
const releaseProjection = `{
  _id,
  catalogNumber,
  "kind": coalesce(kind, "single"),
  "title": select(length(title) > 0 => title, null),
  "artists": coalesce(artists, []),
  "releaseDate": coalesce(releaseDate, null),
  "cover": select(defined(cover.asset->url) => {
    "url": cover.asset->url,
    "alt": coalesce(cover.alt, ""),
    "lqip": cover.asset->metadata.lqip
  }, null),
  "smartUrl": select(string::startsWith(smartUrl, "http") => smartUrl, null),
  "listenUrl": coalesce(listenUrl, null),
  "playerUrl": null,
  "shopUrl": coalesce(shopUrl, null),
  "mastering": select(length(mastering) > 0 => mastering, null),
  "artwork": select(length(artwork) > 0 => artwork, null),
  "note": coalesce(note, null)
}`

export const getReleases = async (): Promise<Release[]> => {
  return request(
    `*[_type == "release" && defined(catalogNumber) && !(_id in path("drafts.**"))] | order(releaseDate desc) ${releaseProjection}`,
  )
}

export const getLabelPageContent = async (): Promise<LabelPageContent> => {
  const page = await request<Partial<LabelPageContent> | null>(
    `*[_type == "label_page" && _id == "label_page"][0]{ manifesto, demoText, demoFormUrl }`,
  )
  return {
    manifesto: page?.manifesto ?? null,
    demoText: page?.demoText ?? null,
    demoFormUrl: page?.demoFormUrl ?? null,
  }
}
