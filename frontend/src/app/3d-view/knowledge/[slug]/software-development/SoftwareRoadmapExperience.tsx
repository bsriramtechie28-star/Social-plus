"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpenCheck,
  BrainCircuit,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Code2,
  Database,
  FileCheck2,
  GitBranch,
  Layers3,
  Lightbulb,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Rocket,
  Send,
  Server,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Target,
  Trophy,
  UploadCloud,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { api } from "@/lib/api";
import { getBookCoverUrl, getProductImageUrl, handleProductImageError } from "@/lib/storefront-media";
import type { Book, Product } from "@/lib/types";

type RoadmapStep = {
  title: string;
  eyebrow: string;
  focus: string;
  checkpoint: string;
  project: string;
  tools: string[];
  color: string;
  icon: LucideIcon;
};

type ResumeSignal = {
  id: string;
  label: string;
  description: string;
  weight: number;
  requiredMatches: number;
  keywords: string[];
  recommendations: string[];
  focusTechnologies: string[];
};

type ResumeFitResult = {
  score: number;
  title: string;
  summary: string;
  startingPoint: string;
  scannedWords: number;
  matchedTerms: string[];
  strengths: string[];
  nextMoves: string[];
  focusTechnologies: string[];
  color: string;
};

type ProductRecommendation = {
  title: string;
  kicker: string;
  description: string;
  priceGuide: string;
  features: string[];
  image: string;
  background: string;
};

type BookRecommendation = {
  title: string;
  author: string;
  kicker: string;
  description: string;
  priceGuide: string;
  step: string;
  coverBackground: string;
  coverAccent: string;
  coverText: string;
};

type IntroFeature = {
  title: string;
  description: string;
  metric: string;
  icon: LucideIcon;
  color: string;
};

type RoleTrack = {
  title: string;
  suitedFor: string;
  description: string;
  skills: string[];
  proof: string;
  icon: LucideIcon;
  color: string;
};

type CompanyCategory = {
  title: string;
  description: string;
  examples: string[];
  advantage: string;
};

type ProjectLab = {
  title: string;
  level: string;
  description: string;
  deliverables: string[];
  skills: string[];
};

type QuizQuestion = {
  question: string;
  answers: Array<{
    label: string;
    correct: boolean;
    feedback: string;
  }>;
};

type SoftwareAssistantMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
  relatedTopics?: string[];
  suggestedQuestions?: string[];
};

type SoftwareAssistantResponse = {
  answer?: string;
  relatedTopics?: string[];
  suggestedQuestions?: string[];
  error?: string;
};

function buildBalancedProductPreview(products: Product[], targetCount: number) {
  const byCategory = new Map<string, Product[]>();
  for (const product of products) {
    const bucket = byCategory.get(product.category) || [];
    bucket.push(product);
    byCategory.set(product.category, bucket);
  }

  const categories = Array.from(byCategory.keys());
  const preview: Product[] = [];
  let cursor = 0;

  while (preview.length < targetCount && categories.some((category) => (byCategory.get(category) || []).length > 0)) {
    const category = categories[cursor % categories.length];
    const bucket = byCategory.get(category);
    if (bucket && bucket.length > 0) {
      const next = bucket.shift();
      if (next) preview.push(next);
    }
    cursor += 1;
  }

  return preview;
}

const softwareAssistantStarters = [
  "What should I learn first for software engineering?",
  "Explain data structures and algorithms like I am a beginner.",
  "What project should I build for my software engineering portfolio?",
  "How do frontend, backend, API, and database fit together?",
  "How should I prepare for a software engineering interview?",
];

const roadmapSteps: RoadmapStep[] = [
  {
    title: "Learn programming fundamentals",
    eyebrow: "Syntax, loops, functions",
    focus: "Build comfort with variables, control flow, functions, debugging, and small command-line programs.",
    checkpoint: "You can explain your own code and fix simple bugs without guessing.",
    project: "Create a calculator, quiz app, or habit tracker with clean input and output states.",
    tools: ["Python or JavaScript", "VS Code", "Terminal"],
    color: "37, 99, 235",
    icon: Code2,
  },
  {
    title: "Build strong data structures and algorithms",
    eyebrow: "Problem solving",
    focus: "Practice arrays, strings, hash maps, stacks, queues, recursion, sorting, and Big O tradeoffs.",
    checkpoint: "You can choose a useful structure before writing the solution.",
    project: "Make a searchable contact book, leaderboard, or task sorter with measured runtime notes.",
    tools: ["Arrays", "Maps", "Big O"],
    color: "14, 165, 233",
    icon: BrainCircuit,
  },
  {
    title: "Master object-oriented programming",
    eyebrow: "Design basics",
    focus: "Use classes, composition, inheritance, interfaces, and clear module boundaries to shape larger code.",
    checkpoint: "You can split behavior into objects without making everything depend on everything else.",
    project: "Build a small library, inventory, or banking simulator with tests around the core models.",
    tools: ["Classes", "Modules", "Tests"],
    color: "124, 58, 237",
    icon: Layers3,
  },
  {
    title: "Practice Git, testing, and clean code",
    eyebrow: "Team-ready habits",
    focus: "Make small commits, write readable names, test the risky parts, and refactor without changing behavior.",
    checkpoint: "Your work can be reviewed from a pull request and reproduced from a fresh checkout.",
    project: "Take one earlier project and add branches, unit tests, formatting, and a useful README.",
    tools: ["Git", "Unit tests", "Code review"],
    color: "22, 163, 74",
    icon: GitBranch,
  },
  {
    title: "Build real frontend, backend, and API projects",
    eyebrow: "Full-stack practice",
    focus: "Connect UI state, API routes, validation, authentication, and data persistence into real workflows.",
    checkpoint: "You can trace a user action from the browser through the backend and back again.",
    project: "Ship a notes app, book tracker, or social feed with authentication and CRUD screens.",
    tools: ["React", "FastAPI", "REST"],
    color: "245, 158, 11",
    icon: Server,
  },
  {
    title: "Learn databases and system design basics",
    eyebrow: "Scaling mindset",
    focus: "Model data, write queries, add indexes, understand caching, queues, logs, and failure modes.",
    checkpoint: "You can describe why your schema and API shape fit the product.",
    project: "Add search, pagination, database migrations, and a simple architecture diagram to a project.",
    tools: ["SQL", "Indexes", "Caching"],
    color: "20, 184, 166",
    icon: Database,
  },
  {
    title: "Prepare a portfolio, resume, and interviews",
    eyebrow: "Career launch",
    focus: "Turn projects into proof: concise case studies, deployed links, GitHub repos, and interview practice.",
    checkpoint: "A reviewer can understand your impact in under two minutes.",
    project: "Publish a portfolio with three polished projects, measurable notes, and a resume-ready story.",
    tools: ["Portfolio", "Resume", "Mock interviews"],
    color: "225, 29, 72",
    icon: BriefcaseBusiness,
  },
];

const introFeatures: IntroFeature[] = [
  {
    title: "Build products people can use",
    description: "Software engineers turn ideas into apps, services, workflows, and tools that solve real problems.",
    metric: "Product thinking",
    icon: Rocket,
    color: "37, 99, 235",
  },
  {
    title: "Design systems that keep working",
    description: "Beyond writing code, engineers plan data, APIs, reliability, testing, security, and long-term maintainability.",
    metric: "Engineering depth",
    icon: Server,
    color: "20, 184, 166",
  },
  {
    title: "Create a career with many doors",
    description: "The same foundation can lead to frontend, backend, full-stack, cloud, data, mobile, QA, or security-focused roles.",
    metric: "Role flexibility",
    icon: BriefcaseBusiness,
    color: "124, 58, 237",
  },
];

const roleTracks: RoleTrack[] = [
  {
    title: "Frontend Engineer",
    suitedFor: "Visual builders who care about user experience.",
    description: "Builds interfaces, design systems, dashboards, forms, interactive flows, and accessible web experiences.",
    skills: ["HTML/CSS", "JavaScript", "TypeScript", "React", "State management", "Accessibility"],
    proof: "Ship a responsive web app with clean loading, empty, error, and mobile states.",
    icon: Code2,
    color: "37, 99, 235",
  },
  {
    title: "Backend Engineer",
    suitedFor: "System thinkers who like APIs, data flow, and business logic.",
    description: "Builds APIs, authentication, permissions, background jobs, database models, and server-side workflows.",
    skills: ["Python or Node.js", "REST APIs", "SQL", "Auth", "Validation", "Caching basics"],
    proof: "Create an API with login, CRUD, pagination, validation, and tests.",
    icon: Server,
    color: "245, 158, 11",
  },
  {
    title: "Full-Stack Engineer",
    suitedFor: "People who enjoy connecting product screens to real backend behavior.",
    description: "Owns features end to end, from UI state and API calls to data modeling, deployment, and release fixes.",
    skills: ["React", "FastAPI or Express", "PostgreSQL", "Git", "Testing", "Deployment"],
    proof: "Build a deployed product with frontend, backend, database, auth, and a public README.",
    icon: Layers3,
    color: "124, 58, 237",
  },
  {
    title: "DevOps or SRE Engineer",
    suitedFor: "Builders who like reliability, automation, and deployment systems.",
    description: "Improves how software is shipped, monitored, scaled, recovered, and kept healthy in production.",
    skills: ["Linux", "Docker", "CI/CD", "Cloud", "Monitoring", "Incident basics"],
    proof: "Containerize an app, automate deploys, and document logs, health checks, and rollback steps.",
    icon: GitBranch,
    color: "22, 163, 74",
  },
  {
    title: "QA Automation Engineer",
    suitedFor: "Detail-oriented engineers who like product quality and edge cases.",
    description: "Writes automated tests, catches regressions, validates workflows, and strengthens release confidence.",
    skills: ["Test planning", "Unit tests", "Integration tests", "Playwright", "Bug reports", "CI"],
    proof: "Add a test suite to a real app and document bugs found, fixed, and prevented.",
    icon: CheckCircle2,
    color: "14, 165, 233",
  },
  {
    title: "Data or Platform Engineer",
    suitedFor: "People who like data pipelines, storage, and internal tools.",
    description: "Builds reliable data movement, internal services, analytics foundations, and developer platforms.",
    skills: ["SQL", "Python", "ETL basics", "APIs", "Queues", "Data modeling"],
    proof: "Create a project that imports, cleans, stores, searches, and visualizes real data.",
    icon: Database,
    color: "20, 184, 166",
  },
];

