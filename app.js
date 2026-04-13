// app.js — SkillGap AI
// All analysis runs client-side. PDF parsed via PDF.js.

"use strict";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

// ─── Skill Database ───────────────────────────────────────────────────────────

const DB = {
  "software engineer": {
    core:     ["python","java","javascript","data structures","algorithms","oop","system design","sql","rest api","git"],
    tools:    ["docker","kubernetes","linux","aws","ci/cd","redis","postgresql","github","postman","nginx"],
    keywords: ["backend","api","microservices","scalability","testing","debugging","code review","agile","scrum"],
  },
  "data scientist": {
    core:     ["python","machine learning","statistics","pandas","numpy","scikit-learn","data visualization","sql","feature engineering","model evaluation"],
    tools:    ["jupyter","tensorflow","pytorch","tableau","power bi","spark","git","matplotlib","seaborn","mlflow"],
    keywords: ["regression","classification","clustering","deep learning","eda","hypothesis testing","a/b testing","nlp","time series"],
  },
  "vlsi engineer": {
    core:     ["verilog","vhdl","fpga","asic","digital design","rtl","synthesis","static timing analysis","dft","verification"],
    tools:    ["cadence","synopsys","vivado","modelsim","questasim","hspice","mentor graphics","dc compiler","primetime"],
    keywords: ["clock domain crossing","pipeline","state machine","floorplan","power analysis","signoff","uvm","coverage","formal verification"],
  },
  "devops engineer": {
    core:     ["docker","kubernetes","linux","bash","terraform","ansible","aws","ci/cd","infrastructure as code","monitoring"],
    tools:    ["jenkins","github actions","gitlab","prometheus","grafana","helm","git","elk stack","pagerduty","vault"],
    keywords: ["deployment","automation","reliability","sre","incident response","containerization","scaling","load balancing","security","networking"],
  },
  "frontend developer": {
    core:     ["html","css","javascript","react","typescript","responsive design","rest api","git","state management","performance optimization"],
    tools:    ["webpack","vite","figma","npm","tailwind","redux","jest","cypress","storybook","chrome devtools"],
    keywords: ["component","accessibility","seo","web vitals","hooks","ui/ux","animation","cross-browser","mobile-first","testing"],
  },
  "backend developer": {
    core:     ["python","java","node.js","sql","nosql","rest api","authentication","caching","message queues","system design"],
    tools:    ["docker","redis","postgresql","mongodb","aws","git","nginx","kafka","rabbitmq","postman"],
    keywords: ["api design","microservices","database optimization","security","orm","middleware","load balancing","concurrency","testing"],
  },
  "data analyst": {
    core:     ["sql","excel","python","data visualization","statistics","pandas","business intelligence","reporting","etl","data cleaning"],
    tools:    ["tableau","power bi","google analytics","looker","jupyter","dbt","git","google sheets","superset"],
    keywords: ["dashboard","kpi","metric","trend","cohort","funnel","revenue","churn","retention","insight"],
  },
  "machine learning engineer": {
    core:     ["python","machine learning","deep learning","tensorflow","pytorch","mlops","model deployment","sql","statistics","feature engineering"],
    tools:    ["docker","kubernetes","mlflow","airflow","aws sagemaker","git","spark","kafka","ray","triton"],
    keywords: ["model serving","pipeline","training","inference","monitoring","drift","ab testing","embeddings","transformer","fine-tuning"],
  },
  "cybersecurity analyst": {
    core:     ["network security","penetration testing","siem","vulnerability assessment","firewall","cryptography","incident response","python","linux","ids/ips"],
    tools:    ["wireshark","nmap","metasploit","splunk","burp suite","kali linux","nessus","snort","crowdstrike","sentinel"],
    keywords: ["threat hunting","malware","phishing","zero-day","cve","owasp","compliance","soc","forensics","hardening"],
  },
  "product manager": {
    core:     ["product roadmap","user research","agile","data analysis","sql","a/b testing","market research","stakeholder management","prioritization","go-to-market"],
    tools:    ["jira","confluence","figma","mixpanel","amplitude","google analytics","miro","notion","productboard","pendo"],
    keywords: ["okr","kpi","mvp","backlog","sprint","discovery","retention","conversion","churn","nps"],
  },
};

