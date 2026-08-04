export type LearningBook = {
  title: string;
  author: string;
  focus: string;
};

export type LearningResource = {
  title: string;
  url: string;
  note: string;
};

export type RoadmapStage = {
  phase: string;
  timeline: string;
  focus: string;
  outcome: string;
};

export type GrowthBand = {
  level: string;
  outlook: string;
  note: string;
};

export type CareerSector = {
  pack: ResourcePackKey;
  slug: string;
  name: string;
  image: string;
  tagline: string;
  description: string;
  tracks: string[];
  subjects: string[];
  careers: string[];
  globalExamples: string[];
  roleModels: string[];
  successSteps: string[];
  books: LearningBook[];
  documentation: LearningResource[];
  videos: LearningResource[];
  credentials: LearningResource[];
  roadmap: RoadmapStage[];
  growthPath: GrowthBand[];
};

type ResourcePackKey =
  | "software"
  | "aiData"
  | "web"
  | "mobile"
  | "cloud"
  | "security"
  | "blockchain"
  | "game"
  | "business"
  | "design"
  | "people"
  | "health"
  | "stem"
  | "law"
  | "literature"
  | "music"
  | "photography"
  | "travel"
  | "product";

type SectorBlueprint = Omit<CareerSector, "books" | "documentation" | "videos" | "credentials" | "roadmap" | "growthPath">;

const book = (title: string, author: string, focus: string): LearningBook => ({
  title,
  author,
  focus,
});

const resource = (title: string, url: string, note: string): LearningResource => ({
  title,
  url,
  note,
});

const milestone = (phase: string, timeline: string, focus: string, outcome: string): RoadmapStage => ({
  phase,
  timeline,
  focus,
  outcome,
});

const growth = (level: string, outlook: string, note: string): GrowthBand => ({
  level,
  outlook,
  note,
});

