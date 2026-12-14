// Everything the client may want to change lives here.
// Items still in [BRACKETS] are placeholders from the design: replace them.

export const site = {
  studio: 'MoonKnight Photography',
  title: 'MoonKnight Photography — Event Gallery',
  description: 'Portraits, weddings and events, photographed by MoonKnight.',
  est: 'EST. [YEAR] — [CITY]',
  spec: 'AF-S · 85MM · F/1.4',

  // Pick photos by ID. The ID is the file name in public/images/thumbs without ".webp"
  // (e.g. 'weddings-img-0412'), or the `id` column in src/data/gallery.csv.
  // A file you put in public/images yourself also works, e.g. '/images/logo.png'.
  // Leave '' to auto-pick from the gallery.
  images: {
    logo: '',        // empty = crescent-moon mark
    hero: '',        // empty = first landscape photo
    aboutMain: '',   // empty = auto
    aboutSecond: '', // empty = auto
  },

  // Photos shown in the curved strip, in this order (IDs). Empty = auto-pick.
  featured: [] as string[],

  // Photos that are processed but kept off the website (IDs).
  hidden: [] as string[],

  about:
    'MoonKnight is a photography studio for the moments people want to hold on to. [Add one or two lines: how long you’ve been shooting, where you’re based, what you love photographing.]',

  packagesIntro: 'Every package includes professional editing and a private online gallery.',
  packages: [
    {
      name: 'Essential', tag: 'I', blurb: 'Portraits, family and small sessions.', price: 'LKR [PRICE]',
      features: ['[X] hours of coverage', '[X] edited photos', 'Private online gallery'],
    },
    {
      name: 'Signature', tag: 'II', blurb: 'Weddings and full-day events.', price: 'LKR [PRICE]', featured: true,
      features: ['[X] hours of coverage', '[X] edited photos', 'Second photographer', 'Printed album'],
    },
    {
      name: 'Prestige', tag: 'III', blurb: 'Multi-day celebrations, albums and film.', price: 'LKR [PRICE]',
      features: ['Full-day coverage', '[X] edited photos', 'Premium album and prints', 'Highlight film'],
    },
  ],

  // href is optional. Leave it out until the real value is known.
  contact: [
    { label: 'PHONE', value: '[Phone number]', href: '' },      // e.g. 'tel:+94771234567'
    { label: 'EMAIL', value: '[Email address]', href: '' },      // e.g. 'mailto:hello@moonknight.site'
    { label: 'STUDIO', value: '[Studio address]', href: '' },
    { label: 'INSTAGRAM', value: '@[handle]', href: '' },        // e.g. 'https://instagram.com/handle'
    { label: 'FACEBOOK', value: '[Page name]', href: '' },
  ],
};
