import type { ResumeData } from "./templates";

/**
 * Ready-made, fully prefilled resume profiles ("base templates") that users can start from.
 * Grouped by profession → specialisation → experience level. Every profile is written to score
 * well on our ATS checker: action-verb bullets with numbers, dates, 8+ skills, LinkedIn, etc.
 * All people, companies and links are fictional samples, so users simply replace them with their own.
 */

export type ResumeField = "software" | "accounting";
export type ResumeLevel = "entry" | "experienced";
export type ResumeTrack = "python" | "java" | "ui" | "accounting";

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

export const resumeFields: { id: ResumeField; label: string; icon: string }[] = [
  { id: "software", label: "Software Engineer", icon: "💻" },
  { id: "accounting", label: "Accounting & Finance", icon: "📊" },
];

export const resumeLevels: { id: ResumeLevel; label: string; hint: string }[] = [
  { id: "entry", label: "Entry level", hint: "Fresher / 0-2 yrs" },
  { id: "experienced", label: "Experienced", hint: "3+ yrs" },
];

export const resumeTracks: { id: ResumeTrack; field: ResumeField; label: string; icon: string }[] = [
  { id: "python", field: "software", label: "Python + AI", icon: "🐍" },
  { id: "java", field: "software", label: "Java + AI", icon: "☕" },
  { id: "ui", field: "software", label: "UI / Frontend + AI", icon: "🎨" },
  { id: "accounting", field: "accounting", label: "Accounting", icon: "📊" },
];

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
];

export const getResumePreset = (id: string | null | undefined) => resumePresets.find((p) => p.id === id);