const RESOURCE_PACKS: Record<ResourcePackKey, Pick<CareerSector, "books" | "documentation" | "videos">> = {
  software: {
    books: [
      book("The Pragmatic Programmer", "Andrew Hunt and David Thomas", "Professional engineering habits."),
      book("Clean Code", "Robert C. Martin", "Readable and maintainable software."),
      book("Designing Data-Intensive Applications", "Martin Kleppmann", "How systems scale in the real world."),
    ],
    documentation: [
      resource("roadmap.sh", "https://roadmap.sh/", "Explore software career roadmaps and learning order."),
      resource("MDN Web Docs", "https://developer.mozilla.org/", "A trusted reference for web and JavaScript basics."),
      resource("freeCodeCamp", "https://www.freecodecamp.org/", "Project-based software learning for beginners."),
    ],
    videos: [
      resource("CS50", "https://cs50.harvard.edu/x/", "A world-class introduction to computing."),
      resource("freeCodeCamp YouTube", "https://www.youtube.com/@freecodecamp", "Long-form project tutorials."),
      resource("Fireship", "https://www.youtube.com/@Fireship", "Fast explanations of modern tools and stacks."),
    ],
  },
  aiData: {
    books: [
      book("Hands-On Machine Learning", "Aurelien Geron", "A practical route into modern ML."),
      book("Python for Data Analysis", "Wes McKinney", "Core tooling for data work."),
      book("Storytelling with Data", "Cole Nussbaumer Knaflic", "Communicate insight clearly."),
    ],
    documentation: [
      resource("scikit-learn", "https://scikit-learn.org/stable/", "Classical machine learning documentation."),
      resource("Kaggle Learn", "https://www.kaggle.com/learn", "Practice on real datasets and notebooks."),
      resource("Hugging Face Docs", "https://huggingface.co/docs", "Modern AI workflows and models."),
    ],
    videos: [
      resource("DeepLearning.AI", "https://www.deeplearning.ai/", "Structured AI and machine learning paths."),
      resource("StatQuest", "https://www.youtube.com/@statquest", "Statistics and model intuition."),
      resource("Alex The Analyst", "https://www.youtube.com/@AlexTheAnalyst", "Project-based analytics learning."),
    ],
  },
  web: {
    books: [
      book("HTML and CSS", "Jon Duckett", "Friendly visual entry into frontend basics."),
      book("Eloquent JavaScript", "Marijn Haverbeke", "How JavaScript works and why it matters."),
    ],
    documentation: [
      resource("MDN Web Docs", "https://developer.mozilla.org/", "The web platform foundation."),
      resource("React Docs", "https://react.dev/", "Modern frontend component development."),
      resource("web.dev", "https://web.dev/", "Performance, accessibility, and production guidance."),
    ],
    videos: [
      resource("The Odin Project", "https://www.theodinproject.com/", "A full web development path."),
      resource("freeCodeCamp", "https://www.freecodecamp.org/", "Guided projects and certifications."),
      resource("Traversy Media", "https://www.youtube.com/@TraversyMedia", "Practical full-stack tutorials."),
    ],
  },
  mobile: {
    books: [
      book("Kotlin in Action", "Dmitry Jemerov and Svetlana Isakova", "A strong Android-oriented foundation."),
      book("Flutter Apprentice", "Kodeco Team", "Cross-platform mobile projects."),
    ],
    documentation: [
      resource("Android Developers", "https://developer.android.com/", "Official Android learning."),
      resource("Apple Developer Tutorials", "https://developer.apple.com/tutorials/", "Official iOS and SwiftUI learning."),
      resource("Expo Docs", "https://docs.expo.dev/", "A practical path into React Native apps."),
    ],
    videos: [
      resource("Kodeco", "https://www.kodeco.com/", "Project-first mobile learning."),
      resource("Flutter", "https://www.youtube.com/@FlutterDev", "Official Flutter channel."),
      resource("Android Courses", "https://developer.android.com/courses", "Google's Android learning content."),
    ],
  },
  cloud: {
    books: [
      book("The Phoenix Project", "Gene Kim, Kevin Behr, and George Spafford", "Systems thinking for delivery and operations."),
      book("Site Reliability Engineering", "Google", "Reliability and production excellence."),
    ],
    documentation: [
      resource("AWS Skill Builder", "https://explore.skillbuilder.aws/", "Free AWS cloud training."),
      resource("Microsoft Learn", "https://learn.microsoft.com/training/", "Structured Azure and cloud labs."),
      resource("Kubernetes Docs", "https://kubernetes.io/docs/home/", "Container orchestration reference."),
    ],
    videos: [
      resource("TechWorld with Nana", "https://www.youtube.com/@TechWorldwithNana", "DevOps, cloud, and Kubernetes."),
      resource("AWS YouTube", "https://www.youtube.com/@amazonwebservices", "Official architecture and service videos."),
      resource("Google Cloud Tech", "https://www.youtube.com/@googlecloudtech", "Official cloud engineering content."),
    ],
  },
  security: {
    books: [
      book("The Web Application Hacker's Handbook", "Dafydd Stuttard and Marcus Pinto", "A practical security classic."),
      book("Security Engineering", "Ross Anderson", "How secure systems are designed."),
    ],
    documentation: [
      resource("OWASP", "https://owasp.org/", "Secure coding and application security."),
      resource("NIST Cybersecurity Framework", "https://www.nist.gov/cyberframework", "Risk and security governance."),
      resource("PortSwigger Academy", "https://portswigger.net/web-security", "Hands-on legal security labs."),
    ],
    videos: [
      resource("John Hammond", "https://www.youtube.com/@_JohnHammond", "Cybersecurity labs and analysis."),
      resource("HackerSploit", "https://www.youtube.com/@HackerSploit", "Security tools and fundamentals."),
      resource("Google Cybersecurity Certificate", "https://grow.google/certificates/cybersecurity/", "Beginner pathway into cyber roles."),
    ],
  },
  blockchain: {
    books: [
      book("Mastering Bitcoin", "Andreas M. Antonopoulos", "Distributed ledger foundations."),
      book("Mastering Ethereum", "Andreas M. Antonopoulos and Gavin Wood", "Smart contracts and decentralized apps."),
    ],
    documentation: [
      resource("Ethereum Docs", "https://ethereum.org/en/developers/docs/", "Smart contract and protocol basics."),
      resource("Solana Docs", "https://solana.com/docs", "High-throughput blockchain development."),
      resource("Chainlink Docs", "https://docs.chain.link/", "Connect real-world data to smart contracts."),
    ],
    videos: [
      resource("Patrick Collins", "https://www.youtube.com/@PatrickAlphaC", "Smart contract development tutorials."),
      resource("Alchemy University", "https://www.alchemy.com/university", "Guided Web3 learning."),
      resource("Finematics", "https://www.youtube.com/@Finematics", "Blockchain and DeFi explained."),
    ],
  },
  game: {
    books: [
      book("The Art of Game Design", "Jesse Schell", "Player-centered design thinking."),
      book("Game Programming Patterns", "Robert Nystrom", "Engineering patterns for games."),
    ],
    documentation: [
      resource("Unity Learn", "https://learn.unity.com/", "A structured way into Unity."),
      resource("Unreal Engine Docs", "https://dev.epicgames.com/documentation/unreal-engine/", "Official Unreal learning."),
      resource("GDC Vault", "https://www.gdcvault.com/", "Industry talks and postmortems."),
    ],
    videos: [
      resource("Brackeys", "https://www.youtube.com/@Brackeys", "Beloved game development tutorials."),
      resource("Game Maker's Toolkit", "https://www.youtube.com/@GMTK", "Game design analysis and insight."),
      resource("Unreal Sensei", "https://www.youtube.com/@UnrealSensei", "Practical Unreal workflows."),
    ],
  },
  business: {
    books: [
      book("The Personal MBA", "Josh Kaufman", "A clear overview of how business works."),
      book("The Psychology of Money", "Morgan Housel", "Behavior and long-term money thinking."),
    ],
    documentation: [
      resource("Investopedia", "https://www.investopedia.com/", "Finance and business basics."),
      resource("World Bank Data", "https://data.worldbank.org/", "Global market and development indicators."),
      resource("HubSpot Academy", "https://academy.hubspot.com/", "Useful business and growth certifications."),
    ],
    videos: [
      resource("Stanford eCorner", "https://ecorner.stanford.edu/", "Entrepreneurship and leadership talks."),
      resource("Aswath Damodaran", "https://www.youtube.com/@AswathDamodaranonValuation", "Valuation and company analysis."),
      resource("Crash Course Economics", "https://www.youtube.com/@crashcourse", "Quick economics foundations."),
    ],
  },
  design: {
    books: [
      book("The Design of Everyday Things", "Don Norman", "Human-centered design basics."),
      book("Don't Make Me Think", "Steve Krug", "Usability and interface clarity."),
    ],
    documentation: [
      resource("Nielsen Norman Group", "https://www.nngroup.com/", "Research-based UX learning."),
      resource("Figma Learn", "https://help.figma.com/hc/en-us/categories/360002051613", "Hands-on design tooling."),
      resource("Material Design", "https://m3.material.io/", "Patterns and design systems."),
    ],
    videos: [
      resource("AJ&Smart", "https://www.youtube.com/@AJSmart", "Product design and facilitation."),
      resource("Flux Academy", "https://www.youtube.com/@FluxAcademy", "UX and design career education."),
      resource("Google UX Design", "https://grow.google/certificates/ux-design/", "A beginner-friendly UX path."),
    ],
  },
  people: {
    books: [
      book("Make It Stick", "Peter C. Brown, Henry L. Roediger III, and Mark A. McDaniel", "How learning and memory improve."),
      book("Atomic Habits", "James Clear", "Practical habit and growth systems."),
    ],
    documentation: [
      resource("TED", "https://www.ted.com/", "Big ideas in communication, learning, and growth."),
      resource("Mind Tools", "https://www.mindtools.com/", "Practical soft skills and planning."),
      resource("UNESCO Education", "https://www.unesco.org/en/education", "Global perspective on learning and human development."),
    ],
    videos: [
      resource("Ali Abdaal", "https://www.youtube.com/@aliabdaal", "Study systems and career growth."),
      resource("Edutopia", "https://www.youtube.com/@edutopia", "Learning, teaching, and classroom practice."),
      resource("Huberman Lab", "https://www.youtube.com/@hubermanlab", "Evidence-based behavior and health learning."),
    ],
  },
  health: {
    books: [
      book("Being Mortal", "Atul Gawande", "Human-centered healthcare thinking."),
      book("The Checklist Manifesto", "Atul Gawande", "Safety and systems in medicine."),
    ],
    documentation: [
      resource("World Health Organization", "https://www.who.int/", "Global health guidance and priorities."),
      resource("CDC", "https://www.cdc.gov/", "Public health and prevention resources."),
      resource("Khan Academy Health and Medicine", "https://www.khanacademy.org/science/health-and-medicine", "Free student-friendly learning."),
    ],
    videos: [
      resource("Osmosis", "https://www.youtube.com/@Osmosis", "Medical and nursing learning videos."),
      resource("Ninja Nerd", "https://www.youtube.com/@NinjaNerdOfficial", "Detailed physiology and medicine content."),
      resource("Precision Nutrition", "https://www.precisionnutrition.com/", "Evidence-based health coaching and nutrition."),
    ],
  },
  stem: {
    books: [
      book("A Mind for Numbers", "Barbara Oakley", "How to learn hard technical subjects effectively."),
      book("The Demon-Haunted World", "Carl Sagan", "Scientific thinking and skepticism."),
    ],
    documentation: [
      resource("MIT OpenCourseWare", "https://ocw.mit.edu/", "Open STEM courses from a world-class institution."),
      resource("Khan Academy", "https://www.khanacademy.org/", "Free foundations in math and science."),
      resource("NASA STEM", "https://www.nasa.gov/stem/", "Project-driven inspiration and learning."),
    ],
    videos: [
      resource("Veritasium", "https://www.youtube.com/@veritasium", "Science ideas with rigor and curiosity."),
      resource("3Blue1Brown", "https://www.youtube.com/@3blue1brown", "Strong visual explanations of mathematics."),
      resource("Practical Engineering", "https://www.youtube.com/@PracticalEngineeringChannel", "Applied STEM through real systems."),
    ],
  },
  law: {
    books: [
      book("The Rule of Law", "Tom Bingham", "Why legal systems matter."),
      book("Policy Paradox", "Deborah Stone", "How policy choices are shaped."),
    ],
    documentation: [
      resource("Cornell Legal Information Institute", "https://www.law.cornell.edu/", "Accessible legal references."),
      resource("Brookings", "https://www.brookings.edu/", "Policy analysis and current issues."),
      resource("UN SDG Academy", "https://sdgacademy.org/", "Public systems and development learning."),
    ],
    videos: [
      resource("Crash Course Government", "https://www.youtube.com/@crashcourse", "Government and politics foundations."),
      resource("Yale Open Courses", "https://oyc.yale.edu/", "University-level public reasoning content."),
      resource("Harvard Kennedy School", "https://www.hks.harvard.edu/", "Policy and public leadership resources."),
    ],
  },
  literature: {
    books: [
      book("How to Read Literature Like a Professor", "Thomas C. Foster", "Interpretive reading habits."),
      book("Bird by Bird", "Anne Lamott", "Writing craft and creative discipline."),
    ],
    documentation: [
      resource("Project Gutenberg", "https://www.gutenberg.org/", "A free library of classic texts."),
      resource("Poetry Foundation", "https://www.poetryfoundation.org/", "Poems and literary essays."),
      resource("British Library", "https://www.bl.uk/", "Archival context and literary resources."),
    ],
    videos: [
      resource("Crash Course Literature", "https://www.youtube.com/@crashcourse", "Fast introductions to literary topics."),
      resource("TED-Ed", "https://ed.ted.com/", "Story-driven learning videos."),
      resource("MasterClass Writing", "https://www.masterclass.com/categories/writing", "Writing and storytelling perspectives."),
    ],
  },
  music: {
    books: [
      book("Music Theory for Computer Musicians", "Michael Hewitt", "A bridge from theory to production."),
      book("Mixing Secrets for the Small Studio", "Mike Senior", "Practical mixing guidance."),
    ],
    documentation: [
      resource("Ableton Learn", "https://learningmusic.ableton.com/", "Interactive music foundations."),
      resource("Berklee Online", "https://online.berklee.edu/", "A respected music learning hub."),
      resource("Sound On Sound", "https://www.soundonsound.com/", "Production and audio craft."),
    ],
    videos: [
      resource("Andrew Huang", "https://www.youtube.com/@andrewhuang", "Creative music production."),
      resource("Rick Beato", "https://www.youtube.com/@RickBeato", "Music analysis and production."),
      resource("Produce Like A Pro", "https://www.youtube.com/@Producelikeapro", "Mixing and recording education."),
    ],
  },
  photography: {
    books: [
      book("Understanding Exposure", "Bryan Peterson", "Light and camera control."),
      book("The Photographer's Eye", "Michael Freeman", "Composition and visual storytelling."),
    ],
    documentation: [
      resource("Adobe Lightroom Tutorials", "https://helpx.adobe.com/lightroom-classic/tutorials.html", "Editing workflows."),
      resource("PetaPixel", "https://petapixel.com/", "Photography news and technique."),
      resource("Magnum Learn", "https://www.magnumphotos.com/learn/", "Storytelling from documentary masters."),
    ],
    videos: [
      resource("Peter McKinnon", "https://www.youtube.com/@PeterMcKinnon", "Photo and creator workflows."),
      resource("Adorama", "https://www.youtube.com/@Adorama", "Photography lessons and gear use."),
      resource("The Art of Photography", "https://www.youtube.com/@theartofphotography", "Thoughtful visual craft lessons."),
    ],
  },
  travel: {
    books: [
      book("Vagabonding", "Rolf Potts", "Travel as growth and learning."),
      book("The Art of Travel", "Alain de Botton", "Why travel shapes human perspective."),
    ],
    documentation: [
      resource("UNESCO World Heritage", "https://whc.unesco.org/", "Global heritage and place learning."),
      resource("National Geographic Travel", "https://www.nationalgeographic.com/travel", "Culture and destination storytelling."),
      resource("Lonely Planet", "https://www.lonelyplanet.com/", "Travel planning and world guides."),
    ],
    videos: [
      resource("Rick Steves", "https://www.ricksteves.com/watch-read-listen", "Thoughtful travel learning."),
      resource("Wolters World", "https://www.youtube.com/@woltersworld", "Student-friendly travel advice."),
      resource("BBC Travel", "https://www.bbc.com/travel", "Global stories and place context."),
    ],
  },
  product: {
    books: [
      book("Inspired", "Marty Cagan", "Build products around real customer needs."),
      book("Escaping the Build Trap", "Melissa Perri", "Create value, not only features."),
    ],
    documentation: [
      resource("Product School", "https://productschool.com/", "Career content and PM fundamentals."),
      resource("Atlassian Product Management", "https://www.atlassian.com/agile/product-management", "Practical product teamwork guidance."),
      resource("Mind the Product", "https://www.mindtheproduct.com/", "A strong product community and resource library."),
    ],
    videos: [
      resource("Product School YouTube", "https://www.youtube.com/@ProductSchoolSanFrancisco", "PM talks and career insights."),
      resource("Lenny's Newsletter", "https://www.lennysnewsletter.com/", "Product strategy and growth advice."),
      resource("Google Grow", "https://grow.google/", "Career-oriented digital product learning."),
    ],
  },
};

