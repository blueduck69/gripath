// Build-time data for the Role & Skill Comparison tool.
// Reads the same roadmap, salary and hiring tables that public/gripath.js uses,
// so the comparison pages always match the main app.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

function stub() {
  const f = function () { return p; };
  const p = new Proxy(f, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return () => "";
      if (k === "length") return 0;
      if (k === "forEach") return () => {};
      if (k === "map") return () => [];
      if (k === "filter") return () => [];
      if (k === "closest") return null;
      if (k === "classList") return { add() {}, remove() {}, toggle() {} };
      return p;
    },
    set() { return true; },
    apply() { return p; },
  });
  return p;
}

export function loadSource() {
  const code = fs.readFileSync(path.resolve(process.cwd(), "public/gripath.js"), "utf8");
  const icons = fs.readFileSync(path.resolve(process.cwd(), "public/icons.js"), "utf8");
  const doc = {
    getElementById() { return stub(); },
    querySelectorAll() { return []; },
    querySelector() { return stub(); },
    addEventListener() {},
    documentElement: { getAttribute() { return null; }, setAttribute() {}, removeAttribute() {} },
    createElement() { return stub(); },
    fonts: { load: () => Promise.resolve(), ready: Promise.resolve() },
  };
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: () => 0,
    navigator: { language: "en-US" },
    location: { hash: "" },
    localStorage: { getItem() { return null; }, setItem() {} },
    document: doc,
    window: { addEventListener() {}, scrollTo() {}, scrollY: 0, document: doc },
    Image: function () { return stub(); },
    Intl, Date, Math, JSON, Object, Array, String, Number, RegExp, Promise, parseFloat,
    encodeURIComponent,
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(icons + "\n" + code + "\n;__out={R:R,HD:HD,SAL:SAL,X:X,LV:LEVEL,NEXT:NEXT};", sandbox, { timeout: 5000 });
  return sandbox.__out;
}

// Extra posting counts that live in the hiring notes (HD) and have no SAL row.
const JOBS = { "data-analyst": 2585, "ux-design": 3675, "ai-and-data-scientist": 101 };

