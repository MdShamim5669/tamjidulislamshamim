// Instant fallback & cache seed from live PostgreSQL database
// Guarantees 0ms initial render even during Render free-tier cold starts

export interface ProjectItem {
  id: string;
  title: string;
  slug?: string;
  category?: string;
  subtitle?: string;
  description?: string;
  detailedText?: string | null;
  liveUrl?: string | null;
  clientUrl?: string | null;
  serverUrl?: string | null;
  githubUrl?: string | null;
  imageUrl?: string;
  image?: string;
  techStack?: string[];
  featured?: boolean;
  orderIndex?: number;
  number?: string;
  createdAt?: string;
}

export interface CourseItem {
  id: string;
  title: string;
  slug?: string;
  platform?: string;
  courseUrl?: string;
  liveUrl?: string;
  clientUrl?: string | null;
  serverUrl?: string | null;
  rating?: number;
  studentsCount?: number;
  students?: string;
  description?: string;
  topics?: string[];
  bannerUrl?: string;
  imageUrl?: string;
  featured?: boolean;
  orderIndex?: number;
  number?: string;
  createdAt?: string;
}

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: "ec72021a-3d73-4f88-bc06-29388f81ed0c",
    title: "SaFus Restaurant",
    slug: "safus-restaurant",
    category: "Full-Stack Web Application",
    subtitle: "Enterprise Food Service & Dining Platform",
    description: "Designed and developed a full-stack restaurant platform featuring dual payment gateways (Stripe & SSLCommerz), online table reservations, dynamic food ordering, and role-based administrative dashboards.",
    liveUrl: "https://safus-restaurent.web.app",
    clientUrl: "https://github.com/MdShamim5669/SaFus-Restaurent-Client",
    serverUrl: "https://safus-restaurent-server.onrender.com",
    githubUrl: "https://github.com/MdShamim5669/SaFus-Restaurent-Server",
    imageUrl: "https://res.cloudinary.com/shamcloud/image/upload/v1786214532/samim_portfolio/cbfuaw7qewh04w544y3u.png",
    techStack: ["React.js", "Node.js", "Express.js", "MongoDB", "Stripe API", "SSLCommerz", "Tailwind CSS"],
    featured: true,
    orderIndex: 0,
    number: "01",
    createdAt: "2026-08-26T18:41:27.469Z"
  },
  {
    id: "277e928a-78b7-4b7d-b2a8-1a5c68ee8a5a",
    title: "CarDoctor Pro",
    slug: "cardoctor-pro",
    category: "Full-Stack Automotive Service Suite",
    subtitle: "Automotive Service & Booking Engine",
    description: "Full-stack automotive service booking platform with real-time checkout, secure authentication, JWT token handling, dynamic order management, and custom service scheduling.",
    liveUrl: "https://car-doctor-6fa23.web.app",
    clientUrl: "https://github.com/MdShamim5669/Car-Doctor-Pro-Client",
    serverUrl: "https://car-doctor-server-mu.vercel.app",
    githubUrl: "https://github.com/MdShamim5669/Car-Doctor-Pro-Server",
    imageUrl: "https://res.cloudinary.com/shamcloud/image/upload/v1786214815/samim_portfolio/wuh8d7sfxzojq1tux54a.png",
    techStack: ["React.js", "Node.js", "Express.js", "MongoDB", "Firebase Auth", "JWT", "Tailwind CSS"],
    featured: true,
    orderIndex: 0,
    number: "02",
    createdAt: "2026-08-26T18:46:17.067Z"
  },
  {
    id: "900aeda8-233e-49d4-88ae-93c5a692a963",
    title: "ParCelGo",
    slug: "parcelgo",
    category: "Full-Stack Logistics Platform",
    subtitle: "Real-time Courier & Dispatch Infrastructure",
    description: "Designed and developed an end-to-end courier and parcel delivery platform with automated parcel booking, fare calculation, real-time tracking using Google Maps API, and role-based access control.",
    liveUrl: "https://percelgo-243af.web.app",
    clientUrl: "https://github.com/MdShamim5669/ParCelGo-Client",
    serverUrl: "https://percelgo-server.onrender.com",
    githubUrl: "https://github.com/MdShamim5669/PercelGo-Server",
    imageUrl: "https://res.cloudinary.com/shamcloud/image/upload/v1786216965/samim_portfolio/nedwrqoqxowyj98kkzsq.png",
    techStack: ["React.js", "Node.js", "TypeScript", "Express.js", "MongoDB", "Google Maps API", "TanStack Query"],
    featured: true,
    orderIndex: 1,
    number: "03",
    createdAt: "2026-08-26T20:18:29.320Z"
  },
  {
    id: "3e58fa2c-9828-4444-a6fc-629fbf98a287",
    title: "EduManage LMS",
    slug: "edumanage-lms",
    category: "Full-Stack EdTech Platform",
    subtitle: "Academy Management & Learning System",
    description: "Multi-tenant learning management system with course progression tracking, interactive video player, instructor payout analytics, and Stripe payment gateway.",
    liveUrl: "https://percelgo-243af.web.app",
    clientUrl: "https://github.com/MdShamim5669",
    serverUrl: "https://animated-portfolio-server.onrender.com",
    githubUrl: "https://github.com/MdShamim5669",
    imageUrl: "https://res.cloudinary.com/shamcloud/image/upload/v1786214532/samim_portfolio/cbfuaw7qewh04w544y3u.png",
    techStack: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS", "Stripe API"],
    featured: false,
    orderIndex: 2,
    number: "04",
    createdAt: "2026-09-01T10:00:00.000Z"
  },
  {
    id: "f1a2b3c4-d5e6-47a8-9b0c-1d2e3f4a5b6c",
    title: "Autonomous Agent Ops",
    slug: "autonomous-agent-ops",
    category: "AI & Autonomous Agents",
    subtitle: "Multi-Agent Workflow Orchestration",
    description: "Autonomous agent execution harness capable of self-healing task runs, LLM tool dispatching, code generation verification, and distributed execution telemetry.",
    liveUrl: "https://github.com/MdShamim5669",
    clientUrl: "https://github.com/MdShamim5669",
    serverUrl: "https://animated-portfolio-server.onrender.com",
    githubUrl: "https://github.com/MdShamim5669",
    imageUrl: "https://res.cloudinary.com/shamcloud/image/upload/v1786214815/samim_portfolio/wuh8d7sfxzojq1tux54a.png",
    techStack: ["Python", "FastAPI", "LangChain", "Claude API", "Redis", "Docker"],
    featured: true,
    orderIndex: 3,
    number: "05",
    createdAt: "2026-09-02T12:00:00.000Z"
  }
];

