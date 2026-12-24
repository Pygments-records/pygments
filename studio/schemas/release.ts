import {defineField} from 'sanity'
import {validateUrl} from '../validation/validation'
import {documents} from './document'

// A label release (single, EP or Various Artists compilation).
// Releases are created/updated by the Make scenario « WEBSITE RELEASE » from the Notion
// « Sorties » database (document id: release-<reference>, e.g. release-pygs006), so editing them here is fine but
// the next sync from Notion overwrites title, artists, date, links and credits.
export default defineField({
  name: documents.release.name,
  type: 'document',
  title: documents.release.title,
  fields: [
    defineField({
      name: 'catalogNumber',
      type: 'string',
      title: 'Catalog number',
      description: 'e.g. PYGS005, PLABVA002',
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'kind',
      type: 'string',
      title: 'Kind',
      options: {
        list: [
          {title: 'Single', value: 'single'},
          {title: 'EP', value: 'ep'},
          {title: 'Various Artists', value: 'va'},
        ],
        layout: 'radio',
      },
      initialValue: 'single',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'title',
      type: 'string',
      title: 'Title',
    }),
    defineField({
      name: 'artists',
      type: 'array',
      title: 'Artists',
      of: [{type: 'string'}],
      options: {layout: 'tags'},
    }),
    defineField({
      name: 'releaseDate',
      type: 'date',
      title: 'Release date',
    }),
    defineField({
      name: 'cover',
      type: 'image',
      title: 'Cover',
      options: {hotspot: true},
    }),
    defineField({
      name: 'smartUrl',
      type: 'string',
      title: 'Listen everywhere link (bfan)',
      description: 'Where the cover and the « Listen » button lead, e.g. https://bfan.link/shapes-pygs006',
      validation: (Rule) =>
        Rule.custom((url) => (url === undefined || validateUrl(url) ? true : 'This is not a valid link.')),
    }),
    defineField({
      name: 'listenUrl',
      type: 'string',
      title: 'SoundCloud link',
      description: 'Public link, shown as a player on the page.',
      validation: (Rule) =>
        Rule.custom((url) => (url === undefined || validateUrl(url) ? true : 'This is not a valid link.')),
    }),
    defineField({
      name: 'shopUrl',
      type: 'string',
      title: 'Shop / Bandcamp link',
      validation: (Rule) =>
        Rule.custom((url) => (url === undefined || validateUrl(url) ? true : 'This is not a valid link.')),
    }),
    defineField({name: 'mastering', type: 'string', title: 'Mastering'}),
    defineField({name: 'artwork', type: 'string', title: 'Artwork'}),
    defineField({
      name: 'note',
      type: 'string',
      title: 'Short note',
      description: 'e.g. « Release party le 05.12 à La Rotonde Stalingrad »',
    }),
  ],
  orderings: [
    {title: 'Release date, newest', name: 'releaseDateDesc', by: [{field: 'releaseDate', direction: 'desc'}]},
  ],
  preview: {
    select: {ref: 'catalogNumber', title: 'title', artists: 'artists', media: 'cover'},
    prepare: ({ref, title, artists, media}) => ({
      title: `${ref ?? '?'} · ${title ?? 'Untitled'}`,
      subtitle: Array.isArray(artists) ? artists.join(', ') : undefined,
      media,
    }),
  },
})