const FIT = {
  "ai-engineer": ["You enjoy building with LLMs and APIs", "You like shipping products fast", "You want a high-pay, high-demand AI role"],
  "machine-learning": ["You like maths, statistics and models", "You want to train and deploy ML systems", "You enjoy working with data at depth"],
  "data-analyst": ["You enjoy finding stories in data", "You like clear charts and dashboards", "You want a fast entry into data work"],
  "data-engineer": ["You like building reliable systems", "You enjoy SQL, pipelines and data flow", "You want strong pay in the data field"],
  "frontend": ["You like turning designs into real pages", "You enjoy visual, user-facing work", "You want one of the easiest tech roles to enter"],
  "backend": ["You like logic, data and APIs", "You enjoy solving server-side problems", "You prefer deep systems over visual design"],
  "full-stack": ["You want to build complete products", "You like working across UI and server", "You enjoy startups and freelance work"],
  "devops": ["You like automating manual work", "You enjoy servers, cloud and reliability", "You stay calm when systems break"],
  "cybersecurity": ["You like thinking like an attacker", "You enjoy protecting systems and data", "You want a growing, in-demand role"],
  "mobile": ["You want to build phone apps", "You enjoy touch screens and device features", "You like seeing your work in app stores"],
  "ux-design": ["You like understanding how people think", "You enjoy testing and improving flows", "You want design work with real impact"],
  "prompt-engineering": ["You like writing clear instructions", "You want quick wins with AI models", "You enjoy testing and refining output"],
  "python": ["You want a friendly first language", "You like data, AI and automation", "You want one skill with many uses"],
  "sql": ["You want to query and understand data", "You like clear, logical questions", "You want a fast skill for data roles"],
  "javascript": ["You want to make web pages come alive", "You like learning by building and seeing", "You want the language behind most web apps"],
  "typescript": ["You know some JavaScript already", "You want fewer bugs in bigger projects", "You like structure and clear types"],
  "react": ["You know basic JavaScript", "You want to build modern web apps", "You enjoy reusable components and state"],
  "system-design": ["You have coding experience already", "You want to design large systems", "You like trade-offs and architecture"],
  "aws": ["You want to work with real cloud servers", "You like practical, hands-on operations", "You want a role-ready cloud skill"],
  "docker-kubernetes": ["You have basic developer or ops skills", "You want to run apps at scale", "You like packaging and deploying software"],
  "ui-design": ["You care about how products look", "You enjoy layout, type and colour", "You want a practical design skill"],
  "graphic-design": ["You enjoy visual creativity", "You want freelance or brand work", "You like posters, logos and social visuals"],
  "motion-design": ["You like animation and movement", "You enjoy video and interface motion", "You want a creative niche skill"],
  "product-design": ["You like solving user problems end to end", "You enjoy research, design and launch", "You want to work closely with engineers"],
  "python-for-ai": ["You want Python aimed at AI work", "You are new to coding or AI", "You want to build a small AI app fast"],
  "ai-agents": ["You know basic Python and LLM prompts", "You want agents that take real actions", "You enjoy building and testing AI tools"],
  "claude-code": ["You write code and use a terminal", "You want faster coding with AI help", "You like planning and reviewing changes"],
  "cursor": ["You write code on a computer", "You want AI help inside your editor", "You like trying new developer tools"],
  "codex": ["You want an AI agent to do coding tasks", "You work with git and code review", "You like guiding and checking AI output"],
  "vibe-coding": ["You are a beginner or non-coder", "You want to build an idea with AI", "You want to learn by shipping small apps"],
  "postgresql": ["You know basic SQL", "You want a strong database skill", "You like designing reliable tables"],
  "mongodb": ["You like flexible document data", "You build apps with changing schemas", "You want a practical NoSQL skill"],
  "java": ["You want enterprise or Android backends", "You like strongly typed languages", "You want a widely used language"],
  "data-structures-and-algorithms": ["You are preparing for interviews", "You want stronger problem solving", "You know the basics of one language"],
  "go": ["You want simple, fast server code", "You like building services and APIs", "You want a modern cloud language"],
  "rust": ["You want fast, safe systems code", "You like strict rules that catch bugs", "You have programming experience already"],
  "c": ["You want speed and low-level control", "You are interested in games or systems", "You accept a steep learning curve"],
  "kotlin": ["You want to build Android apps", "You like modern, safe code", "You know some Java or OOP already"],
  "php": ["You want to build web backends fast", "You may work with WordPress or Laravel", "You want a beginner-friendly web language"],
  "html": ["You are starting from zero", "You want to build web pages", "You need the base of every site"],
  "css": ["You want pages to look good", "You like layout, colour and motion", "You know basic HTML already"],
  "git-and-github": ["You write code and want a history", "You want to work in a team", "You want habits every developer uses"],
  "node-js": ["You know JavaScript already", "You want to build APIs and servers", "You like using one language everywhere"],
  "next-js": ["You know React basics", "You want full websites with routing", "You want server rendering and SEO"],
  "angular": ["You know TypeScript", "You want a full framework for big apps", "You like opinionated structure"],
  "vue": ["You know basic JavaScript", "You want a friendly web framework", "You like simple templates and reactivity"],
  "flutter": ["You want one codebase for both stores", "You are new to mobile development", "You like design-heavy mobile apps"],
  "react-native": ["You know React already", "You want mobile apps in JavaScript", "You want to reuse web skills on phones"],
  "django": ["You know Python", "You want to build a web backend fast", "You like batteries-included tools"],
  "spring-boot": ["You know Java", "You want to build backend services", "You aim at enterprise roles"],
  "graphql": ["You build apps that fetch data", "You want flexible APIs", "You know REST basics already"],
  "api-design": ["You build or consume APIs", "You want clear, safe endpoints", "You like designing for other developers"],
  "linux": ["You want to understand servers", "You like working in a terminal", "You need a core skill for DevOps"],
  "redis": ["You know basic backend work", "You want faster apps with caching", "You like practical data stores"],
  "terraform": ["You know cloud basics", "You want infrastructure as code", "You like repeatable, safe deployments"],
  "ai-and-data-scientist": ["You like statistics and data", "You want to predict and explain outcomes", "You enjoy testing ideas with models"],
  "mlops": ["You know Python and Docker", "You want to deploy ML models", "You like automation and monitoring"],
  "bi-analyst": ["You enjoy business questions", "You like dashboards and clear reports", "You know some Excel or SQL"],
  "forward-deployed-engineer": ["You like talking to customers", "You can code with Python", "You enjoy solving messy real problems"],
  "inference-engineering": ["You know Python and ML basics", "You want fast, cheap model serving", "You like performance tuning"],
  "android": ["You know Kotlin or Java", "You want to build Android apps", "You like working with device features"],
  "ios": ["You want to build for iPhone", "You are willing to learn Swift", "You like polished mobile design"],
  "game-developer": ["You love games and playtesting", "You like code, maths and animation", "You want a creative technical role"],
  "qa": ["You notice what breaks", "You like careful, structured testing", "You want a good entry into tech"],
  "devsecops": ["You know DevOps basics", "You want to build security into pipelines", "You like finding risks early"],
  "software-architect": ["You have several years of coding", "You like designing large systems", "You enjoy guiding other developers"],
  "network-engineer": ["You like how networks connect", "You want hands-on infrastructure work", "You enjoy troubleshooting outages"],
  "blockchain": ["You are curious about smart contracts", "You like security and testing", "You want to build Web3 apps"],
  "product-manager": ["You like deciding what to build", "You enjoy talking to users", "You are organised and clear"],
  "engineering-manager": ["You have developer experience", "You enjoy coaching people", "You want to lead delivery and teams"],
  "technical-writer": ["You write clearly", "You like explaining technical things", "You want remote or freelance work"],
  "seo": ["You like content and search", "You enjoy analysing traffic", "You want practical marketing skills"],
  "developer-relations": ["You like teaching and public speaking", "You enjoy making demos and content", "You want to work with developer communities"],
  "python-for-data-analysis": ["You want to analyse data with Python", "You are new to data work", "You like cleaning and charting data"],
};