const ALIASES = {
  "swe":"software engineer","sde":"software engineer",
  "software developer":"software engineer","full stack":"software engineer","fullstack":"software engineer",
  "ds":"data scientist",
  "ml engineer":"machine learning engineer","mle":"machine learning engineer",
  "fe developer":"frontend developer","front end":"frontend developer",
  "be developer":"backend developer","back end":"backend developer",
  "vlsi":"vlsi engineer","chip design":"vlsi engineer","rtl engineer":"vlsi engineer",
  "devops":"devops engineer","sre":"devops engineer","platform engineer":"devops engineer",
  "security analyst":"cybersecurity analyst","infosec":"cybersecurity analyst",
  "pm":"product manager","da":"data analyst",
};

// ─── DOM ──────────────────────────────────────────────────────────────────────

const $ = id => document.getElementById(id);

const uploadZone   = $("uploadZone");
const resumeFile   = $("resumeFile");
const uploadIdle   = $("uploadIdle");
const uploadDone   = $("uploadDone");
const doneName     = $("doneName");
const doneClear    = $("doneClear");
const roleInput    = $("roleInput");
const analyzeBtn   = $("analyzeBtn");
const stateIdle    = $("stateIdle");
const stateLoading = $("stateLoading");
const stateResults = $("stateResults");
const loadingMsg   = $("loadingMsg");
const btnBack      = $("btnBack");

let currentFile = null;

// ─── Upload ───────────────────────────────────────────────────────────────────

uploadZone.addEventListener("click", () => resumeFile.click());
resumeFile.addEventListener("change", e => setFile(e.target.files[0]));

uploadZone.addEventListener("dragover", e => { e.preventDefault(); uploadZone.classList.add("drag-over"); });
uploadZone.addEventListener("dragleave", () => uploadZone.classList.remove("drag-over"));
uploadZone.addEventListener("drop", e => {
  e.preventDefault();
  uploadZone.classList.remove("drag-over");
  const f = e.dataTransfer.files[0];
  if (f?.type === "application/pdf") setFile(f);
  else toast("Only PDF files supported");
});

doneClear.addEventListener("click", e => { e.stopPropagation(); clearFile(); });

function setFile(f) {
  currentFile = f;
  doneName.textContent = f.name.length > 32 ? f.name.slice(0,29)+"…" : f.name;
  uploadIdle.style.display = "none";
  uploadDone.style.display = "flex";
}
function clearFile() {
  currentFile = null;
  resumeFile.value = "";
  uploadIdle.style.display = "";
  uploadDone.style.display = "none";
}

// ─── Quick-role chips ─────────────────────────────────────────────────────────

document.querySelectorAll(".qr-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    roleInput.value = chip.dataset.role;
    document.querySelectorAll(".qr-chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
  });
});

// ─── Analyze ─────────────────────────────────────────────────────────────────

analyzeBtn.addEventListener("click", run);
btnBack.addEventListener("click", showIdle);

async function run() {
  if (!currentFile)            { toast("Upload a PDF resume first"); return; }
  if (!roleInput.value.trim()) { toast("Enter a target role");       return; }

  showLoading("Parsing resume…");
  analyzeBtn.disabled = true;

  try {
    const text     = await extractPDF(currentFile);
    setMsg("Running analysis…");
    await delay(350);

    const analysis = analyze(text, roleInput.value);
    if (analysis.error) { toast(analysis.msg); showIdle(); return; }

    setMsg("Building your roadmap…");
    await delay(250);

    render(analysis);
  } catch(e) {
    console.error(e);
    toast("Couldn't parse this PDF. Make sure it has readable text.");
    showIdle();
  } finally {
    analyzeBtn.disabled = false;
  }
}

// ─── PDF Extraction ───────────────────────────────────────────────────────────

async function extractPDF(file) {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  let out = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const pg = await pdf.getPage(i);
    const tc = await pg.getTextContent();
    out += tc.items.map(x => x.str).join(" ") + "\n";
  }
  return out.toLowerCase().replace(/\s+/g, " ").trim();
}

// ─── Core Logic ───────────────────────────────────────────────────────────────

