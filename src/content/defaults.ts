import manifest from './manifest.json'
import type { ImageRecord, Project } from '../lib/types'

/**
 * Default content (v2 — four-page redesign).
 *
 * Every original image is still seeded into the library so nothing is lost,
 * but only the curated selection is shown on the public website. The rest are
 * stored with `hidden: true` and can be switched back on in /admin → Image library.
 */

type M = Record<string, { w: number; h: number; alpha: boolean }>
const man = manifest as M
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

let order = 0
const seed: ImageRecord[] = []
const used = new Set<string>()

function img(file: string, category: string, slot: string | null, title = '', hidden = false, description = '') {
  const m = man[file]
  if (!m) throw new Error('Missing asset ' + file)
  const id = ('seed2-' + category + '-' + (slot ?? 'x') + '-' + file.split('/').pop()!.replace(/\.webp$/, '')).replace(/[^a-z0-9-]+/gi, '-')
  used.add(file)
  seed.push({
    id,
    category,
    slot,
    title,
    description,
    url: `asset:portfolio/${file}`,
    storage_path: null,
    width: m.w,
    height: m.h,
    alpha: m.alpha,
    hidden,
    sort_order: order++,
  })
}

/* ═════════════════════ CURATED — shown on the website ═════════════════════ */

// Portraits
img('portraits/hero-seated.webp', 'portraits', 'hero', 'Phorn Noucheav')
img('portraits/connect-phone.webp', 'portraits', 'contact', 'Phorn Noucheav')
img('portraits/connect-phone.webp', 'portraits', 'experience', 'Phorn Noucheav')

// Selected achievements (Home)
img('achievements/dgiy-top-winner.webp', 'achievements', null, 'DGIy — Top Winner', false, '2026')
img('achievements/actsmart-cohort-2.webp', 'achievements', null, 'ACTSmart Cohort 2 — Top 2', false, '2025')
img('achievements/empowering-entrepreneurs.webp', 'achievements', null, 'Empowering Tomorrow’s Entrepreneurs — Top 2', false, '2025')
img('achievements/smart-minds-cambodia.webp', 'achievements', null, 'SMART MINDS CAMBODIA 2025 — Silver Medal', false, '2025')

// Work experience
img('social/page-qlinicos.webp', 'work', 'qlinicos', 'QlinicOS social media page')
img('social/post-qlinic-demo.webp', 'work', 'qlinicos', 'QlinicOS social media post')

// Volunteer & community
img('experience/volunteer-nyd-group.webp', 'volunteer', 'nyd', 'National Youth Debate 2025')
img('experience/volunteer-nyd-certificates.webp', 'volunteer', 'nyd', 'National Youth Debate 2025')
img('experience/volunteer-francotech-team.webp', 'volunteer', 'francotech', 'FrancoTech 2026')
img('experience/volunteer-francotech-portrait.webp', 'volunteer', 'francotech', 'FrancoTech 2026')
img('experience/volunteer-dgf.webp', 'volunteer', 'dgf', 'Digital Government Forum 2024')
img('experience/volunteer-educationusa.webp', 'volunteer', 'educationusa', 'EducationUSA Fair 2024')
img('experience/community-group.webp', 'volunteer', 'heart2heart', 'HEART2HEART — Kampot Province')

// Projects — cover + 3–6 supporting images each
img('projects/movia-booth.webp', 'movia', 'cover', 'MOVIA exhibition booth')
img('graphic/brochure-movia-hands.webp', 'movia', null, 'Brochure mockup')
img('graphic/brochure-movia-trifold.webp', 'movia', null, 'Tri-fold brochure — outside')
img('graphic/infographic-movia.webp', 'movia', null, 'Infographic')
img('graphic/promo-movia-survey.webp', 'movia', null, 'Survey promotion')
img('projects/movia-team.webp', 'movia', null, 'MOVIA team with the product presentation')

img('branding/khloem-jars.webp', 'khloem', 'cover', 'Khloem Yogurt jars')
img('branding/khloem-primary-logo.webp', 'khloem', 'process', 'Primary logo')
img('branding/khloem-logo-variation.webp', 'khloem', 'process', 'Logo variation')
img('branding/khloem-labels.webp', 'khloem', null, 'Jar labels — front & nutrition facts')
img('branding/khloem-sticker-labels.webp', 'khloem', null, 'Lid sticker labels')
img('projects/khloem-empowering-award.webp', 'khloem', null, 'Empowering Tomorrow’s Entrepreneurs — Top 2')
img('projects/khloem-team.webp', 'khloem', null, 'Khloem Yogurt team')