const CREDENTIAL_PACKS: Record<ResourcePackKey, LearningResource[]> = {
  software: [
    resource("AWS Cloud Practitioner", "https://aws.amazon.com/certification/certified-cloud-practitioner/", "A broad first credential for students entering software and platforms."),
    resource("Azure Fundamentals", "https://learn.microsoft.com/credentials/certifications/azure-fundamentals/", "Build cloud vocabulary that helps across software roles."),
    resource("GitHub Foundations", "https://examregistration.github.com/certification/GHF", "Useful for version control, collaboration, and open source proof."),
  ],
  aiData: [
    resource("Google Data Analytics Certificate", "https://grow.google/certificates/data-analytics/", "A structured entry path for analytics and data storytelling."),
    resource("Azure AI Fundamentals", "https://learn.microsoft.com/credentials/certifications/azure-ai-fundamentals/", "A beginner-friendly AI credential with practical vocabulary."),
    resource("IBM AI Engineering Certificate", "https://www.coursera.org/professional-certificates/ai-engineer", "A guided project path for machine learning and applied AI."),
  ],
  web: [
    resource("Meta Front-End Developer", "https://www.coursera.org/professional-certificates/meta-front-end-developer", "A portfolio-friendly web track for frontend students."),
    resource("freeCodeCamp Responsive Web Design", "https://www.freecodecamp.org/learn/2022/responsive-web-design/", "A practical starting certificate for HTML and CSS."),
    resource("Meta Back-End Developer", "https://www.coursera.org/professional-certificates/meta-back-end-developer", "A guided backend pathway with projects and APIs."),
  ],
  mobile: [
    resource("Meta Android Developer", "https://www.coursera.org/professional-certificates/meta-android-developer", "A structured path into Android app development."),
    resource("Meta iOS Developer", "https://www.coursera.org/professional-certificates/meta-ios-developer", "A guided route into Swift and iOS projects."),
    resource("Apple App Development with Swift", "https://developer.apple.com/learn/curriculum/", "Official Apple curriculum resources for student developers."),
  ],
  cloud: [
    resource("AWS Cloud Practitioner", "https://aws.amazon.com/certification/certified-cloud-practitioner/", "A strong first cloud milestone for students."),
    resource("Google Cloud Digital Leader", "https://cloud.google.com/learn/certification/cloud-digital-leader", "Good for understanding cloud platforms and business use cases."),
    resource("Azure Fundamentals", "https://learn.microsoft.com/credentials/certifications/azure-fundamentals/", "A broad credential for Azure concepts and services."),
  ],
  security: [
    resource("Google Cybersecurity Certificate", "https://grow.google/certificates/cybersecurity/", "A beginner-friendly path into practical security workflows."),
    resource("CompTIA Security+", "https://www.comptia.org/certifications/security", "A common first security credential for many entry roles."),
    resource("ISC2 Certified in Cybersecurity", "https://www.isc2.org/certifications/cc", "A globally recognized first step into cyber careers."),
  ],
  blockchain: [
    resource("Alchemy University", "https://www.alchemy.com/university", "A structured Web3 and smart-contract learning path."),
    resource("Chainlink Education Hub", "https://chain.link/education-hub", "Guided programs for oracle and smart-contract ecosystems."),
    resource("Solana Developer Resources", "https://solana.com/developers", "A practical builder path for Solana-based applications."),
  ],
  game: [
    resource("Unity Essentials Pathway", "https://learn.unity.com/pathway/unity-essentials", "A strong starting path for new game creators."),
    resource("Epic Developer Community", "https://dev.epicgames.com/community/", "Official Unreal training and builder resources."),
    resource("CG Spectrum Game Design Programs", "https://www.cgspectrum.com/courses/game-design", "Mentored study options for design and game careers."),
  ],
  business: [
    resource("Google Project Management", "https://grow.google/certificates/project-management/", "A solid business-execution credential for students."),
    resource("Bloomberg Market Concepts", "https://www.bloomberg.com/professional/product/bloomberg-market-concepts/", "Useful exposure to finance and market language."),
    resource("HubSpot Inbound Marketing", "https://academy.hubspot.com/courses/inbound-marketing", "A practical certificate for growth and business communication."),
  ],
  design: [
    resource("Google UX Design", "https://grow.google/certificates/ux-design/", "A structured portfolio-building path for design students."),
    resource("Adobe Certified Professional", "https://certifiedprofessional.adobe.com/", "Helpful for proving tool fluency and craft discipline."),
    resource("NN/g UX Certification", "https://www.nngroup.com/ux-certification/", "A respected research-oriented UX credential."),
  ],
  people: [
    resource("Learning How to Learn", "https://www.coursera.org/learn/learning-how-to-learn", "Build durable study systems and mental models."),
    resource("Toastmasters", "https://www.toastmasters.org/", "Excellent practice for speaking, confidence, and leadership."),
    resource("Mind Tools Career Skills", "https://www.mindtools.com/", "Guided development in communication, planning, and teamwork."),
  ],
  health: [
    resource("OpenWHO", "https://openwho.org/", "Free global health learning from the World Health Organization."),
    resource("NCLEX Resources", "https://www.nclex.com/", "A critical reference path for nursing licensure preparation."),
    resource("AHA Basic Life Support", "https://cpr.heart.org/en/courses/basic-life-support-course-options", "A trusted life-support credential for healthcare learners."),
  ],
  stem: [
    resource("MIT OpenCourseWare", "https://ocw.mit.edu/", "A world-class source for structured STEM study."),
    resource("Khan Academy Mastery", "https://www.khanacademy.org/", "A free way to strengthen fundamentals before advanced study."),
    resource("NASA STEM", "https://www.nasa.gov/stem/", "Project-based STEM exploration with real mission context."),
  ],
  law: [
    resource("HarvardX Contract Law", "https://pll.harvard.edu/course/contractsx-trust-promise-contract", "A respected academic entry point into legal reasoning."),
    resource("Cornell Legal Information Institute", "https://www.law.cornell.edu/", "A dependable legal reference base for student research."),
    resource("edX Public Policy Learning", "https://www.edx.org/learn/public-policy", "Structured policy study from university partners."),
  ],
  literature: [
    resource("British Council LearnEnglish", "https://learnenglish.britishcouncil.org/", "Strengthen reading and writing fluency through guided practice."),
    resource("Coursera Creative Writing", "https://www.coursera.org/specializations/creative-writing", "A practical writing path for students and aspiring authors."),
    resource("Project Gutenberg", "https://www.gutenberg.org/", "A giant free library for reading depth and literary study."),
  ],
  music: [
    resource("Berklee Online Certificates", "https://online.berklee.edu/certificates", "A respected route into music production and performance study."),
    resource("Ableton Certified Training", "https://www.ableton.com/en/certified-training/", "Structured learning for electronic music and production."),
    resource("Dolby Institute", "https://www.dolby.com/institute/", "Learn professional audio craft and sound storytelling."),
  ],
  photography: [
    resource("Adobe Certified Professional", "https://certifiedprofessional.adobe.com/", "Useful for editing credibility and workflow proof."),
    resource("Canon Learning", "https://www.usa.canon.com/learning", "Structured learning for camera technique and storytelling."),
    resource("Nikon Learn and Explore", "https://www.nikonusa.com/learn-and-explore", "Guided improvement for camera craft and creative growth."),
  ],
  travel: [
    resource("IATA Training", "https://www.iata.org/en/training/", "A strong global path for aviation and travel-industry learners."),
    resource("Coursera Sustainable Tourism", "https://www.coursera.org/learn/sustainable-tourism", "Useful for responsible travel and destination thinking."),
    resource("UNESCO Education Kit", "https://whc.unesco.org/en/educationkit/", "Explore world heritage, culture, and global citizenship."),
  ],
  product: [
    resource("Product School Certification", "https://productschool.com/product-management-certification", "A practical PM learning and credential path."),
    resource("Scrum.org PSM I", "https://www.scrum.org/professional-scrum-certifications/professional-scrum-master-assessments", "Useful for delivery discipline and agile teamwork."),
    resource("Google Project Management", "https://grow.google/certificates/project-management/", "Build execution skills that support product work."),
  ],
};

