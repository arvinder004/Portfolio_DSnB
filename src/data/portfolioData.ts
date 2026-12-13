// ============================================================
// portfolioData.ts — Single source of truth for portfolio content
// Edit this file to update any section of the portfolio site.
// ============================================================

// ─── Personal / Meta ────────────────────────────────────────
export const meta = {
  name: "Arvinder Singh Dhoul",
  title: "AI Engineer & MSc AI/ML Student",
  tagline: "AI engineer building resilient LLM-powered products",
  resumeUrl: "/resume.pdf",
};

// ─── Social Links ────────────────────────────────────────────
export const socials = {
  github: "https://github.com/arvinder004",
  linkedin: "https://www.linkedin.com/in/arvinder004/",
  email: "asdhoul004@gmail.com",
  phone: "+353 89 256 2572",
  x: "https://x.com/arvinder004",
  substack: "https://substack.com/@13arvinder",
};

// ─── Hero Section ────────────────────────────────────────────
export const hero = {
  eyebrow: "Portfolio 2026",
  headline:
    "Arvinder Singh Dhoul designs AI systems, full-stack products, and backend workflows that ship cleanly.",
  subheadline:
    "MSc Artificial Intelligence & Machine Learning student at the University of Limerick and an AWS Certified Solutions Architect. Hands-on with resilient cloud backend systems, Generative AI tools, and agentic workflows.",
  focusAreas: ["Agentic AI", "RAG systems", "Cloud backends", "Next.js apps"],
  stats: [
    {
      value: "AI Engineer",
      label: "Former AI Engineer Intern at Compucom CSI Systems — LLM voice pipelines and RAG workflows",
    },
    {
      value: "AWS Certified",
      label: "Solutions Architect – Associate (May 2026 – May 2029)",
    },
    {
      value: "Research + Product",
      label: "Published researcher in Computer Vision and Federated Learning",
    },
  ],
};

// ─── About Section ───────────────────────────────────────────
export const about = {
  headline: "A builder who likes the product, the model, and the infrastructure behind both.",
  bio: [
    "I'm currently completing my MSc in Artificial Intelligence & Machine Learning at the University of Limerick. My recent work spans LLM applications, RAG systems, and full-stack AI products that need both strong engineering and clear user-facing outcomes.",
    "Alongside internships and freelance work I've contributed to research in face detection systems, federated learning, and generative AI-powered collaborative robotics — keeping my engineering anchored in experimentation rather than hype.",
  ],
  tags: ["LangChain", "LangGraph", "FastAPI", "Next.js", "MongoDB", "Docker", "AWS"],
  pillars: [
    {
      title: "LLM applications",
      description:
        "RAG pipelines, agent workflows, and evaluation loops built for dependable, hallucination-free outputs.",
      iconKey: "Database",
    },
    {
      title: "Backend systems",
      description:
        "Python and Node services with Redis, WebSockets, and CI/CD designed to support product features at scale.",
      iconKey: "Server",
    },
    {
      title: "Product delivery",
      description:
        "From freelance client websites to internal AI tools — I like taking ideas from the drawing board to live deployment.",
      iconKey: "Cloud",
    },
    {
      title: "Research mindset",
      description:
        "Comfortable comparing models, publishing findings, and validating ideas with evidence across CV and FL.",
      iconKey: "BarChart3",
    },
  ],
};

// ─── Experience Section ──────────────────────────────────────
export const experiences = [
  {
    company: "Compucom CSI Systems",
    role: "AI Engineer Intern",
    period: "Feb 2026 – Sept 2026",
    location: "Remote",
    points: [
      "Built real-time LLM voice pipelines and RAG workflows, owning features from strategy to deployment.",
      "Built resilient REST and WebSocket backends with Redis, encrypting PII to ensure GDPR compliance.",
      "Wrote clean code in an agile team and managed GitHub Actions CI/CD to ensure operational excellence.",
    ],
  },
  {
    company: "RIU Global",
    role: "Freelance Web Developer",
    period: "Nov 2025 – Jan 2026",
    location: "Remote",
    points: [
      "Built a Next.js and MongoDB web application for an international client, ensuring zero downtime at launch.",
      "Created a custom dashboard by building robust API integrations and scalable software services to independently manage course content.",
      "Managed cloud hosting, DNS, and database indexing to optimize delivery and monitor production.",
    ],
  },
];