// Popular pairs that get their own static, indexable page.
export const POPULAR = [
  ["frontend", "backend"],
  ["data-analyst", "data-engineer"],
  ["react", "vue"],
  ["ai-engineer", "machine-learning"],
  ["frontend", "full-stack"],
  ["backend", "full-stack"],
  ["frontend", "react"],
  ["javascript", "typescript"],
  ["python", "javascript"],
  ["ai-engineer", "ai-and-data-scientist"],
  ["data-analyst", "ai-and-data-scientist"],
  ["devops", "devsecops"],
  ["ux-design", "ui-design"],
  ["ux-design", "product-design"],
  ["cybersecurity", "devops"],
  ["sql", "python"],
  ["aws", "docker-kubernetes"],
  ["react", "next-js"],
  ["react", "angular"],
  ["mobile", "flutter"],
  ["mobile", "react-native"],
  ["product-manager", "product-design"],
  ["mlops", "ai-engineer"],
  ["data-engineer", "mlops"],
  ["frontend", "ux-design"],
  ["python-for-ai", "python"],
  ["ai-agents", "ai-engineer"],
  ["system-design", "software-architect"],
  ["java", "python"],
  ["devops", "docker-kubernetes"],
];

function norm(s) {
  return String(s).toLowerCase().replace(/\s+/g, " ").trim();
}

function coreKeys(rm) {
  const out = [];
  const seen = {};
  rm[5].forEach((phase) => {
    if (phase[0] === "Interview practice" || phase[0] === "What hiring teams add") return;
    phase[1].forEach((t) => {
      const k = norm(t);
      if (!seen[k]) { seen[k] = 1; out.push(k); }
    });
  });
  return out;
}

