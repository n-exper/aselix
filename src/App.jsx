import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Search, Bookmark, Gem, X, ExternalLink, Plus, Copy, Check, Camera, Briefcase, Code2, Globe, RotateCcw, ChevronDown, CornerDownRight } from "lucide-react";

/* ---------- DATA ---------- */
const FM = "Foundation Models", EN = "Engineering, Simulation & 3D", ST = "Students, Science & Research", CA = "Code, DevOps & Architecture",
  EO = "Enterprise, Automation & Ops", DV = "Design, Visual & Brand", VA = "Video, Audio & Spatial Media";
const DOMAINS = ["All Systems", FM, EN, ST, CA, EO, DV, VA];
const ROLE_MAP = { E: "Engineers", S: "Students", N: "Enterprise", C: "Creators" };
const PRICE = { f: "Free", m: "Freemium", p: "Paid / Enterprise" };
const ROLES = ["All Roles", "Engineers", "Students", "Enterprise", "Creators"];
const GEMS = ["ntop", "physicsx", "monolith-ai", "zoo", "consensus", "elicit", "connected-papers", "researchrabbit", "mathpix", "anara", "tabnine", "coderabbit", "n8n", "hebbia", "glean", "harvey-ai", "clay", "dust", "dify", "langfuse", "recraft-ai", "magnific-ai", "khroma", "descript"];
const PAGE = 24;
const THEMES = [
  { name: "Quantum Cyan", hex: "#00F0FF", a: "0,240,255", s: "56,189,248" },
  { name: "Arctic Violet", hex: "#818CF8", a: "129,140,248", s: "167,139,250" },
  { name: "Emerald Matrix", hex: "#10B981", a: "16,185,129", s: "52,211,153" },
];
const E = (name, domain, subFunction, roles, price, brandColor, monogram, summary, uses, io, url, subs) => {
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const [input, engine, output] = io.split(">");
  return { id, name, domain, subFunction, roles: roles.split("").map((r) => ROLE_MAP[r]), pricing: PRICE[price], isHiddenGem: GEMS.includes(id), brandColor, monogram, summary,
    useCases: uses.split(";"), ioFlow: { input, engine, output }, url,
    subSystems: subs.split("~").map((s) => { const [n, r, d] = s.split("|"); return { name: n, role: r, detail: d }; }) };
};