img('projects/greenlink-app.webp', 'greenlink', 'cover', 'GreenLink app')
img('projects/greenlink-youth21.webp', 'greenlink', null, 'Youth21 — Top 10')
img('projects/greenlink-panel.webp', 'greenlink', null, 'Panel presentation')
img('projects/greenlink-group.webp', 'greenlink', null, 'Linking Youth Towards — event')
img('projects/greenlink-team.webp', 'greenlink', null, 'GreenLink team')

img('projects/energyflow-audience.webp', 'energyflow', 'cover', 'EnergyFlow workshop participants')
img('projects/energyflow-poster.webp', 'energyflow', null, 'EnergyFlow event poster')
img('projects/energyflow-backdrop.webp', 'energyflow', null, 'Stage backdrop design')
img('projects/energyflow-1-day-left.webp', 'energyflow', null, 'Countdown promotional poster')
img('projects/energyflow-certificates-group.webp', 'energyflow', null, 'Certificate ceremony')

img('graphic/promo-qlinic-care.webp', 'qlinicos', 'cover', 'QlinicOS promotional design')
img('graphic/promo-qlinic-dental.webp', 'qlinicos', null, 'Promotional post')
img('graphic/promo-qlinic-pchum-ben.webp', 'qlinicos', null, 'Pchum Ben promotion')
img('graphic/poster-water-festival.webp', 'qlinicos', null, 'Water Festival poster')
img('graphic/poster-independence.webp', 'qlinicos', null, 'Independence Day poster')
img('social/reel-1.webp', 'qlinicos', null, 'Video reel')
img('social/insights-1.webp', 'qlinicos', null, 'Post performance insights')

img('branding/fleuries-box.webp', 'fleuries', 'cover', 'Fleurie’s packaging')
img('branding/fleuries-concept-semicolon.webp', 'fleuries', 'process', 'Concept — semicolon')
img('branding/fleuries-concept-butterfly.webp', 'fleuries', 'process', 'Concept — butterfly')
img('branding/fleuries-symbol.webp', 'fleuries', 'process', 'Fleurie’s symbol')
img('branding/fleuries-primary-logo.webp', 'fleuries', null, 'Primary logo')
img('branding/fleuries-app-screens.webp', 'fleuries', null, 'Fleurie’s app')
img('branding/fleuries-tags.webp', 'fleuries', null, 'Hang tags')
img('branding/fleuries-tshirts.webp', 'fleuries', null, 'T-shirts')
img('branding/fleuries-business-card.webp', 'fleuries', null, 'Business cards')

img('uiux/corefy-mobile.webp', 'corefy', 'cover', 'Corefy — Food & Nutrition app screens')
img('uiux/corefy-web.webp', 'corefy', null, 'Corefy — website')
img('uiux/uiux-devices.webp', 'corefy', null, 'UI/UX & development')

img('photography/moringa-team.webp', 'photography', 'cover', 'Moringa Healing Center')
img('photography/greenlink-1.webp', 'photography', null, 'Video production — GreenLink')
img('photography/greenlink-2.webp', 'photography', null, 'Studio recording — GreenLink')
img('photography/promote-product-1.webp', 'photography', null, 'Product shoot — Promote Product')
img('photography/promote-product-4.webp', 'photography', null, 'Behind the scenes — Promote Product')
img('photography/francotech-1.webp', 'photography', null, 'Event coverage — FrancoTech')
img('photography/code-c-2.webp', 'photography', null, 'Event coverage — CODE-C')

// Video editing — poster frame + playable file
function vid(name: string, category: string, title: string, description = '') {
  img(`video/${name}.webp`, category, null, title, false, description)
  seed[seed.length - 1].video_url = `asset:portfolio/video/${name}.mp4`
}
vid('greenlink-campaign', 'videos', 'GreenLink — campaign film', 'Sustainability campaign video · 2:04')
vid('promo-a6', 'videos', 'Promote Product — promotional video', 'Promotional edit · 0:41')
vid('movia-event-reel', 'videos', 'MOVIA — event video', 'Vertical reel · 0:18')
vid('clear-men-animation', 'videos', 'Clear Men — product animation', 'Motion graphics project · 0:13')
vid('super-ofertas', 'videos', 'Super Ofertas — motion ad', 'Vertical motion ad · 0:12')
vid('greenlink-youth21', 'videos', 'GreenLink — Youth21 competition video', 'Pitch video · 2:04')
vid('greenlink-campaign', 'greenlink', 'GreenLink — campaign film')
vid('greenlink-youth21', 'greenlink', 'GreenLink — Youth21 competition video')
vid('movia-event-reel', 'movia', 'MOVIA — event video')

