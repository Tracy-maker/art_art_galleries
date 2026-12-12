export default {
  name: 'gallery',
  title: 'Gallery',
  type: 'document',
  fields: [
    {name: 'title', type: 'string', title: 'Title'},
    {name: 'overview', type: 'string', title: 'Small overview'},
    {name: 'slug', type: 'slug', title: 'Slug', options: {source: 'title'}},
    {name: 'image', type: 'image', title: 'Image'},
    {name: 'priceAud', type: 'number', title: 'Price in AUD', validation: (rule: {min: (n: number) => unknown}) => rule.min(0)},
    {name: 'availability', type: 'string', title: 'Availability', options: {list: ['available', 'reserved', 'sold']}},
    {name: 'featured', type: 'boolean', title: 'Feature on the homepage'},
    {name: 'salonVisibility', type: 'string', title: 'Catalogue visibility', options: {list: ['published', 'unlisted', 'removed']}},
    {
      name: 'content',
      type: 'array',
      title: 'Content',
      of: [
        {type: 'block'},
        {type: 'image', fields: [{type: 'text', name: 'alt', title: 'Alternative Text'}]},
      ],
    },
  ],
}