const TOOLS = [
  E("Claude", FM, "Frontier assistant", "ESNC", "m", "#E8845C", "Cl", "Anthropic's assistant family for deep reasoning, coding and team knowledge work.", "Review a long contract set;Refactor a repository with Claude Code;Draft a research synthesis", "Documents, code and questions>Transformer LLM with long context and tool use>Cited analysis, code diffs and artifacts", "https://claude.ai",
    "Claude Opus|Deep reasoning|Deepest tier for complex architecture and research synthesis~Claude Sonnet|Frontier workhorse|Fast intelligence for coding and production workflows~Claude Haiku|Low latency|Real-time classification and high-volume pipelines~Claude Code|Agentic CLI|Terminal agent that plans, edits and tests whole repositories~Claude Cowork & Projects|Team workspace|Shared knowledge bases plus Artifacts live sandboxes"),
  E("OpenAI", FM, "Frontier assistant", "ESNC", "m", "#10A37F", "Oa", "The ChatGPT ecosystem spanning multimodal chat, reasoning models, agents and video.", "Solve hard STEM problems with o3;Delegate research to Deep Research;Iterate code in Canvas", "Text, voice, images and files>Multimodal and reasoning model families>Answers, reports, code and media", "https://chatgpt.com",
    "GPT-4o|Multimodal core|Real-time voice, vision and unified reasoning~o3 / o3-mini|Reasoning series|Deliberate chain-of-thought for STEM, math and logic~Deep Research|Research agent|Multi-step web synthesis into reports~Operator|Browser agent|Executes tasks in a web browser~Codex / Canvas|Coding workspace|Software agent plus an interactive code and document editor~Sora|Video model|Physics-aware cinematic video generation"),
  E("Google Gemini", FM, "Frontier assistant", "ESNC", "m", "#6D7CFF", "Ge", "Google's multimodal model family with very long context and grounded research tools.", "Load a whole codebase into context;Summarize hours of video;Study from sources in NotebookLM", "Text, code, images, audio and video>Long-context multimodal models>Analysis, reports and generated media", "https://gemini.google.com",
    "Gemini Pro & Ultra|Long-context models|Million-token context for codebases, books and video~Gemini Flash|Fast multimodal|High-throughput low-latency inference~Deep Research|Research planner|Iterative planning with cited reports~NotebookLM|Grounded synthesis|Source-bound answers and Audio Overviews~Veo & Imagen|Media models|HD video and photorealistic images"),
  E("Grok", FM, "Frontier assistant", "ESC", "m", "#C7D2E0", "Gk", "xAI's assistant with direct access to the live X data stream.", "Track breaking topics;Analyze public sentiment;Generate quick visuals", "Questions and live X posts>Reasoning LLM with real-time retrieval>Current-events answers and images", "https://grok.com",
    "Grok Reasoning|Reasoning models|Step-by-step analysis and coding~Live X Data Stream|Real-time feed|Current posts for breaking topics~Aurora|Image engine|Image generation inside Grok"),
  E("Perplexity", FM, "Answer engine", "SN", "m", "#22B8CF", "Pp", "Answer engine that searches the live web and cites every claim.", "Scope a market quickly;Fact-check with sources;Search internal files in Enterprise Pro", "Questions>Retrieval plus LLM synthesis>Cited answers and reports", "https://www.perplexity.ai",
    "Sonar|Search models|Real-time retrieval with inline citations~Deep Research|Report mode|Many searches compiled into a report~Enterprise Pro Search|Internal search|Searches company files together with the web"),
  E("DeepSeek", FM, "Open reasoning models", "ESNC", "f", "#4D6BFE", "Ds", "Chinese lab known for efficient reasoning and mixture-of-experts models.", "Solve math and logic problems;Generate and repair code;Self-host an open model", "Prompts and code>Mixture-of-experts and reasoning LLMs>Reasoned answers and code", "https://www.deepseek.com",
    "DeepSeek-R1|Reasoning model|Chain-of-thought for math and code~DeepSeek-V3|MoE base model|Efficient general-purpose mixture-of-experts model~DeepSeek-Coder|Code model|Code generation and completion"),
  E("Mistral AI", FM, "Open and hosted models", "ENC", "m", "#FA7A2A", "Mi", "European lab offering strong multilingual and code models plus a chat assistant.", "Build multilingual assistants;Generate code with Codestral;Read documents with Pixtral", "Text, code and images>Mistral model family>Answers, code and extractions", "https://mistral.ai",
    "Mistral Large|Flagship model|Strong multilingual reasoning~Codestral|Code model|Fast code generation across languages~Pixtral|Vision model|Image and document understanding~Le Chat|Assistant|Chat with search and tools"),
  E("Meta Llama", FM, "Open-weight models", "ENC", "f", "#3B82F6", "Ll", "Open-weight model family and assistant from Meta.", "Self-host private models;Fine-tune for a domain;Segment objects with SAM 2", "Text, code and images>Open-weight LLMs and vision models>Local inference and fine-tunes", "https://www.llama.com",
    "Llama Open Weights|Model family|Downloadable models for self-hosting~Meta AI Assistant|Assistant|Chat across Meta apps~Code Llama|Code model|Code-specialized Llama variants~SAM 2|Segmentation|Promptable object segmentation in images and video"),
  E("Cohere", FM, "Enterprise RAG models", "EN", "p", "#39D3A8", "Co", "Enterprise language models built for retrieval and grounded generation.", "Build enterprise search;Rerank retrieval results;Embed multilingual content", "Documents and queries>Command, Embed and Rerank models>Grounded answers and ranked results", "https://cohere.com",
    "Command R+|Enterprise LLM|Tool use and grounded generation~Embed|Embeddings|Multilingual semantic vectors~Rerank|Reranker|Reorders retrieval results for RAG"),
  E("Qwen", FM, "Open and hosted models", "ENC", "f", "#7C5CFF", "Qw", "Alibaba Cloud's model family covering language, code and vision.", "Generate code;Read images and documents;Run open models locally", "Text, code and images>Qwen LLM and vision-language models>Answers, code and extractions", "https://qwen.ai",
    "Qwen-Max|Flagship model|Large general-purpose model~Qwen-Coder|Code model|Code generation and repair~Qwen-VL|Vision-language|Image and document understanding"),

  E("nTop", EN, "Generative engineering", "E", "p", "#00F0FF", "nT", "Computational design platform that builds high-performance parts from rules and fields.", "Lattice-optimize printed parts;Automate repeatable design workflows;Tune geometry against loads", "Requirements and load cases>Implicit modeling engine>Manufacturable geometry", "https://ntop.com",
    "Implicit Modeling|Geometry engine|Equation-based geometry that stays robust at complexity~Field-Driven Design|Generative design|Varies thickness and density from load fields"),
  E("PhysicsX", EN, "AI physics simulation", "EN", "p", "#F59E0B", "Ph", "Machine-learning physics for aerospace, automotive and energy engineering.", "Sweep thousands of designs;Replace slow solver loops;Embed simulation in design", "Geometry and solver data>Learned physics surrogates>Instant performance predictions", "https://www.physicsx.ai",
    "AI Physics Surrogates|Surrogate models|Learned approximations of solver output~Aerodynamics & Thermal Simulation|Simulation|Fast aerodynamic and thermal studies"),
  E("Autodesk Forma", EN, "Site and building planning", "EN", "p", "#38BDF8", "Fo", "Cloud tool for early site and building planning with environmental analysis.", "Compare massing options;Run wind and sun studies;Hand off to Revit", "Site data and massing>Cloud analysis engine>Environmental performance insights", "https://www.autodesk.com/products/forma",
    "Site Planning|Massing tool|Compares site and massing options~Wind & Microclimate Analysis|Environment AI|Sun, wind and noise studies while sketching"),
  E("SimScale", EN, "Cloud CAE", "E", "m", "#2DD4BF", "Si", "Browser-based CFD and FEA with AI-assisted simulation workflows.", "Run CFD without local hardware;Check structural stress;Predict from past runs", "CAD models>Cloud solvers with ML prediction>Fields, plots and reports", "https://www.simscale.com",
    "Cloud CFD|Fluid solver|Browser-based fluid and thermal analysis~Cloud FEA|Structural solver|Stress and vibration studies~AI-Assisted Simulation|Prediction|Predicts results from past runs"),
  E("Ansys SimAI", EN, "Neural surrogates", "EN", "p", "#FFB71B", "An", "Physics-informed neural surrogates trained on simulation data.", "Predict flow fields instantly;Explore design variants;Reduce solver runs", "Simulation datasets>Physics-informed neural network>Near-instant field predictions", "https://www.ansys.com/products/simai",
    "Physics-Informed Surrogates|Neural models|Learns from simulation data~Rapid Prediction|Inference|Near-instant results for new geometries"),
  E("Monolith AI", EN, "Engineering test ML", "E", "p", "#A3E635", "Mo", "Self-learning models for engineering test and simulation data.", "Cut physical test counts;Predict test outcomes;Find failure patterns", "Test and simulation data>Self-learning ML models>Predictions and test plans", "https://www.monolithai.com",
    "Self-Learning Models|ML models|Learn from test and simulation data~Test Planning|Optimization|Reduces tests needed to hit targets"),
  E("Spline", EN, "Interactive 3D web", "CE", "m", "#A78BFA", "Sp", "Browser-based 3D design with interactive scenes and AI-assisted generation.", "Build interactive 3D hero scenes;Prototype product viewers;Export to the web", "Shapes, prompts and events>Real-time 3D engine>Interactive web scenes", "https://spline.design",
    "Interactive 3D Scenes|Scene editor|Events, states and physics without code~Real-Time Scene Generation|Generative|AI-assisted objects and scenes~Web Export|Publishing|Embeds for sites and apps"),
  E("Meshy AI", EN, "3D asset generation", "CE", "m", "#F472B6", "Me", "Generates textured 3D meshes from text or images.", "Create game-ready props;Retexture assets;Mock up products", "Text or images>Generative 3D models>Meshes with PBR textures", "https://www.meshy.ai",
    "Text to 3D|Generator|Prompts become textured meshes~Image to 3D|Reconstruction|Single image to model~PBR Texturing|Materials|Generates PBR texture maps"),
  E("Luma AI", EN, "3D capture", "CE", "m", "#FACC15", "Lu", "Captures real scenes as 3D and generates video.", "Scan rooms and objects;Create AR content;Generate cinematic clips", "Phone video or prompts>NeRF, splatting and video models>3D scenes and video", "https://lumalabs.ai",
    "3D Capture|Scanning|Phone video to NeRF or Gaussian splats~Dream Machine|Video model|Text and image to video"),
  E("Tripo AI", EN, "3D asset generation", "CE", "m", "#22D3EE", "Tr", "Rapid 3D asset generation with automatic rigging.", "Generate characters;Rig for animation;Populate scenes quickly", "Text or images>Generative 3D model>Rigged 3D assets", "https://www.tripo3d.ai",
    "Text/Image to 3D|Generator|Rapid asset generation~Auto-Rigging|Animation prep|Adds skeletons to generated models"),
  E("Zoo", EN, "Text-to-CAD", "E", "m", "#F97316", "Zo", "Text-to-CAD and a hardware design API from the KittyCAD team.", "Generate parametric parts;Automate CAD in code;Prototype hardware", "Text prompts and API calls>Geometry engine and CAD generator>Editable CAD files", "https://zoo.dev",
    "Text-to-CAD|Generator|Natural language to parametric CAD~Hardware Design API|API|Programmatic CAD workflows"),

  E("Consensus", ST, "Evidence search", "S", "m", "#34D399", "Cn", "Search engine that answers questions from peer-reviewed research.", "Check a claim against studies;Find citable sources;Scan evidence for a thesis", "Research questions>Scholarly retrieval and synthesis>Evidence-based answers", "https://consensus.app",
    "Evidence Search|Search engine|Finds findings across papers~Consensus Meter|Agreement view|Shows how studies agree"),
  E("Elicit", ST, "Literature review", "SE", "m", "#60A5FA", "El", "Automates literature review with structured data extraction.", "Build a literature matrix;Extract methods and sample sizes;Screen papers", "Questions and papers>Semantic search and extraction>Structured evidence tables", "https://elicit.com",
    "Paper Search|Discovery|Semantic search over papers~Data Extraction|Tables|Extracts fields per paper into a matrix"),
  E("SciSpace", ST, "Paper copilot", "S", "m", "#818CF8", "Sc", "Research copilot that explains papers, math and tables.", "Decode dense equations;Summarize long papers;Find related work", "Papers and PDFs>Document-grounded LLM>Plain-language explanations", "https://typeset.io",
    "Paper Copilot|Explainer|Explains text, math and tables~Chat with PDF|Q&A|Ask questions about uploads"),
  E("Connected Papers", ST, "Citation graphs", "S", "m", "#2DD4BF", "Cp", "Visual graphs of related papers by citation similarity.", "Map a new field;Find seminal papers;Spot gaps", "A seed paper>Citation similarity graph>Interactive paper map", "https://www.connectedpapers.com",
    "Citation Graph|Visual map|Similarity map of related work~Prior & Derivative Works|Lineage|Foundations and recent follow-ups"),
  E("ResearchRabbit", ST, "Literature discovery", "S", "f", "#FB7185", "Rr", "Discovery tool that recommends papers from your collections.", "Follow an author network;Expand a reading list;Track new papers", "Paper collections>Recommendation and graph engine>Related papers and networks", "https://www.researchrabbit.ai",
    "Literature Discovery|Recommender|Finds papers related to collections~Author Networks|Graph|Explores collaborators and citations"),
  E("Semantic Scholar", ST, "Scholarly search", "S", "f", "#3B82F6", "Ss", "Free AI-powered scientific literature search.", "Search scholarly papers;Skim TLDR summaries;Follow citations", "Search queries>ML ranking over scholarly papers>Ranked papers with summaries", "https://www.semanticscholar.org",
    "AI Literature Search|Search|Searches scholarly papers~TLDR Summaries|Summaries|One-sentence paper summaries"),
  E("WolframAlpha", ST, "Computational knowledge", "SE", "m", "#EF4444", "Wa", "Computational engine for math, science and engineering questions.", "Solve equations step by step;Convert units;Plot and analyze data", "Math and science queries>Symbolic computation engine>Computed answers", "https://www.wolframalpha.com",
    "Computational Engine|Solver|Symbolic and numeric computation~Step-by-Step Solutions|Tutoring|Shows working for problems"),
  E("Mathpix", ST, "STEM OCR", "SE", "m", "#14B8A6", "Mx", "Converts handwritten and printed STEM content to LaTeX.", "Digitize notes;Extract equations;Convert PDFs to LaTeX", "Images and PDFs>Math-aware OCR>LaTeX and Markdown", "https://mathpix.com",
    "STEM OCR|Recognition|Reads equations and tables from images~LaTeX Export|Conversion|Outputs LaTeX and Markdown"),
  E("Anara", ST, "Document synthesis", "S", "m", "#A855F7", "Aa", "Workspace for reading and synthesizing dense technical documents.", "Query a stack of PDFs;Build study notes;Cite sources", "PDFs and lectures>Source-grounded LLM>Cited notes and answers", "https://anara.com",
    "PDF Synthesis|Reader|Q&A across dense PDFs~Source-Grounded Notes|Study|Notes linked to their sources"),
  E("Zotero", ST, "Citation management", "S", "f", "#E11D48", "Zt", "Open-source reference manager with growing AI research add-ons.", "Collect sources;Generate bibliographies;Annotate PDFs", "Papers and web pages>Reference library with plugins>Organized citations", "https://www.zotero.org",
    "Reference Manager|Library|Collects and organizes sources~Citation Styles|Output|Generates citations and bibliographies~AI Research Assistants|Plugins|Third-party AI add-ons for libraries"),
  E("AlphaFold Server", ST, "Structural biology", "SE", "f", "#38BDF8", "Af", "Predicts 3D structures of proteins and biomolecular complexes.", "Predict protein folds;Model complexes;Support structural research", "Sequences>AlphaFold prediction model>3D structure predictions", "https://alphafoldserver.com",
    "Protein Structure Prediction|Predictor|Predicts 3D protein structures~Complex Modeling|Interactions|Models proteins with ligands and nucleic acids"),

  E("Cursor", CA, "AI-native IDE", "E", "m", "#00F0FF", "Cu", "AI-native code editor built on VS Code.", "Refactor across files;Ask questions about a repo;Generate tests", "Code and prompts>Indexed repository context with LLM agents>Multi-file edits", "https://cursor.com",
    "Composer|Multi-file agent|Plans and applies edits across a project~Tab|Prediction|Predictive multi-line completions~Codebase Indexing|Context|Semantic index of the repository"),
  E("Windsurf", CA, "Agentic IDE", "E", "m", "#34D399", "Ws", "Agentic IDE with deep codebase awareness.", "Implement multi-file features;Migrate frameworks;Fix bugs", "Code and prompts>Cascade agent with indexing>Reviewed diffs", "https://windsurf.com",
    "Cascade|Agentic IDE|Plans and edits across many files~Codebase Indexing|Context|Retrieval over local code"),
  E("v0", CA, "Generative UI", "EC", "m", "#F8FAFC", "v0", "Vercel's generator for React and Tailwind interfaces.", "Scaffold UI components;Turn screenshots into code;Iterate layouts", "Prompts and images>UI generation model>React components", "https://v0.dev",
    "Generative UI|Generator|Prompts become React and Tailwind UI~Component Export|Handoff|Copy components into projects"),
  E("Bolt.new", CA, "In-browser app builder", "EC", "m", "#60A5FA", "Bo", "StackBlitz's browser-based full-stack AI app builder.", "Prototype apps;Run Node in the browser;Deploy quickly", "Prompts>LLM agent with in-browser runtime>Running full-stack apps", "https://bolt.new",
    "In-Browser Runtime|Sandbox|Runs full-stack apps in the browser~AI App Builder|Agent|Scaffolds and edits apps from prompts"),
  E("Lovable", CA, "Product builder", "EC", "m", "#F472B6", "Lv", "Chat-driven builder for full-stack products with Supabase.", "Build an MVP;Connect auth and database;Iterate by chat", "Product prompts>LLM engineering agent>Deployed web apps", "https://lovable.dev",
    "Full-Stack Agent|Builder|Generates apps from chat~Supabase Integration|Backend|Connects database and auth"),
  E("GitHub Copilot", CA, "IDE assistant", "E", "m", "#8B5CF6", "Gh", "GitHub's assistant for completion, chat, agents and PR review.", "Plan changes from issues;Review pull requests;Switch between models", "Code, issues and PRs>Multi-model LLM assistant>Suggestions, patches and reviews", "https://github.com/features/copilot",
    "Workspace Agent|Planner|Plans changes from issues to code~PR Review|Review|Summarizes and reviews pull requests~Multi-Model Chat|Assistant|Choose among several models in the IDE"),
  E("Devin", CA, "Autonomous engineer", "EN", "p", "#22D3EE", "Dv", "Cognition's autonomous software engineering agent.", "Close backlog tickets;Migrate code;Write tests", "Tickets and repos>Agent with cloud sandbox>Pull requests", "https://cognition.ai",
    "Autonomous Engineer|Agent|Takes tickets through to pull requests~Cloud Sandbox|Environment|Runs code, tests and tools"),
  E("Warp", CA, "AI terminal", "E", "m", "#01A4FF", "Wp", "Terminal with AI command generation and workflow blocks.", "Generate shell commands;Debug failures;Share workflows", "Natural language and commands>LLM terminal assistant>Commands and explanations", "https://www.warp.dev",
    "Command Generation|Natural language|Turns requests into shell commands~Workflow Blocks|Terminal UX|Groups output into reusable blocks"),
  E("Phind", CA, "Technical search", "ES", "m", "#FB923C", "Pd", "Search engine tuned for developer questions.", "Look up API usage;Compare approaches;Debug errors", "Developer questions>Search plus code LLM>Cited code answers", "https://www.phind.com",
    "Technical Search|Search|Answers developer questions with sources~Code Answers|Generation|Returns code with explanation"),
  E("CodeRabbit", CA, "AI code review", "EN", "m", "#F97316", "Cr", "Automated AI review for pull requests.", "Review PRs automatically;Flag risky changes;Summarize diffs", "Pull requests>LLM code reviewer>Review comments", "https://www.coderabbit.ai",
    "PR Review|Reviewer|Reviews pull requests automatically~Security Checks|Scanning|Flags risky changes in diffs"),
  E("Tabnine", CA, "Private code completion", "EN", "p", "#EC4899", "Tn", "Code assistant with private and air-gapped deployment.", "Complete code in regulated teams;Run on-premises;Keep code private", "Code context>Private LLM completion engine>Code suggestions", "https://www.tabnine.com",
    "Private Completion|Autocomplete|Code suggestions for enterprise teams~Air-Gapped Deployment|Deployment|Runs in isolated environments"),
  E("Replit Agent", CA, "Cloud dev agent", "ECS", "m", "#F26207", "Rp", "Cloud workspace with an agent that builds and deploys apps.", "Build apps from prompts;Deploy instantly;Learn coding", "Prompts>Agent in a cloud environment>Deployed apps", "https://replit.com",
    "Cloud Environment|IDE|Hosted workspace for building apps~Agent & Deploy|Automation|Builds and deploys apps from prompts"),

  E("n8n", EO, "Workflow automation", "EN", "m", "#F97316", "n8", "Node-based automation with AI agents, hosted or self-hosted.", "Wire agents to a CRM;Automate cross-app flows;Self-host sensitive pipelines", "Triggers and app data>Node-based workflow engine>Automated actions", "https://n8n.io",
    "AI Agent Nodes|Agents|Agents with tools, memory and models~Self-Hosted Workflows|Deployment|Runs on your infrastructure~Integrations|Connectors|Hundreds of app nodes"),
  E("Hebbia", EO, "Multi-document analysis", "N", "p", "#94A3B8", "He", "Matrix analysis across thousands of documents for finance and diligence.", "Review data rooms;Extract contract terms;Build cited tables", "Document sets and questions>Matrix LLM engine>Cited answer grids", "https://www.hebbia.com",
    "Matrix|Multi-doc grid|Questions across many documents at once~Cited Extraction|Traceability|Each answer links to its source"),
  E("Glean", EO, "Workplace search", "N", "p", "#3B82F6", "Gl", "Enterprise search and assistant across work apps.", "Find internal docs;Answer questions from company data;Onboard hires", "Company apps and queries>Knowledge graph with LLM>Permission-aware answers", "https://www.glean.com",
    "Enterprise Search|Search|Unified search across work apps~Knowledge Graph|Context|Models people, content and activity~Assistant|Chat|Answers grounded in company data"),
  E("Harvey AI", EO, "Legal intelligence", "N", "p", "#D4D4D8", "Ha", "AI workflows for legal and regulatory work.", "Draft and review contracts;Research case law;Run diligence", "Contracts and legal questions>Domain-tuned LLM workflows>Drafts and cited research", "https://www.harvey.ai",
    "Legal Workflows|Assistant|Drafting, review and research~Document Review|Diligence|Batch analysis of agreements"),
  E("Clay", EO, "Data enrichment", "N", "p", "#FB7185", "Cy", "Combines data providers and AI for lead enrichment and outbound.", "Enrich lead lists;Personalize outreach;Trigger on signals", "Lead lists>Waterfall providers plus AI>Enriched, personalized outreach", "https://www.clay.com",
    "Waterfall Enrichment|Data|Tries providers in sequence to fill gaps~Outbound Automation|Workflow|Triggers outreach from signals"),
  E("Gamma", EO, "Presentations and docs", "NSC", "m", "#E879F9", "Ga", "Generates presentations, documents and webpages from a prompt.", "Draft a deck from notes;Make one-page briefs;Restyle content", "Prompts and outlines>Generative layout engine>Editable decks and docs", "https://gamma.app",
    "Presentation Generation|Generator|Prompt or outline to deck~Docs & Webpages|Formats|Same engine for docs and sites"),
  E("Linear", EO, "Issue tracking", "EN", "m", "#818CF8", "Li", "Fast issue tracking with AI triage and summaries.", "Plan sprints;Auto-triage issues;Summarize progress", "Issues and requests>Workflow engine with AI triage>Prioritized backlog", "https://linear.app",
    "Issue Tracking|Workflow|Fast planning for product teams~AI Triage|Automation|Routes and labels incoming issues"),
  E("Notion AI", EO, "Connected workspace", "NSC", "m", "#E2E8F0", "No", "AI inside Notion for Q&A, autofill and writing.", "Ask across workspace pages;Autofill databases;Draft docs", "Workspace pages>LLM over connected content>Answers and filled properties", "https://www.notion.com/product/ai",
    "Workspace Q&A|Assistant|Answers from connected pages~Autofill Databases|Automation|Fills properties with AI~AI Docs|Writing|Drafts and edits pages"),
  E("Dust", EO, "Custom assistants", "N", "p", "#10B981", "Du", "Platform for custom AI assistants connected to company data.", "Build team assistants;Connect docs and chats;Automate answers", "Company data>Agent platform with connectors>Custom assistants", "https://dust.tt",
    "Custom Assistants|Agents|Assistants connected to company data~Data Connections|Integrations|Syncs docs and chats"),
  E("Make", EO, "Visual automation", "NC", "m", "#A855F7", "Mk", "Visual multi-app automation with AI steps.", "Connect SaaS apps;Route with AI;Automate reports", "Triggers and app data>Visual scenario engine>Automated actions", "https://www.make.com",
    "Visual Scenarios|Automation|Drag-and-drop multi-app flows~AI Routing|Logic|Branches flows using AI steps"),
  E("Dify", EO, "LLMOps platform", "EN", "m", "#3B82F6", "Df", "Open-source platform for RAG pipelines and agentic workflows.", "Build RAG apps;Orchestrate agents;Monitor usage", "Documents and prompts>Workflow and RAG orchestration>Deployed AI apps", "https://dify.ai",
    "Workflow Builder|Orchestration|Visual agentic workflows~RAG Pipelines|Retrieval|Knowledge bases for apps~LLMOps|Operations|Logs and monitoring for AI apps"),
  E("Langfuse", EO, "LLM observability", "E", "m", "#F43F5E", "Lf", "Tracing and evaluation for LLM apps, in the Langfuse and LangSmith class.", "Trace LLM calls;Score outputs;Version prompts", "LLM app traces>Observability and eval platform>Metrics and evaluations", "https://langfuse.com",
    "Tracing|Observability|Captures LLM calls and costs~Evaluation|Testing|Scores outputs and datasets~Prompt Management|Versioning|Edits and versions prompts"),

  E("Midjourney", DV, "Image generation", "C", "p", "#7DD3FC", "Mj", "High-craft image generator with a web editor.", "Build mood boards;Generate concept art;Explore directions", "Prompts and references>Diffusion image models>Images", "https://www.midjourney.com",
    "Image Models v6 / v7|Generators|High-craft image generation~Style Reference|Control|Guides output with reference images~Web Editor|Editing|Inpainting and extension"),
  E("Recraft AI", DV, "Vector and brand", "C", "m", "#A3E635", "Rc", "Generates editable vector art with consistent brand styles.", "Make icon sets;Lock a brand style;Create mockups", "Prompts and style references>Vector-capable image model>Editable SVG assets", "https://www.recraft.ai",
    "Vector Generation|SVG|Editable vector output~Brand Styles|Consistency|Locks palette and style~Icon Systems|Sets|Consistent icon families"),
  E("Krea AI", DV, "Real-time generation", "C", "m", "#FDE68A", "Kr", "Real-time generative canvas with upscaling and video.", "Iterate concepts live;Enhance images;Train styles", "Sketches and prompts>Real-time diffusion>Live renders", "https://www.krea.ai",
    "Real-Time Canvas|Live generation|Renders update as you draw~Upscaling|Enhance|Raises resolution with detail~Live Video|Motion|Generates and edits video"),
  E("Magnific AI", DV, "Upscale and relight", "C", "p", "#C084FC", "Mg", "Upscaler that adds convincing detail with relighting.", "Upscale renders;Restore low-res art;Relight scenes", "Images>Generative upscaling model>High-detail images", "https://magnific.ai",
    "Detail Upscaling|Enhance|Adds plausible detail~Relighting|Light|Changes scene lighting"),
  E("Ideogram", DV, "Typography imagery", "C", "m", "#FB923C", "Id", "Image generator known for accurate text rendering.", "Design posters;Create logos with text;Generate layouts", "Prompts>Text-aware image model>Typographic images", "https://ideogram.ai",
    "Typography Rendering|Text in images|Accurate lettering in posters~Layout Generation|Graphics|Posters and layouts from prompts"),
  E("Flux", DV, "Open-weight images", "CE", "m", "#E2E8F0", "Fx", "Black Forest Labs' photorealistic image models, hosted and open weight.", "Generate photoreal images;Self-host models;Fine-tune styles", "Prompts>Flow-matching image models>High-fidelity images", "https://blackforestlabs.ai",
    "FLUX Pro|Hosted model|High-fidelity images~FLUX Open Weights|Self-host|Downloadable image models"),
  E("Adobe Firefly", DV, "Commercially safe generation", "CN", "m", "#FF4D5E", "Ff", "Adobe's generative models inside Creative Cloud.", "Fill and extend images;Create licensed-safe assets;Edit in Photoshop", "Prompts and images>Firefly models>Edited and generated assets", "https://firefly.adobe.com",
    "Generative Fill|Editing|Fills and extends images~Commercially Safe Models|Licensing|Trained on licensed content~Creative Cloud Integration|Workflow|Works inside Adobe apps"),
  E("Figma AI", DV, "Design tooling", "CE", "m", "#A259FF", "Fi", "AI features inside Figma for layers, prototypes and systems.", "Rename layers;Prototype flows;Apply design systems", "Design files>Assistive models in Figma>Organized and generated UI", "https://www.figma.com/ai",
    "Layer Naming|Automation|Names layers automatically~Prototyping|Flows|Links frames into prototypes~Design Systems|Libraries|Applies shared components"),
  E("Uizard", DV, "UI prototyping", "CN", "m", "#38BDF8", "Uz", "Turns sketches and screenshots into editable UI.", "Sketch to screens;Prototype quickly;Theme from screenshots", "Sketches, prompts and screenshots>UI generation model>Editable screens", "https://uizard.io",
    "Wireframe to UI|Prototyping|Sketches to editable screens~Screenshot to Design|Conversion|Turns screenshots into editable designs"),
  E("Khroma", DV, "Color discovery", "C", "f", "#F472B6", "Kh", "Learns your color tastes to generate palettes.", "Find palettes;Build design-system colors;Test combinations", "Color picks>Preference-learning model>Personal palettes", "https://www.khroma.co",
    "Palette Discovery|Colors|Learns your color tastes~Combination Generator|Output|Produces palettes for design systems"),

  E("Runway", VA, "Generative video", "C", "m", "#F8FAFC", "Rw", "Generative video platform for filmmakers.", "Previsualize scenes;Clean up shots;Animate characters", "Text, images and video>Video diffusion models>Generated clips", "https://runwayml.com",
    "Gen-3 Alpha|Video model|Text and image to video~Act-One|Performance capture|Maps a performance onto a character~Motion Brush|Control|Animates selected regions"),
  E("Kling AI", VA, "Generative video", "C", "m", "#22D3EE", "Kl", "Video generator known for strong motion.", "Create high-motion clips;Animate stills;Prototype ads", "Text and images>Video generation model>Short clips", "https://klingai.com",
    "Video Generation|Generator|High-motion video from text and images~Image to Video|Animation|Animates stills"),
  E("HeyGen", VA, "Avatar video", "CN", "m", "#818CF8", "Hg", "AI avatars and lip-synced video translation.", "Localize video;Produce training videos;Create presenters", "Scripts and video>Avatar and lip-sync models>Presenter or translated video", "https://www.heygen.com",
    "Studio Avatars|Presenters|AI presenters from scripts~Video Translation|Localization|Lip-synced multilingual video"),
  E("ElevenLabs", VA, "Voice synthesis", "CN", "m", "#E2E8F0", "11", "Realistic voice synthesis, cloning and dubbing.", "Narrate courses;Dub video;Build voice agents", "Text and audio>Speech synthesis models>Voice audio", "https://elevenlabs.io",
    "Multilingual v2|Speech model|Expressive multilingual text-to-speech~Voice Cloning|Custom voices|Replicates a voice from samples~Dubbing|Localization|Translates audio while keeping the voice~Sound Effects|Audio|Generates effects from text"),
  E("Suno AI", VA, "Music generation", "C", "m", "#FB923C", "Su", "Generates full songs with vocals from prompts.", "Sketch song ideas;Create background music;Draft jingles", "Prompts and lyrics>Music generation model>Full tracks", "https://suno.com",
    "Song Generation|Composer|Vocals and instruments from prompts~Lyric & Style Control|Direction|Guides genre and structure"),
  E("Udio", VA, "Music generation", "C", "m", "#F472B6", "Ud", "High-fidelity music generation with stem control.", "Produce tracks;Separate stems;Iterate on arrangements", "Prompts and lyrics>Music generation model>Tracks and stems", "https://www.udio.com",
    "Music Generation|Composer|High-fidelity tracks from prompts~Stem Control|Production|Separates and edits tracks"),
  E("Descript", VA, "Text-based editing", "C", "m", "#A78BFA", "Dc", "Edit audio and video by editing the transcript.", "Cut podcasts by text;Clean voice;Repurpose clips", "Recordings>Transcription and editing models>Edited media", "https://www.descript.com",
    "Text-Based Editing|Editor|Edits media by editing the transcript~Studio Sound|Enhancement|Cleans up voice recordings"),
  E("Pika", VA, "Video effects", "C", "m", "#FDE047", "Pk", "Video generation with stylized effects and scene edits.", "Apply Pikaffects;Modify scenes;Generate short clips", "Text, images and video>Video generation model>Clips and effects", "https://pika.art",
    "Pikaffects|Effects|Applies stylized transformations~Scene Modification|Editing|Alters elements in a video~Video Generation|Generator|Text and image to video"),
  E("OpusClip", VA, "Short-form clipping", "C", "m", "#34D399", "Op", "Turns long videos into short clips with captions.", "Find highlights;Add captions;Repurpose webinars", "Long videos>Highlight detection and captioning>Short vertical clips", "https://www.opus.pro",
    "Long-to-Short Curation|Clipping|Finds highlights in long videos~Dynamic Captions|Subtitles|Animated captions"),
];