/* ═════════════ ARCHIVE — kept in the library, hidden from the site ═════════════ */
const ARCHIVE: [string, string][] = Object.keys(man)
  .filter((f) => !f.startsWith('icons/') && !f.startsWith('video/') && f !== 'portraits/hero-motion-bg.webp')
  .map((f) => [f, 'archive-' + f.split('/')[0]])
for (const [file, cat] of ARCHIVE) if (!used.has(file)) img(file, cat, null, file.split('/').pop()!.replace(/\.webp$/, '').replace(/-/g, ' '), true)

export const DEFAULT_IMAGES = seed

export const ICONS = {
  tools: [
    ['photoshop', 'Photoshop'],
    ['illustrator', 'Illustrator'],
    ['premiere', 'Premiere Pro'],
    ['figma', 'Figma'],
    ['canva', 'Canva'],
    ['capcut', 'CapCut'],
  ].map(([k, label]) => ({ key: k, label, url: `${BASE}/portfolio/icons/${k}.webp` })),
}

/* ═════════════════════ Projects ═════════════════════ */

export const PROJECT_FILTERS = [
  'Branding & Identity',
  'Graphic Design',
  'Social Media & Marketing',
  'Photography & Videography',
  'UI/UX Design',
  'Startup & Innovation',
]

type Seed = Pick<Project, 'slug' | 'name' | 'category' | 'summary' | 'description' | 'role' | 'layout'> & Partial<Project>

const P = (p: Seed, i: number): Project => ({
  id: 'seed-project-' + p.slug,
  kicker: '',
  responsibilities: '',
  process: '',
  features: '',
  year: '',
  details_label: 'Key deliverables',
  details: '',
  cover_url: null,
  kind: 'portfolio',
  published: true,
  tags: '',
  sort_order: i,
  ...p,
})