export const education = {
  degree: "MSc Artificial Intelligence & Machine Learning",
  institution: "University of Limerick",
  period: "2026 – Present · Limerick, Ireland",
  note: "Undergraduate: B.Tech Computer Science & Business Systems, CGPA 8.24, GGITS (Oct 2022 – May 2026)",
};

export const research = [
  {
    status: "Published",
    title:
      "Evaluating YOLOv8, MobileNet-SSD, and MTCNN for Face Detection in Smart Attendance Systems",
    venue: "IEEE Xplore",
  },
  {
    status: "In Publication",
    title:
      "Generative AI-Powered COBOTs for Human-Centric Collaboration and Co-Evolution",
    venue: "Scopus",
  },
  {
    status: "In Preparation",
    title:
      "Privacy-Preserving Naval Ship Detection and Authorization Using YOLOv8 and Federated Learning",
    venue: "",
  },
  {
    status: "In Preparation",
    title:
      "A Hybrid YOLOv8-CNN-LBPH Framework for Real-Time Intrusion and Weapon Detection",
    venue: "",
  },
];

export const achievements = [
  "AWS Certified Solutions Architect – Associate (May 2026 – May 2029)",
  "GATE 2025 Qualified (Computer Science & IT)",
  "NPTEL Elite Certified in Database Management Systems and Ethical Hacking",
  "Hackathon Finalist: Smart India Hackathon 2023 & Solve to Evolve at IIT Madras",
  "Solved 200+ LeetCode algorithmic challenges and maintains open-source GitHub projects",
];

// ─── Projects Section ────────────────────────────────────────
export type Project = {
  title: string;
  summary: string;
  category: string;
  impact: string;
  stack: string[];
  githubUrl?: string;
  liveUrl?: string;
  iconKey: string;
};

export const featuredProjects: Project[] = [
  {
    title: "AgenticRAG",
    summary:
      "Engineered an intelligent LangGraph agent that evaluates relevance and re-queries for context accuracy, with a sleek Next.js interface featuring Qdrant vector indexing, inline citations, and document previews.",
    category: "Agentic AI",
    impact:
      "Mapped generated answers to exact source chunks and passages, effectively eliminating AI hallucination. Qdrant vector indexing ensures sub-second retrieval across large document corpora.",
    stack: ["LangGraph", "LangChain", "Qdrant", "Next.js", "TypeScript", "MongoDB"],
    githubUrl: "https://github.com/Anas2604-web/RAG",
    liveUrl: "https://agentic-rag-two.vercel.app/",
    iconKey: "Bot",
  },
  {
    title: "HireIQ",
    summary:
      "Built a scalable FastAPI & React platform utilizing Groq/Gemini LLMs to dynamically generate and score technical interviews with real-time HR dashboards.",
    category: "Full-stack AI",
    impact:
      "Engineered real-time HR dashboards using Redis Pub/Sub and Server-Sent Events (SSE) for sub-second state synchronization. Integrated async MongoDB and custom SMTP pipeline, deployed to Render and Vercel.",
    stack: ["Python", "FastAPI", "TypeScript", "React", "MongoDB", "Redis", "Docker"],
    githubUrl: "https://github.com/arvinder004/hireIQ.git",
    liveUrl: "https://hireiq-mauve.vercel.app/",
    iconKey: "Layers3",
  },
  {
    title: "Customer Churn Risk Dashboard",
    summary:
      "Trained an XGBoost model on over 100,000 records with an interactive dashboard enabling business stakeholders to test retention strategies and view actionable insights.",
    category: "Data product",
    impact:
      "Utilized feature importance and cross-validation to identify core churn drivers. Combined XGBoost modeling, business simulation, and a lightweight app layer for actionable customer strategy.",
    stack: ["XGBoost", "Scikit-Learn", "Pandas", "Python"],
    githubUrl: "https://github.com/arvinder004/Customer-Retention-Churn-Risk-Dashboard",
    liveUrl: "https://web-app-churn-prediction-1.onrender.com/",
    iconKey: "Brain",
  },
];

