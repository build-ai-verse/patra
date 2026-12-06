import type { ResumeData } from "./templates";

/**
 * Ready-made, fully prefilled resume profiles ("base templates") that users can start from.
 * Grouped by profession → specialisation → experience level. Every profile is written to score
 * well on our ATS checker: action-verb bullets with numbers, dates, 8+ skills, LinkedIn, etc.
 * All people, companies and links are fictional samples, so users simply replace them with their own.
 */

export type ResumeField = "software" | "ai" | "electrical" | "iti" | "commerce" | "accounting";
export type ResumeLevel = "entry" | "experienced";
export type ResumeTrack = "python" | "java" | "ui" | "genai" | "mlops" | "electrical" | "iti" | "bcom" | "accounting";

export interface ResumePreset {
  id: string;
  field: ResumeField;
  track: ResumeTrack;
  level: ResumeLevel;
  /** Short name shown on the picker, e.g. "Python + AI". */
  label: string;
  /** One line on who this profile is for. */
  blurb: string;
  data: ResumeData;
}

export const resumeFields: { id: ResumeField; label: string; icon: string; premium?: boolean }[] = [
  { id: "software", label: "Software Engineer", icon: "💻" },
  { id: "ai", label: "AI Engineer", icon: "🤖", premium: true },
  { id: "electrical", label: "Electrical Engineer", icon: "⚡" },
  { id: "iti", label: "ITI / Technician", icon: "🔧" },
  { id: "commerce", label: "B.Com", icon: "💼" },
  { id: "accounting", label: "Accounting & CA", icon: "📊" },
];

export const resumeLevels: { id: ResumeLevel; label: string; hint: string }[] = [
  { id: "entry", label: "Entry level", hint: "Student / fresher / 0-2 yrs" },
  { id: "experienced", label: "Experienced", hint: "3+ yrs" },
];

export const resumeTracks: { id: ResumeTrack; field: ResumeField; label: string; icon: string }[] = [
  { id: "python", field: "software", label: "Python + AI", icon: "🐍" },
  { id: "java", field: "software", label: "Java + AI", icon: "☕" },
  { id: "ui", field: "software", label: "UI / Frontend + AI", icon: "🎨" },
  { id: "genai", field: "ai", label: "GenAI / LLM Engineer", icon: "🧠" },
  { id: "mlops", field: "ai", label: "ML / MLOps Engineer", icon: "⚙️" },
  { id: "electrical", field: "electrical", label: "Electrical Engineer", icon: "⚡" },
  { id: "iti", field: "iti", label: "ITI Electrician", icon: "🔧" },
  { id: "bcom", field: "commerce", label: "B.Com", icon: "💼" },
  { id: "accounting", field: "accounting", label: "Accounting", icon: "📊" },
];

/** Premium categories (AI Engineer) open in the premium "AI Engineer Pro" template. */
export const isPremiumPreset = (p: ResumePreset) => resumeFields.some((f) => f.id === p.field && f.premium);
/** The template a profile opens in, for links like /create/<template>?preset=<id>. */
export const presetTemplate = (p: ResumePreset) => (isPremiumPreset(p) ? "resume-ai" : "resume-classic");

const base = { photo: null, website: "" } satisfies Partial<ResumeData>;

