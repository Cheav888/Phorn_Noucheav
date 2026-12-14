import type { TextContent } from '../lib/types'

/**
 * Default website text, taken from the 31-page PDF portfolio.
 * Every field can be overridden from /admin → Content editor.
 * Lists are newline-separated. Headline lines are newline-separated;
 * wrap a word in *asterisks* to render it in red.
 */
export const DEFAULT_TEXT: TextContent = {
  global: {
    brand: 'JENJEAV',
    name: 'Phorn Noucheav',
    titles: 'Media Specialist | Digital Marketer\nGraphic Designer | Branding Specialist',
    email: 'phornnoucheav@gmail.com',
    phone: '+855 69614323',
    social: '@phornnoucheav',
    telegram_url: 'https://t.me/phornnoucheav',
    linkedin: 'Phorn Noucheav',
    linkedin_url: '',
  },
  home: {
    eyebrow: 'JENJEAV — Portfolio',
    headline: 'PHORN\n*NOUCHEAV*',
    intro:
      'I turn ideas into engaging content, meaningful brand experiences, and creative digital solutions.\n' +
      'With 2+ years of experience in media production and 1+ year in social media marketing and graphic design, I bring creativity and strategy together to create digital impact.',
    cta_work: 'View my work',
    cta_contact: 'Contact me',
    stats: '2+ | years in media\n1+ | year in social media marketing & design\n7 | competition awards & finals',
    skills_title: 'What I do',
    skills:
      'Social Media Marketing\nContent Creation & Strategy\nMedia Production\nPhotography & Videography\nVideo Editing\nGraphic Design\nUI/UX Design\nBusiness Communication',
    soft_skills: 'Leadership\nTeamwork & Collaboration\nCommunication\nCreativity\nCritical Thinking\nProblem-Solving\nTime Management\nAdaptability\nProject Management',
    tools_title: 'Tools',
    achievements_title: 'Selected achievements',
    achievements_more:
      'Go Digital Cambodia — Finalist (2024)\nYouth21 — Top 10 (2025)\nBest Growth Award, Digital Internship (2025)',
    projects_title: 'Featured projects',
    experience_title: 'Experience',
  },
  experience: {
    headline: 'WORK\n*EXPERIENCE*',
    intro: 'Social media marketing, content production and design — in-house, as an intern and freelance.',
    items:
      'qlinicos | QlinicOS | Social Media Marketing & Graphic Design | 2025 – 2026 | Create and manage social media content; Design marketing materials; Execute promotional campaigns to strengthen brand awareness and digital presence\n' +
      'moringa | Moringa Healing Center | Digital Media Intern | Sep 2025 | Video editing; Content planning\n' +
      'happyfarm | Happy Farm Mart | Digital Marketing Intern | 2025 | Create digital content; Support social media marketing activities',
    video_label: 'Media production',
    video_headline: 'VIDEO\n*EDITING*',
    video_intro: 'Campaign films, promotional videos, product animation and short-form reels, edited in Adobe Premiere Pro and CapCut. Hover to preview, click to watch with sound.',
    volunteer_title: 'Volunteer & community',
    volunteer:
      'nyd | National Youth Debate 2025 | Media Team | 2024 – 2025 | Supported event media coverage and content production\n' +
      'francotech | FrancoTech 2026 | Organizer Team (Registration) | 14–16 Nov 2026 | Assisted with visitor registration and badge printing during the international event\n' +
      'dgf | Digital Government Forum 2024 | Team Verify | March 2024 | Supported event activities and introduced digital products to the public\n' +
      'educationusa | EducationUSA Fair 2024 | Registration Team | Sep 2024 | Assisted with participant registration and event coordination\n' +
      'heart2heart | HEART2HEART | Community outreach, Kampot Province | 2025 | Donated study materials and provided basic oral healthcare education to students at a local school',
    education_title: 'Education',
    education:
      "Cambodia Academy of Digital Technology (CADT) | Bachelor's Degree in Digital Business | 2024 – 2027\n" +
      'Confucius Institute at Cambodia-China University of Technology and Science | Chinese Language – HSK 3 | 2023 – 2025\n' +
      'CLE English School | English Language | 2025 – 2026\n' +
      'Pilot program editing 2025 – CKCC | Adobe Premiere Pro | 2025\n' +
      'Sisters of Code | Web Development & UX/UI and Digital Skills & Coding | 2024 – 2025',
    workflow_title: 'How I work',
    workflow:
      'Brief | Understand goals and requirements\nResearch | Analyze audience, market, and trends\nPlanning | Develop content strategy and campaign plan\nProduction | Create content and design visual materials\nPublishing | Schedule and publish content across platforms\nAnalytics | Track performance and key metrics\nOptimization | Refine and improve based on results',
  },
  projects: {
    headline: 'PROJECTS &\n*CREATIVE WORK*',
    intro: 'Startups, brand identities, campaigns and digital products — the work I have designed, produced and led.',
  },
  contact: {
    headline: "LET'S\n*CONNECT.*",
    body: 'Have a project, collaboration, or opportunity in mind? I’d love to hear from you.',
    form_title: 'Send a message',
    success: 'Thank you — your message has been sent. I’ll get back to you soon.',
  },
  cta: {
    home: 'Where I have worked',
    experience: 'See what I have built',
    projects: 'Let’s work together',
    project: 'Have a project in mind?',
  },
}

/** Parse **headline** syntax: lines separated by \n, *word* renders red. */
export function headlineParts(src: string): { text: string; red: boolean }[][] {
  return src.split('\n').map((line) => {
    const out: { text: string; red: boolean }[] = []
    const re = /\*([^*]+)\*/g
    let last = 0
    let m: RegExpExecArray | null
    while ((m = re.exec(line))) {
      if (m.index > last) out.push({ text: line.slice(last, m.index), red: false })
      out.push({ text: m[1], red: true })
      last = m.index + m[0].length
    }
    if (last < line.length) out.push({ text: line.slice(last), red: false })
    return out
  })
}

export const lines = (s: string | undefined) => (s ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
export const cols = (s: string) => s.split('|').map((x) => x.trim())
