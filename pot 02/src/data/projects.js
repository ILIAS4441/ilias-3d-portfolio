/**
 * Centralized Phase 4 Project Data Store.
 * Clearly labeled SAMPLE entries — replace with your real projects, screenshots, and URLs.
 * Keeps `PROJECTS_BY_HOUSE` exported for seamless compatibility with Phase 3 interiors.
 */
export const CATEGORIES = [
  'Website Development',
  'Mobile App Development',
  'AI & Automation',
  'Video Editing & Animation',
  'Graphic Design',
];

export const ALL_PROJECTS = [
  {
    id: 'web-1',
    slug: 'portfolio-village-3d',
    title: 'Portfolio Village 3D',
    category: 'Website Development',
    houseId: 'website',
    shortDescription: 'Interactive miniature 3D portfolio village built with Three.js and GSAP.',
    description:
      'Interactive miniature 3D portfolio built with Three.js, GSAP, and responsive HTML/CSS. Features five distinct project houses, a curved road with a moving car and character, interactive doors, and cutaway interiors.',
    features: [
      'Interactive low-poly 3D village with Day/Night mode',
      'Car & articulated character journey animation',
      'Five cutaway interiors with Raycaster object selection',
    ],
    tools: ['Three.js', 'GSAP', 'Vite', 'JavaScript'],
    status: 'In Progress',
    featured: true,
    createdAt: '2026-12-28',
    thumbnail: null,
    screenshots: [],
    videoUrl: null,
    liveUrl: null,
    githubUrl: null,
    accent: '#3b82f6',
    isSample: true,
  },
  {
    id: 'web-2',
    slug: 'saas-landing-studio',
    title: 'SaaS Landing Studio',
    category: 'Website Development',
    houseId: 'website',
    shortDescription: 'Responsive product landing page concept with clean typography and smooth scroll.',
    description:
      'Sample responsive SaaS marketing website featuring a hero showcase, pricing comparison grid, FAQ accordion, and accessible mobile navigation.',
    features: ['Mobile-first responsive layout', 'Accessible semantic HTML', 'Fast Vite production build'],
    tools: ['HTML', 'CSS', 'JavaScript'],
    status: 'Sample',
    featured: false,
    createdAt: '2026-11-12',
    thumbnail: null,
    screenshots: [],
    videoUrl: null,
    liveUrl: null,
    githubUrl: null,
    accent: '#2563eb',
    isSample: true,
  },
  {
    id: 'app-1',
    slug: 'focus-habit-tracker',
    title: 'Focus Habit Tracker',
    category: 'Mobile App Development',
    houseId: 'app',
    shortDescription: 'Mobile productivity app concept featuring daily streaks and calm timers.',
    description:
      'Sample mobile productivity application designed around distraction-free focus sessions, habit streaks, and lightweight daily progress tracking.',
    features: ['Daily streak overview', 'Customizable focus timer', 'Clean gesture-driven UI'],
    tools: ['Flutter', 'Firebase', 'UI/UX'],
    status: 'Sample',
    featured: true,
    createdAt: '2026-10-20',
    thumbnail: null,
    screenshots: [],
    videoUrl: null,
    liveUrl: null,
    githubUrl: null,
    accent: '#14b8a6',
    isSample: true,
  },
  {
    id: 'app-2',
    slug: 'quicknote-companion',
    title: 'QuickNote Companion',
    category: 'Mobile App Development',
    houseId: 'app',
    shortDescription: 'Cross-platform note-taking app concept with offline sync.',
    description:
      'Sample cross-platform note-taking app built for capturing quick ideas, checklists, and structured project notes on the go.',
    features: ['Offline-first local storage', 'Tag-based quick filtering', 'Lightweight dark & light themes'],
    tools: ['React Native', 'TypeScript'],
    status: 'Sample',
    featured: false,
    createdAt: '2026-09-18',
    thumbnail: null,
    screenshots: [],
    videoUrl: null,
    liveUrl: null,
    githubUrl: null,
    accent: '#0d9488',
    isSample: true,
  },
  {
    id: 'ai-1',
    slug: 'smart-workflow-agent',
    title: 'Smart Workflow Agent',
    category: 'AI & Automation',
    houseId: 'ai',
    shortDescription: 'Automated task assistant connecting prompts, webhooks, and summaries.',
    description:
      'Sample automation pipeline concept combining AI prompt templates with scheduled triggers and structured output formatting.',
    features: ['Multi-step workflow chaining', 'Structured JSON outputs', 'Error-resilient retry logic'],
    tools: ['Node.js', 'AI APIs', 'Automation'],
    status: 'Sample',
    featured: true,
    createdAt: '2026-12-02',
    thumbnail: null,
    screenshots: [],
    videoUrl: null,
    liveUrl: null,
    githubUrl: null,
    accent: '#8b5cf6',
    isSample: true,
  },
  {
    id: 'ai-2',
    slug: 'creative-prompt-studio',
    title: 'Creative Prompt Studio',
    category: 'AI & Automation',
    houseId: 'ai',
    shortDescription: 'Workspace for organizing, testing, and reusing AI prompts.',
    description:
      'Sample prompt library tool built to categorize, version, and compare reusable prompts across creative and coding workflows.',
    features: ['Categorized prompt library', 'Variable placeholders', 'Instant copy & export'],
    tools: ['JavaScript', 'REST API', 'JSON'],
    status: 'Sample',
    featured: false,
    createdAt: '2026-08-29',
    thumbnail: null,
    screenshots: [],
    videoUrl: null,
    liveUrl: null,
    githubUrl: null,
    accent: '#22d3ee',
    isSample: true,
  },
  {
    id: 'video-1',
    slug: 'product-launch-reel',
    title: 'Product Launch Reel',
    category: 'Video Editing & Animation',
    houseId: 'video',
    shortDescription: 'Dynamic motion-graphics promo edit with kinetic typography.',
    description:
      'Sample short-form product launch video featuring crisp pacing, kinetic text overlays, and synchronized sound design.',
    features: ['Kinetic typography', 'Beat-synced transitions', 'Social-ready export formats'],
    tools: ['After Effects', 'Premiere Pro'],
    status: 'Sample',
    featured: true,
    createdAt: '2026-11-05',
    thumbnail: null,
    screenshots: [],
    videoUrl: null,
    liveUrl: null,
    githubUrl: null,
    accent: '#f97316',
    isSample: true,
  },
  {
    id: 'video-2',
    slug: '3d-explainer-short',
    title: '3D Explainer Short',
    category: 'Video Editing & Animation',
    houseId: 'video',
    shortDescription: 'Short animated explainer showcasing clean visual storytelling.',
    description:
      'Sample 3D explainer animation designed to simplify technical product flows into clear, engaging visual scenes.',
    features: ['Stylized low-poly scenes', 'Smooth camera pans', 'Clean color grading'],
    tools: ['Blender', 'DaVinci Resolve'],
    status: 'Sample',
    featured: false,
    createdAt: '2026-07-14',
    thumbnail: null,
    screenshots: [],
    videoUrl: null,
    liveUrl: null,
    githubUrl: null,
    accent: '#ea580c',
    isSample: true,
  },
  {
    id: 'design-1',
    slug: 'playful-brand-identity',
    title: 'Playful Brand Identity',
    category: 'Graphic Design',
    houseId: 'design',
    shortDescription: 'Logo suite, color system, and social templates for a modern brand.',
    description:
      'Sample visual identity system covering primary/secondary logo marks, typography guidelines, and reusable social media templates.',
    features: ['Scalable vector logo suite', 'Cohesive color palette', 'Social media kit'],
    tools: ['Figma', 'Illustrator'],
    status: 'Sample',
    featured: true,
    createdAt: '2026-10-01',
    thumbnail: null,
    screenshots: [],
    videoUrl: null,
    liveUrl: null,
    githubUrl: null,
    accent: '#ec4899',
    isSample: true,
  },
  {
    id: 'design-2',
    slug: 'event-poster-series',
    title: 'Event Poster Series',
    category: 'Graphic Design',
    houseId: 'design',
    shortDescription: 'Vibrant poster collection balancing bold typography and illustration.',
    description:
      'Sample poster series crafted for print and digital campaigns with high contrast layouts and playful geometric accents.',
    features: ['Print & digital sizing', 'Bold editorial typography', 'Consistent visual rhythm'],
    tools: ['Photoshop', 'Illustrator'],
    status: 'Sample',
    featured: false,
    createdAt: '2026-06-22',
    thumbnail: null,
    screenshots: [],
    videoUrl: null,
    liveUrl: null,
    githubUrl: null,
    accent: '#facc15',
    isSample: true,
  },
];

// Backward-compatible map for Phase 3 interiors
export const PROJECTS_BY_HOUSE = ALL_PROJECTS.reduce((acc, project) => {
  if (!acc[project.houseId]) acc[project.houseId] = [];
  acc[project.houseId].push(project);
  return acc;
}, {});

export function getAllTechnologies() {
  const set = new Set();
  ALL_PROJECTS.forEach((p) => p.tools.forEach((t) => set.add(t)));
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function filterProjects({
  query = '',
  category = 'All',
  tech = 'All',
  featuredOnly = false,
  sortBy = 'newest',
} = {}) {
  const q = query.trim().toLowerCase();

  const filtered = ALL_PROJECTS.filter((p) => {
    if (category !== 'All' && p.category !== category) return false;
    if (tech !== 'All' && !p.tools.includes(tech)) return false;
    if (featuredOnly && !p.featured) return false;
    if (q) {
      const hay = `${p.title} ${p.shortDescription} ${p.category} ${p.tools.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sortBy === 'oldest') {
    filtered.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } else if (sortBy === 'title') {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  return filtered;
}
