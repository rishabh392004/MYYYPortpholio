import krishiScreenshot from '../assets/images/real_krishi_darpan.png';
import hybridScreenshot from '../assets/images/real_hybrid_llm.png';

export const projectCategories = ['All', 'Full-Stack', 'AI / ML', 'Backend'];

export const featuredProjects = [
  {
    id: 'krishi-darpan',
    title: 'Krishi Darpan (AgriBharat)',
    year: '2026',
    category: 'AI / ML',
    badge: 'Project Lead · SIH',
    description:
      'Led development of an AI-powered crop diagnostics platform for farmer and officer roles. Connects a FastAPI PyTorch ResNet-34 classifier with Grad-CAM heatmaps to an Express REST API secured with JWT auth, RBAC, rate limiting, and Helmet (tested with Vitest). Includes a Twilio WhatsApp webhook channel, authenticated farmer–officer messaging threads with read status, and a multilingual RAG chatbot.',
    stack: ['Node.js', 'Express.js', 'TypeScript', 'PostgreSQL', 'FastAPI', 'PyTorch', 'RAG', 'Docker', 'Vitest'],
    repoUrl: 'https://github.com/rishabh392004/Krishi-Darpan',
    liveUrl: 'https://agri-bharat-pgpc.vercel.app',
    image: krishiScreenshot,
    imageAlt: 'Screenshot of the live Krishi Darpan web application showing crop scanning and AI advisory options.',
  },
  {
    id: 'hybrid-llm',
    title: 'HybridLLM (ForeCombine)',
    year: '2026',
    category: 'AI / ML',
    badge: 'Live Demo',
    description:
      'Adaptive forecast blending platform integrating a trained PyTorch blending pipeline (best_blending_unet.pt), seasonal skill/weight calculation, and alert acknowledgment workflows. Uses FastAPI, SQLAlchemy with Alembic migrations, Redis caching with graceful PostgreSQL fallback, and Docker Compose healthchecks.',
    stack: ['FastAPI', 'PostgreSQL', 'Redis', 'React', 'TypeScript', 'Docker'],
    repoUrl: 'https://github.com/rishabh392004/HybridLLM',
    liveUrl: 'https://hybrid-llm.vercel.app',
    image: hybridScreenshot,
    imageAlt: 'Screenshot of the live ForeCombine (HybridLLM) weather blending map dashboard showing Konkan and Goa rainfall forecasts.',
  },
];

export const additionalProjects = [
  {
    id: 'meeting-assistant',
    title: 'Meeting Assistant Application',
    year: 'Resume',
    category: 'Full-Stack',
    description:
      'Full-stack application covering meeting scheduling, agenda tracking, and follow-up management. Built Node.js REST API endpoints for meetings, agenda items, and follow-up tasks persisted in PostgreSQL across sessions.',
    stack: ['Next.js', 'Node.js', 'JavaScript', 'PostgreSQL'],
    repoUrl: null,
    liveUrl: null,
  },
  {
    id: 'eventifyyy',
    title: 'EventiFyyy',
    year: '2026',
    category: 'Full-Stack',
    description:
      'Full-stack event management web application with JWT and bcryptjs authentication, an Express 5 REST API backed by MongoDB/Mongoose, and a React 19 + Vite frontend using React Router 7 and GSAP motion.',
    stack: ['React 19', 'Vite', 'Express 5', 'MongoDB', 'JWT', 'GSAP'],
    repoUrl: 'https://github.com/rishabh392004/EventiFyyy',
    liveUrl: null,
  },
  {
    id: 'algorush',
    title: 'AlgoRush',
    year: '2026',
    category: 'Full-Stack',
    description:
      'Competitive coding platform foundation built with Next.js 16 App Router, Prisma 7, PostgreSQL, Docker Compose, Tailwind CSS v4, Radix UI, shadcn components, and Recharts.',
    stack: ['Next.js 16', 'Prisma 7', 'PostgreSQL', 'Docker'],
    repoUrl: 'https://github.com/rishabh392004/algorush',
    liveUrl: null,
  },
  {
    id: 'threadd',
    title: 'Threadd',
    year: '2026',
    category: 'Backend',
    description:
      'TypeScript GraphQL backend API built with Apollo Server 5, Express 5, Prisma 7 with the PostgreSQL adapter, JWT authentication, and Docker Compose.',
    stack: ['TypeScript', 'Apollo Server 5', 'GraphQL', 'Prisma 7', 'PostgreSQL'],
    repoUrl: 'https://github.com/rishabh392004/threadd',
    liveUrl: null,
  },
  {
    id: 'eco-reclaim',
    title: 'Eco-Reclaim',
    year: '2025',
    category: 'Full-Stack',
    description:
      'Sustainability-focused web application built with React, TypeScript, Vite, Tailwind CSS, shadcn-ui, and Supabase.',
    stack: ['React', 'TypeScript', 'Vite', 'Supabase'],
    repoUrl: 'https://github.com/rishabh392004/Eco-Reclaim',
    liveUrl: null,
  },
];

export const allProjects = [...featuredProjects, ...additionalProjects];
