export const aboutPayload = {
  name: 'Rishabh Kumar Gupta',
  role: 'Backend & Full-Stack Developer',
  studies: 'B.Tech, Information Technology — Ajay Kumar Garg Engineering College',
  batch: '2024–2028',
  cgpa: '8.1 / 10',
  location: 'Ghaziabad, India',
  availability: 'Immediate Joiner · Seeking a Backend Software Engineering Internship',
  stack: [
    'TypeScript',
    'Node.js',
    'Express.js',
    'PostgreSQL',
    'Prisma ORM',
    'Redis',
    'FastAPI',
    'React.js',
    'Next.js',
    'Docker',
  ],
  links: {
    github: 'https://github.com/rishabh392004',
    linkedin: 'https://www.linkedin.com/in/rishabh392004',
    leetcode: 'https://leetcode.com/u/rishabhgupta39/',
    resume: '/assets/aistudio/Rishabh_Kumar_Gupta_Resume_CM__3__28569696.pdf',
  },
  email: 'rishabhguptkd@gmail.com',
};

export const projectsPayload = [
  {
    id: 'billforge',
    title: 'BillForge',
    category: 'Backend',
    year: '2026',
    status: 'Active development',
    summary:
      'Multi-tenant SaaS subscription & usage billing platform with organization-scoped REST APIs, SHA-256 client-credentials auth (timingSafeEqual), Redis token caching with SET NX EX distributed locks and Lua atomic unlock, Zod validation, and a Next.js 16 dashboard.',
    stack: ['TypeScript', 'Express 5', 'PostgreSQL', 'Prisma 8', 'Redis 6', 'Zod 4', 'Next.js 16'],
    repo_url: 'https://github.com/rishabh392004/BillForge',
    live_url: null,
    public_repo: true,
  },
  {
    id: 'krishi-darpan',
    title: 'Krishi Darpan (AgriBharat)',
    category: 'AI / ML',
    year: '2026',
    status: 'Live Demo · Project Lead (SIH)',
    summary:
      'AI-powered crop diagnostics platform serving farmer and officer roles. Connects a FastAPI PyTorch ResNet-34 classifier with Grad-CAM heatmaps to an Express REST API secured with JWT auth, RBAC, rate limiting, and Helmet (tested with Vitest), plus Twilio WhatsApp webhooks and a multilingual RAG chatbot.',
    stack: ['Node.js', 'Express.js', 'TypeScript', 'PostgreSQL', 'FastAPI', 'PyTorch', 'RAG', 'Docker', 'Vitest'],
    repo_url: 'https://github.com/rishabh392004/Krishi-Darpan',
    live_url: 'https://agri-bharat-pgpc.vercel.app',
    public_repo: true,
  },
  {
    id: 'hybrid-llm',
    title: 'HybridLLM (ForeCombine)',
    category: 'AI / ML',
    year: '2026',
    status: 'Live Demo',
    summary:
      'Adaptive weather forecast blending platform integrating a trained PyTorch blending model (best_blending_unet.pt), seasonal skill/weight calculation, FastAPI, SQLAlchemy with Alembic migrations, and Redis caching with PostgreSQL fallback.',
    stack: ['FastAPI', 'PostgreSQL', 'Redis', 'React', 'TypeScript', 'Docker'],
    repo_url: 'https://github.com/rishabh392004/HybridLLM',
    live_url: 'https://hybrid-llm.vercel.app',
    public_repo: true,
  },
  {
    id: 'meeting-assistant',
    title: 'Meeting Assistant Application',
    category: 'Full-Stack',
    year: 'Resume',
    status: 'Listed on resume',
    summary:
      'Full-stack meeting scheduling, agenda tracking, and follow-up management application with Node.js REST APIs persisted in PostgreSQL.',
    stack: ['Next.js', 'Node.js', 'JavaScript', 'PostgreSQL'],
    repo_url: null,
    live_url: null,
    public_repo: false,
  },
  {
    id: 'eventifyyy',
    title: 'EventiFyyy',
    category: 'Full-Stack',
    year: '2026',
    status: 'Repository',
    summary:
      'Event management web application with JWT and bcryptjs authentication, an Express 5 REST API backed by MongoDB/Mongoose, and a React 19 + Vite frontend.',
    stack: ['React 19', 'Vite', 'Express 5', 'MongoDB', 'JWT', 'GSAP'],
    repo_url: 'https://github.com/rishabh392004/EventiFyyy',
    live_url: null,
    public_repo: true,
  },
  {
    id: 'algorush',
    title: 'AlgoRush',
    category: 'Full-Stack',
    year: '2026',
    status: 'Repository',
    summary:
      'Competitive coding platform foundation built with Next.js 16 App Router, Prisma 7, PostgreSQL, Docker Compose, Tailwind CSS v4, and Recharts.',
    stack: ['Next.js 16', 'Prisma 7', 'PostgreSQL', 'Docker'],
    repo_url: 'https://github.com/rishabh392004/algorush',
    live_url: null,
    public_repo: true,
  },
  {
    id: 'threadd',
    title: 'Threadd',
    category: 'Backend',
    year: '2026',
    status: 'Repository',
    summary:
      'TypeScript GraphQL backend API built with Apollo Server 5, Express 5, Prisma 7 with the PostgreSQL adapter, JWT authentication, and Docker Compose.',
    stack: ['TypeScript', 'Apollo Server 5', 'GraphQL', 'Prisma 7', 'PostgreSQL'],
    repo_url: 'https://github.com/rishabh392004/threadd',
    live_url: null,
    public_repo: true,
  },
  {
    id: 'eco-reclaim',
    title: 'Eco-Reclaim',
    category: 'Full-Stack',
    year: '2025',
    status: 'Repository',
    summary:
      'Sustainability-focused web application built with React, TypeScript, Vite, Tailwind CSS, shadcn-ui, and Supabase.',
    stack: ['React', 'TypeScript', 'Vite', 'Supabase'],
    repo_url: 'https://github.com/rishabh392004/Eco-Reclaim',
    live_url: null,
    public_repo: true,
  },
];

export const achievementsPayload = {
  achievements: [
    {
      title: 'Smart India Hackathon (SIH) Internal Round',
      detail: 'Cleared the college-level internal round competing among 250 teams.',
      reference: 'https://agri-bharat-pgpc.vercel.app',
    },
    {
      title: '330+ DSA Problems Solved (Resume) · Live stats on /api/leetcode',
      detail: 'Consistent problem solving across data structures and algorithms on LeetCode.',
      reference: 'https://leetcode.com/u/rishabhgupta39/',
    },
  ],
  responsibility: [
    {
      role: 'Training and Placement (TnP) Coordinator',
      organization: 'Ajay Kumar Garg Engineering College',
      location: 'Ghaziabad',
      detail: 'Coordinates training and placement activities between students and the college placement cell.',
    },
  ],
  education: [
    {
      institution: 'Ajay Kumar Garg Engineering College',
      degree: 'B.Tech, Information Technology',
      period: '2024–2028',
      score: 'CGPA 8.1 / 10',
      location: 'Ghaziabad',
    },
    {
      institution: 'Tathagat Gyansthali Senior Secondary School',
      degree: 'Class XII, Science',
      period: '2023',
      score: '87%',
      location: 'Banda',
    },
  ],
};
