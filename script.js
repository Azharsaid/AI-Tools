/* AI Tools Hub — vanilla JS, offline */

/** @typedef {{id:string,name:string,short:string,category:string[],bestFor:string, strengths:string[], watchOuts:string[], outputs:string[], url:string, sourceLabel:string, sourceUrl:string, tags?:string[], quickPrompt:string}} Tool */
/** @typedef {{id:string,title:string,desc:string,recommended:string[],prompt:string,topic:string}} PromptItem */
/** @typedef {{id:string,title:string,desc:string,tools:string[],steps:string[],prompt:string}} Workflow */

const $ = (sel, el=document) => el.querySelector(sel);
const $$ = (sel, el=document) => Array.from(el.querySelectorAll(sel));

const STORAGE_KEY = "ai_tools_hub_v1";

const DEFAULT_STATE = {
  theme: "dark",
  motion: "auto", // auto | off
  search: "",
  activeCategories: [],
  pinnedOnly: false,
  pinned: {}, // id -> true
  notes: {},  // id -> string
  compare: []  // ids
};

const TOOLS /** @type {Tool[]} */ = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    short: "General-purpose assistant for writing, brainstorming, analysis, and automation ideas.",
    category: ["Chat", "Writing", "Research", "Coding"],
    bestFor: "Drafting, summarizing, reasoning, spreadsheets/code help, and structured planning.",
    strengths: ["Strong general reasoning", "Fast drafting + rewriting", "Good for structured outputs (tables, checklists, plans)"],
    watchOuts: ["Verify critical facts with sources", "Don’t paste confidential data unless policy allows"],
    outputs: ["Emails, summaries, outlines", "Tables & checklists", "Code snippets and explanations"],
    url: "https://chatgpt.com/",
    sourceLabel: "OpenAI — ChatGPT",
    sourceUrl: "https://chatgpt.com/overview/",
    tags: ["daily", "all-rounder"],
    quickPrompt: "You are my work assistant. Task: [describe]. Context: [paste]. Constraints: [tone/length/format]. Output: [exact format]. Include a short checklist of risks/assumptions."
  },
  {
    id: "gemini",
    name: "Gemini",
    short: "Google’s AI assistant for writing, planning, and help across Google services.",
    category: ["Chat", "Writing", "Research"],
    bestFor: "Work that benefits from Google ecosystem context (Docs/Drive/Calendar) and quick drafting.",
    strengths: ["Strong integration story with Google services", "Good for brainstorming and summarizing"],
    watchOuts: ["Feature availability depends on region/account", "Always check final numbers/claims"],
    outputs: ["Drafts, summaries, plans", "Research notes"],
    url: "https://gemini.google.com/",
    sourceLabel: "Google — Gemini",
    sourceUrl: "https://gemini.google/about/",
    tags: ["google", "assistant"],
    quickPrompt: "Summarize this into: (1) key points, (2) decisions, (3) open questions, (4) next actions. Keep it under 200 words. Text: [paste]."
  },
  {
    id: "google-labs",
    name: "Google Labs",
    short: "Google’s home for AI experiments — try new tools early.",
    category: ["Research", "Images", "Video", "Experiment"],
    bestFor: "Exploring new AI experiments and creative tooling.",
    strengths: ["Early access to experiments", "Often includes novel creation tools"],
    watchOuts: ["Experiments can change/disappear", "Not all experiments are available in every region"],
    outputs: ["Experimental content", "Creative assets"],
    url: "https://labs.google/",
    sourceLabel: "Google Labs",
    sourceUrl: "https://labs.google/",
    tags: ["experimental"],
    quickPrompt: "I want to test a new tool quickly. Give me: 3 test prompts, 2 edge-case prompts, and a simple scoring rubric for output quality."
  },
  {
    id: "google-flow",
    name: "Google Flow",
    short: "AI filmmaking tool for generating cinematic clips/scenes (creative video workflows).",
    category: ["Video", "Creative"],
    bestFor: "Generating/iterating video clips and scenes for storytelling.",
    strengths: ["Designed for creative story-building", "Video generation workflow oriented"],
    watchOuts: ["Video generation can be compute-limited", "Review licensing/usage rights for outputs"],
    outputs: ["Video clips", "Scenes and story iterations"],
    url: "https://labs.google/fx/tools/flow",
    sourceLabel: "Google Labs — Flow",
    sourceUrl: "https://labs.google/flow/about",
    tags: ["video", "story"],
    quickPrompt: "Create 3 variations of this scene prompt with: (a) more cinematic lighting, (b) faster pacing, (c) more emotional close-up. Prompt: [paste]."
  },
  {
    id: "grok",
    name: "Grok",
    short: "xAI’s assistant with real-time search/trends and multimodal features.",
    category: ["Chat", "Research", "Trends"],
    bestFor: "Fast Q&A with live web context and trend-aware exploration.",
    strengths: ["Good for trend monitoring", "Real-time web context (when enabled)"],
    watchOuts: ["Treat outputs as leads; verify sources", "Be mindful of platform policies and safety"],
    outputs: ["Summaries with links", "Trend digests"],
    url: "https://grok.com/",
    sourceLabel: "xAI — Grok",
    sourceUrl: "https://x.ai/grok",
    tags: ["trends", "web"],
    quickPrompt: "Search the web for [topic]. Give me: (1) 5 reliable sources, (2) what they agree on, (3) what’s disputed, (4) my recommended next step."
  },
  {
    id: "meta-ai",
    name: "Meta AI",
    short: "Meta’s AI assistant for getting answers and generating images.",
    category: ["Chat", "Images"],
    bestFor: "Quick assistance and lightweight image generation inside Meta’s ecosystem.",
    strengths: ["Convenient access across Meta apps", "Image generation features (where available)"],
    watchOuts: ["Availability varies by region/app", "Check policies for commercial use"],
    outputs: ["Answers", "Images (where available)"],
    url: "https://www.meta.ai/",
    sourceLabel: "Meta — Meta AI",
    sourceUrl: "https://www.meta.ai/",
    tags: ["social", "images"],
    quickPrompt: "Generate 10 image prompt ideas for: [campaign/theme]. Each should include subject, setting, lighting, style, and aspect ratio."
  },
  {
    id: "notebooklm",
    name: "NotebookLM",
    short: "Research companion: upload sources and ask questions grounded in your documents.",
    category: ["Research", "Docs", "Knowledge"],
    bestFor: "Summarizing PDFs/Docs and asking source-grounded questions for work.",
    strengths: ["Grounded answers from your sources", "Good for literature and briefing packs"],
    watchOuts: ["Quality depends on your inputs", "Still review original sources for final accuracy"],
    outputs: ["Source-grounded summaries", "Briefs and Q&A"],
    url: "https://notebooklm.google/",
    sourceLabel: "Google — NotebookLM",
    sourceUrl: "https://notebooklm.google/",
    tags: ["pdf", "briefing"],
    quickPrompt: "You are my research analyst. Using ONLY the provided sources, build: (1) 10-bullet brief, (2) key quotes with citations, (3) unanswered questions."
  },
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    short: "High-quality text-to-speech and voice workflows for content and training.",
    category: ["Audio", "Voice"],
    bestFor: "Voiceovers, training narration, multilingual speech, audio prototypes.",
    strengths: ["Natural-sounding voices", "Good for narration workflows"],
    watchOuts: ["Respect consent and voice rights", "Review usage terms for voice cloning features"],
    outputs: ["Voiceovers", "Audio files"],
    url: "https://elevenlabs.io/",
    sourceLabel: "ElevenLabs — Text to Speech",
    sourceUrl: "https://elevenlabs.io/text-to-speech",
    tags: ["tts", "narration"],
    quickPrompt: "Rewrite this script for a 30–45 second voiceover. Tone: [professional/energetic]. Make it clear and punchy. Script: [paste]."
  },

  // Extra tools (optional but useful)
  {
    id: "copilot",
    name: "Microsoft Copilot",
    short: "Assistant across Microsoft ecosystem for drafting, summarizing, and productivity.",
    category: ["Chat", "Writing", "Workflows"],
    bestFor: "Office-heavy workflows (email, docs, slides) and quick summarization.",
    strengths: ["Tight MS ecosystem focus", "Good for meeting/email workflows"],
    watchOuts: ["Enterprise features depend on licensing", "Confirm outputs before sharing"],
    outputs: ["Drafts, summaries", "Action items and slide outlines"],
    url: "https://copilot.microsoft.com/",
    sourceLabel: "Microsoft — Copilot",
    sourceUrl: "https://copilot.microsoft.com/",
    tags: ["microsoft"],
    quickPrompt: "Turn this into a 6-slide outline: title, 4 key points with 1 example each, and a summary slide. Content: [paste]."
  },
  {
    id: "perplexity",
    name: "Perplexity",
    short: "Answer engine that focuses on citations and web-grounded summaries.",
    category: ["Research", "Web"],
    bestFor: "Fast research with citations and source browsing.",
    strengths: ["Citations-forward workflow", "Good for ‘what’s the latest?’ questions"],
    watchOuts: ["Still verify primary sources", "Avoid relying on a single citation"],
    outputs: ["Web-grounded summaries", "Source lists"],
    url: "https://www.perplexity.ai/",
    sourceLabel: "Perplexity",
    sourceUrl: "https://www.perplexity.ai/",
    tags: ["citations", "web"],
    quickPrompt: "Research [topic]. Cite sources for each claim. Provide a 1-paragraph summary, then a bullet list of the most important evidence."
  },
  {
    id: "claude",
    name: "Claude",
    short: "General assistant known for long-form writing and document handling.",
    category: ["Chat", "Writing", "Docs"],
    bestFor: "Long documents, thoughtful rewriting, structured analysis.",
    strengths: ["Good at long-form structure", "Strong summarization and tone control"],
    watchOuts: ["Verify facts; hallucinations can happen", "Don’t paste sensitive data without policy"],
    outputs: ["Long-form drafts", "Structured briefs"],
    url: "https://claude.com/",
    sourceLabel: "Anthropic — Claude",
    sourceUrl: "https://claude.com/",
    tags: ["long-form"],
    quickPrompt: "Rewrite this for clarity and executive tone. Keep meaning identical. Add a 3-bullet ‘Key takeaways’ at the top. Text: [paste]."
  },
  {
    id: "canva",
    name: "Canva (Magic Studio)",
    short: "Design workflows with AI features for quick social posts, slides, and visuals.",
    category: ["Design", "Images"],
    bestFor: "Fast marketing visuals, social posts, simple slide design.",
    strengths: ["Templates + quick iteration", "Good for non-designers"],
    watchOuts: ["Brand consistency needs guidance", "Check licensing for elements"],
    outputs: ["Graphics, posts, simple slides"],
    url: "https://www.canva.com/",
    sourceLabel: "Canva",
    sourceUrl: "https://www.canva.com/",
    tags: ["design", "templates"],
    quickPrompt: "Give me 5 layout ideas for a [platform] post about [topic]. Include headline, subhead, and 3 visual elements per idea."
  }
];

