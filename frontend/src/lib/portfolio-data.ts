export interface PortfolioProfile {
  name: string;
  roles: string[];
  headline: string;
  bio: string;
  aboutPhotoUrl: string;
  aboutIntro: { heading: string; text: string }[];
  resumeUrl: string;
  location: string;
  availability: string;
  avatarUrl: string | null;
  socialLinks: {
    github: string;
    linkedin: string;
    email: string;
    website: string;
  };
  stats: { label: string; value: number; suffix: string; description: string }[];
}

export interface ContactDefaults {
  email: string;
  phone: string;
  location: string;
}

export interface PortfolioSkill {
  name: string;
  level: number;
  category: "ml-ai" | "backend" | "frontend" | "data-science" | "devops";
  description: string;
  usedAt: string[];
}

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  category: string;
  techStack: string[];
  status: "completed" | "in-progress" | "planned";
  impact: string;
  repoUrl: string;
  demoUrl?: string;
  featured: boolean;
  gradient: string;
  /** Internal route — clicking the tile navigates here instead of the detail page */
  internalRoute?: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  period: string;
  description: string;
  technologies: string[];
}

export interface ClientLogo {
  name: string;
  logoUrl: string;
  degree?: string;
  period?: string;
}

// ── Clients / companies worked with ────────────────────────
// Drop matching PNG files (transparent background) into frontend/public/logos/
export const CLIENTS: ClientLogo[] = [
  {
    name: "University of New Haven",
    logoUrl: "/university.jpg",
    degree: "Master's",
    period: "August 2023 – May 2025",
  },
];

// The registered user account that owns this portfolio — only this account
// sees the "change photo" controls on the live page.
export const OWNER_USER_ID = 1;

// ── Profile ──────────────────────────────────────────────
export const PROFILE: PortfolioProfile = {
  name: "Sriram Banothu",
  roles: ["Full Stack Developer", "Software Engineer"],
  headline: "AI/ML Engineer @ AMD — Grad Student — AI/ML Researcher",
  bio: "Passionate Full Stack Developer and AI/ML Engineer building scalable web applications and intelligent systems.",
  aboutPhotoUrl: "/Myself.jpg",
  aboutIntro: [
    {
      heading: "Engineering Intelligence Across Industries",
      text: "For the past 6 years, I've worked as an AI/ML Engineer architecting systems across some of the world's most complex and heavily regulated industries — from flight network optimization in Aviation and autonomous systems in Automotive, to data-critical pipelines in Healthcare and Banking. What drives my work is domain adaptability: I love diving into new industries, dismantling complex problems, and exploring the latest technologies to build software that performs under pressure.",
    },
    {
      heading: "Beyond the Terminal",
      text: "When I'm not configuring pipelines or testing new frameworks, I bring that same discipline and competitive drive to physical training — whether I'm lifting at the gym or on the football pitch.",
    },
  ],
  // Drop the file at frontend/public/resume.pdf
  resumeUrl: "/resume.pdf",
  location: "United States",
  availability: "Open to opportunities",
  avatarUrl: "/firstimage.jpg",
  socialLinks: {
    github: "https://github.com/bsriramtechie28-star",
    linkedin: "https://www.linkedin.com/in/sriramba/",
    email: "b.Sriramtechie28@gmail.com",
    website: "https://github.com/bsriramtechie28-star",
  },
  stats: [
    { label: "Experience", value: 10, suffix: "+", description: "Years in AI/ML engineering" },
    { label: "Accuracy", value: 92, suffix: "%", description: "Extraction accuracy achieved" },
    { label: "Users", value: 135, suffix: "+", description: "Enterprise users onboarded" },
    { label: "Efficiency", value: 70, suffix: "%", description: "Manual review time reduced" },
  ],
};

// ── Contact details (shown in the Contact section) ────────
// These are only FALLBACKS, used before/if the saved values
// can't be loaded. The live values are edited on the page
// itself (sign in as OWNER_USER_ID, click "Edit contact
// details") and are stored on your user account.
// An empty string means the line is hidden.
export const CONTACT_DEFAULTS: ContactDefaults = {
  email: PROFILE.socialLinks.email,
  phone: "",
  location: PROFILE.location,
};