const ROADMAP_PACKS: Record<ResourcePackKey, RoadmapStage[]> = {
  software: [
    milestone("Foundation", "0-3 months", "Programming basics, Git, one language, and problem solving.", "You can build small scripts and understand real codebases."),
    milestone("Builder", "3-9 months", "Projects, APIs, databases, testing, and deployment.", "You publish portfolio projects and explain your architecture."),
    milestone("Launch", "9-18 months", "Internships, open source, system design, and interview practice.", "You become job-ready for software and platform roles."),
  ],
  aiData: [
    milestone("Foundation", "0-4 months", "Python, statistics, linear algebra, and data handling.", "You can explore datasets and explain simple models."),
    milestone("Modeling", "4-10 months", "Machine learning, experimentation, dashboards, and notebooks.", "You ship analytical or ML projects with measurable outcomes."),
    milestone("Production", "10-18 months", "Deployment, model monitoring, storytelling, and portfolio polish.", "You are ready for analytics, ML, or AI engineering entry roles."),
  ],
  web: [
    milestone("Foundation", "0-3 months", "HTML, CSS, JavaScript, accessibility, and responsive design.", "You can build polished static pages and interactive UI basics."),
    milestone("Application", "3-8 months", "React, APIs, backend basics, authentication, and deployment.", "You can launch full web apps with modern tooling."),
    milestone("Professional", "8-15 months", "Performance, testing, UI systems, and product thinking.", "You can present a strong frontend or full-stack portfolio."),
  ],
  mobile: [
    milestone("Foundation", "0-3 months", "Platform basics, UI patterns, state management, and navigation.", "You can build small mobile experiences."),
    milestone("Shipping", "3-8 months", "Native or cross-platform apps, APIs, storage, and notifications.", "You can ship meaningful apps on devices and simulators."),
    milestone("Portfolio", "8-15 months", "Publishing, performance, analytics, and user feedback loops.", "You become ready for internships and junior mobile roles."),
  ],
  cloud: [
    milestone("Foundation", "0-3 months", "Linux, networking, containers, and cloud vocabulary.", "You understand how modern infrastructure fits together."),
    milestone("Operations", "3-9 months", "Compute, storage, IAM, CI/CD, and observability.", "You can run and debug real workloads in the cloud."),
    milestone("Reliability", "9-18 months", "Architecture, automation, cost thinking, and resilience.", "You are prepared for cloud, DevOps, or SRE-style paths."),
  ],
  security: [
    milestone("Foundation", "0-3 months", "Networking, systems basics, risk, and secure thinking.", "You can reason about how attacks and defenses work."),
    milestone("Practice", "3-9 months", "Labs, web security, logging, and incident fundamentals.", "You can demonstrate practical defensive and testing skills."),
    milestone("Role Ready", "9-18 months", "Portfolio labs, certifications, reporting, and specialization.", "You are positioned for junior security and SOC roles."),
  ],
  blockchain: [
    milestone("Foundation", "0-3 months", "Wallets, chains, smart contracts, and decentralized concepts.", "You understand the building blocks of Web3 systems."),
    milestone("Builder", "3-8 months", "Smart-contract coding, dApps, testing, and security basics.", "You can launch small decentralized applications."),
    milestone("Production", "8-15 months", "Audits, infra tooling, token design, and ecosystem contribution.", "You become ready for serious blockchain building work."),
  ],
  game: [
    milestone("Foundation", "0-3 months", "Game loops, engines, level design, and player feedback.", "You can build small playable prototypes."),
    milestone("Systems", "3-9 months", "Physics, input, AI, UI, and content pipelines.", "You can build more polished gameplay systems."),
    milestone("Release", "9-18 months", "Optimization, playtesting, publishing, and team workflows.", "You create portfolio games that show craft and depth."),
  ],
  business: [
    milestone("Foundation", "0-3 months", "Accounting basics, finance language, strategy, and economics.", "You can read business cases and reason about money."),
    milestone("Application", "3-9 months", "Analysis, presentations, market research, and operations.", "You can support teams with structured business thinking."),
    milestone("Leadership", "9-18 months", "Decision-making, stakeholder management, and ownership.", "You prepare for analyst, founder, or operations paths."),
  ],
  design: [
    milestone("Foundation", "0-3 months", "Typography, layout, color, hierarchy, and user empathy.", "You can design clean interfaces and explain your choices."),
    milestone("Systems", "3-8 months", "Research, prototyping, design systems, and testing.", "You can build case studies with evidence and iteration."),
    milestone("Portfolio", "8-15 months", "Cross-functional design, handoff, and product collaboration.", "You become ready for internships and junior design roles."),
  ],
  people: [
    milestone("Foundation", "0-3 months", "Study skills, reflection, self-awareness, and communication.", "You build habits that support every other discipline."),
    milestone("Influence", "3-9 months", "Speaking, facilitation, coaching, and emotional intelligence.", "You help teams communicate and learn more effectively."),
    milestone("Leadership", "9-18 months", "Mentoring, teaching, systems thinking, and public presence.", "You develop into a trusted guide or educator."),
  ],
  health: [
    milestone("Foundation", "0-6 months", "Biology, anatomy, safety, ethics, and patient-centered care.", "You build the language and discipline of health professions."),
    milestone("Clinical Growth", "6-18 months", "Assessment, communication, evidence, and practical training.", "You become more capable in patient care or public-health work."),
    milestone("Licensure and Specialization", "18+ months", "Exams, rotations, field practice, and specialization choices.", "You prepare for nursing, medicine, allied health, or health-tech paths."),
  ],
  stem: [
    milestone("Foundation", "0-4 months", "Math fluency, scientific reasoning, and problem decomposition.", "You can approach technical subjects with confidence."),
    milestone("Projects", "4-10 months", "Labs, simulations, coding, and interdisciplinary applications.", "You connect theory to experiments and real systems."),
    milestone("Advanced Study", "10-18 months", "Research, competitions, publications, and specialization.", "You prepare for advanced academic or applied STEM work."),
  ],
  law: [
    milestone("Foundation", "0-4 months", "Constitutions, rights, institutions, and legal reasoning.", "You can read cases and policies more intelligently."),
    milestone("Analysis", "4-10 months", "Argumentation, public policy, ethics, and evidence.", "You can produce better writing and policy analysis."),
    milestone("Advocacy", "10-18 months", "Research, debate, internships, and public-interest exposure.", "You become more prepared for legal or civic careers."),
  ],
  literature: [
    milestone("Foundation", "0-3 months", "Close reading, note-taking, voice, and literary context.", "You understand texts more deeply and write with more clarity."),
    milestone("Craft", "3-9 months", "Essays, criticism, storytelling, and revision discipline.", "You develop a credible writing practice and point of view."),
    milestone("Publication", "9-18 months", "Portfolios, workshops, public writing, and research depth.", "You build the body of work needed for teaching, media, or authorship."),
  ],
  music: [
    milestone("Foundation", "0-3 months", "Rhythm, harmony, ear training, and DAW basics.", "You can sketch ideas and understand musical structure."),
    milestone("Production", "3-9 months", "Recording, arranging, mixing, and performance practice.", "You can finish tracks and improve audio quality."),
    milestone("Audience", "9-18 months", "Release strategy, collaboration, branding, and live experience.", "You build a sustainable creative body of work."),
  ],
  photography: [
    milestone("Foundation", "0-3 months", "Exposure, composition, lighting, and camera control.", "You can consistently capture stronger images."),
    milestone("Storytelling", "3-8 months", "Editing, sequencing, genre exploration, and critique.", "You develop a more intentional visual voice."),
    milestone("Professional", "8-15 months", "Client workflows, portfolios, pricing, and delivery.", "You become ready for freelance or creative-industry work."),
  ],
  travel: [
    milestone("Foundation", "0-3 months", "Geography, culture, hospitality, and global awareness.", "You build respectful understanding of places and people."),
    milestone("Application", "3-8 months", "Travel planning, service design, language practice, and writing.", "You can create meaningful travel or cultural experiences."),
    milestone("Global Work", "8-15 months", "Projects, content, partnerships, and sustainable tourism.", "You prepare for careers in travel, hospitality, or cultural storytelling."),
  ],
  product: [
    milestone("Foundation", "0-3 months", "User problems, product language, market context, and communication.", "You can frame product work around real needs."),
    milestone("Execution", "3-9 months", "Roadmaps, metrics, research, and collaboration with design and engineering.", "You can support product delivery with confidence."),
    milestone("Strategy", "9-18 months", "Prioritization, growth, stakeholder alignment, and decision memos.", "You move toward full product ownership and leadership."),
  ],
};