const companyCategories: CompanyCategory[] = [
  {
    title: "Large technology companies",
    description: "Teams building consumer products, cloud services, developer tools, devices, ads, maps, AI, and platforms.",
    examples: ["Apple", "Microsoft", "Google", "Amazon", "Meta", "Netflix"],
    advantage: "They value strong fundamentals, clear problem solving, and scalable project thinking.",
  },
  {
    title: "Product startups and SaaS companies",
    description: "Smaller teams where engineers often build features across frontend, backend, data, and deployment.",
    examples: ["Stripe", "Figma", "Notion", "Canva", "Shopify", "Datadog"],
    advantage: "They reward shipped projects, speed, ownership, and the ability to learn new tools quickly.",
  },
  {
    title: "Enterprise, finance, and healthcare",
    description: "Organizations that need secure systems, internal platforms, workflow automation, and data-heavy applications.",
    examples: ["JPMorgan Chase", "Capital One", "UnitedHealth Group", "Salesforce", "Adobe", "Oracle"],
    advantage: "They care about reliability, teamwork, documentation, APIs, databases, and maintainable code.",
  },
  {
    title: "Local companies, agencies, and government",
    description: "Practical software roles building websites, portals, automations, reporting systems, and internal operations tools.",
    examples: ["Digital agencies", "Universities", "City/state teams", "Retail", "Logistics", "Consulting firms"],
    advantage: "They can be strong entry points when your portfolio proves you can solve real business problems.",
  },
];

const projectLabs: ProjectLab[] = [
  {
    title: "Personal portfolio plus project case studies",
    level: "Starter proof",
    description: "A clean portfolio that explains who you are, what you built, and how each project works.",
    deliverables: ["Live portfolio", "Three case studies", "GitHub links", "Resume-ready project bullets"],
    skills: ["HTML/CSS", "React", "Writing", "Deployment"],
  },
  {
    title: "Full-stack task or notes product",
    level: "Core engineer proof",
    description: "A real app with authentication, CRUD, validation, saved data, and polished user states.",
    deliverables: ["Login flow", "REST API", "Database schema", "Tests", "Public README"],
    skills: ["React", "FastAPI or Node.js", "SQL", "Auth", "Testing"],
  },
  {
    title: "Data dashboard with search and charts",
    level: "Data and product proof",
    description: "Import a dataset, clean it, store it, and help users explore it with filters and useful visual summaries.",
    deliverables: ["Data importer", "Search/filter UI", "Charts", "Pagination", "Query notes"],
    skills: ["Python", "SQL", "APIs", "Data modeling", "UI state"],
  },
  {
    title: "Deployment and reliability upgrade",
    level: "Production-readiness proof",
    description: "Take an existing app and make it easier to run, test, monitor, deploy, and recover.",
    deliverables: ["Docker setup", "CI workflow", "Health check", "Error states", "Deployment notes"],
    skills: ["Docker", "GitHub Actions", "Linux", "Logging", "Cloud basics"],
  },
];

const quizQuestions: QuizQuestion[] = [
  {
    question: "Which project is strongest for an entry-level software engineering portfolio?",
    answers: [
      {
        label: "A deployed app with source code, README, auth, data storage, and tested core behavior.",
        correct: true,
        feedback: "Correct. Recruiters and reviewers need proof they can run, inspect, and understand.",
      },
      {
        label: "A screenshot gallery with no code link or explanation.",
        correct: false,
        feedback: "Screenshots help, but software roles need inspectable code and a clear technical story.",
      },
      {
        label: "A list of tools copied from job descriptions.",
        correct: false,
        feedback: "Tool lists are weaker than proof that you used those tools to solve a problem.",
      },
    ],
  },
  {
    question: "What should a strong software engineering resume bullet usually include?",
    answers: [
      {
        label: "Action, technology, scope, and measurable result where possible.",
        correct: true,
        feedback: "Correct. A strong bullet tells what you did, how you did it, and why it mattered.",
      },
      {
        label: "Only the project name and the class where it was assigned.",
        correct: false,
        feedback: "That gives context, but not enough evidence of engineering skill or ownership.",
      },
      {
        label: "A long paragraph explaining every line of code.",
        correct: false,
        feedback: "Recruiters scan quickly. Concise, outcome-based bullets work better.",
      },
    ],
  },
  {
    question: "Which skill group supports nearly every software engineering role?",
    answers: [
      {
        label: "Git, debugging, testing, data structures, and clear communication.",
        correct: true,
        feedback: "Correct. These habits travel across frontend, backend, full-stack, QA, and platform roles.",
      },
      {
        label: "Only one UI library, with no fundamentals.",
        correct: false,
        feedback: "Frameworks matter, but fundamentals keep you adaptable when tools change.",
      },
      {
        label: "Only memorizing interview answers.",
        correct: false,
        feedback: "Interview practice helps, but real skill comes from building, testing, and explaining projects.",
      },
    ],
  },
];

const resumeSignals: ResumeSignal[] = [
  {
    id: "fundamentals",
    label: "Programming languages and fundamentals",
    description: "Languages, coding fundamentals, or object-oriented programming",
    weight: 16,
    requiredMatches: 4,
    keywords: [
      "python",
      "javascript",
      "typescript",
      "java",
      "c++",
      "c#",
      "go",
      "rust",
      "php",
      "ruby",
      "swift",
      "kotlin",
      "programming",
      "coding",
      "software development",
      "object oriented",
      "oop",
      "debugging",
    ],
    recommendations: [
      "Add a dedicated skills section with your strongest programming languages first.",
      "Mention coursework or projects that prove you can write and debug code independently.",
    ],
    focusTechnologies: ["Python or JavaScript", "TypeScript", "Object-oriented programming"],
  },
  {
    id: "computer-science",
    label: "Computer science problem solving",
    description: "Data structures, algorithms, complexity, and problem-solving practice",
    weight: 12,
    requiredMatches: 3,
    keywords: [
      "data structures",
      "algorithms",
      "big o",
      "complexity",
      "recursion",
      "array",
      "arrays",
      "hash map",
      "linked list",
      "tree",
      "graph",
      "sorting",
      "leetcode",
      "problem solving",
    ],
    recommendations: [
      "Add one bullet showing algorithmic thinking, performance improvement, or data-structure choice.",
      "Practice common data structures and include a project where the choice matters.",
    ],
    focusTechnologies: ["Data structures", "Algorithms", "Big O analysis"],
  },
  {
    id: "frontend",
    label: "Frontend and web development",
    description: "UI work, web apps, responsive design, or modern frontend frameworks",
    weight: 12,
    requiredMatches: 4,
    keywords: [
      "react",
      "next.js",
      "nextjs",
      "vue",
      "angular",
      "html",
      "css",
      "tailwind",
      "frontend",
      "front end",
      "ui",
      "responsive",
      "component",
      "state management",
      "accessibility",
    ],
    recommendations: [
      "Build or polish one frontend project with responsive screens and clear UI state.",
      "List frontend frameworks, styling tools, and deployed links where recruiters can verify the work.",
    ],
    focusTechnologies: ["React", "Next.js", "HTML/CSS", "Responsive UI"],
  },
  {
    id: "backend",
    label: "Backend, APIs, and services",
    description: "Server-side code, API routes, authentication, and service design",
    weight: 14,
    requiredMatches: 4,
    keywords: [
      "api",
      "apis",
      "rest",
      "graphql",
      "backend",
      "back end",
      "server",
      "node",
      "express",
      "fastapi",
      "django",
      "flask",
      "spring",
      "authentication",
      "authorization",
      "microservices",
      "endpoint",
    ],
    recommendations: [
      "Add backend project bullets that explain the API, validation, authentication, and data flow.",
      "Show at least one service that connects a frontend, API, and database.",
    ],
    focusTechnologies: ["REST APIs", "Node.js or FastAPI", "Authentication", "Service design"],
  },
  {
    id: "databases",
    label: "Databases and data modeling",
    description: "SQL, NoSQL, schemas, queries, indexes, and persistence",
    weight: 12,
    requiredMatches: 3,
    keywords: [
      "sql",
      "postgresql",
      "postgres",
      "mysql",
      "mongodb",
      "sqlite",
      "database",
      "databases",
      "schema",
      "query",
      "queries",
      "index",
      "indexes",
      "orm",
      "prisma",
      "sqlalchemy",
    ],
    recommendations: [
      "Add database details such as schema design, query optimization, migrations, or indexing.",
      "Practice SQL and include a project that stores, searches, and paginates real data.",
    ],
    focusTechnologies: ["SQL", "PostgreSQL", "Database design", "Indexes"],
  },
  {
    id: "quality",
    label: "Git, testing, and code quality",
    description: "Version control, tests, debugging, CI, code review, and clean code habits",
    weight: 12,
    requiredMatches: 4,
    keywords: [
      "git",
      "github",
      "version control",
      "pull request",
      "code review",
      "unit test",
      "unit tests",
      "testing",
      "jest",
      "pytest",
      "debug",
      "debugging",
      "ci/cd",
      "continuous integration",
      "lint",
    ],
    recommendations: [
      "Add GitHub links and mention tests, pull requests, or CI if you used them.",
      "Write project bullets that show how you debugged, tested, or improved code quality.",
    ],
    focusTechnologies: ["Git/GitHub", "Unit testing", "CI/CD basics", "Debugging"],
  },
  {
    id: "projects",
    label: "Projects, portfolio, and measurable impact",
    description: "Built software, shipped projects, deployed apps, and quantified outcomes",
    weight: 14,
    requiredMatches: 4,
    keywords: [
      "project",
      "projects",
      "portfolio",
      "built",
      "developed",
      "implemented",
      "created",
      "designed",
      "deployed",
      "launched",
      "optimized",
      "improved",
      "reduced",
      "increased",
      "users",
      "metrics",
      "github",
    ],
    recommendations: [
      "Rewrite project bullets with action, technology, result, and measurable impact.",
      "Add deployed links, GitHub repositories, and short project summaries recruiters can scan quickly.",
    ],
    focusTechnologies: ["Portfolio projects", "Deployment", "GitHub README writing", "Impact metrics"],
  },
  {
    id: "cloud-devops",
    label: "Deployment, cloud, and developer tooling",
    description: "Docker, cloud platforms, Linux, deployment, and operational basics",
    weight: 8,
    requiredMatches: 3,
    keywords: [
      "docker",
      "kubernetes",
      "aws",
      "azure",
      "gcp",
      "cloud",
      "linux",
      "deployment",
      "deploy",
      "vercel",
      "netlify",
      "render",
      "railway",
      "devops",
    ],
    recommendations: [
      "Deploy one full-stack project and mention the hosting platform, environment variables, and release flow.",
      "Learn Docker and basic Linux commands so your projects look closer to production work.",
    ],
    focusTechnologies: ["Docker", "Linux", "AWS or Vercel", "Deployment workflow"],
  },
];