const NAME_STOP = new Set(["developer", "development", "engineer", "engineering", "design", "designer", "analyst", "manager", "product", "technical", "software", "system", "cloud", "mobile", "learning", "data", "science", "scientist"]);
function searchText(rm) {
  const parts = [rm[1], rm[4], rm[7] || ""];
  rm[5].forEach((p) => p[1].forEach((t) => parts.push(t)));
  return parts.join(" ").toLowerCase();
}
function mentioned(name, text) {
  const n = String(name || "").toLowerCase();
  if (n.length < 2) return false;
  return new RegExp("(^|[^a-z0-9+#])" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z0-9+#])").test(text);
}
function nameTokens(rm) {
  return (rm[1] + " " + rm[0].replace(/-/g, " ")).toLowerCase().split(/\s+/).filter((t) => t.length >= 4 && !NAME_STOP.has(t));
}

// Rank other roadmaps by shared core topics, field and path type, plus mutual name mentions.
export function similarRoadmaps(R, id, limit = 4, LV = {}, NEXT = {}) {
  const rm = R.find((r) => r[0] === id);
  if (!rm) return [];
  const pick = (r, shared, score) => ({
    id: r[0], name: r[1], kind: r[2] === "r" ? "Role" : "Skill", time: r[3], desc: r[4],
    cat: typeof r[6] === "string" ? r[6] : "", shared, score,
  });
  if (Array.isArray(NEXT[id]) && NEXT[id].length) {
    const mineCur = coreKeys(rm);
    const curSet = {};
    mineCur.forEach((k) => { curSet[k] = 1; });
    const outCur = [];
    NEXT[id].forEach((k) => {
      if (k === id || outCur.some((x) => x[0] === k)) return;
      const r = R.find((x) => x[0] === k);
      if (!r) return;
      let shared = 0;
      coreKeys(r).forEach((t) => { if (curSet[t]) shared++; });
      outCur.push([k, pick(r, shared, 999 - outCur.length)]);
    });
    return outCur.slice(0, limit).map((x) => x[1]);
  }
  const lvRank = { Beginner: 0, Intermediate: 1, Advanced: 2 };
  const lvl = (r) => lvRank[LV[r[0]] || (r[2] === "r" ? "Intermediate" : "Beginner")] ?? 1;
  const curLv = lvl(rm);
  const mine = coreKeys(rm);
  const mySet = {};
  mine.forEach((k) => { mySet[k] = 1; });
  const aText = searchText(rm);
  const aTok = nameTokens(rm);
  const out = [];
  R.forEach((r) => {
    if (r[0] === id) return;
    const other = coreKeys(r);
    let shared = 0;
    other.forEach((k) => { if (mySet[k]) shared++; });
    if (!shared && r[6] !== rm[6]) return;
    const bText = searchText(r);
    let bonus = 0;
    if (mentioned(r[1], aText)) bonus += 3;
    if (mentioned(rm[1], bText)) bonus += 3;
    if (!bonus) {
      let tok = 0;
      aTok.forEach((t) => { if (bText.indexOf(t) > -1) tok++; });
      nameTokens(r).forEach((t) => { if (aText.indexOf(t) > -1) tok++; });
      bonus = Math.min(4, tok * 2);
    }
    const lvAdj = lvl(r) > curLv ? 0.6 : lvl(r) < curLv ? -1.5 : 0;
    const score = shared * 2 + (r[6] === rm[6] ? 1.5 : 0) + (r[2] === rm[2] ? 0.75 : 0) + bonus + lvAdj;
    out.push({ r, shared, score });
  });
  out.sort((a, b) => b.score - a.score || b.shared - a.shared || a.r[1].length - b.r[1].length || (a.r[1] < b.r[1] ? -1 : a.r[1] > b.r[1] ? 1 : 0));
  return out.slice(0, limit).map((x) => ({
    id: x.r[0],
    name: x.r[1],
    kind: x.r[2] === "r" ? "Role" : "Skill",
    time: x.r[3],
    desc: x.r[4],
    cat: typeof x.r[6] === "string" ? x.r[6] : "",
    shared: x.shared,
    score: x.score,
  }));
}

export function blsSourceUrl(s) {
  if (!s || s.b !== "bls" || !s.f) return "";
  const m = String(s.f).match(/O\*NET-SOC ([0-9.-]+)/);
  return m ? "https://www.onetonline.org/link/summary/" + m[1] : "";
}

export function buildCompareData() {
  const { R, HD, SAL, LV } = loadSource();
  const roadmaps = R.map((r) => {
    const topics = [];
    r[5].forEach((p) => p[1].forEach((t) => topics.push({ phase: p[0], name: t })));
    const core = [];
    const seen = {};
    topics.forEach((t) => {
      if (t.phase === "Interview practice") return;
      const k = norm(t.name);
      if (!seen[k]) { seen[k] = 1; core.push(t.name); }
    });
    const about = String(r[7] || "").split("||");
    const hiring = HD[r[0]] || null;
    const salary = SAL[r[0]] || null;
    const jobs = salary && salary.n ? Number(String(salary.n).replace(/,/g, "")) : (JOBS[r[0]] || 0);
    return {
      id: r[0],
      name: r[1],
      kind: r[2] === "r" ? "Role" : "Skill",
      level: (LV && LV[r[0]]) || (r[2] === "r" ? "Intermediate" : "Beginner"),
      time: r[3],
      desc: r[4],
      cat: typeof r[6] === "string" ? r[6] : "",
      about: about,
      total: topics.length,
      core: core,
      fit: FIT[r[0]] || [about[1] || "You want to build practical skills in this path"],
      hiring: hiring ? { source: hiring.s, skills: hiring.t, note: hiring.n } : null,
      salary: salary ? { pay: salary.p, label: salary.l || "median salary", title: salary.t, allRoles: !!salary.a, bls: salary.b === "bls", sourceUrl: blsSourceUrl(salary), checked: salary.b === "bls" ? "1 Jan 2027" : "" } : null,
      jobs: jobs,
    };
  });
  let year = 2026;
  try { year = new Date().getFullYear(); } catch (e) {}
  return { year: year, roadmaps: roadmaps };
}