const GROWTH_PACKS: Record<ResourcePackKey, GrowthBand[]> = {
  software: [
    growth("Starter", "Strong demand", "Portfolio projects and internships matter a lot at this stage."),
    growth("Specialist", "High growth", "Backend, frontend, mobile, or platform depth raises your value."),
    growth("Lead Builder", "Very high long-term upside", "Ownership, architecture, and product impact create outsized opportunity."),
  ],
  aiData: [
    growth("Starter", "Growing demand", "Analytics and data literacy open the first doors."),
    growth("Applied Specialist", "High growth", "ML, AI tooling, and domain expertise sharply increase value."),
    growth("Research and Platform Lead", "Very high upside", "Deep expertise plus production skill compounds strongly."),
  ],
  web: [
    growth("Starter", "Good demand", "A visible portfolio can move you forward quickly."),
    growth("Full-Stack Specialist", "High growth", "Shipping user-facing products builds strong earning power."),
    growth("Product Engineer Lead", "Very high upside", "People who combine UX sense and engineering execution stand out."),
  ],
  mobile: [
    growth("Starter", "Good demand", "Shipped apps prove skill faster than certificates alone."),
    growth("Platform Specialist", "High growth", "Native expertise and product quality improve your opportunities."),
    growth("Mobile Lead", "Very high upside", "Ownership of app quality, growth, and architecture drives advancement."),
  ],
  cloud: [
    growth("Starter", "Stable demand", "Foundational infra skill is useful across many companies."),
    growth("Reliability Specialist", "High growth", "Automation, cloud ops, and resilience expertise pay off well."),
    growth("Architect", "Very high upside", "System-wide ownership and cost-aware design create major leverage."),
  ],
  security: [
    growth("Starter", "Strong need", "Labs, certifications, and disciplined reporting are key differentiators."),
    growth("Security Specialist", "High growth", "AppSec, cloud security, or threat detection raise your value."),
    growth("Security Leader", "Very high upside", "Trust, communication, and risk ownership become major assets."),
  ],
  blockchain: [
    growth("Starter", "Selective demand", "Fundamentals plus shipped demos matter more than hype."),
    growth("Protocol or dApp Specialist", "High upside", "Security-aware builders stand out in this field."),
    growth("Ecosystem Leader", "Very high upside", "Deep technical credibility and product sense can compound strongly."),
  ],
  game: [
    growth("Starter", "Competitive field", "Small finished games are stronger proof than unfinished ambition."),
    growth("Systems Specialist", "Good growth", "Engine, gameplay, or technical art depth creates momentum."),
    growth("Creative or Technical Lead", "High upside", "Leadership, shipping, and player understanding increase value."),
  ],
  business: [
    growth("Starter", "Broad opportunity", "Clear thinking and communication help you break in."),
    growth("Operator or Analyst", "Good growth", "Financial fluency and execution improve your trajectory."),
    growth("Leader or Founder", "High long-term upside", "Ownership, judgment, and reputation drive major outcomes."),
  ],
  design: [
    growth("Starter", "Healthy demand", "Case studies and craft quality matter more than buzzwords."),
    growth("UX or Product Designer", "High growth", "Research-backed design raises your impact and earning power."),
    growth("Design Leader", "Very high upside", "Systems thinking and cross-functional influence compound over time."),
  ],
  people: [
    growth("Starter", "Transferable value", "Communication and learning skill help in almost every sector."),
    growth("Coach or Educator", "Good growth", "People who can teach and guide others stay valuable."),
    growth("Leader", "High upside", "Trust, influence, and clarity create long-term career leverage."),
  ],
  health: [
    growth("Starter", "Stable and essential", "Discipline, compassion, and licensure shape the first steps."),
    growth("Clinical Specialist", "Strong growth", "Specialization and patient trust improve your path."),
    growth("Advanced Practice or Systems Leader", "High long-term upside", "Leadership, specialization, and public service compound strongly."),
  ],
  stem: [
    growth("Starter", "Strong foundation value", "Math and scientific fluency open many later paths."),
    growth("Applied Specialist", "High growth", "Projects and domain depth make the knowledge economically useful."),
    growth("Research or Technical Leader", "Very high upside", "Advanced problem-solvers create outsized value over time."),
  ],
  law: [
    growth("Starter", "Structured progression", "Writing quality and analytical discipline matter early."),
    growth("Policy or Legal Specialist", "Good growth", "Domain expertise in policy, compliance, or legal analysis helps."),
    growth("Advocate or Strategic Leader", "High upside", "Judgment, credibility, and public trust compound strongly."),
  ],
  literature: [
    growth("Starter", "Transferable value", "Strong reading and writing improve many career paths."),
    growth("Writer or Research Specialist", "Good growth", "Clear voice and editorial quality create differentiation."),
    growth("Public Intellectual or Creative Leader", "High upside", "Reputation and body of work grow over time."),
  ],
  music: [
    growth("Starter", "Portfolio-driven", "Finished songs and disciplined practice matter most."),
    growth("Producer or Performer", "Good growth", "A distinct sound and collaboration raise opportunities."),
    growth("Creative Brand or Studio Leader", "High upside", "Audience, catalog, and reputation create long-term leverage."),
  ],
  photography: [
    growth("Starter", "Portfolio-driven", "Consistency and visual clarity build early trust."),
    growth("Commercial or Editorial Specialist", "Good growth", "A strong niche and reliable delivery improve outcomes."),
    growth("Creative Director or Brand Storyteller", "High upside", "Taste, network, and execution compound together."),
  ],
  travel: [
    growth("Starter", "Broad opportunity", "Service quality and cultural sensitivity matter immediately."),
    growth("Experience Designer", "Good growth", "Specialization in tourism, hospitality, or media improves your path."),
    growth("Global Brand or Community Leader", "High upside", "Trust, storytelling, and partnerships create larger outcomes."),
  ],
  product: [
    growth("Starter", "Growing demand", "Clear problem framing and execution support matter a lot."),
    growth("PM Specialist", "High growth", "Metrics, delivery, and customer understanding increase your impact."),
    growth("Product Leader", "Very high upside", "Strategy, taste, and decision quality create major leverage."),
  ],
};