// ── Skills ───────────────────────────────────────────────
export const SKILLS: PortfolioSkill[] = [
  // ML / AI
  {
    name: "Generative AI & LLMs",
    level: 95,
    category: "ml-ai",
    description: "Building production systems with GPT-4, Claude, Gemini, BERT, T5, and LLaMA for text generation, summarization, and document intelligence.",
    usedAt: [
      "Fiserv — Automated test generation with AWS Bedrock (Claude 3.5) and GPT-4",
      "Comcast — Document intelligence platform using Azure OpenAI GPT-4 for clause extraction and compliance",
      "Charter — GenAI conversational assistant with Google Vertex AI (Gemini Pro)",
    ],
  },
  {
    name: "RAG & Agentic AI",
    level: 94,
    category: "ml-ai",
    description: "Designing Retrieval-Augmented Generation pipelines with vector search, hybrid retrieval (semantic + BM25), and multi-agent orchestration.",
    usedAt: [
      "Fiserv — Agentic RAG with Pinecone vector DB, hybrid search, and cross-encoder re-ranking for 'Worktop' platform",
      "Comcast — RAG architecture with Azure AI Search for legal document Q&A achieving 92% extraction accuracy",
      "Charter — Embedded 10M+ chat transcripts into Google Vector Search for contextual retrieval",
    ],
  },
  {
    name: "LangChain / LangGraph",
    level: 92,
    category: "ml-ai",
    description: "Orchestrating complex AI workflows with LangChain for chaining LLM calls and LangGraph for stateful multi-agent graphs with cyclic branching.",
    usedAt: [
      "Fiserv — LangGraph stateful orchestration with supervisor/worker patterns for test generation agents",
      "Comcast — LangGraph multi-agent workflows (retrieval agent, risk agent, summary agent) for document processing",
      "Charter — LangChain integration with Google Vertex AI for customer support automation",
    ],
  },
  {
    name: "Prompt Engineering",
    level: 93,
    category: "ml-ai",
    description: "Crafting zero-shot, few-shot, and chain-of-thought prompts. Building prompt management systems with version control and dynamic few-shot injection.",
    usedAt: [
      "Fiserv — Prompt management system with versioned prompts and dynamic few-shot examples from datasets",
      "Comcast — Zero-shot, few-shot, and CoT prompting for clause classification and legal reasoning",
      "Charter — Structured prompting framework for multi-turn customer support reasoning",
    ],
  },
  {
    name: "PyTorch",
    level: 90,
    category: "ml-ai",
    description: "Deep learning framework for building and training neural networks — CNNs, RNNs, LSTMs, and Transformer architectures.",
    usedAt: [
      "Charter — Hybrid CNN + RNN architecture with attention mechanisms for intent classification across 200+ categories",
      "Flair Network — LSTM-based time series forecasting for FMCG demand prediction",
    ],
  },
  {
    name: "TensorFlow / Keras",
    level: 88,
    category: "ml-ai",
    description: "End-to-end ML platform for model building, training, and deployment with high-level Keras API and TensorFlow Serving.",
    usedAt: [
      "Charter — TensorFlow models for customer intent classification and sentiment detection",
      "Flair Network — Deep learning models for demand forecasting and anomaly detection",
    ],
  },
  {
    name: "HuggingFace Transformers",
    level: 90,
    category: "ml-ai",
    description: "Pre-trained transformer models for NLP tasks — embeddings, classification, generation, and fine-tuning with the Transformers library.",
    usedAt: [
      "Fiserv — Sentence Transformers (all-MiniLM-L6-v2) for semantic embeddings stored in Pinecone",
      "Comcast — Embedding-based search with Sentence Transformers for document retrieval",
      "Charter — BERT embeddings for intent classification enrichment",
    ],
  },
  {
    name: "NLP & Sentiment Analysis",
    level: 92,
    category: "ml-ai",
    description: "Text mining, named entity recognition (NER), sentiment analysis, topic modeling (LDA), and text classification pipelines.",
    usedAt: [
      "Fiserv — NER with spaCy for extracting entities from Jira requirements, achieving 92% extraction accuracy",
      "Comcast — NER for parties, dates, monetary amounts; sentiment analysis to flag risky contract clauses",
      "Charter — Sentiment analysis to detect customer frustration and auto-route to live agents",
      "Technotrust — TF-IDF and VADER sentiment analysis for customer feedback classification",
    ],
  },
  {
    name: "Computer Vision (CNN)",
    level: 85,
    category: "ml-ai",
    description: "Convolutional neural networks for image classification, object detection, and document image preprocessing with OpenCV.",
    usedAt: [
      "Fiserv — AWS Textract + OpenCV for OCR preprocessing of scanned Jira attachments and technical specs",
      "Comcast — Azure AI Document Intelligence + OpenCV for scanned document processing",
    ],
  },
  {
    name: "Fine-Tuning (LoRA/QLoRA)",
    level: 88,
    category: "ml-ai",
    description: "Parameter-efficient fine-tuning of large language models using Low-Rank Adaptation (LoRA) and Quantized LoRA (QLoRA) with PEFT.",
    usedAt: [
      "Comcast — Fine-tuned Azure OpenAI GPT models with LoRA/QLoRA on NVIDIA A100 GPUs for legal/compliance domain, achieving 90%+ accuracy with 60% lower compute cost",
    ],
  },
  // Backend
  {
    name: "Python",
    level: 96,
    category: "backend",
    description: "Primary programming language for AI/ML, backend services, ETL pipelines, and automation. Proficient in async/concurrency patterns.",
    usedAt: [
      "Fiserv — Core language for Agentic AI platform with async concurrency",
      "Comcast — Backend services and LangChain workflows",
      "Charter — ML pipelines, model training, and Cloud Run services",
      "Flair Network — ETL pipelines, FastAPI services, and ML model development",
      "Technotrust — ETL automation, Flask/FastAPI APIs, and ML models",
    ],
  },
  {
    name: "FastAPI",
    level: 92,
    category: "backend",
    description: "High-performance async Python web framework for building REST APIs with automatic OpenAPI documentation and type validation.",
    usedAt: [
      "Fiserv — REST/WebSocket APIs for the Worktop AI platform",
      "Comcast — Real-time dashboards with FastAPI backend",
      "Flair Network — Model inference APIs serving forecasting predictions to Power BI dashboards",
      "Technotrust — Modular backend APIs for telecom/retail data delivery",
      "Social Plus - Full social media platform backend with JWT auth, CRUD, and file uploads",
    ],
  },
  {
    name: "Flask",
    level: 85,
    category: "backend",
    description: "Lightweight Python web framework for building REST APIs and microservices with flexible routing and middleware.",
    usedAt: [
      "Technotrust — Flask APIs for customer and transaction data serving reporting dashboards",
    ],
  },
  {
    name: "C# / .NET",
    level: 80,
    category: "backend",
    description: "Enterprise backend development with ASP.NET Core, Azure Functions, and .NET 6/7 for building serverless and microservice architectures.",
    usedAt: [
      "Comcast — Azure Functions in C#/.NET exposing REST APIs for document ingestion, extraction, and summarization",
    ],
  },
  {
    name: "SQL / PostgreSQL",
    level: 90,
    category: "backend",
    description: "Relational database design, complex queries, stored procedures, performance tuning, and full-text search with PostgreSQL.",
    usedAt: [
      "Fiserv — PostgreSQL databases for test artifacts and agent state management",
      "Flair Network — Database design for forecasting data storage and retrieval",
      "Technotrust — MySQL/PostgreSQL for ETL pipelines and reporting; SQL query performance tuning reducing latency by 30%",
      "Social Plus - PostgreSQL with SQLAlchemy ORM for social media platform",
    ],
  },
  {
    name: "SQLAlchemy",
    level: 88,
    category: "backend",
    description: "Python SQL toolkit and ORM for database abstraction, model definitions, migrations, and query building.",
    usedAt: [
      "Technotrust — SQLAlchemy for ETL pipeline data extraction and transformation",
      "Social Plus - Full ORM layer with Alembic migrations for the social media platform",
    ],
  },
  {
    name: "REST APIs",
    level: 93,
    category: "backend",
    description: "Designing and building RESTful web services with OpenAPI/Swagger documentation, authentication, and versioning.",
    usedAt: [
      "Fiserv — REST/WebSocket APIs with MCP integration for agent orchestration",
      "Comcast — REST APIs for document intelligence platform with React dashboard",
      "Charter — Cloud Run WebSocket APIs for streaming LLM responses",
      "Flair Network — Model inference REST endpoints integrated with dashboards",
      "Technotrust — RESTful services documented with OpenAPI/Swagger",
    ],
  },
  // Frontend
  {
    name: "React.js",
    level: 82,
    category: "frontend",
    description: "Component-based UI library for building interactive dashboards, real-time data visualizations, and single-page applications.",
    usedAt: [
      "Fiserv — React.js dashboards for real-time test generation and agent monitoring",
      "Comcast — React.js dashboard with WebSocket for real-time AI response streaming",
      "Charter — Interactive dashboard for streaming conversational AI responses",
      "Flair Network — React.js dashboards for sales forecasts and inventory visualization",
    ],
  },
  {
    name: "Next.js",
    level: 80,
    category: "frontend",
    description: "React framework with server-side rendering, static generation, API routes, and App Router for production web applications.",
    usedAt: [
      "Social Plus - Full-stack social media platform with Next.js App Router, TypeScript, and Tailwind CSS",
      "Portfolio — Personal portfolio site with immersive Active Theory-inspired design",
    ],
  },
  {
    name: "TypeScript",
    level: 78,
    category: "frontend",
    description: "Typed superset of JavaScript for building scalable, maintainable frontend and full-stack applications with strong type safety.",
    usedAt: [
      "Fiserv — TypeScript for frontend Angular components",
      "Social Plus - Full TypeScript codebase for Next.js social media platform",
    ],
  },
  {
    name: "Angular",
    level: 75,
    category: "frontend",
    description: "Enterprise frontend framework with dependency injection, RxJS, and modular architecture for large-scale applications.",
    usedAt: [
      "Fiserv — Angular + TypeScript frontend for the Worktop AI platform",
    ],
  },
  // Data Science
  {
    name: "Pandas / NumPy",
    level: 94,
    category: "data-science",
    description: "Data manipulation, analysis, and numerical computing for ML pipelines, feature engineering, and exploratory data analysis.",
    usedAt: [
      "Flair Network — Data preprocessing and feature engineering for demand forecasting models",
      "Technotrust — ETL pipelines and data transformation for telecom/retail reporting",
      "Charter — Data analysis for customer interaction patterns and support metrics",
    ],
  },
  {
    name: "PySpark / Databricks",
    level: 88,
    category: "data-science",
    description: "Distributed data processing at scale with Apache Spark on Databricks for ETL, feature engineering, and large-scale data transformations.",
    usedAt: [
      "Comcast — Azure Databricks for indexing, semantic chunking, and distributed document processing",
      "Charter — PySpark on Cloud Dataflow for distributed data preprocessing and embedding generation",
      "Flair Network — PySpark ETL pipelines on Databricks for ingesting sales, distribution, and warehouse data",
    ],
  },
  {
    name: "Scikit-learn / XGBoost",
    level: 92,
    category: "data-science",
    description: "Classical ML algorithms for classification, regression, clustering, and model evaluation with cross-validation and hyperparameter tuning.",
    usedAt: [
      "Flair Network — Isolation Forest for anomaly detection; regression models for demand forecasting ensemble",
      "Technotrust — Logistic regression and decision trees for churn prediction and ticket categorization",
    ],
  },
  {
    name: "Tableau / Power BI",
    level: 85,
    category: "data-science",
    description: "Business intelligence and data visualization platforms for interactive dashboards, KPI tracking, and executive reporting.",
    usedAt: [
      "Flair Network — Power BI dashboards for real-time sales forecasts and inventory visualization",
      "Technotrust — Tableau and Power BI for client reporting and business intelligence",
    ],
  },
  {
    name: "Matplotlib / Seaborn",
    level: 88,
    category: "data-science",
    description: "Python visualization libraries for statistical plots, model performance charts, and exploratory data analysis.",
    usedAt: [
      "Flair Network — Visualization of forecasting results and anomaly detection outputs",
      "Technotrust — Data profiling and ad-hoc analysis visualizations in Jupyter notebooks",
    ],
  },
  {
    name: "Statistical Modeling",
    level: 90,
    category: "data-science",
    description: "Hypothesis testing (T-tests, ANOVA), A/B testing, regression analysis, PCA, and probabilistic modeling for data-driven decisions.",
    usedAt: [
      "Flair Network — Time-series diagnostics (ADF, PACF, seasonal decomposition) achieving 85% forecast accuracy",
      "Comcast — A/B testing in Azure AI Studio for prompt tuning to minimize hallucinations",
      "Technotrust — Statistical modeling for healthcare and retail risk classification",
    ],
  },
  {
    name: "Time Series (LSTM/Prophet)",
    level: 88,
    category: "data-science",
    description: "Forecasting with ARIMA, SARIMA, LSTM, Prophet, and Transformer models for demand prediction and trend analysis.",
    usedAt: [
      "Flair Network — LSTM + Prophet demand forecasting improving accuracy by 30% and reducing stock-outs by 40%",
      "Flair Network — ARIMA/SARIMA with seasonal decomposition for inventory planning",
    ],
  },
  // DevOps / Cloud
  {
    name: "AWS (SageMaker/Bedrock)",
    level: 90,
    category: "devops",
    description: "AWS ML services — SageMaker for model training/deployment, Bedrock for managed LLMs, plus S3, Lambda, Glue, EC2, EKS, and IAM.",
    usedAt: [
      "Fiserv — AWS Bedrock (Claude 3.5), EC2, S3, VPC, Terraform IaC for the Worktop platform",
      "Flair Network — AWS SageMaker for model serving at scale; CloudWatch for monitoring",
    ],
  },
  {
    name: "Azure (ML/AI Studio)",
    level: 88,
    category: "devops",
    description: "Azure AI services — Azure ML, AI Studio, OpenAI Service, AI Search, Functions, Blob Storage, DevOps, and AKS.",
    usedAt: [
      "Comcast — Azure OpenAI, Azure ML (A100 GPUs), AI Search, Azure Functions, AKS, Databricks, and Azure DevOps CI/CD for document intelligence platform",
    ],
  },
  {
    name: "GCP (Vertex AI)",
    level: 85,
    category: "devops",
    description: "Google Cloud AI — Vertex AI, BigQuery, Cloud Run, Dataflow, Cloud Composer, GKE, and Vector Search.",
    usedAt: [
      "Charter — Google Vertex AI (Gemini Pro), BigQuery, Cloud Run, Cloud Dataflow, Cloud Composer (Airflow), and GKE for conversational AI platform",
    ],
  },
  {
    name: "Docker / Kubernetes",
    level: 88,
    category: "devops",
    description: "Containerization with Docker and orchestration with Kubernetes (AKS/GKE/EKS) for scalable, fault-tolerant deployments.",
    usedAt: [
      "Fiserv — Docker containers deployed on Kubernetes with Terraform IaC",
      "Comcast — Docker + AKS monorepo deployment for document intelligence platform",
      "Charter — Docker containers on GKE clusters with auto-scaling and load balancing",
      "Flair Network — Docker + EKS for forecasting solution with fault tolerance",
    ],
  },
  {
    name: "MLflow / Airflow",
    level: 87,
    category: "devops",
    description: "ML lifecycle management with MLflow for experiment tracking and model registry; Airflow for workflow orchestration and DAG scheduling.",
    usedAt: [
      "Flair Network — MLflow tracking on Databricks + Airflow DAGs for automated weekly model retraining, reducing maintenance time by 60%",
      "Charter — Vertex AI Pipelines + Kubeflow for end-to-end model training orchestration",
    ],
  },
  {
    name: "Terraform (IaC)",
    level: 82,
    category: "devops",
    description: "Infrastructure as Code for provisioning cloud resources — EC2, S3, VPC, networking — with state management and zero-downtime deployments.",
    usedAt: [
      "Fiserv — Terraform to provision AWS infrastructure (EC2, S3, VPC) with automated state management for the Worktop platform",
    ],
  },
  {
    name: "GitHub Actions CI/CD",
    level: 88,
    category: "devops",
    description: "Automated CI/CD pipelines for testing, building Docker images, and deploying to cloud environments with GitHub Actions workflows.",
    usedAt: [
      "Fiserv — GitHub Actions workflows for unit tests, Docker builds, and AWS deployment",
      "Flair Network — GitHub Actions CI/CD for automated versioning and model deployments",
      "Technotrust — CI/CD workflows with Pytest for data validation and QA testing",
    ],
  },
  {
    name: "Vector DBs (Pinecone/FAISS)",
    level: 90,
    category: "devops",
    description: "Vector databases for storing and retrieving high-dimensional embeddings — Pinecone for production, FAISS for local caching and prototyping.",
    usedAt: [
      "Fiserv — Pinecone (production) + FAISS (local caching) for semantic search with hybrid retrieval and cross-encoder re-ranking",
      "Comcast — Azure AI Search as vector store for document embeddings with semantic search and re-ranking",
      "Charter — Google Vector Search for 10M+ embedded chat transcripts with hybrid BM25 ranking",
    ],
  },
];

