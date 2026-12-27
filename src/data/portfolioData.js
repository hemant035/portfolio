import cloudinaryManifest from './cloudinaryManifest.json';
import { getCloudinaryImageUrl } from '../utils/cloudinary';

const assets = cloudinaryManifest.assets || {};
const allAssets = [
  ...(assets.profile || []),
  ...(assets.caseStudy || []),
  ...(assets.printCollateral || []),
  ...(assets.freelancing || []),
  ...(assets.gautamEducation || []),
  ...(assets.other || []),
];

const assetById = new Map(allAssets.map((item) => [item.publicId, item]));

function getAsset(publicId) {
  return assetById.get(publicId) || null;
}

function toSlide(asset, caption) {
  return {
    id: asset.publicId,
    thumbUrl: getCloudinaryImageUrl(asset, { width: 480 }),
    imageUrl: getCloudinaryImageUrl(asset, { width: 1600 }),
    width: asset.width || 1200,
    height: asset.height || 900,
    caption: caption || formatAssetTitle(asset.displayName),
  };
}

function formatAssetTitle(slug = '') {
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

function pickSlides(specs) {
  const slides = [];
  for (const spec of specs) {
    const publicId = typeof spec === 'string' ? spec : spec.id;
    const caption = typeof spec === 'string' ? undefined : spec.caption;
    const asset = getAsset(publicId);
    if (asset) slides.push(toSlide(asset, caption));
  }
  return slides;
}

const caseStudyPdfAsset = (assets.documents || [])[0];
const caseStudyPdfUrl = caseStudyPdfAsset?.secureUrl || '';

// Build curated projects from Cloudinary assets
const curatedProjects = [
  {
    id: 'safal-full-case-study',
    title: 'Safal International — Brand Case Study',
    category: 'case-study',
    categoryLabel: 'Case Study',
    summary:
      'Complete 27-slide brand identity, stationery, print collateral, merchandise, and social media case study for Safal International Education Consultancy (Kathmandu).',
    coverId: 'hemant-portfolio/case-study/slide-00',
    pdfUrl: caseStudyPdfUrl,
    pdfDownloadName: 'Hemant-Adhikari-Safal-Case-Study.pdf',
    slides: (assets.caseStudy || []).map((asset, idx) =>
      toSlide(asset, `Safal International Case Study — Slide ${idx + 1}`)
    ),
  },
  {
    id: 'safal-logo-identity',
    title: 'Safal Logo & Visual Identity',
    category: 'case-study',
    categoryLabel: 'Case Study',
    summary:
      'Logo architecture combining an academic graduation cap and stylized letterform "S", from initial pencil sketches and vector construction to brand color specifications.',
    coverId: 'hemant-portfolio/case-study/slide-06',
    slides: pickSlides([
      { id: 'hemant-portfolio/case-study/slide-04', caption: 'Concept Sketches & Exploration' },
      { id: 'hemant-portfolio/case-study/slide-05', caption: 'Vector Outline & Typography' },
      { id: 'hemant-portfolio/case-study/slide-06', caption: 'Logo Concept & Creative Rationale' },
      { id: 'hemant-portfolio/case-study/slide-07', caption: 'Brand Color Palette Breakdown' },
    ]),
  },
  {
    id: 'safal-merchandise',
    title: 'Branded Merchandise Collection',
    category: 'case-study',
    categoryLabel: 'Case Study',
    summary:
      'Four-piece branded merchandise suite applying the Safal visual system to gift bags, ceramic mugs, corporate t-shirts, and stainless water bottles.',
    coverId: 'hemant-portfolio/case-study/slide-23',
    slides: pickSlides([
      { id: 'hemant-portfolio/case-study/slide-22', caption: 'Merchandise Concept Overview' },
      { id: 'hemant-portfolio/case-study/slide-23', caption: 'Gift Bag & Ceramic Mug Mockups' },
      { id: 'hemant-portfolio/case-study/slide-24', caption: 'Apparel & Water Bottle Mockups' },
    ]),
  },
  {
    id: 'safal-brochure',
    title: '6-Page Corporate Brochure',
    category: 'print-collateral',
    categoryLabel: 'Print Collateral',
    summary:
      'Multi-page print brochure presenting study destinations, counseling services, IELTS/PTE test preparation, and student outcomes in a structured visual hierarchy.',
    coverId: 'hemant-portfolio/case-study/slide-21',
    slides: pickSlides([
      { id: 'hemant-portfolio/case-study/slide-21', caption: 'Brochure Print Mockup' },
      { id: 'hemant-portfolio/print-collateral/broucher-front', caption: 'Brochure — Front Cover' },
      { id: 'hemant-portfolio/print-collateral/broucher-1', caption: 'Brochure — Page 1' },
      { id: 'hemant-portfolio/print-collateral/broucher-2', caption: 'Brochure — Page 2' },
      { id: 'hemant-portfolio/print-collateral/broucher-3', caption: 'Brochure — Page 3' },
      { id: 'hemant-portfolio/print-collateral/broucher-4', caption: 'Brochure — Page 4' },
      { id: 'hemant-portfolio/print-collateral/broucher-back', caption: 'Brochure — Back Cover' },
    ]),
  },
  {
    id: 'safal-banners',
    title: 'Promotional Wall & Roll-Up Banners',
    category: 'print-collateral',
    categoryLabel: 'Print Collateral',
    summary:
      'Large-format reception wall banner and standing roll-up display designed for instant legibility, strong photographic focal points, and office presence.',
    coverId: 'hemant-portfolio/case-study/slide-15',
    slides: pickSlides([
      { id: 'hemant-portfolio/case-study/slide-15', caption: 'Reception Wall Banner Mockup' },
      { id: 'hemant-portfolio/case-study/slide-16', caption: 'Standing Roll-Up Banner Mockup' },
      { id: 'hemant-portfolio/print-collateral/banner-1', caption: 'Print Artwork — Wide Banner' },
      { id: 'hemant-portfolio/print-collateral/banner-2', caption: 'Print Artwork — Vertical Roll-Up' },
    ]),
  },
  {
    id: 'safal-flyers',
    title: 'Tri-Fold Promotional Flyer',
    category: 'print-collateral',
    categoryLabel: 'Print Collateral',
    summary:
      'Six-panel foldable flyer engineered for scannable takeaway reading before and after folding, highlighting destinations, counseling process, and test prep.',
    coverId: 'hemant-portfolio/case-study/slide-19',
    slides: pickSlides([
      { id: 'hemant-portfolio/case-study/slide-19', caption: 'Folded & Open Flyer Mockup' },
      { id: 'hemant-portfolio/print-collateral/flyer-front-01', caption: 'Flyer — Front Panel 1' },
      { id: 'hemant-portfolio/print-collateral/flyer-front-02', caption: 'Flyer — Front Panel 2' },
      { id: 'hemant-portfolio/print-collateral/flyer-front-03', caption: 'Flyer — Front Panel 3' },
      { id: 'hemant-portfolio/print-collateral/flyer-back-01', caption: 'Flyer — Back Panel 1' },
      { id: 'hemant-portfolio/print-collateral/flyer-back-02', caption: 'Flyer — Back Panel 2' },
      { id: 'hemant-portfolio/print-collateral/flyer-back-03', caption: 'Flyer — Back Panel 3' },
    ]),
  },
  {
    id: 'safal-stationery',
    title: 'Business Cards, Envelope & Letterhead',
    category: 'print-collateral',
    categoryLabel: 'Print Collateral',
    summary:
      'Cohesive corporate stationery suite featuring two-sided visiting cards, navy-and-lime branded envelopes with QR code, and formal A4 correspondence letterhead.',
    coverId: 'hemant-portfolio/case-study/slide-13',
    slides: pickSlides([
      { id: 'hemant-portfolio/case-study/slide-13', caption: 'Two-Sided Business Cards Mockup' },
      { id: 'hemant-portfolio/case-study/slide-11', caption: 'Corporate Envelope Mockup' },
      { id: 'hemant-portfolio/case-study/slide-09', caption: 'A4 Letterhead Mockup' },
      { id: 'hemant-portfolio/case-study/slide-08', caption: 'A4 Letterhead Concept' },
      { id: 'hemant-portfolio/print-collateral/visiting-card-1', caption: 'Visiting Card — Front' },
      { id: 'hemant-portfolio/print-collateral/visiting-card-2', caption: 'Visiting Card — Reverse' },
      { id: 'hemant-portfolio/print-collateral/envelop-front', caption: 'Envelope — Front' },
      { id: 'hemant-portfolio/print-collateral/envelop-back', caption: 'Envelope — Reverse' },
    ]),
  },
  {
    id: 'crown-commercial-logo',
    title: 'Crown Commercial — Brand Logo',
    category: 'freelancing',
    categoryLabel: 'Freelancing',
    summary:
      'Freelance logo identity for Crown Commercial merging a retail shopping cart mark with a bold crown silhouette and high-contrast orange-and-black wordmark.',
    coverId: 'hemant-portfolio/freelancing/img-3557',
    slides: pickSlides([
      { id: 'hemant-portfolio/freelancing/img-3557', caption: 'Crown Commercial — Primary Logo' },
    ]),
  },
  {
    id: 'gautam-education-campaigns',
    title: 'Gautam Education — Social & Visa Campaigns',
    category: 'freelancing',
    categoryLabel: 'Freelancing',
    summary:
      '25-piece visual campaign collection for Gautam Education & Visa Services (Bagbazar, Kathmandu), spanning UK, Japan, and Canada study-abroad promotions, IELTS/PTE offers, visa grant celebrations, and festive Nepali greetings.',
    coverId: 'hemant-portfolio/gautam-education/img-4159',
    externalUrl: 'https://www.facebook.com/gautameducation',
    externalLabel: 'Visit Gautam Education on Facebook',
    slides: (assets.gautamEducation || []).map((asset, idx) =>
      toSlide(asset, `Gautam Education Campaign — Visual ${idx + 1}`)
    ),
  },
  {
    id: 'great-hall-campaigns',
    title: 'Great Hall — Japan Intake Campaigns',
    category: 'freelancing',
    categoryLabel: 'Freelancing',
    summary:
      'Social media and digital marketing creatives for Great Hall Educational Consultancy promoting Japan study & working visa intakes, COE celebrations, and language classes.',
    coverId: 'hemant-portfolio/freelancing/img-3559',
    slides: pickSlides([
      { id: 'hemant-portfolio/freelancing/img-3559', caption: 'Study in Japan — 2025 Intake Campaign' },
      { id: 'hemant-portfolio/freelancing/img-3558', caption: 'Great Hall Brand & Intake Banner' },
      { id: 'hemant-portfolio/freelancing/img-3560', caption: 'COE Granted Celebration Post' },
      { id: 'hemant-portfolio/freelancing/img-3563', caption: 'Study & Working Visa Services Poster' },
      { id: 'hemant-portfolio/freelancing/img-3565', caption: 'July/Oct Intake Application Opening' },
      { id: 'hemant-portfolio/freelancing/img-3567', caption: 'Student & Working Visa Guide' },
    ]),
  },
  {
    id: 'great-hall-regional-ads',
    title: 'Great Hall — Festive & Regional Posters',
    category: 'freelancing',
    categoryLabel: 'Freelancing',
    summary:
      'Localized Nepali & English promotional posters covering Saraswati Puja seasonal offers, BSc Agriculture direct working visa programs, and branch awareness campaigns.',
    coverId: 'hemant-portfolio/freelancing/img-3561',
    slides: pickSlides([
      { id: 'hemant-portfolio/freelancing/img-3561', caption: 'Saraswati Puja Special Offer Poster' },
      { id: 'hemant-portfolio/freelancing/img-3562', caption: 'BSc Agriculture Direct Visa — Concept A' },
      { id: 'hemant-portfolio/freelancing/img-3564', caption: 'BSc Agriculture Direct Visa — Concept B' },
      { id: 'hemant-portfolio/freelancing/img-3566', caption: 'Higher Education in Japan — Nepali Campaign' },
      { id: 'hemant-portfolio/freelancing/img-3569', caption: 'Head & Branch Office Spotlight' },
      { id: 'hemant-portfolio/freelancing/img-3570', caption: 'Higher Education — Tokyo Tower Editorial' },
    ]),
  },
  {
    id: 'safal-social-campaign',
    title: 'Safal — Social Media Campaign',
    category: 'case-study',
    categoryLabel: 'Case Study',
    summary:
      'Digital-first social media graphics extending the Safal navy-and-lime brand identity to UK & Canada intake promotions, IELTS/PTE classes, and visa success posts.',
    coverId: 'hemant-portfolio/case-study/slide-25',
    slides: pickSlides([
      { id: 'hemant-portfolio/case-study/slide-25', caption: 'Social Media Campaign Direction' },
      { id: 'hemant-portfolio/case-study/slide-26', caption: 'Study in UK — Social Ad Pair' },
    ]),
  },
  {
    id: 'hemant-fx-reel',
    title: 'Hemant FX Portfolio — Special Effects II',
    type: 'video',
    category: 'video',
    categoryLabel: 'Video & VFX',
    summary:
      'Visual effects and special effects showreel showcasing compositing, motion graphics, and 3D/VFX sequences crafted in After Effects, Premiere Pro, 3ds Max, and Maya.',
    youtubeId: 'pXitUoLc9tk',
    videoUrl: 'https://www.youtube.com/watch?v=pXitUoLc9tk',
    image: 'https://i.ytimg.com/vi/pXitUoLc9tk/maxresdefault.jpg',
    slides: [],
  },
  {
    id: 'samaya-ra-umer-video',
    title: 'Samaya ra Umer — Music Video',
    type: 'video',
    category: 'video',
    categoryLabel: 'Video & VFX',
    summary:
      'Music video production work for "Samaya ra Umer" (Bhishma Joshi | Rista Basnet | Subin Century | Samikshya Dahal), published on ART GHAR.',
    youtubeId: '9ik9froFIHs',
    videoUrl: 'https://www.youtube.com/watch?v=9ik9froFIHs',
    image: 'https://i.ytimg.com/vi/9ik9froFIHs/maxresdefault.jpg',
    slides: [],
  },
];

// Track curated IDs (plus known duplicate freelance exports) so newly added Cloudinary images auto-appear
const knownHandledIds = new Set([
  'hemant-portfolio/freelancing/img-3568', // Duplicate export of img-3565
  'hemant-portfolio/freelancing/img-3571', // Duplicate export of img-3566
]);
for (const project of curatedProjects) {
  if (project.coverId) knownHandledIds.add(project.coverId);
  for (const slide of project.slides) {
    knownHandledIds.add(slide.id);
  }
}

// Auto-discover any new images uploaded directly to Cloudinary after running `npm run cloudinary:pull`
const autoDiscoveredProjects = [
  ...(assets.caseStudy || []).map((a) => ({ asset: a, category: 'case-study', label: 'Case Study' })),
  ...(assets.printCollateral || []).map((a) => ({
    asset: a,
    category: 'print-collateral',
    label: 'Print Collateral',
  })),
  ...(assets.freelancing || []).map((a) => ({
    asset: a,
    category: 'freelancing',
    label: 'Freelancing',
  })),
  ...(assets.other || []).map((a) => ({
    asset: a,
    category: 'freelancing',
    label: 'Design',
  })),
]
  .filter(({ asset }) => !knownHandledIds.has(asset.publicId))
  .map(({ asset, category, label }) => ({
    id: `cloud-${asset.publicId.replace(/[^a-z0-9]+/gi, '-')}`,
    title: formatAssetTitle(asset.displayName),
    category,
    categoryLabel: label,
    summary: 'Synced directly from Cloudinary media library.',
    image: getCloudinaryImageUrl(asset, { width: 720 }),
    slides: [toSlide(asset)],
  }));

const resolvedProjects = [
  ...curatedProjects
    .filter((p) => p.type === 'video' || p.slides.length > 0)
    .map((p) => {
      if (p.type === 'video') return p;
      const coverAsset = getAsset(p.coverId);
      return {
        ...p,
        image: coverAsset
          ? getCloudinaryImageUrl(coverAsset, { width: 720 })
          : p.slides[0].thumbUrl,
      };
    }),
  ...autoDiscoveredProjects,
];

const profileAsset = (assets.profile || [])[0];
const profileImageUrl = profileAsset
  ? getCloudinaryImageUrl(profileAsset, { width: 800, crop: 'limit' })
  : '/assets/img/profile.png';

/**
 * Centralized portfolio configuration.
 * Media URLs are automatically pulled from Cloudinary via `src/data/cloudinaryManifest.json`.
 * Run `npm run cloudinary:push` to upload new local files or `npm run cloudinary:pull` to sync new Cloudinary uploads.
 */
export const portfolioData = {
  /**
   * Accent color theme presets from the original design:
   * - Purple: { hue: 250, sat: '66%', lig: '75%' }
   * - Blue:   { hue: 207, sat: '90%', lig: '72%' }
   * - Pink:   { hue: 356, sat: '66%', lig: '75%' }
   * - Teal:   { hue: 174, sat: '63%', lig: '62%' }
   */
  accent: {
    hue: 250,
    sat: '66%',
    lig: '75%',
  },

  brand: {
    logo: 'Hemant',
    pageTitle: "Hemant Adhikari — Graphic & Brand Designer",
    copyrightName: 'Hemant Adhikari',
  },

  navLinks: [
    { id: 'home', label: 'Home', icon: 'bx bx-home' },
    { id: 'about', label: 'About', icon: 'bx bx-user' },
    { id: 'skills', label: 'Skills', icon: 'bx bx-book' },
    { id: 'work', label: 'Work', icon: 'bx bx-briefcase-alt-2' },
    { id: 'contact', label: 'Contact', icon: 'bx bx-message-square-dots' },
  ],

  home: {
    greeting: "Hello, I'm",
    name: 'Hemant Adhikari',
    role: 'Graphic Designer & Brand Strategist',
    cvLabel: 'Case Study PDF',
    cvUrl: caseStudyPdfUrl,
    cvDownloadName: 'Hemant-Adhikari-Case-Study.pdf',
    profileImage: profileImageUrl,
    profileImageAlt: 'Portrait of Hemant Adhikari',
    socials: [
      {
        name: 'LinkedIn',
        url: 'https://www.linkedin.com/in/hemant-adhikari/',
        icon: 'bx bxl-linkedin',
      },
      {
        name: 'WhatsApp',
        url: 'https://api.whatsapp.com/send?phone=61431435539&text=Hey%20Hemant!',
        icon: 'bx bxl-whatsapp',
      },
      {
        name: 'Email',
        url: 'mailto:hemantadhikari035@gmail.com',
        icon: 'bx bx-envelope',
      },
    ],
  },

  about: {
    subtitle: 'My Introduction',
    title: 'About Me',
    stats: [
      {
        icon: 'bx bx-award',
        title: 'Experience',
        subtitle: '3+ Years',
      },
      {
        icon: 'bx bx-briefcase-alt',
        title: 'Deliverables',
        subtitle: '85+ Design Assets',
      },
      {
        icon: 'bx bxs-graduation',
        title: 'Education',
        subtitle: "Bachelor's Degree",
      },
    ],
    description:
      "I am a Graphic Designer with over three years of experience in brand identity, visual communication, digital marketing and print design. With a Bachelor's degree in Animation, VFX & Gaming, I combine creative thinking and technical expertise to deliver purposeful visual solutions.",
    ctaLabel: 'Contact Me',
  },

  skills: {
    subtitle: 'My Abilities',
    title: 'My Expertise',
    groups: [
      {
        title: 'Brand & Print Design',
        columns: [
          [
            { name: 'Brand Identity', level: 'Advanced' },
            { name: 'Logo Design', level: 'Advanced' },
            { name: 'Print Collateral', level: 'Advanced' },
          ],
          [
            { name: 'Brochures & Flyers', level: 'Advanced' },
            { name: 'Typography', level: 'Advanced' },
            { name: 'Merch & Mockups', level: 'Advanced' },
          ],
        ],
      },
      {
        title: 'Digital & Marketing',
        columns: [
          [
            { name: 'Adobe Illustrator', level: 'Advanced' },
            { name: 'Adobe Photoshop', level: 'Advanced' },
            { name: 'Social Media Ads', level: 'Advanced' },
          ],
          [
            { name: 'Campaign Strategy', level: 'Advanced' },
            { name: 'Layout & Hierarchy', level: 'Advanced' },
            { name: 'Visual Storytelling', level: 'Advanced' },
          ],
        ],
      },
    ],
  },

  tools: {
    subtitle: 'My Toolkit',
    title: 'Tools I Use',
    items: [
      {
        name: 'Adobe Photoshop',
        badge: 'Ps',
        category: 'Photo & Retouching',
        bg: '#001E36',
        fg: '#31A8FF',
        border: '#31A8FF',
      },
      {
        name: 'Adobe Illustrator',
        badge: 'Ai',
        category: 'Vector & Branding',
        bg: '#330000',
        fg: '#FF9A00',
        border: '#FF9A00',
      },
      {
        name: 'Adobe InDesign',
        badge: 'Id',
        category: 'Print & Editorial',
        bg: '#49021F',
        fg: '#FF3366',
        border: '#FF3366',
      },
      {
        name: 'Canva',
        badge: 'Cv',
        category: 'Social Creatives',
        bg: '#0B2B3C',
        fg: '#00C4CC',
        border: '#00C4CC',
      },
      {
        name: 'Adobe Premiere Pro',
        badge: 'Pr',
        category: 'Video Editing',
        bg: '#00005B',
        fg: '#9999FF',
        border: '#9999FF',
      },
      {
        name: 'Adobe After Effects',
        badge: 'Ae',
        category: 'Motion & VFX',
        bg: '#00005B',
        fg: '#9999FF',
        border: '#9999FF',
      },
      {
        name: 'Autodesk 3ds Max',
        badge: '3ds',
        category: '3D Modeling',
        bg: '#072536',
        fg: '#0696D7',
        border: '#0696D7',
      },
      {
        name: 'Autodesk Maya',
        badge: 'Ma',
        category: '3D Animation & VFX',
        bg: '#082730',
        fg: '#37A5CC',
        border: '#37A5CC',
      },
    ],
  },

  services: {
    subtitle: 'My Services',
    title: 'What I Offer',
    items: [
      {
        id: 'brand-identity',
        cardTitleLines: ['Brand', 'Identity'],
        modalTitle: 'Brand Identity Design',
        description:
          'I build complete, recognizable visual identities from initial pencil concepts to vector logomarks, color systems, and real-world brand applications.',
        highlights: [
          'Custom logo design from sketch to clean vector construction.',
          'Structured color palettes and typography systems.',
          'Corporate stationery: business cards, letterheads & envelopes.',
          'Branded merchandise mockups (apparel, bags, mugs & bottles).',
          'Consistent visual direction across print and digital touchpoints.',
        ],
      },
      {
        id: 'print-collateral',
        cardTitleLines: ['Print &', 'Collateral'],
        modalTitle: 'Print & Collateral Design',
        description:
          'I design print-ready publications and large-format promotional materials engineered for clarity, strong reading flow, and real-world production.',
        highlights: [
          'Multi-page brochures and editorial layouts.',
          'Foldable tri-fold flyers structured for before/after folding.',
          'Large-format reception wall banners and roll-up standees.',
          'Print-ready hierarchy, bleed, and contrast optimization.',
          'End-to-end packaging and physical brand collateral.',
        ],
      },
      {
        id: 'social-campaigns',
        cardTitleLines: ['Social Media', 'Campaigns'],
        modalTitle: 'Social Media & Campaign Design',
        description:
          'I create scroll-stopping digital campaigns and localized marketing creatives that drive inquiries, event registrations, and brand recall.',
        highlights: [
          'Intake, seasonal offer, and product launch ad campaigns.',
          'Bilingual English & Nepali campaign layouts and typography.',
          'Consistent social media grids and celebration templates.',
          'Audience-focused messaging and visual call-to-action design.',
          'Strategic marketing direction aligned with business goals.',
        ],
      },
    ],
  },

  work: {
    subtitle: 'My Portfolio',
    title: 'Recent Works',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'case-study', label: 'Case Study' },
      { id: 'print-collateral', label: 'Print' },
      { id: 'freelancing', label: 'Freelancing' },
      { id: 'video', label: 'Video & VFX' },
    ],
    projects: resolvedProjects,
  },

  companies: {
    subtitle: 'Brands & Clients',
    title: 'Companies Worked With',
    items: [
      {
        id: 'safal-international',
        name: 'Safal International Education Consultancy',
        role: 'Brand Identity, Stationery, Print Collateral & Social Campaigns',
        logoUrl: getCloudinaryImageUrl(
          getAsset('hemant-portfolio/case-study/slide-06'),
          { width: 640 }
        ),
        facebookUrl: 'https://www.facebook.com/share/1CQTunDE9C/?mibextid=wwXIfr',
      },
      {
        id: 'gautam-education',
        name: 'Gautam Education & Visa Services',
        role: 'Social Media Creatives, Study Abroad Ads, Visa & Festive Posters',
        logoUrl: getCloudinaryImageUrl(
          getAsset('hemant-portfolio/gautam-education/img-4159'),
          { width: 640 }
        ),
        facebookUrl: 'https://www.facebook.com/gautameducation',
      },
      {
        id: 'great-hall',
        name: 'Great Hall Educational Consultancy',
        role: 'Social Media Creatives, Intake Posters & Regional Campaigns',
        logoUrl: getCloudinaryImageUrl(
          getAsset('hemant-portfolio/freelancing/img-3558'),
          { width: 640 }
        ),
        facebookUrl: 'https://www.facebook.com/share/1EpEZTmDBV/?mibextid=wwXIfr',
      },
      {
        id: 'crown-commercial',
        name: 'Crown Commercial',
        role: 'Brand Logo Identity & Visual Direction',
        logoUrl: getCloudinaryImageUrl(
          getAsset('hemant-portfolio/freelancing/img-3557'),
          { width: 640 }
        ),
        facebookUrl: 'https://www.facebook.com/share/1BbSWAfD5F/?mibextid=wwXIfr',
      },
    ],
  },

  contact: {
    subtitle: 'Get in touch',
    title: 'Contact Me',
    infoTitle: 'Talk to me',
    cards: [
      {
        id: 'email',
        icon: 'bx bx-mail-send',
        title: 'Email',
        value: 'hemantadhikari035@gmail.com',
        href: 'mailto:hemantadhikari035@gmail.com',
        cta: 'Write Me',
      },
      {
        id: 'whatsapp',
        icon: 'bx bxl-whatsapp',
        title: 'WhatsApp',
        value: '+61 431 435 539',
        href: 'https://api.whatsapp.com/send?phone=61431435539&text=Hey%20Hemant!',
        cta: 'Write Me',
      },
      {
        id: 'linkedin',
        icon: 'bx bxl-linkedin',
        title: 'LinkedIn',
        value: 'Hemant Adhikari',
        href: 'https://www.linkedin.com/in/hemant-adhikari/',
        cta: 'Connect',
      },
    ],
  },

  footer: {
    links: [
      { label: 'Home', href: '#home' },
      { label: 'About', href: '#about' },
      { label: 'Skills', href: '#skills' },
      { label: 'Work', href: '#work' },
      { label: 'Contact', href: '#contact' },
    ],
    socials: [
      {
        name: 'LinkedIn',
        href: 'https://www.linkedin.com/in/hemant-adhikari/',
        icon: 'bx bxl-linkedin',
      },
      {
        name: 'WhatsApp',
        href: 'https://api.whatsapp.com/send?phone=61431435539&text=Hey%20Hemant!',
        icon: 'bx bxl-whatsapp',
      },
      {
        name: 'Email',
        href: 'mailto:hemantadhikari035@gmail.com',
        icon: 'bx bx-envelope',
      },
    ],
  },
};
