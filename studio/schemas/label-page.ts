import {defineField} from 'sanity'
import {validateUrl} from '../validation/validation'
import {documents} from './document'

// Singleton: the texts of the /label page that the label team edits themselves.
export default defineField({
  name: documents.label_page.name,
  type: 'document',
  title: documents.label_page.title,
  fields: [
    defineField({
      name: 'manifesto',
      type: 'text',
      title: 'Manifesto',
      rows: 4,
    }),
    defineField({
      name: 'demoText',
      type: 'text',
      title: 'Demo block text',
      rows: 3,
    }),
    defineField({
      name: 'demoFormUrl',
      type: 'string',
      title: 'Demo form link (Notion)',
      validation: (Rule) =>
        Rule.custom((url) => (url === undefined || validateUrl(url) ? true : 'This is not a valid link.')),
    }),
    defineField({
      name: 'team',
      type: 'array',
      title: 'Label team',
      description: 'Shown on the Label page, in this order. If empty, the whole staff is shown.',
      of: [{type: 'reference', to: [{type: documents.staff.name}]}],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Label Page'}),
  },
})