export const resumePresets: ResumePreset[] = [
  /* ---------------------------------------------------------------- */
  /* Software Engineer · Python + AI                                  */
  /* ---------------------------------------------------------------- */
  {
    id: "se-python-entry",
    field: "software",
    track: "python",
    level: "entry",
    label: "Python + AI",
    blurb: "Fresher Python developer with ML / GenAI projects",
    data: {
      ...base,
      name: "Aarav Mehta",
      title: "Python Developer (AI / ML)",
      email: "aarav.mehta@email.com",
      phone: "+91 98111 22334",
      location: "Pune, Maharashtra",
      linkedin: "linkedin.com/in/aaravmehta",
      website: "github.com/aaravmehta",
      summary:
        "Computer Science graduate and Python developer with hands-on experience in FastAPI, machine learning and LLM-powered apps. Built and deployed 3 AI projects used by 1,500+ students. Quick learner looking to build production-grade AI features as a Python / ML engineer.",
      experience: [
        {
          id: "e1",
          role: "Python Developer Intern",
          company: "Nimbus Analytics",
          location: "Pune",
          start: "Jan 2025",
          end: "Jun 2025",
          points:
            "Built a RAG chatbot with LangChain, OpenAI embeddings and FAISS that answered 85% of support queries without escalation\nDeveloped 12 FastAPI endpoints for the analytics dashboard with 92% unit-test coverage using pytest\nAutomated a daily Excel reporting job with Pandas, saving the ops team 10 hours per week\nContainerised 3 services with Docker and set up GitHub Actions CI, cutting build failures by 40%",
        },
        {
          id: "e2",
          role: "Machine Learning Intern",
          company: "Krishi Labs",
          location: "Remote",
          start: "May 2024",
          end: "Jul 2024",
          points:
            "Trained a crop-disease image classifier (TensorFlow, transfer learning) reaching 94% validation accuracy\nCleaned and labelled 8,000+ field images, improving dataset quality by 30%\nPresented model results to 20+ agronomists and shipped the model as a Streamlit demo",
        },
      ],
      education: [
        { id: "ed1", degree: "B.E., Computer Engineering", institute: "Pune Institute of Computer Technology", year: "2021 - 2025", score: "CGPA 8.9" },
        { id: "ed2", degree: "Class XII (PCM)", institute: "Delhi Public School, Pune", year: "2021", score: "93%" },
      ],
      projects: [
        { id: "pr1", name: "NotesGPT", link: "github.com/aaravmehta/notesgpt", description: "AI study assistant that turns PDFs into quizzes and summaries (LLM + RAG); 1,500+ student users." },
        { id: "pr2", name: "Resume Screener", link: "github.com/aaravmehta/screener", description: "NLP model ranking resumes against a job description with spaCy and scikit-learn, 0.87 F1 score." },
        { id: "pr3", name: "Hindi Voice Assistant", link: "github.com/aaravmehta/awaaz", description: "Speech-to-text and LLM assistant that answers farming questions in Hindi; won 1st prize at Smart India Hackathon 2024 among 300+ teams." },
      ],
      skills: "Python, FastAPI, Django, Pandas, NumPy, scikit-learn, TensorFlow, LangChain, LLMs / Prompt Engineering, RAG, SQL, PostgreSQL, Docker, Git",
      languages: "English, Hindi, Marathi",
      certifications: "Google Professional Machine Learning Engineer (2025)\nDeepLearning.AI: Generative AI with LLMs (2024)",
    },
  },
  {
    id: "se-python-experienced",
    field: "software",
    track: "python",
    level: "experienced",
    label: "Python + AI",
    blurb: "Senior Python / ML engineer shipping GenAI to production",
    data: {
      ...base,
      name: "Neha Iyer",
      title: "Senior Python Engineer, AI Platform",
      email: "neha.iyer@email.com",
      phone: "+91 98450 66778",
      location: "Bengaluru, Karnataka",
      linkedin: "linkedin.com/in/nehaiyer",
      website: "github.com/nehaiyer",
      summary:
        "Senior Python engineer with 6+ years building scalable backends and production AI systems. Led GenAI features (RAG, LLM agents, evaluation pipelines) serving 3M+ users, and cut ML infrastructure costs by 40%. Strong in system design, MLOps and mentoring teams.",
      experience: [
        {
          id: "e1",
          role: "Senior Software Engineer, AI Platform",
          company: "Finverse Technologies",
          location: "Bengaluru",
          start: "Apr 2022",
          end: "Present",
          points:
            "Architected an LLM-powered support assistant (RAG + tool calling) that resolves 62% of tickets and saves Rs. 3 Cr a year\nBuilt an LLM evaluation and guardrails pipeline that reduced hallucinated answers by 70%\nScaled Python microservices to 15K requests/sec with FastAPI, Redis and Kubernetes\nLed a team of 6 engineers and mentored 3 interns to full-time offers\nDesigned a prompt and model routing layer that lowered LLM API costs by 35% with no drop in quality",
        },
        {
          id: "e2",
          role: "Software Engineer, Machine Learning",
          company: "ShopKart",
          location: "Bengaluru",
          start: "Jul 2019",
          end: "Mar 2022",
          points:
            "Developed a product-recommendation model (PyTorch) that increased add-to-cart rate by 18%\nMigrated batch ML jobs to Airflow and Spark, cutting training time from 9 hours to 2 hours\nReduced cloud spend by 40% by right-sizing GPU inference with ONNX and autoscaling\nIntroduced feature-store and model-monitoring dashboards, catching 95% of data drift before it hit users",
        },
      ],
      education: [{ id: "ed1", degree: "B.Tech, Computer Science", institute: "NIT Trichy", year: "2015 - 2019", score: "CGPA 8.6" }],
      projects: [
        { id: "pr1", name: "Open-source: evalkit", link: "github.com/nehaiyer/evalkit", description: "Python library for testing LLM apps (accuracy, toxicity, latency); 1.2K GitHub stars." },
        { id: "pr2", name: "Agentic Report Writer", link: "github.com/nehaiyer/report-agent", description: "Multi-step LLM agent that pulls data from SQL, builds charts and drafts weekly business reports, reducing analyst effort by 80% across 4 teams." },
      ],
      skills: "Python, FastAPI, Django, PyTorch, LLMs, RAG, LangChain, Vector Databases, MLOps, Airflow, Spark, AWS, Kubernetes, Docker, PostgreSQL, Redis, System Design",
      languages: "English, Hindi, Tamil",
      certifications: "AWS Certified Machine Learning - Specialty (2024)\nCertified Kubernetes Application Developer (2023)",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Software Engineer · Java + AI                                    */
  /* ---------------------------------------------------------------- */
  {
    id: "se-java-entry",
    field: "software",
    track: "java",
    level: "entry",
    label: "Java + AI",
    blurb: "Fresher Java / Spring Boot developer with AI integrations",
    data: {
      ...base,
      name: "Rohan Kulkarni",
      title: "Java Developer (Spring Boot)",
      email: "rohan.kulkarni@email.com",
      phone: "+91 99230 44556",
      location: "Hyderabad, Telangana",
      linkedin: "linkedin.com/in/rohankulkarni",
      website: "github.com/rohankulkarni",
      summary:
        "Java developer and 2025 B.Tech graduate skilled in Spring Boot, REST APIs and microservices, with experience integrating AI services (Spring AI, OpenAI APIs) into backend apps. 400+ DSA problems solved on LeetCode and CodeChef. Comfortable with clean code, testing and cloud deployment. Looking to join a product team as a backend engineer.",
      experience: [
        {
          id: "e1",
          role: "Software Engineer Intern (Backend)",
          company: "PayNest Fintech",
          location: "Hyderabad",
          start: "Jan 2025",
          end: "Jun 2025",
          points:
            "Developed 15 REST APIs in Java 17 and Spring Boot for the merchant onboarding service\nIntegrated an AI document-check (Spring AI + OCR) that cut manual KYC review time by 45%\nWrote JUnit and Mockito tests that raised service coverage from 55% to 88%\nOptimised slow SQL queries with indexes and caching, reducing API response time by 50%",
        },
        {
          id: "e2",
          role: "Open Source Contributor",
          company: "Hacktoberfest / GitHub",
          location: "Remote",
          start: "Oct 2023",
          end: "Dec 2024",
          points: "Merged 9 pull requests into Java and Spring community projects\nFixed 4 performance bugs, improving one library's startup time by 20%\nWrote documentation and examples that were viewed 5,000+ times",
        },
      ],
      education: [
        { id: "ed1", degree: "B.Tech, Information Technology", institute: "JNTU Hyderabad", year: "2021 - 2025", score: "CGPA 8.5" },
        { id: "ed2", degree: "Class XII (MPC)", institute: "Narayana Junior College", year: "2021", score: "95%" },
      ],
      projects: [
        { id: "pr1", name: "SmartLibrary", link: "github.com/rohankulkarni/smartlibrary", description: "Spring Boot + MySQL library system with AI book recommendations and semantic search; 300 active users." },
        { id: "pr2", name: "RideShare Microservices", link: "github.com/rohankulkarni/rideshare", description: "4 microservices with Spring Cloud, Kafka and Docker; load-tested to 2,000 requests/sec." },
        { id: "pr3", name: "Code Review Bot", link: "github.com/rohankulkarni/reviewbot", description: "GitHub app in Java that uses an LLM to suggest fixes on pull requests; adopted by 25 student projects at college." },
      ],
      skills: "Java 17, Spring Boot, Spring AI, Hibernate / JPA, REST APIs, Microservices, Kafka, MySQL, JUnit, Mockito, Docker, Git, Data Structures & Algorithms",
      languages: "English, Hindi, Telugu",
      certifications: "Oracle Certified Professional: Java SE 17 Developer (2024)\nMicrosoft Azure AI Fundamentals AI-900 (2025)",
    },
  },
  {
    id: "se-java-experienced",
    field: "software",
    track: "java",
    level: "experienced",
    label: "Java + AI",
    blurb: "Senior Java / microservices engineer adding AI to enterprise systems",
    data: {
      ...base,
      name: "Vikram Singh",
      title: "Senior Java Engineer, Microservices & AI",
      email: "vikram.singh@email.com",
      phone: "+91 98100 77889",
      location: "Gurugram, Haryana",
      linkedin: "linkedin.com/in/vikramsingh",
      website: "github.com/vikramsingh",
      summary:
        "Senior Java engineer with 7+ years designing high-throughput microservices for banking and e-commerce. Led AI integrations (LLM-based fraud insights, intelligent search) on Spring Boot platforms handling 50M+ transactions a month. Known for system design, performance tuning and building strong teams.",
      experience: [
        {
          id: "e1",
          role: "Senior Software Engineer / Tech Lead",
          company: "Bharat Digital Bank",
          location: "Gurugram",
          start: "Jan 2021",
          end: "Present",
          points:
            "Led the re-architecture of a monolith into 22 Spring Boot microservices, improving release frequency from monthly to daily\nBuilt an AI fraud-insight service (Java + LLM + vector search) that flagged Rs. 18 Cr of suspicious transactions in year one\nReduced p99 API latency from 900 ms to 180 ms with caching, async processing and JVM tuning\nManaged a team of 8 engineers and drove hiring of 5\nIntroduced an AI code-review assistant into the pipeline, reducing review turnaround by 40%",
        },
        {
          id: "e2",
          role: "Software Engineer",
          company: "CartWorld India",
          location: "Bengaluru",
          start: "Jul 2017",
          end: "Dec 2020",
          points:
            "Developed an Elasticsearch-based product search with ML ranking, increasing search conversions by 22%\nDesigned Kafka event pipelines processing 5M+ orders a day with zero data loss\nAutomated CI/CD with Jenkins and Kubernetes, cutting deployment time by 70%\nMentored 6 junior developers and ran weekly design-review sessions",
        },
      ],
      education: [{ id: "ed1", degree: "B.Tech, Computer Science", institute: "Delhi Technological University", year: "2013 - 2017", score: "CGPA 8.4" }],
      projects: [
        { id: "pr1", name: "Spring AI Starter Kit", link: "github.com/vikramsingh/spring-ai-kit", description: "Production template for adding RAG, chat and embeddings to Spring Boot services; used by 40+ teams." },
        { id: "pr2", name: "High-Volume Payments Gateway", link: "github.com/vikramsingh/payflow", description: "Reference architecture for UPI-scale payment processing with idempotency, retries and observability, benchmarked at 10K transactions/sec." },
      ],
      skills: "Java 21, Spring Boot, Spring Cloud, Spring AI, Microservices, System Design, Kafka, Elasticsearch, LLM Integration, Vector Search, PostgreSQL, Redis, AWS, Kubernetes, Docker, CI/CD",
      languages: "English, Hindi, Punjabi",
      certifications: "AWS Certified Solutions Architect - Professional (2023)\nOracle Certified Professional: Java SE 17 Developer (2022)",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Software Engineer · UI / Frontend + AI                           */
  /* ---------------------------------------------------------------- */
  {
    id: "se-ui-entry",
    field: "software",
    track: "ui",
    level: "entry",
    label: "UI / Frontend + AI",
    blurb: "Fresher React / UI developer building AI-powered interfaces",
    data: {
      ...base,
      name: "Ananya Reddy",
      title: "Frontend Developer (React)",
      email: "ananya.reddy@email.com",
      phone: "+91 90000 11223",
      location: "Chennai, Tamil Nadu",
      linkedin: "linkedin.com/in/ananyareddy",
      website: "ananyareddy.dev",
      summary:
        "Frontend developer and 2025 graduate who builds fast, accessible, pixel-perfect interfaces with React, Next.js and TypeScript. Created AI-powered UI features like chat assistants and smart forms. Strong eye for design with a Figma-to-code workflow and a 95+ Lighthouse score habit.",
      experience: [
        {
          id: "e1",
          role: "Frontend Developer Intern",
          company: "Pixel & Pine Studio",
          location: "Chennai",
          start: "Jan 2025",
          end: "Jun 2025",
          points:
            "Built 20+ reusable React and Tailwind components for a client design system\nDeveloped an AI chat assistant UI with streaming responses that increased user engagement by 35%\nImproved Lighthouse performance from 62 to 96 by code-splitting and image optimisation\nWrote Jest and React Testing Library tests for 30+ components, reaching 85% coverage",
        },
        {
          id: "e2",
          role: "UI Design Intern",
          company: "Startup India Hub",
          location: "Remote",
          start: "Jun 2024",
          end: "Aug 2024",
          points: "Designed 30 Figma screens for a mobile app, tested with 15 users\nCreated a WCAG 2.1 AA colour and typography system adopted across 3 products\nPrototyped an AI image-captioning feature for alt text, making 1,000+ images accessible",
        },
      ],
      education: [
        { id: "ed1", degree: "B.Tech, Computer Science", institute: "SRM Institute of Science and Technology", year: "2021 - 2025", score: "CGPA 9.1" },
        { id: "ed2", degree: "Class XII (CBSE)", institute: "Kendriya Vidyalaya, Chennai", year: "2021", score: "94%" },
      ],
      projects: [
        { id: "pr1", name: "FormGenie", link: "github.com/ananyareddy/formgenie", description: "Next.js app that turns a plain-English prompt into a working, validated form using an LLM; 800+ forms created." },
        { id: "pr2", name: "Portfolio", link: "ananyareddy.dev", description: "Animated personal site (Framer Motion) with a 100/100 accessibility score." },
        { id: "pr3", name: "AI Recipe Studio", link: "github.com/ananyareddy/recipe-studio", description: "React app that generates recipes from a photo of your fridge using a vision model, with smooth animations and dark mode; featured on Product Hunt." },
      ],
      skills: "JavaScript, TypeScript, React, Next.js, HTML5, CSS3, Tailwind CSS, Redux, Framer Motion, Figma, Accessibility (WCAG), REST APIs, AI SDKs / LLM APIs, Jest, Git",
      languages: "English, Hindi, Telugu, Tamil",
      certifications: "Meta Front-End Developer Professional Certificate (2024)\nGoogle UX Design Certificate (2024)",
    },
  },
  {
    id: "se-ui-experienced",
    field: "software",
    track: "ui",
    level: "experienced",
    label: "UI / Frontend + AI",
    blurb: "Senior frontend engineer leading AI-first product UX",
    data: {
      ...base,
      name: "Kabir Malhotra",
      title: "Senior Frontend Engineer, AI Products",
      email: "kabir.malhotra@email.com",
      phone: "+91 98200 33445",
      location: "Mumbai, Maharashtra",
      linkedin: "linkedin.com/in/kabirmalhotra",
      website: "kabir.design",
      summary:
        "Senior frontend engineer with 6+ years crafting high-performance web apps used by 10M+ users. Led the UI for AI copilots and generative features, owned a design system used by 15 teams, and is passionate about performance, accessibility and delightful micro-interactions. Bridges design, product and engineering to turn ideas into polished releases.",
      experience: [
        {
          id: "e1",
          role: "Senior Frontend Engineer",
          company: "StreamBox Media",
          location: "Mumbai",
          start: "Mar 2022",
          end: "Present",
          points:
            "Led the frontend for an AI content copilot (streaming LLM UI, prompt suggestions) adopted by 70% of creators in 3 months\nBuilt a React and TypeScript design system with 120+ components used by 15 product teams\nCut page load time by 45% with Next.js server components, edge caching and bundle splitting\nMentored 5 developers and introduced visual-regression testing that reduced UI bugs by 60%\nPartnered with design and ML teams to ship 12 AI features with A/B tests and clear success metrics",
        },
        {
          id: "e2",
          role: "Frontend Developer",
          company: "TravelTrail",
          location: "Pune",
          start: "Jun 2019",
          end: "Feb 2022",
          points:
            "Redesigned the booking flow in React, increasing mobile conversion by 28%\nDeveloped an AI-powered trip planner chat that generated 1M+ itineraries\nImplemented WCAG 2.1 AA accessibility fixes across 40 screens\nBuilt an offline-first PWA that grew repeat visits by 25%",
        },
      ],
      education: [{ id: "ed1", degree: "B.E., Information Technology", institute: "University of Mumbai (VJTI)", year: "2015 - 2019", score: "CGPA 8.3" }],
      projects: [
        { id: "pr1", name: "Open-source: ai-chat-ui", link: "github.com/kabirmalhotra/ai-chat-ui", description: "Accessible React components for streaming AI chat interfaces; 2K+ GitHub stars." },
        { id: "pr2", name: "Generative Thumbnail Editor", link: "github.com/kabirmalhotra/thumbgen", description: "Canvas-based editor where creators describe a thumbnail and refine AI-generated layouts with drag-and-drop; 50K monthly users." },
      ],
      skills: "TypeScript, React, Next.js, Design Systems, Tailwind CSS, Storybook, Web Performance, Accessibility (WCAG), GraphQL, AI / LLM UX, Vercel AI SDK, Playwright, Jest, Figma, Node.js",
      languages: "English, Hindi, Marathi",
      certifications: "Google Mobile Web Specialist (2021)\nIAAP Web Accessibility Specialist (2023)",
    },
  },

  /* ---------------------------------------------------------------- */
  /* Accounting & Finance                                             */
  /* ---------------------------------------------------------------- */
  {
    id: "acc-entry",
    field: "accounting",
    track: "accounting",
    level: "entry",
    label: "Accountant",
    blurb: "B.Com / CA Inter fresher with Tally, GST and articleship",
    data: {
      ...base,
      name: "Pooja Agarwal",
      title: "Junior Accountant",
      email: "pooja.agarwal@email.com",
      phone: "+91 98300 55667",
      location: "Kolkata, West Bengal",
      linkedin: "linkedin.com/in/poojaagarwal",
      summary:
        "Detail-oriented B.Com (Hons) graduate and CA Intermediate (both groups cleared) with 2 years of articleship in audit, GST and income tax. Skilled in Tally Prime, Zoho Books, advanced Excel and bank reconciliations, with a sharp eye for detail and deadlines. Comfortable using AI tools to speed up reconciliations and reporting. Looking for a junior accountant role to grow in financial reporting, taxation and compliance.",
      experience: [
        {
          id: "e1",
          role: "Article Assistant",
          company: "Gupta & Associates, Chartered Accountants",
          location: "Kolkata",
          start: "Jul 2023",
          end: "Jun 2025",
          points:
            "Performed statutory and internal audits for 15+ clients across manufacturing and retail\nPrepared and filed 120+ GST returns (GSTR-1, GSTR-3B) with zero late-filing penalties\nCompleted bank reconciliations for 8 clients, resolving discrepancies worth Rs. 12 Lakh\nAssisted in filing 200+ income tax returns and TDS returns\nPrepared working papers and audit reports reviewed by 3 partners with minimal corrections",
        },
        {
          id: "e2",
          role: "Accounts Intern",
          company: "Shree Textiles Pvt. Ltd.",
          location: "Kolkata",
          start: "May 2022",
          end: "Jul 2022",
          points: "Recorded 1,500+ vouchers in Tally and maintained the sales and purchase ledgers\nBuilt an Excel tracker for receivables that reduced overdue payments by 15%\nReconciled vendor statements for 40+ suppliers every month",
        },
      ],
      education: [
        { id: "ed1", degree: "CA Intermediate (both groups)", institute: "ICAI", year: "2024", score: "Cleared" },
        { id: "ed2", degree: "B.Com (Hons), Accounting & Finance", institute: "St. Xavier's College, Kolkata", year: "2020 - 2023", score: "78%" },
      ],
      projects: [
        { id: "pr1", name: "GST Reconciliation Tracker", link: "", description: "Excel and Power Query tool matching GSTR-2B with purchase registers for 8 clients, catching Rs. 5 Lakh of unclaimed input tax credit." },
        { id: "pr2", name: "Articleship Audit Checklist", link: "", description: "Standardised audit checklist adopted by the firm for 30+ engagements, reducing documentation errors by 25%." },
      ],
      skills: "Tally Prime, GST Filing, TDS, Income Tax, Bank Reconciliation, Accounts Payable / Receivable, Statutory Audit, Advanced Excel (VLOOKUP, Pivot Tables), Zoho Books, MIS Reporting, Financial Statements",
      languages: "English, Hindi, Bengali",
      certifications: "NISM / ICAI IT Training & Orientation (2023)\nTally Prime Certified Professional (2022)",
    },
  },
  {
    id: "acc-experienced",
    field: "accounting",
    track: "accounting",
    level: "experienced",
    label: "Chartered Accountant",
    blurb: "CA / Finance Manager with 8+ yrs in reporting, audit and SAP",
    data: {
      ...base,
      name: "Siddharth Jain",
      title: "Finance Manager, Chartered Accountant",
      email: "siddharth.jain@email.com",
      phone: "+91 98290 88990",
      location: "Mumbai, Maharashtra",
      linkedin: "linkedin.com/in/siddharthjainca",
      summary:
        "Chartered Accountant with 8+ years in financial reporting, audit, taxation and FP&A. Led month-end close for a Rs. 900 Cr business, cut closing time from 10 to 4 days and implemented SAP S/4HANA finance. Expert in Ind AS, GST and automating finance with Power BI and AI tools.",
      experience: [
        {
          id: "e1",
          role: "Finance Manager",
          company: "Orbit Consumer Products Ltd.",
          location: "Mumbai",
          start: "Apr 2021",
          end: "Present",
          points:
            "Led monthly close and Ind AS financial statements for a Rs. 900 Cr company, cutting the close from 10 to 4 days\nImplemented SAP S/4HANA FICO across 3 plants, improving reporting accuracy by 30%\nAutomated MIS and variance reports with Power BI and AI-assisted reconciliation, saving 60 hours a month\nManaged a team of 7 and coordinated statutory audits with Big 4 auditors with zero qualifications\nBuilt annual budgets and rolling forecasts, improving forecast accuracy to within 3%",
        },
        {
          id: "e2",
          role: "Senior Associate, Audit & Assurance",
          company: "Kapoor Mehta & Co. LLP",
          location: "Mumbai",
          start: "Aug 2017",
          end: "Mar 2021",
          points:
            "Audited 25+ listed and private clients with revenues up to Rs. 2,000 Cr\nIdentified internal-control gaps that saved one client Rs. 4 Cr in leakages\nReviewed GST and transfer-pricing compliance for 10 group companies\nTrained 12 article assistants on audit procedures and documentation",
        },
      ],
      education: [
        { id: "ed1", degree: "Chartered Accountant (CA)", institute: "ICAI", year: "2017", score: "All India Rank 38" },
        { id: "ed2", degree: "B.Com, Accounting", institute: "Narsee Monjee College, Mumbai", year: "2011 - 2014", score: "82%" },
      ],
      projects: [
        { id: "pr1", name: "AI-assisted Close Automation", link: "", description: "Introduced AI tools for invoice matching and anomaly detection in journal entries, cutting manual review effort by 50%." },
      ],
      skills: "Financial Reporting, Ind AS / IFRS, Statutory Audit, Internal Controls, GST, Direct Tax, FP&A, Budgeting & Forecasting, SAP S/4HANA FICO, Power BI, Advanced Excel, Team Leadership",
      languages: "English, Hindi, Marathi, Gujarati",
      certifications: "Chartered Accountant, ICAI (2017)\nDiploma in IFRS, ACCA (2020)\nSAP Certified Application Associate: S/4HANA Finance (2022)",
    },
  },
  /* ---------------------------------------------------------------- */
  /* Electrical Engineer                                              */
  /* ---------------------------------------------------------------- */
  {
    id: "ee-entry",
    field: "electrical",
    track: "electrical",
    level: "entry",
    label: "Electrical Engineer",
    blurb: "B.Tech EEE fresher with PLC, AutoCAD and solar project",
    data: {
      ...base,
      name: "Rohit Yadav",
      title: "Graduate Electrical Engineer",
      email: "rohit.yadav@email.com",
      phone: "+91 98390 11223",
      location: "Lucknow, Uttar Pradesh",
      linkedin: "linkedin.com/in/rohityadavee",
      summary:
        "B.Tech Electrical & Electronics graduate with hands-on training in power distribution, PLC programming and electrical design. Completed a 6-month internship at a 220 kV substation and designed a 10 kW rooftop solar system for the college. Safety-first, comfortable with AutoCAD Electrical and MATLAB, and eager to grow as a site / maintenance engineer.",
      experience: [
        {
          id: "e1",
          role: "Graduate Engineer Trainee (Intern)",
          company: "Purvanchal Power Transmission Ltd.",
          location: "Lucknow",
          start: "Jan 2025",
          end: "Jun 2025",
          points:
            "Assisted in preventive maintenance of 2 x 100 MVA transformers and 132 kV breakers at a 220 kV substation\nRecorded and analysed 6 months of load data in Excel, flagging 3 feeders running above 85% capacity\nPrepared single-line diagrams for 4 bays in AutoCAD Electrical, cutting drafting rework by 30%\nFollowed LOTO and permit-to-work procedures with zero safety incidents across 120+ shutdown jobs\nTested earthing pits and relay settings on 12 feeders with senior engineers",
        },
        {
          id: "e2",
          role: "Industrial Trainee, Automation",
          company: "Shakti Motors & Drives",
          location: "Kanpur",
          start: "Jun 2024",
          end: "Jul 2024",
          points: "Programmed a Siemens S7-1200 PLC for a conveyor sorting line with 3 sensors and 2 VFD-driven motors\nTested 18 motor-control panels and documented 25+ wiring faults for the QA team",
        },
      ],
      education: [
        { id: "ed1", degree: "B.Tech, Electrical & Electronics Engineering", institute: "Institute of Engineering & Technology, Lucknow", year: "2021 - 2025", score: "CGPA 8.2" },
        { id: "ed2", degree: "Class XII (PCM)", institute: "Kendriya Vidyalaya, Lucknow", year: "2021", score: "88%" },
      ],
      projects: [
        { id: "pr1", name: "10 kW Rooftop Solar for College Library", link: "", description: "Designed the PV array, inverter sizing and earthing using PVsyst; estimated savings of Rs. 1.4 Lakh a year." },
        { id: "pr2", name: "IoT Energy Meter", link: "", description: "Arduino + ESP32 smart meter that logs voltage, current and power factor to a mobile dashboard, accurate within 2%." },
      ],
      skills: "Power Distribution, Substation Maintenance, PLC Programming (Siemens, Allen-Bradley), SCADA, AutoCAD Electrical, MATLAB / Simulink, Electrical Safety (LOTO), Motor Control & VFD, Solar PV Design, MS Excel",
      languages: "English, Hindi",
      certifications: "NPTEL: Power System Engineering (Elite, 2024)\nSiemens PLC S7-1200 Basic Training (2024)",
    },
  },
  {
    id: "ee-experienced",
    field: "electrical",
    track: "electrical",
    level: "experienced",
    label: "Electrical Engineer",
    blurb: "Maintenance / projects engineer with 7+ yrs in plants and solar",
    data: {
      ...base,
      name: "Kavita Deshmukh",
      title: "Senior Electrical Engineer, Plant Maintenance",
      email: "kavita.deshmukh@email.com",
      phone: "+91 98220 44556",
      location: "Nashik, Maharashtra",
      linkedin: "linkedin.com/in/kavitadeshmukh",
      summary:
        "Electrical engineer with 7+ years in plant maintenance, HT/LT installations and energy management for automotive manufacturing. Raised equipment uptime to 98.5%, cut power costs by Rs. 85 Lakh a year and led the electrical side of a 2 MW solar plant. Strong in PLC / SCADA, predictive maintenance, energy audits and leading technician teams safely.",
      experience: [
        {
          id: "e1",
          role: "Senior Electrical Engineer",
          company: "Sahyadri Auto Components Ltd.",
          location: "Nashik",
          start: "May 2021",
          end: "Present",
          points:
            "Led a team of 14 technicians maintaining 11 kV / 433 V systems, 40+ CNC lines and 6 DG sets\nIncreased equipment uptime from 94% to 98.5% with condition monitoring (thermography, vibration, IR testing)\nCut the electricity bill by Rs. 85 Lakh a year through APFC panels, VFD retrofits and LED conversion\nCommissioned a 2 MW rooftop solar plant on time and Rs. 20 Lakh under budget\nAchieved zero lost-time electrical incidents for 3 straight years under ISO 45001",
        },
        {
          id: "e2",
          role: "Electrical Engineer, Projects",
          company: "Voltaire Electricals Pvt. Ltd.",
          location: "Pune",
          start: "Jul 2017",
          end: "Apr 2021",
          points:
            "Executed HT/LT electrical installations for 12 industrial projects worth Rs. 45 Cr\nPrepared cable schedules, load calculations and SLDs, and cleared CEIG inspections first time on 10 of 12 projects\nIntegrated PLC and SCADA for 3 water-treatment plants, cutting manual monitoring by 60%",
        },
      ],
      education: [{ id: "ed1", degree: "B.E., Electrical Engineering", institute: "College of Engineering, Pune", year: "2013 - 2017", score: "First Class with Distinction" }],
      projects: [
        { id: "pr1", name: "Predictive Maintenance Rollout", link: "", description: "Added IoT current sensors to 60 critical motors with alerts in SCADA; prevented 9 breakdowns in the first year." },
      ],
      skills: "HT / LT Systems, Preventive & Predictive Maintenance, PLC (Siemens, Mitsubishi), SCADA, Energy Audit, Solar PV, Transformers & Switchgear, AutoCAD Electrical, ETAP, Electrical Safety (ISO 45001), Team Leadership, SAP PM",
      languages: "English, Hindi, Marathi",
      certifications: "Certified Energy Auditor, BEE (2022)\nLicensed Electrical Supervisor, Maharashtra (2019)",
    },
  },

  /* ---------------------------------------------------------------- */
  /* ITI Electrician                                                  */
  /* ---------------------------------------------------------------- */
  {
    id: "iti-entry",
    field: "iti",
    track: "iti",
    level: "entry",
    label: "ITI Electrician",
    blurb: "ITI fresher with apprenticeship, wiring and panel skills",
    data: {
      ...base,
      name: "Sandeep Kumar",
      title: "ITI Electrician (NCVT)",
      email: "sandeep.kumar@email.com",
      phone: "+91 98720 33445",
      location: "Ludhiana, Punjab",
      linkedin: "linkedin.com/in/sandeepkumariti",
      summary:
        "NCVT-certified ITI Electrician with a 1-year apprenticeship in industrial wiring, motor maintenance and control panels, plus on-the-job training in home wiring and appliance repair. Skilled in reading wiring diagrams, fault finding with a multimeter and megger, and following safety rules on the shop floor. Hard-working, punctual and ready for a technician or maintenance electrician job.",
      experience: [
        {
          id: "e1",
          role: "Apprentice Electrician",
          company: "Pragati Cycles Ltd.",
          location: "Ludhiana",
          start: "Aug 2024",
          end: "Jul 2025",
          points:
            "Completed house and industrial wiring for 3 new shop-floor sections with 120+ points\nHelped rewind and service 30+ induction motors and starters (DOL, star-delta)\nResolved 50+ faults in control panels using multimeter, clamp meter and megger\nFollowed PPE and lock-out rules with zero safety incidents in 12 months\nInstalled 40+ MCB / RCCB distribution boards and tested earthing for each",
        },
        {
          id: "e2",
          role: "Electrician Trainee (OJT)",
          company: "Gill Electricals & Repairs",
          location: "Ludhiana",
          start: "May 2023",
          end: "Jul 2023",
          points: "Repaired 60+ fans, coolers and mixer motors with the shop owner\nInstalled wiring and inverter connections in 8 homes with zero rework\nMaintained the stock register for 150+ spare parts",
        },
      ],
      education: [
        { id: "ed1", degree: "ITI, Electrician Trade (NCVT)", institute: "Govt. ITI, Ludhiana", year: "2022 - 2024", score: "84%" },
        { id: "ed2", degree: "Class X", institute: "Govt. Senior Secondary School, Ludhiana", year: "2022", score: "76%" },
      ],
      projects: [
        { id: "pr1", name: "Automatic Water-Level Controller", link: "", description: "Built a float-sensor and relay based pump controller for the ITI hostel, cutting tank overflow by about 30%." },
        { id: "pr2", name: "Star-Delta Starter Panel", link: "", description: "Wired and tested a star-delta starter with overload relay and timer for a 7.5 HP motor as the final trade project; scored 48/50 in the practical exam." },
      ],
      skills: "House & Industrial Wiring, Motor Winding, Starters (DOL, Star-Delta), Control Panel Wiring, Fault Finding, Multimeter & Megger, Earthing, MCB / RCCB Installation, Reading Wiring Diagrams, Electrical Safety & PPE",
      languages: "Hindi, Punjabi, English (basic)",
      certifications: "National Apprenticeship Certificate, Electrician (2025)\nNCVT National Trade Certificate, Electrician (2024)",
    },
  },
  {
    id: "iti-experienced",
    field: "iti",
    track: "iti",
    level: "experienced",
    label: "ITI Electrician",
    blurb: "Maintenance electrician with 6+ yrs and a wireman licence",
    data: {
      ...base,
      name: "Mohammed Irfan",
      title: "Maintenance Electrician, Wireman Licence Holder",
      email: "mohammed.irfan@email.com",
      phone: "+91 98400 77889",
      location: "Chennai, Tamil Nadu",
      linkedin: "linkedin.com/in/mohammedirfanelec",
      summary:
        "ITI Electrician with 6+ years of maintenance experience in manufacturing plants and commercial buildings. Holds a Wireman licence (Tamil Nadu) and handles LT panels, DG sets, motors and PLC-controlled machines. Known for fast breakdown repair, cutting machine downtime by 35%, saving power with VFD retrofits and training junior electricians. Comfortable reading single-line diagrams, keeping maintenance logs and working safely on live panels with proper permits.",
      experience: [
        {
          id: "e1",
          role: "Senior Maintenance Electrician",
          company: "Coromandel Plastics Pvt. Ltd.",
          location: "Chennai",
          start: "Mar 2022",
          end: "Present",
          points:
            "Maintained 25 injection-moulding machines, LT panels, 2 DG sets (500 kVA) and the plant's lighting\nReduced machine breakdown time by 35% with a daily checklist and spare-parts tracking\nReplaced old starters with VFDs on 8 motors, saving about 12% power on those lines\nTrained and supervised 4 junior electricians and helpers on safe working",
        },
        {
          id: "e2",
          role: "Electrician",
          company: "Skyline Facility Services",
          location: "Chennai",
          start: "Jun 2019",
          end: "Feb 2022",
          points: "Handled electrical maintenance for 3 commercial towers with 200+ offices\nAttended 600+ complaint tickets a year with 95% closed the same day\nPerformed monthly earthing tests and UPS / inverter checks for 12 floors\nReduced repeat complaints by 30% by replacing 400+ old switches and sockets",
        },
      ],
      education: [{ id: "ed1", degree: "ITI, Electrician Trade (NCVT)", institute: "Govt. ITI, Guindy, Chennai", year: "2016 - 2018", score: "81%" }],
      projects: [
        { id: "pr1", name: "Plant Energy Saving Drive", link: "", description: "Surveyed 25 machines, fixed air and power leaks and moved 8 motors to VFDs with the maintenance engineer; the monthly power bill dropped by Rs. 1.1 Lakh." },
      ],
      skills: "Industrial Maintenance, LT Panels, DG Set Maintenance, Motor Rewinding, VFD & Soft Starters, Basic PLC Troubleshooting, Earthing & Lightning Protection, Preventive Maintenance, Breakdown Repair, Electrical Safety, Team Supervision",
      languages: "Tamil, Hindi, English, Urdu",
      certifications: "Wireman Licence, Tamil Nadu Electrical Licensing Board (2020)\nNCVT National Trade Certificate, Electrician (2018)\nFirst Aid & Fire Safety Training (2023)",
    },
  },

  /* ---------------------------------------------------------------- */
  /* B.Com                                                            */
  /* ---------------------------------------------------------------- */
  {
    id: "bcom-entry",
    field: "commerce",
    track: "bcom",
    level: "entry",
    label: "B.Com Graduate",
    blurb: "B.Com fresher for accounts, banking or back-office roles",
    data: {
      ...base,
      name: "Anjali Sharma",
      title: "B.Com Graduate, Accounts & Finance",
      email: "anjali.sharma@email.com",
      phone: "+91 98100 22446",
      location: "Jaipur, Rajasthan",
      linkedin: "linkedin.com/in/anjalisharmabcom",
      summary:
        "Commerce graduate with strong basics in accounting, GST and Excel, plus a 3-month internship in a CA firm. Comfortable with Tally Prime, data entry and customer communication in English and Hindi. Organised, punctual and good with numbers. Looking for an entry-level role in accounts, banking or finance operations where accuracy and speed matter.",
      experience: [
        {
          id: "e1",
          role: "Accounts Intern",
          company: "Agarwal & Co., Chartered Accountants",
          location: "Jaipur",
          start: "Dec 2024",
          end: "Feb 2025",
          points:
            "Recorded 800+ sales and purchase vouchers in Tally Prime with 99% accuracy\nHelped prepare GSTR-1 and GSTR-3B for 6 small-business clients\nReconciled 3 months of bank statements and flagged 12 mismatched entries\nPrepared a TDS summary for 25 vendors, which the senior used for quarterly filing",
        },
        {
          id: "e2",
          role: "Treasurer, Commerce Society",
          company: "University of Rajasthan",
          location: "Jaipur",
          start: "Jul 2023",
          end: "Jun 2024",
          points: "Managed a Rs. 2 Lakh event budget for 4 college fests with full expense records\nRaised Rs. 60,000 in sponsorship from 9 local businesses\nCoordinated 30 volunteers for the annual commerce fest attended by 1,200+ students",
        },
      ],
      education: [
        { id: "ed1", degree: "B.Com, Accounting & Business Statistics", institute: "University of Rajasthan, Jaipur", year: "2022 - 2025", score: "74%" },
        { id: "ed2", degree: "Class XII (Commerce)", institute: "Maharaja Sawai Man Singh Vidyalaya, Jaipur", year: "2022", score: "86%" },
      ],
      projects: [
        { id: "pr1", name: "Small-Business GST Study", link: "", description: "Surveyed 40 Jaipur retailers on GST filing problems and presented a simple monthly checklist; rated best project in class." },
        { id: "pr2", name: "Personal Budget Tracker", link: "", description: "Excel tracker with pivot tables and charts that 50+ classmates used to plan monthly spending and savings during college; it now tracks GST-style categories, monthly averages and a simple savings goal with alerts." },
      ],
      skills: "Tally Prime, GST Basics, Bookkeeping, Bank Reconciliation, MS Excel (VLOOKUP, Pivot Tables), Data Entry, Accounts Payable / Receivable, Financial Statements, MS Word & PowerPoint, Communication",
      languages: "English, Hindi, Rajasthani",
      certifications: "Tally Prime with GST, Tally Education (2024)\nNISM Series V-A: Mutual Fund Distributors (2025)",
    },
  },
  {
    id: "bcom-experienced",
    field: "commerce",
    track: "bcom",
    level: "experienced",
    label: "Accounts Executive",
    blurb: "B.Com professional with 5+ yrs in accounts and finance ops",
    data: {
      ...base,
      name: "Vikram Malhotra",
      title: "Senior Accounts Executive",
      email: "vikram.malhotra@email.com",
      phone: "+91 98110 55443",
      location: "Gurugram, Haryana",
      linkedin: "linkedin.com/in/vikrammalhotra",
      summary:
        "B.Com professional with 5+ years in accounts payable, receivables, GST compliance and month-end closing for a Rs. 150 Cr distribution company. Cut overdue receivables by 40%, automated reports in Excel and Zoho Books, and handled audits smoothly. Comfortable working with sales, warehouse and audit teams, and using AI tools in Excel to speed up reconciliations. Ready to step up as an accounts lead or finance-operations specialist.",
      experience: [
        {
          id: "e1",
          role: "Senior Accounts Executive",
          company: "NorthStar Distributors Pvt. Ltd.",
          location: "Gurugram",
          start: "Apr 2022",
          end: "Present",
          points:
            "Managed accounts receivable for 350+ dealers and cut overdue amounts by 40% in 18 months\nFiled monthly GST returns and TDS for 3 GSTINs with zero notices or penalties\nClosed the books by the 5th working day every month and prepared MIS for management\nAutomated 6 weekly reports with Excel Power Query, saving 8 hours a week\nCoordinated the statutory audit with no major observations for 2 years",
        },
        {
          id: "e2",
          role: "Accounts Executive",
          company: "Greenleaf Foods",
          location: "New Delhi",
          start: "Jun 2020",
          end: "Mar 2022",
          points: "Processed 1,200+ vendor invoices a month in Tally ERP 9 and Zoho Books\nReconciled 5 bank accounts and vendor ledgers every month\nHandled petty cash and employee reimbursements for 80 staff",
        },
      ],
      education: [
        { id: "ed1", degree: "B.Com (Hons)", institute: "Shri Ram College of Commerce, Delhi University", year: "2017 - 2020", score: "71%" },
        { id: "ed2", degree: "Class XII (Commerce)", institute: "DAV Public School, New Delhi", year: "2017", score: "89%" },
      ],
      projects: [
        { id: "pr1", name: "Receivables Follow-up System", link: "", description: "Built an Excel and WhatsApp reminder routine with ageing buckets for 350+ dealers, which brought average collection time down from 62 to 41 days." },
      ],
      skills: "Accounts Payable / Receivable, GST & TDS Compliance, Month-End Closing, Bank Reconciliation, Tally Prime, Zoho Books, MIS Reporting, Advanced Excel (Power Query, Pivot Tables), Audit Support, Vendor Management, Cash Flow Tracking",
      languages: "English, Hindi, Punjabi",
      certifications: "GST Practitioner Certification, NACIN (2021)\nMicrosoft Excel Expert (MO-201) (2023)",
    },
  },

  /* ---------------------------------------------------------------- */
  /* AI Engineer (Premium: opens in the AI Engineer Pro template)      */
  /* ---------------------------------------------------------------- */
  {
    id: "ai-genai-entry",
    field: "ai",
    track: "genai",
    level: "entry",
    label: "GenAI / LLM Engineer",
    blurb: "Fresher building LLM apps, RAG and AI agents",
    data: {
      ...base,
      name: "Ishita Rao",
      title: "AI Engineer (GenAI / LLM)",
      email: "ishita.rao@email.com",
      phone: "+91 98860 12121",
      location: "Hyderabad, Telangana",
      linkedin: "linkedin.com/in/ishitarao",
      website: "github.com/ishitarao",
      summary:
        "AI engineer and CSE graduate who builds LLM-powered products end to end: RAG pipelines, tool-using agents, evaluations and deployment. Shipped 4 GenAI projects with 3,000+ users and an open-source eval library with 600+ GitHub stars. Comfortable with Python, cloud deployment and writing clear docs. Looking to build reliable, measurable AI features as a GenAI / LLM engineer.",
      experience: [
        {
          id: "e1",
          role: "AI Engineer Intern",
          company: "Vaani AI Labs",
          location: "Hyderabad",
          start: "Jan 2025",
          end: "Jun 2025",
          points:
            "Built a multilingual RAG assistant (LlamaIndex, pgvector, reranking) answering policy questions in 5 Indian languages with 89% accuracy\nCreated an LLM evaluation suite (100+ golden questions, LLM-as-judge) that caught 3 regressions before release\nAdded tool calling and structured outputs to a booking agent, reducing failed actions by 45%\nCut inference cost by 38% with prompt caching and routing simple queries to a smaller model",
        },
        {
          id: "e2",
          role: "Research Intern, NLP",
          company: "Deccan Language Research Lab",
          location: "Hyderabad",
          start: "May 2024",
          end: "Jul 2024",
          points: "Fine-tuned a 7B open model with LoRA on 20K Telugu Q&A pairs, improving exact match by 14 points\nPresented results at a student workshop and released the 20K-pair dataset on Hugging Face (1,000+ downloads)",
        },
      ],
      education: [{ id: "ed1", degree: "B.Tech, Computer Science (AI & ML)", institute: "Jawaharlal Nehru Technological University, Hyderabad", year: "2021 - 2025", score: "CGPA 9.1" }],
      projects: [
        { id: "pr1", name: "evalkit", link: "github.com/ishitarao/evalkit", description: "Open-source Python library for testing LLM apps (faithfulness, toxicity, regression diffs); 600+ GitHub stars, used in 3 college hackathons." },
        { id: "pr2", name: "KrishiGPT Agent", link: "github.com/ishitarao/krishigpt", description: "Voice-first agent that checks mandi prices and weather for farmers; 3,000+ users on WhatsApp." },
      ],
      skills: "Python, LLMs, Prompt Engineering, RAG, AI Agents & Tool Calling, LangChain, LlamaIndex, Vector Databases (pgvector, Pinecone), LLM Evaluation, Fine-tuning (LoRA), PyTorch, Hugging Face, FastAPI, Docker, AWS",
      languages: "English, Hindi, Telugu",
      certifications: "DeepLearning.AI: Building Agentic RAG (2025)\nAWS Certified AI Practitioner (2025)",
    },
  },
  {
    id: "ai-genai-experienced",
    field: "ai",
    track: "genai",
    level: "experienced",
    label: "GenAI / LLM Engineer",
    blurb: "Senior AI engineer leading LLM products and agents at scale",
    data: {
      ...base,
      name: "Arjun Nair",
      title: "Senior AI Engineer, Generative AI",
      email: "arjun.nair@email.com",
      phone: "+91 98450 31313",
      location: "Bengaluru, Karnataka",
      linkedin: "linkedin.com/in/arjunnairai",
      website: "github.com/arjunnair",
      summary:
        "Senior AI engineer with 7+ years in ML and 3 years shipping generative AI to production. Led LLM agents and RAG systems used by 5M+ customers, built the company's evaluation and guardrails platform, and cut model spend by 45%. Hands-on in Python, PyTorch, LLM orchestration and MLOps; mentor to a team of 8.",
      experience: [
        {
          id: "e1",
          role: "Senior AI Engineer, GenAI Platform",
          company: "PaySetu Technologies",
          location: "Bengaluru",
          start: "Mar 2023",
          end: "Present",
          points:
            "Led a customer-support AI agent (RAG + tool calling) that resolves 68% of chats for 5M+ users and saves Rs. 6 Cr a year\nBuilt the company-wide LLM evaluation and guardrails platform, used by 9 teams, cutting harmful or wrong answers by 72%\nDesigned model routing, caching and batching that lowered LLM costs by 45% at 2M requests a day\nFine-tuned and served open models with vLLM on Kubernetes for data that must stay in India\nHired and mentored a team of 8 AI engineers",
        },
        {
          id: "e2",
          role: "Machine Learning Engineer",
          company: "CartNest",
          location: "Bengaluru",
          start: "Jul 2018",
          end: "Feb 2023",
          points:
            "Built semantic search with sentence embeddings that raised search conversion by 21%\nShipped a fraud-detection model (XGBoost, real-time features) that blocked Rs. 14 Cr of fraud a year\nEstablished MLflow, a feature store and model monitoring for 25+ production models",
        },
      ],
      education: [{ id: "ed1", degree: "M.Tech, Computer Science", institute: "National Institute of Technology, Calicut", year: "2016 - 2018", score: "CGPA 8.7" }],
      projects: [
        { id: "pr1", name: "Agent Reliability Playbook", link: "github.com/arjunnair/agent-playbook", description: "Open-source patterns for testing and monitoring tool-using agents; 2,000+ stars and talks at 3 Indian AI meetups." },
      ],
      skills: "Generative AI, LLMs, AI Agents, RAG, LLM Evaluation & Guardrails, Fine-tuning (LoRA, DPO), vLLM, PyTorch, Python, LangGraph, Vector Search, MLOps, Kubernetes, AWS / GCP, System Design, Team Leadership",
      languages: "English, Hindi, Malayalam",
      certifications: "Google Cloud Professional Machine Learning Engineer (2024)\nNVIDIA: Building RAG Agents with LLMs (2024)",
    },
  },
  {
    id: "ai-ml-entry",
    field: "ai",
    track: "mlops",
    level: "entry",
    label: "ML / MLOps Engineer",
    blurb: "Fresher who trains, deploys and monitors ML models",
    data: {
      ...base,
      name: "Harsh Patel",
      title: "Machine Learning Engineer",
      email: "harsh.patel@email.com",
      phone: "+91 98250 45454",
      location: "Ahmedabad, Gujarat",
      linkedin: "linkedin.com/in/harshpatelml",
      website: "github.com/harshpatelml",
      summary:
        "Machine learning engineer and IT graduate who takes models from notebook to production: training, CI/CD, serving and monitoring. Deployed 3 models behind APIs with 99.9% uptime and ranked in the top 3% of a Kaggle competition. Strong in Python, SQL and cloud basics, and comfortable explaining results to non-technical teams. Looking for an ML / MLOps engineer role.",
      experience: [
        {
          id: "e1",
          role: "ML Engineer Intern",
          company: "Sabarmati Analytics",
          location: "Ahmedabad",
          start: "Jan 2025",
          end: "Jun 2025",
          points:
            "Trained a demand-forecasting model (LightGBM) that cut stock-outs by 18% across 120 stores\nPackaged models with Docker and served them on FastAPI with 99.9% uptime\nAutomated weekly retraining with MLflow tracking and a GitHub Actions pipeline\nAdded data-drift alerts with Evidently, catching 2 bad data loads before they reached users",
        },
        {
          id: "e2",
          role: "Data Science Intern",
          company: "Navrang Textiles",
          location: "Surat",
          start: "May 2024",
          end: "Jul 2024",
          points: "Built a dashboard tracking defects across 6 looms, cutting rework by 12%\nCleaned and labelled 5,000+ fabric images for the defect-detection model\nPresented weekly findings to the plant head and 3 shift supervisors",
        },
      ],
      education: [{ id: "ed1", degree: "B.E., Information Technology", institute: "L.D. College of Engineering, Ahmedabad", year: "2021 - 2025", score: "CGPA 8.6" }],
      projects: [
        { id: "pr1", name: "Kaggle: Retail Sales Forecasting", link: "kaggle.com/harshpatelml", description: "Top 3% of 2,400 teams with a gradient-boosting ensemble and time-series features." },
        { id: "pr2", name: "Defect Detector", link: "github.com/harshpatelml/defects", description: "YOLO model spotting textile defects on a Raspberry Pi at 20 FPS with 92% mAP, tested on 3,000 real fabric images from a Surat mill." },
        { id: "pr3", name: "Churn Predictor API", link: "github.com/harshpatelml/churn", description: "End-to-end project with feature pipeline, XGBoost model, FastAPI service and a Grafana dashboard for drift." },
      ],
      skills: "Python, Machine Learning, scikit-learn, PyTorch, LightGBM / XGBoost, Computer Vision, MLOps, MLflow, Docker, FastAPI, CI/CD (GitHub Actions), SQL, Model Monitoring, AWS SageMaker",
      languages: "English, Hindi, Gujarati",
      certifications: "AWS Certified Machine Learning Engineer - Associate (2025)\nKaggle Competitions Expert (2024)",
    },
  },
  {
    id: "ai-ml-experienced",
    field: "ai",
    track: "mlops",
    level: "experienced",
    label: "ML / MLOps Engineer",
    blurb: "Lead ML engineer running the model platform in production",
    data: {
      ...base,
      name: "Priyanka Sen",
      title: "Lead Machine Learning Engineer, MLOps",
      email: "priyanka.sen@email.com",
      phone: "+91 98310 67676",
      location: "Pune, Maharashtra",
      linkedin: "linkedin.com/in/priyankasenml",
      website: "github.com/priyankasen",
      summary:
        "Lead ML engineer with 8+ years building ML platforms and models that run the business. Owns training, serving and monitoring for 60+ production models, cut model release time from 3 weeks to 2 days, and reduced GPU spend by Rs. 2.5 Cr a year. Expert in MLOps, distributed training and model reliability, and in helping data scientists ship models safely with good tests, monitoring and documentation.",
      experience: [
        {
          id: "e1",
          role: "Lead ML Engineer, ML Platform",
          company: "InsureMitra",
          location: "Pune",
          start: "Jan 2022",
          end: "Present",
          points:
            "Built the internal ML platform (Kubeflow, MLflow, feature store) used by 40 data scientists for 60+ models\nCut model release time from 3 weeks to 2 days with automated tests, canary deploys and rollback\nReduced GPU spend by Rs. 2.5 Cr a year with spot training, quantisation and autoscaled inference\nLed a claims-fraud model that saves Rs. 18 Cr a year at 0.93 AUC\nManaged a team of 6 ML engineers through 2 platform migrations",
        },
        {
          id: "e2",
          role: "Data Scientist",
          company: "TeleNova",
          location: "Pune",
          start: "Jun 2017",
          end: "Dec 2021",
          points: "Built a churn-prediction model that lowered monthly churn by 1.4 points for 20M subscribers\nScaled feature pipelines on Spark to 2 TB a day\nIntroduced A/B testing standards adopted by 5 product teams and 40+ experiments",
        },
      ],
      education: [{ id: "ed1", degree: "M.Sc., Statistics", institute: "University of Pune", year: "2015 - 2017", score: "First Class" }],
      projects: [
        { id: "pr1", name: "Open Model Serving Benchmark", link: "github.com/priyankasen/serve-bench", description: "Public benchmark comparing Triton and vLLM latency and cost on 4 GPU types; cited in 2 Indian MLOps meetups and used by 300+ engineers." },
      ],
      skills: "MLOps, ML Platform Engineering, Kubeflow, MLflow, Feature Stores, Model Serving (Triton, vLLM), Distributed Training, PyTorch, Python, Spark, Kubernetes, Terraform, Model Monitoring, GCP / AWS, Team Leadership",
      languages: "English, Hindi, Bengali",
      certifications: "Certified Kubernetes Application Developer (CKAD) (2023)\nGoogle Cloud Professional ML Engineer (2022)",
    },
  },
];

export const getResumePreset = (id: string | null | undefined) => resumePresets.find((p) => p.id === id);