export const SKILL_CATEGORIES: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "ml-ai", label: "ML / AI" },
  { key: "backend", label: "Backend" },
  { key: "frontend", label: "Frontend" },
  { key: "data-science", label: "Data Science" },
  { key: "devops", label: "DevOps" },
];

// ── Projects ─────────────────────────────────────────────
// Update repoUrl / demoUrl once you create the actual GitHub repos.
export const PROJECTS: PortfolioProject[] = [
  {
    id: "sentimentscope",
    title: "SentimentScope",
    category: "NLP / Real-Time Analytics",
    description:
      "Real-time NLP pipeline that analyzes sentiment from social media data with a live visualization dashboard.",
    techStack: ["Python", "HuggingFace", "FastAPI", "React", "Plotly", "PostgreSQL"],
    status: "completed",
    impact: "Processes 10K+ tweets/hour with 94% accuracy using fine-tuned DistilBERT",
    repoUrl: "#",
    featured: true,
    gradient: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
  },
  {
    id: "visionapi",
    title: "VisionAPI",
    category: "Computer Vision / MLOps",
    description:
      "Production-grade image classification REST API with a custom-trained CNN, deployed with Docker and CI/CD.",
    techStack: ["PyTorch", "FastAPI", "Docker", "AWS EC2", "GitHub Actions", "React"],
    status: "completed",
    impact: "Classifies 15 product categories at 97.3% accuracy, serves 500 req/s",
    repoUrl: "#",
    featured: true,
    gradient: "linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)",
  },
  {
    id: "recsys",
    title: "RecSys",
    category: "Recommendation Systems",
    description:
      "Hybrid recommendation engine combining collaborative filtering and content-based approaches for movie and product suggestions.",
    techStack: ["PyTorch", "Scikit-learn", "Pandas", "FastAPI", "PostgreSQL", "Redis"],
    status: "completed",
    impact: "Improved recommendation relevance by 34% over baseline using hybrid CF + content model",
    repoUrl: "#",
    featured: true,
    gradient: "linear-gradient(135deg, #0a0a0a, #1a0a2e, #2d1b69)",
  },
  {
    id: "documind",
    title: "DocuMind",
    category: "RAG / Generative AI",
    description:
      "RAG-based document Q&A system that answers questions about uploaded documents using vector search and LLMs.",
    techStack: ["LangChain", "ChromaDB", "OpenAI API", "FastAPI", "Next.js", "Tailwind CSS"],
    status: "completed",
    impact: "Achieves 89% answer accuracy on domain-specific documents with sub-2s response time",
    repoUrl: "#",
    featured: true,
    gradient: "linear-gradient(135deg, #0d1117, #161b22, #21262d)",
  },
  {
    id: "forecastml",
    title: "ForecastML",
    category: "AutoML / Time Series",
    description:
      "AutoML platform that selects and tunes the best forecasting model (ARIMA, Prophet, LSTM, Transformer) for any time series dataset.",
    techStack: ["Python", "PyTorch", "Prophet", "Statsmodels", "Streamlit", "Plotly"],
    status: "in-progress",
    impact: "AutoML model selection beats manual tuning in 78% of benchmarks tested",
    repoUrl: "#",
    featured: true,
    gradient: "linear-gradient(135deg, #0c0c1d, #1b2838, #1a3a4a)",
  },
  {
    id: "mlpipeline",
    title: "ML Pipeline",
    category: "MLOps / Infrastructure",
    description:
      "End-to-end MLOps pipeline with automated training, A/B testing, model versioning, monitoring, and drift detection.",
    techStack: ["MLflow", "DVC", "Docker", "Kubernetes", "GitHub Actions", "Prometheus", "Grafana"],
    status: "in-progress",
    impact: "Reduced model deployment time from days to hours with automated CI/CD pipeline",
    repoUrl: "#",
    featured: false,
    gradient: "linear-gradient(135deg, #0d0d0d, #1a1a2e, #252550)",
  },
  {
    id: "agentforge",
    title: "AgentForge",
    category: "AI Agents / Multi-Agent Systems",
    description:
      "Framework for building and orchestrating multiple AI agents that collaborate on complex tasks like code review and research.",
    techStack: ["Python", "LangGraph", "Anthropic API", "FastAPI", "WebSockets", "React"],
    status: "planned",
    impact: "Agents collaboratively complete code review tasks 3x faster than single-agent approaches",
    repoUrl: "#",
    featured: false,
    gradient: "linear-gradient(135deg, #0a0a0a, #0d1b2a, #1b3a4b)",
  },
  {
    id: "socialplus",
    title: "Social Plus",
    category: "Full-Stack / Social Platform",
    description:
      "Production-ready social media platform featuring a modern glassmorphism UI, real-time interactions, and JWT auth. Built with FastAPI, Next.js, and Tailwind CSS.",
    techStack: ["FastAPI", "PostgreSQL", "Next.js", "TypeScript", "SQLAlchemy", "Docker"],
    status: "completed",
    impact: "Full-stack app with auth, CRUD, file uploads, real-time notifications — live and interactive",
    repoUrl: "#",
    demoUrl: "/dashboard",
    featured: true,
    gradient: "linear-gradient(135deg, #0f0f0f, #1a0f2e, #2a1a4e)",
    internalRoute: "/dashboard",
  },
];