const productRecommendations: ProductRecommendation[] = [
  {
    title: "Developer laptop",
    kicker: "The essential",
    description: "A dependable machine for coding, local databases, browser tools, and video lessons.",
    priceGuide: "$700-$1,200",
    features: ["16 GB RAM minimum", "512 GB SSD or larger", "Recent 6-core CPU"],
    image: "/generated/software-engineering-store/developer-laptop.png",
    background: "#eef5ff",
  },
  {
    title: "24-27 inch IPS monitor",
    kicker: "More room to think",
    description: "Keep code, documentation, and output visible together without constantly switching windows.",
    priceGuide: "$130-$250",
    features: ["1080p or 1440p", "IPS panel", "Height-adjustable stand"],
    image: "/generated/software-engineering-store/developer-monitor.png",
    background: "#edf8f4",
  },
  {
    title: "Comfortable keyboard and mouse",
    kicker: "For the long sessions",
    description: "Comfortable input devices help when coding, debugging, and writing documentation.",
    priceGuide: "$50-$150",
    features: ["Comfortable key feel", "Reliable connection", "Ergonomic mouse shape"],
    image: "/generated/software-engineering-store/developer-keyboard-mouse.png",
    background: "#f4f0ff",
  },
  {
    title: "Portable SSD or backup drive",
    kicker: "Protect the work",
    description: "Keep project backups, course files, and portfolio assets away from a single device.",
    priceGuide: "$70-$140",
    features: ["1 TB capacity", "USB-C connection", "Scheduled backup habit"],
    image: "/generated/software-engineering-store/developer-ssd.png",
    background: "#fff3ed",
  },
];

const bookRecommendations: BookRecommendation[] = [
  {
    title: "The Pragmatic Programmer",
    author: "David Thomas and Andrew Hunt",
    kicker: "Professional habits",
    description: "A practical guide to habits, tradeoffs, communication, and professional software development.",
    priceGuide: "$30-$50",
    step: "Useful from Step 1 onward",
    coverBackground: "linear-gradient(145deg, #111827 0%, #1e293b 72%, #334155 100%)",
    coverAccent: "#38bdf8",
    coverText: "#ffffff",
  },
  {
    title: "Grokking Algorithms",
    author: "Aditya Bhargava",
    kicker: "Visual problem solving",
    description: "A friendly visual introduction to common algorithms and the thinking behind them.",
    priceGuide: "$25-$45",
    step: "Best with Step 2",
    coverBackground: "linear-gradient(145deg, #f97316 0%, #fb923c 64%, #fed7aa 100%)",
    coverAccent: "#431407",
    coverText: "#431407",
  },
  {
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    kicker: "Systems thinking",
    description: "A deeper look at storage, distributed systems, reliability, and system design.",
    priceGuide: "$35-$60",
    step: "Save for Step 6",
    coverBackground: "linear-gradient(145deg, #0f766e 0%, #14b8a6 68%, #99f6e4 100%)",
    coverAccent: "#ccfbf1",
    coverText: "#ffffff",
  },
];