const SAVE_KEY = "aselix:saved";
const loadSaved = () => { try { const v = JSON.parse(window.localStorage.getItem(SAVE_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const persistSaved = (a) => { try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(a)); } catch (e) { /* unavailable */ } };
const EMAIL = "contact.aselix@gmail.com";
const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com/aselix", Icon: Camera },
  { label: "LinkedIn", href: "https://linkedin.com/company/aselix", Icon: Briefcase },
  { label: "GitHub", href: "https://github.com/aselix", Icon: Code2 },
  { label: "X", href: "https://x.com/aselix", Icon: Globe },
];
const priceStyle = { Free: "text-emerald-300 border-emerald-300/30", Freemium: "text-sky-300 border-sky-300/30", "Paid / Enterprise": "text-amber-200 border-amber-200/30" };

/* ---------- LOGO + ICON ---------- */
function Logo({ size = 40 }) {
  const ticks = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.2832; return <line key={i} x1={32 + Math.cos(a) * 27} y1={32 + Math.sin(a) * 27} x2={32 + Math.cos(a) * (i % 3 ? 29 : 31)} y2={32 + Math.sin(a) * (i % 3 ? 29 : 31)} stroke="#38BDF8" strokeWidth="0.7" opacity="0.7" />; });
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 4 L57 18 L57 46 L32 60 L12 48.5" stroke="#00F0FF" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M7 41 L7 18 L24 8" stroke="#38BDF8" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
      {ticks}
      <path d="M20 48 L32 18 L44 48 M26 48 L32 33 L38 48 M25 40 H39" stroke="#F8FAFC" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
      <g><ellipse cx="32" cy="32" rx="11" ry="4.5" stroke="#00F0FF" strokeWidth="0.6" opacity="0.7" /><animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="8s" repeatCount="indefinite" /></g>
      <g><ellipse cx="32" cy="32" rx="9" ry="3.5" stroke="#38BDF8" strokeWidth="0.5" opacity="0.6" transform="rotate(60 32 32)" /><animateTransform attributeName="transform" type="rotate" from="360 32 32" to="0 32 32" dur="12s" repeatCount="indefinite" /></g>
      <circle cx="32" cy="32" r="3.2" fill="#00F0FF" /><circle cx="32" cy="32" r="5.5" stroke="#00F0FF" strokeWidth="0.5" opacity="0.5" />
    </svg>
  );
}
function BrandIcon({ color, mono, size = 48 }) {
  const gid = "g" + color.slice(1) + mono;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity="0.35" /><stop offset="0.45" stopColor={color} stopOpacity="0.85" /><stop offset="1" stopColor={color} stopOpacity="0.25" /></linearGradient>
      </defs>
      <path d="M24 2 L43 13 V35 L24 46 L5 35 V13 Z" fill="#0a1122" stroke={color} strokeOpacity="0.8" strokeWidth="1.2" />
      <path d="M24 6 L39.5 15 V33 L24 42 L8.5 33 V15 Z" fill={"url(#" + gid + ")"} fillOpacity="0.28" stroke="#fff" strokeOpacity="0.15" strokeWidth="0.6" />
      <text x="24" y="29.5" textAnchor="middle" fontSize="16" fontWeight="700" fill={color} style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif", letterSpacing: "-0.5px" }}>{mono}</text>
    </svg>
  );
}

