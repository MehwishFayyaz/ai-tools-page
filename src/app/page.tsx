"use client";

import React, { useEffect, useMemo, useState } from "react";

/**
 * Enterprise-level AI Tools Hub - single-file page.tsx
 * - 50 tools (sample)
 * - Each tool has a run() function that performs a demo action in-browser
 * - Tailwind CSS classes assumed
 *
 * Replace example URLs / sample logic with your real endpoints as needed.
 */

/* -------------------- Types -------------------- */
type Category =
  | "Text"
  | "Vision"
  | "Audio"
  | "Code"
  | "Data"
  | "Productivity"
  | "Video"
  | "Utility";

type Tool = {
  id: string;
  name: string;
  short: string;
  desc?: string;
  category: Category;
  tags?: string[];
  url?: string;
  run?: () => void;
  featured?: boolean;
  premium?: boolean;
};

/* -------------------- Utility Helpers -------------------- */

function notify(message: string, duration = 2200) {
  // Simple toast using DOM (keeps inside the page) — we also maintain a React toast state below for visuals
  const el = document.createElement("div");
  el.textContent = message;
  el.style.position = "fixed";
  el.style.right = "20px";
  el.style.bottom = "20px";
  el.style.background = "rgba(0,0,0,0.85)";
  el.style.color = "white";
  el.style.padding = "10px 14px";
  el.style.borderRadius = "8px";
  el.style.zIndex = "9999";
  el.style.fontSize = "13px";
  document.body.appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity 300ms";
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 300);
  }, duration);
}

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    notify("Copied to clipboard ✓");
  } catch {
    notify("Copy failed — use manual copy");
  }
}

