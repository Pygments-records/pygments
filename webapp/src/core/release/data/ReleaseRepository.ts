import { request } from '@core/api/apiClient'
import type { LabelPageContent, LabelTeamMember, Release } from '@core/release/data/ReleaseModel'

// Releases are written by hand in the Studio or by the Make scenario « WEBSITE RELEASE »
// (Notion « Single Series » → Sanity): any field may be missing, always return the full shape.
const releaseProjection = `{
  _id,
  catalogNumber,
  "kind": coalesce(kind, "single"),
  "title": coalesce(title, null),
  "artists": coalesce(artists, []),
  "releaseDate": coalesce(releaseDate, null),
  "cover": select(defined(cover.asset->url) => {
    "url": cover.asset->url,
    "alt": coalesce(cover.alt, ""),
    "lqip": cover.asset->metadata.lqip
  }, null),
  "listenUrl": coalesce(listenUrl, null),
  "playerUrl": null,
  "shopUrl": coalesce(shopUrl, null),
  "note": coalesce(note, null)
}`

export const getReleases = async (): Promise<Release[]> => {
  return request(
    `*[_type == "release" && defined(catalogNumber) && !(_id in path("drafts.**"))] | order(releaseDate desc) ${releaseProjection}`,
  )
}

const teamProjection = `{
  _id,
  "name": coalesce(name, ""),
  "role": coalesce(role, ""),
  "pictureUrl": coalesce(picture.asset->url, null)
}`

export const getLabelPageContent = async (): Promise<LabelPageContent> => {
  const { page, staff } = await request<{
    page: (Omit<Partial<LabelPageContent>, 'team'> & { team: LabelTeamMember[] | null }) | null
    staff: LabelTeamMember[]
  }>(`{
    "page": *[_type == "label_page" && _id == "label_page"][0]{
      manifesto, demoText, demoFormUrl,
      "team": team[defined(@->_id)]->${teamProjection}
    },
    "staff": *[_type == "staff" && !(_id in path("drafts.**"))] ${teamProjection}
  }`)
  const team = page?.team ?? []
  return {
    manifesto: page?.manifesto ?? null,
    demoText: page?.demoText ?? null,
    demoFormUrl: page?.demoFormUrl ?? null,
    // Until the label team is picked in the Studio, show the whole crew like the home page
    team: team.length > 0 ? team : staff,
  }
}