/* ---------- FULL-VIEWPORT 3D CANVAS ---------- */
function SpatialBackground({ speed, rgb }) {
  const ref = useRef(null);
  const sp = useRef(speed); sp.current = speed;
  const cl = useRef(rgb); cl.current = rgb;
  useEffect(() => {
    const c = ref.current;
    if (!c) return undefined;
    let ctx = null;
    try { ctx = c.getContext("2d"); } catch (e) { ctx = null; }
    if (!ctx) return undefined;
    const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, rotY = 0, rotX = 0.3, tx = 0, ty = 0, vx = 0, vy = 0, last = 0, running = true;
    const small = (window.innerWidth || 800) < 640;
    const pts = Array.from({ length: small ? 200 : 420 }, () => {
      const u = Math.random() * 2 - 1, th = Math.random() * 6.2832, r = 0.3 + Math.pow(Math.random(), 0.6) * 0.9, s = Math.sqrt(1 - u * u);
      return { x: r * s * Math.cos(th), y: r * u, z: r * s * Math.sin(th), s: 0.5 + Math.random() * 1.3 };
    });
    const rings = [0.5, 0.72, 0.95, 1.18].map((R, i) => ({ R, tilt: 0.35 + i * 0.55, spin: (i % 2 ? -1 : 1) * (0.25 + i * 0.08) }));
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, window.innerWidth); h = Math.max(1, window.innerHeight);
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + "px"; c.style.height = h + "px";
    };
    resize();
    let ro = null;
    if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(resize); ro.observe(document.documentElement); }
    window.addEventListener("resize", resize);
    const onMove = (e) => { tx = (e.clientX / w - 0.5) * 2; ty = (e.clientY / h - 0.5) * 2; };
    const onVis = () => { running = !document.hidden; if (running) { last = 0; raf = requestAnimationFrame(frame); } };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    const proj = (x, y, z, sc, cy, sy, cx, sx, ox, oy) => {
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx, p = 2.6 / (2.6 + z2);
      return { px: ox + x1 * sc * p, py: oy + y1 * sc * p, d: p, z: z2 };
    };
    function frame(t) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      const sy0 = window.scrollY || 0, fade = Math.max(0.25, 1 - sy0 / 1400);
      vx += (tx - vx) * 0.05; vy += (ty - vy) * 0.05;
      rotY += (reduce ? 0.02 : 0.15 * sp.current) * dt + vx * dt * 0.9 * sp.current;
      rotX += (0.3 + vy * 0.45 - rotX) * 0.05;
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
      const sc = Math.min(w, h) * (w < 640 ? 0.36 : 0.3), ox = w * (w < 900 ? 0.5 : 0.72), oy = h * 0.42 - Math.min(sy0, 600) * 0.15;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.globalAlpha = fade;
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, sc * 1.3);
      g.addColorStop(0, "rgba(" + cl.current.a + ",0.28)"); g.addColorStop(0.4, "rgba(" + cl.current.s + ",0.07)"); g.addColorStop(1, "rgba(5,8,17,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      rings.forEach((rg) => {
        let prev = null; const off = t / 1000 * rg.spin;
        for (let k = 0; k <= 90; k++) {
          const a = (k / 90) * 6.2832 + off, x = Math.cos(a) * rg.R, z0 = Math.sin(a) * rg.R;
          const p = proj(x, z0 * Math.sin(rg.tilt), z0 * Math.cos(rg.tilt), sc, cy, sy, cx, sx, ox, oy);
          if (prev) { ctx.strokeStyle = "rgba(" + cl.current.s + "," + (0.1 + 0.45 * (p.d - 0.7)).toFixed(3) + ")"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(prev.px, prev.py); ctx.lineTo(p.px, p.py); ctx.stroke(); }
          prev = p;
        }
      });
      const ps = pts.map((q) => { const p = proj(q.x, q.y, q.z, sc, cy, sy, cx, sx, ox, oy); p.s = q.s; return p; });
      ps.sort((a, b) => b.z - a.z);
      ctx.lineWidth = 0.5;
      for (let i = 0; i < Math.min(60, ps.length - 1); i++) {
        const a = ps[i], b = ps[i + 1], dx = a.px - b.px, dy = a.py - b.py;
        if (dx * dx + dy * dy < 4000) { ctx.strokeStyle = "rgba(" + cl.current.a + ",0.18)"; ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); ctx.stroke(); }
      }
      for (const p of ps) {
        ctx.fillStyle = "rgba(" + (p.d > 1 ? cl.current.a : "148,200,255") + "," + Math.max(0.08, Math.min(1, (p.d - 0.55) * 1.4)).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.px, p.py, Math.max(0.3, p.s * p.d * 0.9), 0, 6.2832); ctx.fill();
      }
      const cg = ctx.createRadialGradient(ox, oy, 0, ox, oy, sc * 0.2);
      cg.addColorStop(0, "rgba(248,252,255,0.95)"); cg.addColorStop(0.3, "rgba(" + cl.current.a + ",0.7)"); cg.addColorStop(1, "rgba(" + cl.current.a + ",0)");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(ox, oy, sc * 0.2, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 1;
    }
    raf = requestAnimationFrame(frame);
    return () => { running = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }} />;
}