export type ArchiveProject = {
  title: string;
  githubUrl: string;
};

export const archiveProjects: ArchiveProject[] = [
  { title: "Student Exam Performance Predictor",      githubUrl: "https://github.com/arvinder004" },
  { title: "Telecom Customer Churn Prediction Model", githubUrl: "https://github.com/arvinder004" },
  { title: "Smart Resume Analyzer",                   githubUrl: "https://github.com/arvinder004" },
  { title: "Face Recognition Attendance System",      githubUrl: "https://github.com/arvinder004" },
  { title: "Multilingual Video Dubbing Tool",         githubUrl: "https://github.com/arvinder004" },
  { title: "Cue Sports Scorekeeper",                  githubUrl: "https://github.com/arvinder004" },
  { title: "BlackBoard Tool",                         githubUrl: "https://github.com/arvinder004" },
  { title: "Define-It",                               githubUrl: "https://github.com/arvinder004" },
  { title: "Weather App",                             githubUrl: "https://github.com/arvinder004" },
  { title: "Arduino-Based Solar Tracking System",     githubUrl: "https://github.com/arvinder004" },
];

// ─── Skills Section ──────────────────────────────────────────
export const skillCategories = [
  {
    title: "Agentic AI and LLMs",
    summary:
      "Building RAG systems, prompt pipelines, multi-agent workflows, and grounded AI experiences.",
    iconKey: "Brain",
    skills: [
      "LangChain",
      "LangGraph",
      "RAG",
      "Prompt Engineering",
      "Multi-Agent Orchestration",
      "Pydantic",
    ],
  },
  {
    title: "Backend engineering",
    summary:
      "API design and service architecture for AI features, dashboards, and production web platforms.",
    iconKey: "Server",
    skills: ["Python", "FastAPI", "Next.js", "WebSockets", "Redis", "MongoDB", "Docker"],
  },
  {
    title: "Machine learning",
    summary:
      "Hands-on across classical ML, deep learning, NLP, computer vision, and evaluation workflows.",
    iconKey: "Cloud",
    skills: [
      "PyTorch",
      "TensorFlow",
      "Scikit-Learn",
      "XGBoost",
      "NLP",
      "Computer Vision",
      "Model Evaluation",
    ],
  },
  {
    title: "Cloud and DevOps",
    summary:
      "AWS-certified cloud infrastructure, containerisation, and CI/CD pipelines for production delivery.",
    iconKey: "Database",
    skills: ["AWS", "Docker", "Linux", "GitHub Actions CI/CD", "System Design", "Agile/Scrum"],
  },
];

export const capabilityBands = [
  {
    title: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "SQL", "C/C++"],
  },
  {
    title: "AI & Data workflow",
    items: [
      "RAG pipelines",
      "Prompt optimization",
      "Typed validation",
      "NLP",
      "Computer vision",
      "Federated Learning",
    ],
  },
  {
    title: "Platform and delivery",
    items: [
      "AWS cloud hosting",
      "Docker containers",
      "GitHub Actions",
      "Production deployments",
      "Performance optimization",
    ],
  },
];

// ─── Contact Section ─────────────────────────────────────────
export const contact = {
  headline: "Let's build something useful together.",
  subheadline:
    "I'm especially interested in AI engineering, LLM applications, RAG systems, and full-stack product work. Open to full-time roles, internships, freelance builds, and thoughtful collaborations.",
  location: "Limerick, Ireland",
  fastestContact:
    "Email works best for full-time roles, internship opportunities, freelance discussions, and AI product collaborations.",
};

