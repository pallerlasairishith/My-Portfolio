export const PROFILE = {
  name: 'Pallerla Sai Rishith',
  shortName: 'Sai Rishith',
  monogram: 'PSR',
  role: 'Software / Frontend Developer',
  email: 'pallerlasairishith12@gmail.com',
  location: 'Jagtial, 505327',
  phoneDisplay: '7993901895',
  phoneFormatted: '+91 79939 01895',
  phoneTel: 'tel:+917993901895',
  whatsappUrl:
    'https://wa.me/917993901895?text=Hi%20Pallerla%20Sai%20Rishith%2C%20I%20visited%20your%203D%20portfolio%20and%20would%20like%20to%20connect.',
  linkedin: 'https://www.linkedin.com/in/sai-rishith-pallrela-2b529a372',
  github: 'https://github.com/pallerlasairishith',
  tagline:
    'Building responsive, holographic web interfaces and dependable backend software — combining frontend craft with Python, Node.js, Express.js, SQL, and strong analytical aptitude.',
};

export const HERO_COMPETENCIES = [
  {
    title: 'Frontend & 3D UI',
    subtitle: 'HTML, CSS, JavaScript & WebGL',
    badge: '</>',
    accent: 'sky',
  },
  {
    title: 'Backend Services',
    subtitle: 'Node.js & Express.js APIs',
    badge: 'API',
    accent: 'indigo',
  },
  {
    title: 'Python & SQL',
    subtitle: 'Scripting & Relational Data',
    badge: 'DB',
    accent: 'purple',
  },
  {
    title: 'Aptitude & Logic',
    subtitle: 'Quantitative Problem Solving',
    badge: 'fx',
    accent: 'emerald',
  },
];

export const SKILLS = [
  {
    id: 'python',
    name: 'Python',
    category: 'Languages',
    filterKey: 'backend',
    accent: '#38bdf8',
    nodeColor: 0x38bdf8,
    levelLabel: 'Core Language',
    progress: 90,
    summary:
      'Clean scripting, backend logic, automation workflows, and algorithmic problem solving.',
    highlights: ['Data Structures', 'Automation', 'Algorithmic Logic'],
    codeTag: 'py',
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'Frontend',
    filterKey: 'frontend',
    accent: '#38bdf8',
    nodeColor: 0x38bdf8,
    levelLabel: 'Frontend Foundation',
    progress: 95,
    summary:
      'Semantic HTML5 structure, accessible landmarks, SEO metadata, and structured forms.',
    highlights: ['Semantic HTML5', 'Accessibility', 'SEO Markup'],
    codeTag: '</>',
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Frontend',
    filterKey: 'frontend',
    accent: '#818cf8',
    nodeColor: 0x818cf8,
    levelLabel: 'Styling & 3D',
    progress: 92,
    summary:
      'Responsive Grid & Flexbox systems, glassmorphism, 3D transforms, and Dark/Light theming.',
    highlights: ['3D Transforms', 'Glassmorphism', 'Responsive Grid'],
    codeTag: '#',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Languages',
    filterKey: 'frontend',
    accent: '#c084fc',
    nodeColor: 0xc084fc,
    levelLabel: 'Interactive Core',
    progress: 90,
    summary:
      'Interactive DOM engineering, modern ES6+ patterns, async APIs, and Three.js 3D scenes.',
    highlights: ['ES6+ Modules', 'Async / Fetch', 'Three.js 3D'],
    codeTag: 'JS',
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Backend & Runtime',
    filterKey: 'backend',
    accent: '#34d399',
    nodeColor: 0x34d399,
    levelLabel: 'Server Runtime',
    progress: 86,
    summary:
      'Asynchronous server-side JavaScript runtime for scalable services, HTTP servers, and tooling.',
    highlights: ['Event Loop', 'REST Services', 'NPM Tooling'],
    codeTag: 'node',
  },
  {
    id: 'expressjs',
    name: 'Express.js',
    category: 'Backend Framework',
    filterKey: 'backend',
    accent: '#818cf8',
    nodeColor: 0x818cf8,
    levelLabel: 'API Layer',
    progress: 85,
    summary:
      'Structured routing, middleware pipelines, REST API endpoints, and request/response handling.',
    highlights: ['RESTful Routing', 'Middleware', 'API Design'],
    codeTag: 'exp',
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'Database',
    filterKey: 'data',
    accent: '#c084fc',
    nodeColor: 0xc084fc,
    levelLabel: 'Data Modeling',
    progress: 88,
    summary:
      'Relational schema design, complex joins, aggregations, constraints, and query optimization.',
    highlights: ['Schema Design', 'Joins & Views', 'Query Tuning'],
    codeTag: 'SQL',
  },
  {
    id: 'aptitude',
    name: 'Aptitude',
    category: 'Analytical Core',
    filterKey: 'data',
    accent: '#34d399',
    nodeColor: 0x34d399,
    levelLabel: 'Problem Solving',
    progress: 92,
    summary:
      'Quantitative reasoning, logical deduction, pattern analysis, and structured technical debugging.',
    highlights: ['Quantitative', 'Logical Deduction', 'Structured Analysis'],
    codeTag: 'fx',
  },
];

export const ARCHITECTURE_PILLARS = [
  {
    id: 'frontend-3d',
    badge: '01 / Frontend & 3D UI',
    status: 'Interactive',
    title: 'Holographic Web & 3D Interfaces',
    description:
      'Crafting responsive, theme-aware UI surfaces with semantic HTML, glassmorphic CSS 3D depth, and modern JavaScript powered by WebGL.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Three.js'],
    ctaLabel: 'Inspect 3D Skills',
    ctaHref: '#skills',
  },
  {
    id: 'backend-api',
    badge: '02 / Server Architecture',
    status: 'RESTful',
    title: 'Node.js & Express.js API Services',
    description:
      'Building clean backend routes, custom middleware pipelines, and structured server responses with Node.js and Express.js.',
    stack: ['Node.js', 'Express.js', 'JavaScript'],
    ctaLabel: 'View GitHub Code',
    ctaHref: 'https://github.com/pallerlasairishith',
    external: true,
  },
  {
    id: 'sql-data',
    badge: '03 / Relational Data',
    status: 'Structured',
    title: 'SQL Modeling & Query Engineering',
    description:
      'Designing normalized relational tables, foreign-key integrity, analytical joins, and efficient SQL queries for dependable persistence.',
    stack: ['SQL', 'Schemas', 'Joins'],
    ctaLabel: 'Explore Stack',
    ctaHref: '#skills',
  },
  {
    id: 'python-aptitude',
    badge: '04 / Logic & Scripting',
    status: 'Analytical',
    title: 'Python Scripting & Aptitude Logic',
    description:
      'Combining Python programming with strong quantitative and logical aptitude to decompose complex algorithmic challenges cleanly.',
    stack: ['Python', 'Aptitude', 'Algorithms'],
    ctaLabel: 'Connect Directly',
    ctaHref: '#contact',
  },
];