/* ---------- HOVER PARTICLE + CIRCUIT FIELD (mounted only while a card is hovered) ---------- */
function CardField({ color }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return undefined;
    let ctx = null;
    try { ctx = c.getContext("2d"); } catch (e) { ctx = null; }
    if (!ctx) return undefined;
    const r = c.parentElement.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), w = r.width, h = r.height;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const ps = Array.from({ length: 34 }, () => ({ x: Math.random() * w, y: Math.random() * h, v: 8 + Math.random() * 22, s: 0.6 + Math.random() * 1.4 }));
    const traces = Array.from({ length: 5 }, () => { const y = 20 + Math.random() * (h - 40); return { y, x1: Math.random() * w * 0.4, x2: w * (0.6 + Math.random() * 0.4), dy: (Math.random() - 0.5) * 40, o: Math.random() * 100 }; });
    let raf = 0, last = 0;
    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color; ctx.lineWidth = 0.7; ctx.globalAlpha = 0.28;
      traces.forEach((tr) => { ctx.beginPath(); ctx.moveTo(tr.x1, tr.y); ctx.lineTo(tr.x1 + 30, tr.y); ctx.lineTo(tr.x1 + 50, tr.y + tr.dy); ctx.lineTo(tr.x2, tr.y + tr.dy); ctx.stroke();
        const k = ((t / 14 + tr.o) % 100) / 100; ctx.globalAlpha = 0.9; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(tr.x1 + (tr.x2 - tr.x1) * k, tr.y + (k > 0.3 ? tr.dy : 0), 1.8, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 0.28; });
      ctx.fillStyle = color;
      ps.forEach((p) => { p.y -= p.v * dt; if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; } ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.2832); ctx.fill(); });
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [color]);
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" />;
}