const WORKFLOWS /** @type {Workflow[]} */ = [
  {
    id: "emails",
    title: "Fast, professional emails",
    desc: "Turn messy thoughts into crisp emails without sounding robotic.",
    tools: ["chatgpt", "gemini", "copilot", "claude"],
    steps: [
      "Paste the context (who, what, when, why).",
      "Specify tone + length + what you want the recipient to do.",
      "Ask for 2–3 variants and a subject line.",
      "Do a quick factual check, then send."
    ],
    prompt: "Write a professional email.\nAudience: [role].\nGoal: [what I want].\nTone: [friendly/firm].\nConstraints: <= [120] words.\nContext:\n[paste]\nReturn: subject + 2 variants."
  },
  {
    id: "meeting",
    title: "Meeting notes → action plan",
    desc: "Convert notes/transcripts into decisions, owners, deadlines.",
    tools: ["chatgpt", "gemini", "copilot", "notebooklm"],
    steps: [
      "Paste notes/transcript (or upload docs in NotebookLM).",
      "Ask for decisions, action items, owners, risks.",
      "Ask for a short follow-up email to attendees."
    ],
    prompt: "Turn this into:\n1) Decisions\n2) Action items (Owner, Due date)\n3) Risks/Dependencies\n4) 5-line summary\nText:\n[paste]"
  },
  {
    id: "pdf",
    title: "PDF / guideline summarization",
    desc: "Get a source-grounded brief from your documents.",
    tools: ["notebooklm", "chatgpt"],
    steps: [
      "Use NotebookLM to upload PDFs/web links and ask questions grounded in sources.",
      "Request an executive summary + key quotes with citations.",
      "Use ChatGPT to rewrite into a clean memo/slide outline."
    ],
    prompt: "Using ONLY the provided sources, create:\n- 10-bullet executive brief\n- Key evidence (quote + where it came from)\n- Gaps / questions\nOutput as a memo."
  },
  {
    id: "voice",
    title: "Training narration / voiceover",
    desc: "Write a short script, then generate natural audio.",
    tools: ["elevenlabs", "chatgpt", "claude"],
    steps: [
      "Draft a 30–60s script with clear pacing and short sentences.",
      "Generate voice with the chosen style.",
      "Listen for names/numbers; fix pronunciation with phonetic hints."
    ],
    prompt: "Rewrite this for a voiceover.\nLength: 40–50 seconds.\nAudience: [who].\nTone: [calm/confident].\nAdd pauses with '…'.\nScript:\n[paste]"
  },
  {
    id: "video",
    title: "Video concept → scene prompts",
    desc: "Turn an idea into scene prompts for video generation tools.",
    tools: ["google-flow", "chatgpt", "gemini"],
    steps: [
      "Write a 1-sentence concept and target audience.",
      "Ask for a 6-scene storyboard with cinematic details.",
      "Iterate each scene prompt (lighting, camera, mood)."
    ],
    prompt: "Create a 6-scene storyboard.\nTheme: [topic].\nAudience: [who].\nFormat: each scene has: setting, characters, action, camera, lighting, mood.\nKeep it cinematic and consistent."
  },
  {
    id: "research",
    title: "Quick web research with citations",
    desc: "Find reliable sources fast, then synthesize.",
    tools: ["perplexity", "grok", "chatgpt"],
    steps: [
      "Start with a narrow query and ask for citations.",
      "Open the best 3 primary sources (docs/papers).",
      "Summarize consensus + uncertainties."
    ],
    prompt: "Research [topic]. Provide:\n- 5 reputable sources (prefer primary)\n- 8 key claims (each with citation)\n- What’s uncertain/disputed\n- Recommended next step"
  }
];