// ── Experience ───────────────────────────────────────────
export const EXPERIENCE: ExperienceItem[] = [
  {
    title: "Sr. AI/ML Engineer",
    company: "Fiserv",
    period: "Jan 2025 — Present",
    description:
      "Built 'Worktop' — an Agentic AI platform for automated test generation. Designed end-to-end RAG architecture with LangGraph orchestration, MCP integration, and Pinecone vector search. Onboarded 135+ users across 24 teams, achieving 92% extraction accuracy and reducing manual review by 70%.",
    technologies: ["LangGraph", "LangChain", "AWS Bedrock", "Pinecone", "FAISS", "Python", "Pydantic", "Docker", "Kubernetes", "Terraform"],
  },
  {
    title: "Sr. AI/ML Engineer",
    company: "Comcast",
    period: "Aug 2023 — Dec 2024",
    description:
      "Designed a Generative AI document intelligence platform for automated clause extraction, risk flagging, and compliance checks. Built agentic workflows with LangGraph, fine-tuned LLMs with LoRA/QLoRA on Azure A100 GPUs, achieving 90%+ domain-specific accuracy.",
    technologies: ["Azure OpenAI", "LangGraph", "LangChain", "Azure ML", "React.js", "C#/.NET", "Docker", "AKS", "LoRA/QLoRA"],
  },
  {
    title: "AI/ML Engineer",
    company: "Charter Communications",
    period: "Dec 2019 — Jul 2023",
    description:
      "Enhanced customer support with a GenAI conversational assistant handling 45% of Tier-1 queries. Built intent classification with CNN+RNN+BERT achieving 88% accuracy, reducing response time by 60% and improving CSAT by 20%.",
    technologies: ["Google Vertex AI", "LangChain", "BERT", "PyTorch", "TensorFlow", "PySpark", "BigQuery", "GKE", "Docker"],
  },
  {
    title: "Data Scientist",
    company: "Flair Network Systems",
    period: "Jan 2016 — Aug 2019",
    description:
      "Built AI-powered demand forecasting with LSTM and Prophet, improving accuracy by 30% and reducing stock-outs by 40%. Developed PySpark ETL pipelines on Databricks and automated MLOps with MLflow and Airflow.",
    technologies: ["PyTorch", "Prophet", "PySpark", "Databricks", "MLflow", "Airflow", "FastAPI", "AWS SageMaker", "Power BI"],
  },
  {
    title: "Python Developer",
    company: "Technotrust Solutions",
    period: "May 2014 — Dec 2015",
    description:
      "Developed Python ETL pipelines and REST APIs for telecom and retail clients. Built ML models for churn prediction and sentiment analysis, reducing manual reporting by 70% and improving report delivery speed by 80%.",
    technologies: ["Python", "Flask", "FastAPI", "Pandas", "Scikit-learn", "MySQL", "PostgreSQL", "Pytest", "REST APIs"],
  },
];
