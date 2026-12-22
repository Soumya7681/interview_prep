export type Chapter = {
  num: string;
  file: string;   // filename within the folder, e.g. "01-closures.md"
  title: string;
};

export type Section = {
  title: string;
  folder: string; // "" for root-level files
  chapters: Chapter[];
};

export const MANIFEST: Section[] = [
  {
    title: "Getting Started",
    folder: "",
    chapters: [
      { num: "•", file: "README.md", title: "Home / Index" },
    ],
  },
  // ── Part 1 · Core MERN stack, in the order it is usually learned ──
  {
    title: "JavaScript",
    folder: "01-javascript",
    chapters: [
      { num: "01", file: "01-closures.md",          title: "Closures" },
      { num: "02", file: "02-hoisting.md",          title: "Hoisting" },
      { num: "03", file: "03-scope.md",             title: "Scope" },
      { num: "04", file: "04-this-keyword.md",      title: "`this` Keyword" },
      { num: "05", file: "05-prototype.md",         title: "Prototype" },
      { num: "06", file: "06-equality.md",          title: "Equality" },
      { num: "07", file: "07-event-handling.md",    title: "Event Handling" },
      { num: "08", file: "08-array-methods.md",     title: "Array Methods" },
      { num: "09", file: "09-promises.md",          title: "Promises" },
      { num: "10", file: "11-event-loop.md",        title: "Event Loop & Task Queues" },
      { num: "11", file: "10-debounce-throttle.md", title: "Debounce / Throttle" },
    ],
  },
  {
    title: "React",
    folder: "02-react",
    chapters: [
      { num: "12", file: "01-functional-components.md",      title: "Functional Components" },
      { num: "13", file: "02-props-vs-state.md",             title: "Props vs State" },
      { num: "14", file: "03-useeffect.md",                  title: "useEffect" },
      { num: "15", file: "04-usememo-usecallback.md",        title: "useMemo / useCallback" },
      { num: "16", file: "05-useref.md",                     title: "useRef" },
      { num: "17", file: "06-controlled-uncontrolled.md",    title: "Controlled / Uncontrolled" },
      { num: "18", file: "07-context-api.md",                title: "Context API" },
      { num: "19", file: "08-custom-hooks.md",               title: "Custom Hooks" },
      { num: "20", file: "09-virtual-dom-reconciliation.md", title: "Virtual DOM & Reconciliation" },
      { num: "21", file: "10-performance-optimization.md",   title: "Performance Optimization" },
    ],
  },
  {
    title: "Redux",
    folder: "16-redux",
    chapters: [
      { num: "22", file: "01-redux-core-concepts.md",             title: "Redux Core Concepts" },
      { num: "23", file: "02-redux-toolkit-typescript.md",        title: "Redux Toolkit with TypeScript" },
      { num: "24", file: "03-async-thunks.md",                    title: "Async Logic with Thunks" },
      { num: "25", file: "04-rtk-query.md",                       title: "RTK Query" },
      { num: "26", file: "05-selectors-normalization.md",         title: "Selectors & Normalised State" },
      { num: "27", file: "06-middleware-testing-alternatives.md", title: "Middleware, Testing & Alternatives" },
    ],
  },
  {
    title: "Node.js",
    folder: "03-nodejs",
    chapters: [
      { num: "28", file: "01-event-loop.md",          title: "Event Loop" },
      { num: "29", file: "02-async-await.md",         title: "async/await" },
      { num: "30", file: "03-middleware.md",          title: "Middleware" },
      { num: "31", file: "04-jwt-auth.md",            title: "JWT Authentication" },
      { num: "32", file: "05-rest-best-practices.md", title: "REST Best Practices" },
      { num: "33", file: "06-mvc-architecture.md",    title: "MVC Architecture" },
      { num: "34", file: "07-error-handling.md",      title: "Error Handling" },
      { num: "35", file: "08-file-upload-s3.md",      title: "File Upload (S3)" },
      { num: "36", file: "09-pagination.md",          title: "Pagination" },
      { num: "37", file: "10-rate-limiting.md",       title: "Rate Limiting" },
    ],
  },
  {
    title: "Express / NestJS",
    folder: "04-express-nestjs",
    chapters: [
      { num: "38", file: "01-express-vs-nestjs.md",              title: "Express vs NestJS" },
      { num: "39", file: "02-dependency-injection.md",           title: "Dependency Injection" },
      { num: "40", file: "03-dtos-validation.md",                title: "DTOs & Validation" },
      { num: "41", file: "04-guards-middleware-interceptors.md", title: "Guards / Interceptors" },
      { num: "42", file: "05-swagger.md",                        title: "Swagger / OpenAPI" },
    ],
  },
  {
    title: "MongoDB",
    folder: "05-mongodb",
    chapters: [
      { num: "43", file: "05-sql-vs-nosql.md",                title: "SQL vs NoSQL" },
      { num: "44", file: "06-crud-query-operators.md",        title: "CRUD & Query Operators" },
      { num: "45", file: "07-data-modeling-patterns.md",      title: "Data Modelling & Schema Patterns" },
      { num: "46", file: "01-mongoose-schemas.md",            title: "Mongoose Schemas" },
      { num: "47", file: "02-indexing.md",                    title: "Indexing" },
      { num: "48", file: "03-aggregation.md",                 title: "Aggregation Pipeline" },
      { num: "49", file: "04-populate-vs-lookup.md",          title: "populate vs $lookup" },
      { num: "50", file: "08-transactions-consistency.md",    title: "Transactions & Consistency" },
      { num: "51", file: "10-performance-tuning.md",          title: "Performance Tuning" },
      { num: "52", file: "09-replication-sharding.md",        title: "Replication & Sharding" },
      { num: "53", file: "11-advanced-features.md",           title: "Advanced Features" },
      { num: "54", file: "12-query-practice.md",              title: "Query Practice Problems" },
      { num: "55", file: "13-mongodb-interview-questions.md", title: "MongoDB Rapid-Fire Q&A" },
    ],
  },
  // ── Part 2 · Putting the stack together with TypeScript ──
  {
    title: "MERN Stack + TypeScript",
    folder: "15-mern-typescript",
    chapters: [
      { num: "56", file: "01-typescript-essentials.md",         title: "TypeScript Essentials" },
      { num: "57", file: "02-project-setup-architecture.md",    title: "Project Setup & Architecture" },
      { num: "58", file: "03-typed-express-server.md",          title: "Typed Express Server" },
      { num: "59", file: "04-mongoose-typescript.md",           title: "Mongoose with TypeScript" },
      { num: "60", file: "05-authentication-end-to-end.md",     title: "Authentication End-to-End" },
      { num: "61", file: "06-react-with-typescript.md",         title: "React with TypeScript" },
      { num: "62", file: "07-fullstack-feature-walkthrough.md", title: "Full-Stack Feature Walkthrough" },
      { num: "63", file: "08-testing-mern-typescript.md",       title: "Testing MERN + TypeScript" },
      { num: "64", file: "09-production-deployment.md",         title: "Production & Deployment" },
      { num: "65", file: "10-mern-interview-questions.md",      title: "MERN + TS Rapid-Fire Q&A" },
    ],
  },
  {
    title: "MERN Interview",
    folder: "18-mern-interview",
    chapters: [
      { num: "66", file: "01-project-experience.md",              title: "MERN Self-Intro & Project Questions" },
      { num: "67", file: "02-javascript-typescript-questions.md", title: "JavaScript & TypeScript Questions" },
      { num: "68", file: "03-react-redux-questions.md",           title: "React & Redux Questions" },
      { num: "69", file: "04-node-express-questions.md",          title: "Node.js & Express Questions" },
      { num: "70", file: "05-mongodb-questions.md",               title: "MongoDB & Mongoose Questions" },
      { num: "71", file: "06-scenario-debugging-questions.md",    title: "Scenario & Debugging Questions" },
      { num: "72", file: "07-live-coding-tasks.md",               title: "Live Coding Tasks" },
      { num: "73", file: "08-git-agile-deployment-questions.md",  title: "Git, Agile, Testing & Deployment" },
    ],
  },
  // ── Part 3 · Interview rounds ──
  {
    title: "Machine Coding",
    folder: "06-machine-coding",
    chapters: [
      { num: "74", file: "01-frontend-tasks.md", title: "Frontend Tasks" },
      { num: "75", file: "02-backend-tasks.md",  title: "Backend Tasks" },
    ],
  },
  {
    title: "System Design",
    folder: "07-system-design",
    chapters: [
      { num: "76", file: "01-authentication.md",            title: "Authentication" },
      { num: "77", file: "02-scalable-apis.md",             title: "Scalable APIs" },
      { num: "78", file: "03-caching.md",                   title: "Caching" },
      { num: "79", file: "04-monolith-vs-microservices.md", title: "Monolith vs Microservices" },
      { num: "80", file: "05-api-security.md",              title: "API Security" },
    ],
  },
  {
    title: "AI / LLM Engineering",
    folder: "13-ai",
    chapters: [
      { num: "81", file: "01-llm-fundamentals.md",          title: "LLM Fundamentals" },
      { num: "82", file: "02-prompt-engineering.md",        title: "Prompt Engineering" },
      { num: "83", file: "03-embeddings-vector-search.md",  title: "Embeddings & Vector Search" },
      { num: "84", file: "04-rag.md",                       title: "RAG Pipeline" },
      { num: "85", file: "05-tool-calling.md",              title: "Tool / Function Calling" },
      { num: "86", file: "06-ai-agents.md",                 title: "AI Agents & MCP" },
      { num: "87", file: "07-streaming-responses.md",       title: "Streaming Responses" },
      { num: "88", file: "08-rag-vs-finetuning.md",         title: "RAG vs Fine-Tuning" },
      { num: "89", file: "09-evaluation-hallucination.md",  title: "Evaluation & Hallucination" },
      { num: "90", file: "10-ai-security.md",               title: "AI Security" },
      { num: "91", file: "11-cost-latency-optimization.md", title: "Cost & Latency Optimization" },
    ],
  },
  {
    title: "GenAI & ML (Senior)",
    folder: "17-genai-ml",
    chapters: [
      { num: "92", file: "01-ml-fundamentals.md",                  title: "ML Fundamentals" },
      { num: "93", file: "02-deep-learning-training.md",           title: "Deep Learning & Training" },
      { num: "94", file: "03-transformer-architecture.md",         title: "Transformer Architecture" },
      { num: "95", file: "04-llm-training-alignment.md",           title: "Pretraining & Alignment" },
      { num: "96", file: "05-fine-tuning-peft.md",                 title: "Fine-Tuning & LoRA" },
      { num: "97", file: "06-inference-optimization.md",           title: "Inference & Serving" },
      { num: "98", file: "07-multimodal-diffusion.md",             title: "Embeddings, Multimodal & Diffusion" },
      { num: "99", file: "08-advanced-rag-retrieval.md",           title: "Advanced RAG & Retrieval" },
      { num: "100", file: "09-evaluation-safety.md",                title: "Evaluation & Responsible AI" },
      { num: "101", file: "10-mlops-llmops.md",                     title: "MLOps & LLMOps" },
      { num: "102", file: "11-genai-system-design.md",              title: "GenAI System Design" },
      { num: "103", file: "12-ml-system-design.md",                 title: "Classic ML System Design" },
      { num: "104", file: "13-ml-coding-round.md",                  title: "ML & GenAI Coding Round" },
      { num: "105", file: "14-senior-genai-interview-questions.md", title: "Senior Rapid-Fire Q&A" },
    ],
  },
  {
    title: "GenAI Interview",
    folder: "19-genai-interview",
    chapters: [
      { num: "106", file: "01-project-experience.md",                 title: "GenAI Self-Intro & Project Questions" },
      { num: "107", file: "02-llm-prompt-questions.md",               title: "LLM & Prompt Engineering Questions" },
      { num: "108", file: "03-rag-vector-db-questions.md",            title: "RAG & Vector Database Questions" },
      { num: "109", file: "04-agents-tools-questions.md",             title: "Agents & Tool Calling Questions" },
      { num: "110", file: "05-production-eval-security-questions.md", title: "Evaluation, Security & Cost Questions" },
      { num: "111", file: "06-scenario-design-questions.md",          title: "Scenario & Design Questions" },
      { num: "112", file: "07-hands-on-coding-tasks.md",              title: "Hands-On Coding Tasks" },
    ],
  },
  {
    title: "DSA & Coding",
    folder: "",
    chapters: [
      { num: "113", file: "11-dsa-coding-questions.md", title: "Coding Question Tracker" },
    ],
  },
  {
    title: "HR & Behavioral",
    folder: "08-hr-behavioral",
    chapters: [
      { num: "114", file: "01-self-introduction.md", title: "Self-Introduction" },
      { num: "115", file: "02-common-questions.md",  title: "Common Questions" },
    ],
  },
  {
    title: "Company Specific Questions",
    folder: "12-company-questions",
    chapters: [
      { num: "116", file: "01-tcs.md",           title: "TCS" },
      { num: "117", file: "02-amazon.md",        title: "Amazon" },
      { num: "118", file: "03-infosys.md",       title: "Infosys" },
      { num: "119", file: "04-google.md",        title: "Google" },
      { num: "120", file: "05-microsoft.md",     title: "Microsoft" },
      { num: "121", file: "06-meta.md",          title: "Meta" },
      { num: "122", file: "07-wipro.md",         title: "Wipro" },
      { num: "123", file: "08-accenture.md",     title: "Accenture" },
      { num: "124", file: "09-cognizant.md",     title: "Cognizant" },
      { num: "125", file: "10-hcltech.md",       title: "HCLTech" },
      { num: "126", file: "11-tech-mahindra.md", title: "Tech Mahindra" },
      { num: "127", file: "12-capgemini.md",     title: "Capgemini" },
      { num: "128", file: "13-ibm.md",           title: "IBM" },
      { num: "129", file: "14-deloitte.md",      title: "Deloitte" },
      { num: "130", file: "15-oracle.md",        title: "Oracle" },
      { num: "131", file: "16-sap.md",           title: "SAP" },
      { num: "132", file: "17-adobe.md",         title: "Adobe" },
      { num: "133", file: "18-flipkart.md",      title: "Flipkart" },
      { num: "134", file: "19-paytm.md",         title: "Paytm" },
      { num: "135", file: "20-zoho.md",          title: "Zoho" },
      { num: "136", file: "21-swiggy.md",        title: "Swiggy" },
      { num: "137", file: "22-phonepe.md",       title: "PhonePe" },
      { num: "138", file: "23-other.md",         title: "Other Companies" },
    ],
  },
  // ── Part 4 · Revision & career ──
  {
    title: "Reference",
    folder: "",
    chapters: [
      { num: "139", file: "09-revision-sheet.md", title: "Night-Before Revision" },
      { num: "140", file: "10-appendix.md",       title: "Documents & Q&A" },
    ],
  },
  {
    title: "Career Roadmaps",
    folder: "14-roadmaps",
    chapters: [
      { num: "141", file: "01-how-to-use-these-roadmaps.md", title: "How to Use These Roadmaps" },
      { num: "142", file: "02-ai-engineer.md",               title: "AI Engineer" },
      { num: "143", file: "03-ml-engineer.md",               title: "ML Engineer" },
      { num: "144", file: "04-prompt-engineer.md",           title: "Prompt Engineer" },
      { num: "145", file: "05-forward-deployed-engineer.md", title: "Forward Deployed Engineer" },
      { num: "146", file: "06-data-engineer.md",             title: "Data Engineer" },
      { num: "147", file: "07-mlops-engineer.md",            title: "MLOps / AI Platform" },
      { num: "148", file: "08-devops-engineer.md",           title: "DevOps Engineer" },
    ],
  },
  // ── Part 5 · DevOps interview prep ──
  {
    title: "DevOps",
    folder: "20-devops",
    chapters: [
      { num: "149", file: "01-devops-fundamentals.md",      title: "DevOps Fundamentals" },
      { num: "150", file: "02-linux-networking.md",         title: "Linux & Networking" },
      { num: "151", file: "03-git-branching.md",            title: "Git & Branching" },
      { num: "152", file: "04-docker.md",                   title: "Docker & Containers" },
      { num: "153", file: "05-kubernetes.md",               title: "Kubernetes" },
      { num: "154", file: "06-cicd-pipelines.md",           title: "CI/CD Pipelines & GitOps" },
      { num: "155", file: "07-terraform-ansible.md",        title: "Terraform & Ansible (IaC)" },
      { num: "156", file: "08-aws-cloud.md",                title: "AWS & Cloud" },
      { num: "157", file: "09-monitoring-observability.md", title: "Monitoring & Observability" },
      { num: "158", file: "10-devsecops-secrets.md",        title: "DevSecOps & Secrets" },
      { num: "159", file: "11-sre-platform-aiops.md",       title: "SRE, Platform Engineering & AIOps" },
      { num: "160", file: "12-scenario-troubleshooting.md", title: "Scenario & Troubleshooting" },
      { num: "161", file: "13-devops-rapid-fire-qa.md",     title: "DevOps Rapid-Fire Q&A" },
      { num: "162", file: "14-practice-projects.md",        title: "5 Practice Projects" },
    ],
  },
  // ── Part 6 · SQL, beginner to expert ──
  {
    title: "SQL",
    folder: "21-sql",
    chapters: [
      { num: "163", file: "01-sql-fundamentals.md", title: "SQL Fundamentals & Sample Data" },
      { num: "164", file: "02-select-filtering-sorting.md", title: "SELECT, Filtering & Sorting" },
      { num: "165", file: "03-functions-case-dates.md", title: "Functions, CASE & Dates" },
      { num: "166", file: "04-aggregation-group-by.md", title: "Aggregation & GROUP BY" },
      { num: "167", file: "05-joins.md", title: "Joins" },
      { num: "168", file: "06-subqueries-ctes-set-operators.md", title: "Subqueries, CTEs & Set Operators" },
      { num: "169", file: "07-data-modification-constraints.md", title: "Data Changes & Constraints" },
      { num: "170", file: "08-schema-design-normalization.md", title: "Schema Design & Normalization" },
      { num: "171", file: "09-window-functions.md", title: "Window Functions" },
      { num: "172", file: "10-indexing-query-optimization.md", title: "Indexing & Query Optimization" },
      { num: "173", file: "11-transactions-concurrency.md", title: "Transactions & Concurrency" },
      { num: "174", file: "12-advanced-sql.md", title: "Expert SQL, Scaling & Security" },
      { num: "175", file: "13-practice-problems.md", title: "SQL Practice: Beginner to Expert" },
      { num: "176", file: "14-sql-interview-questions.md", title: "SQL Rapid-Fire Q&A" },
    ],
  },
  // ── Part 7 · Claude certification ──
  {
    title: "Claude Certification",
    folder: "22-claude-certification",
    chapters: [
      { num: "177", file: "00-all-certifications.md", title: "All Certifications & Exam Formats" },
      { num: "178", file: "01-exam-overview.md", title: "Architect Foundations: Overview & Plan" },
      { num: "179", file: "09-architect-foundations-blueprint.md", title: "Architect Foundations: All Exam Topics" },
      { num: "180", file: "02-agentic-architecture.md", title: "Agentic Architecture & Orchestration" },
      { num: "181", file: "03-tool-design-mcp.md", title: "Tool Design & MCP Integration" },
      { num: "182", file: "04-claude-code.md", title: "Claude Code Configuration & Workflows" },
      { num: "183", file: "05-prompt-structured-output.md", title: "Prompt Engineering & Structured Output" },
      { num: "184", file: "06-context-reliability.md", title: "Context Management & Reliability" },
      { num: "185", file: "07-practice-questions.md", title: "Architect Foundations: Practice Questions" },
      { num: "186", file: "08-cheat-sheet.md", title: "Architect Foundations: Cheat Sheet" },
      { num: "187", file: "10-associate-foundations.md", title: "Associate Foundations (CCAO-F)" },
      { num: "188", file: "11-developer-foundations.md", title: "Developer Foundations (CCDV-F)" },
      { num: "189", file: "12-developer-professional.md", title: "Developer Professional (CCDV-P)" },
      { num: "190", file: "13-architect-professional.md", title: "Architect Professional (CCAR-P)" },
    ],
  },
  // ── Part 8 · Databricks with Python ──
  {
    title: "Databricks",
    folder: "23-databricks",
    chapters: [
      { num: "191", file: "01-lakehouse-platform.md", title: "Platform & the Lakehouse" },
      { num: "192", file: "02-compute-notebooks.md", title: "Compute, Notebooks & Tools" },
      { num: "193", file: "03-pyspark-dataframes.md", title: "PySpark DataFrames" },
      { num: "194", file: "04-delta-lake.md", title: "Delta Lake" },
      { num: "195", file: "05-unity-catalog-security.md", title: "Unity Catalog & Security" },
      { num: "196", file: "06-ingestion.md", title: "Ingestion: Auto Loader & Lakeflow Connect" },
      { num: "197", file: "07-medallion-modeling.md", title: "Medallion, Modelling & Quality" },
      { num: "198", file: "08-lakeflow-pipelines.md", title: "Lakeflow Declarative Pipelines" },
      { num: "199", file: "09-structured-streaming.md", title: "Structured Streaming" },
      { num: "200", file: "10-jobs-cicd.md", title: "Lakeflow Jobs, Git & Bundles" },
      { num: "201", file: "11-performance-cost.md", title: "Performance, Spark UI & Cost" },
      { num: "202", file: "12-sql-bi.md", title: "Databricks SQL & AI/BI" },
      { num: "203", file: "13-mlflow-mlops.md", title: "MLflow & Model Serving" },
      { num: "204", file: "14-genai-databricks.md", title: "GenAI: LLMs, Vector Search, Agents" },
      { num: "205", file: "15-certification.md", title: "Data Engineer Associate Certification" },
      { num: "206", file: "16-hands-on-projects.md", title: "Hands-On Projects" },
      { num: "207", file: "17-interview-questions.md", title: "Databricks Rapid-Fire Q&A" },
    ],
  },
];

// The DSA chapter is rendered as an interactive checklist instead of static
// markdown, so a few modules need to recognise it by path.
export const DSA_PATH = "11-dsa-coding-questions.md";

export type FlatChapter = Chapter & {
  section: string;
  folder: string;
  path: string;     // "01-javascript/01-closures.md" or "README.md"
  slug: string[];   // ["01-javascript", "01-closures"] or ["readme"]
};

export const FLAT: FlatChapter[] = MANIFEST.flatMap((section) =>
  section.chapters.map((ch) => {
    const path = section.folder ? `${section.folder}/${ch.file}` : ch.file;
    const base = ch.file.replace(/\.md$/, "").toLowerCase();
    const slug = section.folder
      ? [section.folder, base]
      : [base];
    return { ...ch, section: section.title, folder: section.folder, path, slug };
  }),
);

export function findBySlug(slug: string[]): FlatChapter | undefined {
  const key = slug.join("/").toLowerCase();
  return FLAT.find((f) => f.slug.join("/") === key);
}