const PROMPTS /** @type {PromptItem[]} */ = [
  { id:"p1", title:"Executive summary", topic:"Writing", desc:"Turn a long text into a decision-ready brief.", recommended:["chatgpt","claude","gemini","copilot"], prompt:
`Summarize for an executive.\nReturn:\n1) 5 bullet key points\n2) 3 decisions to make\n3) 3 risks/assumptions\n4) 5 next actions\nKeep it under 200 words.\nText:\n[paste]` },
  { id:"p2", title:"Rewrite with tone control", topic:"Writing", desc:"Same meaning, different vibe.", recommended:["chatgpt","claude","gemini"], prompt:
`Rewrite the text with these rules:\n- Keep meaning identical\n- Tone: [friendly/firm/neutral]\n- Remove fluff and repetition\n- Add a clear call-to-action\nText:\n[paste]` },
  { id:"p3", title:"Deep-dive research plan", topic:"Research", desc:"Ask for sources + synthesis plan.", recommended:["perplexity","grok","chatgpt"], prompt:
`Build a research plan for [topic].\n1) Best search queries\n2) What sources matter most (guidelines, RCTs, meta-analyses)\n3) A 1-page outline for the final brief\n4) A checklist to verify claims\nConstraints: cite sources where possible.` },
  { id:"p4", title:"Grounded Q&A (docs only)", topic:"Research", desc:"Perfect for NotebookLM-style workflows.", recommended:["notebooklm"], prompt:
`Using ONLY the provided sources:\n- Answer the question: [question]\n- Provide 3 supporting excerpts (quote + where)\n- Note any contradictions or missing info\n- Suggest what to search next` },
  { id:"p5", title:"Slide outline generator", topic:"Workflows", desc:"From content to slides in minutes.", recommended:["chatgpt","copilot","gemini"], prompt:
`Create a slide outline.\nAudience: [who]\nGoal: [what they should do/know]\nReturn: 8 slides max.\nFor each slide: title + 3 bullets + 1 visual idea.\nContent:\n[paste]` },
  { id:"p6", title:"Voiceover script polish", topic:"Audio", desc:"Short, punchy narration with pacing.", recommended:["elevenlabs","chatgpt","claude"], prompt:
`Rewrite as a 45-second voiceover.\nTone: [confident/energetic/calm]\nRules:\n- Short sentences\n- Add '…' for pauses\n- Avoid jargon\nText:\n[paste]` },
  { id:"p7", title:"Storyboard scene prompts", topic:"Video", desc:"Cinematic prompts with consistency.", recommended:["google-flow","chatgpt","gemini"], prompt:
`Create a storyboard of 6 scenes for: [concept].\nKeep characters consistent.\nFor each scene include:\n- Setting\n- Action\n- Camera (lens, angle, movement)\n- Lighting\n- Mood\n- Duration (5–7s)\nOutput as a numbered list.` },
  { id:"p8", title:"Data sanity check", topic:"Analysis", desc:"Catch errors in tables and KPIs.", recommended:["chatgpt","gemini"], prompt:
`Check this table for errors, inconsistencies, and missing context.\nReturn:\n1) Suspected issues\n2) Questions to ask the data owner\n3) Suggested fixes\nTable:\n[paste]` }
];