export const DEFAULT_PROJECTS: Project[] = [
  {
    slug: 'movia',
    name: 'MOVIA',
    kicker: 'Start up',
    category: 'EV Charging Platform',
    tags: 'Startup & Innovation\nGraphic Design\nSocial Media & Marketing',
    summary: 'An EV charging platform that makes charging information and services more accessible for EV riders in Cambodia.',
    description:
      'MOVIA is an electric vehicle (EV) charging platform designed to support EV riders in Cambodia by making EV charging information and services more accessible. The project aims to encourage sustainable transportation and support the growth of the EV ecosystem.',
    role: 'Media Lead – Design and social media management',
    responsibilities: "Responsible for media activities and digital communication, supporting the project's visibility and engagement.",
    details: 'Tri-fold brochure\nInfographic\nSurvey promotion graphic\nSocial media page management',
    layout: 'movia' as const,
  },
  {
    slug: 'khloem',
    name: 'Khloem Yogurt',
    kicker: 'Start up',
    category: 'Food & Beverage Brand',
    tags: 'Startup & Innovation\nBranding & Identity\nGraphic Design',
    summary: 'A Cambodian-inspired yogurt brand featuring palm fruit as its key ingredient.',
    description: 'Khloem Yogurt is a Cambodian-inspired yogurt brand featuring palm fruit as its key ingredient.',
    role: 'Team Leader | Branding, Design, Media & Business Development',
    responsibilities: 'Brand identity and visual direction\nProduct and packaging design\nMarketing and media strategy\nBusiness development and team coordination',
    process: 'Primary logo and logo variation in Latin and Khmer lettering\nTypography: Shrikhand and AHkbalthom KH\nJar labels with nutrition facts and lid stickers',
    details: 'Stage Backdrop Design\nBrand identity and visual direction\nProduct and packaging design\nPresentation Slide Design',
    layout: 'khloem' as const,
  },
  {
    slug: 'greenlink',
    name: 'GreenLink',
    kicker: 'Start up',
    category: 'Sustainability Platform',
    tags: 'Startup & Innovation\nSocial Media & Marketing',
    summary: 'A mobile eco-platform promoting climate action through green activities, Eco-Points, digital trees and rewards.',
    description:
      'GreenLink is a mobile eco-platform that promotes climate action and sustainable living through green activities, Eco-Points, digital trees, and rewards.',
    role: 'Marketing Specialist & Media Lead',
    responsibilities: 'Marketing Strategy\nMedia Leadership\nBrand Communication',
    details: 'Social media page management\nEvent photography and video production',
    layout: 'greenlink' as const,
  },
  {
    slug: 'energyflow',
    name: 'EnergyFlow',
    kicker: 'Workshop',
    category: 'Clean Energy & Digital Talent',
    tags: 'Graphic Design',
    summary: 'A workshop on clean energy transition and digital talent — visual identity for the event.',
    description: 'EnergyFlow — Empowering Clean Energy Transition & Digital Talents.',
    role: 'Event Organizing Team – Graphic Design',
    details: 'Stage Backdrop Design\nEvent Promotional Posters\nPresentation Slide Design',
    layout: 'energyflow' as const,
  },
  {
    slug: 'qlinicos',
    name: 'QlinicOS',
    kicker: '',
    category: 'Healthcare Technology',
    tags: 'Social Media & Marketing\nGraphic Design\nPhotography & Videography',
    year: '2025 – 2026',
    summary: 'Social media content, promotional design and campaigns for a healthcare technology company.',
    description:
      'Social Media Marketing & Graphic Design — creating and managing social media content, designing marketing materials, and executing promotional campaigns to strengthen brand awareness and digital presence.',
    role: 'Social Media Marketing & Graphic Design',
    responsibilities:
      'Designed educational posts, promotional graphics, and healthcare-related content.\nCreated promotional campaigns to communicate product features and increase brand awareness.\nMonitored social media insights, reach, engagement, and content performance.',
    process: 'Brief — understand goals and requirements\nResearch — analyze audience, market, and trends\nPlanning — develop content strategy and campaign plan\nProduction — create content and design visual materials\nPublishing — schedule and publish across platforms\nAnalytics — track reach and engagement\nOptimization — refine and improve based on results',
    details: 'Educational and promotional posts\nNational and cultural holiday posters\nShort-form video reels\nPerformance tracking',
    layout: 'generic' as const,
  },
  {
    slug: 'fleuries',
    name: 'Fleurie’s',
    kicker: '',
    category: 'Brand Identity',
    tags: 'Branding & Identity',
    summary: 'A complete brand identity — logo, colours, typography, app icon and product mockups.',
    description: 'Brand identity for Fleurie’s, from the logo concept through colours, typography, app icons, packaging and printed collateral.',
    role: 'Branding & identity design',
    process: 'Logo concept: a semicolon + a butterfly = the Fleurie’s symbol\nBrand colours: #000000, #5AB7E7, #DA88B9\nTypography: ITC Bookman Light',
    details: 'Primary logo and logo variation\nBrand colours and typography\nApp icon set\nPackaging box and dieline\nHang tags and business cards\nT-shirts and brand pattern',
    layout: 'generic' as const,
  },
  {
    slug: 'corefy',
    name: 'Corefy',
    kicker: '',
    category: 'UI/UX Design',
    tags: 'UI/UX Design',
    summary: 'A fitness and wellness app — I focused on the Food & Nutrition section.',
    description:
      'Corefy is a fitness and wellness app that combines body analysis, workouts, and personalized nutrition to help users build a healthier lifestyle.',
    role: 'UI/UX Design – Food & Nutrition section',
    features: 'Body Analysis, Workout, and Food',
    responsibilities: 'Food and nutrition feature planning\nPersonalized meal plan concept\nHealthy eating recommendations\nUser-focused food experience',
    details: 'Mobile app screens\nWebsite design',
    layout: 'corefy' as const,
  },
  {
    slug: 'photography',
    name: 'Photography & Videography',
    kicker: '',
    category: 'Event & Product Media',
    tags: 'Photography & Videography',
    summary: 'Capturing events, documenting experiences, and creating engaging visual stories.',
    description: 'Capturing events, documenting experiences, and creating engaging visual stories.',
    role: 'Photographer & videographer',
    details: 'Photography\nVideography\nEvent Documentation\nVideo Production\nPromotional Content',
    process: 'Event CODE-C\nEvent FrancoTech\nProject Promote Product\nProject GreenLink',
    layout: 'generic' as const,
  },
].map((p, i) => P(p, i))
