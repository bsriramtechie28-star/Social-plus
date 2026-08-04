export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

export type SectorCourse = {
  name: string;
  level: CourseLevel;
  duration: string;
  description: string;
};

export type TopicDetail = {
  slug: string;
  name: string;
  description: string;
  icon: string;
  courses: SectorCourse[];
  skills: string[];
  certifications: string[];
  careers: string[];
};

export type KnowledgeSectorDetail = {
  sectorSlug: string;
  topics: TopicDetail[];
};

export const KNOWLEDGE_SECTOR_DETAILS: KnowledgeSectorDetail[] = [
  {
    sectorSlug: "information-technology",
    topics: [
      {
        slug: "software-development",
        name: "Software Development",
        description:
          "Learn to design, build, and maintain software systems from scratch using modern languages and engineering practices.",
        icon: "💻",
        courses: [
          {
            name: "Introduction to Programming",
            level: "Beginner",
            duration: "4 weeks",
            description: "Core logic, variables, loops, functions using Python or JavaScript.",
          },
          {
            name: "Data Structures & Algorithms",
            level: "Intermediate",
            duration: "8 weeks",
            description: "Arrays, trees, graphs, sorting — essential for technical interviews.",
          },
          {
            name: "Object-Oriented Programming",
            level: "Intermediate",
            duration: "6 weeks",
            description: "Classes, inheritance, polymorphism, encapsulation in Java or Python.",
          },
          {
            name: "Design Patterns & Clean Code",
            level: "Advanced",
            duration: "5 weeks",
            description: "SOLID principles, Gang of Four patterns, refactoring techniques.",
          },
          {
            name: "System Design",
            level: "Advanced",
            duration: "6 weeks",
            description: "Scalable architectures, load balancers, databases, microservices.",
          },
        ],
        skills: ["Python", "Java", "C++", "Git & Version Control", "Unit Testing", "Code Review", "REST APIs", "Agile / Scrum"],
        certifications: ["AWS Certified Developer", "Oracle Java SE Programmer", "Google Associate Developer"],
        careers: ["Software Engineer", "Backend Developer", "Full-Stack Developer", "Software Architect"],
      },
      {
        slug: "web-app-development",
        name: "Web & App Development",
        description:
          "Build responsive websites, web apps, and mobile applications for billions of users worldwide.",
        icon: "🌐",
        courses: [
          {
            name: "HTML, CSS & Responsive Design",
            level: "Beginner",
            duration: "3 weeks",
            description: "Structure, style, and layout — the foundation of every website.",
          },
          {
            name: "JavaScript & TypeScript",
            level: "Beginner",
            duration: "6 weeks",
            description: "DOM manipulation, async programming, ES6+, type safety.",
          },
          {
            name: "React or Next.js",
            level: "Intermediate",
            duration: "8 weeks",
            description: "Component-based UIs, routing, state management, SSR.",
          },
          {
            name: "Node.js & REST APIs",
            level: "Intermediate",
            duration: "6 weeks",
            description: "Server-side JavaScript, Express, authentication, database integration.",
          },
          {
            name: "React Native or Flutter",
            level: "Intermediate",
            duration: "8 weeks",
            description: "Cross-platform mobile apps for iOS and Android.",
          },
          {
            name: "Full-Stack Capstone Project",
            level: "Advanced",
            duration: "6 weeks",
            description: "End-to-end product: frontend, backend, deployment, CI/CD.",
          },
        ],
        skills: ["React / Next.js", "TypeScript", "Node.js", "REST & GraphQL", "Tailwind CSS", "MongoDB / PostgreSQL", "Deployment (Vercel/AWS)"],
        certifications: ["Meta Front-End Developer Certificate", "Meta Back-End Developer Certificate", "freeCodeCamp Full-Stack"],
        careers: ["Frontend Developer", "Backend Developer", "Full-Stack Developer", "Mobile App Developer"],
      },
      {
        slug: "cybersecurity",
        name: "Cybersecurity",
        description:
          "Protect systems, networks, and data from digital attacks. One of the fastest growing fields in tech.",
        icon: "🛡️",
        courses: [
          {
            name: "Networking & Security Fundamentals",
            level: "Beginner",
            duration: "4 weeks",
            description: "TCP/IP, firewalls, VPNs, DNS — the backbone of security knowledge.",
          },
          {
            name: "Ethical Hacking & Penetration Testing",
            level: "Intermediate",
            duration: "10 weeks",
            description: "Kali Linux, Metasploit, reconnaissance, exploitation, reporting.",
          },
          {
            name: "Cryptography & PKI",
            level: "Intermediate",
            duration: "5 weeks",
            description: "Encryption, hashing, SSL/TLS, certificates, key management.",
          },
          {
            name: "Incident Response & Forensics",
            level: "Advanced",
            duration: "6 weeks",
            description: "Malware analysis, SIEM tools, log analysis, chain of custody.",
          },
          {
            name: "Cloud Security",
            level: "Advanced",
            duration: "6 weeks",
            description: "IAM, cloud-native threats, zero trust, AWS/Azure security services.",
          },
        ],
        skills: ["Linux", "Kali Linux", "Wireshark", "Nmap", "Metasploit", "SIEM (Splunk)", "Firewall Config", "Risk Assessment"],
        certifications: ["CompTIA Security+", "CEH (Certified Ethical Hacker)", "CISSP", "OSCP", "CompTIA CySA+"],
        careers: ["Security Analyst", "Penetration Tester", "SOC Analyst", "Security Engineer", "CISO"],
      },
      {
        slug: "cloud-computing",
        name: "Cloud Computing",
        description:
          "Deploy, manage, and scale infrastructure on AWS, Azure, or GCP. Cloud skills are mandatory in modern tech.",
        icon: "☁️",
        courses: [
          {
            name: "Cloud Fundamentals",
            level: "Beginner",
            duration: "3 weeks",
            description: "What is cloud? IaaS, PaaS, SaaS, regions, availability zones.",
          },
          {
            name: "AWS Core Services",
            level: "Intermediate",
            duration: "8 weeks",
            description: "EC2, S3, RDS, Lambda, VPC, IAM — the most in-demand cloud platform.",
          },
          {
            name: "Infrastructure as Code (Terraform)",
            level: "Intermediate",
            duration: "5 weeks",
            description: "Provision and manage cloud resources with code.",
          },
          {
            name: "Cloud Architecture & Design",
            level: "Advanced",
            duration: "7 weeks",
            description: "High availability, disaster recovery, multi-cloud, cost optimization.",
          },
          {
            name: "Serverless & Containers",
            level: "Advanced",
            duration: "6 weeks",
            description: "Docker, Kubernetes, Lambda, ECS — modern deployment patterns.",
          },
        ],
        skills: ["AWS / Azure / GCP", "Terraform", "Docker", "Kubernetes", "Bash Scripting", "IAM & Security", "Serverless", "Cost Management"],
        certifications: ["AWS Solutions Architect Associate", "Azure Administrator AZ-104", "GCP Associate Cloud Engineer", "Terraform Associate"],
        careers: ["Cloud Engineer", "Solutions Architect", "Cloud Developer", "DevOps/Cloud Specialist"],
      },
      {
        slug: "data-science-analytics",
        name: "Data Science & Analytics",
        description:
          "Extract insights from data using statistics, visualization, and machine learning to drive business decisions.",
        icon: "📊",
        courses: [
          {
            name: "Statistics & Probability",
            level: "Beginner",
            duration: "4 weeks",
            description: "Descriptive stats, distributions, hypothesis testing, p-values.",
          },
          {
            name: "Python for Data Science",
            level: "Beginner",
            duration: "6 weeks",
            description: "Pandas, NumPy, Matplotlib — essential data manipulation and plotting.",
          },
          {
            name: "SQL for Data Analysis",
            level: "Beginner",
            duration: "4 weeks",
            description: "Joins, aggregations, CTEs, window functions, query optimization.",
          },
          {
            name: "Data Visualization",
            level: "Intermediate",
            duration: "4 weeks",
            description: "Tableau, Power BI, Seaborn — telling stories with data.",
          },
          {
            name: "Machine Learning for Data Scientists",
            level: "Intermediate",
            duration: "8 weeks",
            description: "Regression, classification, clustering, feature engineering.",
          },
          {
            name: "Big Data & Pipelines",
            level: "Advanced",
            duration: "6 weeks",
            description: "Spark, Airflow, data lakes, ETL pipelines, streaming data.",
          },
        ],
        skills: ["Python (Pandas/NumPy)", "SQL", "Tableau / Power BI", "R", "Statistical Analysis", "A/B Testing", "Data Storytelling", "Excel Advanced"],
        certifications: ["Google Data Analytics Certificate", "IBM Data Science Professional", "Microsoft Power BI Data Analyst", "Databricks Data Engineer"],
        careers: ["Data Analyst", "Data Scientist", "BI Analyst", "Analytics Engineer", "Data Engineer"],
      },
      {
        slug: "artificial-intelligence-ml",
        name: "Artificial Intelligence / ML",
        description:
          "Build systems that learn from data and make intelligent decisions — the defining technology of the decade.",
        icon: "🤖",
        courses: [
          {
            name: "Machine Learning Fundamentals",
            level: "Beginner",
            duration: "6 weeks",
            description: "Supervised vs unsupervised, regression, decision trees, evaluation.",
          },
          {
            name: "Deep Learning & Neural Networks",
            level: "Intermediate",
            duration: "10 weeks",
            description: "CNNs, RNNs, transformers, backpropagation, TensorFlow/PyTorch.",
          },
          {
            name: "Natural Language Processing (NLP)",
            level: "Intermediate",
            duration: "8 weeks",
            description: "Text classification, embeddings, LLMs, BERT, prompt engineering.",
          },
          {
            name: "Computer Vision",
            level: "Intermediate",
            duration: "7 weeks",
            description: "Object detection, image segmentation, YOLO, OpenCV.",
          },
          {
            name: "MLOps & Model Deployment",
            level: "Advanced",
            duration: "6 weeks",
            description: "Model serving, monitoring, drift detection, CI/CD for ML.",
          },
          {
            name: "Generative AI & LLMs",
            level: "Advanced",
            duration: "6 weeks",
            description: "Fine-tuning LLMs, RAG, agents, LangChain, responsible AI.",
          },
        ],
        skills: ["Python", "TensorFlow / PyTorch", "Scikit-learn", "Hugging Face", "MLflow", "Feature Engineering", "Model Evaluation", "AI Ethics"],
        certifications: ["TensorFlow Developer Certificate", "AWS ML Specialty", "Google Professional ML Engineer", "DeepLearning.AI Deep Learning Specialization"],
        careers: ["ML Engineer", "AI Research Scientist", "NLP Engineer", "Computer Vision Engineer", "GenAI Engineer"],
      },
      {
        slug: "blockchain-web3",
        name: "Blockchain & Web3",
        description:
          "Build decentralized applications, smart contracts, and tokenized ecosystems on public blockchains.",
        icon: "⛓️",
        courses: [
          {
            name: "Blockchain Fundamentals",
            level: "Beginner",
            duration: "3 weeks",
            description: "Distributed ledgers, consensus mechanisms, Bitcoin, cryptographic proofs.",
          },
          {
            name: "Solidity & Smart Contracts",
            level: "Intermediate",
            duration: "8 weeks",
            description: "Write, test, and deploy contracts on Ethereum and EVM chains.",
          },
          {
            name: "DeFi & Token Economics",
            level: "Intermediate",
            duration: "5 weeks",
            description: "AMMs, liquidity pools, governance tokens, protocol design.",
          },
          {
            name: "Web3 Frontend (ethers.js / wagmi)",
            level: "Intermediate",
            duration: "6 weeks",
            description: "Connect wallets, read/write contracts, build dApps with React.",
          },
          {
            name: "Smart Contract Security & Auditing",
            level: "Advanced",
            duration: "7 weeks",
            description: "Re-entrancy, flash loans, formal verification, audit reports.",
          },
        ],
        skills: ["Solidity", "Hardhat / Foundry", "ethers.js / wagmi", "IPFS", "OpenZeppelin", "Web3 Wallets", "Cryptography", "DeFi Protocols"],
        certifications: ["Certified Blockchain Developer (CBDA)", "ConsenSys Ethereum Developer Bootcamp", "Alchemy University Web3 Dev"],
        careers: ["Blockchain Developer", "Smart Contract Engineer", "DeFi Developer", "Web3 Full-Stack Developer", "Smart Contract Auditor"],
      },
      {
        slug: "it-infrastructure-networking",
        name: "IT Infrastructure & Networking",
        description:
          "Design and manage the physical and virtual backbone that keeps organizations connected and running.",
        icon: "🔌",
        courses: [
          {
            name: "Computer Networks & TCP/IP",
            level: "Beginner",
            duration: "5 weeks",
            description: "OSI model, IP addressing, subnetting, DNS, DHCP.",
          },
          {
            name: "Routing & Switching (Cisco)",
            level: "Intermediate",
            duration: "8 weeks",
            description: "VLANs, STP, OSPF, BGP, inter-VLAN routing.",
          },
          {
            name: "Network Security & Firewalls",
            level: "Intermediate",
            duration: "6 weeks",
            description: "ACLs, NAT, IDS/IPS, firewall policies, VPN setup.",
          },
          {
            name: "Windows & Linux Server Admin",
            level: "Intermediate",
            duration: "6 weeks",
            description: "Active Directory, Group Policy, DNS/DHCP server, Linux services.",
          },
          {
            name: "Network Design & Troubleshooting",
            level: "Advanced",
            duration: "5 weeks",
            description: "Network diagrams, Wireshark analysis, performance tuning.",
          },
        ],
        skills: ["Cisco IOS", "Wireshark", "Active Directory", "Linux Administration", "VPN Setup", "Network Monitoring (SNMP)", "Firewall Config", "IP Subnetting"],
        certifications: ["CompTIA Network+", "Cisco CCNA", "Cisco CCNP Enterprise", "Juniper JNCIA-Junos"],
        careers: ["Network Engineer", "Systems Administrator", "IT Infrastructure Manager", "Network Architect"],
      },
      {
        slug: "devops-sre",
        name: "DevOps & SRE",
        description:
          "Bridge development and operations — automate deployments, manage reliability, and build fast delivery pipelines.",
        icon: "⚙️",
        courses: [
          {
            name: "Linux & Bash Scripting",
            level: "Beginner",
            duration: "4 weeks",
            description: "Command line, shell scripting, cron, file system, processes.",
          },
          {
            name: "Docker & Containerization",
            level: "Intermediate",
            duration: "5 weeks",
            description: "Images, containers, volumes, networks, Docker Compose.",
          },
          {
            name: "Kubernetes (K8s)",
            level: "Intermediate",
            duration: "8 weeks",
            description: "Pods, deployments, services, Helm charts, cluster management.",
          },
          {
            name: "CI/CD Pipelines (Jenkins / GitHub Actions)",
            level: "Intermediate",
            duration: "5 weeks",
            description: "Automated testing, builds, deployments, pipeline as code.",
          },
          {
            name: "Monitoring & Observability",
            level: "Advanced",
            duration: "5 weeks",
            description: "Prometheus, Grafana, ELK stack, alerting, SLOs/SLAs.",
          },
          {
            name: "Infrastructure as Code (Terraform + Ansible)",
            level: "Advanced",
            duration: "6 weeks",
            description: "Provision cloud infra and configure servers with code.",
          },
        ],
        skills: ["Docker", "Kubernetes", "Terraform", "Ansible", "Jenkins / GitHub Actions", "Prometheus / Grafana", "Linux", "GitOps"],
        certifications: ["CKA (Certified Kubernetes Administrator)", "AWS DevOps Engineer Professional", "HashiCorp Terraform Associate", "Google Cloud DevOps Engineer"],
        careers: ["DevOps Engineer", "Site Reliability Engineer (SRE)", "Platform Engineer", "Cloud Infrastructure Engineer"],
      },
      {
        slug: "embedded-systems",
        name: "Embedded Systems",
        description:
          "Program the microcontrollers and chips that power IoT devices, medical equipment, robots, and consumer electronics.",
        icon: "🔧",
        courses: [
          {
            name: "C Programming for Embedded Systems",
            level: "Beginner",
            duration: "5 weeks",
            description: "Pointers, memory management, bitwise operations, low-level C.",
          },
          {
            name: "Microcontroller Programming (Arduino / STM32)",
            level: "Beginner",
            duration: "6 weeks",
            description: "GPIO, timers, interrupts, ADC, UART/SPI/I2C protocols.",
          },
          {
            name: "RTOS (Real-Time Operating Systems)",
            level: "Intermediate",
            duration: "6 weeks",
            description: "FreeRTOS, task scheduling, semaphores, queues, deadlocks.",
          },
          {
            name: "IoT & Connectivity",
            level: "Intermediate",
            duration: "5 weeks",
            description: "MQTT, BLE, Wi-Fi, LoRa, Raspberry Pi, cloud IoT platforms.",
          },
          {
            name: "Embedded Linux",
            level: "Advanced",
            duration: "7 weeks",
            description: "Yocto Project, device drivers, kernel customization, bootloaders.",
          },
        ],
        skills: ["C / C++", "Arduino / STM32", "FreeRTOS", "Raspberry Pi", "UART / SPI / I2C", "PCB Reading", "Logic Analyzer", "Embedded Linux"],
        certifications: ["Arm Accredited Engineer", "IEEE Certified Embedded Software Engineer", "CompTIA Linux+ (for embedded)"],
        careers: ["Embedded Software Engineer", "Firmware Developer", "IoT Developer", "Hardware-Software Integration Engineer"],
      },
      {
        slug: "game-development",
        name: "Game Development",
        description:
          "Create interactive games from indie mobile titles to AAA console experiences using industry-standard engines.",
        icon: "🎮",
        courses: [
          {
            name: "Game Design Fundamentals",
            level: "Beginner",
            duration: "3 weeks",
            description: "Core loops, mechanics, player psychology, level design theory.",
          },
          {
            name: "Unity for Beginners (C#)",
            level: "Beginner",
            duration: "8 weeks",
            description: "GameObjects, physics, scripting, UI, 2D and 3D projects.",
          },
          {
            name: "Unreal Engine 5 (Blueprints + C++)",
            level: "Intermediate",
            duration: "10 weeks",
            description: "Nanite, Lumen, blueprints, character movement, multiplayer.",
          },
          {
            name: "3D Modeling & Animation (Blender)",
            level: "Intermediate",
            duration: "6 weeks",
            description: "Modeling, rigging, animation, UV unwrapping, export to engine.",
          },
          {
            name: "Game Networking & Multiplayer",
            level: "Advanced",
            duration: "6 weeks",
            description: "Client-server, rollback netcode, Photon, Mirror Networking.",
          },
        ],
        skills: ["Unity3D / Unreal Engine 5", "C# / C++", "Blender", "Game Physics", "Shader Programming", "Version Control (Perforce/Git)", "Audio Design", "Performance Profiling"],
        certifications: ["Unity Certified Professional", "Unreal Authorized Instructor", "Epic Games MegaGrants Project"],
        careers: ["Game Developer", "Technical Game Designer", "Technical Artist", "Gameplay Programmer", "VR/AR Game Developer"],
      },
      {
        slug: "ar-vr-xr",
        name: "AR / VR / XR",
        description:
          "Build immersive spatial experiences for headsets, phones, and mixed reality devices shaping the next computing platform.",
        icon: "🥽",
        courses: [
          {
            name: "Introduction to Spatial Computing",
            level: "Beginner",
            duration: "3 weeks",
            description: "VR vs AR vs MR, headset landscape, use cases, comfort guidelines.",
          },
          {
            name: "Unity XR Development",
            level: "Intermediate",
            duration: "8 weeks",
            description: "OpenXR, XR Interaction Toolkit, hand tracking, locomotion.",
          },
          {
            name: "ARKit / ARCore Development",
            level: "Intermediate",
            duration: "6 weeks",
            description: "Plane detection, image tracking, world anchors for iOS and Android.",
          },
          {
            name: "3D Assets for XR",
            level: "Intermediate",
            duration: "5 weeks",
            description: "Polygon budgets, PBR materials, LODs, glTF format, optimization.",
          },
          {
            name: "WebXR & Browser-Based AR",
            level: "Advanced",
            duration: "5 weeks",
            description: "Three.js, A-Frame, 8thWall, browser-based immersive experiences.",
          },
        ],
        skills: ["Unity / Unreal (XR)", "OpenXR", "ARKit / ARCore", "Meta Quest SDK", "3D Modeling", "Spatial Audio", "UX for XR", "WebXR / Three.js"],
        certifications: ["Unity Certified Professional (XR Specialist)", "Apple ARKit Developer", "Meta Spark AR Creator"],
        careers: ["XR Developer", "AR/VR Designer", "Spatial Computing Engineer", "Immersive Experience Developer"],
      },
      {
        slug: "database-administration",
        name: "Database Administration",
        description:
          "Design, optimize, and secure the data stores that every application and organization depends on.",
        icon: "🗄️",
        courses: [
          {
            name: "SQL Fundamentals",
            level: "Beginner",
            duration: "4 weeks",
            description: "SELECT, JOINs, WHERE, GROUP BY, subqueries — the universal data language.",
          },
          {
            name: "Database Design & Normalization",
            level: "Beginner",
            duration: "4 weeks",
            description: "ER diagrams, normalization (1NF-3NF), primary/foreign keys.",
          },
          {
            name: "PostgreSQL / MySQL Administration",
            level: "Intermediate",
            duration: "6 weeks",
            description: "Installation, user management, backups, replication, performance.",
          },
          {
            name: "NoSQL Databases (MongoDB / Redis)",
            level: "Intermediate",
            duration: "5 weeks",
            description: "Document stores, key-value, aggregation pipelines, caching.",
          },
          {
            name: "Query Optimization & Indexing",
            level: "Advanced",
            duration: "5 weeks",
            description: "EXPLAIN plans, index types, partitioning, slow query analysis.",
          },
          {
            name: "Database Security & Compliance",
            level: "Advanced",
            duration: "4 weeks",
            description: "Encryption at rest/transit, auditing, GDPR, access controls.",
          },
        ],
        skills: ["SQL (PostgreSQL / MySQL)", "MongoDB", "Redis", "Database Design", "Performance Tuning", "Backup & Recovery", "Replication / HA", "Database Security"],
        certifications: ["Oracle Database SQL Certified Associate", "Microsoft Azure Database Administrator DP-300", "MongoDB Associate DBA", "AWS Database Specialty"],
        careers: ["Database Administrator (DBA)", "Database Developer", "Data Engineer", "Database Reliability Engineer"],
      },
      {
        slug: "technical-support",
        name: "Technical Support",
        description:
          "Diagnose and resolve hardware, software, and network issues to keep users and businesses running smoothly.",
        icon: "🛠️",
        courses: [
          {
            name: "IT Support Fundamentals",
            level: "Beginner",
            duration: "4 weeks",
            description: "Hardware basics, OS types, peripherals, troubleshooting methodology.",
          },
          {
            name: "Windows 10/11 Administration",
            level: "Beginner",
            duration: "4 weeks",
            description: "User accounts, permissions, registry, event viewer, Group Policy.",
          },
          {
            name: "Linux for IT Support",
            level: "Intermediate",
            duration: "4 weeks",
            description: "File system, user management, services, logs, shell basics.",
          },
          {
            name: "Networking for IT Support",
            level: "Intermediate",
            duration: "4 weeks",
            description: "IP addressing, ping/traceroute, DNS/DHCP, Wi-Fi troubleshooting.",
          },
          {
            name: "ITIL Service Management",
            level: "Intermediate",
            duration: "3 weeks",
            description: "Incident, problem, change management — IT service best practices.",
          },
          {
            name: "Active Directory & M365",
            level: "Advanced",
            duration: "5 weeks",
            description: "AD Users & Groups, Azure AD, Exchange, Teams, SharePoint admin.",
          },
        ],
        skills: ["Windows / macOS / Linux", "Active Directory", "Microsoft 365", "Ticketing Systems (Jira/ServiceNow)", "Network Troubleshooting", "Remote Desktop (RDP/TeamViewer)", "Customer Communication", "ITIL Framework"],
        certifications: ["CompTIA A+", "Google IT Support Professional Certificate", "Microsoft 365 Certified Fundamentals MS-900", "ITIL 4 Foundation"],
        careers: ["IT Support Specialist", "Help Desk Technician", "Desktop Support Engineer", "IT Systems Administrator"],
      },
    ],
  },
];

export function getKnowledgeSectorDetail(sectorSlug: string): KnowledgeSectorDetail | undefined {
  return KNOWLEDGE_SECTOR_DETAILS.find((d) => d.sectorSlug === sectorSlug);
}