const CATEGORIES = [
  "Chat","Writing","Research","Coding","Docs","Knowledge","Trends",
  "Images","Design","Video","Audio","Voice","Workflows","Web","Creative","Experiment"
];

function safeJsonParse(s, fallback){
  try{ return JSON.parse(s); } catch { return fallback; }
}

function loadState(){
  const raw = localStorage.getItem(STORAGE_KEY);
  const s = raw ? safeJsonParse(raw, null) : null;
  return { ...DEFAULT_STATE, ...(s || {}) };
}
function saveState(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function applyTheme(){
  document.documentElement.dataset.theme = state.theme;
  const btn = $("#toggleTheme");
  btn.setAttribute("aria-pressed", String(state.theme === "light"));
  btn.querySelector(".icon").textContent = state.theme === "light" ? "☀" : "☾";
}
function applyMotion(){
  // auto respects prefers-reduced-motion; off forces off
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionOff = state.motion === "off" || prefersReduced;
  document.documentElement.dataset.motion = motionOff ? "off" : "on";
  const btn = $("#toggleMotion");
  btn.setAttribute("aria-pressed", String(state.motion === "off"));
}

function toast(msg){
  const t = $("#toast");
  t.textContent = msg;
  t.style.display = "block";
  clearTimeout(toast._t);
  toast._t = setTimeout(()=>{ t.style.display = "none"; }, 1500);
}

function gotoSection(id){
  const el = document.getElementById(id);
  if(!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 120;
  window.scrollTo({ top: y, behavior: (document.documentElement.dataset.motion === "off") ? "auto" : "smooth" });
}

function setProgress(){
  const doc = document.documentElement;
  const scrollTop = doc.scrollTop || document.body.scrollTop;
  const scrollHeight = doc.scrollHeight - doc.clientHeight;
  const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
  $("#progressBar").style.width = `${pct}%`;
}

function buildCategoryChips(){
  const wrap = $("#categoryChips");
  wrap.innerHTML = "";
  const topCats = ["Chat","Research","Writing","Coding","Docs","Audio","Video","Images","Design","Trends"];
  topCats.forEach(cat=>{
    const b = document.createElement("button");
    b.className = "chip";
    b.type = "button";
    b.textContent = cat;
    b.setAttribute("aria-pressed", String(state.activeCategories.includes(cat)));
    b.addEventListener("click", ()=>{
      toggleCategory(cat);
    });
    wrap.appendChild(b);
  });
}

function toggleCategory(cat){
  const i = state.activeCategories.indexOf(cat);
  if(i>=0) state.activeCategories.splice(i,1);
  else state.activeCategories.push(cat);
  saveState();
  buildCategoryChips();
  render();
}

function matchesFilters(t){
  const q = state.search.trim().toLowerCase();
  const active = state.activeCategories;
  const inCats = active.length === 0 || active.some(c => t.category.includes(c));
  const pinnedOk = !state.pinnedOnly || !!state.pinned[t.id];

  if(!inCats || !pinnedOk) return false;

  if(!q) return true;
  const hay = [
    t.name, t.short, t.bestFor,
    (t.category||[]).join(" "),
    (t.tags||[]).join(" "),
    (t.strengths||[]).join(" "),
    (t.outputs||[]).join(" ")
  ].join(" ").toLowerCase();
  return hay.includes(q);
}

function toolCard(t){
  const card = document.createElement("article");
  card.className = "card";
  card.setAttribute("data-id", t.id);

  const head = document.createElement("div");
  head.className = "card-head";

  const left = document.createElement("div");
  const h = document.createElement("h3");
  h.className = "card-title";
  h.textContent = t.name;

  const sub = document.createElement("div");
  sub.className = "card-sub";
  sub.textContent = t.short;

  left.appendChild(h);
  left.appendChild(sub);

  const star = document.createElement("button");
  star.className = "star";
  star.type = "button";
  star.title = "Pin this tool";
  star.setAttribute("aria-pressed", String(!!state.pinned[t.id]));
  star.innerHTML = "★";
  star.addEventListener("click", (e)=>{
    e.stopPropagation();
    if(state.pinned[t.id]) delete state.pinned[t.id];
    else state.pinned[t.id] = true;
    saveState();
    render();
    toast(state.pinned[t.id] ? "Pinned." : "Unpinned.");
  });

  head.appendChild(left);
  head.appendChild(star);

  const badges = document.createElement("div");
  badges.className = "badges";
  (t.category||[]).slice(0,4).forEach((c, idx)=>{
    const b = document.createElement("span");
    b.className = "badge " + (idx===0 ? "hot" : idx===1 ? "focus" : "");
    b.textContent = c;
    badges.appendChild(b);
  });

  const body = document.createElement("div");
  body.className = "card-body";

  const best = document.createElement("div");
  best.className = "muted";
  best.innerHTML = `<strong style="color:inherit">Best for:</strong> ${escapeHtml(t.bestFor)}`;

  const ul = document.createElement("ul");
  ul.className = "bullets";
  (t.strengths||[]).slice(0,3).forEach(s=>{
    const li = document.createElement("li");
    li.textContent = s;
    ul.appendChild(li);
  });

  const note = document.createElement("textarea");
  note.className = "note";
  note.placeholder = "Your note (saved locally)…";
  note.value = state.notes[t.id] || "";
  note.addEventListener("click", (e)=> e.stopPropagation());
  note.addEventListener("keydown", (e)=> e.stopPropagation());
  note.addEventListener("focus", (e)=> e.stopPropagation());
  note.addEventListener("input", ()=>{
    state.notes[t.id] = note.value;
    saveState();
  });

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const open = document.createElement("a");
  open.className = "link";
  open.href = t.url;
  open.target = "_blank";
  open.rel = "noopener";
  open.textContent = "Official site ↗";
  open.addEventListener("click", (e)=>{ e.stopPropagation(); });

  const details = document.createElement("button");
  details.className = "btn btn-ghost";
  details.type = "button";
  details.textContent = "Details";
  details.addEventListener("click", (e)=>{
    e.stopPropagation();
    openModal(t);
  });

  const copy = document.createElement("button");
  copy.className = "btn btn-ghost";
  copy.type = "button";
  copy.textContent = "Copy prompt";
  copy.addEventListener("click", async (e)=>{
    e.stopPropagation();
    await copyText(t.quickPrompt);
    toast("Prompt copied.");
  });

  const compare = document.createElement("button");
  compare.className = "btn btn-ghost";
  compare.type = "button";
  compare.textContent = "Compare";
  compare.addEventListener("click", (e)=>{
    e.stopPropagation();
    toggleCompare(t.id);
  });

  actions.appendChild(open);
  actions.appendChild(details);
  actions.appendChild(copy);
  actions.appendChild(compare);

  body.appendChild(best);
  body.appendChild(ul);
  body.appendChild(note);

  card.appendChild(head);
  card.appendChild(badges);
  card.appendChild(body);
  card.appendChild(actions);

  card.addEventListener("click", ()=> openModal(t));

  return card;
}

function escapeHtml(str){
  return String(str || "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

async function copyText(text){
  try{
    await navigator.clipboard.writeText(text);
  }catch{
    // fallback
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

function renderTools(){
  const grid = $("#toolsGrid");
  const filtered = TOOLS.filter(matchesFilters);

  // pinned float to top
  filtered.sort((a,b)=>{
    const pa = !!state.pinned[a.id];
    const pb = !!state.pinned[b.id];
    if(pa !== pb) return pa ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  grid.innerHTML = "";
  filtered.forEach(t => grid.appendChild(toolCard(t)));

  $("#resultsCount").textContent = `${filtered.length} tool${filtered.length===1?"":"s"}`;

  const f = [];
  if(state.activeCategories.length) f.push(state.activeCategories.join(", "));
  if(state.search.trim()) f.push(`Search: “${state.search.trim()}”`);
  if(state.pinnedOnly) f.push("Pinned only");
  $("#activeFilters").textContent = f.length ? f.join(" • ") : "No filters";
}

function workflowCard(w){
  const card = document.createElement("article");
  card.className = "workflow";

  const h = document.createElement("h3");
  h.textContent = w.title;

  const p = document.createElement("p");
  p.textContent = w.desc;

  const row = document.createElement("div");
  row.className = "row";
  w.tools.forEach(id=>{
    const t = TOOLS.find(x=>x.id===id);
    if(!t) return;
    const s = document.createElement("span");
    s.className = "kbd";
    s.textContent = t.name;
    row.appendChild(s);
  });

  const steps = document.createElement("ul");
  steps.className = "bullets";
  w.steps.forEach(s=>{
    const li = document.createElement("li");
    li.textContent = s;
    steps.appendChild(li);
  });

  const box = document.createElement("div");
  box.className = "prompt-box";
  const pre = document.createElement("pre");
  pre.textContent = w.prompt;
  const actions = document.createElement("div");
  actions.className = "prompt-actions";

  const copy = document.createElement("button");
  copy.className = "btn btn-ghost";
  copy.type = "button";
  copy.textContent = "Copy workflow prompt";
  copy.addEventListener("click", async ()=>{
    await copyText(w.prompt);
    toast("Copied.");
  });

  const jump = document.createElement("button");
  jump.className = "btn btn-ghost";
  jump.type = "button";
  jump.textContent = "Go to tools";
  jump.addEventListener("click", ()=> gotoSection("tools"));

  actions.appendChild(copy);
  actions.appendChild(jump);
  box.appendChild(pre);
  box.appendChild(actions);

  card.appendChild(h);
  card.appendChild(p);
  card.appendChild(row);
  card.appendChild(steps);
  card.appendChild(box);

  return card;
}

function renderWorkflows(){
  const wrap = $("#workflowGrid");
  wrap.innerHTML = "";
  WORKFLOWS.forEach(w => wrap.appendChild(workflowCard(w)));
}

function renderPromptTopics(){
  const topics = Array.from(new Set(PROMPTS.map(p=>p.topic))).sort();
  const sel = $("#promptTopic");
  const current = sel.value || state.promptTopic || "all";
  sel.innerHTML = `<option value="all">All topics</option>` + topics.map(t=>`<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("");
  sel.value = current;
}
function filteredPrompts(){
  const sel = $("#promptTopic").value;
  return PROMPTS.filter(p => sel === "all" ? true : p.topic === sel);
}

function promptCard(p){
  const card = document.createElement("article");
  card.className = "prompt";

  const h = document.createElement("h3");
  h.textContent = p.title;

  const meta = document.createElement("div");
  meta.className = "meta";
  const b1 = document.createElement("span");
  b1.className = "badge hot";
  b1.textContent = p.topic;
  meta.appendChild(b1);

  (p.recommended||[]).slice(0,4).forEach(id=>{
    const t = TOOLS.find(x=>x.id===id);
    if(!t) return;
    const b = document.createElement("span");
    b.className = "badge";
    b.textContent = t.name;
    meta.appendChild(b);
  });

  const d = document.createElement("div");
  d.className = "muted";
  d.textContent = p.desc;

  const pre = document.createElement("pre");
  pre.textContent = p.prompt;

  const actions = document.createElement("div");
  actions.className = "actions";

  const copy = document.createElement("button");
  copy.className = "btn btn-ghost";
  copy.type = "button";
  copy.textContent = "Copy";
  copy.addEventListener("click", async ()=>{
    await copyText(p.prompt);
    toast("Copied.");
  });

  const pin = document.createElement("button");
  pin.className = "btn btn-ghost";
  pin.type = "button";
  pin.textContent = "Use with pinned tools";
  pin.addEventListener("click", async ()=>{
    const pinnedNames = Object.keys(state.pinned)
      .map(id=>TOOLS.find(t=>t.id===id)?.name)
      .filter(Boolean);
    const extra = pinnedNames.length ? `\n\nTools I prefer: ${pinnedNames.join(", ")}.` : "";
    await copyText(p.prompt + extra);
    toast("Copied (with pinned tools).");
  });

  actions.appendChild(copy);
  actions.appendChild(pin);

  card.appendChild(h);
  card.appendChild(meta);
  card.appendChild(d);
  card.appendChild(pre);
  card.appendChild(actions);

  return card;
}

function renderPrompts(){
  const wrap = $("#promptList");
  wrap.innerHTML = "";
  filteredPrompts().forEach(p => wrap.appendChild(promptCard(p)));
}

function toggleCompare(id){
  const list = state.compare;
  const i = list.indexOf(id);
  if(i>=0) list.splice(i,1);
  else{
    if(list.length >= 4){
      toast("Compare limit: 4 tools.");
      return;
    }
    list.push(id);
  }
  saveState();
  renderCompare();
}

function renderCompare(){
  const sel = $("#compareSelected");
  sel.innerHTML = "";
  state.compare.forEach(id=>{
    const t = TOOLS.find(x=>x.id===id);
    if(!t) return;
    const token = document.createElement("span");
    token.className = "token";
    token.innerHTML = `${escapeHtml(t.name)} <button type="button" aria-label="Remove ${escapeHtml(t.name)}">✕</button>`;
    token.querySelector("button").addEventListener("click", ()=> toggleCompare(id));
    sel.appendChild(token);
  });

  const tb = $("#compareTbody");
  tb.innerHTML = "";
  if(state.compare.length === 0){
    tb.innerHTML = `<tr><td colspan="5" class="muted">Pick tools (via the “Compare” button on cards).</td></tr>`;
    return;
  }

  state.compare.forEach(id=>{
    const t = TOOLS.find(x=>x.id===id);
    if(!t) return;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeHtml(t.name)}</strong></td>
      <td>${escapeHtml(t.bestFor)}</td>
      <td><ul class="bullets">${(t.strengths||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul></td>
      <td><ul class="bullets">${(t.watchOuts||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul></td>
      <td><ul class="bullets">${(t.outputs||[]).map(x=>`<li>${escapeHtml(x)}</li>`).join("")}</ul></td>
    `;
    tb.appendChild(tr);
  });
}

function renderResources(){
  const wrap = $("#resourcesList");
  wrap.innerHTML = "";
  // only show unique sources (official)
  const items = TOOLS.map(t=>({
    name: t.name,
    label: t.sourceLabel,
    url: t.sourceUrl,
    main: t.url
  }))
  .filter((v,i,arr)=> arr.findIndex(x=>x.url===v.url)===i)
  .sort((a,b)=>a.name.localeCompare(b.name));

  items.forEach(it=>{
    const d = document.createElement("div");
    d.className = "resource";
    d.innerHTML = `
      <h3>${escapeHtml(it.name)}</h3>
      <p>${escapeHtml(it.label)}</p>
      <div class="row">
        <a class="btn btn-ghost" href="${escapeHtml(it.main)}" target="_blank" rel="noopener">Open product ↗</a>
        <a class="btn btn-ghost" href="${escapeHtml(it.url)}" target="_blank" rel="noopener">Official reference ↗</a>
      </div>
    `;
    wrap.appendChild(d);
  });
}

function openModal(t){
  const modal = $("#modal");
  $("#modalTitle").textContent = t.name;
  $("#modalTags").textContent = (t.category||[]).join(" • ");
  $("#modalVisit").href = t.url;

  const body = $("#modalBody");
  body.innerHTML = `
    <p>${escapeHtml(t.short)}</p>
    <p><strong>Best for:</strong> ${escapeHtml(t.bestFor)}</p>
    <div class="grid" style="grid-template-columns: repeat(2, minmax(0,1fr)); gap: 10px; margin-top: 10px;">
      <div class="quick">
        <div class="quick-title">Strengths</div>
        <ul class="bullets">${(t.strengths||[]).map(s=>`<li>${escapeHtml(s)}</li>`).join("")}</ul>
      </div>
      <div class="quick">
        <div class="quick-title">Watch outs</div>
        <ul class="bullets">${(t.watchOuts||[]).map(s=>`<li>${escapeHtml(s)}</li>`).join("")}</ul>
      </div>
    </div>

    <div class="prompt-box" style="margin-top: 12px;">
      <div class="quick-title">Quick prompt</div>
      <pre>${escapeHtml(t.quickPrompt)}</pre>
    </div>

    <p class="tiny muted" style="margin-top: 10px;">
      Official source: <a class="link" href="${escapeHtml(t.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(t.sourceLabel)}</a>
    </p>
  `;

  $("#modalCopy").onclick = async ()=>{
    await copyText(t.quickPrompt);
    toast("Prompt copied.");
  };

  modal.setAttribute("aria-hidden","false");
  // focus trap minimal
  $("#modalClose").focus();
}

function closeModal(){
  $("#modal").setAttribute("aria-hidden","true");
}

function render(){
  renderTools();
  renderWorkflows();
  renderPromptTopics();
  renderPrompts();
  renderCompare();
  renderResources();
}

function bindUI(){
  // nav
  $$(".nav-item[data-goto]").forEach(b=>{
    b.addEventListener("click", ()=> gotoSection(b.dataset.goto));
  });

  $("#focusSearch").addEventListener("click", ()=>{
    gotoSection("tools");
    setTimeout(()=> $("#search").focus(), 120);
  });

  // search
  const search = $("#search");
  search.value = state.search || "";
  search.addEventListener("input", ()=>{
    state.search = search.value;
    saveState();
    renderTools();
  });
  $("#clearSearch").addEventListener("click", ()=>{
    state.search = "";
    search.value = "";
    saveState();
    renderTools();
    toast("Cleared.");
  });

  // pinned only
  $("#showPinned").setAttribute("aria-pressed", String(state.pinnedOnly));
  $("#showPinned").addEventListener("click", ()=>{
    state.pinnedOnly = !state.pinnedOnly;
    $("#showPinned").setAttribute("aria-pressed", String(state.pinnedOnly));
    saveState();
    renderTools();
  });

  // reset
  $("#resetState").addEventListener("click", ()=>{
    state = structuredClone(DEFAULT_STATE);
    saveState();
    applyTheme();
    applyMotion();
    buildCategoryChips();
    $("#showPinned").setAttribute("aria-pressed","false");
    $("#search").value = "";
    render();
    toast("Reset.");
  });

  // theme
  $("#toggleTheme").addEventListener("click", ()=>{
    state.theme = (state.theme === "light") ? "dark" : "light";
    saveState();
    applyTheme();
  });

  // motion
  $("#toggleMotion").addEventListener("click", ()=>{
    state.motion = (state.motion === "off") ? "auto" : "off";
    saveState();
    applyMotion();
    toast(state.motion === "off" ? "Motion off." : "Motion auto.");
  });

  // prompts topic
  $("#promptTopic").addEventListener("change", ()=>{
    state.promptTopic = $("#promptTopic").value;
    saveState();
    renderPrompts();
  });

  $("#copyAllPrompts").addEventListener("click", async ()=>{
    const items = filteredPrompts().map(p=>`# ${p.title}\n${p.prompt}\n`).join("\n");
    await copyText(items);
    toast("Copied prompts.");
  });

  // compare
  $("#clearCompare").addEventListener("click", ()=>{
    state.compare = [];
    saveState();
    renderCompare();
  });

  // export
  $("#exportBtn").addEventListener("click", ()=>{
    const pinned = Object.keys(state.pinned);
    const lines = [];
    lines.push("AI Tools Hub — Export");
    lines.push(new Date().toISOString());
    lines.push("");
    lines.push("Pinned tools:");
    if(!pinned.length) lines.push("- (none)");
    pinned.forEach(id=>{
      const t = TOOLS.find(x=>x.id===id);
      if(!t) return;
      lines.push(`- ${t.name} — ${t.url}`);
      const n = (state.notes[id] || "").trim();
      if(n) lines.push(`  Note: ${n.replace(/\n/g," ")}\n`);
    });
    lines.push("");
    lines.push("Active filters:");
    lines.push(`- Search: ${state.search || "(none)"}`);
    lines.push(`- Categories: ${state.activeCategories.length ? state.activeCategories.join(", ") : "(none)"}`);
    lines.push("");
    lines.push("Official references:");
    TOOLS.forEach(t=>{
      lines.push(`- ${t.name}: ${t.sourceUrl}`);
    });

    const blob = new Blob([lines.join("\n")], {type:"text/plain;charset=utf-8"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ai-tools-hub-export.txt";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Exported.");
  });

  // modal close
  $("#modal").addEventListener("click", (e)=>{
    const target = /** @type {HTMLElement} */ (e.target);
    if(target && target.dataset && target.dataset.close){
      closeModal();
    }
  });
  document.addEventListener("keydown", (e)=>{
    if(e.key === "Escape" && $("#modal").getAttribute("aria-hidden")==="false"){
      closeModal();
    }
  });

  // scroll progress
  window.addEventListener("scroll", setProgress, {passive:true});
}

let state = loadState();

function init(){
  // defaults
  document.getElementById("year").textContent = String(new Date().getFullYear());
  applyTheme();
  applyMotion();
  buildCategoryChips();
  bindUI();

  // restore prompt topic
  renderPromptTopics();
  if(state.promptTopic){
    $("#promptTopic").value = state.promptTopic;
  }
  // restore pinned only UI state
  $("#showPinned").setAttribute("aria-pressed", String(state.pinnedOnly));

  render();
  setProgress();
}

init();