/* ---------- UI PARTS ---------- */
const Badge = ({ children, cls = "" }) => <span className={"inline-block rounded-full border px-2.5 py-0.5 text-xs " + cls}>{children}</span>;
const Pill = ({ active, onClick, children, small }) => (
  <button type="button" onClick={onClick} aria-pressed={active}
    className={"shrink-0 rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 " + (small ? "px-3 py-1.5 text-xs " : "px-4 py-2 text-sm ") + (active ? "bg-cyan-400/15 border-cyan-300/60 text-cyan-100" : "border-cyan-400/20 text-slate-400 hover:border-cyan-300/50 hover:text-slate-200")}>{children}</button>
);
function Modal({ onClose, label, children }) {
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-[#050811]/80 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-cyan-400/25 p-6 sm:p-8 aselix-breathe" style={{ background: "#070D1C", color: "#E2E8F0" }}>
        <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"><X size={18} /></button>
        {children}
      </div>
    </div>
  );
}

function Flow({ io, color }) {
  const steps = [["INPUT", io.input], ["AI ENGINE / CORE", io.engine], ["STRUCTURED OUTPUT", io.output]];
  return (
    <div className="flex flex-col sm:flex-row items-stretch gap-2">
      {steps.map(([l, v], i) => (
        <React.Fragment key={l}>
          <div className="flex-1 rounded-xl border p-3" style={{ borderColor: i === 1 ? color : "rgba(56,189,248,0.25)", background: i === 1 ? "rgba(0,240,255,0.06)" : "transparent" }}>
            <div className="text-[11px] tracking-widest text-cyan-300">[{l}]</div>
            <div className="mt-1 text-sm" style={{ color: "#E2E8F0" }}>{v}</div>
          </div>
          {i < 2 && <div className="self-center text-cyan-300 rotate-90 sm:rotate-0" aria-hidden="true">→</div>}
        </React.Fragment>
      ))}
    </div>
  );
}