function openNewTab(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

function randomUnsplash(query = "ai") {
  // opens a random unsplash image (not an API call, just a URL)
  const url = `https://source.unsplash.com/800x500/?${encodeURIComponent(query)}`;
  openNewTab(url);
}

function speechSpeak(text: string) {
  if (!("speechSynthesis" in window)) {
    notify("SpeechSynthesis not supported in this browser");
    return;
  }
  const u = new SpeechSynthesisUtterance(text);
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

function simulateFetch(name: string, ms = 1200) {
  notify(`${name}: starting...`);
  return new Promise<string>((res) => {
    setTimeout(() => {
      res(`${name}: result ready (simulated)`);
      notify(`${name}: result ready`);
    }, ms);
  });
}

function downloadFile(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  notify(`Downloaded ${filename}`);
}

function cleanCSV(csv: string) {
  // tiny demo cleanser
  return csv
    .split("\n")
    .map((r) => r.replace(/\s*,\s*/g, ",").replace(/,+/g, ",").trim())
    .filter(Boolean)
    .join("\n");
}

function summarize(text: string, maxWords = 14) {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(" ") + " ...";
}

function refactorCodeSimple(code: string) {
  // simple demo: indent + uppercase keywords (very naive)
  return code
    .split("\n")
    .map((ln) => ln.trim())
    .map((ln) => ln.replace(/\b(function|const|let|var|return|if|else)\b/gi, (m) => m.toUpperCase()))
    .join("\n  ");
}

function evaluateExpression(expr: string) {
  try {
    // very small sandboxed eval using Function (still risky - for demo only)
    // NOTE: do NOT use unsafe eval in production.
    // Here it's intentionally minimal for demonstration.
    // wrap in Function to avoid access to closure scope
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${expr})`);
    // type cast to any
    // @ts-ignore
    return fn();
  } catch (e) {
    return `Error: ${String(e)}`;
  }
}

/* -------------------- Core Helpers for UI -------------------- */

const ALL_CATEGORIES: Category[] = [
  "Text",
  "Vision",
  "Audio",
  "Code",
  "Data",
  "Productivity",
  "Video",
  "Utility",
];

/* -------------------- Create 50 Tools -------------------- */

/**
 * We'll use helper functions above, and create 50 realistic sample tools.
 * Each tool will have a run() that either:
 * - opens a demo page
 * - shows a simulated result via notify/alert
 * - creates a download
 * - copies something
 * - uses speech synthesis
 * - opens an image/video
 * - demonstrates a small in-browser transformation
 */

const makeTools = (favoritesSetRef?: { current: Set<string> }) => {
  const now = Date.now();

  const tools: Tool[] = [
    {
      id: "ai-text-summarizer",
      name: "SummarizePro",
      short: "Article & notes summarizer",
      desc: "One-click summarization for long articles and meeting notes.",
      category: "Text",
      tags: ["summary", "nlp", "productivity"],
      url: "https://example.com/summarize",
      run: () => {
        const sample =
          "OpenAI's recent releases have shown the power of large language models to transform tasks such as summarization, translation, and content generation.";
        const s = summarize(sample, 12);
        alert("Summary:\n\n" + s);
      },
      featured: true,
    },

    {
      id: "ai-image-gen-1",
      name: "ImageForge",
      short: "Text → Image generation",
      desc: "Generate styled images from prompts using multiple models.",
      category: "Vision",
      tags: ["image", "generation"],
      url: "https://example.com/imageforge",
      run: () => randomUnsplash("ai art"),
      featured: true,
      premium: true,
    },

    {
      id: "ai-voice-tts",
      name: "VoiceCraft",
      short: "Text-to-speech studio",
      desc: "Studio-quality TTS voices with SSML support.",
      category: "Audio",
      tags: ["tts", "voice"],
      url: "https://example.com/voicecraft",
      run: () => speechSpeak("Welcome to VoiceCraft — this is a demo of text to speech."),
    },

    {
      id: "ai-code-assist",
      name: "CodeMate",
      short: "AI coding assistant",
      desc: "Auto-complete, refactor, and generate tests for your code.",
      category: "Code",
      tags: ["devtools"],
      url: "https://example.com/codemate",
      run: () => {
        const code = `function greet(name){console.log('hello '+name)}`;
        const out = refactorCodeSimple(code);
        alert("Refactored code:\n\n" + out);
      },
      featured: true,
    },

    {
      id: "ai-data-cleanser",
      name: "DataCleanse",
      short: "CSV / JSON cleaner",
      desc: "Automatic cleaning and normalization of tabular data.",
      category: "Data",
      tags: ["csv", "clean"],
      url: "https://example.com/datacleanse",
      run: () => {
        const dirty = "name,,age,,city\nAlice,,30,,Lahore\nBob,,25,,Karachi";
        const cleaned = cleanCSV(dirty);
        alert("Cleaned CSV:\n\n" + cleaned);
      },
    },

    {
      id: "ai-video-summarizer",
      name: "ClipInsight",
      short: "Video summarization",
      desc: "Extract highlights and chapter points from long videos.",
      category: "Video",
      tags: ["video", "summary"],
      url: "https://example.com/clipinsight",
      run: () => {
        simulateFetch("ClipInsight (video summarizer)").then((r) => alert(r));
      },
    },

    {
      id: "ai-ocr",
      name: "TextScan",
      short: "Image OCR",
      desc: "Extract text from images and PDFs quickly.",
      category: "Vision",
      tags: ["ocr", "vision"],
      url: "https://example.com/textscan",
      run: () => {
        notify("OCR simulated — extracted text copied to clipboard");
        copyToClipboard("Simulated extracted text from image");
      },
    },

    {
      id: "ai-style-transfer",
      name: "StyleWeave",
      short: "Style transfer for images",
      desc: "Apply painting/photographic styles to images.",
      category: "Vision",
      tags: ["style", "image"],
      url: "https://example.com/styleweave",
      run: () => randomUnsplash("painting portrait"),
    },

    {
      id: "ai-speech-to-text",
      name: "HearMe",
      short: "Speech → text",
      desc: "Transcribe recorded or live audio to text.",
      category: "Audio",
      tags: ["stt", "transcribe"],
      url: "https://example.com/hearme",
      run: () => simulateFetch("HearMe (transcription)").then((r) => alert(r)),
    },

    {
      id: "ai-prompt-buddy",
      name: "PromptBrew",
      short: "Prompt craft & optimization",
      desc: "Tune prompts for different models and tasks.",
      category: "Productivity",
      tags: ["prompt", "tooling"],
      url: "https://example.com/promptbrew",
      run: () => {
        const suggestion = "Best prompt: 'Summarize the article in 3 bullet points'.";
        copyToClipboard(suggestion);
        notify("Suggested prompt copied ✓");
      },
    },

    // 11-20
    {
      id: "ai-concept-map",
      name: "MindMap AI",
      short: "Generate mind maps",
      desc: "Create mind maps from idea lists automatically.",
      category: "Productivity",
      tags: ["mindmap"],
      url: "https://example.com/mindmapai",
      run: () => {
        openNewTab("https://source.unsplash.com/900x600/?mindmap");
      },
    },

    {
      id: "ai-ux-copy",
      name: "CopyGen",
      short: "Marketing & UX copy",
      desc: "Generate headlines, CTAs, and product copy.",
      category: "Text",
      tags: ["copy", "marketing"],
      url: "https://example.com/copygen",
      run: () =>
        simulateFetch("CopyGen").then((r) =>
          alert("CopyGen result:\n\n" + "Strong headline: Transform your team's workflow — " + r)
        ),
    },

    {
      id: "ai-translate",
      name: "Polyglot",
      short: "Fast translation",
      desc: "Translate text between 100+ languages.",
      category: "Text",
      tags: ["translate"],
      url: "https://example.com/polyglot",
      run: () => {
        const en = "Hello world. This is a demo translation.";
        const fake = "سلام دنیا — (simulated translation)";
        alert(`Original:\n${en}\n\nTranslated:\n${fake}`);
      },
    },

    {
      id: "ai-extract-entities",
      name: "EntityX",
      short: "Entity extraction",
      desc: "Extract named entities from documents.",
      category: "Text",
      tags: ["nlp"],
      url: "https://example.com/entityx",
      run: () => simulateFetch("EntityX").then((r) => alert(r)),
    },

    {
      id: "ai-data-viz",
      name: "Vizly",
      short: "Auto charts from data",
      desc: "Create charts from datasets automatically.",
      category: "Data",
      tags: ["charts", "viz"],
      url: "https://example.com/vizly",
      run: () => {
        const csv = "x,y\n1,10\n2,20\n3,15";
        downloadFile("sample-data.csv", csv, "text/csv");
      },
    },

    {
      id: "ai-code-linter",
      name: "LintAI",
      short: "Automated lint & style fixes",
      desc: "Lint code and suggest fixes automatically.",
      category: "Code",
      tags: ["lint"],
      url: "https://example.com/lintai",
      run: () =>
        alert(
          "LintAI: Found 2 style issues. Suggested fix: Use const instead of var. (Demo result)"
        ),
    },

    {
      id: "ai-idea-gen",
      name: "Ideator",
      short: "Idea generation",
      desc: "Generate product, content, and marketing ideas.",
      category: "Productivity",
      tags: ["ideation"],
      url: "https://example.com/ideator",
      run: () => {
        const idea = "AI-powered study assistant that generates quizzes from notes.";
        copyToClipboard(idea);
      },
    },

    {
      id: "ai-voice-clone",
      name: "CloneVoice",
      short: "Voice cloning demo",
      desc: "Create synthetic voices from short samples.",
      category: "Audio",
      tags: ["voice", "clone"],
      url: "https://example.com/clonevoice",
      run: () => speechSpeak("This demonstrates a cloned voice (simulated)."),
      premium: true,
    },

    {
      id: "ai-knowledge-search",
      name: "KnowledgeBase",
      short: "Semantic search",
      desc: "Search across your docs using embeddings.",
      category: "Text",
      tags: ["search"],
      url: "https://example.com/knowledgebase",
      run: () => simulateFetch("KnowledgeBase search").then((r) => alert(r)),
    },

    {
      id: "ai-gan-image",
      name: "GAN Lab",
      short: "GAN-based imagery",
      desc: "Explore Generative Adversarial Network outputs.",
      category: "Vision",
      tags: ["gan"],
      url: "https://example.com/ganlab",
      run: () => randomUnsplash("abstract art"),
    },

    // 21-30
    {
      id: "ai-sentiment",
      name: "MoodMeter",
      short: "Sentiment & tone analysis",
      desc: "Detect sentiment and tone in messages or reviews.",
      category: "Text",
      tags: ["sentiment"],
      url: "https://example.com/moodmeter",
      run: () => {
        const sample = "I love the product but the shipping was slow.";
        alert("Sentiment: Mixed / Positive (demo)\n\n" + sample);
      },
    },

    {
      id: "ai-image-edit",
      name: "PixelFix",
      short: "Image editing",
      desc: "Remove backgrounds, improve photos, and more.",
      category: "Vision",
      tags: ["editor"],
      url: "https://example.com/pixelfix",
      run: () => randomUnsplash("photo editing"),
    },

    {
      id: "ai-subtitle",
      name: "SubtitleGen",
      short: "Auto subtitles for video",
      desc: "Generate subtitles and SRT files for videos.",
      category: "Video",
      tags: ["subtitle"],
      url: "https://example.com/subtitlegen",
      run: () => {
        const srt = "1\n00:00:00,000 --> 00:00:03,000\nHello world\n";
        downloadFile("demo.srt", srt, "text/plain");
      },
    },

    {
      id: "ai-knowledge-graph",
      name: "GraphIQ",
      short: "Build knowledge graphs",
      desc: "Create relationship graphs from structured/unstructured data.",
      category: "Data",
      tags: ["graph"],
      url: "https://example.com/graphiq",
      run: () => simulateFetch("GraphIQ").then((r) => alert(r)),
    },

    {
      id: "ai-style-guide",
      name: "BrandTone",
      short: "Brand voice & style",
      desc: "Generate brand tone guidelines and sample copy.",
      category: "Productivity",
      tags: ["brand"],
      url: "https://example.com/brandtone",
      run: () => {
        const sample = "Brand voice: Confident, clear, warm.";
        copyToClipboard(sample);
      },
    },

    {
      id: "ai-code-testgen",
      name: "TestForge",
      short: "Auto unit test generator",
      desc: "Generate unit tests from function signatures.",
      category: "Code",
      tags: ["tests"],
      url: "https://example.com/testforge",
      run: () => simulateFetch("TestForge").then((r) => alert(r)),
    },

    {
      id: "ai-dataset-maker",
      name: "DataSynth",
      short: "Synthetic data generation",
      desc: "Create synthetic datasets for training and testing.",
      category: "Data",
      tags: ["synth"],
      url: "https://example.com/datasynth",
      run: () => {
        const csv = "id,value\n1,10\n2,20\n3,30";
        downloadFile("synth.csv", csv, "text/csv");
      },
      premium: true,
    },

    {
      id: "ai-privacy-scan",
      name: "Privy",
      short: "PII detection & redaction",
      desc: "Detect personal data and redact it automatically.",
      category: "Utility",
      tags: ["privacy"],
      url: "https://example.com/privy",
      run: () => simulateFetch("Privy scan").then((r) => alert(r)),
    },

    {
      id: "ai-pdf-summarize",
      name: "DocDigest",
      short: "PDF summarizer",
      desc: "Upload PDFs and receive concise summaries.",
      category: "Text",
      tags: ["pdf"],
      url: "https://example.com/docdigest",
      run: () => alert("DocDigest: Upload demo not available in this sandbox — simulated result."),
    },

    {
      id: "ai-image-search",
      name: "VisualSearch",
      short: "Search by image",
      desc: "Find similar images and reverse search.",
      category: "Vision",
      tags: ["search"],
      url: "https://example.com/visualsearch",
      run: () => randomUnsplash("search"),
    },

    // 31-40
    {
      id: "ai-presentation",
      name: "SlideGen",
      short: "Auto slide deck generation",
      desc: "Create professional slides from a short brief.",
      category: "Productivity",
      tags: ["slides"],
      url: "https://example.com/slidegen",
      run: () => {
        const ppt = "Demo slides content - replace with real PPT generate call";
        downloadFile("presentation.txt", ppt, "text/plain"); // demo as text file
      },
    },

    {
      id: "ai-interview-coach",
      name: "CoachAI",
      short: "Interview practice & feedback",
      desc: "Practice mock interviews and get improvement points.",
      category: "Productivity",
      tags: ["coach"],
      url: "https://example.com/coachai",
      run: () => speechSpeak("This is Coach AI. Tell me about yourself and I will provide feedback."),
    },

    {
      id: "ai-translation-docs",
      name: "DocTranslate",
      short: "Translate documents at scale",
      desc: "Batch translate documents with formatting preserved.",
      category: "Text",
      tags: ["translate"],
      url: "https://example.com/doctranslate",
      run: () => simulateFetch("DocTranslate").then((r) => alert(r)),
    },

    {
      id: "ai-legal-summarizer",
      name: "LegalLite",
      short: "Legal document helper",
      desc: "Summarize clauses and highlight risks.",
      category: "Text",
      tags: ["legal"],
      url: "https://example.com/legallite",
      run: () => alert("LegalLite: Summarized - clause 1: example risk. (demo)"),
    },

    {
      id: "ai-resume-tuner",
      name: "HireBoost",
      short: "Resume & cover letter tuning",
      desc: "Optimize resumes to match job descriptions.",
      category: "Productivity",
      tags: ["resume"],
      url: "https://example.com/hireboost",
      run: () => {
        const sample = "Improved bullet: Increased sales by 40% through targeted campaigns.";
        copyToClipboard(sample);
      },
    },

    {
      id: "ai-web-scraper",
      name: "ScrapeSense",
      short: "Smart web scraping",
      desc: "Crawl and extract data using smart selectors.",
      category: "Utility",
      tags: ["scrape"],
      url: "https://example.com/scrapesense",
      run: () => simulateFetch("ScrapeSense").then((r) => alert(r)),
    },

    {
      id: "ai-image-caption",
      name: "CaptionIt",
      short: "Auto image captioning",
      desc: "Generate descriptions and captions for images.",
      category: "Vision",
      tags: ["caption"],
      url: "https://example.com/captionit",
      run: () => {
        const cap = "A person working on a laptop in a modern office (demo).";
        alert("Caption: " + cap);
      },
    },

    {
      id: "ai-opengraph",
      name: "MetaCard",
      short: "OpenGraph & social previews",
      desc: "Auto-generate OG images and meta text.",
      category: "Productivity",
      tags: ["og"],
      url: "https://example.com/metacard",
      run: () => randomUnsplash("social card"),
    },

    // 41-50
    {
      id: "ai-voice-translate",
      name: "LiveTranslate",
      short: "Real-time voice translation",
      desc: "Listen and translate speech between languages (demo).",
      category: "Audio",
      tags: ["translate", "speech"],
      url: "https://example.com/livetranslate",
      run: () => speechSpeak("This is a demo of Live Translate. (simulated)"),
    },

    {
      id: "ai-anomaly",
      name: "Anomalyzer",
      short: "Anomaly detection",
      desc: "Find anomalies in time series and logs.",
      category: "Data",
      tags: ["anomaly"],
      url: "https://example.com/anomalyzer",
      run: () => simulateFetch("Anomalyzer").then((r) => alert(r)),
    },

    {
      id: "ai-contract-gen",
      name: "ContractGen",
      short: "Generate simple contracts",
      desc: "Create basic NDAs, contracts, and agreements.",
      category: "Text",
      tags: ["contracts"],
      url: "https://example.com/contractgen",
      run: () => {
        const contract = "NDA (demo): Party A and Party B agree ...";
        downloadFile("nda-demo.txt", contract);
      },
    },

    {
      id: "ai-ux-test",
      name: "UXProbe",
      short: "User testing insights",
      desc: "Generate usability insights and suggestions from recordings.",
      category: "Productivity",
      tags: ["ux"],
      url: "https://example.com/uxprobe",
      run: () => simulateFetch("UXProbe").then((r) => alert(r)),
    },

    {
      id: "ai-llm-tuner",
      name: "TuneLab",
      short: "Fine-tune assistant",
      desc: "Helpers for fine-tuning model prompts & datasets (demo).",
      category: "Utility",
      tags: ["tuning"],
      url: "https://example.com/tunelab",
      run: () => alert("TuneLab: training job simulated — check dashboard (demo)."),
    },

    {
      id: "ai-email-gen",
      name: "MailSmith",
      short: "AI email composer",
      desc: "Generate professional emails and follow-ups.",
      category: "Productivity",
      tags: ["email"],
      url: "https://example.com/mailsmith",
      run: () =>
        simulateFetch("MailSmith").then((r) =>
          alert("MailSmith generated email:\n\n" + "Hi there,\nThanks for reaching out... (demo)")
        ),
    },

    {
      id: "ai-code-runner",
      name: "SandboxRun",
      short: "Run code safely (demo)",
      desc: "Execute small snippets in a sandboxed environment.",
      category: "Code",
      tags: ["run"],
      url: "https://example.com/sandboxrun",
      run: () => {
        const expr = "2 + 2 * 3";
        const val = evaluateExpression(expr);
        alert(`${expr} = ${String(val)}`);
      },
    },

    {
      id: "ai-ux-heatmap",
      name: "Heatly",
      short: "Visualize user clicks",
      desc: "Heatmaps & interaction maps for websites.",
      category: "Productivity",
      tags: ["heatmap"],
      url: "https://example.com/heatly",
      run: () => randomUnsplash("heatmap"),
    },

    {
      id: "ai-sql-gen",
      name: "SQLGen",
      short: "Convert natural language → SQL",
      desc: "Generate SQL queries from your questions.",
      category: "Data",
      tags: ["sql"],
      url: "https://example.com/sqlgen",
      run: () => {
        const nl = "Show top 5 customers by revenue";
        const sql = "SELECT customer_id, SUM(amount) as revenue FROM orders GROUP BY customer_id ORDER BY revenue DESC LIMIT 5;";
        alert(`NL: ${nl}\n\nSQL:\n${sql}`);
      },
    },

    {
      id: "ai-asset-manager",
      name: "AssetAI",
      short: "Manage images & media",
      desc: "Index, tag, and manage media assets with AI.",
      category: "Utility",
      tags: ["assets"],
      url: "https://example.com/assetai",
      run: () => simulateFetch("AssetAI").then((r) => alert(r)),
    },

    {
      id: "ai-karma",
      name: "RetroBot",
      short: "Team retrospectives",
      desc: "Auto-generate retro notes and action items from messages.",
      category: "Productivity",
      tags: ["retro"],
      url: "https://example.com/retrobot",
      run: () => {
        const notes = "Action: Improve CI pipeline";
        copyToClipboard(notes);
      },
    },

    {
      id: "ai-qna",
      name: "Answerly",
      short: "Q&A for docs & websites",
      desc: "Ask questions and get answers from your site content.",
      category: "Text",
      tags: ["qa"],
      url: "https://example.com/answerly",
      run: () => simulateFetch("Answerly").then((r) => alert(r)),
    },
  ];

  // Optionally toggle favoritesSetRef (used to mark favorites when created)
  if (favoritesSetRef) {
    tools.forEach((t) => {
      if (favoritesSetRef.current.has(t.id)) {
        // no-op - we just keep IDs consistent
      }
    });
  }

  return tools;
};

/* -------------------- React Page -------------------- */

export default function Page() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<"All" | Category | "Featured">("All");
  const [showOnlyFree, setShowOnlyFree] = useState(false); // demo toggle
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const favRef = useMemo(() => ({ current: new Set<string>() }), []);
  const [selected, setSelected] = useState<Tool | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [tools, setTools] = useState<Tool[]>([]);

  useEffect(() => {
    // load favorites from localStorage
    try {
      const raw = localStorage.getItem("ai_tools_favs_v1");
      if (raw) {
        const arr = JSON.parse(raw) as string[];
        const s = new Set(arr);
        setFavorites(s);
        favRef.current = s;
      }
    } catch {
      // ignore
    }

    // build tools (pass favRef so tools can reference)
    const built = makeTools(favRef);
    setTools(built);
  }, []); // once

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 2200);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const categories = useMemo(() => ["All", "Featured", ...ALL_CATEGORIES] as const, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((t) => {
      if (cat === "Featured" && !t.featured) return false;
      if (cat !== "All" && cat !== "Featured" && t.category !== cat) return false;
      if (showOnlyFree && t.premium) return false;
      if (!q) return true;
      const hay = (t.name + " " + (t.short || "") + " " + (t.desc || "") + " " + (t.tags || []).join(" ")).toLowerCase();
      return hay.includes(q);
    });
  }, [tools, query, cat, showOnlyFree]);

  function toggleFavorite(id: string) {
    const next = new Set(favorites);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setFavorites(next);
    favRef.current = next;
    localStorage.setItem("ai_tools_favs_v1", JSON.stringify(Array.from(next)));
    setToast(next.has(id) ? "Added to favorites" : "Removed from favorites");
  }

  function runTool(tool: Tool) {
    try {
      if (tool.run) {
        // run and also show a small toast
        tool.run();
        setToast(`${tool.name} — action executed`);
      } else {
        notify(`${tool.name} has no run() action (open instead)`);
        if (tool.url) openNewTab(tool.url);
      }
    } catch (e) {
      notify("Error running tool: " + String(e));
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-[#050507] to-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* HERO */}
        <section className="rounded-3xl p-8 bg-gradient-to-r from-[#0f172a] to-[#071025] shadow-2xl mb-8 border border-neutral-800 overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                <span className="inline-block mr-3 rounded-xl px-3 py-1 bg-amber-400 text-black font-semibold">AI</span>
                Tools Hub
              </h1>
              <p className="mt-2 text-slate-300 max-w-2xl">
                Discover, demo, and manage AI tools — curated for teams and creators. Try demos, copy prompts, and
                launch tools instantly.
              </p>

              <div className="mt-4 flex gap-3 flex-wrap">
                <button
                  onClick={() => {
                    setCat("Featured");
                    setToast("Showing featured tools");
                  }}
                  className="px-4 py-2 rounded-lg bg-amber-500 text-black font-semibold"
                >
                  Explore Featured
                </button>

                <button
                  onClick={() => {
                    setQuery("");
                    setCat("All");
                    setToast("Reset filters");
                  }}
                  className="px-4 py-2 rounded-lg border border-neutral-700"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="flex-1">
              {/* Search & Filters */}
              <div className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-4 shadow-inner">
                <div className="flex gap-3">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search tools, tags, or descriptions..."
                    className="flex-1 bg-transparent outline-none px-4 py-3 rounded-lg border border-neutral-800"
                  />
                  <select
                    value={cat}
                    onChange={(e) => setCat(e.target.value as any)}
                    className="rounded-lg px-3 py-2 bg-transparent border border-neutral-800"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c as string}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => setShowOnlyFree((s) => !s)}
                    className={`px-3 py-2 rounded-lg border ${showOnlyFree ? "bg-emerald-600 text-black" : ""}`}
                    title="Toggle only free (demo) tools"
                  >
                    {showOnlyFree ? "Free only" : "All"}
                  </button>
                </div>

                <div className="mt-3 text-sm text-slate-400 flex items-center gap-3">
                  <div>{filtered.length} tools</div>
                  <div className="opacity-60">•</div>
                  <div>Favorites: {favorites.size}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LAYOUT: Sidebar + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* SIDEBAR */}
          <aside className="lg:col-span-1 bg-neutral-900/40 p-4 rounded-xl border border-neutral-800 h-fit">
            <h3 className="font-semibold mb-2">Categories</h3>
            <ul className="space-y-2 text-sm">
              {ALL_CATEGORIES.map((c) => (
                <li key={c}>
                  <button
                    className={`w-full text-left px-3 py-2 rounded-lg ${cat === c ? "bg-amber-500 text-black" : "hover:bg-neutral-800"}`}
                    onClick={() => setCat(c)}
                  >
                    {c}
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <h4 className="font-semibold mb-2">Filters</h4>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={showOnlyFree}
                  onChange={() => setShowOnlyFree((s) => !s)}
                  className="accent-amber-400"
                />
                Show Free (demo)
              </label>
            </div>

            <div className="mt-6 text-sm opacity-80">
              <div className="font-medium">Favorites</div>
              <div className="mt-2 space-y-1">
                {Array.from(favorites).length === 0 && <div className="text-xs opacity-60">No favorites yet</div>}
                {Array.from(favorites).slice(0, 6).map((id) => {
                  const t = tools.find((x) => x.id === id);
                  return (
                    <div key={id} className="flex items-center justify-between">
                      <div>{t?.name ?? id}</div>
                      <div className="text-xs opacity-60">{t?.category}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* GRID */}
          <section className="lg:col-span-4">
            {/* Featured strip */}
            <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tools
                .filter((t) => t.featured)
                .slice(0, 2)
                .map((t) => (
                  <div key={t.id} className="p-4 rounded-xl bg-gradient-to-r from-neutral-800/40 to-neutral-900/40 border border-neutral-800 flex items-center justify-between">
                    <div>
                      <div className="text-sm opacity-80">{t.category}</div>
                      <div className="font-semibold text-lg">{t.name}</div>
                      <div className="text-xs opacity-70 mt-1">{t.short}</div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => runTool(t)} className="px-3 py-2 rounded-md bg-emerald-500 text-black font-medium">Run</button>
                      <button onClick={() => openNewTab(t.url ?? "#")} className="px-3 py-2 rounded-md border">Open</button>
                    </div>
                  </div>
                ))}
            </div>

            {/* Tools grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((tool) => (
                <article key={tool.id} className="rounded-2xl p-4 border border-neutral-800 bg-neutral-900/40 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs opacity-70">{tool.category}</div>
                      <h3 className="font-semibold text-lg">{tool.name}</h3>
                      <p className="text-sm opacity-70 mt-1">{tool.short}</p>
                      {tool.tags && <div className="mt-3 flex gap-2 flex-wrap">
                        {tool.tags.slice(0,3).map((tg)=> <span key={tg} className="text-xs px-2 py-1 rounded-full bg-neutral-800/40">#{tg}</span>)}
                      </div>}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <button onClick={() => toggleFavorite(tool.id)} className={`px-2 py-1 rounded-md text-sm ${favorites.has(tool.id) ? "bg-amber-400 text-black" : "border border-neutral-700"}`}>
                        {favorites.has(tool.id) ? "★ Fav" : "☆ Fav"}
                      </button>

                      <div className="text-xs opacity-60">{tool.premium ? "Premium" : "Demo"}</div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2 flex-wrap">
                    <button onClick={() => runTool(tool)} className="flex-1 px-3 py-2 rounded-md bg-emerald-500 text-black font-medium">Run</button>
                    <button onClick={() => openNewTab(tool.url ?? "#")} className="px-3 py-2 rounded-md border">Open</button>
                    <button onClick={() => setSelected(tool)} className="px-3 py-2 rounded-md border">Details</button>
                  </div>
                </article>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="mt-6 p-6 bg-neutral-900/40 border border-neutral-800 rounded-xl text-center">
                No tools match your search or filters.
              </div>
            )}
          </section>
        </div>

        {/* FOOTER */}
        <footer className="mt-10 text-sm opacity-70">
          Built for demo: replace sample tools and run() logic with your real APIs and integrations.
        </footer>
      </div>

      {/* DETAILS MODAL */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/70" onClick={() => setSelected(null)} />
          <div className="relative max-w-2xl w-full bg-neutral-900 rounded-2xl p-6 border border-neutral-800">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">{selected.name}</h2>
                <p className="mt-2 opacity-80">{selected.desc ?? selected.short}</p>
                <div className="mt-3 text-xs opacity-70">Category: {selected.category} • Tags: {(selected.tags || []).join(", ")}</div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <button onClick={() => setSelected(null)} className="px-3 py-1 border rounded-md">Close</button>
                <button onClick={() => runTool(selected)} className="px-3 py-1 bg-emerald-500 text-black rounded-md">Run</button>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button onClick={() => openNewTab(selected.url ?? "#")} className="px-3 py-2 rounded-md border">Open Link</button>
              <button onClick={() => copyToClipboard(selected.id)} className="px-3 py-2 rounded-md border">Copy ID</button>
            </div>
          </div>
        </div>
      )}

      {/* Small React-style toast */}
      {toast && (
        <div className="fixed right-6 top-6 z-50">
          <div className="px-4 py-2 rounded-md bg-black/80 border border-neutral-700">
            {toast}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-16 py-6 text-center border-t border-gray-800 text-gray-400">
        <p className="text-sm">Created by <span className="text-yellow-400 font-semibold">M.F Ch</span></p>
      </footer>
    </main>
  );
}