export function SoftwareEngineeringShopPreview() {
  const productPreviewRailRef = useRef<HTMLDivElement>(null);
  const bookPreviewRailRef = useRef<HTMLDivElement>(null);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [catalogBooks, setCatalogBooks] = useState<Book[]>([]);
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [addingProductId, setAddingProductId] = useState<number | null>(null);
  const [addedProductIds, setAddedProductIds] = useState<Set<number>>(new Set());
  const [addingBookId, setAddingBookId] = useState<number | null>(null);
  const [addedBookIds, setAddedBookIds] = useState<Set<number>>(new Set());
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadCatalog = async () => {
      setIsCatalogLoading(true);
      setCatalogError(null);

      try {
        const [products, technology, webDevelopment, cloudComputing] = await Promise.all([
          api.get<Product[]>("/products/?limit=80"),
          api.get<Book[]>("/books/?sector=technology&limit=20"),
          api.get<Book[]>("/books/?sector=web-development&limit=20"),
          api.get<Book[]>("/books/?sector=cloud-computing&limit=20"),
        ]);

        const merged = [...technology, ...webDevelopment, ...cloudComputing].filter(
          (book, index, books) => books.findIndex((candidate) => candidate.id === book.id) === index
        );

        if (!cancelled) {
          setCatalogProducts(products);
          setCatalogBooks(merged.slice(0, 12));
        }
      } catch {
        if (!cancelled) {
          setCatalogError("Unable to load shop items right now.");
        }
      } finally {
        if (!cancelled) {
          setIsCatalogLoading(false);
        }
      }
    };

    void loadCatalog();

    if (typeof window !== "undefined" && localStorage.getItem("access_token")) {
      api
        .get<{ count: number }>("/product-cart/count")
        .then((payload) => {
          if (!cancelled) setCartCount(payload.count);
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const previewProducts = buildBalancedProductPreview(catalogProducts, 12);
  const previewBooks = catalogBooks.slice(0, 8);

  const formatPrice = (priceCents: number) => `$${(priceCents / 100).toFixed(2)}`;
  const scrollPreviewRail = (rail: HTMLDivElement | null, direction: -1 | 1) => {
    rail?.scrollBy({ left: direction * 260, behavior: "smooth" });
  };

  const handleAddToCart = async (productId: number) => {
    if (addingProductId === productId || addedProductIds.has(productId)) return;

    setAddingProductId(productId);
    try {
      await api.post("/product-cart/", { product_id: productId, quantity: 1 });
      setAddedProductIds((current) => new Set(current).add(productId));
      setCartCount((current) => current + 1);
    } catch {
      // Let the shared API client handle login redirect for authenticated cart actions.
    } finally {
      setAddingProductId(null);
    }
  };

  const handleAddBookToCart = async (bookId: number) => {
    if (addingBookId === bookId || addedBookIds.has(bookId)) return;

    setAddingBookId(bookId);
    try {
      await api.post("/cart/", { book_id: bookId, quantity: 1 });
      setAddedBookIds((current) => new Set(current).add(bookId));
    } catch {
      // Let the shared API client handle login redirect for authenticated cart actions.
    } finally {
      setAddingBookId(null);
    }
  };

  return (
    <aside className="rounded-[24px] border border-slate-200 bg-white p-3 shadow-[0_14px_38px_rgba(15,23,42,0.06)] sm:p-4">
      <div className="flex items-center justify-end gap-3">
        <Link
          href="/dashboard/products"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-[11px] font-black text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          <ShoppingBag size={14} />
          Shop gear
        </Link>
        <Link
          href="/dashboard/products/cart"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-[11px] font-black text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          <ShoppingCart size={14} />
          Cart {cartCount > 0 ? `(${cartCount})` : ""}
        </Link>
      </div>

      {isCatalogLoading ? (
        <div className="flex min-h-[15rem] items-center justify-center">
          <Loader2 size={24} className="animate-spin text-slate-400" />
        </div>
      ) : catalogError ? (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
          {catalogError}
        </div>
      ) : (
        <div className="mt-3 space-y-4">
          <section>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Products</p>
                <p className="mt-1 text-sm font-black text-slate-950">Laptop and setup picks</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollPreviewRail(productPreviewRailRef.current, -1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  aria-label="Scroll products left"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollPreviewRail(productPreviewRailRef.current, 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  aria-label="Scroll products right"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            <div
              ref={productPreviewRailRef}
              className="-mx-1 mt-2 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {previewProducts.map((product) => {
                const isAdding = addingProductId === product.id;
                const isAdded = addedProductIds.has(product.id);
                return (
                  <article
                    key={`product-preview-${product.id}`}
                    className="flex w-[13.5rem] flex-none snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-[0_10px_24px_rgba(15,23,42,0.05)]"
                  >
                    <Link href={`/dashboard/products/detail/${product.id}`} className="grid min-h-[7.8rem] grid-cols-[4.35rem_minmax(0,1fr)] gap-3 p-3">
                      <div className="relative h-full overflow-hidden rounded-xl bg-white">
                        <img
                          src={getProductImageUrl(product)}
                          alt={product.title}
                          className="h-full w-full object-cover"
                          onError={(event) => handleProductImageError(event, product.category)}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">{product.category}</p>
                        <h2 className="mt-1 line-clamp-2 text-sm font-black leading-5 text-slate-950">{product.title}</h2>
                        <p className="mt-1 truncate text-[11px] font-semibold text-slate-500">{product.brand}</p>
                        <p className="mt-1 line-clamp-1 text-[11px] leading-4 text-slate-600">{product.description}</p>
                      </div>
                    </Link>
                    <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-1">
                        <Star size={11} className="fill-amber-400 text-amber-400" />
                        <span className="text-[10px] font-bold text-slate-500">{product.rating || "4.7"}</span>
                      </div>
                      <p className="text-[11px] font-black text-slate-900">{formatPrice(product.price_cents)}</p>
                      <button
                        type="button"
                        onClick={() => void handleAddToCart(product.id)}
                        disabled={isAdding || isAdded}
                        className={`inline-flex min-h-9 min-w-[4.8rem] items-center justify-center rounded-full px-3 text-[11px] font-black transition ${
                          isAdded
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-950 text-white hover:bg-slate-800"
                        } disabled:cursor-not-allowed`}
                      >
                        {isAdding ? <Loader2 size={13} className="animate-spin" /> : isAdded ? "Added" : "Add"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-end gap-3 mb-2">
              <Link
                href="/dashboard/books"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-[11px] font-black text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <ShoppingBag size={14} />
                Shop books
              </Link>
              <Link
                href="/dashboard/cart"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-[11px] font-black text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <ShoppingCart size={14} />
                Cart
              </Link>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Books</p>
                <p className="mt-1 text-sm font-black text-slate-950">Browse more titles</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollPreviewRail(bookPreviewRailRef.current, -1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  aria-label="Scroll books left"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollPreviewRail(bookPreviewRailRef.current, 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  aria-label="Scroll books right"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            <div
              ref={bookPreviewRailRef}
              className="-mx-1 mt-2 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {previewBooks.map((book) => {
                const isAdding = addingBookId === book.id;
                const isAdded = addedBookIds.has(book.id);

                return (
                  <article
                    key={`book-preview-${book.id}`}
                    className="flex w-[8.75rem] flex-none snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_22px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(15,23,42,0.07)]"
                  >
                    <Link href={`/dashboard/books/detail/${book.id}`} className="block">
                      <div className="h-[8.8rem] overflow-hidden bg-slate-100">
                        <img src={getBookCoverUrl(book)} alt={book.title} className="h-full w-full object-cover" />
                      </div>
                    </Link>
                    <div className="flex flex-1 flex-col p-2.5">
                      <Link href={`/dashboard/books/detail/${book.id}`} className="block">
                        <h3 className="line-clamp-2 text-[13px] font-black leading-5 text-slate-950">{book.title}</h3>
                        <p className="mt-1 truncate text-[11px] font-semibold text-slate-500">{book.author}</p>
                      </Link>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-black text-slate-800">{formatPrice(book.price_cents)}</p>
                          <div className="mt-1 flex items-center gap-1">
                            <Star size={11} className="fill-amber-400 text-amber-400" />
                            <span className="text-[10px] font-bold text-slate-500">{book.rating || "4.8"}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleAddBookToCart(book.id)}
                          disabled={isAdding || isAdded}
                          className={`inline-flex min-h-8 min-w-[4.2rem] items-center justify-center rounded-full px-3 text-[11px] font-black transition ${
                            isAdded
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-950 text-white hover:bg-slate-800"
                          } disabled:cursor-not-allowed`}
                        >
                          {isAdding ? <Loader2 size={12} className="animate-spin" /> : isAdded ? "Added" : "Add"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </aside>
  );
}

const stepDuration = 3200;
const maxResumeSize = 10 * 1024 * 1024;
const resumeFilePattern = /\.(pdf|doc|docx)$/i;

type ResumeSignalMatch = {
  signal: ResumeSignal;
  matches: string[];
  score: number;
  coverage: number;
};

type ZipEntry = {
  name: string;
  compressionMethod: number;
  compressedSize: number;
  localHeaderOffset: number;
};

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function cleanupExtractedText(value: string) {
  return value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeWindowsText(bytes: Uint8Array) {
  return new TextDecoder("windows-1252").decode(bytes);
}

function toArrayBuffer(bytes: Uint8Array) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countResumeWords(text: string) {
  return text.match(/[a-zA-Z0-9][a-zA-Z0-9+#.'-]*/g)?.length ?? 0;
}

function hasKeyword(text: string, keyword: string) {
  const escaped = escapeRegex(keyword.toLowerCase()).replace(/\s+/g, "[\\s/-]+");
  const pattern = new RegExp(`(^|[^a-z0-9+#.])${escaped}($|[^a-z0-9+#.])`, "i");
  return pattern.test(text);
}

function decodePdfLiteralString(value: string) {
  return value
    .slice(1, -1)
    .replace(/\\\r?\n/g, "")
    .replace(/\\([0-7]{1,3})/g, (_, octal: string) => String.fromCharCode(Number.parseInt(octal, 8)))
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\b/g, "\b")
    .replace(/\\f/g, "\f")
    .replace(/\\([()\\])/g, "$1");
}

function decodeUtf16Be(bytes: number[]) {
  let output = "";
  const start = bytes[0] === 0xfe && bytes[1] === 0xff ? 2 : 0;
  for (let index = start; index + 1 < bytes.length; index += 2) {
    output += String.fromCharCode((bytes[index] << 8) | bytes[index + 1]);
  }
  return output;
}

function decodePdfHexString(hex: string) {
  const cleanHex = hex.replace(/\s+/g, "");
  const bytes: number[] = [];
  for (let index = 0; index < cleanHex.length; index += 2) {
    bytes.push(Number.parseInt(cleanHex.slice(index, index + 2).padEnd(2, "0"), 16));
  }

  const hasUtf16Markers =
    (bytes[0] === 0xfe && bytes[1] === 0xff) ||
    bytes.slice(0, 12).filter((byte, index) => index % 2 === 0 && byte === 0).length >= 3;

  if (hasUtf16Markers) return decodeUtf16Be(bytes);
  return decodeWindowsText(Uint8Array.from(bytes));
}

function extractPdfStrings(pdfText: string) {
  const parts: string[] = [];
  const pattern = /\((?:\\.|[^\\()])*\)|<([0-9a-fA-F\s]{4,})>/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(pdfText)) !== null) {
    if (match[0].startsWith("(")) {
      parts.push(decodePdfLiteralString(match[0]));
      continue;
    }

    if (match[1]) {
      parts.push(decodePdfHexString(match[1]));
    }
  }

  return cleanupExtractedText(parts.join(" "));
}

function extractLooseText(bytes: Uint8Array) {
  const decoded = decodeWindowsText(bytes).replace(/\0/g, " ");
  const readableRuns = decoded.match(/[a-zA-Z0-9][\x20-\x7e]{3,}/g);
  return cleanupExtractedText((readableRuns ?? [decoded]).join(" "));
}

async function inflateBytes(bytes: Uint8Array, formats: Array<"deflate" | "deflate-raw">) {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("This browser cannot decompress document text.");
  }

  let lastError: unknown;
  for (const format of formats) {
    try {
      const stream = new Blob([toArrayBuffer(bytes)]).stream().pipeThrough(new DecompressionStream(format));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Unable to decompress document text.");
}

async function extractInflatedPdfText(binaryPdf: string, bytes: Uint8Array) {
  const parts: string[] = [];
  const streamPattern = /<<(?:.|\r|\n){0,5000}?\/FlateDecode(?:.|\r|\n){0,5000}?>>\s*stream\r?\n/g;
  let match: RegExpExecArray | null;
  let streamCount = 0;

  while ((match = streamPattern.exec(binaryPdf)) !== null && streamCount < 80) {
    const streamStart = match.index + match[0].length;
    const streamEnd = binaryPdf.indexOf("endstream", streamStart);
    if (streamEnd === -1) break;

    let compressed = bytes.slice(streamStart, streamEnd);
    while (compressed.length > 0 && (compressed[compressed.length - 1] === 10 || compressed[compressed.length - 1] === 13)) {
      compressed = compressed.slice(0, -1);
    }

    try {
      const inflated = await inflateBytes(compressed, ["deflate", "deflate-raw"]);
      const decoded = decodeWindowsText(inflated);
      parts.push(extractPdfStrings(decoded), extractLooseText(inflated));
    } catch {
      // Some PDF streams contain images or uncommon filters. Skipping them keeps text extraction resilient.
    }

    streamCount += 1;
  }

  return cleanupExtractedText(parts.join(" "));
}

async function extractPdfText(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const binaryPdf = decodeWindowsText(bytes);
  const inflatedText = await extractInflatedPdfText(binaryPdf, bytes);
  return cleanupExtractedText([extractPdfStrings(binaryPdf), inflatedText, extractLooseText(bytes)].join(" "));
}

function findEndOfCentralDirectory(bytes: Uint8Array) {
  const view = new DataView(toArrayBuffer(bytes));
  const minOffset = Math.max(0, bytes.length - 66000);

  for (let offset = bytes.length - 22; offset >= minOffset; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) return offset;
  }

  return -1;
}

function readZipEntries(bytes: Uint8Array) {
  const view = new DataView(toArrayBuffer(bytes));
  const endOffset = findEndOfCentralDirectory(bytes);
  if (endOffset === -1) throw new Error("This DOCX file could not be read.");

  const totalEntries = view.getUint16(endOffset + 10, true);
  const centralDirectorySize = view.getUint32(endOffset + 12, true);
  const centralDirectoryOffset = view.getUint32(endOffset + 16, true);
  const entries: ZipEntry[] = [];
  let offset = centralDirectoryOffset;
  const directoryEnd = centralDirectoryOffset + centralDirectorySize;

  while (offset + 46 <= directoryEnd && entries.length < totalEntries) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;

    const compressionMethod = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const fileNameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);
    const nameStart = offset + 46;
    const name = new TextDecoder("utf-8").decode(bytes.slice(nameStart, nameStart + fileNameLength));

    entries.push({ name, compressionMethod, compressedSize, localHeaderOffset });
    offset = nameStart + fileNameLength + extraLength + commentLength;
  }

  return entries;
}

async function readZipEntry(bytes: Uint8Array, entry: ZipEntry) {
  const view = new DataView(toArrayBuffer(bytes));
  const offset = entry.localHeaderOffset;
  if (view.getUint32(offset, true) !== 0x04034b50) throw new Error(`Cannot read ${entry.name}.`);

  const fileNameLength = view.getUint16(offset + 26, true);
  const extraLength = view.getUint16(offset + 28, true);
  const dataStart = offset + 30 + fileNameLength + extraLength;
  const compressed = bytes.slice(dataStart, dataStart + entry.compressedSize);

  if (entry.compressionMethod === 0) return compressed;
  if (entry.compressionMethod === 8) return inflateBytes(compressed, ["deflate-raw", "deflate"]);
  throw new Error(`Unsupported DOCX compression for ${entry.name}.`);
}

function decodeXmlEntities(value: string) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'");
}

function docxXmlToText(xml: string) {
  return cleanupExtractedText(
    decodeXmlEntities(
      xml
        .replace(/<w:tab\/>/g, " ")
        .replace(/<w:br\/>/g, " ")
        .replace(/<\/w:p>/g, " ")
        .replace(/<[^>]+>/g, " "),
    ),
  );
}

async function extractDocxText(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const entries = readZipEntries(bytes).filter((entry) =>
    entry.name === "word/document.xml" ||
    /^word\/(?:header|footer|footnotes|endnotes)\d*\.xml$/.test(entry.name),
  );

  if (entries.length === 0) throw new Error("This DOCX file does not contain readable resume text.");

  const parts = await Promise.all(
    entries.map(async (entry) => docxXmlToText(new TextDecoder("utf-8").decode(await readZipEntry(bytes, entry)))),
  );

  return cleanupExtractedText(parts.join(" "));
}

async function extractLegacyDocText(file: File) {
  return extractLooseText(new Uint8Array(await file.arrayBuffer()));
}

async function extractResumeText(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "docx") return extractDocxText(file);
  if (extension === "pdf") return extractPdfText(file);
  if (extension === "doc") return extractLegacyDocText(file);

  throw new Error("Please choose a PDF, DOC, or DOCX resume.");
}

function buildResumeFitResult(text: string): ResumeFitResult {
  const cleanedText = cleanupExtractedText(text);
  const scannedWords = countResumeWords(cleanedText);

  if (scannedWords < 30) {
    throw new Error("I could not read enough words from this resume. Try a text-based PDF or DOCX file instead of a scanned image.");
  }

  const searchableText = ` ${cleanedText.toLowerCase()} `;
  const signalMatches: ResumeSignalMatch[] = resumeSignals.map((signal) => {
    const matches = signal.keywords.filter((keyword) => hasKeyword(searchableText, keyword));
    const coverage = Math.min(1, matches.length / signal.requiredMatches);

    return {
      signal,
      matches,
      coverage,
      score: signal.weight * coverage,
    };
  });

  const score = Math.min(100, Math.round(signalMatches.reduce((total, match) => total + match.score, 0)));
  const strongMatches = signalMatches.filter((match) => match.coverage >= 0.75);
  const weakMatches = signalMatches.filter((match) => match.coverage < 0.75);
  const matchedTerms = Array.from(new Set(signalMatches.flatMap((match) => match.matches))).slice(0, 18);
  const strengths = strongMatches.map((match) => `${match.signal.label}: ${match.matches.slice(0, 5).join(", ")}`);
  const nextMoves = weakMatches.flatMap((match) => match.signal.recommendations).slice(0, 6);
  const focusTechnologies = Array.from(new Set(weakMatches.flatMap((match) => match.signal.focusTechnologies))).slice(0, 10);

  if (score >= 70) {
    return {
      score,
      title: "Suitable for software engineering roles",
      summary: "This resume already contains strong software-engineering evidence. The next step is making that proof sharper, more measurable, and easier for recruiters to verify.",
      startingPoint: "Start around Step 4, then deepen full-stack projects, database design, deployment, and interview practice.",
      scannedWords,
      matchedTerms,
      strengths,
      nextMoves:
        nextMoves.length > 0
          ? nextMoves
          : ["Add stronger metrics, project links, and a short technical summary so the strongest evidence is visible in the first scan."],
      focusTechnologies:
        focusTechnologies.length > 0
          ? focusTechnologies
          : ["System design basics", "Cloud deployment", "Testing depth", "Project impact metrics"],
      color: "22, 163, 74",
    };
  }

  if (score >= 45) {
    return {
      score,
      title: "Partially suitable for software engineering roles",
      summary: "The resume has useful software signals, but it needs clearer proof across projects, tooling, and engineering fundamentals before it reads as job-ready.",
      startingPoint: "Begin with Step 2 or Step 3, then build one polished full-stack project and turn it into resume bullets with technologies and outcomes.",
      scannedWords,
      matchedTerms,
      strengths,
      nextMoves,
      focusTechnologies,
      color: "37, 99, 235",
    };
  }

  return {
    score,
    title: "Not suitable yet for software engineering roles",
    summary: "The resume does not show enough readable software-engineering evidence yet. That can be fixed by adding technical skills, project proof, GitHub links, and measurable coding work.",
    startingPoint: "Start at Step 1 and build small projects first. Convert each finished project into a resume bullet with the language, problem, and result.",
    scannedWords,
    matchedTerms,
    strengths,
    nextMoves:
      nextMoves.length > 0
        ? nextMoves
        : ["Add a technical skills section, two software projects, GitHub links, and bullets that describe what was built and what technologies were used."],
    focusTechnologies:
      focusTechnologies.length > 0
        ? focusTechnologies
        : ["Python or JavaScript", "Git/GitHub", "Data structures", "React basics", "SQL basics"],
    color: "124, 58, 237",
  };
}

export function SoftwareRoadmapExperience() {
  const shouldReduceMotion = useReducedMotion();
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const resumeAnalysisIdRef = useRef(0);
  const productRailRef = useRef<HTMLDivElement>(null);
  const bookRailRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [isAnalyzingResume, setIsAnalyzingResume] = useState(false);
  const [resumeResult, setResumeResult] = useState<ResumeFitResult | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [softwareQuestion, setSoftwareQuestion] = useState("");
  const [softwareMessages, setSoftwareMessages] = useState<SoftwareAssistantMessage[]>([
    {
      id: "assistant-welcome",
      role: "assistant",
      content:
        "Ask a software engineering question and I will keep the answer focused on programming, projects, architecture, testing, deployment, interviews, or resume preparation.",
      relatedTopics: ["Learning roadmap", "Projects", "System design", "Interview prep"],
      suggestedQuestions: softwareAssistantStarters.slice(0, 3),
    },
  ]);
  const [isSoftwareAiThinking, setIsSoftwareAiThinking] = useState(false);
  const [softwareAiError, setSoftwareAiError] = useState<string | null>(null);
  const activeStep = roadmapSteps[activeIndex];
  const progress = ((activeIndex + 1) / roadmapSteps.length) * 100;
  const answeredQuizCount = Object.keys(quizAnswers).length;
  const quizScore = quizQuestions.reduce((score, question, index) => {
    const selectedAnswer = quizAnswers[index];
    return selectedAnswer !== undefined && question.answers[selectedAnswer]?.correct ? score + 1 : score;
  }, 0);
  const accentStyle = {
    "--roadmap-accent": `rgb(${activeStep.color})`,
    "--roadmap-soft": `rgba(${activeStep.color}, 0.12)`,
  } as CSSProperties;

  useEffect(() => {
    if (shouldReduceMotion || !isPlaying) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % roadmapSteps.length);
    }, stepDuration);

    return () => window.clearInterval(timer);
  }, [isPlaying, shouldReduceMotion]);

  const selectStep = (index: number) => {
    setActiveIndex(index);
    setIsPlaying(false);
  };

  const goToNextStep = () => {
    setActiveIndex((current) => Math.min(current + 1, roadmapSteps.length - 1));
    setIsPlaying(false);
  };

  const restart = () => {
    setActiveIndex(0);
    setIsPlaying(!shouldReduceMotion);
  };

  const scrollRail = (rail: HTMLDivElement | null, direction: -1 | 1) => {
    rail?.scrollBy({ left: direction * 460, behavior: "smooth" });
  };

  const analyzeResumeFile = async (file: File) => {
    const analysisId = resumeAnalysisIdRef.current + 1;
    resumeAnalysisIdRef.current = analysisId;
    setIsAnalyzingResume(true);
    setResumeError(null);
    setResumeResult(null);

    try {
      const text = await extractResumeText(file);
      if (resumeAnalysisIdRef.current !== analysisId) return;
      setResumeResult(buildResumeFitResult(text));
    } catch (error) {
      if (resumeAnalysisIdRef.current !== analysisId) return;
      setResumeError(error instanceof Error ? error.message : "Unable to scan this resume.");
      setResumeResult(null);
    } finally {
      if (resumeAnalysisIdRef.current === analysisId) setIsAnalyzingResume(false);
    }
  };

  const chooseResumeFile = (file: File) => {
    resumeAnalysisIdRef.current += 1;

    if (!resumeFilePattern.test(file.name)) {
      setResumeFile(null);
      setResumeResult(null);
      setIsAnalyzingResume(false);
      setResumeError("Please choose a PDF, DOC, or DOCX resume.");
      return;
    }

    if (file.size > maxResumeSize) {
      setResumeFile(null);
      setResumeResult(null);
      setIsAnalyzingResume(false);
      setResumeError("Please choose a resume smaller than 10 MB.");
      return;
    }

    setResumeFile(file);
    setResumeError(null);
    setResumeResult(null);
    void analyzeResumeFile(file);
  };

  const handleResumeDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) chooseResumeFile(file);
  };

  const analyzeResumeFit = () => {
    if (!resumeFile) {
      setResumeError("Upload a resume before scanning your software engineering fit.");
      return;
    }

    void analyzeResumeFile(resumeFile);
  };

  const clearResume = () => {
    resumeAnalysisIdRef.current += 1;
    setResumeFile(null);
    setResumeResult(null);
    setIsAnalyzingResume(false);
  };

  const askSoftwareAssistant = async (questionOverride?: string) => {
    const question = (questionOverride ?? softwareQuestion).trim();
    if (!question || isSoftwareAiThinking) return;

    const userMessage: SoftwareAssistantMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
    };

    setSoftwareMessages((current) => [...current, userMessage]);
    setSoftwareQuestion("");
    setSoftwareAiError(null);
    setIsSoftwareAiThinking(true);

    try {
      const response = await fetch("/api/software-engineering-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          history: softwareMessages.slice(-8).map((message) => ({
            role: message.role,
            content: message.content,
          })),
        }),
      });

      const data = (await response.json()) as SoftwareAssistantResponse;

      if (!response.ok) {
        throw new Error(data.error || "Software Engineering AI could not answer right now.");
      }

      setSoftwareMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content:
            data.answer ||
            "I can help with software engineering questions. Try asking about projects, architecture, code, testing, deployment, or interviews.",
          relatedTopics: Array.isArray(data.relatedTopics) ? data.relatedTopics.slice(0, 5) : [],
          suggestedQuestions: Array.isArray(data.suggestedQuestions) ? data.suggestedQuestions.slice(0, 5) : [],
        },
      ]);
    } catch (error) {
      setSoftwareAiError(error instanceof Error ? error.message : "Software Engineering AI could not answer right now.");
    } finally {
      setIsSoftwareAiThinking(false);
    }
  };

  const handleSoftwareQuestionSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void askSoftwareAssistant();
  };

  const resumeScannerPanel = (
    <div className="grid gap-5">
      <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_22px_60px_rgba(15,23,42,0.08)] sm:p-7">
        <div className="flex items-start gap-3">
          <div className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <UploadCloud size={21} />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-950">Upload your resume</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Scan your readable PDF, DOC, or DOCX resume for software-engineering skills, project evidence, and role readiness.
            </p>
          </div>
        </div>

        <input
          ref={resumeInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) chooseResumeFile(file);
            event.target.value = "";
          }}
        />

        <button
          type="button"
          onClick={() => resumeInputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleResumeDrop}
          className="mt-6 flex w-full flex-col items-center justify-center rounded-[24px] border border-dashed border-blue-300 bg-blue-50/70 px-6 py-9 text-center transition hover:border-blue-400 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <UploadCloud size={30} className="text-blue-600" />
          <span className="mt-3 text-sm font-black text-slate-950">Drop your resume here or choose a file</span>
          <span className="mt-1 text-xs font-semibold text-slate-500">PDF, DOC, or DOCX up to 10 MB</span>
        </button>

        {resumeFile && (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
            <div className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
              <FileCheck2 size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-black text-slate-950">{resumeFile?.name ?? "Selected resume"}</p>
              <p className="text-xs font-semibold text-slate-500">{formatFileSize(resumeFile!.size)}</p>
            </div>
            <button
              type="button"
              onClick={clearResume}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-white hover:text-slate-700"
              aria-label="Remove resume"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {resumeError && <p className="mt-3 text-sm font-semibold text-rose-600">{resumeError}</p>}

        <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-black text-slate-950">Signals scanned</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {resumeSignals.map((signal) => (
              <span
                key={signal.id}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600"
              >
                {signal.label}
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={analyzeResumeFit}
          disabled={isAnalyzingResume}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-black text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-400"
        >
          {isAnalyzingResume ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Scanning resume
            </>
          ) : (
            <>
              {resumeResult ? "Scan resume again" : "Scan resume"}
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </div>

      <aside className="rounded-[28px] border border-slate-200 bg-slate-950 p-6 text-white shadow-[0_24px_60px_rgba(15,23,42,0.16)] sm:p-7">
        <AnimatePresence mode="wait">
          {resumeResult ? (
            <motion.div
              key={resumeResult.title}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <div className="flex items-start justify-between gap-4">
                <div
                  className="inline-flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `rgba(${resumeResult.color}, 0.18)`, color: `rgb(${resumeResult.color})` }}
                >
                  <FileCheck2 size={22} />
                </div>
                <div className="text-right">
                  <p className="text-3xl font-black">{resumeResult.score}%</p>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Software suitability</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {resumeResult.scannedWords.toLocaleString()} words scanned
                  </p>
                </div>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${resumeResult.score}%` }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
                  style={{ backgroundColor: `rgb(${resumeResult.color})` }}
                />
              </div>

              <p className="mt-6 text-xs font-black uppercase tracking-[0.22em] text-blue-300">Resume result</p>
              <h3 className="mt-2 text-2xl font-black">{resumeResult.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">{resumeResult.summary}</p>

              <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.05] p-4">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Suggested starting point</p>
                <p className="mt-2 text-sm leading-6 text-white">{resumeResult.startingPoint}</p>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Detected evidence</p>
                  <div className="mt-2 space-y-2">
                    {resumeResult.strengths.length > 0 ? (
                      resumeResult.strengths.map((strength) => (
                        <p key={strength} className="flex items-start gap-2 text-sm leading-6 text-slate-200">
                          <CheckCircle2 size={14} className="mt-1 flex-shrink-0 text-emerald-400" />
                          {strength}
                        </p>
                      ))
                    ) : (
                      <p className="text-sm leading-6 text-slate-300">The scan did not find strong software-engineering evidence yet.</p>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Changes to make</p>
                  <div className="mt-2 space-y-2">
                    {resumeResult.nextMoves.length > 0 ? (
                      resumeResult.nextMoves.slice(0, 4).map((move) => (
                        <p key={move} className="flex items-start gap-2 text-sm leading-6 text-slate-200">
                          <Target size={14} className="mt-1 flex-shrink-0 text-blue-300" />
                          {move}
                        </p>
                      ))
                    ) : (
                      <p className="text-sm leading-6 text-slate-300">Focus on stronger project impact and clearer measurable results.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Skills to focus</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {resumeResult.focusTechnologies.map((technology) => (
                    <span key={technology} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-100">
                      {technology}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty-result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-h-[18rem] flex-col justify-center"
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-blue-300">
                {isAnalyzingResume ? <Loader2 size={22} className="animate-spin" /> : <Sparkles size={22} />}
              </div>
              <p className="mt-6 text-xs font-black uppercase tracking-[0.22em] text-blue-300">Personalized guidance</p>
              <h3 className="mt-2 text-2xl font-black">
                {isAnalyzingResume ? "Scanning your resume text." : "Your suitability report will appear here."}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Upload first, then use the percentage, missing skills, and suggested changes to tune your resume for software engineering roles.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </div>
  );

  const softwareAssistantPanel = (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.62fr)_minmax(360px,0.38fr)] lg:items-start">
      <div className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
        <div className="border-b border-slate-200 bg-slate-950 p-5 text-white sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-300">Software Engineering AI</p>
              <h3 className="mt-2 text-2xl font-black">Ask about this topic</h3>
            </div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-200">
              <BrainCircuit size={24} />
            </div>
          </div>
        </div>

        <div className="max-h-[34rem] space-y-4 overflow-y-auto bg-slate-50 p-4 sm:p-6">
          {softwareMessages.map((message) => (
            <article
              key={message.id}
              className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role === "assistant" && (
                <div className="mt-1 inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                  <Sparkles size={17} />
                </div>
              )}

              <div
                className={`max-w-[86%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
                  message.role === "user"
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-white text-slate-700"
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>

                {message.role === "assistant" && message.relatedTopics && message.relatedTopics.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {message.relatedTopics.map((topic) => (
                      <span
                        key={`${message.id}-${topic}`}
                        className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                )}

                {message.role === "assistant" && message.suggestedQuestions && message.suggestedQuestions.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {message.suggestedQuestions.map((question) => (
                      <button
                        key={`${message.id}-${question}`}
                        type="button"
                        onClick={() => void askSoftwareAssistant(question)}
                        disabled={isSoftwareAiThinking}
                        className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {message.role === "user" && (
                <div className="mt-1 inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
                  <UserRound size={17} />
                </div>
              )}
            </article>
          ))}

          {isSoftwareAiThinking && (
            <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
              <Loader2 size={18} className="animate-spin text-blue-600" />
              Thinking through the engineering answer
            </div>
          )}
        </div>

        <form onSubmit={handleSoftwareQuestionSubmit} className="border-t border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={softwareQuestion}
              onChange={(event) => setSoftwareQuestion(event.target.value)}
              placeholder="Ask about DSA, projects, backend, testing, deployment, or interviews"
              className="min-h-12 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
            <button
              type="submit"
              disabled={!softwareQuestion.trim() || isSoftwareAiThinking}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 text-sm font-black text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              <Send size={16} />
              Ask
            </button>
          </div>

          {softwareAiError && <p className="mt-3 text-sm font-semibold text-rose-600">{softwareAiError}</p>}
        </form>
      </div>

      <aside className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-[0_20px_56px_rgba(15,23,42,0.07)] sm:p-6">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-600">Starter questions</p>
        <div className="mt-5 space-y-3">
          {softwareAssistantStarters.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => void askSoftwareAssistant(question)}
              disabled={isSoftwareAiThinking}
              className="group flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:border-blue-200 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                <Lightbulb size={17} />
              </span>
              <span className="text-sm font-bold leading-5 text-slate-700 group-hover:text-blue-700">{question}</span>
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700">Scope</p>
          <p className="mt-2 text-sm font-semibold leading-6 text-emerald-900">
            This assistant is focused on software engineering topics, from beginner fundamentals to projects, production systems, and interview readiness.
          </p>
        </div>
      </aside>
    </div>
  );

  return (
    <div className="mt-12" style={accentStyle}>
      <section
        id="resume-fit-checker"
        className="relative left-1/2 w-screen -translate-x-1/2 scroll-mt-8 bg-[#f8fafc] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-12">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-600">Start here</p>
            <h2 className="mt-3 max-w-3xl text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Upload your resume first, then tune the journey around your gaps.
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
              The scanner reads your document words in the browser, estimates software-engineering suitability, and shows the skills, projects, and resume changes to focus on next.
            </p>
          </div>
          <div className="mt-8 max-w-[1180px]">{resumeScannerPanel}</div>
        </div>
      </section>

      <section
        id="software-engineering-introduction"
        className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-slate-950 py-20 text-white sm:py-24"
      >
        <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.92fr)_minmax(360px,0.72fr)] lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-300">Introduction</p>
              <h2 className="mt-5 max-w-4xl text-4xl font-black leading-[1.04] tracking-tight sm:text-6xl">
                Software engineering is where ideas become reliable products.
              </h2>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
                A software engineer does more than write code. They understand a problem, design a clean solution, build it with the right tools, test it, ship it, and keep improving it as real people use it.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {["Problem solving", "Clean code", "Team collaboration", "Production thinking"].map((item) => (
                  <span key={item} className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-bold text-slate-100">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative min-h-[420px] overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.05] p-5 shadow-[0_30px_90px_rgba(0,0,0,0.35)]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_18%,rgba(96,165,250,0.28),transparent_35%),radial-gradient(circle_at_78%_72%,rgba(45,212,191,0.18),transparent_34%)]" />
              <Image
                src="/generated/software-engineering-room-v4-base.png"
                alt="Software engineering workspace visual"
                fill
                sizes="(max-width: 1024px) 100vw, 520px"
                className="object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/10" />
              <div className="relative grid h-full gap-4">
                <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-300">Product loop</p>
                      <p className="mt-2 text-2xl font-black">Plan. Build. Test. Ship.</p>
                    </div>
                    <Rocket className="h-9 w-9 text-blue-300" strokeWidth={1.7} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {["UI", "API", "Data", "Cloud"].map((layer, index) => (
                    <div key={layer} className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
                      <p className="text-3xl font-black text-white">{String(index + 1).padStart(2, "0")}</p>
                      <p className="mt-4 text-sm font-black uppercase tracking-[0.18em] text-slate-300">{layer}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.08] p-5">
                  <p className="text-sm font-bold leading-6 text-emerald-100">
                    Advantage: one foundation can grow into many roles, from product interfaces to backend systems and cloud platforms.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {introFeatures.map((feature) => {
              const Icon = feature.icon;

              return (
                <article key={feature.title} className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                  <div
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: `rgb(${feature.color})` }}
                  >
                    <Icon size={21} />
                  </div>
                  <p className="mt-5 text-xs font-black uppercase tracking-[0.18em] text-slate-400">{feature.metric}</p>
                  <h3 className="mt-2 text-xl font-black">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{feature.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="software-engineering-ai"
        className="relative left-1/2 w-screen -translate-x-1/2 scroll-mt-8 bg-[#f8fafc] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-12">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-600">Ask the topic assistant</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Get direct answers while you learn software engineering.
            </h2>
            <p className="mt-5 text-base leading-7 text-slate-600">
              Use it for fundamentals, roadmaps, code concepts, project ideas, backend/frontend decisions, testing, deployment, system design, resumes, and interview preparation.
            </p>
          </div>

          <div className="mt-10">{softwareAssistantPanel}</div>
        </div>
      </section>

      <section id="software-engineering-roles" className="mt-24 scroll-mt-8">
        <div className="max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-600">Roles it suits</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Choose the software role that matches how you like to think.
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600">
            Every role shares fundamentals, but each one emphasizes a different kind of work. Use these role paths to decide what to learn, what to build, and how to shape your resume.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {roleTracks.map((role) => {
            const Icon = role.icon;

            return (
              <article key={role.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_48px_rgba(15,23,42,0.06)]">
                <div className="flex items-start gap-4">
                  <div
                    className="inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: `rgb(${role.color})` }}
                  >
                    <Icon size={22} />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">{role.suitedFor}</p>
                    <h3 className="mt-2 text-xl font-black text-slate-950">{role.title}</h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">{role.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {role.skills.map((skill) => (
                    <span key={skill} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600">Portfolio proof</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{role.proof}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section
        id="software-engineering-companies"
        className="relative left-1/2 mt-24 w-screen -translate-x-1/2 scroll-mt-8 overflow-hidden bg-[#f5f5f7] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-[minmax(260px,0.48fr)_minmax(0,1fr)]">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-600">Where you can work</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Software engineers are hired wherever software runs the business.
              </h2>
              <p className="mt-5 text-base leading-7 text-slate-600">
                These are examples of company types and well-known employers that hire software talent. The strongest path is to match your projects to the kind of company you want.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {companyCategories.map((category) => (
                <article key={category.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_14px_38px_rgba(15,23,42,0.06)]">
                  <div className="flex items-center gap-3">
                    <Building2 size={20} className="text-blue-600" />
                    <h3 className="text-lg font-black text-slate-950">{category.title}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{category.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {category.examples.map((example) => (
                      <span key={example} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                        {example}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 text-sm font-semibold leading-6 text-slate-800">{category.advantage}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="software-engineering-learning" className="mt-24 scroll-mt-8">
        <div className="max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-600">Learning you need</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Train like an engineer: fundamentals first, then real systems.
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600">
            The roadmap below moves from programming basics into algorithms, design, testing, full-stack projects, databases, deployment, and interview readiness.
          </p>
        </div>
      </section>

      {false && (
      <div className="mb-8 grid gap-3 sm:grid-cols-2">
        <a
          href="#resume-fit-checker"
          className="group flex items-center gap-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 transition hover:border-blue-300 hover:bg-blue-50"
        >
          <span className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <FileCheck2 size={20} />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-black uppercase tracking-[0.18em] text-blue-600">New course tool</span>
            <span className="mt-1 block text-base font-black text-slate-950">Check your resume fit</span>
            <span className="mt-1 block text-sm text-slate-600">Get a suggested starting milestone.</span>
          </span>
          <ArrowRight
            size={18}
            className="ml-auto flex-shrink-0 text-blue-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
          />
        </a>

        <a
          href="#software-engineering-essentials"
          className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:border-slate-300 hover:bg-white"
        >
          <span className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm">
            <ShoppingBag size={20} />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-black uppercase tracking-[0.18em] text-slate-500">Buying guide</span>
            <span className="mt-1 block text-base font-black text-slate-950">Explore gear and books</span>
            <span className="mt-1 block text-sm text-slate-600">See what is worth buying first.</span>
          </span>
          <ArrowRight
            size={18}
            className="ml-auto flex-shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-slate-600"
          />
        </a>
      </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-56 flex-1 overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-2 rounded-full bg-[var(--roadmap-accent)]"
            animate={{ width: `${progress}%` }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((playing) => !playing)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label={isPlaying ? "Pause roadmap animation" : "Play roadmap animation"}
          >
            {isPlaying ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <button
            type="button"
            onClick={restart}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label="Restart roadmap animation"
          >
            <RotateCcw size={17} />
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(320px,0.92fr)]">
        <div className="relative">
          <div className="absolute left-5 top-6 bottom-6 w-px bg-slate-200" aria-hidden="true" />
          <motion.div
            className="absolute left-5 top-6 w-px origin-top bg-[var(--roadmap-accent)]"
            animate={{ height: `calc(${progress}% - 1.5rem)` }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
          />

          <div className="grid gap-3">
            {roadmapSteps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === activeIndex;
              const isComplete = index < activeIndex;

              return (
                <motion.button
                  type="button"
                  key={step.title}
                  onClick={() => selectStep(index)}
                  onMouseEnter={() => selectStep(index)}
                  className="group relative grid min-h-24 w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-4 rounded-lg border bg-white px-4 py-4 text-left shadow-[0_16px_35px_rgba(15,23,42,0.06)] transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  style={{
                    borderColor: isActive ? `rgb(${step.color})` : "rgb(226, 232, 240)",
                    boxShadow: isActive
                      ? `0 18px 44px rgba(${step.color}, 0.16)`
                      : "0 16px 35px rgba(15, 23, 42, 0.06)",
                  }}
                  animate={{
                    x: isActive && !shouldReduceMotion ? 8 : 0,
                    scale: isActive && !shouldReduceMotion ? 1.012 : 1,
                  }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  aria-current={isActive ? "step" : undefined}
                  aria-pressed={isActive}
                >
                  <span
                    className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border bg-white"
                    style={{
                      borderColor: isComplete || isActive ? `rgb(${step.color})` : "rgb(226, 232, 240)",
                      color: isComplete || isActive ? `rgb(${step.color})` : "rgb(148, 163, 184)",
                    }}
                  >
                    {isComplete ? <CheckCircle2 size={19} /> : isActive ? <CircleDot size={19} /> : <Icon size={18} />}
                  </span>

                  <span className="min-w-0">
                    <span className="block text-xs font-bold uppercase tracking-[0.22em] text-slate-400">
                      Step {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-1 block text-base font-black text-slate-950">{step.title}</span>
                    <span className="mt-1 block text-sm font-semibold text-slate-500">{step.eyebrow}</span>
                  </span>

                  <ArrowRight
                    size={18}
                    className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-slate-600"
                    aria-hidden="true"
                  />
                </motion.button>
              );
            })}
          </div>
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.08)]"
            style={{
              background: `linear-gradient(135deg, rgba(${activeStep.color}, 0.10), #ffffff 42%, #ffffff)`,
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep.title}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12, filter: "blur(8px)" }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className="inline-flex h-12 w-12 items-center justify-center rounded-lg text-white shadow-lg"
                    style={{ backgroundColor: `rgb(${activeStep.color})` }}
                  >
                    <activeStep.icon size={22} />
                  </div>
                  <div className="rounded-full bg-white/80 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                    {String(activeIndex + 1).padStart(2, "0")} / {String(roadmapSteps.length).padStart(2, "0")}
                  </div>
                </div>

                <p className="mt-6 text-xs font-black uppercase tracking-[0.22em] text-[var(--roadmap-accent)]">
                  Active milestone
                </p>
                <h2 className="mt-3 text-3xl font-black leading-tight text-slate-950">{activeStep.title}</h2>
                <p className="mt-4 text-base leading-7 text-slate-600">{activeStep.focus}</p>

                <div className="mt-6 grid gap-3">
                  <div className="rounded-lg border border-slate-200 bg-white/85 p-4">
                    <div className="flex items-center gap-2 text-sm font-black text-slate-950">
                      <Target size={17} className="text-[var(--roadmap-accent)]" />
                      Checkpoint
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{activeStep.checkpoint}</p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-white/85 p-4">
                    <div className="flex items-center gap-2 text-sm font-black text-slate-950">
                      <BookOpenCheck size={17} className="text-[var(--roadmap-accent)]" />
                      Practice project
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{activeStep.project}</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {activeStep.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-600"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={goToNextStep}
                disabled={activeIndex === roadmapSteps.length - 1}
                className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Next step
                <ArrowRight size={16} />
              </button>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
                <Sparkles size={16} className="text-[var(--roadmap-accent)]" />
                Click or hover any step to steer the path.
              </div>
            </div>
          </div>
        </aside>
      </div>

      <section id="software-engineering-projects" className="mt-24 scroll-mt-8 border-t border-slate-200 pt-20">
        <div className="max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-600">Hands-on experience</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
            Projects that turn learning into proof.
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600">
            A successful software engineer needs visible proof. These projects build practical experience and create the evidence recruiters look for in a resume, GitHub profile, and portfolio.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {projectLabs.map((project) => (
            <article key={project.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_48px_rgba(15,23,42,0.06)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">{project.level}</p>
                  <h3 className="mt-2 text-xl font-black text-slate-950">{project.title}</h3>
                </div>
                <Lightbulb className="h-6 w-6 flex-shrink-0 text-blue-600" strokeWidth={1.8} />
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600">{project.description}</p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Deliverables</p>
                  <div className="mt-3 space-y-2">
                    {project.deliverables.map((item) => (
                      <p key={item} className="flex items-start gap-2 text-sm leading-6 text-slate-700">
                        <CheckCircle2 size={14} className="mt-1 flex-shrink-0 text-emerald-500" />
                        {item}
                      </p>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Skills practiced</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {project.skills.map((skill) => (
                      <span key={skill} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="software-engineering-quiz" className="mt-24 scroll-mt-8">
        <div className="rounded-[28px] border border-slate-200 bg-slate-950 p-6 text-white shadow-[0_24px_70px_rgba(15,23,42,0.18)] sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(240px,0.42fr)_minmax(0,1fr)]">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-300">Quick quiz</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                Check how ready your thinking is.
              </h2>
              <p className="mt-4 text-sm leading-6 text-slate-300">
                These questions test the kind of judgment a beginner software engineer should develop while learning and building projects.
              </p>
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                <div className="flex items-center gap-3">
                  <Trophy className="h-6 w-6 text-blue-300" />
                  <div>
                    <p className="text-2xl font-black">
                      {quizScore} / {quizQuestions.length}
                    </p>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                      {answeredQuizCount === quizQuestions.length ? "Quiz complete" : `${answeredQuizCount} answered`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              {quizQuestions.map((question, questionIndex) => {
                const selectedAnswer = quizAnswers[questionIndex];

                return (
                  <article key={question.question} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <div className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-500 text-sm font-black">
                        {questionIndex + 1}
                      </div>
                      <h3 className="text-base font-black leading-6">{question.question}</h3>
                    </div>

                    <div className="mt-4 grid gap-2">
                      {question.answers.map((answer, answerIndex) => {
                        const isSelected = selectedAnswer === answerIndex;
                        const showFeedback = selectedAnswer !== undefined && isSelected;
                        const borderColor = isSelected
                          ? answer.correct
                            ? "rgba(52,211,153,0.7)"
                            : "rgba(251,113,133,0.75)"
                          : "rgba(255,255,255,0.10)";

                        return (
                          <button
                            key={answer.label}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((current) => ({
                                ...current,
                                [questionIndex]: answerIndex,
                              }))
                            }
                            className="rounded-xl border bg-white/[0.04] p-3 text-left transition hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-slate-950"
                            style={{ borderColor }}
                          >
                            <span className="flex items-start gap-2 text-sm font-semibold leading-6 text-slate-100">
                              <CheckCircle2
                                size={15}
                                className={
                                  isSelected && answer.correct
                                    ? "mt-1 flex-shrink-0 text-emerald-300"
                                    : isSelected
                                    ? "mt-1 flex-shrink-0 text-rose-300"
                                    : "mt-1 flex-shrink-0 text-slate-500"
                                }
                              />
                              <span>
                                {answer.label}
                                {showFeedback && (
                                  <span className="mt-2 block text-xs font-medium leading-5 text-slate-300">
                                    {answer.feedback}
                                  </span>
                                )}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {false && (
      <section id="resume-fit-checker" className="mt-24 scroll-mt-8 border-t border-slate-200 pt-20">
        <div className="max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-600">Course fit check</p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Is your resume ready for this software engineering path?
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Upload your resume to scan its readable text for software-engineering skills, project evidence, and role readiness.
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_20px_55px_rgba(15,23,42,0.06)] sm:p-7">
            <div className="flex items-start gap-3">
              <div className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <UploadCloud size={21} />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-950">Upload your resume</h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Your file stays in your browser while the checker reads the document words and scores the software-engineering signals it finds.
                </p>
              </div>
            </div>

            <input
              ref={resumeInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) chooseResumeFile(file);
                event.target.value = "";
              }}
            />

            <button
              type="button"
              onClick={() => resumeInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleResumeDrop}
              className="mt-6 flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-blue-300 bg-blue-50/60 px-6 py-9 text-center transition hover:border-blue-400 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <UploadCloud size={28} className="text-blue-600" />
              <span className="mt-3 text-sm font-black text-slate-950">Drop your resume here or choose a file</span>
              <span className="mt-1 text-xs font-semibold text-slate-500">PDF, DOC, or DOCX up to 10 MB</span>
            </button>

            {resumeFile && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <div className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
                  <FileCheck2 size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-slate-950">{resumeFile?.name ?? "Selected resume"}</p>
                  <p className="text-xs font-semibold text-slate-500">{formatFileSize(resumeFile!.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resumeAnalysisIdRef.current += 1;
                    setResumeFile(null);
                    setResumeResult(null);
                    setIsAnalyzingResume(false);
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-white hover:text-slate-700"
                  aria-label="Remove resume"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {resumeError && <p className="mt-3 text-sm font-semibold text-rose-600">{resumeError}</p>}

            <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-black text-slate-950">Software-engineering signals scanned</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {resumeSignals.map((signal) => (
                  <span
                    key={signal.id}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600"
                  >
                    {signal.label}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={analyzeResumeFit}
              disabled={isAnalyzingResume}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-black text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-blue-400"
            >
              {isAnalyzingResume ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Scanning resume
                </>
              ) : (
                <>
                  {resumeResult ? "Scan resume again" : "Scan resume"}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>

          <aside className="rounded-2xl border border-slate-200 bg-slate-950 p-6 text-white shadow-[0_24px_60px_rgba(15,23,42,0.16)] sm:p-7">
            <AnimatePresence mode="wait">
              {resumeResult ? (
                <motion.div
                  key={resumeResult!.title}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="inline-flex h-12 w-12 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `rgba(${resumeResult!.color}, 0.18)`, color: `rgb(${resumeResult!.color})` }}
                    >
                      <FileCheck2 size={22} />
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-black">{resumeResult!.score}%</p>
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Software suitability</p>
                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        {resumeResult!.scannedWords.toLocaleString()} words scanned
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      className="h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${resumeResult!.score}%` }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
                      style={{ backgroundColor: `rgb(${resumeResult!.color})` }}
                    />
                  </div>

                  <p className="mt-6 text-xs font-black uppercase tracking-[0.22em] text-blue-300">Resume result</p>
                  <h3 className="mt-2 text-2xl font-black">{resumeResult!.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{resumeResult!.summary}</p>

                  <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.05] p-4">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Suggested starting point</p>
                    <p className="mt-2 text-sm leading-6 text-white">{resumeResult!.startingPoint}</p>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Detected software evidence</p>
                      <div className="mt-2 space-y-2">
                        {resumeResult!.strengths.length > 0 ? (
                          resumeResult!.strengths.map((strength) => (
                            <p key={strength} className="flex items-start gap-2 text-sm leading-6 text-slate-200">
                              <CheckCircle2 size={14} className="mt-1 flex-shrink-0 text-emerald-400" />
                              {strength}
                            </p>
                          ))
                        ) : (
                          <p className="text-sm leading-6 text-slate-300">The scan did not find strong software-engineering evidence yet.</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Changes to make</p>
                      <div className="mt-2 space-y-2">
                        {resumeResult!.nextMoves.length > 0 ? (
                          resumeResult!.nextMoves.map((move) => (
                            <p key={move} className="flex items-start gap-2 text-sm leading-6 text-slate-200">
                              <Target size={14} className="mt-1 flex-shrink-0 text-blue-300" />
                              {move}
                            </p>
                          ))
                        ) : (
                          <p className="text-sm leading-6 text-slate-300">Focus on stronger project impact and clearer measurable results.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
                      Skills and technologies to focus
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {resumeResult!.focusTechnologies.map((technology) => (
                        <span key={technology} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-100">
                          {technology}
                        </span>
                      ))}
                    </div>
                  </div>

                  {resumeResult!.matchedTerms.length > 0 && (
                    <div className="mt-6 border-t border-white/10 pt-5">
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Detected keywords</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {resumeResult!.matchedTerms.map((term) => (
                          <span key={term} className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-300">
                            {term}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="empty-result"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex min-h-[28rem] flex-col justify-center"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-blue-300">
                    {isAnalyzingResume ? <Loader2 size={22} className="animate-spin" /> : <Sparkles size={22} />}
                  </div>
                  <p className="mt-6 text-xs font-black uppercase tracking-[0.22em] text-blue-300">Personalized guidance</p>
                  <h3 className="mt-2 text-2xl font-black">
                    {isAnalyzingResume ? "Scanning your resume text." : "Your suitability report will appear here."}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    The result is not a rejection score. It shows how strongly the resume matches software-engineering roles and what to improve next.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </aside>
        </div>
      </section>
      )}

      <section
        id="software-engineering-essentials"
        className="relative left-1/2 mt-24 w-screen -translate-x-1/2 scroll-mt-8 overflow-hidden bg-[#f5f5f7] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-12">
          <div className="max-w-4xl">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-600">Learning essentials</p>
            <h2 className="mt-4 text-4xl font-black leading-[1.05] tracking-tight text-slate-950 sm:text-5xl">
              Build your bookshelf.
              <span className="text-slate-400"> Keep references that grow with you.</span>
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
              The right books sharpen how you think about code, systems, tradeoffs, debugging, and professional engineering habits.
            </p>
          </div>

          {false && (
          <>
          <div className="mt-14 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-blue-600">Workspace picks</p>
              <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                The gear that earns its place.
              </h3>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollRail(productRailRef.current, -1)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-700 transition hover:bg-slate-300 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-[#f5f5f7]"
                aria-label="Scroll workspace picks left"
              >
                <ChevronLeft size={19} />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(productRailRef.current, 1)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-700 transition hover:bg-slate-300 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-[#f5f5f7]"
                aria-label="Scroll workspace picks right"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>

          <div
            ref={productRailRef}
            className="-mx-6 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-8 sm:-mx-10 sm:px-10 lg:-mx-12 lg:px-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {productRecommendations.map((product, index) => (
              <motion.article
                key={product.title}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className={`group relative h-[510px] flex-none snap-start overflow-hidden rounded-[30px] shadow-[0_14px_38px_rgba(15,23,42,0.08)] ${
                  index === 0
                    ? "w-[86vw] max-w-[560px]"
                    : "w-[82vw] max-w-[440px]"
                }`}
                style={{ backgroundColor: product.background }}
              >
                <Image
                  src={product.image}
                  alt={`${product.title} recommendation`}
                  fill
                  sizes={index === 0 ? "(max-width: 640px) 86vw, 560px" : "(max-width: 640px) 82vw, 440px"}
                  className="object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
                />

                <div className="relative z-10 max-w-[360px] p-7 sm:p-8">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">{product.kicker}</p>
                  <h4 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-[1.75rem]">{product.title}</h4>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{product.description}</p>
                  <p className="mt-3 text-xs font-bold leading-5 text-slate-500">{product.features.join(" · ")}</p>
                  <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-sm font-black text-slate-950 shadow-sm backdrop-blur-sm">
                    <ShoppingBag size={15} className="text-blue-600" />
                    Budget {product.priceGuide}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
          </>
          )}

          <div className="mt-16 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-blue-600">Bookshelf</p>
              <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                Books that stay useful as you grow.
              </h3>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollRail(bookRailRef.current, -1)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-700 transition hover:bg-slate-300 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-[#f5f5f7]"
                aria-label="Scroll bookshelf left"
              >
                <ChevronLeft size={19} />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(bookRailRef.current, 1)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-700 transition hover:bg-slate-300 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-[#f5f5f7]"
                aria-label="Scroll bookshelf right"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>

          <div
            ref={bookRailRef}
            className="-mx-6 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-8 sm:-mx-10 sm:px-10 lg:-mx-12 lg:px-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {bookRecommendations.map((book, index) => (
              <motion.article
                key={book.title}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="group relative h-[530px] w-[82vw] max-w-[390px] flex-none snap-start overflow-hidden rounded-[30px] bg-white p-7 shadow-[0_14px_38px_rgba(15,23,42,0.08)] sm:p-8"
              >
                <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">{book.kicker}</p>
                <h4 className="mt-2 text-2xl font-black tracking-tight text-slate-950">{book.title}</h4>
                <p className="mt-2 text-sm font-bold text-slate-500">{book.author}</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{book.description}</p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-600">{book.step}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-black text-slate-600">
                    {book.priceGuide}
                  </span>
                </div>

                <div className="absolute bottom-7 left-1/2 h-[245px] w-[168px] -translate-x-1/2 [perspective:900px]">
                  <div
                    className="relative h-full w-full overflow-hidden rounded-r-[14px] border border-black/10 shadow-[18px_24px_38px_rgba(15,23,42,0.24)] transition duration-500 ease-out [transform:rotateY(-12deg)_rotateZ(-2deg)] group-hover:[transform:rotateY(-5deg)_rotateZ(0deg)_translateY(-6px)]"
                    style={{ background: book.coverBackground, color: book.coverText }}
                  >
                    <div className="absolute inset-y-0 left-0 w-3 bg-black/20" />
                    <div
                      className="absolute -right-10 -top-8 h-28 w-28 rounded-full opacity-80"
                      style={{ backgroundColor: book.coverAccent }}
                    />
                    <div
                      className="absolute -bottom-12 -left-12 h-32 w-32 rounded-full opacity-25"
                      style={{ backgroundColor: book.coverAccent }}
                    />
                    <div className="relative flex h-full flex-col p-5 pl-6">
                      <span className="text-[10px] font-black uppercase tracking-[0.22em] opacity-70">Software engineering</span>
                      <span className="mt-8 text-xl font-black leading-[1.05] tracking-tight">{book.title}</span>
                      <span className="mt-auto text-[10px] font-bold leading-4 opacity-75">{book.author}</span>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          <p className="mt-3 text-xs leading-5 text-slate-500">
            Book prices are general planning ranges and vary by region, format, sales, and whether you buy new or used.
          </p>
        </div>
      </section>
    </div>
  );
}