function resolveRole(q) {
  q = q.toLowerCase().trim();
  if (DB[q])      return q;
  if (ALIASES[q]) return ALIASES[q];
  for (const [a, r] of Object.entries(ALIASES))
    if (q.includes(a) || a.includes(q)) return r;
  for (const r of Object.keys(DB))
    if (r.includes(q) || q.split(" ").some(w => r.includes(w))) return r;
  return null;
}

function inText(skill, text) {
  if (text.includes(skill)) return true;
  const ws = skill.split(" ");
  return ws.length > 1 && ws.every(w => text.includes(w));
}

function analyze(text, roleRaw) {
  const role = resolveRole(roleRaw);
  if (!role) return {
    error: true,
    msg: `Unknown role "${roleRaw}". Try: Software Engineer, Data Scientist, VLSI Engineer…`
  };

  const rd = DB[role];
  const r  = { error: false, role };

  for (const cat of ["core","tools","keywords"]) {
    r[cat+"M"] = []; r[cat+"X"] = [];
    for (const s of rd[cat])
      (inText(s, text) ? r[cat+"M"] : r[cat+"X"]).push(s);
  }
  r.allM = [...r.coreM, ...r.toolsM, ...r.keywordsM];
  r.allX = [...r.coreX, ...r.toolsX, ...r.keywordsX];
  return r;
}

function atsScore(a) {
  const ratio = (m, x) => { const t = m.length+x.length; return t ? m.length/t : 0; };
  const s = Math.min(100, Math.max(0,
    Math.round((ratio(a.coreM,a.coreX)*3 + ratio(a.toolsM,a.toolsX)*2 + ratio(a.keywordsM,a.keywordsX)*1) / 6 * 100)
  ));
  if (s>=80) return { s, label:"Strong Match", color:"#4ade80" };
  if (s>=60) return { s, label:"Good Fit",     color:"#c8ff00" };
  if (s>=40) return { s, label:"Partial Match",color:"#fbbf24" };
             return { s, label:"Needs Work",   color:"#f87171" };
}

function suggestions(a) {
  const out = [];
  a.coreX.slice(0,3).forEach(s => out.push({
    icon:"📚", p:"high", label:"Learn",
    txt:`Learn <strong>${tc(s)}</strong> — it's a core requirement and will be tested in interviews.`
  }));
  a.toolsX.slice(0,2).forEach(s => out.push({
    icon:"🔧", p:"medium", label:"Build",
    txt:`Build a project using <strong>${tc(s)}</strong> to add it to your profile credibly.`
  }));
  if (a.keywordsX.length >= 2) out.push({
    icon:"🎯", p:"medium", label:"Keywords",
    txt:`Add missing keywords to your resume: <strong>${a.keywordsX.slice(0,2).join(", ")}</strong>.`
  });
  if (a.allX.length > 6) out.push({
    icon:"✏️", p:"high", label:"Rewrite",
    txt:`Rewrite your bullet points to surface <strong>technical skills naturally</strong> — ATS reads everything.`
  });
  out.push({
    icon:"🏗️", p:"medium", label:"Structure",
    txt:`Add a dedicated <strong>Technical Skills</strong> section — ATS parsers explicitly scan for it.`
  });
  if (a.coreX.length > 3) out.push({
    icon:"🎓", p:"low", label:"Course",
    txt:`Take a focused short course (Coursera / Udemy) to close the <strong>core skill gap</strong> fast.`
  });
  out.push({
    icon:"💼", p:"low", label:"Portfolio",
    txt:`Ship 1–2 projects targeting your missing skills and link them on <strong>GitHub</strong>.`
  });
  return out;
}

// ─── Render ───────────────────────────────────────────────────────────────────