export const INITIAL_COURSES: CourseItem[] = [
  {
    id: "cb437395-36e2-4cfe-8416-1fc52eb590b7",
    title: "Salary Negotiation for Immigrants: H-1B, Green Card & U.S",
    slug: "salary-negotiation-for-immigrants-h-1b-green-card-u-s",
    platform: "Udemy Masterclass",
    courseUrl: "https://www.udemy.com/course/salary-negotiation-for-immigrants-h-1b-green-card-us/?couponCode=KEEPLEARNING",
    rating: 4.9,
    studentsCount: 1500,
    students: "1500+ STUDENTS",
    description: "Identify exactly when negotiation leverage shifts to your side and how to use it before accepting any job offer.\nDecode all five compensation levers — base, bonus, equity, sign-on, and relocation — and negotiate each one effectively.\nApply the Anchor Strategy to set your salary range first and control the entire conversation.",
    topics: [
      "Use market data & AI tools to increase compensation",
      "Decode all 5 compensation levers",
      "Master high-leverage negotiation scripts"
    ],
    bannerUrl: "https://res.cloudinary.com/shamcloud/image/upload/v1786223736/samim_portfolio/zamxqvahkwgskc3mwtnd.jpg",
    featured: true,
    orderIndex: 0,
    number: "01.",
    createdAt: "2026-08-27T03:42:30.756Z"
  },
  {
    id: "6e13f24b-7220-4737-8db7-49ab559ad555",
    title: "7 Days Claude Bootcamp: The Prompt Engineering Blueprint",
    slug: "7-days-claude-bootcamp-the-prompt-engineering-blueprint",
    platform: "Udemy Masterclass",
    courseUrl: "https://www.udemy.com/course/7-days-claude-bootcamp-the-prompt-engineering-blueprint/?couponCode=KEEPLEARNING",
    rating: 4.9,
    studentsCount: 1500,
    students: "1500+ STUDENTS",
    description: "Apply the RCTFC framework to write structured Claude prompts that produce consistent, professional-grade results.\nBuild system prompts defining role, tone, format, and constraints.\nTrigger Claude's extended thinking mode for complex analysis and multi-step agentic workflows.",
    topics: [
      "RCTFC framework for structured prompt architecture",
      "System prompt engineering & operator layers",
      "XML tag structuring and thinking mode control"
    ],
    bannerUrl: "https://res.cloudinary.com/shamcloud/image/upload/v1786224445/samim_portfolio/j3xv4flnnw5xjb8sjimx.jpg",
    featured: true,
    orderIndex: 1,
    number: "02.",
    createdAt: "2026-08-27T03:55:47.682Z"
  },
  {
    id: "c19251c4-1b39-46d1-84fd-5d56c1e641c3",
    title: "AI Agents: From Foundations to Enterprise Systems",
    slug: "ai-agents-from-foundations-to-enterprise-systems",
    platform: "Udemy Masterclass",
    courseUrl: "https://www.udemy.com/course/ai-agents-from-foundations-to-enterprise-systems/?couponCode=KEEPLEARNING",
    rating: 4.9,
    studentsCount: 1500,
    students: "1500+ STUDENTS",
    description: "Design and implement single-agent and multi-agent AI systems using modern agent architectures.\nBuild AI agents with memory, planning, reasoning, and tool-calling capabilities.\nDeploy retrieval-augmented, data-driven, and multi-modal AI agents for real-world enterprise production.",
    topics: [
      "Autonomous tool-calling and planning loops",
      "Stateful memory and vector knowledge retrieval",
      "Enterprise agent orchestration and telemetry"
    ],
    bannerUrl: "https://res.cloudinary.com/shamcloud/image/upload/v1786224577/samim_portfolio/ckia9nv9uxrksaraeqh0.jpg",
    featured: true,
    orderIndex: 2,
    number: "03.",
    createdAt: "2026-08-27T03:57:22.481Z"
  },
  {
    id: "f94d0e81-a44e-4b78-9b29-c44bd652b067",
    title: "Python for AI Masterclass in 5 Days",
    slug: "python-for-ai-masterclass-in-5-days",
    platform: "Udemy Masterclass",
    courseUrl: "https://www.udemy.com/course/python-for-ai-masterclass-build-real-ai-apps-in-5-days/?couponCode=KEEPLEARNING",
    rating: 4.9,
    studentsCount: 1500,
    students: "1500+ STUDENTS",
    description: "Set up a professional Python AI development environment with VS Code, Jupyter, and virtual environments.\nBuild and train neural networks from scratch in PyTorch — including the full training loop, loss functions, and optimizers.",
    topics: [
      "NumPy matrix computation & tensor pipelines",
      "PyTorch neural network training from scratch",
      "Connecting LLM APIs and building AI services"
    ],
    bannerUrl: "https://res.cloudinary.com/shamcloud/image/upload/v1786223924/samim_portfolio/fdcuvj4rxixdaztwz7xk.jpg",
    featured: false,
    orderIndex: 3,
    number: "04.",
    createdAt: "2026-08-27T12:32:57.169Z"
  },
  {
    id: "247b1c19-51df-46ea-9a4b-98858f5f532d",
    title: "Advanced Prompt Engineering & LLM Systems",
    slug: "advanced-prompt-engineering-and-llm-systems",
    platform: "Udemy Masterclass",
    courseUrl: "https://www.udemy.com/course/7-days-claude-bootcamp-the-prompt-engineering-blueprint/?couponCode=KEEPLEARNING",
    rating: 4.9,
    studentsCount: 1500,
    students: "1500+ STUDENTS",
    description: "Master production-grade prompts, zero-shot and few-shot reasoning, synthetic data generation, and guardrailed system prompt construction for enterprise LLM applications.",
    topics: [
      "Production-grade prompt architectures",
      "Structured output validation with JSON & XML",
      "Benchmarking & prompt evaluation pipelines"
    ],
    bannerUrl: "https://res.cloudinary.com/shamcloud/image/upload/v1786224445/samim_portfolio/j3xv4flnnw5xjb8sjimx.jpg",
    featured: false,
    orderIndex: 4,
    number: "05.",
    createdAt: "2026-08-27T12:34:21.505Z"
  }
];