// ─── Testimonials (LinkedIn recommendations) ─────────────────
// The section hides itself while this list is empty.
export type Testimonial = {
  name: string;
  role: string; // their title at the time, e.g. "Engineering Manager, Compucom CSI Systems"
  relationship?: string; // e.g. "Managed Arvinder at Compucom"
  group: "industry" | "academic";
  date?: string; // e.g. "October 2026"
  quote: string;
  linkedinUrl?: string; // their profile
};

export const testimonials: Testimonial[] = [
  {
    name: "Shashikant Singh",
    role: "Lead GenAI Engineer, Compucom CSI Systems",
    relationship: "Managed Arvinder at Compucom",
    group: "industry",
    linkedinUrl: "https://www.linkedin.com/in/shashikantsngh",
    quote: "Great work throughout your internship! I really appreciate your enthusiasm, willingness to learn, and the effort you’ve put in. Keep up the curiosity and positive attitude, You’re on the right track. Wishing you all the best for what’s ahead!",
  },
  {
    name: "Rex Hiltz",
    role: "Capability Center Architect II, Compucom CSI Systems",
    relationship: "Senior colleague at Compucom",
    group: "industry",
    linkedinUrl: "https://www.linkedin.com/in/rex-hiltz-0a8199141/",
    quote: "Arvinder Singh Dhoul is a versatile developer who brings practical experience across frontend development, API integration, and AI applications. He has contributed to user interfaces, backend services, data protection, and application performance improvements, demonstrating an ability to work across different parts of a product. I appreciate his willingness to communicate dependencies, support knowledge transfers, and take responsibility when challenges arise. I recommend Arvinder to teams looking for a developer who can contribute across the stack, collaborate with colleagues, and turn requirements into working features.",
  },
  {
    name: "Bhavin Padiya",
    role: "Senior Full Stack / AI Engineer, Compucom CSI Systems",
    relationship: "Senior colleague at Compucom",
    group: "industry",
    linkedinUrl: "https://www.linkedin.com/in/bhavin-padiya-963528ba/",
    quote: "I had the opportunity to work with Arvinder at Compucom, where he contributed to projects involving frontend development, API integration, and LLM integration. He was quick to learn, receptive to feedback, and consistently showed a strong interest in understanding both the technical and practical aspects of development.\n\nHe was a dependable team member and approached tasks with a positive attitude and willingness to take ownership. It was great working with him, and I wish him all the best in his higher studies and future career.",
  },
  {
    name: "Dr. Ritu Ahluwalia",
    role: "Professor & Head of Department (CSBS), GGITS",
    relationship: "Head of Department",
    group: "academic",
    linkedinUrl: "https://www.linkedin.com/in/dr-rituahluwalia/",
    quote: "Arvinder has the zeal to learn and take up challenging tasks to explore his full potential. His this quality of being a hard learner differentiates him from others. As a student he was very sincere and disciplined towards his studies and projects undertaken. He has always brought laurels to his alma mater and I am sure with all his hard work and confidence he will reach pinnacle of success and will be a valuable asset to the institution or organisation he associates with . Wishing him all the best in future endeavours. I proudly recommend him with full confidence and best wishes.",
  },
  {
    name: "Dr. Ruchi Patel",
    role: "Assistant Professor, GGITS",
    relationship: "Mentor and research collaborator",
    group: "academic",
    linkedinUrl: "https://www.linkedin.com/in/prof-dr-ruchi-patel-9a5b4553/",
    quote: "I had the pleasure of teaching and mentoring Arvinder Singh as a student of the 2022–2026 batch at Gyan Ganga Institute of Technology. Throughout his academic journey, he consistently demonstrated exceptional dedication, intellectual curiosity, and a genuine passion for Artificial Intelligence, Machine Learning, and Deep Learning.\n\nOne of Arvinder's greatest strengths is his research aptitude. We collaborated on several research papers, during which he demonstrated a strong ability to understand complex concepts, review literature critically, implement advanced methodologies, and contribute meaningful insights. His commitment to producing high-quality research and his eagerness to learn made him a valuable research collaborator.\n\nIn addition to his research contributions, Arvinder completed several impressive deep learning projects, successfully translating theoretical concepts into practical applications. He actively participated in various technical events, hackathons, and innovation challenges, consistently seeking opportunities to expand his knowledge and develop his problem-solving skills beyond the classroom.\n\nArvinder is a sincere, disciplined, and self-motivated individual who works well both independently and as part of a team. His analytical thinking, perseverance, and professional attitude distinguish him as a promising young researcher and engineer.\n\nAs Arvinder embarks on his journey to pursue a Master's degree, I am confident that he will thrive in a research-oriented environment and make significant contributions to the field of Artificial Intelligence. His strong technical foundation, research mindset, and enthusiasm for innovation make him exceptionally well-prepared for advanced studies.\n\nI wholeheartedly recommend Arvinder for his graduate studies and future professional endeavors. I am certain he will continue to excel academically and make meaningful contributions to the global research and technology community. I wish him every success in this exciting new chapter of his journey.",
  },
  {
    name: "Dr. Siddharth Bhalerao",
    role: "Professor, GGITS",
    relationship: "Taught Arvinder AI and IoT",
    group: "academic",
    linkedinUrl: "https://www.linkedin.com/in/siddharth-bhalerao-ph-d-94448314/",
    quote: "I taught Arvinder two subjects during his college, AI and IoT, and found him to be a sincere and hardworking student. He is intelligent, quick to learn, and has a good understanding of AI and related technologies. He showed genuine interest in learning and was always willing to explore new concepts and technologies. He has a good foundation in AI and NLP and a clear interest in understanding how these technologies can be applied to real-world problems. Beyond his technical skills, I have found him to be polite, humble, and easy to work with. He takes his work seriously, puts in consistent effort, and is always willing to learn and improve.\n\nI am confident that Arvinder will do well in his future career, especially in AI and other emerging technologies. I wish him all the best for his future endeavors.",
  },
  {
    name: "Dr. Sameer Yadav",
    role: "Associate Professor, GGITS",
    relationship: "Mentor",
    group: "academic",
    linkedinUrl: "https://www.linkedin.com/in/dr-sameer-yadav-76248562/",
    quote: "I had the opportunity to work with Arvinder and discuss several technical projects involving Computer Networks, security protocols, and smart home network architectures. Throughout our discussions, he consistently demonstrated a strong grasp of core networking concepts and their practical implementations, alongside an eagerness to tackle complex technical challenges and quickly master new technologies.\n\nArvinder is a curious, proactive, and motivated learner with a solid technical foundation. His analytical mindset and dedication make him a valuable asset to any technical team or academic endeavor. I wish him continued success in his higher studies and future professional career!",
  },
  {
    name: "Dr. Neelesh Kumar Sahu",
    role: "Professor, GGITS",
    relationship: "Mentor; book chapter collaborator",
    group: "academic",
    linkedinUrl: "https://www.linkedin.com/in/neelesh-kumar-sahu-ph-d-99a5bb1b/",
    quote: "I had the opportunity to work with Arvinder on a book chapter exploring the intersection of Robotics and Artificial Intelligence, particularly the role of collaborative robots (cobots) in modern industrial environments. Throughout the work, he demonstrated a genuine interest in emerging technologies, a willingness to explore technical concepts, and a responsible approach to research and collaboration.\n\nArvinder is a motivated and curious learner with a strong inclination towards AI and related technologies. I appreciate his enthusiasm for learning and his ability to contribute thoughtfully to technical discussions. I wish him all the best in his future academic and professional journey.",
  },
  {
    name: "Romit Bhalla",
    role: "Assistant Professor, GGITS",
    relationship: "Mentor",
    group: "academic",
    linkedinUrl: "https://www.linkedin.com/in/romit-bhalla9646/",
    quote: "It is rare for a professor to feel a sense of assurance and pride when watching a student grow technically—but some students genuinely earn that feeling.\n\nYour technical depth, curiosity, and ability to learn beyond the classroom are remarkable, especially at such a young age. As a professor, seeing a student become technically sound and confident is deeply rewarding. And sometimes, a student’s journey becomes an inspiration for the teacher too.\n\nKeep learning, keep building, and keep becoming better. Your journey has only just begun.",
  },
];