function render(a) {
  const sc = atsScore(a);
  const sg = suggestions(a);

  showResults();

  $("resultsFor").textContent = `Analysis for: ${tc(a.role)}`;

  // Score
  animateCount("scoreBig", sc.s);
  setTimeout(() => { $("scoreBar").style.width = sc.s + "%"; $("scoreBar").style.background = sc.color; }, 50);
  const gr = $("scoreGrade");
  gr.textContent = sc.label;
  gr.style.background = sc.color + "15";
  gr.style.color       = sc.color;
  gr.style.border      = `1px solid ${sc.color}33`;

  // Metrics
  renderMetric("mCore",  "bCore",  a.coreM,     a.coreX);
  renderMetric("mTools", "bTools", a.toolsM,    a.toolsX);
  renderMetric("mKw",    "bKw",    a.keywordsM, a.keywordsX);

  // Summary
  const str = a.coreM.length
    ? `Strong in ${joinTop(a.coreM, 3)} — solid alignment with the role.`
    : "No core skill matches — prioritize the core skills in the roadmap below.";
  const wk = a.coreX.length
    ? `Gaps in ${joinTop(a.coreX, 3)} — these will be tested in interviews.`
    : "No core skill gaps — you're in great shape!";

  $("summaryS").innerHTML = `<span class="s-dot" style="background:#4ade80"></span>${str}`;
  $("summaryW").innerHTML = `<span class="s-dot" style="background:#f87171"></span>${wk}`;

  // Tags
  renderTags("tagsMatched", "cntMatched", [
    ...a.coreM.map(s=>({s,c:"tag-green"})),
    ...a.toolsM.map(s=>({s,c:"tag-lime"})),
    ...a.keywordsM.map(s=>({s,c:"tag-blue"})),
  ]);
  renderTags("tagsMissing", "cntMissing", [
    ...a.coreX.map(s=>({s,c:"tag-red"})),
    ...a.toolsX.map(s=>({s,c:"tag-amber"})),
    ...a.keywordsX.map(s=>({s,c:"tag-blue"})),
  ]);

  // Roadmap
  const list = $("roadmapList");
  list.innerHTML = "";
  sg.forEach((item, i) => {
    const el = document.createElement("div");
    el.className = "rm-item";
    el.style.animationDelay = `${i * 0.05}s`;
    el.innerHTML = `
      <span class="rm-icon">${item.icon}</span>
      <span class="rm-text">${item.txt}</span>
      <span class="rm-badge badge-${item.p}">${item.label}</span>`;
    list.appendChild(el);
  });
}

function renderMetric(numId, barId, matched, missing) {
  const total = matched.length + missing.length;
  const pct   = total ? Math.round(matched.length / total * 100) : 0;
  $(numId).textContent = pct + "%";
  setTimeout(() => {
    $(barId).style.width      = pct + "%";
    $(barId).style.background = pct >= 70 ? "#4ade80" : pct >= 40 ? "#c8ff00" : "#f87171";
  }, 80);
}

function renderTags(wrId, cntId, items) {
  const wrap = $(wrId);
  wrap.innerHTML = "";
  $(cntId).textContent = items.length;
  items.forEach(({ s, c }, i) => {
    const span = document.createElement("span");
    span.className = `tag ${c}`;
    span.textContent = s;
    span.style.animationDelay = `${i * 0.035}s`;
    wrap.appendChild(span);
  });
}

function animateCount(id, target) {
  const el = $(id);
  let v = 0;
  const step = target / 55;
  const t = setInterval(() => {
    v = Math.min(v + step, target);
    el.textContent = Math.round(v);
    if (v >= target) clearInterval(t);
  }, 16);
}

// ─── State helpers ────────────────────────────────────────────────────────────

function showIdle()    { stateIdle.style.display=""; stateLoading.style.display="none"; stateResults.style.display="none"; }
function showLoading(m){ stateIdle.style.display="none"; stateLoading.style.display=""; stateResults.style.display="none"; loadingMsg.textContent=m; }
function showResults() { stateIdle.style.display="none"; stateLoading.style.display="none"; stateResults.style.display=""; }
function setMsg(m)     { loadingMsg.textContent = m; }

let toastT;
function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  clearTimeout(toastT);
  el.classList.add("show");
  toastT = setTimeout(() => el.classList.remove("show"), 3000);
}

// ─── Utils ───────────────────────────────────────────────────────────────────

function tc(s)   { return s.replace(/\b\w/g, c => c.toUpperCase()); }
function delay(ms){ return new Promise(r => setTimeout(r, ms)); }
function joinTop(arr, n) {
  const t = arr.slice(0,n).map(tc);
  return t.length === 1 ? t[0] : t.slice(0,-1).join(", ") + " & " + t[t.length-1];
}