function ToolModal({ tool, saved, onToggle, onClose }) {
  const [tab, setTab] = useState("flow");
  const [open, setOpen] = useState(0);
  const [cmp, setCmp] = useState([]);
  const peers = useMemo(() => TOOLS.filter((t) => t.domain === tool.domain && t.id !== tool.id), [tool]);
  const cols = [tool, ...cmp.map((id) => TOOLS.find((t) => t.id === id)).filter(Boolean)];
  const togglePeer = (id) => setCmp((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 2 ? [...c, id] : c));
  const rows = [["Pricing", (t) => t.pricing], ["Architecture type", (t) => t.ioFlow.engine], ["Primary strengths", (t) => t.summary], ["Best role fit", (t) => t.roles.join(", ")]];
  const tabBtn = (id, label) => (
    <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
      className={"px-3 sm:px-4 py-2 text-sm border-b-2 -mb-px whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 " + (tab === id ? "border-cyan-300 text-cyan-100" : "border-transparent text-slate-400 hover:text-slate-200")}>{label}</button>
  );
  return (
    <Modal onClose={onClose} label={tool.name}>
      <div className="flex items-center gap-4 pr-10">
        <BrandIcon color={tool.brandColor} mono={tool.monogram} size={60} />
        <div>
          <h2 className="text-3xl font-semibold tracking-tight" style={{ color: "#F8FAFC" }}>{tool.name}</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge cls={priceStyle[tool.pricing]}>{tool.pricing}</Badge>
            <Badge cls="border-cyan-400/30 text-slate-200">{tool.subFunction}</Badge>
            {tool.isHiddenGem && <Badge cls="text-cyan-200 border-cyan-300/40"><Gem size={11} className="inline mr-1 -mt-0.5" />Hidden Gem</Badge>}
          </div>
        </div>
      </div>
      <p className="mt-4 leading-relaxed">{tool.summary}</p>
      <div role="tablist" className="mt-5 flex overflow-x-auto border-b border-cyan-400/15">
        {tabBtn("flow", "Architecture & I/O Flow")}{tabBtn("models", "Sub-Models & Modules (" + tool.subSystems.length + ")")}{tabBtn("compare", "Compare & Stack")}
      </div>
      {tab === "flow" && (
        <div className="mt-5 space-y-6">
          <Flow io={tool.ioFlow} color={tool.brandColor} />
          <div><h3 className="text-sm font-medium" style={{ color: "#F8FAFC" }}>Actionable workflows</h3>
            <ul className="mt-2 space-y-2">{tool.useCases.map((u) => <li key={u} className="flex gap-2"><CornerDownRight size={15} className="mt-1 shrink-0 text-cyan-300" />{u}</li>)}</ul></div>
          <div><h3 className="text-sm font-medium" style={{ color: "#F8FAFC" }}>Target roles</h3>
            <div className="mt-2 flex flex-wrap gap-2">{tool.roles.map((r) => <Badge key={r} cls="border-slate-500/50 text-slate-200">{r}</Badge>)}</div></div>
        </div>
      )}
      {tab === "models" && (
        <div className="mt-5 space-y-2">
          {tool.subSystems.map((s, i) => (
            <div key={s.name} className="rounded-xl border border-cyan-400/15" style={{ borderLeft: "3px solid " + tool.brandColor }}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 rounded-xl">
                <span><span className="font-medium" style={{ color: "#F8FAFC" }}>{s.name}</span><span className="ml-2 text-xs text-cyan-300">{s.role}</span></span>
                <ChevronDown size={16} className={"shrink-0 transition-transform " + (open === i ? "rotate-180" : "")} />
              </button>
              {open === i && <p className="px-4 pb-4 leading-relaxed">{s.detail}</p>}
            </div>
          ))}
        </div>
      )}
      {tab === "compare" && (
        <div className="mt-5">
          <p className="text-sm">Pick up to 2 other tools in {tool.domain} to compare ({cmp.length}/2).</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {peers.map((p) => { const on = cmp.includes(p.id); return (
              <button key={p.id} type="button" aria-pressed={on} onClick={() => togglePeer(p.id)} disabled={!on && cmp.length >= 2}
                className={"rounded-full border px-3 py-1 text-xs transition-colors disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 " + (on ? "bg-cyan-400/15 border-cyan-300/60 text-cyan-100" : "border-cyan-400/20 hover:border-cyan-300/50")}>{p.name}</button>
            ); })}
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse" style={{ minWidth: 120 + cols.length * 160 }}>
              <thead><tr><th className="p-2 w-28" />{cols.map((c) => <th key={c.id} className="p-2 align-bottom font-medium" style={{ color: "#F8FAFC" }}><span className="inline-block w-2 h-2 rounded-full mr-2" style={{ background: c.brandColor }} />{c.name}</th>)}</tr></thead>
              <tbody>{rows.map(([label, fn]) => (
                <tr key={label} className="border-t border-cyan-400/15 align-top"><th className="p-2 text-xs font-normal text-cyan-300">{label}</th>{cols.map((c) => <td key={c.id} className="p-2 leading-relaxed">{fn(c)}</td>)}</tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <a href={tool.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-cyan-400 text-[#050811] font-medium px-5 py-2.5 hover:bg-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white">Launch official platform <ExternalLink size={15} /></a>
        <button type="button" onClick={() => onToggle(tool.id)} className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 px-5 py-2.5 hover:border-cyan-300/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
          <Bookmark size={15} fill={saved ? "#00F0FF" : "none"} color={saved ? "#00F0FF" : "currentColor"} />{saved ? "Saved" : "Save tool"}
        </button>
      </div>
    </Modal>
  );
}

function SuggestModal({ onClose }) {
  const [f, setF] = useState({ name: "", url: "", category: DOMAINS[1], reason: "" });
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const ok = f.name.trim() && /^https?:\/\/.+\..+/.test(f.url.trim()) && f.reason.trim();
  const inp = "w-full mt-1 rounded-lg bg-[#050811]/70 border border-cyan-400/20 px-3 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-300/60";
  return (
    <Modal onClose={onClose} label="Suggest a tool">
      {done ? (
        <div className="py-8 text-center">
          <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-cyan-400/15 border border-cyan-300/40 flex items-center justify-center"><Check className="text-cyan-300" /></div>
          <h2 className="text-2xl font-semibold text-slate-50">Suggestion received</h2>
          <p className="mt-2">Thanks. We review every submission before it joins the directory.</p>
          <button type="button" onClick={onClose} className="mt-6 rounded-full border border-cyan-400/30 px-5 py-2 text-slate-200 hover:border-cyan-300/60">Close</button>
        </div>
      ) : (
        <div>
          <h2 className="text-2xl font-semibold text-slate-50 pr-10">Suggest a tool</h2>
          <div className="mt-5 space-y-4">
            <label className="block text-sm text-slate-300">Tool name<input className={inp} value={f.name} onChange={set("name")} placeholder="e.g. Acme Solver" /></label>
            <label className="block text-sm text-slate-300">Website URL<input className={inp} value={f.url} onChange={set("url")} placeholder="https://" inputMode="url" /></label>
            <label className="block text-sm text-slate-300">Category<select className={inp} value={f.category} onChange={set("category")}>{DOMAINS.slice(1).map((d) => <option key={d} value={d} className="bg-[#0a1122]">{d}</option>)}</select></label>
            <label className="block text-sm text-slate-300">Why it belongs<textarea rows={3} className={inp} value={f.reason} onChange={set("reason")} placeholder="What makes it valuable?" /></label>
          </div>
          <button type="button" disabled={!ok} onClick={() => setDone(true)} className="mt-6 w-full rounded-full bg-cyan-400 text-[#050811] font-medium py-2.5 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-cyan-300">Send suggestion</button>
        </div>
      )}
    </Modal>
  );
}

function ToolCard({ tool, saved, onOpen, onToggle }) {
  const ref = useRef(null);
  const [hot, setHot] = useState(false);
  const reduce = useMemo(() => typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const move = (e) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (!reduce) el.style.transform = "perspective(1000px) rotateX(" + ((0.5 - y) * 12).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 14).toFixed(2) + "deg)";
    el.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
  };
  const leave = () => { setHot(false); if (ref.current) ref.current.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)"; };
  return (
    <div ref={ref} role="button" tabIndex={0} onClick={() => onOpen(tool)} onPointerEnter={() => setHot(true)} onPointerMove={move} onPointerLeave={leave}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(tool); } }}
      className="relative flex flex-col overflow-hidden rounded-2xl border border-cyan-400/20 hover:border-cyan-300/50 p-5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
      style={{ background: "rgba(10,17,34,0.72)", backdropFilter: "blur(16px)", transition: "transform 0.15s ease-out, border-color 0.2s", transformStyle: "preserve-3d", willChange: "transform" }}>
      {hot && <CardField color={tool.brandColor} />}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none transition-opacity duration-200" style={{ opacity: hot ? 1 : 0, background: "radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.16), transparent 45%)" }} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <BrandIcon color={tool.brandColor} mono={tool.monogram} />
          <div className="min-w-0"><h3 className="text-lg font-semibold text-slate-50 tracking-tight truncate">{tool.name}</h3><p className="text-xs text-slate-500 truncate">{tool.domain}</p></div>
        </div>
        <button type="button" aria-label={saved ? "Remove bookmark" : "Bookmark tool"} aria-pressed={saved} onClick={(e) => { e.stopPropagation(); onToggle(tool.id); }} className="p-2 -m-2 rounded-full text-slate-400 hover:text-cyan-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
          <Bookmark size={18} fill={saved ? "#00F0FF" : "none"} color={saved ? "#00F0FF" : "currentColor"} />
        </button>
      </div>
      <p className="relative mt-4 text-sm text-slate-400 leading-relaxed line-clamp-3 flex-1">{tool.summary}</p>
      <div className="relative mt-4 flex flex-wrap items-center gap-2">
        <Badge cls="text-cyan-200 border-cyan-300/30">{tool.subSystems.length} Sub-Models / Modes</Badge>
        <Badge cls={priceStyle[tool.pricing]}>{tool.pricing}</Badge>
        {tool.isHiddenGem && <Badge cls="text-cyan-200 border-cyan-300/40"><Gem size={11} className="inline mr-1 -mt-0.5" />Hidden Gem</Badge>}
      </div>
      <span className="relative mt-4 text-xs tracking-widest text-cyan-300">INSPECT ARCHITECTURE →</span>
    </div>
  );
}

/* ---------- APP ---------- */
export default function App() {
  const [domain, setDomain] = useState("All Systems");
  const [role, setRole] = useState("All Roles");
  const [gems, setGems] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [q, setQ] = useState("");
  const [saved, setSaved] = useState(loadSaved);
  const [active, setActive] = useState(null);
  const [suggest, setSuggest] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speed, setSpeed] = useState("calm");
  const [themeIx, setThemeIx] = useState(0);
  const [shown, setShown] = useState(PAGE);
  useEffect(() => { setShown(PAGE); }, [domain, role, gems, onlySaved, q]);
  const dirRef = useRef(null);
  const toggleSave = useCallback((id) => { setSaved((s) => { const n = s.includes(id) ? s.filter((x) => x !== id) : [...s, id]; persistSaved(n); return n; }); }, []);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return TOOLS.filter((t) => (domain === "All Systems" || t.domain === domain) && (role === "All Roles" || t.roles.includes(role)) && (!gems || t.isHiddenGem) && (!onlySaved || saved.includes(t.id)) &&
      (!s || [t.name, t.domain, t.subFunction, t.summary, t.roles.join(" "), t.useCases.join(" "), t.ioFlow.engine, t.subSystems.map((x) => x.name + " " + x.role + " " + x.detail).join(" ")].join(" ").toLowerCase().includes(s)));
  }, [domain, role, gems, onlySaved, q, saved]);
  const filtered = domain !== "All Systems" || role !== "All Roles" || gems || onlySaved || q.trim() !== "";
  const reset = () => { setDomain("All Systems"); setRole("All Roles"); setGems(false); setOnlySaved(false); setQ(""); };
  const copyEmail = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(EMAIL); ok = true; } catch (e) {
      try { const ta = document.createElement("textarea"); ta.value = EMAIL; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); ok = document.execCommand("copy"); document.body.removeChild(ta); } catch (e2) { ok = false; }
    }
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 2000); }
  };

  return (
    <div className="relative min-h-screen text-slate-400 antialiased" style={{ background: "radial-gradient(ellipse at 70% -10%, #091124 0%, #050811 60%)", fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" }}>
      <SpatialBackground speed={speed === "hyper" ? 2.6 : 1} rgb={THEMES[themeIx]} />
      <style>{"@keyframes aselixBreathe{0%,100%{box-shadow:0 0 0 1px rgba(0,240,255,.15),0 0 24px rgba(0,240,255,.05)}50%{box-shadow:0 0 0 1px rgba(0,240,255,.5),0 0 44px rgba(0,240,255,.18)}}.aselix-breathe{animation:aselixBreathe 4.5s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.aselix-breathe{animation:none}}"}</style>
      <div className="relative" style={{ zIndex: 1 }}>
        <header className="sticky top-0 z-40 border-b border-cyan-400/15 backdrop-blur-xl" style={{ background: "rgba(5,8,17,0.7)" }}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-16 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0"><Logo />
              <div className="min-w-0 leading-tight"><div className="text-slate-50 font-semibold tracking-[0.4em]">ASELIX</div><div className="hidden sm:block text-[10px] tracking-[0.25em] text-cyan-300/80">// INTELLIGENCE ARCHITECTURE</div></div>
            </div>
            <div className="flex items-center gap-1 rounded-full border border-cyan-400/20 px-1.5 py-1" role="group" aria-label="Core telemetry">
              {["calm", "hyper"].map((m) => <button key={m} type="button" aria-pressed={speed === m} onClick={() => setSpeed(m)} className={"rounded-full px-2.5 py-1 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 " + (speed === m ? "bg-cyan-400/20 text-cyan-100" : "text-slate-400 hover:text-slate-200")}>{m === "calm" ? "Calm" : "Hyper"}</button>)}
              <span className="w-px h-4 bg-cyan-400/20 mx-0.5" />
              {THEMES.map((t, i) => <button key={t.name} type="button" aria-label={t.name} title={t.name} aria-pressed={themeIx === i} onClick={() => setThemeIx(i)} className="w-5 h-5 rounded-full border-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white" style={{ background: t.hex, borderColor: themeIx === i ? "#fff" : "transparent", opacity: themeIx === i ? 1 : 0.55 }} />)}
            </div>
            <button type="button" onClick={() => setSuggest(true)} className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 px-3.5 py-2 text-sm text-slate-300 hover:border-cyan-300/60 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"><Plus size={15} />Suggest Tool</button>
          </div>
        </header>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-28 pb-24 sm:pb-40">
          <div className="max-w-xl">
            <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-slate-50 leading-tight">Every AI system, mapped to its parts</h1>
            <p className="mt-5 leading-relaxed">Browse {TOOLS.length} ecosystems and open each one to see its models, modes and sub-tools, from frontier assistants to specialist engineering platforms.</p>
            <button type="button" onClick={() => dirRef.current && dirRef.current.scrollIntoView({ behavior: "smooth" })} className="mt-7 rounded-full border border-cyan-300/40 text-cyan-100 px-6 py-2.5 hover:bg-cyan-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">Browse the directory</button>
          </div>
        </section>

        <main ref={dirRef} className="max-w-6xl mx-auto px-4 sm:px-6 pb-10">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} type="search" aria-label="Search tools" placeholder="Search by name, model, capability or use case" className="w-full rounded-2xl border border-cyan-400/20 focus:border-cyan-300/60 pl-11 pr-4 py-3.5 text-slate-100 placeholder-slate-500 focus:outline-none backdrop-blur-xl" style={{ background: "rgba(10,17,34,0.72)" }} />
          </div>
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Domains">{DOMAINS.map((d) => <Pill key={d} active={domain === d} onClick={() => setDomain(d)}>{d}</Pill>)}</div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {ROLES.map((r) => <Pill key={r} small active={role === r} onClick={() => setRole(r)}>{r}</Pill>)}
            <span className="w-px h-5 bg-cyan-400/20 mx-1" />
            <button type="button" aria-pressed={gems} onClick={() => setGems((v) => !v)} className={"inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs tracking-widest transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 " + (gems ? "bg-cyan-400 text-[#050811] border-cyan-300" : "border-cyan-300/40 text-cyan-200 hover:bg-cyan-400/10")}><Gem size={13} />HIDDEN GEMS</button>
            <button type="button" aria-pressed={onlySaved} onClick={() => setOnlySaved((v) => !v)} className={"inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 " + (onlySaved ? "bg-cyan-400/15 border-cyan-300/60 text-cyan-100" : "border-cyan-400/20 text-slate-400 hover:border-cyan-300/50")}><Bookmark size={13} />Saved ({saved.length})</button>
          </div>
          <div className="mt-6 flex items-center justify-between text-sm" aria-live="polite">
            <span>{results.length} {results.length === 1 ? "ecosystem" : "ecosystems"} found</span>
            {filtered && <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-100"><RotateCcw size={14} />Reset filters</button>}
          </div>
          {results.length ? (
            <><div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{results.slice(0, shown).map((t) => <ToolCard key={t.id} tool={t} saved={saved.includes(t.id)} onOpen={setActive} onToggle={toggleSave} />)}</div>
            {results.length > shown && <div className="mt-8 text-center"><button type="button" onClick={() => setShown((n) => n + PAGE)} className="rounded-full border border-cyan-300/40 text-cyan-100 px-6 py-2.5 hover:bg-cyan-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">Show more ({results.length - shown} remaining)</button></div>}</>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-cyan-400/25 p-10 text-center">
              <p className="text-slate-200 text-lg">No ecosystems match these filters</p>
              <p className="mt-1 text-sm">{onlySaved && !saved.length ? "Bookmark a tool to see it here." : "Try a broader search or clear a filter."}</p>
              <button type="button" onClick={reset} className="mt-5 inline-flex items-center gap-2 rounded-full bg-cyan-400 text-[#050811] font-medium px-5 py-2 hover:bg-cyan-300"><RotateCcw size={15} />Reset filters</button>
            </div>
          )}
        </main>

        <footer className="border-t border-cyan-400/15 mt-10 backdrop-blur-xl" style={{ background: "rgba(5,8,17,0.6)" }}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col items-center gap-6 text-center">
            <div className="flex items-center gap-3"><Logo size={30} /><span className="text-slate-50 font-semibold tracking-[0.4em]">ASELIX</span></div>
            <div className="flex items-center gap-3">{SOCIALS.map(({ label, href, Icon }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="w-11 h-11 flex items-center justify-center rounded-full border border-cyan-400/20 text-slate-400 hover:text-cyan-200 hover:border-cyan-300/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"><Icon size={18} /></a>)}</div>
            <button type="button" onClick={copyEmail} className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 px-5 py-2.5 text-sm text-slate-300 hover:border-cyan-300/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">{copied ? <Check size={15} className="text-cyan-300" /> : <Copy size={15} />}{copied ? "Email copied" : EMAIL}</button>
            <p className="text-xs text-slate-500">© {new Date().getFullYear()} ASELIX. Asem.</p>
          </div>
        </footer>
      </div>
      {active && <ToolModal tool={active} saved={saved.includes(active.id)} onToggle={toggleSave} onClose={() => setActive(null)} />}
      {suggest && <SuggestModal onClose={() => setSuggest(false)} />}
    </div>
  );
}