const BLUEPRINTS: SectorBlueprint[] = [
  {
    slug: "technology",
    name: "Technology",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&h=720&fit=crop",
    pack: "software",
    tagline: "Build systems, platforms, and digital tools that move the world.",
    description: "Technology is the broad student launchpad into software, infrastructure, automation, and product creation.",
    tracks: ["Programming fundamentals", "Data structures and algorithms", "Software development", "Web development", "Mobile development", "Databases", "Cloud computing", "Cybersecurity basics", "DevOps", "Testing", "System design", "Open source", "Product thinking", "AI-assisted development"],
    subjects: ["Computer science basics", "Problem solving", "Python or JavaScript", "Git", "APIs", "Databases", "Portfolio building"],
    careers: ["Software engineer", "Full-stack developer", "Backend engineer", "DevOps engineer", "Solutions architect"],
    globalExamples: ["Microsoft", "Google", "Amazon", "Shopify", "TCS", "Infosys"],
    roleModels: ["Satya Nadella", "Margaret Hamilton", "Guido van Rossum"],
    successSteps: ["Choose one primary language and learn it deeply.", "Build real projects and publish them.", "Practice coding and communication together.", "Create a strong resume, portfolio, and LinkedIn profile.", "Look for internships, open source work, or freelance proof."],
  },
  {
    slug: "ai-ml",
    name: "AI & Machine Learning",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&h=720&fit=crop",
    pack: "aiData",
    tagline: "Teach machines to learn patterns, language, images, and prediction.",
    description: "AI combines mathematics, data, software, and experimentation into powerful real-world systems.",
    tracks: ["Python for ML", "Classical ML", "Deep learning", "NLP", "Computer vision", "MLOps", "Responsible AI"],
    subjects: ["Linear algebra", "Probability", "Statistics", "Python", "Model evaluation", "Prompt design"],
    careers: ["AI engineer", "ML engineer", "Data scientist", "Research engineer", "Applied scientist"],
    globalExamples: ["OpenAI", "DeepMind", "NVIDIA", "Anthropic", "Hugging Face"],
    roleModels: ["Andrew Ng", "Fei-Fei Li", "Demis Hassabis"],
    successSteps: ["Strengthen mathematics and Python first.", "Learn on real datasets before advanced models.", "Build 3 to 5 end-to-end AI projects.", "Learn deployment and monitoring.", "Show results through demos, notebooks, or competitions."],
  },
  {
    slug: "data-science",
    name: "Data Science",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=720&fit=crop",
    pack: "aiData",
    tagline: "Turn raw data into insight, evidence, and better decisions.",
    description: "Data science teaches students how to clean, analyze, visualize, and explain what data means.",
    tracks: ["Data cleaning", "Exploratory analysis", "SQL", "Dashboards", "Statistics", "Experimentation"],
    subjects: ["SQL", "Python", "Pandas", "Statistics", "Visualization", "Business communication"],
    careers: ["Data analyst", "Analytics engineer", "Data scientist", "BI developer", "Business analyst"],
    globalExamples: ["Netflix", "Spotify", "Airbnb", "Uber", "WHO data teams"],
    roleModels: ["Wes McKinney", "Hilary Mason", "Cathy O'Neil"],
    successSteps: ["Learn SQL and spreadsheet thinking early.", "Practice with messy real datasets.", "Build dashboards with clear stories.", "Explain findings in simple language.", "Create a portfolio around business questions."],
  },
  {
    slug: "web-development",
    name: "Web Development",
    image: "https://images.unsplash.com/photo-1547658719-da2b51169166?w=1200&h=720&fit=crop",
    pack: "web",
    tagline: "Create websites, web apps, dashboards, and global digital products.",
    description: "Web development is one of the fastest routes from student learning to visible portfolio work.",
    tracks: ["HTML and CSS", "JavaScript and TypeScript", "Frontend frameworks", "Backend APIs", "Authentication", "Deployment"],
    subjects: ["Semantic HTML", "Responsive CSS", "JavaScript", "React or Next.js", "Node or Python", "Accessibility"],
    careers: ["Frontend developer", "Full-stack developer", "UI engineer", "Web performance engineer"],
    globalExamples: ["Vercel", "Stripe", "GitHub", "Airbnb", "Shopify"],
    roleModels: ["Lea Verou", "Addy Osmani", "Guillermo Rauch"],
    successSteps: ["Build pages first, then apps, then production-ready systems.", "Learn Git, APIs, and deployment with coding.", "Create a visible portfolio with two or three polished projects.", "Practice accessibility and performance from the beginning."],
  },
  {
    slug: "mobile-development",
    name: "Mobile Development",
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&h=720&fit=crop",
    pack: "mobile",
    tagline: "Ship apps people carry with them every day.",
    description: "Mobile development fits students who want to build consumer apps, fintech tools, or community services.",
    tracks: ["Android", "iOS", "Cross-platform apps", "State management", "Offline-first design", "App publishing"],
    subjects: ["Kotlin or Swift", "React Native or Flutter", "APIs", "Mobile UI design", "Testing", "Analytics"],
    careers: ["Android developer", "iOS developer", "React Native developer", "Mobile product engineer"],
    globalExamples: ["Duolingo", "Uber", "WhatsApp", "Revolut", "Headspace"],
    roleModels: ["Chris Lattner", "Roman Nurik", "Adam Eiskes"],
    successSteps: ["Choose one platform first.", "Build apps that solve everyday problems.", "Learn auth, payments, and analytics.", "Publish one real app and improve it from feedback."],
  },
  {
    slug: "cloud-computing",
    name: "Cloud Computing",
    image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1200&h=720&fit=crop",
    pack: "cloud",
    tagline: "Run software at internet scale with reliability and automation.",
    description: "Cloud computing teaches students how real products live in production using compute, storage, and observability.",
    tracks: ["AWS fundamentals", "Azure fundamentals", "Google Cloud basics", "Containers", "Infrastructure as code", "Monitoring"],
    subjects: ["Linux", "Networking", "Docker", "Kubernetes basics", "CI/CD", "Observability"],
    careers: ["Cloud engineer", "DevOps engineer", "SRE", "Platform engineer", "Solutions architect"],
    globalExamples: ["AWS", "Azure", "Google Cloud", "Cloudflare", "DigitalOcean"],
    roleModels: ["Kelsey Hightower", "Charity Majors", "Adrian Cockcroft"],
    successSteps: ["Master Linux and networking first.", "Deploy projects with Docker and CI/CD.", "Learn monitoring and incident thinking.", "Pair cloud skill with software building."],
  },
  {
    slug: "cybersecurity",
    name: "Cybersecurity",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&h=720&fit=crop",
    pack: "security",
    tagline: "Protect systems, people, data, and digital trust.",
    description: "Cybersecurity blends technical defense, ethical reasoning, and risk management into a high-trust career path.",
    tracks: ["Security foundations", "Network security", "Application security", "Cloud security", "Threat detection", "Governance"],
    subjects: ["Networking", "Linux", "Web security", "Identity", "Risk management", "Incident response"],
    careers: ["Security analyst", "Application security engineer", "SOC analyst", "Cloud security engineer", "GRC specialist"],
    globalExamples: ["CrowdStrike", "Palo Alto Networks", "Cloudflare", "Mandiant", "Microsoft Security"],
    roleModels: ["Katie Moussouris", "Troy Hunt", "Mikko Hypponen"],
    successSteps: ["Build networking and Linux basics first.", "Practice on legal labs only.", "Learn offense and defense together.", "Write reports and explain risk clearly."],
  },
  {
    slug: "blockchain",
    name: "Blockchain",
    image: "https://images.unsplash.com/photo-1639762681057-408e52192e55?w=1200&h=720&fit=crop",
    pack: "blockchain",
    tagline: "Build trusted digital systems with distributed ledgers and smart contracts.",
    description: "Blockchain sits at the intersection of software, finance, cryptography, and open networks.",
    tracks: ["Blockchain basics", "Smart contracts", "Web3 frontend", "Token economics", "Wallet security", "Protocol analysis"],
    subjects: ["Cryptography basics", "Solidity or Rust", "Distributed systems", "Digital assets", "Security review"],
    careers: ["Smart contract engineer", "Protocol researcher", "Web3 developer", "Security auditor"],
    globalExamples: ["Ethereum", "Solana", "Coinbase", "Polygon", "Chainlink"],
    roleModels: ["Vitalik Buterin", "Laura Shin", "Stani Kulechov"],
    successSteps: ["Learn software engineering first.", "Understand security before financial code.", "Read docs and audits, not only social posts.", "Build testnet projects with clear documentation."],
  },
  {
    slug: "game-development",
    name: "Game Development",
    image: "https://images.unsplash.com/photo-1556438064-2d7646166914?w=1200&h=720&fit=crop",
    pack: "game",
    tagline: "Create interactive worlds, gameplay systems, and immersive player experiences.",
    description: "Game development mixes engineering, design, narrative, sound, art, and player psychology.",
    tracks: ["Gameplay programming", "Game design", "3D engines", "UI for games", "Physics and animation", "Live operations"],
    subjects: ["C# or C++", "Unity or Unreal", "Level design", "Game loops", "Optimization", "Player feedback"],
    careers: ["Gameplay programmer", "Technical artist", "Game designer", "Tools engineer", "UI game developer"],
    globalExamples: ["Nintendo", "Epic Games", "Unity", "Riot Games", "Ubisoft"],
    roleModels: ["Sid Meier", "Jenova Chen", "Hideo Kojima"],
    successSteps: ["Build small playable games first.", "Learn one engine well.", "Practice teamwork and feedback.", "Share gameplay videos and dev logs."],
  },
  {
    slug: "business-finance",
    name: "Business & Finance",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&h=720&fit=crop",
    pack: "business",
    tagline: "Understand money, strategy, markets, and decision-making.",
    description: "Business and finance help students understand how organizations create value and how people build wealth responsibly.",
    tracks: ["Accounting basics", "Corporate finance", "Entrepreneurship", "Operations", "Investing", "Financial planning"],
    subjects: ["Economics", "Accounting", "Excel", "Financial statements", "Market analysis", "Communication"],
    careers: ["Financial analyst", "Business analyst", "Operations manager", "Founder", "Investment associate"],
    globalExamples: ["JPMorgan Chase", "Goldman Sachs", "Stripe", "Berkshire Hathaway", "Tata Group"],
    roleModels: ["Warren Buffett", "Indra Nooyi", "Ratan Tata"],
    successSteps: ["Understand cash flow and budgeting early.", "Learn to communicate numbers simply.", "Study both global markets and personal money habits.", "Apply concepts through cases or student ventures."],
  },
  {
    slug: "marketing",
    name: "Marketing",
    image: "https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=1200&h=720&fit=crop",
    pack: "business",
    tagline: "Reach people, shape demand, and grow brands with insight and creativity.",
    description: "Marketing blends psychology, communication, design, analytics, and storytelling into visible business impact.",
    tracks: ["Content marketing", "Performance marketing", "Brand strategy", "SEO", "Social media", "Lifecycle marketing"],
    subjects: ["Consumer behavior", "Copywriting", "Analytics", "Campaign testing", "Brand positioning", "Market research"],
    careers: ["Digital marketer", "Growth marketer", "Brand strategist", "Content lead", "CRM specialist"],
    globalExamples: ["Nike", "Apple", "HubSpot", "Duolingo", "Coca-Cola"],
    roleModels: ["Seth Godin", "Bozoma Saint John", "Neil Patel"],
    successSteps: ["Learn audience research before posting everywhere.", "Practice writing, testing, and measuring.", "Build campaigns for real clubs or local projects.", "Show case studies with metrics, not only visuals."],
  },
  {
    slug: "design-ux",
    name: "Design & UX",
    image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1200&h=720&fit=crop",
    pack: "design",
    tagline: "Design products that feel clear, usable, elegant, and human.",
    description: "Design and UX help students turn ideas into understandable and emotionally effective product experiences.",
    tracks: ["User research", "Interaction design", "Visual design", "Design systems", "Accessibility", "Prototype testing"],
    subjects: ["User interviews", "Wireframing", "Typography", "Color systems", "Information architecture", "Usability testing"],
    careers: ["UX designer", "Product designer", "UX researcher", "Design systems designer", "UI designer"],
    globalExamples: ["Apple", "Airbnb", "Figma", "Notion", "Spotify"],
    roleModels: ["Don Norman", "Julie Zhuo", "John Maeda"],
    successSteps: ["Study people and problems before polished screens.", "Create case studies with process and outcomes.", "Learn accessibility early.", "Collaborate with developers on real flows."],
  },
  {
    slug: "psychology",
    name: "Psychology",
    image: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=1200&h=720&fit=crop",
    pack: "people",
    tagline: "Understand how people think, feel, learn, and change.",
    description: "Psychology strengthens empathy, evidence-based reasoning, and human behavior insight across many careers.",
    tracks: ["Cognitive psychology", "Developmental psychology", "Behavioral science", "Counseling foundations", "Research methods", "Applied psychology"],
    subjects: ["Research design", "Statistics", "Human development", "Behavior", "Motivation", "Ethics"],
    careers: ["Counselor", "Behavioral researcher", "UX researcher", "HR specialist", "Mental health educator"],
    globalExamples: ["WHO", "UNICEF", "BetterHelp", "Headspace", "research labs"],
    roleModels: ["Daniel Kahneman", "Angela Duckworth", "Carol Dweck"],
    successSteps: ["Pair empathy with evidence.", "Learn ethics early.", "Practice interviewing and reflective writing.", "Choose whether you want research, care, or applied business paths."],
  },
  {
    slug: "health-medicine",
    name: "Health & Medicine",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&h=720&fit=crop",
    pack: "health",
    tagline: "Care for people with science, compassion, and disciplined practice.",
    description: "This sector includes medicine, nursing, public health, diagnostics, informatics, and patient education.",
    tracks: ["Nursing foundations", "Public health", "Clinical reasoning", "Biomedicine", "Health informatics", "Patient communication"],
    subjects: ["Biology", "Anatomy", "Physiology", "Pharmacology basics", "Public health", "Ethics"],
    careers: ["Nurse", "Doctor", "Public health analyst", "Medical technologist", "Health informatics specialist"],
    globalExamples: ["Mayo Clinic", "Cleveland Clinic", "WHO", "Apollo Hospitals", "NHS"],
    roleModels: ["Atul Gawande", "Paul Farmer", "Florence Nightingale"],
    successSteps: ["Learn the science deeply and practice compassion equally.", "Develop communication and patient safety habits.", "Use evidence-based sources.", "Choose whether you want care delivery, research, public health, or health tech."],
  },
  {
    slug: "science",
    name: "Science",
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&h=720&fit=crop",
    pack: "stem",
    tagline: "Ask better questions about nature and test them with evidence.",
    description: "Science rewards curiosity, careful experimentation, and the ability to explain reality with evidence.",
    tracks: ["Scientific method", "Laboratory basics", "Experimental design", "Data interpretation", "Research communication", "Interdisciplinary science"],
    subjects: ["Biology", "Chemistry", "Physics", "Research methods", "Lab safety", "Science writing"],
    careers: ["Research assistant", "Lab scientist", "Science communicator", "R&D analyst", "STEM educator"],
    globalExamples: ["CERN", "NASA", "Pfizer R&D", "Max Planck Institutes", "ISRO labs"],
    roleModels: ["Carl Sagan", "Jane Goodall", "Jennifer Doudna"],
    successSteps: ["Get comfortable with experiments and uncertainty.", "Study mathematics with science.", "Write lab notes carefully.", "Look for internships, clubs, or lab work."],
  },
  {
    slug: "mathematics",
    name: "Mathematics",
    image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&h=720&fit=crop",
    pack: "stem",
    tagline: "Train the mind to reason, model, prove, and solve.",
    description: "Mathematics is the backbone of engineering, data, economics, finance, and modern computing.",
    tracks: ["Algebra", "Calculus", "Probability", "Discrete mathematics", "Linear algebra", "Proof writing"],
    subjects: ["Functions", "Derivatives", "Matrices", "Combinatorics", "Logic", "Optimization"],
    careers: ["Mathematician", "Quant analyst", "Data scientist", "Actuary", "Researcher"],
    globalExamples: ["Jane Street", "Wolfram Research", "DeepMind research", "academic math departments"],
    roleModels: ["Terence Tao", "Katherine Johnson", "Maryam Mirzakhani"],
    successSteps: ["Practice consistently.", "Do proofs and applications.", "Use math to strengthen another sector.", "Keep a notebook of solved problems and patterns."],
  },
  {
    slug: "engineering",
    name: "Engineering",
    image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&h=720&fit=crop",
    pack: "stem",
    tagline: "Use science and design to solve practical human problems.",
    description: "Engineering turns theory into systems, products, machines, structures, and processes.",
    tracks: ["Mechanical systems", "Electrical systems", "Civil systems", "Industrial engineering", "Design process", "Quality and safety"],
    subjects: ["Physics", "Mathematics", "Mechanics", "Circuits", "Materials", "CAD and prototyping"],
    careers: ["Mechanical engineer", "Electrical engineer", "Civil engineer", "Industrial engineer", "Design engineer"],
    globalExamples: ["Tesla", "Siemens", "Boeing", "GE", "Larsen & Toubro"],
    roleModels: ["Henry Petroski", "Emily Warren Roebling", "Isambard Kingdom Brunel"],
    successSteps: ["Build strong physics and math foundations.", "Connect theory with modeling and prototyping.", "Join design projects and competitions.", "Document processes and testing results clearly."],
  },
  {
    slug: "law-policy",
    name: "Law & Policy",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&h=720&fit=crop",
    pack: "law",
    tagline: "Shape rules, rights, institutions, and public decision-making.",
    description: "Law and policy help students understand governance, justice, regulation, and society-level systems.",
    tracks: ["Legal reasoning", "Public policy analysis", "Constitutional thinking", "Global governance", "Regulation", "Advocacy"],
    subjects: ["Critical reading", "Argumentation", "Ethics", "Government", "Policy writing", "Research"],
    careers: ["Lawyer", "Policy analyst", "Legislative researcher", "Compliance officer", "Public affairs specialist"],
    globalExamples: ["UN agencies", "Supreme courts", "World Bank policy teams", "public policy institutes"],
    roleModels: ["Ruth Bader Ginsburg", "Amartya Sen", "Nelson Mandela"],
    successSteps: ["Read deeply and write clearly every week.", "Compare policy outcomes with evidence.", "Practice debate and drafting.", "Follow world events because context matters."],
  },
  {
    slug: "education",
    name: "Education",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&h=720&fit=crop",
    pack: "people",
    tagline: "Help people learn better, faster, and more confidently.",
    description: "Education multiplies human potential through teaching, curriculum, digital learning, and mentorship.",
    tracks: ["Teaching foundations", "Curriculum design", "Assessment", "Learning science", "EdTech", "Instructional design"],
    subjects: ["Pedagogy", "Learning psychology", "Communication", "Curriculum planning", "Assessment", "Technology in education"],
    careers: ["Teacher", "Instructional designer", "Learning experience designer", "Curriculum specialist", "EdTech product specialist"],
    globalExamples: ["Khan Academy", "BYJU'S", "Duolingo", "Coursera", "UNESCO"],
    roleModels: ["Sal Khan", "Sugata Mitra", "Daniel Willingham"],
    successSteps: ["Learn how people learn before choosing tools.", "Practice explanation and feedback.", "Use technology to support learning, not distract.", "Build impact stories around student outcomes."],
  },
  {
    slug: "literature",
    name: "Literature",
    image: "https://images.unsplash.com/photo-1474932430478-367dbb6832c1?w=1200&h=720&fit=crop",
    pack: "literature",
    tagline: "Read the world, understand people, and shape language with depth.",
    description: "Literature grows interpretation, empathy, writing, and cultural understanding.",
    tracks: ["Close reading", "Poetry", "World literature", "Critical theory", "Creative writing", "Editing and publishing"],
    subjects: ["Reading analysis", "Writing craft", "Narrative structure", "Cultural context", "Comparative literature", "Discussion and argument"],
    careers: ["Writer", "Editor", "Content strategist", "Teacher", "Researcher", "Publisher"],
    globalExamples: ["Penguin Random House", "The New Yorker", "BBC Culture", "Oxford University Press"],
    roleModels: ["Toni Morrison", "Chimamanda Ngozi Adichie", "George Orwell"],
    successSteps: ["Read widely across genres and countries.", "Write regularly.", "Study structure and language, not only plot.", "Join journals, clubs, or papers."],
  },
  {
    slug: "environment",
    name: "Environment",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&h=720&fit=crop",
    pack: "stem",
    tagline: "Protect ecosystems, climate, and the future of human life on Earth.",
    description: "Environmental work combines science, policy, sustainability, and systems thinking for real-world impact.",
    tracks: ["Climate science", "Sustainability", "Environmental policy", "Conservation", "ESG and reporting", "Impact measurement"],
    subjects: ["Ecology", "Climate", "Geography", "Public policy", "Data for sustainability", "Resource management"],
    careers: ["Sustainability analyst", "Environmental consultant", "Climate researcher", "Policy specialist", "ESG analyst"],
    globalExamples: ["UNEP", "Project Drawdown", "WWF", "Tesla Energy", "Patagonia"],
    roleModels: ["Rachel Carson", "Wangari Maathai", "Greta Thunberg"],
    successSteps: ["Understand science and policy together.", "Study measurable impact.", "Practice data interpretation and public communication.", "Look for community sustainability projects."],
  },
  {
    slug: "space-astronomy",
    name: "Space & Astronomy",
    image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1200&h=720&fit=crop",
    pack: "stem",
    tagline: "Explore the universe through physics, observation, and engineering.",
    description: "Space and astronomy attract students who love big questions, advanced systems, and scientific curiosity.",
    tracks: ["Astronomy basics", "Astrophysics", "Orbital systems", "Space missions", "Observation and telescopes", "Space data analysis"],
    subjects: ["Physics", "Calculus", "Observation", "Simulation", "Signals and instrumentation", "Research communication"],
    careers: ["Astronomer", "Aerospace engineer", "Mission analyst", "Space systems engineer", "Science communicator"],
    globalExamples: ["NASA", "ESA", "ISRO", "SpaceX", "JPL"],
    roleModels: ["Carl Sagan", "Katherine Johnson", "Kalpana Chawla"],
    successSteps: ["Build strong math and physics foundations.", "Combine theory with coding and observation.", "Join astronomy clubs or projects.", "Stay patient with deep preparation."],
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&h=720&fit=crop",
    pack: "business",
    tagline: "Understand property, cities, housing, and long-term asset building.",
    description: "Real estate blends finance, negotiation, law, customer trust, and local market understanding.",
    tracks: ["Property analysis", "Real estate finance", "Sales and leasing", "Urban development", "Property management", "Market research"],
    subjects: ["Finance", "Negotiation", "Legal basics", "Valuation", "Customer service", "Local market analysis"],
    careers: ["Real estate analyst", "Broker", "Property manager", "Developer", "Asset manager"],
    globalExamples: ["CBRE", "JLL", "Zillow", "Brookfield", "Blackstone Real Estate"],
    roleModels: ["Barbara Corcoran", "Sam Zell", "Donald Bren"],
    successSteps: ["Learn valuation and financing first.", "Understand local context.", "Practice negotiation and client communication.", "Build a trustworthy reputation."],
  },
  {
    slug: "food-nutrition",
    name: "Food & Nutrition",
    image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200&h=720&fit=crop",
    pack: "health",
    tagline: "Use nutrition knowledge to improve health, energy, and everyday life.",
    description: "Food and nutrition connect biology, behavior, public health, meal systems, and community wellness.",
    tracks: ["Nutrition science", "Meal planning", "Public nutrition", "Food systems", "Behavior change", "Wellness education"],
    subjects: ["Biology", "Food science", "Human health", "Meal design", "Behavior change", "Public health"],
    careers: ["Dietitian", "Nutrition educator", "Food policy analyst", "Wellness coach", "Public health nutrition specialist"],
    globalExamples: ["FAO", "WHO nutrition programs", "Harvard Nutrition Source", "Noom"],
    roleModels: ["Michael Pollan", "Marion Nestle", "Michael Greger"],
    successSteps: ["Use evidence before trends.", "Understand both biology and culture.", "Practice communication because habits change slowly.", "Serve communities with clear, practical advice."],
  },
  {
    slug: "fitness-sports",
    name: "Fitness & Sports",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&h=720&fit=crop",
    pack: "health",
    tagline: "Build strength, performance, discipline, and healthy routines.",
    description: "Fitness and sports connect movement science, coaching, psychology, and performance systems.",
    tracks: ["Strength training", "Conditioning", "Sports science", "Coaching", "Recovery", "Habit building"],
    subjects: ["Exercise science", "Anatomy", "Nutrition basics", "Workout programming", "Motivation", "Injury prevention"],
    careers: ["Personal trainer", "Strength coach", "Sports performance analyst", "Wellness coach", "Sports coordinator"],
    globalExamples: ["Nike", "Adidas", "Olympic training programs", "WHO wellness initiatives"],
    roleModels: ["Serena Williams", "Eliud Kipchoge", "Kelly Starrett"],
    successSteps: ["Study movement science, not only aesthetics.", "Learn safe progression and recovery.", "Practice coaching language.", "Track progress with evidence and consistency."],
  },
  {
    slug: "music-audio",
    name: "Music & Audio",
    image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1200&h=720&fit=crop",
    pack: "music",
    tagline: "Create sound, emotion, and memorable experiences through audio.",
    description: "Music and audio combine theory, performance, recording, mixing, and storytelling.",
    tracks: ["Music theory", "Recording", "Mixing", "Production", "Live sound", "Audio storytelling"],
    subjects: ["Rhythm", "Harmony", "DAWs", "Microphones", "Arrangement", "Critical listening"],
    careers: ["Music producer", "Audio engineer", "Composer", "Sound designer", "Podcast producer"],
    globalExamples: ["Spotify", "Berklee", "Dolby", "Ableton", "BBC audio teams"],
    roleModels: ["Quincy Jones", "Rick Rubin", "A. R. Rahman"],
    successSteps: ["Train your ear as seriously as your software skill.", "Finish tracks instead of collecting ideas.", "Study arrangement and sound design together.", "Build a body of work and share it publicly."],
  },
  {
    slug: "photography",
    name: "Photography",
    image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1200&h=720&fit=crop",
    pack: "photography",
    tagline: "Tell stories, preserve moments, and shape visual memory.",
    description: "Photography teaches observation, composition, light, editing, and narrative.",
    tracks: ["Composition", "Portraits", "Street photography", "Commercial photography", "Editing", "Visual storytelling"],
    subjects: ["Light", "Lens choice", "Framing", "Color", "Editing workflows", "Client direction"],
    careers: ["Photographer", "Photo editor", "Visual storyteller", "Brand content creator", "Event photographer"],
    globalExamples: ["National Geographic", "Getty Images", "Magnum Photos", "Apple campaign teams"],
    roleModels: ["Annie Leibovitz", "Steve McCurry", "Lynsey Addario"],
    successSteps: ["Practice light and composition more than gear collecting.", "Shoot consistently and review honestly.", "Build focused portfolios.", "Develop reliability with clients and collaborators."],
  },
  {
    slug: "travel-culture",
    name: "Travel & Culture",
    image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=720&fit=crop",
    pack: "travel",
    tagline: "Understand the world through people, places, language, and lived experience.",
    description: "Travel and culture connect tourism, storytelling, languages, hospitality, and global awareness.",
    tracks: ["Cultural literacy", "Travel planning", "Hospitality", "Travel storytelling", "Language practice", "Global citizenship"],
    subjects: ["Geography", "Communication", "Languages", "Culture studies", "Hospitality basics", "Digital storytelling"],
    careers: ["Travel writer", "Cultural researcher", "Hospitality manager", "Tour program designer", "Global content creator"],
    globalExamples: ["Airbnb", "UNESCO", "National Geographic", "Hilton", "Booking.com"],
    roleModels: ["Rick Steves", "Anthony Bourdain", "Samantha Brown"],
    successSteps: ["Learn cultures with humility.", "Study geography, history, and context together.", "Practice travel writing or service design.", "Focus on respectful, sustainable experiences."],
  },
  {
    slug: "self-help",
    name: "Self-Help",
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1200&h=720&fit=crop",
    pack: "people",
    tagline: "Build the habits, mindset, and discipline that power every other sector.",
    description: "Self-help is a life foundation for focus, resilience, time management, confidence, and long-term growth.",
    tracks: ["Habit building", "Productivity", "Mindset", "Communication", "Emotional resilience", "Personal leadership"],
    subjects: ["Goal setting", "Time management", "Reflection", "Self-awareness", "Consistency", "Energy management"],
    careers: ["Coach", "Learning creator", "Speaker", "Wellness educator", "Author"],
    globalExamples: ["TED", "Mindvalley", "Coursera creators", "personal growth educators"],
    roleModels: ["James Clear", "Cal Newport", "Brene Brown"],
    successSteps: ["Use self-help to support action, not avoid action.", "Choose a few habits and stay consistent.", "Tie productivity to real output.", "Reflect weekly on what worked and what did not."],
  },
  {
    slug: "product-management",
    name: "Product Management",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1200&h=720&fit=crop",
    pack: "product",
    tagline: "Turn customer problems into products people actually love.",
    description: "Product management connects strategy, design, engineering, research, analytics, and execution.",
    tracks: ["Discovery", "Roadmapping", "User research", "Metrics", "Execution", "Product strategy"],
    subjects: ["Problem framing", "Communication", "Analytics", "Prioritization", "UX collaboration", "Go-to-market basics"],
    careers: ["Product manager", "Associate product manager", "Growth PM", "Product operations specialist"],
    globalExamples: ["Google", "Meta", "Atlassian", "Notion", "Razorpay"],
    roleModels: ["Marty Cagan", "Melissa Perri", "Shreyas Doshi"],
    successSteps: ["Define problems before proposing features.", "Build empathy for users and respect for engineering constraints.", "Use metrics and research together.", "Practice writing briefs, roadmaps, and decision memos."],
  },
];

export const CAREER_SECTORS: CareerSector[] = BLUEPRINTS.map((sector) => ({
  ...sector,
  ...RESOURCE_PACKS[sector.pack],
  credentials: CREDENTIAL_PACKS[sector.pack],
  roadmap: ROADMAP_PACKS[sector.pack],
  growthPath: GROWTH_PACKS[sector.pack],
}));

export const CAREER_SECTOR_MAP = Object.fromEntries(
  CAREER_SECTORS.map((sector) => [sector.slug, sector]),
) as Record<string, CareerSector>;

export const getRelatedCareerSectors = (slug: string, limit = 4): CareerSector[] => {
  const current = CAREER_SECTOR_MAP[slug];

  if (!current) {
    return CAREER_SECTORS.slice(0, limit);
  }

  const samePack = CAREER_SECTORS.filter((sector) => sector.slug !== slug && sector.pack === current.pack);
  const others = CAREER_SECTORS.filter((sector) => sector.slug !== slug && sector.pack !== current.pack);

  return [...samePack, ...others].slice(0, limit);
};
