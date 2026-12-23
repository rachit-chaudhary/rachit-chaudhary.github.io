export const review = __REVIEW__;
export const email = 'mailracit@gmail.com',
  linked = 'https://www.linkedin.com/in/rachit-chaudhary89/',
  pdf = 'Rachit-Chaudhary-Resume.pdf';
export const asset = (name) => (review ? window.reviewAssets[name] : '/assets/' + name);
export const url = (path) => (review ? '#' + path : path);
export const pathOf = (slug) => '/projects/' + slug + '/';
export const cases = [
  {
    slug: 'makear',
    thumbnail: { video: 'makear-tour.mp4', poster: 'makear-frame.png' },
    name: 'MakeAR',
    category: 'Creative tech',
    tag: 'WebGL',
    type: 'Agency website · WebGL',
    role: 'UX design & development',
    status: 'Launched redesign',
    title: 'How do you show what an AR studio can do?',
    intro:
      'Visitors skimmed the homepage and left. I worked with developers to turn the opening scene into a 3D interaction driven by scrolling.',
  },
  {
    slug: 'conference-connect',
    name: 'Conference Connect',
    category: 'Product',
    tag: 'Product design',
    type: 'PCIM India · Responsive web',
    role: 'UX design & development',
    status: 'Event pilot · Dec 2026',
    title: 'Who should I meet at this conference?',
    intro:
      'I designed and built a way to find people by shared interests. A single introduction lets the recipient decide whether to open a conversation.',
  },
  {
    slug: 'colorbar',
    thumbnail: { video: 'colorbar-try-on.mp4', poster: 'colorbar.png' },
    name: 'Colorbar',
    category: 'Creative tech',
    tag: 'AR try-on',
    type: 'Makeup try-on · Mobile web',
    role: 'UI & interaction design',
    status: 'AR campaign',
    title: 'Which products created this look?',
    intro:
      'I turned the camera into a mirror and a product guide. Shoppers can see which lipstick and blush to buy without leaving the look.',
  },
  {
    slug: 'zomato',
    name: 'Zomato for Enterprise',
    category: 'Product',
    tag: 'Personal concept',
    type: 'Independent study · Mobile & desktop',
    role: 'Product design',
    status: 'Personal concept',
    title: 'Can I expense this meal before I order?',
    intro:
      'I designed both sides of a team lunch approval so employees can see who’s paying and admins can check the budget before checkout.',
  },
];
export const samples = review && Boolean(window.reviewAssets.stairs);
export const photos = samples
  ? [
      {
        file: 'stairs',
        name: 'Light, Interrupted',
        alt: 'A figure on a concrete staircase in angular shadows',
      },
      { file: 'dawn', name: 'First light', alt: 'A hiker above mountain ridges at sunrise' },
    ]
  : [];
export const work = [
  ...cases.slice(0, 3),
  ...(photos.length
    ? [
        {
          slug: 'light',
          name: 'Light, Interrupted',
          tag: 'Photography · Sample',
          category: 'Photography',
          role: 'Placeholder album',
        },
      ]
    : [
        {
          slug: 'horizon',
          name: 'Ridgelines',
          tag: 'WebGL',
          category: 'Experiments',
          role: 'Procedural landscape',
          link: '/design-lab/#horizon',
        },
      ]),
  cases[3],
  {
    slug: 'orbital',
    name: 'Orbital Study',
    category: 'Experiments',
    tag: 'Experiment',
    role: 'Generative drawing',
    link: '/design-lab/',
  },
];
export const pages = {
  '/': [
    'Work',
    'Product design, UX and design engineering by Rachit Chaudhary. Explore working prototypes and case studies.',
  ],
  '/about/': [
    'About',
    'From photography to creative technology, my background, experience and tools.',
  ],
  '/contact/': [
    'Contact',
    'Contact Rachit Chaudhary, a designer and design engineer based in New Delhi, India.',
  ],
  '/design-lab/': [
    'Design Lab',
    'Interactive studies in geometry, creative coding and product design.',
  ],
  ...Object.fromEntries(cases.map((p) => [pathOf(p.slug), [p.name, p.title + ' ' + p.intro]])),
  ...(photos.length ? { [pathOf('light')]: ['Light, Interrupted', 'Sample photo album'] } : {}),
};
export const titleFor = (path) =>
  path === '/'
    ? 'Rachit Chaudhary — Product Designer | UX Designer | Design Engineer'
    : pages[path][0] + ' — Rachit Chaudhary';
export const pad = (n) => String(n).padStart(2, '0');
