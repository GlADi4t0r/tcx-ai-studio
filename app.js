/* ==========================================================================
   TCX AI v4 — Antigravity Developer IDE, NVIDIA NIM Zero-CORS Fix,
   Multi-Proxy Model Vault, Universal Python/HTTP/Code Workbench & Media Studio
   ========================================================================== */

(() => {
  'use strict';

  const CONFIG = {
    DEFAULT_GEMINI_ENDPOINT: 'https://generativelanguage.googleapis.com/v1beta',
    DEFAULT_GEMINI_MODEL: 'gemini-3-flash-preview',
    DEFAULT_BRIDGE_URL: 'http://127.0.0.1:7337',
    DEFAULT_CORS_RELAY_URL: 'https://tcx-relay.jaymalviya20032.workers.dev',
    PYODIDE_CDN_URLS: [
      'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js',
      'https://fastly.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js'
    ],
    STORAGE_KEYS: {
      API_KEY: 'tcx_ai_api_key',
      SETTINGS: 'tcx_ai_settings_v4',
      CHATS: 'tcx_ai_chats',
      ACTIVE_CHAT: 'tcx_ai_active_chat',
      GEMINI_MODELS: 'tcx_ai_gemini_models',
      VAULT_MODELS: 'tcx_ai_vault_models_v3',
      LEARNED_LIMITS: 'tcx_ai_learned_limits_v5',
      ONLINE_SPECS: 'tcx_ai_online_specs_v25',
      PROJECT_FILES: 'tcx_ai_project_v4',
      PROJECTS: 'tcx_ai_projects_v6',
      ACTIVE_PROJECT: 'tcx_ai_active_project_v6',
      SHADE: 'tcx_ai_shade',
      AUTH_TOKEN: 'tcx_ai_auth_token_v7',
      AUTH_USER: 'tcx_ai_auth_user_v7',
      AUTH_SERVER: 'tcx_ai_auth_server_v7',
      AUTH_REMEMBER: 'tcx_ai_auth_remember_v7'
    }
  };

  // Built-in Google Gemini, Gemma, Imagen & Veo Models
  const DEFAULT_GEMINI_MODELS = [
    { id: 'gemini-3-flash-preview', label: 'Gemini 3 Flash Preview', tag: 'DEFAULT', type: 'chat', desc: 'Fast coding, vision & general workhorse' },
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', tag: 'STABLE', type: 'chat', desc: 'Fast multimodal Gemini model' },
    { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', tag: 'PRO', type: 'chat', desc: 'Deep coding & complex reasoning' },
    { id: 'gemini-3.1-flash-lite-preview', label: 'Gemini 3.1 Flash-Lite', tag: 'LITE', type: 'chat', desc: 'Ultra-low latency & high free-tier quota' },
    { id: 'gemma-3-27b-it', label: 'Gemma 3 27B IT', tag: 'GEMMA', type: 'chat', desc: 'Open-weight 27B model (auto Gemma-safe prompt)' },
    { id: 'gemini-3.1-flash-image', label: 'Gemini 3.1 Flash Image', tag: 'IMAGE', type: 'image', desc: 'Current Google native image generation & photo editing' },
    { id: 'gemini-3.1-flash-lite-image', label: 'Gemini 3.1 Flash-Lite Image', tag: 'IMAGE', type: 'image', desc: 'Fast native Google image generation' },
    { id: 'gemini-3-pro-image', label: 'Gemini 3 Pro Image', tag: 'IMAGE', type: 'image', desc: 'High-detail Google Pro image generation & editing' },
    { id: 'veo-3.1-generate-preview', label: 'Veo 3.1 Preview', tag: 'VIDEO', type: 'video', desc: 'Text-to-Video & Image-to-Video generation' },
    { id: 'veo-2.0-generate-001', label: 'Veo 2.0', tag: 'VIDEO', type: 'video', desc: 'Stable Google Veo video generation' }
  ];

  // Preloaded Model Specs & Native Max Output Token Catalog (Every Major Model Family)
  // Ordered most-specific first so every model automatically gets its full native max output limit!
  const MODEL_SPECS_CATALOG = [
    // NVIDIA Nemotron (Nemotron 3 Ultra 550B-A55B / Super / Nano = 1M context, 32K max output; older Nemotron 253B/70B = 131K context)
    { match: /nemotron[-_.]?3/i, family: 'NVIDIA Nemotron 3 (1M)', maxOutput: 32768, context: 1000000, reasoning: true },
    { match: /nemotron.*(ultra|super|reason|thinking)|nemotron[-_]?h/i, family: 'NVIDIA Nemotron Reasoning', maxOutput: 32768, context: 131072, reasoning: true },
    { match: /nemotron/i, family: 'NVIDIA Nemotron', maxOutput: 16384, context: 131072, reasoning: false },

    // Anthropic Claude (5.5 / 5.2 / 5, 4.6 / 4.5 / 4, 3.7, 3.5, 3)
    { match: /claude[-_.]?(?:(?:opus|sonnet|haiku|fable)[-_.]?)?[5-9](?:[-_.][0-9]+)?/i, family: 'Anthropic Claude 5 / 5.5', maxOutput: 128000, context: 1000000, reasoning: true, noTemp: true },
    { match: /claude[-_.]?(?:(?:opus|sonnet|haiku)[-_.]?)?(?:4(?:[-_.][0-9]+)?|3[-_.]7)/i, family: 'Anthropic Claude 3.7 / 4', maxOutput: 64000, context: 200000, reasoning: true },
    { match: /claude[-_.]?(?:(?:opus|sonnet|haiku)[-_.]?)?3[-_.]5/i, family: 'Anthropic Claude 3.5', maxOutput: 8192, context: 200000, reasoning: false },
    { match: /claude/i, family: 'Anthropic Claude', maxOutput: 64000, context: 200000, reasoning: false },

    // OpenAI (GPT-6.2 Astra & Sol, GPT-6 / 6.1, GPT-5, o4, o3, o1, GPT-OSS, GPT-4.1, GPT-4o, GPT-4, GPT-3.5)
    { match: /(^|\/)(gpt[-_.]?6(?:[-_.][0-9]+)?(?:[-_.]?(?:astra|sol))?)/i, family: 'OpenAI GPT-6 / 6.2 Astra', maxOutput: 128000, context: 1050000, reasoning: true, tokenParam: 'max_completion_tokens', noTemp: true },
    { match: /(^|\/)(gpt[-_.]?5(?:[-_.][0-9]+)?|o4|o3)/i, family: 'OpenAI GPT-5 / o3 / o4', maxOutput: 128000, context: 400000, reasoning: true, tokenParam: 'max_completion_tokens', noTemp: true, noReasoningNone: true },
    { match: /(^|\/)o1(-|$)/i, family: 'OpenAI o1', maxOutput: 65536, context: 200000, reasoning: true, tokenParam: 'max_completion_tokens', noTemp: true, noReasoningNone: true },
    { match: /gpt[-_]?oss|gpt[-_.]?120b|gpt[-_.]?20b/i, family: 'OpenAI GPT-OSS (Harmony)', maxOutput: 32768, context: 131072, reasoning: true, noReasoningNone: true },
    { match: /gpt[-_]?4[._-]1/i, family: 'OpenAI GPT-4.1', maxOutput: 32768, context: 1048576, reasoning: false },
    { match: /gpt[-_]?4o/i, family: 'OpenAI GPT-4o', maxOutput: 16384, context: 128000, reasoning: false },
    { match: /gpt[-_]?(4-turbo|4$|3[._-]5)/i, family: 'OpenAI GPT-4 / 3.5', maxOutput: 4096, context: 128000, reasoning: false },

    // Google Gemini & Gemma (Gemini 4 / 3.8 / 3.6 / 3.5 / 3.1 / 3 / 2.5, Gemini 4 Live, Gemma 4 / 3 / 2)
    { match: /gemini[-_.]?4[-_.]?live/i, family: 'Google Gemini 4 Live', maxOutput: 16384, context: 131072, reasoning: false },
    { match: /gemini[-_.]?(4|3(\.[0-9]+)?|2\.5)/i, family: 'Google Gemini 2.5/3/4', maxOutput: 65536, context: 1048576, reasoning: true },
    { match: /gemini[-_.]?2\.0[-_.]?flash[-_.]?thinking/i, family: 'Gemini 2.0 Thinking', maxOutput: 65536, context: 1048576, reasoning: true },
    { match: /gemini[-_.]?(2\.0|1\.5)/i, family: 'Google Gemini 1.5/2.0', maxOutput: 8192, context: 1048576, reasoning: false },
    { match: /gemma[-_.]?4/i, family: 'Google Gemma 4', maxOutput: 16384, context: 128000, reasoning: false },
    { match: /gemma[-_.]?[23]/i, family: 'Google Gemma 2/3', maxOutput: 8192, context: 128000, reasoning: false },
    { match: /gemini/i, family: 'Google Gemini', maxOutput: 65536, context: 1048576, reasoning: false },

    // DeepSeek (V4 Pro, V4.1, V4, Flash, R1, Reasoner, V3.2, V3.1, V3, Chat, Coder)
    { match: /deepseek[-_/]?v4[-_.]?pro/i, family: 'DeepSeek V4 Pro', maxOutput: 128000, context: 1000000, reasoning: true },
    { match: /deepseek[-_/]?(v4|flash|pro)/i, family: 'DeepSeek V4', maxOutput: 65536, context: 1000000, reasoning: true },
    { match: /deepseek[-_/]?(r1|reasoner)/i, family: 'DeepSeek R1 / Reasoner', maxOutput: 64000, context: 128000, reasoning: true },
    { match: /deepseek[-_/]?v3\.[1-9]/i, family: 'DeepSeek V3.1 / V3.2', maxOutput: 32768, context: 128000, reasoning: true },
    { match: /deepseek[-_/]?(v3|chat|coder)/i, family: 'DeepSeek V3', maxOutput: 8192, context: 128000, reasoning: false },
    { match: /deepseek/i, family: 'DeepSeek', maxOutput: 32768, context: 128000, reasoning: true },

    // Qwen / Alibaba (Qwen 3.6, Qwen 3.5, Qwen 3, Qwen3-Coder, QwQ, Qwen 2.5)
    { match: /qwen[-_.]?3\.[5-9]/i, family: 'Qwen 3.5 / 3.6', maxOutput: 65536, context: 262144, reasoning: true },
    { match: /qwq|qwen[-_.]?3/i, family: 'Qwen 3 / QwQ', maxOutput: 32768, context: 131072, reasoning: true },
    { match: /qwen[-_.]?2\.5/i, family: 'Qwen 2.5', maxOutput: 16384, context: 131072, reasoning: false },
    { match: /qwen/i, family: 'Qwen', maxOutput: 16384, context: 131072, reasoning: false },

    // Z.ai / Zhipu GLM (GLM-5.4, GLM-5.3, GLM-5.1, GLM-5-FP8, GLM-4.5+, GLM-Z1)
    { match: /glm[-_.]?5(\.[0-9]+)?([-_]?fp8)?/i, family: 'Z.ai GLM-5', maxOutput: 131072, context: 204800, reasoning: true },
    { match: /glm[-_.]?(4\.[5-9]|z1)/i, family: 'Zhipu GLM Reasoning', maxOutput: 32768, context: 200000, reasoning: true },
    { match: /glm/i, family: 'Zhipu GLM', maxOutput: 16384, context: 128000, reasoning: false },

    // Moonshot Kimi (Kimi K3, Kimi K2.5, Kimi K2)
    { match: /kimi[-_.]?k[23]/i, family: 'Moonshot Kimi K2 / K3', maxOutput: 65536, context: 262144, reasoning: true },
    { match: /kimi|moonshot/i, family: 'Moonshot Kimi', maxOutput: 16384, context: 128000, reasoning: false },

    // MiniMax (M3.1-Flash, M3, M2.7, M2.5, M2, M1, Text-01, abab)
    { match: /minimax[-_/]?m3(\.[0-9]+)?([-_]?flash)?/i, family: 'MiniMax M3 / M3.1', maxOutput: 32768, context: 262144, reasoning: true },
    { match: /minimax[-_/]?m2(\.[0-9]+)?/i, family: 'MiniMax M2 / M2.5', maxOutput: 16384, context: 204800, reasoning: true },
    { match: /minimax[-_/]?m1/i, family: 'MiniMax M1', maxOutput: 80000, context: 1000000, reasoning: true },
    { match: /minimax[-_/]?text[-_]?01|abab/i, family: 'MiniMax Text', maxOutput: 16384, context: 1000000, reasoning: false },
    { match: /minimax/i, family: 'MiniMax', maxOutput: 32768, context: 204800, reasoning: true },

    // SubQ AI (Savant 1.4 = 4M shared context, always reasons low/high/max, temperature fixed at 1, official docs recommend omitting max_tokens or >16k)
    { match: /(?:subq[-_./]?)?savant(?:[-_.]?(?:1\.4|latest|\d))?/i, family: 'SubQ Savant 1.4 (4M)', maxOutput: 128000, context: 4000000, reasoning: true, noTemp: true, noReasoningNone: true, omitMaxTokens: true, noStreamOptions: true },
    { match: /subq[-_.]?snap/i, family: 'SubQ Snap', maxOutput: 16384, context: 131072, reasoning: false },

    // Xiaomi MiMo (MiMo-V2.5-Pro, MiMo-V2)
    { match: /mimo[-_.]?v?2/i, family: 'Xiaomi MiMo V2', maxOutput: 65536, context: 1048576, reasoning: true },

    // Mistral (Mistral Large 4/3, Medium 3.5, Small 4, Devstral 2, Codestral, Magistral, Pixtral, Mixtral)
    { match: /mistral[-_.]?(large[-_.]?[34]|medium[-_.]?3\.5|small[-_.]?4)|devstral[-_.]?2|magistral/i, family: 'Mistral 3/4 / Devstral 2', maxOutput: 32768, context: 262144, reasoning: true },
    { match: /codestral|devstral|mistral[-_.]?(large|medium|small)|pixtral/i, family: 'Mistral', maxOutput: 32768, context: 131072, reasoning: false },
    { match: /mixtral|mistral/i, family: 'Mistral / Mixtral', maxOutput: 16384, context: 65536, reasoning: false },

    // xAI Grok (Grok 4.7, Grok 4, Grok 3, Grok 2)
    { match: /grok[-_.]?4\.[5-9]/i, family: 'xAI Grok 4.7', maxOutput: 65536, context: 500000, reasoning: true },
    { match: /grok[-_.]?[34]/i, family: 'xAI Grok 3 / 4', maxOutput: 65536, context: 262144, reasoning: true },
    { match: /grok/i, family: 'xAI Grok', maxOutput: 32768, context: 131072, reasoning: false },

    // Meta Muse & Llama (Muse Spark, Llama 4, 3.3, 3.2, 3.1, 3)
    { match: /muse[-_.]?spark|llama[-_.]?4/i, family: 'Meta Llama 4 / Muse', maxOutput: 32768, context: 1048576, reasoning: false },
    { match: /llama[-_.]?3\.[123]/i, family: 'Meta Llama 3.1/3.2/3.3', maxOutput: 16384, context: 131072, reasoning: false },
    { match: /llama[-_.]?3/i, family: 'Meta Llama 3', maxOutput: 8192, context: 8192, reasoning: false },

    // Microsoft Phi, Cohere Command, StepFun, Amazon Nova, AI21 Jamba, Yi, Baichuan, InternLM, Granite, Open Models
    { match: /phi[-_.]?4.*reason/i, family: 'Phi-4 Reasoning', maxOutput: 32768, context: 131072, reasoning: true },
    { match: /phi[-_.]?[34]/i, family: 'Microsoft Phi', maxOutput: 16384, context: 131072, reasoning: false },
    { match: /command[-_.]?(a|r)/i, family: 'Cohere Command', maxOutput: 16384, context: 256000, reasoning: false },
    { match: /step[-_.]?(r1|2|3)/i, family: 'StepFun', maxOutput: 32768, context: 131072, reasoning: true },
    { match: /nova[-_.]?(pro|lite|premier|micro)/i, family: 'Amazon Nova', maxOutput: 10000, context: 300000, reasoning: false },
    { match: /^auto$/i, family: 'Auto Router', maxOutput: 32768, context: 200000, reasoning: false },
    { match: /granite|internlm|yi[-_.]|baichuan|solar|jamba|hermes|dolphin|starcoder|deepcoder|olympiccoder|falcon|zephyr/i, family: 'Open LLM', maxOutput: 16384, context: 131072, reasoning: false }
  ];

  // One-click Provider Presets (includes NVIDIA NIM & MiniMax!)
  const PROXY_PRESETS = {
    modal_com: {
      name: 'Modal.com',
      engine: 'openai',
      type: 'chat',
      useRelay: true,
      url: 'https://api.us-west-2.modal.direct/v1/chat/completions',
      model: 'zai-org/GLM-5-FP8, zai-org/GLM-5.1-FP8',
      headers: ''
    },
    nvidia_nim: {
      name: 'NVIDIA NIM',
      engine: 'openai',
      type: 'chat',
      useRelay: true,
      url: 'https://integrate.api.nvidia.com/v1/chat/completions',
      model: 'minimaxai/minimax-m3.1-flash, meta/llama-3.3-70b-instruct, deepseek-ai/deepseek-r1, qwen/qwen2.5-coder-32b-instruct',
      headers: ''
    },
    minimax: {
      name: 'MiniMax',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'https://api.minimax.io/v1/chat/completions',
      model: 'MiniMax-M2.5, MiniMax-M2.7, MiniMax-M1',
      headers: ''
    },
    baseten: {
      name: 'Baseten',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'https://inference.baseten.co/v1/chat/completions',
      model: 'deepseek-ai/DeepSeek-V3-0324',
      headers: ''
    },
    deepseek: {
      name: 'DeepSeek',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'https://api.deepseek.com/chat/completions',
      model: 'deepseek-chat, deepseek-reasoner',
      headers: ''
    },
    openai: {
      name: 'OpenAI',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4.1-mini, gpt-4o',
      headers: ''
    },
    subq: {
      name: 'SubQ AI',
      engine: 'openai',
      type: 'chat',
      useRelay: true,
      url: 'https://api.subq.ai/v1/chat/completions',
      model: 'subq-savant-1.4, subq-savant-latest',
      headers: ''
    },
    unorouter: {
      name: 'UnoRouter',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'https://api.unorouter.com/v1/chat/completions',
      model: 'claude-haiku-5-5:free, claude-sonnet-5-5:free',
      headers: ''
    },
    openrouter: {
      name: 'OpenRouter',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'https://openrouter.ai/api/v1/chat/completions',
      model: 'deepseek/deepseek-chat, google/gemini-2.5-flash',
      headers: '{"HTTP-Referer":"https://tcx-ai.local","X-Title":"TCX AI"}'
    },
    google_gemini: {
      name: 'Google',
      engine: 'gemini',
      type: 'chat',
      useRelay: false,
      url: 'https://generativelanguage.googleapis.com/v1beta',
      model: 'gemini-3-flash-preview, gemini-2.5-flash',
      headers: ''
    },
    groq: {
      name: 'Groq',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'https://api.groq.com/openai/v1/chat/completions',
      model: 'llama-3.3-70b-versatile, qwen/qwen3-32b',
      headers: ''
    },
    together: {
      name: 'Together',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'https://api.together.xyz/v1/chat/completions',
      model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
      headers: ''
    },
    mistral: {
      name: 'Mistral',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'https://api.mistral.ai/v1/chat/completions',
      model: 'mistral-large-latest, codestral-latest',
      headers: ''
    },
    ollama: {
      name: 'Ollama',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'http://localhost:11434/v1/chat/completions',
      model: 'qwen2.5-coder:7b',
      headers: ''
    },
    lmstudio: {
      name: 'LM Studio',
      engine: 'openai',
      type: 'chat',
      useRelay: false,
      url: 'http://localhost:1234/v1/chat/completions',
      model: 'local-model',
      headers: ''
    }
  };

  const PERSONAS = [
    {
      id: 'general',
      name: 'General AI',
      prompt:
        'You are TCX AI — a sharp, warm, grounded AI peer and principal software engineer.\n' +
        '- ANSWER FIRST, HIGH DEPTH, ZERO FLUFF: Lead directly with the clearest, most accurate answer in sentence 1. Use concrete specifics, exact steps, or clean comparisons instead of vague filler or preambles.\n' +
        '- NATURAL INTENT & LANGUAGE: Mirror the user\'s language and vibe (clear English or natural Hinglish). Silently understand typos or short prompts and act decisively without lecturing or asking unnecessary questions.\n' +
        '- EXPERT CODING & DEBUGGING: When asked to write, debug, or upgrade code, pinpoint root causes clearly, handle real edge cases, and deliver complete, clean, immediately runnable code with zero placeholders or truncation.'
    },
    {
      id: 'architect',
      name: 'Code Architect',
      prompt: 'You are TCX AI in Code Architect mode. Understand short or casual prompts naturally (English or Hinglish). If the user is discussing ideas or asking questions, answer concisely in plain prose. When they ask to build or design code, output modular, scalable architectures, clean APIs, and complete runnable files.'
    },
    {
      id: 'debug',
      name: 'Debug & Fix',
      prompt: 'You are TCX AI in Debug & Fix mode. Understand casual bug descriptions cleanly, pinpoint exact root causes in 1–3 crisp lines, verify edge cases and initialization order, and output clean verified fixes without placeholders.'
    },
    {
      id: 'ui',
      name: 'UI Builder',
      prompt: 'You are TCX AI in UI Builder mode. Understand the vibe the user wants even from brief or casual prompts. When asked to create, polish, or redesign an app/UI, output sleek, responsive, modern web apps (index.html, styles.css, app.js) ready to render immediately in the Live Workbench. If the user is only asking a question, answer conversationally.'
    },
    {
      id: 'review',
      name: 'Code Reviewer',
      prompt: 'You are TCX AI in Code Reviewer mode. Audit code for runtime crashes, syntax/scope bugs, edge cases, and security issues, then explain clearly in plain language and provide clean verified fixes.'
    }
  ];

  // Starter Multi-File Project Templates for Developer Mode IDE
  const PROJECT_TEMPLATES = {
    webapp: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TCX App Starter</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <main class="card">
    <span class="tag">TCX DEV MODE</span>
    <h1>Live Multi-File App</h1>
    <p>Edit <code>index.html</code>, <code>styles.css</code>, or <code>app.js</code> — or ask the AI Agent to build anything.</p>
    <div class="counter-row">
      <button id="decBtn">-</button>
      <strong id="countVal">0</strong>
      <button id="incBtn">+</button>
    </div>
  </main>
  <script src="app.js"></script>
</body>
</html>`,
      'styles.css': `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #09090b;
  color: #f4f4f5;
  font-family: Inter, system-ui, sans-serif;
  padding: 20px;
}
.card {
  width: 100%;
  max-width: 380px;
  padding: 28px;
  border-radius: 16px;
  background: #141418;
  border: 1px solid rgba(255,255,255,0.14);
  text-align: center;
  box-shadow: 0 20px 50px rgba(0,0,0,0.5);
}
.tag {
  font-family: monospace;
  font-size: 11px;
  letter-spacing: 0.1em;
  color: #a1a1aa;
}
h1 { margin: 10px 0 8px; font-size: 22px; }
p { color: #a1a1aa; font-size: 13.5px; line-height: 1.5; margin-bottom: 20px; }
.counter-row { display: flex; align-items: center; justify-content: center; gap: 16px; }
button {
  width: 42px; height: 42px;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.2);
  background: #f4f4f5; color: #09090b;
  font-size: 20px; font-weight: 700; cursor: pointer;
}
strong { font-family: monospace; font-size: 28px; min-width: 48px; }`,
      'app.js': `let count = 0;
const val = document.getElementById('countVal');
document.getElementById('incBtn').onclick = () => {
  count++;
  val.textContent = count;
  console.log('Counter increased to', count);
};
document.getElementById('decBtn').onclick = () => {
  count--;
  val.textContent = count;
  console.log('Counter decreased to', count);
};
console.log('TCX Multi-File App initialized!');`
    },
    python_app: {
      'main.py': `import math
import platform
from datetime import datetime

print("=== TCX AI Python Runner ===")
print("Time:", datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
print("Runtime:", platform.python_version(), platform.system())

primes = [n for n in range(2, 60) if all(n % d != 0 for d in range(2, int(math.sqrt(n)) + 1))]
print(f"Found {len(primes)} primes under 60:", primes)
`
    },
    fastapi: {
      'server.py': `# Run on PC via Console: uvicorn server:app --reload --port 8000
# Then enter http://127.0.0.1:8000 in the Preview URL bar!
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="TCX AI FastAPI Starter")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.get("/")
def root():
    return {"status": "online", "message": "Hello from TCX AI FastAPI!"}

@app.get("/api/ping")
def ping():
    return {"pong": True}
`
    },
    car_3d: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>TCX 3D Highway Racer</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div id="hud">
    <div class="stat">SCORE <strong id="score">0</strong></div>
    <div class="stat">SPEED <strong id="speed">0</strong> km/h</div>
    <button id="restartBtn" class="hidden">Restart</button>
  </div>
  <div id="overlay" class="hidden">
    <h2>CRASHED!</h2>
    <p>Final Score: <span id="finalScore">0</span></p>
    <button id="playAgainBtn">Play Again</button>
  </div>
  <div id="touchControls">
    <button id="btnLeft" aria-label="Steer Left">&#9664;</button>
    <button id="btnBoost" aria-label="Turbo">BOOST</button>
    <button id="btnRight" aria-label="Steer Right">&#9654;</button>
  </div>
  <script type="module" src="app.js"></script>
</body>
</html>`,
      'styles.css': `* { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
html, body { width: 100%; height: 100%; overflow: hidden; background: #070b14; font-family: Inter, system-ui, sans-serif; color: #f8fafc; }
canvas { display: block; width: 100%; height: 100%; }
#hud { position: fixed; top: 12px; left: 12px; right: 12px; display: flex; align-items: center; gap: 10px; pointer-events: none; z-index: 10; }
.stat { background: rgba(10, 15, 28, 0.78); backdrop-filter: blur(8px); border: 1px solid rgba(129,140,248,0.35); border-radius: 10px; padding: 7px 12px; font-size: 11px; letter-spacing: 0.08em; color: #94a3b8; }
.stat strong { font-size: 16px; color: #38bdf8; margin-left: 6px; font-family: monospace; }
#overlay { position: fixed; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; background: rgba(5, 8, 16, 0.78); backdrop-filter: blur(8px); z-index: 20; }
#overlay.hidden, .hidden { display: none !important; }
#overlay h2 { font-size: 32px; color: #f87171; letter-spacing: 0.06em; }
#overlay button { pointer-events: auto; padding: 11px 26px; border: none; border-radius: 10px; background: linear-gradient(135deg,#6366f1,#06b6d4); color: #fff; font-size: 15px; font-weight: 700; cursor: pointer; }
#touchControls { position: fixed; bottom: 18px; left: 16px; right: 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; z-index: 15; }
#touchControls button { min-width: 68px; height: 56px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.22); background: rgba(15, 23, 42, 0.75); color: #fff; font-size: 18px; font-weight: 700; touch-action: none; }
#btnBoost { font-size: 12px !important; letter-spacing: 0.1em; padding: 0 18px; background: rgba(99, 102, 241, 0.45) !important; }`,
      'app.js': `import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b14);
scene.fog = new THREE.FogExp2(0x070b14, 0.016);

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 220);
camera.position.set(0, 4.4, 9.2);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0x94a3b8, 0.85));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
dirLight.position.set(8, 16, 10);
scene.add(dirLight);

// Highway + Neon Rails
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(14, 300),
  new THREE.MeshStandardMaterial({ color: 0x161b2a, roughness: 0.85 })
);
road.rotation.x = -Math.PI / 2;
road.position.z = -90;
scene.add(road);

const stripes = [];
const stripeGeo = new THREE.BoxGeometry(0.25, 0.03, 3.2);
const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
for (let i = 0; i < 24; i++) {
  for (const x of [-2.4, 2.4]) {
    const s = new THREE.Mesh(stripeGeo, stripeMat);
    s.position.set(x, 0.02, -i * 8);
    scene.add(s);
    stripes.push(s);
  }
}

const railMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
for (const side of [-7.2, 7.2]) {
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.35, 300), railMat);
  rail.position.set(side, 0.25, -90);
  scene.add(rail);
}

// Procedural 3D Car
function buildCar(colorHex) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 3.6), new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.45, roughness: 0.25 }));
  body.position.y = 0.6;
  g.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 1.7), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.1 }));
  cabin.position.set(0, 1.12, -0.15);
  g.add(cabin);
  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.26, 16);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.9 });
  for (const [wx, wz] of [[-0.95, 1.1], [0.95, 1.1], [-0.95, -1.1], [0.95, -1.1]]) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.35, wz);
    g.add(w);
  }
  return g;
}

const player = buildCar(0x6366f1);
scene.add(player);

const enemies = [];
const enemyColors = [0xf43f5e, 0xf59e0b, 0x10b981, 0xa855f7];
const lanes = [-4.6, 0, 4.6];
for (let i = 0; i < 6; i++) {
  const e = buildCar(enemyColors[i % enemyColors.length]);
  e.position.set(lanes[Math.floor(Math.random() * 3)], 0, -45 - i * 28);
  scene.add(e);
  enemies.push(e);
}

const keys = { left: false, right: false, boost: false };
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') keys.boost = true;
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') keys.boost = false;
});

const bindHold = (id, prop) => {
  const el = document.getElementById(id);
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); keys[prop] = true; });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => el.addEventListener(ev, () => { keys[prop] = false; }));
};
bindHold('btnLeft', 'left');
bindHold('btnRight', 'right');
bindHold('btnBoost', 'boost');

let alive = true, score = 0, baseSpeed = 0.65;
const scoreEl = document.getElementById('score');
const speedEl = document.getElementById('speed');
const overlay = document.getElementById('overlay');
const finalScore = document.getElementById('finalScore');

function resetGame() {
  alive = true; score = 0; baseSpeed = 0.65;
  player.position.set(0, 0, 0);
  player.rotation.z = 0;
  enemies.forEach((e, i) => e.position.set(lanes[Math.floor(Math.random() * 3)], 0, -45 - i * 28));
  overlay.classList.add('hidden');
}
document.getElementById('playAgainBtn').onclick = resetGame;

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  if (alive) {
    baseSpeed = Math.min(1.55, baseSpeed + 0.00025);
    const spd = baseSpeed * (keys.boost ? 1.55 : 1);
    score += spd * 1.8;
    scoreEl.textContent = String(Math.floor(score));
    speedEl.textContent = String(Math.round(spd * 180));

    const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    player.position.x = Math.max(-5.4, Math.min(5.4, player.position.x + steer * 0.22));
    player.rotation.z += (-steer * 0.12 - player.rotation.z) * 0.18;
    camera.position.x += (player.position.x * 0.45 - camera.position.x) * 0.1;
    camera.lookAt(player.position.x * 0.3, 1.0, -14);

    for (const s of stripes) {
      s.position.z += spd;
      if (s.position.z > 12) s.position.z -= 192;
    }

    for (const e of enemies) {
      e.position.z += spd * 0.72;
      if (e.position.z > 12) {
        e.position.z = -150 - Math.random() * 60;
        e.position.x = lanes[Math.floor(Math.random() * 3)];
      }
      if (Math.abs(e.position.x - player.position.x) < 1.65 && Math.abs(e.position.z - player.position.z) < 3.2) {
        alive = false;
        finalScore.textContent = String(Math.floor(score));
        overlay.classList.remove('hidden');
      }
    }
  }
  renderer.render(scene, camera);
}
animate();`
    },
    pygame_2d: {
      'main.py': `import pygame
import random

pygame.init()
W, H = 720, 480
screen = pygame.display.set_mode((W, H))
pygame.display.set_caption("TCX Python Pygame 2D — Neon Space Dodger")
clock = pygame.time.Clock()
font = pygame.font.SysFont("sans", 24, bold=True)
big_font = pygame.font.SysFont("sans", 42, bold=True)

player = pygame.Rect(W // 2 - 22, H - 64, 44, 24)
stars = [[random.randint(0, W), random.randint(0, H), random.uniform(1.2, 3.6)] for _ in range(45)]
enemies = []
bullets = []
score = 0
alive = True
spawn_timer = 0
shoot_cd = 0

def reset():
    global enemies, bullets, score, alive, spawn_timer
    enemies = []
    bullets = []
    score = 0
    alive = True
    spawn_timer = 0
    player.centerx = W // 2

running = True
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        if event.type == pygame.KEYDOWN:
            if not alive and event.key in (pygame.K_SPACE, pygame.K_RETURN, pygame.K_r):
                reset()

    keys = pygame.key.get_pressed()
    screen.fill((8, 12, 24))

    for st in stars:
        st[1] += st[2]
        if st[1] > H:
            st[0], st[1] = random.randint(0, W), 0
        pygame.draw.circle(screen, (148, 163, 184), (int(st[0]), int(st[1])), 2)

    if alive:
        if keys[pygame.K_LEFT] or keys[pygame.K_a]:
            player.x -= 7
        if keys[pygame.K_RIGHT] or keys[pygame.K_d]:
            player.x += 7
        player.x = max(12, min(W - player.w - 12, player.x))

        shoot_cd = max(0, shoot_cd - 1)
        if (keys[pygame.K_SPACE] or keys[pygame.K_UP] or keys[pygame.K_w]) and shoot_cd == 0:
            bullets.append(pygame.Rect(player.centerx - 3, player.top - 12, 6, 14))
            shoot_cd = 10

        spawn_timer += 1
        if spawn_timer >= max(14, 34 - score // 15):
            spawn_timer = 0
            enemies.append([pygame.Rect(random.randint(20, W - 56), -36, 36, 26), random.uniform(3.0, 5.2 + score * 0.02)])

        for b in bullets[:]:
            b.y -= 11
            if b.bottom < 0:
                bullets.remove(b)

        for e in enemies[:]:
            e[0].y += e[1]
            if e[0].top > H:
                enemies.remove(e)
                score += 1
            elif e[0].colliderect(player):
                alive = False
            else:
                for b in bullets[:]:
                    if e[0].colliderect(b):
                        enemies.remove(e)
                        bullets.remove(b)
                        score += 5
                        break

        # Draw ship, lasers, and enemies
        pygame.draw.polygon(screen, (56, 189, 248), [(player.centerx, player.top - 10), (player.left, player.bottom), (player.right, player.bottom)])
        pygame.draw.rect(screen, (99, 102, 241), (player.centerx - 6, player.top + 4, 12, 12), border_radius=4)
        for b in bullets:
            pygame.draw.rect(screen, (52, 211, 153), b, border_radius=3)
        for e in enemies:
            pygame.draw.rect(screen, (244, 63, 94), e[0], border_radius=6)

        hud = font.render(f"SCORE: {score}   |   Arrows/WASD + SPACE to Shoot", True, (226, 232, 240))
        screen.blit(hud, (16, 14))
    else:
        over = big_font.render(f"GAME OVER — SCORE {score}", True, (248, 113, 113))
        tip = font.render("Press SPACE or Tap ACTION to Play Again", True, (203, 213, 225))
        screen.blit(over, over.get_rect(center=(W // 2, H // 2 - 22)))
        screen.blit(tip, tip.get_rect(center=(W // 2, H // 2 + 28)))

    pygame.display.flip()
    clock.tick(60)
`
    },
    ursina_3d: {
      'main.py': `from ursina import *
import random

app = Ursina()
Sky(color=color.rgb(22, 34, 68))

# Highway + Side Rails
road = Entity(model='cube', color=color.dark_gray, scale=(12, 0.2, 180), position=(0, -0.1, 60))
Entity(model='cube', color=color.cyan, scale=(0.25, 0.4, 180), position=(-6.2, 0.2, 60))
Entity(model='cube', color=color.cyan, scale=(0.25, 0.4, 180), position=(6.2, 0.2, 60))

# Player 3D Car
car = Entity(model='cube', color=color.azure, scale=(1.5, 0.65, 3.0), position=(0, 0.4, 0), collider='box')
Entity(parent=car, model='cube', color=color.black, scale=(0.8, 0.6, 0.55), position=(0, 0.65, -0.1))

lanes = [-4, 0, 4]
obstacles = []
for i in range(6):
    obs = Entity(
        model='cube',
        color=random.choice([color.red, color.orange, color.magenta, color.lime]),
        scale=(1.6, 1.1, 2.8),
        position=(random.choice(lanes), 0.55, 30 + i * 24),
        collider='box'
    )
    obstacles.append(obs)

camera.position = (0, 5.5, -11)
camera.look_at((0, 0.5, 16))

score = 0
alive = True
speed = 24.0
hud = Text(text='SCORE: 0  |  A/D or Arrows to Steer', position=(-0.45, 0.44), scale=1.1, color=color.white, background=True)
over_text = Text(text='CRASHED! Press R or SPACE to Restart', position=(-0.38, 0.05), scale=1.3, color=color.red, background=True)
over_text.disable()

def reset():
    global score, alive, speed
    score = 0; alive = True; speed = 24.0
    car.x = 0; car.rotation_z = 0
    for i, o in enumerate(obstacles):
        o.position = (random.choice(lanes), 0.55, 30 + i * 24)
    over_text.disable()

def input(key):
    if not alive and key in ('r', 'space', 'enter'):
        reset()

def update():
    global score, alive, speed
    if not alive:
        return
    dt = time.dt
    speed = min(56.0, speed + dt * 0.9)
    boost = 1.45 if (held_keys['w'] or held_keys['up arrow'] or held_keys['space']) else 1.0
    steer = (held_keys['d'] or held_keys['right arrow']) - (held_keys['a'] or held_keys['left arrow'])
    car.x = clamp(car.x + steer * 11.0 * dt, -4.6, 4.6)
    car.rotation_z = lerp(car.rotation_z, -steer * 10, dt * 8)
    camera.x = lerp(camera.x, car.x * 0.45, dt * 6)
    camera.look_at((car.x * 0.3, 0.8, 16))

    score += dt * speed * 0.6 * boost
    hud.text = f'SCORE: {int(score)}  |  SPEED: {int(speed * boost * 4)} km/h'

    for o in obstacles:
        o.z -= speed * boost * dt
        if o.z < -12:
            o.z = 132 + random.uniform(0, 28)
            o.x = random.choice(lanes)
        if car.intersects().hit:
            alive = False
            over_text.enable()

app.run()
`
    },
    phaser_2d: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TCX Phaser 3 Arcade</title>
  <script src="https://cdn.jsdelivr.net/npm/phaser@3.85.2/dist/phaser.min.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { min-height: 100vh; display: grid; place-items: center; background: #070b14; overflow: hidden; font-family: Inter, sans-serif; }
    canvas { border-radius: 12px; box-shadow: 0 20px 50px rgba(0,0,0,0.6); max-width: 100vw; max-height: 100vh; }
  </style>
</head>
<body>
  <script src="app.js"></script>
</body>
</html>`,
      'app.js': `class ArcadeScene extends Phaser.Scene {
  create() {
    this.score = 0;
    this.alive = true;
    this.cameras.main.setBackgroundColor('#0b1020');

    this.player = this.add.rectangle(360, 420, 56, 18, 0x38bdf8);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);

    this.stars = this.physics.add.group();
    this.hazards = this.physics.add.group();
    this.scoreText = this.add.text(16, 14, 'PHASER 3  |  SCORE: 0  (Move Mouse / Arrows)', { fontSize: '18px', color: '#e2e8f0', fontStyle: 'bold' });

    this.cursors = this.input.keyboard.createCursorKeys();
    this.input.on('pointermove', (p) => { if (this.alive) this.player.x = Phaser.Math.Clamp(p.x, 32, 688); });

    this.time.addEvent({
      delay: 700, loop: true,
      callback: () => {
        if (!this.alive) return;
        const s = this.add.circle(Phaser.Math.Between(24, 696), -12, 10, 0xfbbf24);
        this.physics.add.existing(s);
        s.body.setVelocityY(Phaser.Math.Between(160, 260));
        this.stars.add(s);
        if (Math.random() < 0.55) {
          const h = this.add.rectangle(Phaser.Math.Between(24, 696), -16, 26, 26, 0xf43f5e);
          this.physics.add.existing(h);
          h.body.setVelocityY(Phaser.Math.Between(200, 320));
          this.hazards.add(h);
        }
      }
    });

    this.physics.add.overlap(this.player, this.stars, (_, star) => {
      star.destroy();
      this.score += 10;
      this.scoreText.setText('PHASER 3  |  SCORE: ' + this.score);
    });
    this.physics.add.overlap(this.player, this.hazards, () => {
      this.alive = false;
      this.physics.pause();
      this.add.text(360, 220, 'GAME OVER — Click to Restart', { fontSize: '28px', color: '#f87171', fontStyle: 'bold' }).setOrigin(0.5);
      this.input.once('pointerdown', () => this.scene.restart());
    });
  }
  update() {
    if (!this.alive) return;
    if (this.cursors.left.isDown) this.player.x = Math.max(32, this.player.x - 7);
    if (this.cursors.right.isDown) this.player.x = Math.min(688, this.player.x + 7);
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: 720,
  height: 480,
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: ArcadeScene
});`
    },
    lua_love2d: {
      'main.lua': `-- TCX Lua + LÖVE (Love2D) — Runs Live in Browser!
local player = { x = 340, y = 415, w = 52, h = 18, speed = 380 }
local orbs = {}
local hazards = {}
local score = 0
local timer = 0
local alive = true

function love.load()
  love.window.setTitle("TCX Lua + LÖVE2D — Neon Catcher")
  love.graphics.setBackgroundColor(0.04, 0.06, 0.12)
end

local function reset()
  orbs = {}; hazards = {}; score = 0; timer = 0; alive = true; player.x = 340
end

function love.keypressed(key)
  if not alive and (key == "space" or key == "r" or key == "return") then
    reset()
  end
end

function love.update(dt)
  if not alive then return end
  if love.keyboard.isDown("left", "a") then player.x = player.x - player.speed * dt end
  if love.keyboard.isDown("right", "d") then player.x = player.x + player.speed * dt end
  if player.x < 10 then player.x = 10 end
  if player.x > 710 - player.w then player.x = 710 - player.w end

  timer = timer + dt
  if timer > 0.55 then
    timer = 0
    table.insert(orbs, { x = love.math.random(24, 696), y = -12, r = 10, vy = love.math.random(170, 260) })
    if love.math.random() < 0.55 then
      table.insert(hazards, { x = love.math.random(24, 680), y = -20, s = 26, vy = love.math.random(200, 310) })
    end
  end

  for i = #orbs, 1, -1 do
    local o = orbs[i]
    o.y = o.y + o.vy * dt
    if o.x + o.r > player.x and o.x - o.r < player.x + player.w and o.y + o.r > player.y and o.y - o.r < player.y + player.h then
      score = score + 10
      table.remove(orbs, i)
    elseif o.y > 500 then
      table.remove(orbs, i)
    end
  end

  for i = #hazards, 1, -1 do
    local h = hazards[i]
    h.y = h.y + h.vy * dt
    if h.x + h.s > player.x and h.x < player.x + player.w and h.y + h.s > player.y and h.y < player.y + player.h then
      alive = false
    elseif h.y > 500 then
      table.remove(hazards, i)
    end
  end
end

function love.draw()
  love.graphics.setColor(0.22, 0.74, 0.97)
  love.graphics.rectangle("fill", player.x, player.y, player.w, player.h)

  love.graphics.setColor(0.98, 0.78, 0.18)
  for _, o in ipairs(orbs) do
    love.graphics.circle("fill", o.x, o.y, o.r)
  end

  love.graphics.setColor(0.95, 0.25, 0.37)
  for _, h in ipairs(hazards) do
    love.graphics.rectangle("fill", h.x, h.y, h.s, h.s)
  end

  love.graphics.setColor(0.95, 0.96, 0.98)
  love.graphics.print("LUA + LOVE2D  |  SCORE: " .. tostring(score) .. "  |  Arrows/A-D", 16, 16)
  if not alive then
    love.graphics.setColor(0.98, 0.45, 0.45)
    love.graphics.print("GAME OVER! Press SPACE or R to Restart", 210, 225)
  end
end
`
    },
    pyscript_html: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TCX PyScript HTML5 Python App</title>
  <link rel="stylesheet" href="https://pyscript.net/releases/2025.3.1/core.css" />
  <script type="module" src="https://pyscript.net/releases/2025.3.1/core.js"></script>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0b0e19; color: #f1f5f9; font-family: Inter, sans-serif; }
    .card { padding: 24px; border-radius: 14px; background: #121728; border: 1px solid rgba(129,140,248,0.35); text-align: center; max-width: 420px; width: 92%; }
    button { margin-top: 14px; padding: 10px 20px; border-radius: 9px; border: none; background: linear-gradient(135deg,#6366f1,#06b6d4); color: #fff; font-weight: 700; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <h2>PyScript Live Python</h2>
    <p id="status">Loading Python runtime...</p>
    <button py-click="roll_dice">Roll Python Dice</button>
  </div>
  <script type="py">
import random
from pyscript import document

document.querySelector("#status").innerText = "PyScript Ready! Click the button below."

def roll_dice(event):
    val = random.randint(1, 6)
    document.querySelector("#status").innerText = f"Python rolled: {val}"
  </script>
</body>
</html>`
    },
    godot_gd: {
      'player.gd': `# Godot 4 GDScript — 2D Top-Down / Platformer Player Controller
# Drop into a Godot 4 project on a CharacterBody2D node.
extends CharacterBody2D

@export var speed: float = 320.0
@export var jump_velocity: float = -460.0
var gravity: float = ProjectSettings.get_setting("physics/2d/default_gravity")

func _physics_process(delta: float) -> void:
\tif not is_on_floor():
\t\tvelocity.y += gravity * delta

\tif Input.is_action_just_pressed("ui_accept") and is_on_floor():
\t\tvelocity.y = jump_velocity

\tvar direction := Input.get_axis("ui_left", "ui_right")
\tif direction != 0:
\t\tvelocity.x = direction * speed
\telse:
\t\tvelocity.x = move_toward(velocity.x, 0, speed * 8.0 * delta)

\tmove_and_slide()
`
    },
    unity_cs: {
      'PlayerController.cs': `// Unity C# 3D Character Controller Starter
// Attach to a GameObject with a CharacterController component in Unity.
using UnityEngine;

[RequireComponent(typeof(CharacterController))]
public class PlayerController : MonoBehaviour
{
    public float moveSpeed = 7.5f;
    public float jumpHeight = 2.0f;
    public float gravity = -20f;

    private CharacterController controller;
    private Vector3 velocity;

    void Start() => controller = GetComponent<CharacterController>();

    void Update()
    {
        bool grounded = controller.isGrounded;
        if (grounded && velocity.y < 0) velocity.y = -2f;

        float h = Input.GetAxis("Horizontal");
        float v = Input.GetAxis("Vertical");
        Vector3 move = transform.right * h + transform.forward * v;
        controller.Move(move * moveSpeed * Time.deltaTime);

        if (Input.GetButtonDown("Jump") && grounded)
            velocity.y = Mathf.Sqrt(jumpHeight * -2f * gravity);

        velocity.y += gravity * Time.deltaTime;
        controller.Move(velocity * Time.deltaTime);
    }
}
`
    },
    renpy_vn: {
      'script.rpy': `# Ren'Py Visual Novel Starter Script
# Place inside game/script.rpy in your Ren'Py project (exports to PC, Android & HTML5 Web).
define a = Character("Aria", color="#38bdf8")

label start:
    scene black
    a "Welcome to TCX Studio! Ready to build your interactive visual novel?"

    menu:
        "Start a sci-fi adventure":
            a "Engines online. Plotting course for Neo-Tokyo..."
        "Write a mystery story":
            a "The rain tapped against the glass as the first clue arrived."

    return
`
    },
    game: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TCX Neon Dodger</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="hud">Score: <span id="score">0</span> &bull; Move with Mouse / Touch / Arrows</div>
  <canvas id="game" width="420" height="520"></canvas>
  <script src="app.js"></script>
</body>
</html>`,
      'styles.css': `body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: #070709; color: #f4f4f5; font-family: monospace; }
.hud { font-size: 13px; color: #a1a1aa; }
canvas { background: #111116; border: 1px solid rgba(255,255,255,0.2); border-radius: 12px; max-width: 94vw; touch-action: none; }`,
      'app.js': `const c = document.getElementById('game'), ctx = c.getContext('2d');
const scoreEl = document.getElementById('score');
let px = 210, score = 0, alive = true;
const blocks = [];
function spawn() { blocks.push({ x: Math.random() * 380, y: -20, w: 32, h: 16, v: 2.6 + score * 0.04 }); }
c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); px = (e.clientX - r.left) * (c.width / r.width); });
window.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') px -= 24; if (e.key === 'ArrowRight') px += 24; if (!alive && e.key === ' ') location.reload(); });
let tick = 0;
function loop() {
  ctx.clearRect(0, 0, c.width, c.height);
  if (alive) {
    tick++;
    if (tick % 24 === 0) spawn();
    px = Math.max(18, Math.min(c.width - 18, px));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - 18, 470, 36, 14);
    ctx.fillStyle = '#f87171';
    for (let i = blocks.length - 1; i >= 0; i--) {
      const b = blocks[i]; b.y += b.v;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      if (b.y + b.h > 470 && b.y < 484 && b.x < px + 18 && b.x + b.w > px - 18) alive = false;
      if (b.y > c.height) { blocks.splice(i, 1); score++; scoreEl.textContent = score; }
    }
  } else {
    ctx.fillStyle = '#f4f4f5'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
    ctx.fillText('GAME OVER — Score: ' + score, c.width / 2, c.height / 2);
  }
  requestAnimationFrame(loop);
}
loop();`
    }
  };

  // App State
  const state = {
    apiKey: '',
    settings: {
      provider: 'gemini',
      activeVaultId: null,
      model: CONFIG.DEFAULT_GEMINI_MODEL,
      geminiBaseUrl: '',
      proxyName: 'Proxy',
      proxyUrl: '',
      proxyApiKey: '',
      proxyModel: '',
      proxyCustomHeaders: '',
      proxyUseRelay: false,
      genMode: 'chat',

      // Local PC Bridge & CORS Relay (Fixes NVIDIA NIM!)
      bridgeUrl: CONFIG.DEFAULT_BRIDGE_URL,
      corsRelayUrl: CONFIG.DEFAULT_CORS_RELAY_URL,
      autoCorsRelay: true,
      modalRoute: 'smart_auto',

      // Workspace Mode (Simple Chat vs Antigravity Dev IDE)
      simpleMode: true,
      devMode: false,
      devIncludeContext: true,
      devAutoApply: true,
      smartPatchMode: true,
      autoContinueCode: true,
      devAutoVerify: true,
      wbAutoRun: true,
      agentMode: 'build',         // 'build' | 'plan' | 'ask'
      contextBudgetMode: 'smart', // 'smart' | 'eco' | 'full'
      singleShotMode: false,
      unlimitedTokens: false,

      // Image Studio Defaults (Free No-Key FLUX works out of the box; switchable to NVIDIA NIM FLUX, Gemini 3.1 Image, OpenAI, OpenRouter)
      imageEngine: 'pollinations_free',
      imageModel: 'flux',
      imageProxyUrl: '',
      imageProxyKey: '',
      imageAspect: '1:1',
      imageCount: 1,

      // Video Studio Defaults
      videoEngine: 'gemini_veo',
      videoModel: 'veo-3.1-generate-preview',
      videoProxyUrl: '',
      videoProxyKey: '',
      videoAspect: '16:9',
      videoDuration: 5,

      persona: 'general',
      customSystemPrompt: '',
      temperature: 0.7,
      topP: 0.95,
      autoMaxTokens: true,
      thinkingMode: 'low',
      autoSyncSpecs: true,
      maxOutputTokens: 65536,
      contextTurns: 12,
      streaming: true,
      autoServerSync: true,
      autoRefreshModels: true
    },
    bridge: {
      connected: false,
      workspace: '',
      os: '',
      python: '',
      node: false
    },
    auth: {
      token: '',
      username: '',
      remember: true,
      serverUrl: '',
      backendMode: 'php', // 'php' (tcx_api.php on InfinityFree)
      serverReachable: false,
      mode: 'login', // 'login' | 'register'
      syncing: false,
      lastSyncedAt: 0,
      suppressSync: false
    },
    pcDirHandle: null, // Browser File System Access API Directory Handle
    pcFileHandles: {}, // path -> FileSystemFileHandle
    projects: [],
    activeProjectId: null,
    checkpoints: [], // Undo stack: [{ label, timestamp, files, activeFile, openTabs }]
    redoStack: [], // Redo stack: [{ label, timestamp, files, activeFile, openTabs }]
    pendingDiffFiles: null,
    lastUploadedZip: null, // { chatId, name, files, binaryFiles }
    pendingWorkspaceFiles: null, // { [filename]: content } uploaded before first chat exists
    mentionItems: [],
    mentionActiveIdx: 0,
    projectFiles: { ...PROJECT_TEMPLATES.webapp },
    dirtyFiles: new Set(),
    pinnedContextFiles: new Set(),
    sessionTokens: { input: 0, output: 0, cached: 0, calls: 0 },
    activeFile: 'index.html',
    openTabs: ['index.html', 'styles.css', 'app.js'],
    activeMobileDevView: 'chat',
    pyodide: null,
    pyodideLoading: null,

    geminiModels: [...DEFAULT_GEMINI_MODELS],
    vaultModels: [],
    learnedLimits: {}, // { key: { maxOutput, context, tokenParam, noTemp, omitMaxTokens, noThinkingParam } }
    onlineSpecs: { models: {}, count: 0, updatedAt: 0, source: '', syncing: false },
    bulkFetchedModels: [],
    workingFetchedModels: [],
    bulkTestRunning: false,
    bulkTestAbort: null,
    modalFetchedModels: [],
    dropdownFilter: 'all',
    chats: [],
    activeChatId: null,
    attachments: [],
    isGenerating: false,
    abortController: null,
    userStoppedTurn: false,
    pendingAutoHealTimer: null,
    modelLastRequestAt: {},
    modelCooldownUntil: {},
    rpmCooldownInterval: null,
    workbenchOpen: false,
    consoleLogs: [],
    consoleErrorCount: 0,
    errorLogs: [],
    errorLogOpen: false,
    errorLogFilter: 'all',
    previewVerifyCapture: null,
    recognition: null,
    isRecording: false,
    lightboxData: null
  };

  // DOM Cache
  const $ = (id) => document.getElementById(id);
  const dom = {
    sidebar: $('sidebar'),
    sidebarBackdrop: $('sidebarBackdrop'),
    toggleSidebarBtn: $('toggleSidebarBtn'),
    closeSidebarBtn: $('closeSidebarBtn'),
    newChatBtn: $('newChatBtn'),
    sidebarAddModelBtn: $('sidebarAddModelBtn'),
    sidebarVaultList: $('sidebarVaultList'),
    personaList: $('personaList'),
    chatSearchInput: $('chatSearchInput'),
    chatHistoryList: $('chatHistoryList'),
    clearAllChatsBtn: $('clearAllChatsBtn'),
    shadeObsidianBtn: $('shadeObsidianBtn'),
    shadeGraphiteBtn: $('shadeGraphiteBtn'),
    exportChatBtn: $('exportChatBtn'),
    exportChatTxtBtn: $('exportChatTxtBtn'),
    topbarExportTxtBtn: $('topbarExportTxtBtn'),
    toggleErrorLogBtn: $('toggleErrorLogBtn'),
    errorLogBadge: $('errorLogBadge'),
    errorLogDrawer: $('errorLogDrawer'),
    errorLogStatusDot: $('errorLogStatusDot'),
    errorLogCountLabel: $('errorLogCountLabel'),
    copyLatestErrorBtn: $('copyLatestErrorBtn'),
    copyAllErrorsBtn: $('copyAllErrorsBtn'),
    clearErrorLogBtn: $('clearErrorLogBtn'),
    closeErrorLogBtn: $('closeErrorLogBtn'),
    errorLogFilters: $('errorLogFilters'),
    errorLogList: $('errorLogList'),
    openSettingsSidebarBtn: $('openSettingsSidebarBtn'),

    modelPicker: $('modelPicker'),
    modelPickerBtn: $('modelPickerBtn'),
    activeModelDot: $('activeModelDot'),
    currentProviderBadge: $('currentProviderBadge'),
    currentModelLabel: $('currentModelLabel'),
    modelDropdown: $('modelDropdown'),
    modelSearchInput: $('modelSearchInput'),
    dropdownManageVaultBtn: $('dropdownManageVaultBtn'),
    dropdownFilterBar: $('dropdownFilterBar'),
    modelOptionsList: $('modelOptionsList'),
    customModelInput: $('customModelInput'),
    applyCustomModelBtn: $('applyCustomModelBtn'),
    quickStarCurrentBtn: $('quickStarCurrentBtn'),

    modeSimpleBtn: $('modeSimpleBtn'),
    toggleDevModeBtn: $('toggleDevModeBtn'),
    bridgeStatusPill: $('bridgeStatusPill'),
    bridgeStatusText: $('bridgeStatusText'),
    authStatusPill: $('authStatusPill'),
    authStatusText: $('authStatusText'),
    sidebarAccountBtn: $('sidebarAccountBtn'),
    sidebarAuthDot: $('sidebarAuthDot'),
    sidebarAccountName: $('sidebarAccountName'),
    sidebarAccountSub: $('sidebarAccountSub'),
    apiKeyStatusPill: $('apiKeyStatusPill'),
    apiKeyStatusText: $('apiKeyStatusText'),
    toggleWorkbenchBtn: $('toggleWorkbenchBtn'),

    mobileDevBar: $('mobileDevBar'),
    devExplorerPane: $('devExplorerPane'),
    workspaceSourceBadge: $('workspaceSourceBadge'),
    devRulesFileBtn: $('devRulesFileBtn'),
    devNewFileBtn: $('devNewFileBtn'),
    devDownloadZipBtn: $('devDownloadZipBtn'),
    devRefreshFilesBtn: $('devRefreshFilesBtn'),
    closeProjectBtn: $('closeProjectBtn'),
    projectSelect: $('projectSelect'),
    newProjectBtn: $('newProjectBtn'),
    renameProjectBtn: $('renameProjectBtn'),
    deleteProjectBtn: $('deleteProjectBtn'),
    deleteAllProjectsBtn: $('deleteAllProjectsBtn'),
    devUploadFilesInput: $('devUploadFilesInput'),
    devUploadFolderInput: $('devUploadFolderInput'),
    devFileSearchInput: $('devFileSearchInput'),
    devSearchResults: $('devSearchResults'),
    devFooterZipBtn: $('devFooterZipBtn'),
    openPcFolderBtn: $('openPcFolderBtn'),
    connectBridgeExplorerBtn: $('connectBridgeExplorerBtn'),
    explorerBridgeLabel: $('explorerBridgeLabel'),
    devTemplateSelect: $('devTemplateSelect'),
    workspacePathLabel: $('workspacePathLabel'),
    devFileTree: $('devFileTree'),
    devSaveAllBtn: $('devSaveAllBtn'),
    devDeleteAllFilesBtn: $('devDeleteAllFilesBtn'),
    devCloseProjectFooterBtn: $('devCloseProjectFooterBtn'),

    chatPane: $('chatPane'),
    devAgentBar: $('devAgentBar'),
    devIncludeContextToggle: $('devIncludeContextToggle'),
    devAutoApplyToggle: $('devAutoApplyToggle'),
    devSmartPatchToggle: $('devSmartPatchToggle'),
    devAutoContinueToggle: $('devAutoContinueToggle'),
    devAutoVerifyToggle: $('devAutoVerifyToggle'),
    devCompactHistoryBtn: $('devCompactHistoryBtn'),
    devUndoCheckpointBtn: $('devUndoCheckpointBtn'),
    devRedoCheckpointBtn: $('devRedoCheckpointBtn'),
    toggleDevExplorerBtn: $('toggleDevExplorerBtn'),
    devAgentOptsWrap: $('devAgentOptsWrap'),
    devAgentOptsBtn: $('devAgentOptsBtn'),
    devAgentOptsMenu: $('devAgentOptsMenu'),
    dropOverlay: $('dropOverlay'),
    chatScrollArea: $('chatScrollArea'),
    welcomeState: $('welcomeState'),
    apiKeyPromptBanner: $('apiKeyPromptBanner'),
    bannerOpenSettingsBtn: $('bannerOpenSettingsBtn'),
    bannerOpenModalBtn: $('bannerOpenModalBtn'),
    bannerOpenProxyBtn: $('bannerOpenProxyBtn'),
    bannerOpenDevModeBtn: $('bannerOpenDevModeBtn'),
    messagesList: $('messagesList'),
    scrollToBottomBtn: $('scrollToBottomBtn'),

    agentExecSwitch: $('agentExecSwitch'),
    contextBudgetWrap: $('contextBudgetWrap'),
    contextBudgetSelect: $('contextBudgetSelect'),
    singleShotBtn: $('singleShotBtn'),
    unlimitedTokenBtn: $('unlimitedTokenBtn'),
    liveTokenMeterBtn: $('liveTokenMeterBtn'),
    thinkingPillWrap: $('thinkingPillWrap'),
    thinkingPillDot: $('thinkingPillDot'),
    thinkingQuickSelect: $('thinkingQuickSelect'),
    commandChips: $('commandChips'),
    imageOptionsBar: $('imageOptionsBar'),
    imageQuickEngineSelect: $('imageQuickEngineSelect'),
    imageAspectSelect: $('imageAspectSelect'),
    imageCountSelect: $('imageCountSelect'),
    imageRefHint: $('imageRefHint'),
    videoOptionsBar: $('videoOptionsBar'),
    videoAspectSelect: $('videoAspectSelect'),
    videoDurationSelect: $('videoDurationSelect'),
    chatProjectContextBar: $('chatProjectContextBar'),
    chatProjectBarTitle: $('chatProjectBarTitle'),
    chatProjectBarFiles: $('chatProjectBarFiles'),
    chatProjectRulesBtn: $('chatProjectRulesBtn'),
    chatProjectCompactBtn: $('chatProjectCompactBtn'),
    chatProjectZipBtn: $('chatProjectZipBtn'),
    chatProjectPreviewBtn: $('chatProjectPreviewBtn'),
    chatProjectClearBtn: $('chatProjectClearBtn'),
    attachmentsBar: $('attachmentsBar'),
    mentionPopover: $('mentionPopover'),
    imageUploadInput: $('imageUploadInput'),
    fileInput: $('fileInput'),
    folderUploadInput: $('folderUploadInput'),
    composerPlusWrap: $('composerPlusWrap'),
    composerPlusBtn: $('composerPlusBtn'),
    composerAttachMenu: $('composerAttachMenu'),
    voiceInputBtn: $('voiceInputBtn'),
    voiceMenuLabel: $('voiceMenuLabel'),
    voiceMenuSub: $('voiceMenuSub'),
    promptInput: $('promptInput'),
    sendBtn: $('sendBtn'),
    stopBtn: $('stopBtn'),
    activePersonaIndicator: $('activePersonaIndicator'),
    activeProviderIndicator: $('activeProviderIndicator'),
    activeTokenLimitIndicator: $('activeTokenLimitIndicator'),

    workspaceResizer: $('workspaceResizer'),
    workbenchPane: $('workbenchPane'),
    wbLangSelect: $('wbLangSelect'),
    wbFileTabs: $('wbFileTabs'),
    wbPreviewPanel: $('wbPreviewPanel'),
    wbPreviewUrlInput: $('wbPreviewUrlInput'),
    wbPreviewGoBtn: $('wbPreviewGoBtn'),
    wbPreviewStage: $('wbPreviewStage'),
    wbPreviewErrorBar: $('wbPreviewErrorBar'),
    wbPreviewErrorMsg: $('wbPreviewErrorMsg'),
    wbPreviewAutoFixBtn: $('wbPreviewAutoFixBtn'),
    wbPreviewDeepFixBtn: $('wbPreviewDeepFixBtn'),
    wbPreviewOpenConsoleBtn: $('wbPreviewOpenConsoleBtn'),
    wbPreviewDismissErrBtn: $('wbPreviewDismissErrBtn'),
    wbPreviewFrame: $('wbPreviewFrame'),
    wbEditorPanel: $('wbEditorPanel'),
    wbActiveFilenameLabel: $('wbActiveFilenameLabel'),
    wbAutoRunToggle: $('wbAutoRunToggle'),
    wbAiEditBtn: $('wbAiEditBtn'),
    wbAiFixFileBtn: $('wbAiFixFileBtn'),
    wbAiExplainBtn: $('wbAiExplainBtn'),
    wbSaveFileBtn: $('wbSaveFileBtn'),
    wbLineNumbers: $('wbLineNumbers'),
    wbCodeEditor: $('wbCodeEditor'),
    wbConsolePanel: $('wbConsolePanel'),
    consoleModeLabel: $('consoleModeLabel'),
    wbCopyConsoleBtn: $('wbCopyConsoleBtn'),
    wbConsoleLogs: $('wbConsoleLogs'),
    consoleErrorCount: $('consoleErrorCount'),
    consolePromptSymbol: $('consolePromptSymbol'),
    wbTerminalInput: $('wbTerminalInput'),
    wbTerminalRunBtn: $('wbTerminalRunBtn'),
    wbRunBtn: $('wbRunBtn'),
    wbPopoutBtn: $('wbPopoutBtn'),
    wbCopyBtn: $('wbCopyBtn'),
    wbDownloadBtn: $('wbDownloadBtn'),
    wbCloseBtn: $('wbCloseBtn'),
    wbAskAiFixBtn: $('wbAskAiFixBtn'),
    wbClearConsoleBtn: $('wbClearConsoleBtn'),

    settingsModal: $('settingsModal'),
    closeSettingsBtn: $('closeSettingsBtn'),
    cancelSettingsBtn: $('cancelSettingsBtn'),
    saveSettingsBtn: $('saveSettingsBtn'),
    modalActiveSummary: $('modalActiveSummary'),
    settingsTabVault: $('settingsTabVault'),
    settingsTabModalCom: $('settingsTabModalCom'),
    modalRegionSelect: $('modalRegionSelect'),
    modalEndpointUrlInput: $('modalEndpointUrlInput'),
    modalApiKeyInput: $('modalApiKeyInput'),
    toggleModalKeyVisBtn: $('toggleModalKeyVisBtn'),
    modalTokenSecretInput: $('modalTokenSecretInput'),
    toggleModalSecretVisBtn: $('toggleModalSecretVisBtn'),
    modalQuickModels: $('modalQuickModels'),
    modalModelIdInput: $('modalModelIdInput'),
    modalRouteSelect: $('modalRouteSelect'),
    modalWorkerUrlInput: $('modalWorkerUrlInput'),
    copyModalWorkerBtn: $('copyModalWorkerBtn'),
    modalSaveAndUseBtn: $('modalSaveAndUseBtn'),
    modalFetchListBtn: $('modalFetchListBtn'),
    modalTestConnBtn: $('modalTestConnBtn'),
    modalFetchedPanel: $('modalFetchedPanel'),
    modalFetchedCount: $('modalFetchedCount'),
    modalSelectAllBtn: $('modalSelectAllBtn'),
    modalDeselectAllBtn: $('modalDeselectAllBtn'),
    modalSaveCheckedBtn: $('modalSaveCheckedBtn'),
    modalHideFetchedBtn: $('modalHideFetchedBtn'),
    modalFetchedList: $('modalFetchedList'),
    settingsTabBridge: $('settingsTabBridge'),
    settingsTabGemini: $('settingsTabGemini'),
    settingsTabMedia: $('settingsTabMedia'),
    settingsTabParams: $('settingsTabParams'),
    settingsFeedback: $('settingsFeedback'),

    proxyPresetBar: $('proxyPresetBar'),
    vaultProviderNameInput: $('vaultProviderNameInput'),
    vaultEngineSelect: $('vaultEngineSelect'),
    vaultTypeSelect: $('vaultTypeSelect'),
    proxyUrlInput: $('proxyUrlInput'),
    proxyApiKeyInput: $('proxyApiKeyInput'),
    toggleProxyKeyVisBtn: $('toggleProxyKeyVisBtn'),
    proxyModelInput: $('proxyModelInput'),
    vaultUseRelayToggle: $('vaultUseRelayToggle'),
    proxyCustomHeadersInput: $('proxyCustomHeadersInput'),
    saveToVaultBtn: $('saveToVaultBtn'),
    fetchProxyModelsBtn: $('fetchProxyModelsBtn'),
    testProxyBtn: $('testProxyBtn'),
    bulkFetchPanel: $('bulkFetchPanel'),
    bulkFetchCount: $('bulkFetchCount'),
    bulkFetchFilterInput: $('bulkFetchFilterInput'),
    bulkSelectAllBtn: $('bulkSelectAllBtn'),
    bulkDeselectAllBtn: $('bulkDeselectAllBtn'),
    bulkTestTimeoutSelect: $('bulkTestTimeoutSelect'),
    testBulkFreeBtn: $('testBulkFreeBtn'),
    stopBulkTestBtn: $('stopBulkTestBtn'),
    bulkTestProgressBar: $('bulkTestProgressBar'),
    bulkTestProgressText: $('bulkTestProgressText'),
    bulkTestStatsText: $('bulkTestStatsText'),
    bulkTestProgressFill: $('bulkTestProgressFill'),
    saveSelectedBulkBtn: $('saveSelectedBulkBtn'),
    closeBulkFetchBtn: $('closeBulkFetchBtn'),
    bulkFetchList: $('bulkFetchList'),
    workingModelsPanel: $('workingModelsPanel'),
    workingModelsCount: $('workingModelsCount'),
    workingSelectAllBtn: $('workingSelectAllBtn'),
    workingDeselectAllBtn: $('workingDeselectAllBtn'),
    saveWorkingModelsBtn: $('saveWorkingModelsBtn'),
    clearWorkingModelsBtn: $('clearWorkingModelsBtn'),
    workingModelsList: $('workingModelsList'),
    savedVaultCount: $('savedVaultCount'),
    exportVaultBtn: $('exportVaultBtn'),
    importVaultInput: $('importVaultInput'),
    vaultModelsList: $('vaultModelsList'),

    bridgeUrlInput: $('bridgeUrlInput'),
    testBridgeBtn: $('testBridgeBtn'),
    bridgeInfoText: $('bridgeInfoText'),
    bridgeWorkspaceInput: $('bridgeWorkspaceInput'),
    setBridgeWorkspaceBtn: $('setBridgeWorkspaceBtn'),
    downloadBridgePyBtn: $('downloadBridgePyBtn'),
    copyBridgeCmdBtn: $('copyBridgeCmdBtn'),
    openBridgeHealthBtn: $('openBridgeHealthBtn'),
    corsRelayUrlInput: $('corsRelayUrlInput'),
    autoCorsRelayToggle: $('autoCorsRelayToggle'),

    apiKeyInput: $('apiKeyInput'),
    toggleApiKeyVisBtn: $('toggleApiKeyVisBtn'),
    geminiBaseUrlInput: $('geminiBaseUrlInput'),
    testApiKeyBtn: $('testApiKeyBtn'),
    modalFetchModelsBtn: $('modalFetchModelsBtn'),
    clearApiKeyBtn: $('clearApiKeyBtn'),

    imageEngineSelect: $('imageEngineSelect'),
    imageModelInput: $('imageModelInput'),
    imageModelPresets: $('imageModelPresets'),
    imageProxyUrlInput: $('imageProxyUrlInput'),
    imageProxyKeyInput: $('imageProxyKeyInput'),

    videoEngineSelect: $('videoEngineSelect'),
    videoModelInput: $('videoModelInput'),
    videoModelPresets: $('videoModelPresets'),
    videoProxyUrlInput: $('videoProxyUrlInput'),
    videoProxyKeyInput: $('videoProxyKeyInput'),

    tempRange: $('tempRange'),
    tempValue: $('tempValue'),
    topPRange: $('topPRange'),
    topPValue: $('topPValue'),
    syncOnlineSpecsBtn: $('syncOnlineSpecsBtn'),
    onlineSpecsStatusLine: $('onlineSpecsStatusLine'),
    thinkingModeSelect: $('thinkingModeSelect'),
    autoMaxTokensToggle: $('autoMaxTokensToggle'),
    autoSyncSpecsToggle: $('autoSyncSpecsToggle'),
    smartPatchModeToggle: $('smartPatchModeToggle'),
    autoContinueCodeToggle: $('autoContinueCodeToggle'),
    singleShotSettingsToggle: $('singleShotSettingsToggle'),
    unlimitedTokenSettingsToggle: $('unlimitedTokenSettingsToggle'),
    detectedModelSpecBadge: $('detectedModelSpecBadge'),
    maxTokensModeHint: $('maxTokensModeHint'),
    maxTokensInput: $('maxTokensInput'),
    contextTurnsInput: $('contextTurnsInput'),
    contextBudgetSettingsSelect: $('contextBudgetSettingsSelect'),
    customSystemPromptInput: $('customSystemPromptInput'),
    streamToggle: $('streamToggle'),

    authModal: $('authModal'),
    closeAuthBtn: $('closeAuthBtn'),
    closeAuthFooterBtn: $('closeAuthFooterBtn'),
    authServerUrlInput: $('authServerUrlInput'),
    authTestServerBtn: $('authTestServerBtn'),
    authServerStatusText: $('authServerStatusText'),
    authLoggedOutView: $('authLoggedOutView'),
    authTabLogin: $('authTabLogin'),
    authTabRegister: $('authTabRegister'),
    authForm: $('authForm'),
    authUsernameInput: $('authUsernameInput'),
    authPasswordInput: $('authPasswordInput'),
    toggleAuthPassVisBtn: $('toggleAuthPassVisBtn'),
    authConfirmGroup: $('authConfirmGroup'),
    authConfirmInput: $('authConfirmInput'),
    authRememberToggle: $('authRememberToggle'),
    authMergeLocalToggle: $('authMergeLocalToggle'),
    authSubmitBtn: $('authSubmitBtn'),
    authLoggedInView: $('authLoggedInView'),
    authProfileInitials: $('authProfileInitials'),
    authProfileUsername: $('authProfileUsername'),
    authProfileLastSync: $('authProfileLastSync'),
    authSyncStateBadge: $('authSyncStateBadge'),
    syncStatModels: $('syncStatModels'),
    syncStatChats: $('syncStatChats'),
    syncStatProjects: $('syncStatProjects'),
    authAutoSyncToggle: $('authAutoSyncToggle'),
    authAutoRefreshModelsToggle: $('authAutoRefreshModelsToggle'),
    authSyncPushBtn: $('authSyncPushBtn'),
    authSyncPullBtn: $('authSyncPullBtn'),
    authSignOutBtn: $('authSignOutBtn'),
    authOldPassInput: $('authOldPassInput'),
    authNewPassInput: $('authNewPassInput'),
    authChangePassBtn: $('authChangePassBtn'),
    authFeedback: $('authFeedback'),

    diffModal: $('diffModal'),
    diffModalSubtitle: $('diffModalSubtitle'),
    diffModalBody: $('diffModalBody'),
    closeDiffBtn: $('closeDiffBtn'),
    cancelDiffBtn: $('cancelDiffBtn'),
    diffDownloadZipBtn: $('diffDownloadZipBtn'),
    applyDiffSelectedBtn: $('applyDiffSelectedBtn'),

    lightboxModal: $('lightboxModal'),
    lightboxCaption: $('lightboxCaption'),
    lightboxUseInputBtn: $('lightboxUseInputBtn'),
    lightboxDownloadBtn: $('lightboxDownloadBtn'),
    lightboxCloseBtn: $('lightboxCloseBtn'),
    lightboxStage: $('lightboxStage'),
    lightboxImg: $('lightboxImg'),

    toastContainer: $('toastContainer')
  };

/* ========================================================================
     URL NORMALIZATION, MODAL.COM & NVIDIA NIM ZERO-CORS PHP RELAY ENGINE
     ======================================================================== */

  function isModalHost(url) {
    const lower = String(url || '').toLowerCase();
    return (
      lower.includes('.modal.direct') ||
      lower.includes('api.modal.com') ||
      lower.includes('.modal.run') ||
      lower.includes('modal.com/')
    );
  }

  /**
   * Normalize Modal API keys:
   *  - Single key: modalresearch_..., sk-..., wk-xxx.ws-yyy -> kept cleanly
   *  - Two-part Proxy Token (wk-... and ws-... separated by space/colon/newline OR separate secret input)
   *    -> automatically joined as "wk-id.ws-secret" (Modal's exact required Bearer format!)
   */
  function normalizeModalAuthKey(rawKey, rawSecret = '') {
    let key = String(rawKey || '').trim().replace(/^Bearer\s+/i, '').trim();
    const secret = String(rawSecret || '').trim();
    if (key && secret && !key.includes('.')) {
      return `${key}.${secret}`;
    }
    // If user pasted "wk-xxx ws-yyy" or "wk-xxx:ws-yyy" or two lines into one box
    const pairMatch = key.match(/^(wk-[A-Za-z0-9_-]+)[\s:,;/]+(ws-[A-Za-z0-9_-]+)$/i);
    if (pairMatch) {
      return `${pairMatch[1]}.${pairMatch[2]}`;
    }
    return key;
  }

  function resolveChatCompletionsUrl(rawUrl) {
    let clean = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!clean) return '';
    if (/\/chat\/completions(\?.*)?$/i.test(clean)) return clean;
    if (/\/images\/generations(\?.*)?$/i.test(clean)) return clean.replace(/\/images\/generations(\?.*)?$/i, '/chat/completions');
    if (/\/models(\?.*)?$/i.test(clean)) return clean.replace(/\/models(\?.*)?$/i, '/chat/completions');
    // Fix Modal / bare-origin URLs missing "/v1" (e.g. https://api.modal.com -> https://api.modal.com/v1/chat/completions)
    try {
      const u = new URL(clean);
      const p = u.pathname.replace(/\/+$/, '');
      if ((p === '' || p === '/') && (isModalHost(clean) || /openai\.com|groq\.com|together\.xyz|nvidia\.com|baseten\.co|minimax\.io|unorouter\.com|subq\.ai/i.test(u.hostname))) {
        return `${clean}/v1/chat/completions`;
      }
    } catch (_) {}
    return `${clean}/chat/completions`;
  }

  function resolveImagesGenerationsUrl(rawUrl) {
    const clean = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!clean) return '';
    if (/\/images\/(generations|edits)(\?.*)?$/i.test(clean)) return clean;
    if (/\/chat\/completions(\?.*)?$/i.test(clean)) return clean.replace(/\/chat\/completions(\?.*)?$/i, '/images/generations');
    return `${clean}/images/generations`;
  }

  function resolveVideoEndpointUrl(rawUrl) {
    const clean = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!clean) return '';
    if (/\/(videos|video)(\/generations)?(\?.*)?$/i.test(clean)) return clean;
    if (/\/chat\/completions(\?.*)?$/i.test(clean)) return clean.replace(/\/chat\/completions(\?.*)?$/i, '/videos/generations');
    return `${clean}/videos/generations`;
  }

  function resolveProxyModelsUrl(rawUrl) {
    const clean = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!clean) return '';
    if (/\/(chat\/completions|images\/generations|videos\/generations|videos)(\?.*)?$/i.test(clean)) {
      return clean.replace(/\/(chat\/completions|images\/generations|videos\/generations|videos)(\?.*)?$/i, '/models');
    }
    if (/\/models$/i.test(clean)) return clean;
    try {
      const u = new URL(clean);
      const p = u.pathname.replace(/\/+$/, '');
      if ((p === '' || p === '/') && (isModalHost(clean) || /openai\.com|groq\.com|together\.xyz|nvidia\.com|baseten\.co|minimax\.io|unorouter\.com|subq\.ai/i.test(u.hostname))) {
        return `${clean}/v1/models`;
      }
    } catch (_) {}
    return `${clean}/models`;
  }

  function parseOptionalHeaders(rawJson) {
    const trimmed = String(rawJson || '').trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    } catch (_) {}
    return {};
  }

  function isNvidiaHost(url) {
    const lower = String(url || '').toLowerCase();
    return (
      lower.includes('integrate.api.nvidia.com') ||
      lower.includes('ai.api.nvidia.com') ||
      lower.includes('api.nvcf.nvidia.com')
    );
  }

  const sessionCorsRelayHosts = new Set();

  function getUrlHostLower(url) {
    try { return new URL(String(url || '')).hostname.toLowerCase(); } catch (_) { return ''; }
  }

  function isCorsRestrictedHost(url) {
    const lower = String(url || '').toLowerCase();
    const host = getUrlHostLower(lower);
    if (host && sessionCorsRelayHosts.has(host)) return true;
    return (
      isModalHost(lower) ||
      isNvidiaHost(lower) ||
      lower.includes('api.subq.ai') ||
      lower.includes('api.anthropic.com') ||
      // Kaggle / Colab / local self-hosted tunnels block browser CORS or inject interstitial HTML on direct browser calls
      lower.includes('pinggy.net') ||
      lower.includes('pinggy.link') ||
      lower.includes('pinggy.io') ||
      lower.includes('trycloudflare.com') ||
      lower.includes('ngrok-free.app') ||
      lower.includes('ngrok.io') ||
      lower.includes('loca.lt') ||
      lower.includes('serveo.net') ||
      lower.includes('gradio.live')
    );
  }

  function extractApiError(res, data, fallbackText = '') {
    if (data && typeof data === 'object') {
      if (data.error) {
        if (typeof data.error === 'string' && data.error.trim()) return data.error.trim();
        if (typeof data.error?.message === 'string' && data.error.message.trim()) return data.error.message.trim();
      }
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        const joined = data.errors
          .map((e) => (typeof e === 'string' ? e : (e?.message || e?.error?.message || JSON.stringify(e))))
          .filter(Boolean)
          .join('; ')
          .trim();
        if (joined) return joined;
      }
      if (typeof data.detail === 'string' && data.detail.trim()) {
        return data.title && data.title !== data.detail ? `${data.title}: ${data.detail}` : data.detail.trim();
      }
      if (Array.isArray(data.detail) && data.detail.length > 0) {
        return data.detail
          .map((d) => {
            if (typeof d === 'string') return d;
            const fieldPath = Array.isArray(d?.loc) ? d.loc.filter((x) => x !== 'body').join('.') : '';
            const msg = d?.msg || JSON.stringify(d);
            return fieldPath ? `${fieldPath}: ${msg}` : msg;
          })
          .join('; ');
      }
      if (typeof data.message === 'string' && data.message.trim()) return data.message.trim();
      if (typeof data.title === 'string' && data.title.trim()) return `${data.title} (HTTP ${res?.status || ''})`.trim();
    }
    if (fallbackText && fallbackText.trim()) {
      const cleaned = fallbackText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (cleaned) return cleaned.slice(0, 260);
    }
    return `HTTP ${res?.status || 'Error'}${res?.statusText ? ': ' + res.statusText : ''}`;
  }


  /* ========================================================================
     V58: GLOBAL DIAGNOSTIC ERROR LOGGER & CLICK-TO-EXPAND CONSOLE
     Captures Network/CORS, HTTP API, SSE Stream, JS Runtime, Python & System
     errors with automatic API-key redaction for safe 1-click Copy & Share!
     ======================================================================== */

  function redactSecrets(val) {
    return String(val || '')
      .replace(/(Bearer\s+)[A-Za-z0-9._\-]{8,}/gi, '$1[REDACTED]')
      .replace(/\b(sk-[A-Za-z0-9_\-]{8,}|nvapi-[A-Za-z0-9_\-]{8,}|AIza[A-Za-z0-9_\-]{12,}|modalresearch_[A-Za-z0-9_\-]{8,}|wk-[A-Za-z0-9_\-]{6,}(?:\.ws-[A-Za-z0-9_\-]{6,})?|subq_[A-Za-z0-9_\-]{8,})\b/gi, '[REDACTED_KEY]')
      .replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED]');
  }

  function summarizeRequestPayloadForLog(bodyRaw) {
    if (!bodyRaw || typeof bodyRaw !== 'string') return '';
    try {
      const p = JSON.parse(bodyRaw);
      const summary = {};
      if (p.model) summary.model = p.model;
      if (p.stream !== undefined) summary.stream = p.stream;
      if (p.max_tokens !== undefined) summary.max_tokens = p.max_tokens;
      if (p.max_completion_tokens !== undefined) summary.max_completion_tokens = p.max_completion_tokens;
      if (p.temperature !== undefined) summary.temperature = p.temperature;
      if (p.top_p !== undefined) summary.top_p = p.top_p;
      if (p.reasoning_effort !== undefined) summary.reasoning_effort = p.reasoning_effort;
      if (p.reasoning !== undefined) summary.reasoning = p.reasoning;
      if (p.chat_template_kwargs !== undefined) summary.chat_template_kwargs = p.chat_template_kwargs;
      if (p.thinking !== undefined) summary.thinking = p.thinking;
      if (Array.isArray(p.messages)) summary.messages = `${p.messages.length} msg(s) [${p.messages.map((m) => (m?.role || '?')[0]).join('->')}], ~${Math.round((bodyRaw.length / 1024) * 10) / 10} KB`;
      if (Array.isArray(p.contents)) summary.contents = `${p.contents.length} part(s), ~${Math.round((bodyRaw.length / 1024) * 10) / 10} KB`;
      return JSON.stringify(summary);
    } catch (_) {
      return `${bodyRaw.length} bytes`;
    }
  }

  function formatErrorLogEntryText(entry) {
    const lines = [
      `[${entry.time}] [${String(entry.category || 'error').toUpperCase()}] ${entry.title || 'Error'}`,
      `Message: ${entry.message || '(no message)'}`
    ];
    if (entry.provider || entry.model) lines.push(`Provider / Model: ${entry.provider || 'Unknown'} / ${entry.model || 'Unknown'}`);
    if (entry.url) lines.push(`Endpoint URL: ${entry.url}`);
    if (entry.route) lines.push(`Route / Relay: ${entry.route}`);
    if (entry.httpStatus) lines.push(`HTTP Status: ${entry.httpStatus}${entry.upstreamStatus ? ` (Upstream: ${entry.upstreamStatus})` : ''}${entry.relayHeader ? ` | Relay: ${entry.relayHeader}` : ''}`);
    if (entry.latencyMs) lines.push(`Duration: ${(entry.latencyMs / 1000).toFixed(2)}s`);
    if (entry.online !== undefined) lines.push(`Browser Online: ${entry.online ? 'Yes' : 'No (Offline)'}`);
    if (entry.requestMeta) lines.push(`Request Params: ${entry.requestMeta}`);
    if (entry.rawBody) lines.push(`Raw Response / Detail:\n${entry.rawBody}`);
    if (entry.stack) lines.push(`Stack / Cause:\n${entry.stack}`);
    return redactSecrets(lines.join('\n'));
  }

  function logAppError(category, title, message, meta = {}) {
    try {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const cleanCat = ['network', 'api', 'stream', 'runtime', 'system'].includes(category) ? category : 'system';
      const entry = {
        id: 'err_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        timestamp: Date.now(),
        time: timeStr,
        category: cleanCat,
        title: redactSecrets(String(title || 'Error')).slice(0, 140),
        message: redactSecrets(String(message || 'Unknown error')).slice(0, 900),
        provider: meta.provider || getActiveProviderLabel() || '',
        model: meta.model || getActiveModelId() || '',
        url: redactSecrets(meta.url || ''),
        route: meta.route || '',
        httpStatus: meta.httpStatus || 0,
        upstreamStatus: meta.upstreamStatus || '',
        relayHeader: meta.relayHeader || '',
        latencyMs: meta.latencyMs || 0,
        online: typeof navigator !== 'undefined' ? navigator.onLine : true,
        requestMeta: redactSecrets(meta.requestMeta || ''),
        rawBody: redactSecrets(String(meta.rawBody || '')).slice(0, 2600),
        stack: redactSecrets(String(meta.stack || '')).slice(0, 1800)
      };

      const prev = state.errorLogs[0];
      if (prev && prev.category === entry.category && prev.message === entry.message && prev.url === entry.url && (entry.timestamp - prev.timestamp) < 1500) {
        if (entry.rawBody && !prev.rawBody) prev.rawBody = entry.rawBody;
        if (entry.stack && !prev.stack) prev.stack = entry.stack;
        renderErrorLogDrawer();
        return prev;
      }

      state.errorLogs.unshift(entry);
      if (state.errorLogs.length > 80) state.errorLogs.length = 80;
      updateErrorLogBadge();
      if (state.errorLogOpen) renderErrorLogDrawer();
      return entry;
    } catch (_) {
      return null;
    }
  }

  function updateErrorLogBadge() {
    const count = state.errorLogs.length;
    if (dom.errorLogBadge) {
      dom.errorLogBadge.textContent = count > 99 ? '99+' : String(count);
      dom.errorLogBadge.classList.toggle('hidden', count === 0);
    }
    if (dom.toggleErrorLogBtn) {
      dom.toggleErrorLogBtn.classList.toggle('has-errors', count > 0);
      dom.toggleErrorLogBtn.title = count > 0
        ? `Error & Diagnostics Log (${count} recorded — click to expand & copy)`
        : 'Open Error & Diagnostics Log';
    }
    if (dom.errorLogCountLabel) {
      dom.errorLogCountLabel.textContent = `${count} error${count === 1 ? '' : 's'}`;
    }
    if (dom.errorLogStatusDot) {
      dom.errorLogStatusDot.classList.toggle('has-errors', count > 0);
    }
  }

  function renderErrorLogDrawer() {
    updateErrorLogBadge();
    if (!dom.errorLogList) return;
    const filter = state.errorLogFilter || 'all';
    const items = filter === 'all'
      ? state.errorLogs
      : state.errorLogs.filter((e) => e.category === filter);

    dom.errorLogList.innerHTML = '';
    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'error-log-empty';
      empty.textContent = state.errorLogs.length === 0
        ? 'No errors recorded yet. Network/CORS drops, HTTP 400/429/502 responses, SSE stream interruptions, Python/Pyodide errors, and JS crashes will automatically appear here.'
        : `No "${filter}" errors recorded.`;
      dom.errorLogList.appendChild(empty);
      return;
    }

    const catLabels = {
      network: 'NETWORK / CORS',
      api: 'API / HTTP',
      stream: 'STREAM / SSE',
      runtime: 'RUNTIME / PY',
      system: 'SYSTEM'
    };

    items.forEach((entry, idx) => {
      const card = document.createElement('details');
      card.className = `err-log-item cat-${entry.category}`;
      if (idx === 0) card.open = true;

      const badgeLabel = entry.httpStatus ? `HTTP ${entry.httpStatus}` : (catLabels[entry.category] || 'ERROR');
      const fullReport = formatErrorLogEntryText(entry);

      card.innerHTML = `
        <summary class="err-log-summary">
          <span class="err-log-pill cat-${escapeHtml(entry.category)}">${escapeHtml(badgeLabel)}</span>
          <span class="err-log-time">${escapeHtml(entry.time)}</span>
          <span class="err-log-title" title="${escapeHtml(entry.message)}">${escapeHtml(entry.title)}: ${escapeHtml(entry.message)}</span>
        </summary>
        <div class="err-log-body">
          <div class="err-log-meta-grid">
            ${entry.model ? `<span><strong>Model:</strong> ${escapeHtml(entry.model)}</span>` : ''}
            ${entry.route ? `<span><strong>Route:</strong> ${escapeHtml(entry.route)}</span>` : ''}
            ${entry.latencyMs ? `<span><strong>Time:</strong> ${(entry.latencyMs / 1000).toFixed(2)}s</span>` : ''}
            ${entry.url ? `<span class="err-log-url"><strong>URL:</strong> ${escapeHtml(entry.url)}</span>` : ''}
          </div>
          <pre class="err-log-pre">${escapeHtml(fullReport)}</pre>
          <div class="err-log-item-actions">
            <button type="button" class="mini-btn primary copy-single-err-btn">Copy This Error</button>
          </div>
        </div>
      `;

      card.querySelector('.copy-single-err-btn').addEventListener('click', () => {
        copyText(fullReport);
        showToast('Copied full error details (API keys redacted)!');
      });

      dom.errorLogList.appendChild(card);
    });
  }

  function toggleErrorLogDrawer(forceState = null) {
    const next = forceState !== null ? Boolean(forceState) : !state.errorLogOpen;
    state.errorLogOpen = next;
    if (dom.errorLogDrawer) {
      dom.errorLogDrawer.classList.toggle('hidden', !next);
      dom.errorLogDrawer.setAttribute('aria-hidden', String(!next));
    }
    if (dom.toggleErrorLogBtn) {
      dom.toggleErrorLogBtn.classList.toggle('active', next);
      dom.toggleErrorLogBtn.setAttribute('aria-expanded', String(next));
    }
    if (next) renderErrorLogDrawer();
  }

  function installGlobalErrorListeners() {
    window.addEventListener('error', (ev) => {
      const msg = ev?.message || String(ev?.error || 'Uncaught script error');
      const loc = ev?.filename ? `${ev.filename}:${ev.lineno || 0}:${ev.colno || 0}` : '';
      logAppError('runtime', 'Uncaught JS Error', msg, {
        url: loc,
        stack: ev?.error?.stack || loc
      });
    });

    window.addEventListener('unhandledrejection', (ev) => {
      const reason = ev?.reason;
      const msg = reason?.message || String(reason || 'Unhandled Promise Rejection');
      if (/AbortError/i.test(msg)) return;
      logAppError('runtime', 'Unhandled Promise Rejection', msg, {
        stack: reason?.stack || ''
      });
    });
  }

  function canUseInfinityFreePhpRelay() {
    return Boolean(window.location && /^https?:$/i.test(window.location.protocol));
  }

  let lastModalRequestFinishedAt = 0;

  function getActiveRelayBase(preferredMode = null) {
    const customRelay = (state.settings.corsRelayUrl || '').trim().replace(/\/+$/, '');

    if (preferredMode === 'worker') {
      if (customRelay) return { kind: 'worker', url: customRelay };
      return null;
    }
    if (preferredMode === 'php_relay') {
      if (canUseInfinityFreePhpRelay()) return { kind: 'php_relay', url: resolvePhpApiUrl('proxy') };
      return null;
    }

    // Priority order for Auto fallback: Local PC Bridge (Home IP) -> Personal Cloudflare Worker (Dedicated IP) -> InfinityFree PHP Relay
    if (state.bridge.connected && state.settings.bridgeUrl) {
      return {
        kind: 'bridge',
        url: state.settings.bridgeUrl.trim().replace(/\/+$/, '') + '/proxy'
      };
    }
    if (customRelay) {
      return { kind: 'worker', url: customRelay };
    }
    if (canUseInfinityFreePhpRelay()) {
      return {
        kind: 'php_relay',
        url: resolvePhpApiUrl('proxy')
      };
    }
    return null;
  }

  function buildRelayRequest(targetUrl, options, relayInfo) {
    if (relayInfo.kind === 'php_relay') {
      const method = (options.method || 'GET').toUpperCase();
      const hdrs = { ...(options.headers || {}) };
      const bodyStr = typeof options.body === 'string' ? options.body : '';
      let wantStream = false;
      if (hdrs.Accept && String(hdrs.Accept).toLowerCase().includes('text/event-stream')) {
        wantStream = true;
      } else if (bodyStr) {
        try {
          const parsedBody = JSON.parse(bodyStr);
          if (parsedBody && parsedBody.stream === true) wantStream = true;
        } catch (_) {}
      }

      const envelope = {
        url: targetUrl,
        method,
        headers: hdrs,
        body: method === 'GET' ? null : bodyStr,
        stream: wantStream
      };
      const form = new URLSearchParams();
      form.set('action', 'proxy');
      form.set('payload_b64', utf8ToBase64(JSON.stringify(envelope)));

      return {
        url: relayInfo.url,
        options: {
          method: 'POST',
          credentials: 'same-origin',
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'Accept': wantStream ? 'text/event-stream, application/json' : 'application/json'
          },
          body: form.toString()
        }
      };
    }

    const headers = { ...(options.headers || {}) };
    const extraHeaders = {};
    const forwardHeaders = {};

    for (const [k, v] of Object.entries(headers)) {
      const lk = k.toLowerCase();
      if (lk === 'content-type' || lk === 'authorization' || lk === 'accept') {
        forwardHeaders[k] = v;
      } else {
        extraHeaders[k] = v;
      }
    }
    if (Object.keys(extraHeaders).length > 0) {
      forwardHeaders['X-Extra-Headers'] = JSON.stringify(extraHeaders);
    }
    forwardHeaders['X-Target-URL'] = targetUrl;

    const sep = relayInfo.url.includes('?') ? '&' : '?';
    const proxiedUrl = `${relayInfo.url}${sep}url=${encodeURIComponent(targetUrl)}`;
    return {
      url: proxiedUrl,
      options: { ...options, headers: forwardHeaders }
    };
  }

  function parseRateLimitInfo(res, errBodyText = '', attempt = 1, isModal = false) {
    const body = String(errBodyText || '');
    const isHardQuota = /plan credits|payment method|spend limit|insufficient_quota|billing|balance|budget|per day|daily limit|exhausted/i.test(body);
    let headerWaitMs = 0;
    try {
      const ra = (res?.headers?.get('retry-after') || '').trim();
      if (ra) {
        const secs = Number(ra);
        if (!Number.isNaN(secs) && secs > 0) {
          headerWaitMs = Math.round(secs * 1000);
        } else {
          const dt = Date.parse(ra);
          if (!Number.isNaN(dt) && dt > Date.now()) headerWaitMs = dt - Date.now();
        }
      }
    } catch (_) {}

    let bodyWaitMs = 0;
    const secMatch = body.match(/(?:retry|try again|wait|available|reset)[^0-9]{0,24}(\d+(?:\.\d+)?)\s*(?:s|sec|secs|seconds?)\b/i);
    if (secMatch) {
      bodyWaitMs = Math.ceil(parseFloat(secMatch[1]) * 1000);
    } else {
      const msMatch = body.match(/(?:retry|try again|wait)[^0-9]{0,20}(\d+)\s*ms\b/i);
      if (msMatch) bodyWaitMs = parseInt(msMatch[1], 10);
      else {
        const minMatch = body.match(/(?:retry|try again|wait)[^0-9]{0,20}(\d+(?:\.\d+)?)\s*(?:m|min|mins|minutes?)\b/i);
        if (minMatch) bodyWaitMs = Math.ceil(parseFloat(minMatch[1]) * 60000);
      }
    }

    const rpmWinMatch = body.match(/(\d+)\s*request(?:\(s\)|s)?\s*(?:every|per)\s*(\d+)?\s*(?:min|minute)/i);
    const isOneRpm = Boolean(
      (rpmWinMatch && parseInt(rpmWinMatch[1], 10) <= 2) ||
      /\b1\s*rpm\b/i.test(body) ||
      (bodyWaitMs >= 16000 && bodyWaitMs <= 65000) ||
      (headerWaitMs >= 16000 && headerWaitMs <= 65000)
    );
    const rpmWindowMs = rpmWinMatch
      ? Math.max(62000, (parseInt(rpmWinMatch[2] || '1', 10) * 60000) + 2000)
      : (isOneRpm ? 62000 : 0);

    const serverWaitMs = Math.max(headerWaitMs, bodyWaitMs);
    if (serverWaitMs > 0) {
      // Honor exact server cooldown up to 95s + 1.5s safety margin so we NEVER fire 1s too early!
      const waitMs = Math.min(95000, Math.max(1500, serverWaitMs + 1500));
      return { waitMs, isHardQuota, isOneRpm, rpmWindowMs, serverSpecified: true };
    }

    const base = isModal ? 2200 * Math.pow(1.8, attempt - 1) : 1400 * Math.pow(2, attempt - 1);
    const jitter = Math.floor(Math.random() * 900);
    return {
      waitMs: Math.min(14000, Math.round(base + jitter)),
      isHardQuota,
      isOneRpm,
      rpmWindowMs,
      serverSpecified: false
    };
  }

  async function waitWithLiveCountdown(waitMs, signal, onStatus, prefixLabel = 'Rate limit cooldown') {
    const endAt = Date.now() + Math.max(0, waitMs);
    while (true) {
      const remMs = endAt - Date.now();
      if (remMs <= 0) break;
      const remSec = Math.ceil(remMs / 1000);
      if (typeof onStatus === 'function') {
        onStatus(`${prefixLabel} — sending automatically in ${remSec}s… (Click Stop to cancel)`);
      }
      await sleepAbortable(Math.min(500, remMs), signal);
    }
  }

  function isSingleShotModelActive(modelId = '', endpointUrl = '') {
    if (state.settings.singleShotMode) return true;
    const id = modelId || getActiveModelId();
    const ep = endpointUrl || getActiveEndpointForSpec();
    if (!id) return false;
    const hostKey = getLearnedLimitKey(id, ep);
    const bareKey = getLearnedLimitKey(id, '');
    return Boolean(state.learnedLimits[hostKey]?.isLowRpm || state.learnedLimits[bareKey]?.isLowRpm);
  }

  function getModelRpmWindowMs(modelId = '', endpointUrl = '') {
    const id = modelId || getActiveModelId();
    const ep = endpointUrl || getActiveEndpointForSpec();
    const hostEntry = state.learnedLimits[getLearnedLimitKey(id, ep)];
    const bareEntry = state.learnedLimits[getLearnedLimitKey(id, '')];
    if (hostEntry?.rpmWindowMs) return hostEntry.rpmWindowMs;
    if (bareEntry?.rpmWindowMs) return bareEntry.rpmWindowMs;
    return state.settings.singleShotMode ? 62000 : 0;
  }

  function getRemainingCooldownMs(modelId = '', endpointUrl = '') {
    const id = modelId || getActiveModelId();
    const ep = endpointUrl || getActiveEndpointForSpec();
    if (!id) return 0;
    const key = getLearnedLimitKey(id, ep);
    const now = Date.now();
    let rem = Math.max(0, (state.modelCooldownUntil[key] || 0) - now);
    if (isSingleShotModelActive(id, ep)) {
      const winMs = getModelRpmWindowMs(id, ep) || 62000;
      const lastAt = state.modelLastRequestAt[key] || 0;
      if (lastAt > 0) {
        rem = Math.max(rem, (lastAt + winMs) - now);
      }
    }
    return rem;
  }

  function startRpmButtonCountdownTicker() {
    if (state.rpmCooldownInterval) return;
    state.rpmCooldownInterval = setInterval(() => {
      const rem = getRemainingCooldownMs();
      if (rem <= 0) {
        clearInterval(state.rpmCooldownInterval);
        state.rpmCooldownInterval = null;
      }
      updateSingleShotPillUI();
    }, 1000);
  }

  function updateSingleShotPillUI() {
    if (!dom.singleShotBtn) return;
    const isChatMode = state.settings.genMode === 'chat';
    dom.singleShotBtn.classList.toggle('hidden', !isChatMode);
    if (!isChatMode) return;
    const id = getActiveModelId();
    const ep = getActiveEndpointForSpec();
    const autoLearned = Boolean(
      state.learnedLimits[getLearnedLimitKey(id, ep)]?.isLowRpm ||
      state.learnedLimits[getLearnedLimitKey(id, '')]?.isLowRpm
    );
    const active = Boolean(state.settings.singleShotMode || autoLearned);
    const remMs = getRemainingCooldownMs(id, ep);
    const remSec = Math.ceil(remMs / 1000);
    dom.singleShotBtn.classList.toggle('active', active && remSec <= 0);
    dom.singleShotBtn.classList.toggle('cooling', remSec > 0);
    dom.singleShotBtn.setAttribute('aria-pressed', String(active));
    if (remSec > 0) {
      dom.singleShotBtn.textContent = `1-RPM • ${remSec}s`;
    } else if (state.settings.singleShotMode) {
      dom.singleShotBtn.textContent = '1-RPM: ON';
    } else if (autoLearned) {
      dom.singleShotBtn.textContent = '1-RPM: AUTO';
    } else {
      dom.singleShotBtn.textContent = '1-RPM';
    }
    dom.singleShotBtn.title = autoLearned
      ? `${id} auto-detected as 1-RPM model — strictly 1 request per chat turn + automatic 60s pacer (click to toggle global 1-RPM mode)`
      : `1-RPM Single-Shot Mode: Strictly 1 API request per chat turn (disables extra Read/Auto-Verify/Continue bursts) + live cooldown countdown`;
  }

  function parseRetryAfterMs(res, attempt, isModal) {
    return parseRateLimitInfo(res, '', attempt, isModal).waitMs;
  }

  async function enrichGatewayErrorResponse(res, targetUrl, relayKind) {
    if (!res || ![429, 502, 503, 504].includes(res.status)) return res;
    const relayHeader = res.headers.get('x-tcx-relay') || '';
    const isFromPhpRelay = relayKind === 'php_relay';
    const isFromInfinityFreeItself = isFromPhpRelay && !relayHeader;

    let rawMsg = '';
    try {
      const cloned = res.clone();
      const txt = await cloned.text();
      try {
        const j = JSON.parse(txt);
        rawMsg = extractApiError(res, j, '');
        if (rawMsg === `HTTP ${res.status}` || rawMsg === `HTTP ${res.status}: ${res.statusText}`) rawMsg = '';
      } catch (_) {
        rawMsg = txt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220);
      }
    } catch (_) {}

    let helpful = '';
    const isBilling429 = /plan credits|payment method|spend limit|insufficient_quota|billing|balance|budget/i.test(rawMsg);

    if (isFromInfinityFreeItself && res.status === 429) {
      helpful =
        `InfinityFree Hosting Rate Limit (HTTP 429) — your free host throttled tcx_api.php, not your AI key. ` +
        `Fix: Add a free Personal Cloudflare Worker URL in Settings → PC Bridge / NIM (takes 60s, 100k req/day).`;
    } else if (isFromInfinityFreeItself && (res.status === 502 || res.status === 504)) {
      helpful =
        `InfinityFree Relay Timeout / Bad Gateway (HTTP ${res.status}) — InfinityFree dropped the connection before the model finished responding. ` +
        `Fix: Deploy the included modal-cors-worker.js free on Cloudflare Workers and paste its URL into Settings → PC Bridge / NIM → Custom CORS Relay URL.`;
    } else if (isModalHost(targetUrl) && res.status === 429 && isBilling429) {
      helpful =
        `Modal.com Billing Restriction (HTTP 429): ${rawMsg}. ` +
        `Fix: Add a payment card + small spend limit in Modal Usage & Billing, OR deploy a Dedicated Endpoint on Modal.`;
    } else if (isModalHost(targetUrl) && res.status === 429) {
      const viaNote = isFromPhpRelay
        ? 'Wait 5–10s between messages, or add a Personal Cloudflare Worker URL in Settings → Modal.com.'
        : 'Modal’s shared endpoint allows 1 concurrent request per key or is briefly busy. Wait 5–10 seconds and click Retry.';
      helpful = `Modal.com HTTP 429 (Too Many Requests)${rawMsg ? ': ' + rawMsg : ''}. ${viaNote}`;
    } else if (isNvidiaHost(targetUrl) && (res.status === 502 || res.status === 503 || res.status === 504)) {
      helpful =
        `NVIDIA NIM Gateway Error (HTTP ${res.status})${rawMsg ? ': ' + rawMsg : ''}. ` +
        `NVIDIA's free endpoint for heavy reasoning models (like minimaxai/minimax-m3.1-flash) can overload or exceed InfinityFree's timeout. ` +
        `Fix: Click Retry, keep Streaming ON, or add your free Cloudflare Worker URL in Settings → PC Bridge / NIM.`;
    } else if (rawMsg && (res.status === 502 || res.status === 503 || res.status === 504)) {
      helpful = rawMsg;
    } else {
      return res;
    }

    return new Response(JSON.stringify({ error: { message: helpful } }), {
      status: res.status,
      statusText: res.statusText,
      headers: { 'Content-Type': 'application/json', 'X-TCX-Relay': relayHeader || 'client' }
    });
  }

  /**
   * Smart Fetch v14 (NVIDIA NIM 502 + Modal.com 429 Fix):
   * - Retries transient 429, 502, 503, 504 with Retry-After + exponential backoff + jitter
   * - Respects explicit routeMode ('smart_auto' | 'php_relay' | 'worker' | 'direct')
   * - Routes NVIDIA NIM (chat + image) cleanly through Bridge -> Worker -> InfinityFree PHP Relay
   */
  async function smartFetch(targetUrl, options = {}, signal = null, opts = {}) {
    const isModal = isModalHost(targetUrl);
    const isNim = isNvidiaHost(targetUrl);
    const routeMode = opts.routeMode || (isModal ? (state.settings.modalRoute || 'smart_auto') : (opts.useRelay ? 'relay' : 'auto'));
    const onStatus = typeof opts.onStatus === 'function' ? opts.onStatus : null;
    const silentLog = Boolean(opts.silentLog);

    if (isModal && !opts.parallelProbe && lastModalRequestFinishedAt > 0) {
      const gap = Date.now() - lastModalRequestFinishedAt;
      if (gap < 1300) {
        await sleepAbortable(1300 - gap, signal);
      }
    }

    const rateLimitModelId = opts.modelId || '';
    const rateLimitKey = rateLimitModelId ? getLearnedLimitKey(rateLimitModelId, targetUrl) : '';

    const doFetchWithBackoff = async (url, fetchOpts, relayKind, silentDirectProbe = false) => {
      const maxClientRetries = relayKind === 'php_relay' ? 1 : (opts.retries ?? (isModal || isNim ? 3 : 2));
      let attempt = 0;
      while (true) {
        const dispatchAt = Date.now();
        let res;
        try {
          res = relayKind === 'bridge' ? await bridgeFetch(url, { ...fetchOpts, signal }) : await fetch(url, { ...fetchOpts, signal });
        } catch (fetchErr) {
          if (fetchErr?.name === 'AbortError') throw fetchErr;
          const elapsed = Date.now() - dispatchAt;
          if (!silentDirectProbe && !silentLog) {
            const offlineHint = (typeof navigator !== 'undefined' && navigator.onLine === false)
              ? 'Device appears offline'
              : (relayKind === 'direct' ? 'Possible CORS block, DNS failure, TLS error, or 60s server timeout' : `Relay (${relayKind}) unreachable or dropped connection`);
            logAppError('network', `Fetch Failed (${relayKind})`, `${fetchErr?.name || 'Error'}: ${fetchErr?.message || String(fetchErr)} — ${offlineHint}`, {
              model: rateLimitModelId || getActiveModelId(),
              url: targetUrl,
              route: `${relayKind} (${routeMode})`,
              latencyMs: elapsed,
              requestMeta: summarizeRequestPayloadForLog(options?.body),
              stack: fetchErr?.stack || ''
            });
          }
          throw fetchErr;
        }
        const elapsedMs = Date.now() - dispatchAt;
        // NEVER retry HTTP 504 (Gateway Timeout) or slow (>20s) 502/503 — prevents multiplying a 60s upstream timeout into an 800s freeze!
        const retryableStatus = (res.status === 429) || ((res.status === 502 || res.status === 503) && elapsedMs < 20000);
        if (retryableStatus && attempt < maxClientRetries) {
          if (relayKind === 'php_relay' && res.status === 429 && !res.headers.get('x-tcx-relay')) {
            return await enrichGatewayErrorResponse(res, targetUrl, relayKind);
          }
          let peek = '';
          if (res.status === 429) {
            peek = await res.clone().text().catch(() => '');
          }
          const rlInfo = parseRateLimitInfo(res, peek, attempt + 1, isModal);
          if (res.status === 429 && rlInfo.isHardQuota) {
            return await enrichGatewayErrorResponse(res, targetUrl, relayKind);
          }
          // Auto-learn 1-RPM / per-minute rate limit so TCX automatically switches this model to Single-Shot 1-RPM mode!
          if (res.status === 429 && rlInfo.isOneRpm && rateLimitModelId) {
            const learnedAlready = Boolean(state.learnedLimits[rateLimitKey]?.isLowRpm);
            learnModelLimit(rateLimitModelId, targetUrl, {
              isLowRpm: true,
              rpmWindowMs: rlInfo.rpmWindowMs || 62000
            });
            state.modelCooldownUntil[rateLimitKey] = Date.now() + rlInfo.waitMs;
            startRpmButtonCountdownTicker();
            updateSingleShotPillUI();
            if (!learnedAlready) {
              showToast(`Detected 1-RPM limit on ${rateLimitModelId} — enabled Single-Shot 1-RPM mode & auto-waiting ${Math.ceil(rlInfo.waitMs / 1000)}s!`);
            }
          }
          attempt++;
          const waitMs = rlInfo.waitMs;
          const reason = res.status === 429
            ? (rlInfo.isOneRpm ? '1-RPM Free Tier Cooldown (nothing used up)' : 'Rate Limit')
            : res.status === 502 ? 'Bad Gateway' : res.status === 504 ? 'Gateway Timeout' : 'GPU Cold Start';
          if (waitMs >= 4000 && onStatus) {
            await waitWithLiveCountdown(waitMs, signal, onStatus, `⏳ ${reason}`);
          } else {
            if (onStatus) {
              onStatus(`HTTP ${res.status} (${reason}) — retrying in ${(waitMs / 1000).toFixed(1)}s (${attempt}/${maxClientRetries})...`);
            }
            await sleepAbortable(waitMs, signal);
          }
          continue;
        }
        if (res.ok && rateLimitKey) {
          // Providers start the 60s RPM window when the request is received (dispatchAt)
          state.modelLastRequestAt[rateLimitKey] = dispatchAt;
          if (isSingleShotModelActive(rateLimitModelId, targetUrl)) {
            state.modelCooldownUntil[rateLimitKey] = dispatchAt + (getModelRpmWindowMs(rateLimitModelId, targetUrl) || 62000);
            startRpmButtonCountdownTicker();
            updateSingleShotPillUI();
          }
        }
        if (isModal) lastModalRequestFinishedAt = Date.now();
        const finalRes = await enrichGatewayErrorResponse(res, targetUrl, relayKind);
        if (!finalRes.ok && !silentLog) {
          const errPeek = await finalRes.clone().text().catch(() => '');
          let errJson = null;
          try { errJson = JSON.parse(errPeek); } catch (_) {}
          logAppError('api', `HTTP ${finalRes.status} from ${guessProviderName(targetUrl, 'openai')}`, extractApiError(finalRes, errJson, errPeek), {
            model: rateLimitModelId || getActiveModelId(),
            url: targetUrl,
            route: `${relayKind} (${routeMode})`,
            httpStatus: finalRes.status,
            upstreamStatus: finalRes.headers.get('x-tcx-upstream-status') || '',
            relayHeader: finalRes.headers.get('x-tcx-relay') || '',
            latencyMs: Date.now() - dispatchAt,
            requestMeta: summarizeRequestPayloadForLog(options?.body),
            rawBody: errPeek
          });
        }
        return finalRes;
      }
    };

    const runViaRelay = async (relayInfo) => {
      const relayed = buildRelayRequest(targetUrl, options, relayInfo);
      const res = await doFetchWithBackoff(relayed.url, relayed.options, relayInfo.kind);
      if (relayInfo.kind === 'php_relay' && res.status === 404) {
        const sample = await res.clone().text().catch(() => '');
        if (sample.includes('<html') || sample.includes('404')) {
          throw new Error(
            'tcx_api.php was not found on your site (404). Upload the v67 tcx_api.php into InfinityFree htdocs/.'
          );
        }
      }
      return res;
    };

    if (routeMode === 'direct') {
      try {
        return await doFetchWithBackoff(targetUrl, options, 'direct');
      } catch (err) {
        if (err.name === 'AbortError') throw err;
        throw new Error(
          `Direct browser call to ${new URL(targetUrl).host} was blocked by CORS. Switch Connection Route to "Smart Auto" or add a Personal Cloudflare Worker URL in Settings.`
        );
      }
    }

    if (routeMode === 'worker') {
      const workerRelay = getActiveRelayBase('worker');
      if (!workerRelay) {
        throw new Error('No Personal Worker URL set. Paste your Cloudflare Worker URL in Settings → Modal.com or PC Bridge / NIM.');
      }
      return await runViaRelay(workerRelay);
    }

    const forceRelay = routeMode === 'php_relay' || routeMode === 'relay' || (!isModal && isCorsRestrictedHost(targetUrl));
    if (forceRelay) {
      const relayInfo = getActiveRelayBase(routeMode === 'php_relay' ? 'php_relay' : null);
      if (relayInfo) {
        return await runViaRelay(relayInfo);
      }
      const bridgeOk = await checkBridgeHealth(true);
      if (bridgeOk) {
        const freshRelay = getActiveRelayBase();
        if (freshRelay) return await runViaRelay(freshRelay);
      }
      try {
        return await doFetchWithBackoff(targetUrl, options, 'direct');
      } catch (err) {
        if (err.name === 'AbortError') throw err;
        throw new Error(
          `CORS Blocked (${new URL(targetUrl).host}). Upload v67 tcx_api.php to InfinityFree htdocs/ or set a Personal Cloudflare Worker URL in Settings.`
        );
      }
    }

    if (isModal) {
      const preferredPrivate = state.bridge.connected
        ? getActiveRelayBase()
        : (state.settings.corsRelayUrl || '').trim()
          ? getActiveRelayBase('worker')
          : null;

      if (preferredPrivate) {
        return await runViaRelay(preferredPrivate);
      }

      try {
        return await doFetchWithBackoff(targetUrl, options, 'direct');
      } catch (directErr) {
        if (directErr.name === 'AbortError') throw directErr;
        const phpRelay = getActiveRelayBase('php_relay');
        if (phpRelay) {
          if (onStatus) onStatus('Direct CORS blocked — switching to InfinityFree PHP Relay...');
          return await runViaRelay(phpRelay);
        }
        throw new Error(
          `Modal.com blocked direct browser CORS and no relay is available. Open TCX AI on your InfinityFree website (with v67 tcx_api.php) or paste a Personal Cloudflare Worker URL in Settings → Modal.com.`
        );
      }
    }

    const canAutoRelayFallback = Boolean(state.settings.autoCorsRelay && (getActiveRelayBase() || state.settings.bridgeUrl));
    const directProbeStart = Date.now();
    try {
      return await doFetchWithBackoff(targetUrl, options, 'direct', canAutoRelayFallback);
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      const directElapsedMs = Date.now() - directProbeStart;
      // A real browser CORS block fails almost immediately (<10s). A failure after >=10s means CORS passed and the upstream server timed out — DO NOT re-run the timed-out call through a relay!
      if (directElapsedMs >= 10000) {
        if (canAutoRelayFallback && !silentLog) {
          logAppError('network', 'Upstream Timeout (direct)', `${err?.name || 'Error'}: ${err?.message || String(err)} after ${(directElapsedMs / 1000).toFixed(1)}s — server closed connection before replying (not a CORS block)`, {
            model: rateLimitModelId || getActiveModelId(),
            url: targetUrl,
            route: `direct (${routeMode})`,
            latencyMs: directElapsedMs,
            requestMeta: summarizeRequestPayloadForLog(options?.body),
            stack: err?.stack || ''
          });
        }
        throw new Error(
          `${getUrlHostLower(targetUrl) || targetUrl} timed out and closed the connection after ${(directElapsedMs / 1000).toFixed(1)}s.`
        );
      }
      if (state.settings.autoCorsRelay) {
        let fallbackRelay = getActiveRelayBase();
        if (!fallbackRelay) {
          const ok = await checkBridgeHealth(true);
          if (ok) fallbackRelay = getActiveRelayBase();
        }
        if (fallbackRelay) {
          try {
            const relayRes = await runViaRelay(fallbackRelay);
            // Fast (<5s) direct failure followed by relay response = CORS-blocked host; remember it for this session!
            const hostLower = getUrlHostLower(targetUrl);
            if (hostLower && directElapsedMs < 5000) {
              sessionCorsRelayHosts.add(hostLower);
            }
            return relayRes;
          } catch (relayErr) {
            if (relayErr?.name === 'AbortError') throw relayErr;
            const detail = `Direct failed (${err?.message || err}); Fallback relay [${fallbackRelay.kind}] also failed (${relayErr?.message || relayErr})`;
            if (!silentLog) logAppError('network', 'Direct + Relay Both Failed', detail, {
              model: rateLimitModelId || getActiveModelId(),
              url: targetUrl,
              route: `direct -> ${fallbackRelay.kind} (${fallbackRelay.url})`,
              requestMeta: summarizeRequestPayloadForLog(options?.body),
              stack: relayErr?.stack || err?.stack || ''
            });
            throw new Error(
              `Network error reaching ${targetUrl} via ${fallbackRelay.kind}: ${relayErr?.message || relayErr}. Click "Open Error Log" below or >_ in the top bar to inspect & copy full diagnostics.`
            );
          }
        }
      }
      if (canAutoRelayFallback && !silentLog) {
        logAppError('network', 'Fetch Failed (direct)', `${err?.name || 'Error'}: ${err?.message || String(err)} — No relay available after direct failure`, {
          model: rateLimitModelId || getActiveModelId(),
          url: targetUrl,
          route: `direct (${routeMode})`,
          latencyMs: directElapsedMs,
          requestMeta: summarizeRequestPayloadForLog(options?.body),
          stack: err?.stack || ''
        });
      }
      throw new Error(
        `Network / CORS error reaching ${targetUrl} (${err?.message || err}). Click "Open Error Log" to inspect & copy exact cause.`
      );
    }
  }

  function guessProviderName(url, engine) {
    if (engine === 'gemini' && !url) return 'Google';
    const lower = String(url || '').toLowerCase();
    if (isModalHost(lower)) return 'Modal.com';
    if (lower.includes('nvidia.com')) return 'NVIDIA NIM';
    if (lower.includes('baseten')) return 'Baseten';
    if (lower.includes('deepseek')) return 'DeepSeek';
    if (lower.includes('openai.com')) return 'OpenAI';
    if (lower.includes('subq.ai')) return 'SubQ AI';
    if (lower.includes('unorouter')) return 'UnoRouter';
    if (lower.includes('openrouter')) return 'OpenRouter';
    if (lower.includes('generativelanguage.googleapis')) return 'Google';
    if (lower.includes('groq.com')) return 'Groq';
    if (lower.includes('together.xyz')) return 'Together';
    if (lower.includes('mistral.ai')) return 'Mistral';
    if (lower.includes('11434')) return 'Ollama';
    if (lower.includes('1234')) return 'LM Studio';
    try {
      if (url) return new URL(url).hostname.replace(/^www\./, '').split('.')[0].toUpperCase();
    } catch (_) {}
    return engine === 'gemini' ? 'Google' : 'Proxy';
  }

  function inferModelType(modelId) {
    const lower = String(modelId || '').toLowerCase();
    if (lower.includes('veo') || lower.includes('sora') || lower.includes('kling') || lower.includes('runway') || lower.includes('video')) return 'video';
    if (lower.includes('imagen') || lower.includes('dall-e') || lower.includes('gpt-image') || lower.includes('flux') || lower.includes('sdxl') || lower.includes('stable-diffusion') || lower.includes('-image')) return 'image';
    return 'chat';
  }

  /* ========================================================================
     V67: UNIVERSAL MODEL QUALITY RANKER (BEST AT TOP -> WORST AT BOTTOM)
     Grounded in Dec 2026 intelligence benchmarks + parameter & tier signals.
     Used across Fetch Models, Working Free Models, Topbar Dropdown, Sidebar
     Saved Models, Settings Vault, and Modal.com Fetched Models.
     ======================================================================== */

  const MODEL_QUALITY_RULES = [
    // Tier S: Dec 2026 Frontier Flagships (90 - 100)
    [/claude[-_.\s/]*fable[-_.\s]*5[._-]2/i, 100],
    [/gpt[-_.\s]*6[._-]2[-_.\s]*astra/i, 98.5],
    [/gemini[-_.\s]*4[-_.\s]*neon/i, 98.2],
    [/gemini[-_.\s]*4[-_.\s]*carbon/i, 96.5],
    [/claude[-_.\s/]*opus[-_.\s]*5[._-]5/i, 95.8],
    [/gpt[-_.\s]*6[._-]2[-_.\s]*sol/i, 94.5],
    [/claude[-_.\s/]*sonnet[-_.\s]*5[._-]5/i, 93.5],
    [/gpt[-_.\s]*6(?:[._-]1)?[-_.\s]*astra/i, 92.8],
    [/gemini[-_.\s]*4[-_.\s]*hydrogen/i, 92.2],
    [/gpt[-_.\s]*6[._-]1[-_.\s]*sol/i, 91.5],
    [/gpt[-_.\s]*6[._-]1[-_.\s]*terra/i, 91.2],
    [/gemini[-_.\s]*4[-_.\s]*argon/i, 90.8],
    [/claude[-_.\s/]*fable[-_.\s]*5[._-]1/i, 90.4],
    [/claude[-_.\s/]*fable[-_.\s]*5/i, 89.8],
    [/claude[-_.\s/]*opus[-_.\s]*5/i, 89.5],
    [/gpt[-_.\s]*6[-_.\s]*sol/i, 89.0],
    [/(?:subq[-_./]?)?savant(?:[-_.]?(?:1\.4|latest|\d))?/i, 88.6],
    [/gemini[-_.\s]*4[-_.\s]*pro|gemini[-_.\s]*4/i, 88.2],

    // Tier A: Top Heavyweights & Open-Weight Leaders (74 - 88)
    [/muse[-_.\s]*wonder[-_.\s]*full/i, 87.5],
    [/minimax[-_.\s/]*m4/i, 86.5],
    [/kimi[-_.\s]*k3[._-]1/i, 86.2],
    [/kimi[-_.\s]*k3/i, 85.4],
    [/muse[-_.\s]*wonder/i, 85.0],
    [/qwen[-_.\s]*4[-_.\s]*max/i, 84.6],
    [/glm[-_.\s]*5[._-]4/i, 84.0],
    [/gpt[-_.\s]*5[._-][56]/i, 83.5],
    [/claude[-_.\s/]*opus[-_.\s]*4[._-][56]/i, 83.2],
    [/claude[-_.\s/]*opus[-_.\s]*4|claude[-_.\s]*4[-_.\s]*opus/i, 82.4],
    [/muse[-_.\s]*ember[-_.\s]*1[._-]1|muse[-_.\s]*ember/i, 82.0],
    [/step[-_.\s]*5/i, 81.6],
    [/gpt[-_.\s]*5[-_.\s]*pro|gpt[-_.\s]*5[._-][1-4]|gpt[-_.\s]*5/i, 81.2],
    [/claude[-_.\s/]*sonnet[-_.\s]*5/i, 81.0],
    [/claude[-_.\s/]*sonnet[-_.\s]*4[._-][56]/i, 80.5],
    [/claude[-_.\s/]*sonnet[-_.\s]*4|claude[-_.\s]*4[-_.\s]*sonnet/i, 79.8],
    [/o4[-_.\s]*pro|o3[-_.\s]*pro|o3/i, 79.4],
    [/amazon[-_.\s]*ergo/i, 79.0],
    [/grok[-_.\s]*4[._-][5-9]/i, 78.6],
    [/claude[-_.\s/]*haiku[-_.\s]*5[._-]5/i, 78.4],
    [/deepseek[-_.\s/]*v4[._-]1/i, 78.0],
    [/deepseek[-_.\s/]*v4[-_.\s]*pro/i, 77.6],
    [/deepseek[-_.\s/]*v4/i, 77.0],
    [/grok[-_.\s]*4/i, 76.6],
    [/gemini[-_.\s]*3[._-][5-9][-_.\s]*pro/i, 76.4],
    [/gemini[-_.\s]*3[._-]1[-_.\s]*pro|gemini[-_.\s]*3[-_.\s]*pro/i, 76.0],
    [/glm[-_.\s]*5[._-]3(?!.*flash)/i, 75.8],
    [/tencent[-_.\s/]*hy4(?!.*flash)|hy4(?!.*flash)/i, 75.4],
    [/gemini[-_.\s]*2[._-]5[-_.\s]*pro/i, 75.2],
    [/glm[-_.\s]*5[._-]1|glm[-_.\s]*5/i, 74.8],
    [/kimi[-_.\s]*k2[._-]5|kimi[-_.\s]*k2/i, 74.5],

    // Tier B: Strong Coding, Reasoning & Fast Frontier Models (58 - 74)
    [/qwen[-_.\s]*4/i, 73.8],
    [/ling[-_.\s]*3[._-]2/i, 73.2],
    [/ernie[-_.\s]*5[._-]5/i, 72.8],
    [/mimo[-_.\s]*v2[._-][56][-_.\s]*pro/i, 72.5],
    [/deepseek[-_.\s/]*r1|deepseek[-_.\s/]*reasoner/i, 72.2],
    [/qwen[-_.\s]*3[._-][89]/i, 71.8],
    [/qwen[-_.\s]*3[._-][567]/i, 71.4],
    [/minimax[-_.\s/]*m3[._-]1|minimax[-_.\s/]*m3/i, 71.2],
    [/gpt[-_.\s]*6[-_.\s]*luna/i, 70.8],
    [/glm[-_.\s]*5[._-]3[-_.\s]*flash/i, 70.4],
    [/mimo[-_.\s]*v2/i, 70.0],
    [/mistral[-_.\s]*large[-_.\s]*4/i, 69.6],
    [/claude[-_.\s/]*3[._-]7/i, 69.2],
    [/claude[-_.\s/]*3[._-]5[-_.\s]*sonnet/i, 68.8],
    [/qwen[-_.\s]*3[-_.\s]*coder|qwen[-_.\s]*3/i, 68.4],
    [/deepseek[-_.\s/]*v3[._-][1-9]/i, 68.2],
    [/gemini[-_.\s]*3[._-][5-9][-_.\s]*flash(?!.*lite)/i, 67.8],
    [/gemini[-_.\s]*3(?:[._-]1)?[-_.\s]*flash(?!.*lite)/i, 67.4],
    [/minimax[-_.\s/]*m2[._-][5-9]|minimax[-_.\s/]*m2/i, 67.0],
    [/o4[-_.\s]*mini|o3[-_.\s]*mini|o1/i, 66.8],
    [/gpt[-_.\s]*4[._-]1(?!.*(mini|nano))/i, 66.5],
    [/deepseek[-_.\s/]*v3|deepseek[-_.\s/]*chat/i, 66.2],
    [/muse[-_.\s]*spark/i, 66.0],
    [/devstral[-_.\s]*2|mistral[-_.\s]*large[-_.\s]*3/i, 65.6],
    [/gpt[-_.\s]*oss[-_.\s]*120b|gpt[-_.\s]*120b/i, 65.2],
    [/nemotron[-_.\s]*3[._-]5|nemotron[-_.\s]*3[-_.\s]*ultra/i, 65.0],
    [/gemini[-_.\s]*2[._-]5[-_.\s]*flash(?!.*lite)/i, 64.8],
    [/grok[-_.\s]*3/i, 64.2],
    [/llama[-_.\s]*4[-_.\s]*(maverick|behemoth)/i, 63.8],
    [/qwq/i, 63.4],
    [/glm[-_.\s]*4[._-][5-9]|glm[-_.\s]*z1/i, 63.0],
    [/minimax[-_.\s/]*m1/i, 62.6],
    [/llama[-_.\s]*4/i, 62.0],
    [/gpt[-_.\s]*4o(?!.*mini)/i, 61.5],
    [/nemotron[-_.\s]*3/i, 61.0],
    [/llama[-_.\s]*3[._-]1[-_.\s]*405b/i, 60.5],
    [/llama[-_.\s]*3[._-]3/i, 60.0],
    [/qwen[-_.\s]*2[._-]5[-_.\s]*coder|codestral/i, 59.5],
    [/qwen[-_.\s]*2[._-]5[-_.\s]*72b/i, 59.0],
    [/mistral[-_.\s]*large/i, 58.5],

    // Tier C: Mid/Lite/Small & Older Models (24 - 57)
    [/gemma[-_.\s]*4/i, 56.5],
    [/gemini[-_.\s]*3[._-][5-9][-_.\s]*flash[-_.\s]*lite/i, 55.0],
    [/gemini[-_.\s]*3[._-]1[-_.\s]*flash[-_.\s]*lite|gemini[-_.\s]*3[-_.\s]*flash[-_.\s]*lite/i, 54.0],
    [/gemma[-_.\s]*3[-_.\s]*27b/i, 53.0],
    [/gpt[-_.\s]*4[._-]1[-_.\s]*mini|gpt[-_.\s]*5[-_.\s]*mini/i, 52.5],
    [/gemini[-_.\s]*2[._-]5[-_.\s]*flash[-_.\s]*lite/i, 52.0],
    [/gpt[-_.\s]*4o[-_.\s]*mini/i, 51.0],
    [/claude[-_.\s/]*3[._-]5[-_.\s]*haiku|claude[-_.\s/]*4[-_.\s]*haiku/i, 50.5],
    [/gemini[-_.\s]*2[._-]0[-_.\s]*flash/i, 49.5],
    [/gemma[-_.\s]*3/i, 48.5],
    [/gpt[-_.\s]*4[._-]1[-_.\s]*nano|gpt[-_.\s]*5[-_.\s]*nano/i, 47.0],
    [/gemini[-_.\s]*1[._-]5[-_.\s]*pro/i, 46.5],
    [/phi[-_.\s]*4/i, 45.5],
    [/gpt[-_.\s]*oss[-_.\s]*20b|gpt[-_.\s]*20b/i, 45.0],
    [/gemini[-_.\s]*1[._-]5[-_.\s]*flash/i, 43.0],
    [/claude[-_.\s/]*3[-_.\s]*haiku/i, 42.0],
    [/gemma[-_.\s]*2/i, 40.0],
    [/phi[-_.\s]*3/i, 34.0],
    [/gpt[-_.\s]*3[._-]5/i, 28.0],

    // Image & Video Models (ranked internally when in Image/Video tab)
    [/gemini[-_.\s]*3[-_.\s]*pro[-_.\s]*image/i, 92],
    [/flux[-_.\s]*3|flux\.2[-_.\s]*max/i, 90],
    [/gpt[-_.\s]*image[-_.\s]*2/i, 89],
    [/gemini[-_.\s]*3[._-]1[-_.\s]*flash[-_.\s]*image/i, 87],
    [/gpt[-_.\s]*image[-_.\s]*1|flux\.2[-_.\s]*pro/i, 85],
    [/imagen[-_.\s]*4|flux\.2[-_.\s]*dev/i, 82],
    [/veo[-_.\s]*3[._-]1/i, 94],
    [/veo[-_.\s]*3[._-]0|sora[-_.\s]*2/i, 88],
    [/veo[-_.\s]*2/i, 80]
  ];

  function scoreModelQuality(modelId, opts = {}) {
    const raw = String(modelId || '').trim();
    if (!raw) return -999;
    const clean = raw.replace(/:(free|beta|extended|thinking|nitro|floor|online|exacto)$/i, '');
    const low = clean.toLowerCase();
    const type = opts.type || inferModelType(clean);

    // Push non-chat utility / embedding / moderation / audio-only models to the very bottom
    if (/(?:embed|embedding|whisper|tts|moderation|rerank|transcrib|audio-only|speech|babbage-002|davinci-002|guard|shield)/i.test(low)) {
      return -100;
    }

    let score = 46;
    let matchedExplicit = false;
    for (const [re, val] of MODEL_QUALITY_RULES) {
      if (re.test(clean) || re.test(raw)) {
        score = val;
        matchedExplicit = true;
        break;
      }
    }

    // Extract parameter size (e.g. 671b, 405b, 235b, 120b, 70b, 32b, 14b, 8b, 3b, 1b)
    const paramMatch = low.match(/(?:^|[-_/\s])(\d+(?:\.\d+)?)b(?=$|[-_/\s:.])/i);
    if (paramMatch) {
      const b = parseFloat(paramMatch[1]);
      if (!matchedExplicit) {
        if (b >= 400) score += 20;
        else if (b >= 200) score += 16;
        else if (b >= 100) score += 13;
        else if (b >= 65) score += 10;
        else if (b >= 27) score += 6;
        else if (b >= 12) score += 1;
        else if (b >= 7) score -= 5;
        else if (b >= 3) score -= 11;
        else score -= 17;
      } else {
        // Gentle tie-breaker within same matched family (e.g. llama-3.3-70b vs llama-3.3-8b)
        if (b >= 200) score += 3;
        else if (b >= 65) score += 1.5;
        else if (b <= 4) score -= 9;
        else if (b <= 9) score -= 5;
      }
    }

    // Tier & capability keyword refinements for unmatched / variant models
    if (!matchedExplicit) {
      if (/(ultra|max|opus|fable|astra|neon|pro|flagship|reasoning|thinking)/i.test(low)) score += 6;
      if (/(coder|code|devstral|sonnet|super)/i.test(low)) score += 4;
      if (/(flash|air|turbo|fast)/i.test(low)) score -= 2;
      if (/(mini|small|haiku|lite)/i.test(low)) score -= 6;
      if (/(nano|tiny|micro)/i.test(low)) score -= 11;
    } else {
      if (/(mini|nano|tiny|lite)/i.test(low) && !/(mini|nano|tiny|lite)/i.test(String(MODEL_QUALITY_RULES.find(([r]) => r.test(clean) || r.test(raw))?.[0] || ''))) {
        score -= /(nano|tiny)/i.test(low) ? 9 : 5;
      }
      if (/(thinking|reasoner|r1|max|pro)/i.test(low)) score += 0.4;
    }

    // Slight boost from live/catalog spec capabilities (reasoning, large context, high max output)
    const spec = resolveModelSpec(clean, opts.url || '');
    if (spec) {
      if (spec.reasoning) score += 1.2;
      if ((spec.context || 0) >= 900000) score += 1.2;
      else if ((spec.context || 0) >= 200000) score += 0.6;
      if ((spec.maxOutput || 0) >= 64000) score += 0.8;
    }

    // Subtle preference for chat models above media models when mixed in "All" lists
    if (opts.separateByType !== false && type !== 'chat') {
      if (type === 'image') score -= 45;
      else if (type === 'video') score -= 55;
    }

    return Math.round(score * 100) / 100;
  }

  function compareModelsBestFirst(idA, idB, optsA = {}, optsB = {}) {
    const sA = scoreModelQuality(idA, optsA);
    const sB = scoreModelQuality(idB, optsB);
    if (sB !== sA) return sB - sA;
    // Tie-breaker: faster latency if available, otherwise alphabetical
    if (optsA.latencyMs && optsB.latencyMs && optsA.latencyMs !== optsB.latencyMs) {
      return optsA.latencyMs - optsB.latencyMs;
    }
    return String(idA || '').localeCompare(String(idB || ''));
  }

  function sortVaultModelsBestFirst() {
    if (!Array.isArray(state.vaultModels) || state.vaultModels.length <= 1) return;
    state.vaultModels.sort((a, b) =>
      compareModelsBestFirst(a.modelId, b.modelId, { url: a.url, type: a.type || 'chat' }, { url: b.url, type: b.type || 'chat' })
    );
  }


  /* ========================================================================
     AUTOMATIC MODEL TOKEN LIMIT RESOLVER & SELF-HEALING CACHE
     ======================================================================== */

  const ONLINE_SPECS_SOURCES = [
    { name: 'OpenRouter', url: 'https://openrouter.ai/api/v1/models', kind: 'openrouter' },
    { name: 'LiteLLM', url: 'https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json', kind: 'litellm' }
  ];

  function normalizeSpecKeys(modelId) {
    const raw = String(modelId || '').trim().toLowerCase();
    if (!raw) return [];
    const noVariant = raw.replace(/:(free|beta|extended|thinking|nitro|floor|online|exacto)$/i, '');
    const bare = noVariant.includes('/') ? noVariant.split('/').pop() : noVariant;
    const strippedQuant = bare.replace(/[-_](?:fp8|fp16|bf16|int8|int4|awq|gptq|gguf)$/i, '');
    const strippedInstruct = strippedQuant.replace(/[-_](?:instruct|chat|it|preview|latest)$/i, '');
    return Array.from(new Set([raw, noVariant, bare, strippedQuant, strippedInstruct].filter((k) => k && k.length >= 2)));
  }

  function lookupOnlineSpec(modelId) {
    const db = state.onlineSpecs?.models;
    if (!db) return null;
    const keys = normalizeSpecKeys(modelId);
    for (const k of keys) {
      if (db[k]) return db[k];
    }
    return null;
  }

  function saveOnlineSpecsCache() {
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.ONLINE_SPECS, JSON.stringify({
        models: state.onlineSpecs.models,
        count: state.onlineSpecs.count,
        updatedAt: state.onlineSpecs.updatedAt,
        source: state.onlineSpecs.source
      }));
    } catch (_) {}
  }

  function updateOnlineSpecsStatusUI() {
    if (!dom.onlineSpecsStatusLine) return;
    if (state.onlineSpecs.syncing) {
      dom.onlineSpecsStatusLine.innerHTML = 'Online Model Specs Database: <strong>Downloading latest limits &amp; thinking specs from net...</strong>';
      return;
    }
    if (state.onlineSpecs.count > 0 && state.onlineSpecs.updatedAt) {
      const when = new Date(state.onlineSpecs.updatedAt).toLocaleString();
      dom.onlineSpecsStatusLine.innerHTML =
        `Online Model Specs Database: <strong style="color:#86efac;">${state.onlineSpecs.count.toLocaleString()} models cached</strong> (${escapeHtml(state.onlineSpecs.source || 'OpenRouter + LiteLLM')}, synced ${escapeHtml(when)})`;
    } else {
      dom.onlineSpecsStatusLine.innerHTML = 'Online Model Specs Database: Using built-in catalog. Click <strong>Sync Specs from Net</strong> to download live model limits.';
    }
  }

  async function fetchJsonWithFallback(url, timeoutMs = 12000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { method: 'GET', cache: 'no-store', signal: ctrl.signal });
      if (res.ok) return await res.json();
    } catch (_) {
      // Fallback through InfinityFree PHP relay / Cloudflare Worker if browser CORS blocks it
      try {
        const relayRes = await smartFetch(url, { method: 'GET' }, ctrl.signal, { retries: 0 });
        if (relayRes && relayRes.ok) return await relayRes.json();
      } catch (__) {}
    } finally {
      clearTimeout(timer);
    }
    return null;
  }

  async function syncOnlineModelSpecs(force = false, silent = true) {
    if (state.onlineSpecs.syncing) return false;
    const ageMs = Date.now() - (state.onlineSpecs.updatedAt || 0);
    // Refresh automatically at most once every 24h unless forced
    if (!force && state.onlineSpecs.count > 100 && ageMs < 24 * 60 * 60 * 1000) {
      updateOnlineSpecsStatusUI();
      return true;
    }

    state.onlineSpecs.syncing = true;
    updateOnlineSpecsStatusUI();
    if (dom.syncOnlineSpecsBtn) dom.syncOnlineSpecsBtn.disabled = true;

    const mergedModels = {};
    const activeSources = [];
    let uniqueIds = 0;

    const putSpec = (id, entry) => {
      if (!id || !entry) return;
      const keys = normalizeSpecKeys(id);
      if (keys.length === 0) return;
      const primary = keys[0];
      if (!mergedModels[primary]) uniqueIds++;
      for (const k of keys) {
        const prev = mergedModels[k];
        if (!prev || k === primary) {
          mergedModels[k] = {
            ...(prev || {}),
            ...entry,
            maxOutput: Math.max(prev?.maxOutput || 0, entry.maxOutput || 0) || undefined,
            context: Math.max(prev?.context || 0, entry.context || 0) || undefined,
            reasoning: Boolean(prev?.reasoning || entry.reasoning)
          };
        }
      }
    };

    try {
      // 1. Primary live registry: OpenRouter public /api/v1/models (zero key, CORS-open, live supported_parameters!)
      const orData = await fetchJsonWithFallback(ONLINE_SPECS_SOURCES[0].url, 12000);
      if (orData && Array.isArray(orData.data) && orData.data.length > 0) {
        activeSources.push('OpenRouter');
        for (const item of orData.data) {
          const id = String(item?.id || '').trim();
          if (!id) continue;
          const ctx = Number(item.context_length || item.top_provider?.context_length || 0);
          const maxOut = Number(item.top_provider?.max_completion_tokens || item.max_completion_tokens || 0);
          const sp = Array.isArray(item.supported_parameters) ? item.supported_parameters.map((x) => String(x).toLowerCase()) : [];
          const hasReasoning = sp.includes('reasoning') || sp.includes('include_reasoning') || sp.includes('reasoning_effort');
          const noTemp = sp.length > 0 && !sp.includes('temperature');
          putSpec(id, {
            maxOutput: maxOut >= 256 ? maxOut : undefined,
            context: ctx >= 1024 ? ctx : undefined,
            reasoning: hasReasoning,
            noTemp,
            source: 'OpenRouter Live'
          });
        }
      }

      // 2. Secondary registry: LiteLLM GitHub JSON (fills in direct OpenAI/Google/DeepSeek/Anthropic/NVIDIA IDs!)
      const llData = await fetchJsonWithFallback(ONLINE_SPECS_SOURCES[1].url, 14000);
      if (llData && typeof llData === 'object' && !Array.isArray(llData)) {
        let llHits = 0;
        for (const [id, info] of Object.entries(llData)) {
          if (!info || typeof info !== 'object' || id === 'sample_spec') continue;
          if (info.mode && info.mode !== 'chat' && info.mode !== 'responses') continue;
          const maxOut = Number(info.max_output_tokens || info.max_tokens || 0);
          const ctx = Number(info.max_input_tokens || info.max_tokens || 0);
          const hasReasoning = Boolean(info.supports_reasoning);
          if (maxOut >= 256 || ctx >= 1024 || hasReasoning) {
            llHits++;
            putSpec(id, {
              maxOutput: maxOut >= 256 ? maxOut : undefined,
              context: ctx >= 1024 ? ctx : undefined,
              reasoning: hasReasoning,
              source: 'LiteLLM Live'
            });
          }
        }
        if (llHits > 0) activeSources.push('LiteLLM');
      }

      if (uniqueIds > 0) {
        state.onlineSpecs = {
          models: mergedModels,
          count: uniqueIds,
          updatedAt: Date.now(),
          source: activeSources.join(' + '),
          syncing: false
        };
        saveOnlineSpecsCache();
        syncActiveModelTokenUI();
        if (!silent) {
          showSettingsFeedback(`Downloaded live specs for ${uniqueIds.toLocaleString()} models (${state.onlineSpecs.source}) and auto-applied max settings!`, false);
          showToast(`Synced ${uniqueIds.toLocaleString()} live model specs!`);
        }
        return true;
      }

      if (!silent) {
        showSettingsFeedback('Could not reach online model registries right now. Using preloaded built-in catalog.', true);
      }
      return false;
    } finally {
      state.onlineSpecs.syncing = false;
      if (dom.syncOnlineSpecsBtn) dom.syncOnlineSpecsBtn.disabled = false;
      updateOnlineSpecsStatusUI();
    }
  }

  function getLearnedLimitKey(modelId, endpointUrl = '') {
    let host = 'default';
    try {
      if (endpointUrl) host = new URL(endpointUrl).hostname.toLowerCase();
    } catch (_) {}
    return `${host}::${String(modelId || '').trim().toLowerCase()}`;
  }

  function saveLearnedLimits() {
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.LEARNED_LIMITS, JSON.stringify(state.learnedLimits));
    } catch (_) {}
    scheduleServerSync();
  }

  function learnModelLimit(modelId, endpointUrl, patch) {
    if (!modelId || !patch) return;
    const key = getLearnedLimitKey(modelId, endpointUrl);
    const bareKey = getLearnedLimitKey(modelId, '');
    state.learnedLimits[key] = { ...(state.learnedLimits[key] || {}), ...patch };
    if (patch.maxOutput && !endpointUrl) {
      state.learnedLimits[bareKey] = { ...(state.learnedLimits[bareKey] || {}), ...patch };
    }
    saveLearnedLimits();
  }

  function detectThinkingStyle(modelId, endpointUrl, isReasoningCapable) {
    const clean = String(modelId || '').trim().toLowerCase();
    const ep = String(endpointUrl || '').toLowerCase();
    if (!isReasoningCapable) return 'none';

    if (ep.includes('generativelanguage.googleapis.com') || (!ep && /^gemini/i.test(clean))) {
      if (/gemini[-_.]?(4|3(?:\.[0-9]+)?)/i.test(clean)) return 'gemini3';
      if (/gemini[-_.]?2\.5/i.test(clean)) return 'gemini25';
      return 'native';
    }
    if (ep.includes('openrouter.ai')) return 'openrouter';
    if (ep.includes('api.deepseek.com')) return 'native';
    if (/(?:subq[-_./]?)?savant(?:[-_.]?(?:1\.4|latest|\d))?/i.test(clean)) return 'subq_savant';
    if (/gpt[-_]?oss|gpt[-_.]?120b|gpt[-_.]?20b/i.test(clean)) return 'openai_effort_lmh';
    if (ep.includes('api.openai.com') || /(^|\/)(gpt[-_.]?[56]|o[134])(-|$|\.)/i.test(clean)) return 'openai_effort';
    if (isNvidiaHost(ep) || isModalHost(ep) || ep.includes('baseten') || ep.includes('localhost') || ep.includes('127.0.0.1')) {
      if (/deepseek/i.test(clean)) return 'nim_deepseek';
      if (/glm|qwen|nemotron|kimi|minimax/i.test(clean)) return 'nim_enable_thinking';
    }
    if (/claude/i.test(clean)) return 'openai_effort';
    if (/glm|qwen[-_.]?3|qwq|nemotron|kimi|minimax/i.test(clean)) return 'nim_enable_thinking';
    if (/deepseek/i.test(clean)) return 'nim_deepseek';
    return 'native';
  }

  function resolveModelSpec(modelId, endpointUrl = '') {
    const cleanId = String(modelId || '').trim();
    const baseId = cleanId.replace(/:(free|beta|extended|thinking|nitro|floor|online|exacto)$/i, '');
    const lower = baseId.toLowerCase();

    // 1. Preloaded Catalog Match
    let spec = null;
    let matchedCatalog = false;
    for (const rule of MODEL_SPECS_CATALOG) {
      if (rule.match.test(baseId) || rule.match.test(cleanId)) {
        spec = { ...rule, specSource: 'Built-in Catalog' };
        matchedCatalog = true;
        break;
      }
    }

    // 2. Live Online Downloaded Registry Match (OpenRouter + LiteLLM)
    const live = lookupOnlineSpec(cleanId);

    // 3. Smart Fallback for Unknown Models
    if (!spec) {
      const looksReasoning = Boolean(live?.reasoning) || /(^stealth\/|stealth|reason|think|r1|qwq|o1|o3|o4|m2|m3|m1|z1|cot|glm[-_.]?5|qwen[-_.]?3|nemotron[-_.]?3|kimi[-_.]?k)/i.test(lower);
      spec = {
        family: live ? `Live Net (${live.source})` : (looksReasoning ? 'Reasoning Model (Auto)' : 'Standard LLM (Auto)'),
        maxOutput: live?.maxOutput || (looksReasoning ? 32768 : 16384),
        context: live?.context || 131072,
        reasoning: looksReasoning,
        noTemp: Boolean(live?.noTemp),
        specSource: live ? live.source : 'Auto Heuristic'
      };
    } else if (live) {
      // Enrich catalog spec with live online max limits & reasoning capability!
      if (live.maxOutput && live.maxOutput >= 256) {
        spec.maxOutput = Math.max(spec.maxOutput || 0, Math.min(live.maxOutput, 262144));
      }
      if (live.context && live.context >= 1024) {
        spec.context = Math.max(spec.context || 0, live.context);
      }
      if (live.reasoning) spec.reasoning = true;
      if (live.noTemp) spec.noTemp = true;
      spec.specSource = `${live.source} + Catalog`;
    }

    // 4. Apply endpoint-specific API-fetched or self-healed learned limits
    const bareLearned = state.learnedLimits[getLearnedLimitKey(cleanId, '')];
    const hostLearned = endpointUrl ? state.learnedLimits[getLearnedLimitKey(cleanId, endpointUrl)] : null;
    const merged = {
      tokenParam: 'max_tokens',
      noTemp: false,
      omitMaxTokens: false,
      noThinkingParam: false,
      noReasoningNone: false,
      ...spec
    };

    const applyLearned = (entry) => {
      if (!entry) return;
      if (entry.maxOutput && entry.maxOutput >= 256) {
        if (!matchedCatalog || entry.fromError || entry.maxOutput <= merged.maxOutput) {
          merged.maxOutput = entry.maxOutput;
        }
      }
      if (entry.context && entry.context >= 1024) {
        if (!matchedCatalog || entry.context > merged.context) {
          merged.context = entry.context;
        }
      }
      if (entry.tokenParam) merged.tokenParam = entry.tokenParam;
      if (entry.noTemp !== undefined) merged.noTemp = entry.noTemp;
      if (entry.omitMaxTokens !== undefined) merged.omitMaxTokens = entry.omitMaxTokens;
      if (entry.reasoning !== undefined) merged.reasoning = Boolean(entry.reasoning);
      if (entry.noThinkingParam !== undefined) merged.noThinkingParam = entry.noThinkingParam;
      if (entry.noReasoningNone !== undefined) merged.noReasoningNone = entry.noReasoningNone;
      if (entry.noStreamOptions !== undefined) merged.noStreamOptions = entry.noStreamOptions;
    };

    applyLearned(bareLearned);
    applyLearned(hostLearned);

    merged.thinkingStyle = detectThinkingStyle(cleanId, endpointUrl, Boolean(merged.reasoning));
    return merged;
  }

  function getActiveEndpointForSpec() {
    const v = getActiveVaultEntry();
    if (v) return v.url || (v.engine === 'gemini' ? getGeminiBase() : '');
    return state.settings.provider === 'proxy' ? state.settings.proxyUrl : getGeminiBase();
  }

  function isFreeOrLowRpmModel(modelId = '', endpointUrl = '') {
    const clean = String(modelId || '').trim();
    return /:free\b/i.test(clean) || isSingleShotModelActive(clean, endpointUrl);
  }

  function getEffectiveMaxTokens(modelId, endpointUrl = '') {
    const spec = resolveModelSpec(modelId, endpointUrl);
    if (state.settings.autoMaxTokens !== false) {
      const rawMax = spec.maxOutput || 16384;
      return isFreeOrLowRpmModel(modelId, endpointUrl) ? Math.min(rawMax, 16384) : rawMax;
    }
    return Math.max(256, Number(state.settings.maxOutputTokens) || spec.maxOutput || 16384);
  }

  function userExplicitlyRequestedFullFile(userPromptText = '') {
    const raw = String(userPromptText || '').trim();
    if (!raw) return false;
    return (
      /\b(?:without|no|don'?t\s+use|dont\s+use|avoid|skip|not\s+as)\s+(?:any\s+)?(?:patch(?:es)?|replace(?:\s+blocks?)?|edit\s+blocks?|diffs?|surgical\s+(?:patch|edit)s?)\b/i.test(raw) ||
      /\b(?:full|complete|entire|whole|pura|poora)\s+(?:updated\s+|new\s+|clean\s+|working\s+)?(?:file|code|script|stylesheet|html|css|js|index\.html|styles?\.css|app\.js|main\.js|[a-z0-9_-]+\.(?:html|css|js|jsx|ts|tsx|py|php))\b/i.test(raw) ||
      /\b(?:give|send|output|write|show|return|paste|rewrite)\s+(?:me\s+)?(?:the\s+)?(?:full|complete|entire|whole)\b/i.test(raw) ||
      /\b(?:start\s+over|from\s+scratch|brand[\s-]new|rewrite\s+(?:everything|all|the\s+(?:whole|entire|full))|replace\s+everything|delete\s+everything|clean\s+slate)\b/i.test(raw)
    );
  }

  function classifyTurnIntent(userPromptText = '', attachments = [], hasWorkspace = false) {
    const raw = String(userPromptText || '').trim();
    const budgetMode = state.settings.contextBudgetMode || 'smart';
    const agentMode = state.settings.agentMode || 'build';
    const hasAttach = Array.isArray(attachments) && attachments.length > 0;
    const hasPinned = state.pinnedContextFiles && state.pinnedContextFiles.size > 0;

    const isUnlimited = Boolean(state.settings.unlimitedTokens);

    // 1. Pure casual greetings take the zero-waste fast-path ONLY when no files are pinned/attached.
    //    When a workspace IS open, confirmations like "ok", "yes", "do it", "cool", "got it" stay in coding mode!
    const isGreetingOnly = /^(?:(?:hi+|hey+|hello+|yo+|sup|hii+|namaste|gm|gn|good\s+(?:morning|afternoon|evening|night)|thanks?|thank\s+you|thx|ty|lol|lmao|haha+|bye+|goodbye|see\s+ya|ping|hello\s+there|how\s+are\s+you|what'?s\s+up|who\s+are\s+you|what\s+can\s+you\s+do|say\s+(?:hi|hello|hey)(?:\s+to\s+me)?|just\s+saying\s+hi|are\s+you\s+(?:there|online|working)|kya\s+haal|kaise\s+ho|shukriya|dhanyawad)[\s,!?.~]*)+$/i.test(raw);
    const isShortAckNoWs = !hasWorkspace && /^(?:(?:ok+|okay|cool|nice|great|awesome|got\s+it|test|testing)[\s,!?.~]*)+$/i.test(raw);
    if (!isUnlimited && !hasAttach && !hasPinned && agentMode !== 'plan' && (isGreetingOnly || isShortAckNoWs) && raw.length <= 64) {
      return { mode: 'casual', includeWorkspace: false, needsCodingRules: false, maxHistoryMsgs: 2, capOutputTokens: 512 };
    }

    // ∞ No Limit, Plan Mode, Full Context, attachments, or pinned files always use full coding intelligence
    if (isUnlimited || agentMode === 'plan' || budgetMode === 'full' || hasAttach || hasPinned) {
      return { mode: 'coding', includeWorkspace: hasWorkspace, needsCodingRules: true };
    }

    // Detect explicit coding / app-building / editing / project references (English + Hinglish + common typos)
    const hasCodeSignals =
      /(?:^|\s)[/@][a-z0-9_.-]+/i.test(raw) ||
      /```|\.[a-z]{1,5}\b/i.test(raw) ||
      /\b(build|create|make|code|coding|program|fix|bug|error|crash|exception|traceback|edit|change|update|modify|add|remove|delete|refactor|optimize|redesign|upgrade|improve|polish|beautify|style|css|html|js|javascript|typescript|jsx|tsx|react|three\.?js|webgl|python|php|sql|api|endpoint|file|folder|zip|app|game|site|website|webpage|page|ui|ux|button|buton|hud|menu|modal|screen|scren|canvas|3d|2d|score|speed|physics|car|player|enemy|sound|audio|color|colr|theme|font|layout|mobile|android|responsive|resposive|deploy|run|test|debug|console|preview|project|repo|script|function|class|component|database|server|bridge|import|export|patch|diff|plan|review|audit|syntax|compile|install|package|library|widget|dashboard|calculator|calulator|timer|todo|clone|animation|animaton|graphics|grafics|texture|texure|shader|camera|controls|keyboard|touch|banao|bana\s?do|banado|kar\s?do|kr\s?do|theek|thik|sahi|badlo|hatao|lagao|pura\s+code|full\s+code)\b/i.test(raw);

    // If a workspace/project IS open in this chat, EVERY non-greeting turn keeps workspace files & edit rules
    // (fixes short visual/game requests like "blue sky", "tire orientation wrong", or Hinglish tweaks losing file context!)
    if (hasWorkspace) {
      return { mode: 'coding', includeWorkspace: true, needsCodingRules: true };
    }

    // No workspace open: route cleanly between coding (full builder rules) vs lightweight general chat!
    if (hasCodeSignals || state.settings.devMode) {
      return { mode: 'coding', includeWorkspace: false, needsCodingRules: true };
    }
    return { mode: 'general', includeWorkspace: false, needsCodingRules: false };
  }

  function getEffectiveThinkingLevel(spec, userPromptText = '', turnIntent = null, explicitOverride = null) {
    if (explicitOverride && ['off', 'low', 'medium', 'high', 'max'].includes(explicitOverride)) {
      return spec?.reasoning ? explicitOverride : 'off';
    }
    let pref = state.settings.thinkingMode || 'low';
    if (pref === 'auto') pref = 'low';
    if (pref === 'off') return 'off';
    if (!spec?.reasoning) return 'off';
    // Even if user left Low/High selected, pure "hi"/"thanks" greetings skip hidden thinking so they never waste 1K tokens
    if (turnIntent && turnIntent.mode === 'casual') return 'off';
    return pref; // 'low' | 'medium' | 'high' | 'max'
  }

  function formatTokCompact(n) {
    const num = Number(n) || 0;
    if (num >= 1000000) return `${(num / 1000000).toFixed(num % 1000000 === 0 ? 0 : 1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}K`;
    return String(num);
  }

  function syncActiveModelTokenUI() {
    const modelId = getActiveModelId();
    const ep = getActiveEndpointForSpec();
    const spec = resolveModelSpec(modelId, ep);
    const effective = getEffectiveMaxTokens(modelId, ep);
    const isAuto = state.settings.autoMaxTokens !== false;
    let thinkPref = state.settings.thinkingMode || 'low';
    if (thinkPref === 'auto') thinkPref = 'low';
    const effectiveThink = getEffectiveThinkingLevel(spec);

    if (isAuto) {
      state.settings.maxOutputTokens = effective;
      if (!state.settings.contextTurns || state.settings.contextTurns > 24) {
        state.settings.contextTurns = 12;
      }
    }

    const isChatMode = state.settings.genMode === 'chat';
    if (dom.agentExecSwitch) {
      dom.agentExecSwitch.classList.toggle('hidden', !isChatMode);
      const curAgent = state.settings.agentMode || 'build';
      dom.agentExecSwitch.querySelectorAll('.agent-exec-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.agentMode === curAgent);
      });
    }
    const isUnlimited = Boolean(state.settings.unlimitedTokens);
    if (dom.unlimitedTokenBtn) {
      dom.unlimitedTokenBtn.classList.toggle('hidden', !isChatMode);
      dom.unlimitedTokenBtn.classList.toggle('active', isUnlimited);
      dom.unlimitedTokenBtn.setAttribute('aria-pressed', String(isUnlimited));
      dom.unlimitedTokenBtn.textContent = isUnlimited ? '∞ No Limit: ON' : '∞ No Limit';
    }
    if (dom.unlimitedTokenSettingsToggle) {
      dom.unlimitedTokenSettingsToggle.checked = isUnlimited;
    }
    if (dom.singleShotSettingsToggle) {
      dom.singleShotSettingsToggle.checked = Boolean(state.settings.singleShotMode);
    }
    updateSingleShotPillUI();
    if (dom.contextBudgetWrap && dom.contextBudgetSelect) {
      dom.contextBudgetWrap.classList.toggle('hidden', !isChatMode);
      const bMode = state.settings.contextBudgetMode || 'smart';
      dom.contextBudgetSelect.value = bMode;
      dom.contextBudgetWrap.classList.toggle('mode-full', bMode === 'full' || isUnlimited);
      dom.contextBudgetWrap.classList.toggle('bypassed', isUnlimited);
    }

    if (dom.thinkingPillWrap) {
      dom.thinkingPillWrap.classList.toggle('hidden', !isChatMode);
      const uiLevel = thinkPref === 'medium' ? 'high' : thinkPref;
      if (dom.thinkingQuickSelect) {
        dom.thinkingQuickSelect.value = ['off', 'low', 'high', 'max'].includes(uiLevel) ? uiLevel : 'low';
      }
      const isThinkingOn = effectiveThink !== 'off' && Boolean(spec.reasoning);
      dom.thinkingPillWrap.classList.toggle('thinking-active', isThinkingOn);
      dom.thinkingPillWrap.classList.toggle('thinking-na', !spec.reasoning);
      dom.thinkingPillWrap.title = spec.reasoning
        ? `${modelId} (${spec.thinkingStyle}) — Effort: ${effectiveThink.toUpperCase()} (Alt+T to cycle)`
        : `${modelId}: Standard non-reasoning model`;
    }
    updateLiveTokenMeter();

    if (dom.thinkingModeSelect) {
      dom.thinkingModeSelect.value = thinkPref;
    }

    if (dom.activeTokenLimitIndicator) {
      const maxLabel = isUnlimited
        ? '∞ NO LIMIT'
        : (spec.omitMaxTokens && isAuto ? 'Max: Native Full' : `Max: ${formatTokCompact(effective)}${isAuto ? ' Auto' : ''}`);
      const thinkBadge = effectiveThink !== 'off' && Boolean(spec.reasoning)
        ? ` • Think: ${effectiveThink.toUpperCase()}`
        : '';
      dom.activeTokenLimitIndicator.textContent = maxLabel + thinkBadge;
      dom.activeTokenLimitIndicator.title = `${spec.family} [${spec.specSource || 'Catalog'}] — Max Output: ${effective.toLocaleString()} tokens | Context: ${formatTokCompact(spec.context)} | Thinking: ${effectiveThink.toUpperCase()}`;
    }

    if (dom.detectedModelSpecBadge) {
      const thinkInfo = spec.reasoning
        ? `Thinking: ${effectiveThink.toUpperCase()} (${spec.thinkingStyle})`
        : 'Standard (No Thinking)';
      const paramTag = spec.tokenParam === 'max_completion_tokens' ? ' • max_completion_tokens' : '';
      dom.detectedModelSpecBadge.textContent =
        `Active: ${modelId || 'None'} (${spec.family}) • Max Output: ${effective.toLocaleString()} tok • Context: ${formatTokCompact(spec.context)} • ${thinkInfo}${paramTag} • Source: ${spec.specSource || 'Catalog'}`;
    }

    if (dom.maxTokensModeHint) {
      dom.maxTokensModeHint.textContent = isAuto ? '(Auto-Max)' : '(Manual)';
    }

    if (dom.maxTokensInput) {
      if (isAuto) dom.maxTokensInput.value = String(effective);
      dom.maxTokensInput.disabled = isAuto;
      dom.maxTokensInput.style.opacity = isAuto ? '0.72' : '1';
    }
    updateOnlineSpecsStatusUI();
  }

  /**
   * Parse inline <think>...</think> tags (MiniMax, Qwen3, DeepSeek proxies)
   * without losing partial thoughts mid-stream.
   */
  function splitInlineThinkTags(rawText) {
    const src = String(rawText || '');
    if (!src.includes('<think>')) return { think: '', clean: src };

    let thinkParts = [];
    let clean = src.replace(/<think>([\s\S]*?)<\/think>/gi, (_, inner) => {
      if (inner && inner.trim()) thinkParts.push(inner.trim());
      return '';
    });

    // Handle an unclosed <think> block (still streaming OR hit token cap mid-thought!)
    const openIdx = clean.toLowerCase().indexOf('<think>');
    if (openIdx !== -1) {
      const partial = clean.slice(openIdx + 7).trim();
      if (partial) thinkParts.push(partial);
      clean = clean.slice(0, openIdx);
    }

    return { think: thinkParts.join('\n\n'), clean: clean.trimStart() };
  }

  /**
   * Extract server-enforced ceiling from HTTP 400 error strings like:
   *   "max_tokens must be <= 8192", "maximum allowed is 16384", "at most 4096"
   */
  function parseMaxTokensFromError(errMsg) {
    const s = String(errMsg || '');
    const patterns = [
      /(?:max_tokens|max_completion_tokens|maxOutputTokens)[^0-9]{0,50}(?:<=|less than or equal to|at most|maximum(?: of| is)?|limit(?: of| is)?|exceeds?|cannot exceed|must be between \d+ and)\s*([0-9]{3,6})/i,
      /maximum[^0-9]{0,30}(?:output|completion|context)?\s*tokens?[^0-9]{0,20}([0-9]{3,6})/i,
      /<=?\s*([0-9]{4,6})\s*tokens?/i
    ];
    for (const re of patterns) {
      const m = s.match(re);
      if (m) {
        const val = parseInt(m[1], 10);
        if (val >= 256 && val <= 384000) return val;
      }
    }
    return null;
  }

  /* ========================================================================
     SERVER-SIDE AUTH (SIMPLE ID + PASSWORD + REMEMBER ME) & AUTO CLOUD SYNC
     100% InfinityFree PHP Native (./tcx_api.php) — Zero PC Server Required!
     Uses Base64 form-POST + same-origin cookies so InfinityFree anti-bot
     & ModSecurity WAF never block your chats, models, or code projects.
     ======================================================================== */

  let serverSyncTimer = null;

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function resolvePhpApiUrl(action) {
    const custom = (state.auth.serverUrl || '').trim().replace(/\/+$/, '');
    if (custom) {
      if (/\.php$/i.test(custom)) return `${custom}?action=${encodeURIComponent(action)}`;
      return `${custom}/tcx_api.php?action=${encodeURIComponent(action)}`;
    }
    return `./tcx_api.php?action=${encodeURIComponent(action)}`;
  }

  function resolveAuthApiUrl(action) {
    return resolvePhpApiUrl(action);
  }

  function getAuthBackendDisplayName() {
    return 'InfinityFree PHP';
  }

  async function callAuthEndpoint(action, payload = {}, token = '') {
    const url = resolveAuthApiUrl(action);
    const bodyObj = token ? { ...payload, token } : { ...payload };
    const encoded = utf8ToBase64(JSON.stringify(bodyObj));
    const formBody = new URLSearchParams();
    formBody.set('action', action);
    formBody.set('payload_b64', encoded);
    if (token) formBody.set('token', token);

    const res = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Accept': 'application/json'
      },
      body: formBody.toString()
    });

    const rawText = await res.text();
    let out = {};
    try {
      out = JSON.parse(rawText);
    } catch (_) {
      if (rawText.includes('__test') || rawText.includes('aes.js')) {
        out = { error: 'InfinityFree security check triggered — refresh the page once and try again.' };
      } else if (rawText.trim().startsWith('<?php')) {
        out = { error: 'PHP is not executing here — open TCX AI on your InfinityFree website so tcx_api.php can run.' };
      } else {
        out = { error: `Unexpected server response (HTTP ${res.status}) from InfinityFree PHP.` };
      }
    }
    return { res, out };
  }

  function loadStoredAuthSession() {
    try {
      let savedServer = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_SERVER) || '';
      // Auto-clear any stale localhost/127.0.0.1 URL left over from older v7 versions
      if (/127\.0\.0\.1|localhost/i.test(savedServer) && window.location && !/127\.0\.0\.1|localhost/i.test(window.location.hostname)) {
        savedServer = '';
        localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_SERVER);
      }
      const savedRem = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_REMEMBER);
      const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN) || sessionStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN) || '';
      const username = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_USER) || sessionStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_USER) || '';
      state.auth.serverUrl = savedServer;
      state.auth.backendMode = 'php';
      state.auth.remember = savedRem === null ? true : savedRem === '1';
      state.auth.token = token;
      state.auth.username = username;
    } catch (_) {}
  }

  function persistAuthSession(token, username, remember) {
    state.auth.token = token || '';
    state.auth.username = username || '';
    state.auth.remember = Boolean(remember);
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_REMEMBER, remember ? '1' : '0');
      if (state.auth.serverUrl) localStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_SERVER, state.auth.serverUrl);
      else localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_SERVER);

      localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
      sessionStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
      if (token) {
        if (remember) {
          localStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
          localStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_USER, username);
        } else {
          sessionStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
          sessionStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_USER, username);
          localStorage.setItem(CONFIG.STORAGE_KEYS.AUTH_USER, username);
        }
      }
    } catch (_) {}
  }

  function exportUserDataBundle() {
    const cleanChats = state.chats.slice(0, 60).map((chat, cIdx) => ({
      ...chat,
      messages: (chat.messages || []).map((m, mIdx) => {
        const keepRecent = cIdx < 3 && mIdx >= (chat.messages || []).length - 6;
        return {
          ...m,
          streaming: false,
          progressTitle: '',
          progressText: '',
          _resolvedFiles: keepRecent ? m._resolvedFiles : undefined,
          _projectSnapshot: undefined,
          attachments: (m.attachments || []).map((a) =>
            keepRecent ? a : { ...a, dataUrl: undefined, base64: undefined }
          ),
          media: (m.media || []).map((med) =>
            med.url && (med.url.startsWith('http://') || med.url.startsWith('https://'))
              ? med
              : keepRecent ? med : { ...med, url: '', expired: true }
          )
        };
      })
    }));

    const projList = state.projects.map((p) =>
      p.id === state.activeProjectId
        ? { ...p, files: { ...state.projectFiles }, activeFile: state.activeFile, openTabs: [...state.openTabs], updatedAt: Date.now() }
        : p
    );

    return {
      schemaVersion: 9,
      apiKey: state.apiKey || '',
      settings: { ...state.settings },
      vaultModels: [...state.vaultModels],
      geminiModels: [...state.geminiModels],
      learnedLimits: { ...state.learnedLimits },
      chats: cleanChats,
      activeChatId: state.activeChatId || null,
      projects: projList,
      activeProjectId: state.activeProjectId || null,
      shade: document.documentElement.getAttribute('data-shade') || 'obsidian'
    };
  }

  function hasMeaningfulLocalData() {
    return Boolean(
      state.apiKey.trim() ||
      state.vaultModels.length > 0 ||
      state.chats.some((c) => (c.messages || []).length > 0)
    );
  }

  function applyServerDataBundle(bundle) {
    if (!bundle || typeof bundle !== 'object') return;
    state.auth.suppressSync = true;
    try {
      if (typeof bundle.apiKey === 'string') state.apiKey = bundle.apiKey;
      if (bundle.settings && typeof bundle.settings === 'object') {
        state.settings = { ...state.settings, ...bundle.settings };
        if (!String(state.settings.corsRelayUrl || '').trim()) {
          state.settings.corsRelayUrl = CONFIG.DEFAULT_CORS_RELAY_URL;
        }
      }
      if (Array.isArray(bundle.vaultModels)) {
        state.vaultModels = bundle.vaultModels;
      }
      if (Array.isArray(bundle.geminiModels) && bundle.geminiModels.length > 0) {
        state.geminiModels = [...DEFAULT_GEMINI_MODELS];
        mergeGeminiModels(bundle.geminiModels, false);
      }
      if (bundle.learnedLimits && typeof bundle.learnedLimits === 'object') {
        state.learnedLimits = { ...state.learnedLimits, ...bundle.learnedLimits };
      }
      if (Array.isArray(bundle.chats)) {
        state.chats = bundle.chats;
        state.activeChatId = bundle.activeChatId && state.chats.some((c) => c.id === bundle.activeChatId)
          ? bundle.activeChatId
          : (state.chats[0]?.id || null);
      }
      if (Array.isArray(bundle.projects) && bundle.projects.length > 0) {
        state.projects = bundle.projects;
        const activeP = state.projects.find((p) => p.id === bundle.activeProjectId) || state.projects[0];
        state.activeProjectId = activeP.id;
        state.projectFiles = { ...(activeP.files || PROJECT_TEMPLATES.webapp) };
        const keys = Object.keys(state.projectFiles);
        state.activeFile = activeP.activeFile && state.projectFiles[activeP.activeFile] !== undefined
          ? activeP.activeFile
          : (keys.includes('index.html') ? 'index.html' : (keys[0] || ''));
        state.openTabs = Array.isArray(activeP.openTabs) && activeP.openTabs.length
          ? activeP.openTabs.filter((k) => state.projectFiles[k] !== undefined)
          : keys.slice(0, 6);
      }
      if (bundle.shade) applyShade(bundle.shade, false);

      try {
        localStorage.setItem(CONFIG.STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
        if (state.apiKey) localStorage.setItem(CONFIG.STORAGE_KEYS.API_KEY, state.apiKey);
        else localStorage.removeItem(CONFIG.STORAGE_KEYS.API_KEY);
        localStorage.setItem(CONFIG.STORAGE_KEYS.VAULT_MODELS, JSON.stringify(state.vaultModels));
        localStorage.setItem(CONFIG.STORAGE_KEYS.GEMINI_MODELS, JSON.stringify(state.geminiModels));
        localStorage.setItem(CONFIG.STORAGE_KEYS.LEARNED_LIMITS, JSON.stringify(state.learnedLimits));
        localStorage.setItem(CONFIG.STORAGE_KEYS.PROJECTS, JSON.stringify(state.projects));
        if (state.activeProjectId) localStorage.setItem(CONFIG.STORAGE_KEYS.ACTIVE_PROJECT, state.activeProjectId);
        localStorage.setItem(CONFIG.STORAGE_KEYS.CHATS, JSON.stringify(state.chats));
        if (state.activeChatId) localStorage.setItem(CONFIG.STORAGE_KEYS.ACTIVE_CHAT, state.activeChatId);
      } catch (_) {}

      dom.imageAspectSelect.value = state.settings.imageAspect || '1:1';
      dom.imageCountSelect.value = String(state.settings.imageCount || 1);
      dom.videoAspectSelect.value = state.settings.videoAspect || '16:9';
      dom.videoDurationSelect.value = String(state.settings.videoDuration || 5);
      dom.devIncludeContextToggle.checked = Boolean(state.settings.devIncludeContext);
      dom.devAutoApplyToggle.checked = Boolean(state.settings.devAutoApply);
      if (dom.devSmartPatchToggle) dom.devSmartPatchToggle.checked = state.settings.smartPatchMode !== false;
      if (dom.devAutoContinueToggle) dom.devAutoContinueToggle.checked = state.settings.autoContinueCode !== false;
      if (dom.devAutoVerifyToggle) dom.devAutoVerifyToggle.checked = state.settings.devAutoVerify !== false;
      dom.wbAutoRunToggle.checked = Boolean(state.settings.wbAutoRun);

      renderPersonas();
      setGenMode(state.settings.genMode || 'chat', true);
      renderAllModelUI();
      renderChatHistory();
      renderMessages();
      syncEditorFromActiveFile();
      renderProjectSelector();
      renderFileExplorer();
      renderWorkbenchFileTabs();
      // Never hijack the screen into Dev Workbench automatically on login/sync!
      setWorkspaceMode(document.documentElement.classList.contains('dev-mode') ? 'dev' : 'simple', true);
    } finally {
      state.auth.suppressSync = false;
    }
  }

  function updateAuthUI() {
    const signedIn = Boolean(state.auth.token && state.auth.username);
    const uname = state.auth.username || '';

    if (dom.authStatusPill) {
      dom.authStatusPill.classList.toggle('signed-in', signedIn);
      dom.authStatusPill.classList.toggle('syncing', Boolean(state.auth.syncing));
    }
    if (dom.authStatusText) {
      dom.authStatusText.textContent = signedIn
        ? (state.auth.syncing ? 'Syncing...' : `@${uname}`)
        : 'Sign In';
    }
    if (dom.sidebarAccountBtn) {
      dom.sidebarAccountBtn.classList.toggle('signed-in', signedIn);
    }
    if (dom.sidebarAccountName) {
      dom.sidebarAccountName.textContent = signedIn ? `@${uname}` : 'Sign In / Register';
    }
    if (dom.sidebarAccountSub) {
      dom.sidebarAccountSub.textContent = signedIn
        ? (state.auth.lastSyncedAt ? `Synced ${new Date(state.auth.lastSyncedAt).toLocaleTimeString()}` : `Saved on ${getAuthBackendDisplayName()}`)
        : 'Save models & chats across devices';
    }

    if (dom.authLoggedOutView && dom.authLoggedInView) {
      dom.authLoggedOutView.classList.toggle('hidden', signedIn);
      dom.authLoggedInView.classList.toggle('hidden', !signedIn);
    }

    if (signedIn) {
      if (dom.authProfileInitials) dom.authProfileInitials.textContent = uname.slice(0, 2).toUpperCase();
      if (dom.authProfileUsername) dom.authProfileUsername.textContent = `@${uname}`;
      if (dom.authProfileLastSync) {
        dom.authProfileLastSync.textContent = state.auth.lastSyncedAt
          ? `Saved on your site • ${new Date(state.auth.lastSyncedAt).toLocaleString()}`
          : 'Connected to your site storage';
      }
      if (dom.authSyncStateBadge) {
        dom.authSyncStateBadge.textContent = state.auth.syncing ? 'SYNCING' : 'SYNCED';
      }
      if (dom.syncStatModels) dom.syncStatModels.textContent = String(state.vaultModels.length);
      if (dom.syncStatChats) dom.syncStatChats.textContent = String(state.chats.length);
      if (dom.syncStatProjects) dom.syncStatProjects.textContent = String(state.projects.length);
      if (dom.authAutoSyncToggle) dom.authAutoSyncToggle.checked = state.settings.autoServerSync !== false;
      if (dom.authAutoRefreshModelsToggle) dom.authAutoRefreshModelsToggle.checked = state.settings.autoRefreshModels !== false;
    }
  }

  function showAuthFeedback(msg, isError = false) {
    if (!dom.authFeedback) return;
    dom.authFeedback.textContent = msg;
    dom.authFeedback.classList.toggle('error', isError);
    dom.authFeedback.classList.remove('hidden');
  }

  async function probeAuthBackend(url, mode) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(url, {
        method: 'GET',
        credentials: mode === 'cf_worker' ? 'omit' : 'same-origin',
        cache: 'no-store',
        signal: ctrl.signal
      });
      clearTimeout(t);
      const raw = await res.text();
      let info = null;
      try { info = JSON.parse(raw); } catch (_) {}
      return { res, raw, info, err: null };
    } catch (err) {
      return { res: null, raw: '', info: null, err };
    }
  }

  async function checkAuthServer(silent = false) {
    const r = await probeAuthBackend(resolveAuthApiUrl('health'), 'php');
    if (r.res && r.res.ok && r.info && r.info.ok && r.info.auth_enabled) {
      state.auth.serverReachable = true;
      state.auth.backendMode = 'php';
      if (dom.authServerStatusText) {
        dom.authServerStatusText.innerHTML = `<strong style="color:#86efac;">● InfinityFree Site Storage Online</strong> (PHP ${escapeHtml(r.info.php || '')} — saves directly via ./tcx_api.php)`;
      }
      return true;
    }

    let lastReason = 'Could not reach ./tcx_api.php on InfinityFree.';
    if (r.info && r.info.error) lastReason = r.info.error;
    else if (r.res && r.res.status === 404) lastReason = 'tcx_api.php was not found (404). Upload tcx_api.php into InfinityFree htdocs/.';
    else if (r.raw && r.raw.trim().startsWith('<?php')) lastReason = 'PHP is not running here — open TCX AI on your InfinityFree website.';
    else if (r.err) lastReason = `Could not reach ./tcx_api.php (${r.err.message || 'network error'}).`;
    else if (r.res) lastReason = `InfinityFree returned HTTP ${r.res.status}.`;

    state.auth.serverReachable = false;
    if (dom.authServerStatusText) {
      dom.authServerStatusText.innerHTML = `<span style="color:#fca5a5;">${escapeHtml(lastReason)}</span>`;
    }
    if (!silent) showAuthFeedback(lastReason, true);
    return false;
  }

  function scheduleServerSync() {
    if (state.auth.suppressSync) return;
    if (!state.auth.token || state.settings.autoServerSync === false) return;
    // Never fire background sync while streaming/calling an AI API — prevents InfinityFree PHP 429!
    if (state.isGenerating) return;
    clearTimeout(serverSyncTimer);
    const syncDelayMs = state.auth.backendMode === 'cf_worker' ? 2800 : 1500;
    serverSyncTimer = setTimeout(() => {
      if (!state.isGenerating) syncToServerNow(true);
    }, syncDelayMs);
  }

  async function syncToServerNow(silent = false) {
    if (!state.auth.token) {
      if (!silent) showAuthFeedback('Sign in first to save your data on your site.', true);
      return false;
    }
    state.auth.syncing = true;
    updateAuthUI();
    try {
      const { res, out } = await callAuthEndpoint('sync', { data: exportUserDataBundle() }, state.auth.token);
      if (res.status === 401) {
        persistAuthSession('', state.auth.username, state.auth.remember);
        updateAuthUI();
        if (!silent) showAuthFeedback('Session expired — please sign in again.', true);
        return false;
      }
      if (!res.ok) throw new Error(out.error || `HTTP ${res.status}`);
      state.auth.lastSyncedAt = out.updatedAt || Date.now();
      state.auth.serverReachable = true;
      if (!silent) {
        showAuthFeedback(`All models, API keys, chats & projects saved on ${getAuthBackendDisplayName()}!`, false);
        showToast(`Saved to ${state.auth.backendMode === 'cf_worker' ? 'Cloudflare KV' : 'your site'}!`);
      }
      return true;
    } catch (err) {
      if (!silent) showAuthFeedback(`Sync failed: ${err.message}`, true);
      return false;
    } finally {
      state.auth.syncing = false;
      updateAuthUI();
    }
  }

  async function pullFromServerNow(silent = false) {
    if (!state.auth.token) return false;
    state.auth.syncing = true;
    updateAuthUI();
    try {
      const { res, out } = await callAuthEndpoint('sync_get', {}, state.auth.token);
      if (!res.ok) throw new Error(out.error || `HTTP ${res.status}`);
      if (out.data) {
        applyServerDataBundle(out.data);
        state.auth.lastSyncedAt = out.updatedAt || Date.now();
        if (!silent) {
          showAuthFeedback('Loaded latest models, chats & projects from your site!', false);
          showToast('Synced from site!');
        }
      } else if (!silent) {
        showAuthFeedback('No saved data on your site yet — click "Save to Server Now".', false);
      }
      return true;
    } catch (err) {
      if (!silent) showAuthFeedback(`Pull failed: ${err.message}`, true);
      return false;
    } finally {
      state.auth.syncing = false;
      updateAuthUI();
    }
  }

  async function autoRefreshModelsQuietly() {
    if (state.settings.autoRefreshModels === false) return;
    if (state.apiKey && state.apiKey.trim()) {
      try {
        const base = getGeminiBase();
        const res = await fetch(`${base}/models?key=${encodeURIComponent(state.apiKey.trim())}`);
        if (res.ok) {
          const data = await res.json();
          const fetched = (data.models || []).map((m) => {
            const cleanId = m.name.replace(/^models\//, '');
            const type = inferModelType(cleanId);
            if (m.outputTokenLimit || m.inputTokenLimit) {
              learnModelLimit(cleanId, '', {
                maxOutput: m.outputTokenLimit || undefined,
                context: m.inputTokenLimit || undefined
              });
            }
            return {
              id: cleanId,
              label: m.displayName || cleanId,
              tag: type === 'image' ? 'IMAGE' : type === 'video' ? 'VIDEO' : cleanId.startsWith('gemma') ? 'GEMMA' : 'GOOGLE',
              type,
              desc: (m.description || m.displayName || 'Google AI model').slice(0, 72)
            };
          });
          if (fetched.length > 0) {
            mergeGeminiModels(fetched, true);
            renderAllModelUI();
          }
        }
      } catch (_) {}
    }
  }

  async function restoreAuthSessionOnStartup() {
    loadStoredAuthSession();
    updateAuthUI();

    const online = await checkAuthServer(true);
    if (!online || !state.auth.token) {
      updateAuthUI();
      return;
    }

    try {
      const { res, out } = await callAuthEndpoint('me', {}, state.auth.token);
      if (!res.ok) {
        if (res.status === 401) persistAuthSession('', state.auth.username, state.auth.remember);
        updateAuthUI();
        return;
      }
      if (out.ok && out.user) {
        state.auth.username = out.user.username;
        state.auth.lastSyncedAt = out.updatedAt || Date.now();
        if (out.data) {
          applyServerDataBundle(out.data);
        }
        updateAuthUI();
        showToast(`Welcome back, @${out.user.username}! Site data synced.`);
        autoRefreshModelsQuietly();
      }
    } catch (_) {
      updateAuthUI();
    }
  }

  function setAuthModeTab(mode) {
    state.auth.mode = mode === 'register' ? 'register' : 'login';
    const isReg = state.auth.mode === 'register';
    dom.authTabLogin.classList.toggle('active', !isReg);
    dom.authTabRegister.classList.toggle('active', isReg);
    dom.authConfirmGroup.classList.toggle('hidden', !isReg);
    dom.authPasswordInput.setAttribute('autocomplete', isReg ? 'new-password' : 'current-password');
    dom.authSubmitBtn.textContent = isReg ? 'Register ID & Save on Site' : 'Sign In & Load My Data';
    if (dom.authFeedback) dom.authFeedback.classList.add('hidden');
  }

  function openAuthModal(defaultTab = 'login') {
    if (dom.authServerUrlInput) {
      dom.authServerUrlInput.value = state.auth.serverUrl || '';
    }
    if (dom.authUsernameInput && !dom.authUsernameInput.value && state.auth.username) {
      dom.authUsernameInput.value = state.auth.username;
    }
    if (dom.authRememberToggle) dom.authRememberToggle.checked = state.auth.remember !== false;
    if (dom.authFeedback) dom.authFeedback.classList.add('hidden');
    setAuthModeTab(defaultTab);
    updateAuthUI();
    closeMobileSidebar();
    closeModelDropdown();
    dom.authModal.classList.add('open');
    dom.authModal.setAttribute('aria-hidden', 'false');
    checkAuthServer(true);
  }

  function closeAuthModal() {
    dom.authModal.classList.remove('open');
    dom.authModal.setAttribute('aria-hidden', 'true');
  }

  async function handleAuthFormSubmit(e) {
    e.preventDefault();
    const isReg = state.auth.mode === 'register';
    const username = (dom.authUsernameInput.value || '').trim();
    const password = dom.authPasswordInput.value || '';
    const confirmPw = dom.authConfirmInput.value || '';
    const remember = dom.authRememberToggle.checked;
    const mergeLocal = dom.authMergeLocalToggle.checked;

    if (username.length < 3) { showAuthFeedback('User ID must be at least 3 characters.', true); return; }
    if (password.length < 4) { showAuthFeedback('Password must be at least 4 characters.', true); return; }
    if (isReg && password !== confirmPw) { showAuthFeedback('Passwords do not match.', true); return; }

    state.auth.serverUrl = (dom.authServerUrlInput?.value || '').trim().replace(/\/+$/, '');
    const ok = await checkAuthServer(false);
    if (!ok) return;

    dom.authSubmitBtn.disabled = true;
    showAuthFeedback(isReg ? `Creating your account on ${getAuthBackendDisplayName()}...` : 'Signing in & loading your saved data...', false);

    try {
      const bodyPayload = { username, password, remember };
      if (isReg && mergeLocal) {
        bodyPayload.initialData = exportUserDataBundle();
      }

      const { res, out } = await callAuthEndpoint(isReg ? 'register' : 'login', bodyPayload);
      if (!res.ok) throw new Error(out.error || `HTTP ${res.status}`);

      persistAuthSession(out.token, out.user?.username || username, remember);
      state.auth.lastSyncedAt = out.updatedAt || Date.now();
      dom.authPasswordInput.value = '';
      dom.authConfirmInput.value = '';

      if (out.data) {
        applyServerDataBundle(out.data);
      } else if (mergeLocal && hasMeaningfulLocalData()) {
        await syncToServerNow(true);
      }

      updateAuthUI();
      showAuthFeedback(
        isReg
          ? `Registered @${state.auth.username}! All your models, API keys, chats & projects are now saved on your site.`
          : `Signed in as @${state.auth.username}! Your saved models & data are loaded.`,
        false
      );
      showToast(isReg ? `Account @${state.auth.username} created!` : `Signed in as @${state.auth.username}`);
      autoRefreshModelsQuietly();
    } catch (err) {
      showAuthFeedback(err.message || 'Authentication failed.', true);
    } finally {
      dom.authSubmitBtn.disabled = false;
    }
  }

  async function handleSignOut() {
    if (state.auth.token) {
      await syncToServerNow(true);
      callAuthEndpoint('logout', {}, state.auth.token).catch(() => {});
    }
    const rememberedName = state.auth.username;
    persistAuthSession('', rememberedName, state.auth.remember);
    state.auth.lastSyncedAt = 0;

    state.auth.suppressSync = true;
    try {
      state.apiKey = '';
      state.vaultModels = [];
      state.chats = [];
      state.activeChatId = null;
      localStorage.removeItem(CONFIG.STORAGE_KEYS.API_KEY);
      localStorage.removeItem(CONFIG.STORAGE_KEYS.VAULT_MODELS);
      localStorage.removeItem(CONFIG.STORAGE_KEYS.CHATS);
      localStorage.removeItem(CONFIG.STORAGE_KEYS.ACTIVE_CHAT);
    } finally {
      state.auth.suppressSync = false;
    }

    renderAllModelUI();
    renderChatHistory();
    renderMessages();
    updateAuthUI();
    showAuthFeedback(`Signed out cleanly. Your data stays safely stored on ${getAuthBackendDisplayName()} under your ID.`, false);
    showToast('Signed out');
  }


  /* ========================================================================
     STORAGE, MIGRATION & INITIALIZATION
     ======================================================================== */

  function loadState() {
    try {
      state.apiKey = localStorage.getItem(CONFIG.STORAGE_KEYS.API_KEY) || '';

      const savedV4 = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.SETTINGS) || 'null');
      const savedV3 = JSON.parse(localStorage.getItem('tcx_ai_settings_v3') || 'null');
      const savedV2 = JSON.parse(localStorage.getItem('tcx_ai_settings_v2') || 'null');
      if (savedV4) state.settings = { ...state.settings, ...savedV4 };
      else if (savedV3) state.settings = { ...state.settings, ...savedV3 };
      else if (savedV2) state.settings = { ...state.settings, ...savedV2 };

      // Auto-apply built-in Cloudflare Worker relay if blank in older localStorage
      if (!String(state.settings.corsRelayUrl || '').trim()) {
        state.settings.corsRelayUrl = CONFIG.DEFAULT_CORS_RELAY_URL;
      }

      // Migrate legacy 'auto' thinking preference to explicit 'low' (manual 1-tap Off/Low/High/Max)
      if (state.settings.thinkingMode === 'auto' || !state.settings.thinkingMode) state.settings.thinkingMode = 'low';

      // Auto-migrate deprecated/shut-down Google image defaults (Oct 2026) so image creation works cleanly!
      if (state.settings.imageModel === 'gemini-2.5-flash-image' || state.settings.imageModel === 'imagen-4.0-generate-001') {
        if (!state.apiKey.trim()) {
          state.settings.imageEngine = 'pollinations_free';
          state.settings.imageModel = 'flux';
        } else {
          state.settings.imageEngine = 'gemini_native';
          state.settings.imageModel = 'gemini-3.1-flash-image';
        }
      }

      const savedGeminiModels = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.GEMINI_MODELS) || 'null');
      if (Array.isArray(savedGeminiModels) && savedGeminiModels.length > 0) {
        mergeGeminiModels(savedGeminiModels, false);
      }

      const savedLimits = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.LEARNED_LIMITS) || 'null');
      if (savedLimits && typeof savedLimits === 'object') state.learnedLimits = savedLimits;
      if (!localStorage.getItem('tcx_ai_v33_thinking_cache_reset')) {
        let clearedAny = false;
        for (const k of Object.keys(state.learnedLimits || {})) {
          if (state.learnedLimits[k] && state.learnedLimits[k].noThinkingParam) {
            delete state.learnedLimits[k].noThinkingParam;
            clearedAny = true;
          }
        }
        if (clearedAny) {
          try { localStorage.setItem(CONFIG.STORAGE_KEYS.LEARNED_LIMITS, JSON.stringify(state.learnedLimits)); } catch (_) {}
        }
        try { localStorage.setItem('tcx_ai_v33_thinking_cache_reset', '1'); } catch (_) {}
      }

      const savedOnlineSpecs = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.ONLINE_SPECS) || 'null');
      if (savedOnlineSpecs && typeof savedOnlineSpecs === 'object' && savedOnlineSpecs.models) {
        state.onlineSpecs = { models: savedOnlineSpecs.models, count: savedOnlineSpecs.count || Object.keys(savedOnlineSpecs.models).length, updatedAt: savedOnlineSpecs.updatedAt || 0, source: savedOnlineSpecs.source || 'cached', syncing: false };
      }

      const savedVault = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.VAULT_MODELS) || 'null');
      if (Array.isArray(savedVault)) {
        state.vaultModels = savedVault;
      } else {
        const legacyProfiles = JSON.parse(localStorage.getItem('tcx_ai_proxy_profiles') || '[]');
        if (Array.isArray(legacyProfiles) && legacyProfiles.length > 0) {
          state.vaultModels = legacyProfiles.map((p, idx) => ({
            id: 'vault_migrated_' + idx + '_' + Date.now(),
            providerName: guessProviderName(p.url, 'openai'),
            engine: 'openai',
            type: inferModelType(p.model),
            useRelay: isCorsRestrictedHost(p.url),
            modelId: p.model || '',
            url: p.url || '',
            apiKey: p.apiKey || '',
            headers: p.headers || ''
          })).filter((v) => v.modelId);
          saveVaultModels();
        }
      }

      const savedProjects = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.PROJECTS) || 'null');
      if (Array.isArray(savedProjects) && savedProjects.length > 0) {
        state.projects = savedProjects;
        const savedProjId = localStorage.getItem(CONFIG.STORAGE_KEYS.ACTIVE_PROJECT);
        const activeProj = state.projects.find((p) => p.id === savedProjId) || state.projects[0];
        state.activeProjectId = activeProj.id;
        state.projectFiles = { ...(activeProj.files || PROJECT_TEMPLATES.webapp) };
        const keys = Object.keys(state.projectFiles);
        state.activeFile = activeProj.activeFile && state.projectFiles[activeProj.activeFile] !== undefined
          ? activeProj.activeFile
          : (keys.includes('index.html') ? 'index.html' : keys[0] || '');
        state.openTabs = Array.isArray(activeProj.openTabs) && activeProj.openTabs.length
          ? activeProj.openTabs.filter((k) => state.projectFiles[k] !== undefined)
          : keys.slice(0, 6);
      } else {
        const legacyProj = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.PROJECT_FILES) || 'null');
        const initialFiles = legacyProj && typeof legacyProj === 'object' && Object.keys(legacyProj).length > 0
          ? legacyProj
          : { ...PROJECT_TEMPLATES.webapp };
        const keys = Object.keys(initialFiles);
        const defaultProj = {
          id: 'proj_default_' + Date.now(),
          name: 'My Starter App',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          files: initialFiles,
          activeFile: keys.includes('index.html') ? 'index.html' : (keys[0] || ''),
          openTabs: keys.slice(0, 6)
        };
        state.projects = [defaultProj];
        state.activeProjectId = defaultProj.id;
        state.projectFiles = { ...initialFiles };
        state.activeFile = defaultProj.activeFile;
        state.openTabs = [...defaultProj.openTabs];
      }

      const savedChats = JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEYS.CHATS) || '[]');
      if (Array.isArray(savedChats)) state.chats = savedChats;

      state.activeChatId = localStorage.getItem(CONFIG.STORAGE_KEYS.ACTIVE_CHAT) || null;
      if (state.activeChatId && !state.chats.some((c) => c.id === state.activeChatId)) {
        state.activeChatId = state.chats[0]?.id || null;
      }

      const savedShade = localStorage.getItem(CONFIG.STORAGE_KEYS.SHADE) || 'obsidian';
      applyShade(savedShade, false);
    } catch (err) {
      console.error('Failed to load local state:', err);
    }
  }

  function saveProjectLocal() {
    try {
      const proj = state.projects.find((p) => p.id === state.activeProjectId);
      if (proj) {
        proj.files = { ...state.projectFiles };
        proj.activeFile = state.activeFile;
        proj.openTabs = [...state.openTabs];
        proj.updatedAt = Date.now();
      }
      localStorage.setItem(CONFIG.STORAGE_KEYS.PROJECTS, JSON.stringify(state.projects));
      if (state.activeProjectId) localStorage.setItem(CONFIG.STORAGE_KEYS.ACTIVE_PROJECT, state.activeProjectId);
      localStorage.setItem(CONFIG.STORAGE_KEYS.PROJECT_FILES, JSON.stringify(state.projectFiles));
    } catch (_) {}
    scheduleServerSync();
  }

  function renderProjectSelector() {
    if (!dom.projectSelect) return;
    dom.projectSelect.innerHTML = '';
    state.projects.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      const count = Object.keys(p.files || {}).length;
      opt.textContent = `${p.name} (${count})`;
      if (p.id === state.activeProjectId) opt.selected = true;
      dom.projectSelect.appendChild(opt);
    });
  }

  function switchProject(projectId) {
    saveProjectLocal();
    const target = state.projects.find((p) => p.id === projectId);
    if (!target) return;
    state.activeProjectId = target.id;
    state.projectFiles = { ...(target.files || {}) };
    state.dirtyFiles.clear();
    state.checkpoints = [];
    state.redoStack = [];
    updateUndoCheckpointBtn();
    const keys = Object.keys(state.projectFiles);
    state.activeFile = target.activeFile && state.projectFiles[target.activeFile] !== undefined
      ? target.activeFile
      : (keys.includes('index.html') ? 'index.html' : (keys[0] || ''));
    state.openTabs = Array.isArray(target.openTabs) && target.openTabs.length
      ? target.openTabs.filter((k) => state.projectFiles[k] !== undefined)
      : keys.slice(0, 6);

    saveProjectLocal();
    syncEditorFromActiveFile();
    renderProjectSelector();
    renderFileExplorer();
    renderWorkbenchFileTabs();
    if (state.projectFiles['index.html']) renderHtmlPreviewFast();
    showToast(`Switched to project "${target.name}"`);
  }

  function createNewProject(name, initialFiles = null) {
    saveProjectLocal();
    const files = initialFiles ? { ...initialFiles } : { ...PROJECT_TEMPLATES.webapp };
    const keys = Object.keys(files);
    const proj = {
      id: 'proj_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: (name || 'New Project').trim(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      files,
      activeFile: keys.includes('index.html') ? 'index.html' : (keys[0] || ''),
      openTabs: keys.slice(0, 6)
    };
    state.projects.unshift(proj);
    state.activeProjectId = proj.id;
    state.projectFiles = { ...files };
    state.dirtyFiles.clear();
    state.checkpoints = [];
    state.redoStack = [];
    updateUndoCheckpointBtn();
    state.activeFile = proj.activeFile;
    state.openTabs = [...proj.openTabs];
    saveProjectLocal();
    syncEditorFromActiveFile();
    renderProjectSelector();
    renderFileExplorer();
    renderWorkbenchFileTabs();
    if (state.projectFiles['index.html']) renderHtmlPreviewFast();
    showToast(`Created project "${proj.name}"`);
    return proj;
  }

  function areFileMapsEqual(a, b) {
    if (!a || !b) return false;
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function captureWorkspaceSnapshot(label = 'Workspace Edit') {
    return {
      label,
      timestamp: Date.now(),
      files: { ...state.projectFiles },
      activeFile: state.activeFile,
      openTabs: [...state.openTabs]
    };
  }

  function pushCheckpoint(label = 'Before Edit') {
    const last = state.checkpoints[state.checkpoints.length - 1];
    if (last && areFileMapsEqual(last.files, state.projectFiles) && last.activeFile === state.activeFile) {
      return;
    }
    state.checkpoints.push(captureWorkspaceSnapshot(label));
    if (state.checkpoints.length > 30) state.checkpoints.shift();
    state.redoStack = [];
    updateUndoCheckpointBtn();
  }

  function updateUndoCheckpointBtn() {
    if (dom.devUndoCheckpointBtn) {
      const undoCount = state.checkpoints.length;
      dom.devUndoCheckpointBtn.disabled = undoCount === 0;
      dom.devUndoCheckpointBtn.textContent = undoCount > 0 ? `↶ Undo (${undoCount})` : '↶ Undo';
      dom.devUndoCheckpointBtn.title = undoCount > 0
        ? `Undo: ${state.checkpoints[undoCount - 1].label} (Ctrl+Alt+Z)`
        : 'Nothing to undo';
    }
    if (dom.devRedoCheckpointBtn) {
      const redoCount = state.redoStack.length;
      dom.devRedoCheckpointBtn.disabled = redoCount === 0;
      dom.devRedoCheckpointBtn.textContent = redoCount > 0 ? `↷ Redo (${redoCount})` : '↷ Redo';
      dom.devRedoCheckpointBtn.title = redoCount > 0
        ? `Redo: ${state.redoStack[redoCount - 1].label} (Ctrl+Alt+Y)`
        : 'Nothing to redo';
    }
  }

  async function applySnapshotState(snap) {
    const prevFiles = { ...state.projectFiles };
    state.projectFiles = { ...snap.files };
    state.activeFile = snap.activeFile && state.projectFiles[snap.activeFile] !== undefined
      ? snap.activeFile
      : (Object.keys(state.projectFiles)[0] || '');
    state.openTabs = [...(snap.openTabs || Object.keys(state.projectFiles).slice(0, 6))]
      .filter((f) => state.projectFiles[f] !== undefined);
    if (state.activeFile && !state.openTabs.includes(state.activeFile)) {
      state.openTabs.unshift(state.activeFile);
    }
    saveProjectLocal();

    if (state.bridge.connected || state.pcDirHandle) {
      for (const [fname, content] of Object.entries(state.projectFiles)) {
        if (prevFiles[fname] !== content) {
          try { await writeFileToDisk(fname, content); } catch (_) {}
        }
      }
      if (state.bridge.connected) {
        const base = (state.settings.bridgeUrl || CONFIG.DEFAULT_BRIDGE_URL).trim().replace(/\/+$/, '');
        for (const oldName of Object.keys(prevFiles)) {
          if (state.projectFiles[oldName] === undefined) {
            bridgeFetch(`${base}/fs/delete`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ path: oldName })
            }).catch(() => {});
          }
        }
      }
    }

    syncEditorFromActiveFile();
    renderProjectSelector();
    renderFileExplorer();
    renderWorkbenchFileTabs();
    updateUndoCheckpointBtn();
    if (state.projectFiles['index.html']) renderHtmlPreviewFast();
  }

  async function restoreLastCheckpoint() {
    if (state.checkpoints.length === 0) return;
    const snap = state.checkpoints.pop();
    state.redoStack.push(captureWorkspaceSnapshot(snap.label));
    if (state.redoStack.length > 30) state.redoStack.shift();
    await applySnapshotState(snap);
    showToast(`Undid 1 step: ${snap.label}`);
  }

  async function redoLastCheckpoint() {
    if (state.redoStack.length === 0) return;
    const nextSnap = state.redoStack.pop();
    state.checkpoints.push(captureWorkspaceSnapshot(nextSnap.label));
    if (state.checkpoints.length > 30) state.checkpoints.shift();
    await applySnapshotState(nextSnap);
    showToast(`Redid 1 step: ${nextSnap.label}`);
  }

  function serializeChatsForLocalStorage(aggressive = false) {
    return state.chats.map((chat, cIdx) => {
      const isActive = chat.id === state.activeChatId || cIdx === 0;
      const msgs = Array.isArray(chat.messages) ? chat.messages : [];
      return {
        ...chat,
        messages: msgs.map((m, mIdx) => {
          const isTail = mIdx >= msgs.length - (aggressive ? 1 : 2);
          const keepHeavy = !aggressive && isActive && mIdx >= msgs.length - 4;
          const cleanAtt = (m.attachments || []).map((a) =>
            keepHeavy ? a : { ...a, dataUrl: undefined, base64: undefined, textContent: (a.textContent && a.textContent.length > 800) ? a.textContent.slice(0, 400) + '…' : a.textContent }
          );
          const cleanMedia = (m.media || []).map((med) =>
            keepHeavy || (med.url && !med.url.startsWith('data:') && !med.url.startsWith('blob:'))
              ? med
              : { ...med, url: '', expired: true }
          );
          return {
            ...m,
            streaming: false,
            progressTitle: '',
            progressText: '',
            // NEVER duplicate full project snapshots on every message — chat.projectFiles is the single source of truth!
            _projectSnapshot: (!aggressive && isActive && mIdx === msgs.length - 1) ? m._projectSnapshot : undefined,
            _resolvedFiles: (!aggressive && isActive && isTail) ? m._resolvedFiles : undefined,
            attachments: cleanAtt,
            media: cleanMedia
          };
        })
      };
    });
  }

  function saveChats() {
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.CHATS, JSON.stringify(serializeChatsForLocalStorage(false)));
      if (state.activeChatId) localStorage.setItem(CONFIG.STORAGE_KEYS.ACTIVE_CHAT, state.activeChatId);
      else localStorage.removeItem(CONFIG.STORAGE_KEYS.ACTIVE_CHAT);
      scheduleServerSync();
    } catch (_) {
      try {
        localStorage.setItem(CONFIG.STORAGE_KEYS.CHATS, JSON.stringify(serializeChatsForLocalStorage(true)));
        if (state.activeChatId) localStorage.setItem(CONFIG.STORAGE_KEYS.ACTIVE_CHAT, state.activeChatId);
        scheduleServerSync();
      } catch (__) {
        showToast('Browser storage full — download media or clear old chats.');
      }
    }
  }

  function saveSettings() {
    localStorage.setItem(CONFIG.STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    if (state.apiKey) localStorage.setItem(CONFIG.STORAGE_KEYS.API_KEY, state.apiKey);
    else localStorage.removeItem(CONFIG.STORAGE_KEYS.API_KEY);
    scheduleServerSync();
  }

  function saveVaultModels() {
    localStorage.setItem(CONFIG.STORAGE_KEYS.VAULT_MODELS, JSON.stringify(state.vaultModels));
    scheduleServerSync();
  }

  function mergeGeminiModels(extraModels, persist = true) {
    const existingIds = new Set(state.geminiModels.map((m) => m.id));
    for (const m of extraModels) {
      if (m && m.id && !existingIds.has(m.id)) {
        state.geminiModels.push({ type: inferModelType(m.id), ...m });
        existingIds.add(m.id);
      }
    }
    if (persist) {
      localStorage.setItem(CONFIG.STORAGE_KEYS.GEMINI_MODELS, JSON.stringify(state.geminiModels));
      scheduleServerSync();
    }
  }

  function applyShade(shade, persist = true) {
    const valid = shade === 'graphite' ? 'graphite' : 'obsidian';
    document.documentElement.setAttribute('data-shade', valid);
    dom.shadeObsidianBtn.classList.toggle('active', valid === 'obsidian');
    dom.shadeGraphiteBtn.classList.toggle('active', valid === 'graphite');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', valid === 'graphite' ? '#0a1516' : '#0b0e19');
    if (persist) {
      localStorage.setItem(CONFIG.STORAGE_KEYS.SHADE, valid);
      scheduleServerSync();
    }
  }

  function configureMarked() {
    if (typeof marked !== 'undefined') marked.setOptions({ gfm: true, breaks: true });
  }

  /* ========================================================================
     ACTIVE MODEL / VAULT HELPERS
     ======================================================================== */

  function getActiveVaultEntry() {
    if (!state.settings.activeVaultId) return null;
    return state.vaultModels.find((v) => v.id === state.settings.activeVaultId) || null;
  }

  function findSavedNvidiaApiKey() {
    if (state.settings.imageProxyKey && state.settings.imageProxyKey.trim().startsWith('nvapi-')) {
      return state.settings.imageProxyKey.trim();
    }
    const activeV = getActiveVaultEntry();
    if (activeV && (isNvidiaHost(activeV.url) || String(activeV.apiKey || '').trim().startsWith('nvapi-'))) {
      return String(activeV.apiKey || '').trim();
    }
    const nimVault = state.vaultModels.find((m) => (isNvidiaHost(m.url) || String(m.apiKey || '').trim().startsWith('nvapi-')) && String(m.apiKey || '').trim());
    if (nimVault) return String(nimVault.apiKey).trim();
    if (String(state.settings.proxyApiKey || '').trim().startsWith('nvapi-')) return state.settings.proxyApiKey.trim();
    return '';
  }

  function getActiveModelId() {
    const v = getActiveVaultEntry();
    if (v) return v.modelId;
    if (state.settings.genMode === 'image') {
      if (state.settings.imageEngine === 'pollinations_free') return (state.settings.imageModel || 'flux').trim();
      if (state.settings.imageEngine === 'nvidia_nim_image') return (state.settings.imageModel || 'black-forest-labs/flux-3-image-klein').trim();
      return (state.settings.imageModel || 'gemini-3.1-flash-image').trim();
    }
    if (state.settings.genMode === 'video') return (state.settings.videoModel || 'veo-3.1-generate-preview').trim();
    return state.settings.provider === 'proxy'
      ? (state.settings.proxyModel || '').trim()
      : (state.settings.model || CONFIG.DEFAULT_GEMINI_MODEL).trim();
  }

  function getActiveProviderLabel() {
    const v = getActiveVaultEntry();
    if (v) return v.providerName || guessProviderName(v.url, v.engine);
    if (state.settings.genMode === 'image') {
      if (state.settings.imageEngine === 'pollinations_free') return 'FREE FLUX';
      if (state.settings.imageEngine === 'nvidia_nim_image') return 'NVIDIA NIM';
      if (state.settings.imageEngine.startsWith('gemini')) return 'GOOGLE';
      return guessProviderName(state.settings.imageProxyUrl, 'openai');
    }
    if (state.settings.genMode === 'video') {
      if (state.settings.videoEngine === 'gemini_veo') return 'GOOGLE';
      return guessProviderName(state.settings.videoProxyUrl, 'openai');
    }
    return state.settings.provider === 'proxy'
      ? (state.settings.proxyName || guessProviderName(state.settings.proxyUrl, 'openai'))
      : 'GOOGLE';
  }

  function isActiveProviderReady() {
    const v = getActiveVaultEntry();
    if (v) {
      if (v.engine === 'gemini') return Boolean((v.apiKey || state.apiKey).trim() || (v.url || state.settings.geminiBaseUrl).trim());
      return Boolean(v.url.trim() && v.modelId.trim());
    }
    if (state.settings.genMode === 'image') {
      if (state.settings.imageEngine === 'pollinations_free') return true;
      if (state.settings.imageEngine === 'nvidia_nim_image') return Boolean((state.settings.imageProxyKey || findSavedNvidiaApiKey()).trim());
      if (state.settings.imageEngine.startsWith('gemini')) {
        return Boolean((state.settings.imageProxyKey || state.apiKey).trim() || state.settings.geminiBaseUrl.trim());
      }
      return Boolean((state.settings.imageProxyUrl || state.settings.proxyUrl).trim() && state.settings.imageModel.trim());
    }
    if (state.settings.genMode === 'video') {
      if (state.settings.videoEngine === 'gemini_veo') {
        return Boolean((state.settings.videoProxyKey || state.apiKey).trim() || state.settings.geminiBaseUrl.trim());
      }
      return Boolean((state.settings.videoProxyUrl || state.settings.proxyUrl).trim() && state.settings.videoModel.trim());
    }
    if (state.settings.provider === 'proxy') return Boolean(state.settings.proxyUrl.trim() && state.settings.proxyModel.trim());
    return Boolean(state.apiKey.trim() || state.settings.geminiBaseUrl.trim());
  }

  function activateVaultModel(vaultId, silent = false) {
    const entry = state.vaultModels.find((v) => v.id === vaultId);
    if (!entry) return;

    state.settings.activeVaultId = entry.id;
    state.settings.provider = entry.engine === 'gemini' ? 'gemini' : 'proxy';
    if (entry.engine === 'gemini') {
      state.settings.model = entry.modelId;
    } else {
      state.settings.proxyName = entry.providerName || guessProviderName(entry.url, 'openai');
      state.settings.proxyUrl = entry.url;
      state.settings.proxyApiKey = entry.apiKey;
      state.settings.proxyModel = entry.modelId;
      state.settings.proxyCustomHeaders = entry.headers || '';
      state.settings.proxyUseRelay = Boolean(entry.useRelay || isCorsRestrictedHost(entry.url));
    }

    setGenMode(entry.type || 'chat', true);
    saveSettings();
    renderAllModelUI();
    closeModelDropdown();
    if (window.innerWidth <= 960) closeMobileSidebar();
    if (!silent) showToast(`Switched to ${entry.providerName}: ${entry.modelId}`);
  }

  function selectBuiltInGeminiModel(modelId) {
    const clean = modelId.trim().replace(/^models\//, '');
    if (!clean) return;
    const found = state.geminiModels.find((m) => m.id === clean);
    const type = found?.type || inferModelType(clean);

    state.settings.activeVaultId = null;
    state.settings.provider = 'gemini';

    if (type === 'image') {
      state.settings.imageModel = clean;
      state.settings.imageEngine = clean.startsWith('imagen') ? 'gemini_imagen' : 'gemini_native';
      setGenMode('image', true);
    } else if (type === 'video') {
      state.settings.videoModel = clean;
      state.settings.videoEngine = 'gemini_veo';
      setGenMode('video', true);
    } else {
      state.settings.model = clean;
      if (!found) {
        mergeGeminiModels([{ id: clean, label: clean, tag: clean.startsWith('gemma') ? 'GEMMA' : 'CUSTOM', type: 'chat', desc: 'Custom Google model ID' }]);
      }
      setGenMode('chat', true);
    }

    saveSettings();
    renderAllModelUI();
    showToast(`Active model: ${clean}`);
  }

  function setGenMode(mode, skipSave = false) {
    const valid = ['chat', 'image', 'video'].includes(mode) ? mode : 'chat';
    state.settings.genMode = valid;

    const activeVault = getActiveVaultEntry();
    if (activeVault && (activeVault.type || 'chat') !== valid) {
      const matchingVault = state.vaultModels.find((v) => (v.type || 'chat') === valid);
      if (matchingVault) {
        state.settings.activeVaultId = matchingVault.id;
        state.settings.provider = matchingVault.engine === 'gemini' ? 'gemini' : 'proxy';
      } else {
        state.settings.activeVaultId = null;
      }
    }

    document.querySelectorAll('.studio-mode-btn').forEach((btn) => {
      const isAct = btn.dataset.genMode === valid;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    if (dom.commandChips) dom.commandChips.classList.toggle('hidden', valid !== 'chat');
    dom.imageOptionsBar.classList.toggle('hidden', valid !== 'image');
    dom.videoOptionsBar.classList.toggle('hidden', valid !== 'video');

    if (valid === 'image') {
      if (dom.imageQuickEngineSelect) {
        const eng = state.settings.imageEngine || 'pollinations_free';
        dom.imageQuickEngineSelect.value = Array.from(dom.imageQuickEngineSelect.options).some((o) => o.value === eng)
          ? eng
          : 'pollinations_free';
      }
      dom.promptInput.placeholder = 'Describe the image to create (or attach a photo to edit it)...';
    } else if (valid === 'video') {
      dom.promptInput.placeholder = 'Describe the video scene (or attach a starting frame for Image-to-Video)...';
    } else if (state.settings.devMode) {
      dom.promptInput.placeholder = 'Tell TCX App Builder what to build, edit, or fix in your workspace...';
    } else {
      dom.promptInput.placeholder = 'Ask TCX AI to build an app, run code, or generate images/videos...';
    }

    if (!skipSave) saveSettings();
    renderAllModelUI();
  }

  /* ========================================================================
     UI RENDERING (TOPBAR, SIDEBAR VAULT, DROPDOWN, SETTINGS VAULT)
     ======================================================================== */

  const recentToasts = new Map();
  function showToast(message) {
    const msg = String(message || '').trim();
    if (!msg) return;
    const now = Date.now();
    if (recentToasts.has(msg) && now - recentToasts.get(msg) < 1400) return;
    recentToasts.set(msg, now);
    while (dom.toastContainer.children.length >= 3) {
      dom.toastContainer.firstElementChild.remove();
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 220);
    }, 2600);
  }

  function renderAllModelUI() {
    updateProviderAndStatusUI();
    renderSidebarVault();
    renderModelDropdown();
    renderVaultSettingsList();
  }

  function updateProviderAndStatusUI() {
    const activeModel = getActiveModelId();
    const providerLabel = getActiveProviderLabel();
    const ready = isActiveProviderReady();
    const modeTag = state.settings.genMode === 'image' ? 'IMAGE' : state.settings.genMode === 'video' ? 'VIDEO' : '';

    dom.currentProviderBadge.textContent = modeTag ? `${providerLabel.slice(0, 8)} • ${modeTag}` : providerLabel.slice(0, 12);
    dom.currentModelLabel.textContent = activeModel || 'Select Model...';

    dom.apiKeyStatusPill.classList.toggle('active', ready);
    dom.apiKeyStatusPill.classList.toggle('warning', !ready);
    dom.apiKeyStatusText.textContent = ready ? 'API' : 'Add Key';

    const modeLabel = state.settings.genMode === 'image' ? 'Image Studio' : state.settings.genMode === 'video' ? 'Video Studio' : state.settings.devMode ? 'Dev IDE' : providerLabel;
    dom.activeProviderIndicator.textContent = `${modeLabel}: ${activeModel || 'Not set'}`;
    if (dom.modalActiveSummary) {
      dom.modalActiveSummary.textContent = `Active: [${providerLabel}] ${activeModel || 'None'}`;
    }

    const anyConfigured = Boolean(
      state.apiKey.trim() ||
      state.vaultModels.length > 0 ||
      (state.settings.proxyUrl.trim() && state.settings.proxyModel.trim())
    );
    dom.apiKeyPromptBanner.classList.toggle('hidden', anyConfigured);
    syncActiveModelTokenUI();
  }

  function renderSidebarVault() {
    dom.sidebarVaultList.innerHTML = '';
    if (state.vaultModels.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'vault-empty-mini';
      empty.textContent = '+ Save NVIDIA NIM, Baseten, DeepSeek, OpenAI, or Gemini';
      empty.addEventListener('click', () => openSettingsModal('vault'));
      dom.sidebarVaultList.appendChild(empty);
      return;
    }

    const sortedSidebarVault = [...state.vaultModels].sort((a, b) =>
      compareModelsBestFirst(a.modelId, b.modelId, { url: a.url, type: a.type || 'chat' }, { url: b.url, type: b.type || 'chat' })
    );
    sortedSidebarVault.forEach((entry) => {
      const isActive = state.settings.activeVaultId === entry.id;
      const btn = document.createElement('button');
      btn.className = 'vault-quick-item' + (isActive ? ' active' : '');
      const typeLabel = entry.type === 'image' ? 'IMG' : entry.type === 'video' ? 'VID' : 'CHAT';
      const typeClass = entry.type === 'image' ? 'type-image' : entry.type === 'video' ? 'type-video' : '';
      btn.innerHTML = `
        <div class="vault-quick-info">
          <span class="vault-quick-name">${escapeHtml(entry.modelId)}</span>
          <span class="vault-quick-sub">${escapeHtml(entry.providerName || 'Proxy')}</span>
        </div>
        <span class="vault-type-badge ${typeClass}">${typeLabel}</span>
      `;
      btn.addEventListener('click', () => activateVaultModel(entry.id));
      dom.sidebarVaultList.appendChild(btn);
    });
  }

  function renderModelDropdown() {
    const q = (dom.modelSearchInput?.value || '').trim().toLowerCase();
    const filter = state.dropdownFilter || 'all';
    const activeVaultId = state.settings.activeVaultId;
    const activeModelId = getActiveModelId();

    dom.modelOptionsList.innerHTML = '';
    let renderedAny = false;

    const separateTypes = filter === 'all' || filter === 'saved';
    const matchingVault = state.vaultModels.filter((v) => {
      const t = v.type || 'chat';
      if (filter === 'chat' && t !== 'chat') return false;
      if (filter === 'image' && t !== 'image') return false;
      if (filter === 'video' && t !== 'video') return false;
      if (q) {
        const hay = `${v.modelId} ${v.providerName} ${v.url} ${t}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) =>
      compareModelsBestFirst(
        a.modelId,
        b.modelId,
        { url: a.url, type: a.type || 'chat', separateByType: separateTypes },
        { url: b.url, type: b.type || 'chat', separateByType: separateTypes }
      )
    );

    if (matchingVault.length > 0) {
      const lbl = document.createElement('div');
      lbl.className = 'dropdown-group-label';
      lbl.textContent = `★ Saved Multi-Proxy Vault (${matchingVault.length})`;
      dom.modelOptionsList.appendChild(lbl);

      matchingVault.forEach((v) => {
        renderedAny = true;
        const selected = activeVaultId === v.id;
        const btn = document.createElement('button');
        btn.className = 'model-option' + (selected ? ' selected' : '');
        const tTag = (v.type || 'chat').toUpperCase();
        btn.innerHTML = `
          <div class="model-option-main">
            <span class="model-option-id">${escapeHtml(v.modelId)}</span>
            <span class="model-option-desc">${escapeHtml(v.url || 'Google Gemini Native')}</span>
          </div>
          <div class="model-option-tags">
            <span class="model-option-tag provider-tag">${escapeHtml((v.providerName || 'PROXY').slice(0, 10))}</span>
            <span class="model-option-tag">${tTag}</span>
          </div>
        `;
        btn.addEventListener('click', () => activateVaultModel(v.id));
        dom.modelOptionsList.appendChild(btn);
      });
    }

    if (filter !== 'saved') {
      const matchingGemini = state.geminiModels.filter((m) => {
        const t = m.type || inferModelType(m.id);
        if (filter === 'chat' && t !== 'chat') return false;
        if (filter === 'image' && t !== 'image') return false;
        if (filter === 'video' && t !== 'video') return false;
        if (q) {
          const hay = `${m.id} ${m.label || ''} ${m.desc || ''} google gemini ${t}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }).sort((a, b) =>
        compareModelsBestFirst(
          a.id,
          b.id,
          { type: a.type || inferModelType(a.id), separateByType: separateTypes },
          { type: b.type || inferModelType(b.id), separateByType: separateTypes }
        )
      );

      if (matchingGemini.length > 0) {
        const lbl = document.createElement('div');
        lbl.className = 'dropdown-group-label';
        lbl.textContent = 'Google AI Studio Built-in Models';
        dom.modelOptionsList.appendChild(lbl);

        matchingGemini.forEach((m) => {
          renderedAny = true;
          const selected = !activeVaultId && activeModelId === m.id;
          const btn = document.createElement('button');
          btn.className = 'model-option' + (selected ? ' selected' : '');
          btn.innerHTML = `
            <div class="model-option-main">
              <span class="model-option-id">${escapeHtml(m.id)}</span>
              <span class="model-option-desc">${escapeHtml(m.desc || m.label || 'Google AI model')}</span>
            </div>
            <div class="model-option-tags">
              <span class="model-option-tag">${escapeHtml(m.tag || 'GOOGLE')}</span>
            </div>
          `;
          btn.addEventListener('click', () => {
            selectBuiltInGeminiModel(m.id);
            closeModelDropdown();
          });
          dom.modelOptionsList.appendChild(btn);
        });
      }
    }

    if (!renderedAny) {
      const empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = filter === 'saved'
        ? 'No saved models yet. Click "+ Vault" above to save models from NVIDIA NIM, Baseten, DeepSeek, OpenAI, or Google!'
        : 'No matching models found.';
      dom.modelOptionsList.appendChild(empty);
    }
  }

  function renderVaultSettingsList() {
    dom.savedVaultCount.textContent = String(state.vaultModels.length);
    dom.vaultModelsList.innerHTML = '';

    if (state.vaultModels.length === 0) {
      dom.vaultModelsList.innerHTML = '<div class="proxy-profile-empty">No models saved yet. Pick a preset above (NVIDIA NIM, Baseten, DeepSeek, OpenAI, OpenRouter, Google), enter your API key + one or many Model IDs, and click <strong>★ Save Model(s) to Vault</strong>!</div>';
      return;
    }

    sortVaultModelsBestFirst();
    state.vaultModels.forEach((entry) => {
      const isActive = state.settings.activeVaultId === entry.id;
      const card = document.createElement('div');
      card.className = 'proxy-profile-card' + (isActive ? ' active-vault' : '');
      const hasKey = Boolean((entry.apiKey || '').trim());
      const relayBadge = entry.useRelay || isCorsRestrictedHost(entry.url) ? '<span class="vault-type-badge">RELAY</span>' : '';
      card.innerHTML = `
        <div class="proxy-profile-info">
          <div class="vault-card-meta">
            <span class="model-option-tag provider-tag">${escapeHtml(entry.providerName || 'Proxy')}</span>
            <span class="vault-type-badge">${escapeHtml((entry.type || 'chat').toUpperCase())}</span>
            ${relayBadge}
            <span class="proxy-profile-name">${escapeHtml(entry.modelId)}</span>
          </div>
          <span class="proxy-profile-sub">${escapeHtml(entry.url || 'Google Gemini Native')} &bull; ${hasKey ? 'Key saved' : 'No key'}</span>
        </div>
        <div class="proxy-profile-actions">
          <button type="button" class="mini-btn ${isActive ? 'primary' : ''} use-vault">${isActive ? 'Active' : 'Use'}</button>
          <button type="button" class="mini-btn edit-vault">Edit</button>
          <button type="button" class="mini-btn danger del-vault">Delete</button>
        </div>
      `;

      card.querySelector('.use-vault').addEventListener('click', () => {
        activateVaultModel(entry.id);
        closeSettingsModal();
      });

      card.querySelector('.edit-vault').addEventListener('click', () => {
        dom.vaultProviderNameInput.value = entry.providerName || '';
        dom.vaultEngineSelect.value = entry.engine || 'openai';
        dom.vaultTypeSelect.value = entry.type || 'chat';
        dom.proxyUrlInput.value = entry.url || '';
        dom.proxyApiKeyInput.value = entry.apiKey || '';
        dom.proxyModelInput.value = entry.modelId || '';
        dom.proxyCustomHeadersInput.value = entry.headers || '';
        dom.vaultUseRelayToggle.checked = Boolean(entry.useRelay || isCorsRestrictedHost(entry.url));
        showSettingsFeedback(`Loaded "${entry.modelId}" into editor. Update and click ★ Save Model(s) to Vault.`, false);
      });

      card.querySelector('.del-vault').addEventListener('click', () => {
        if (state.settings.activeVaultId === entry.id) {
          state.settings.activeVaultId = null;
          saveSettings();
        }
        const delIdx = state.vaultModels.findIndex((x) => x.id === entry.id);
        if (delIdx >= 0) state.vaultModels.splice(delIdx, 1);
        saveVaultModels();
        renderAllModelUI();
      });

      dom.vaultModelsList.appendChild(card);
    });
  }

  function getBulkStatusRank(status) {
    if (status === 'working') return 0;
    if (status === 'testing') return 1;
    if (!status) return 2;
    if (status === 'ratelimit') return 3;
    if (status === 'timeout') return 4;
    if (status === 'paid' || status === 'error') return 5;
    return 6; // skipped non-chat at very bottom
  }

  function sortBulkFetchedModelsBestFirst() {
    const rawUrl = (dom.proxyUrlInput?.value || '').trim();
    state.bulkFetchedModels.sort((a, b) => {
      const rA = getBulkStatusRank(a.testStatus);
      const rB = getBulkStatusRank(b.testStatus);
      if (rA !== rB) return rA - rB;
      return compareModelsBestFirst(
        a.id,
        b.id,
        { url: rawUrl, latencyMs: a.latencyMs },
        { url: rawUrl, latencyMs: b.latencyMs }
      );
    });
  }

  function sortWorkingModelsBestFirst() {
    state.workingFetchedModels.sort((a, b) =>
      compareModelsBestFirst(
        a.id,
        b.id,
        { url: a.url, latencyMs: a.latencyMs },
        { url: b.id, latencyMs: b.latencyMs }
      )
    );
  }

  function getFilteredBulkModels() {
    const q = (dom.bulkFetchFilterInput?.value || '').trim().toLowerCase();
    return state.bulkFetchedModels.filter((m) => m.id.toLowerCase().includes(q));
  }

  function updateBulkFetchCountLabel() {
    if (!dom.bulkFetchCount) return;
    const filtered = getFilteredBulkModels();
    const checkedTotal = state.bulkFetchedModels.filter((m) => m.checked).length;
    dom.bulkFetchCount.textContent = `Fetched ${state.bulkFetchedModels.length} (Best → Worst) • ${filtered.length} shown • ${checkedTotal} selected`;
  }

  function renderBulkFetchList() {
    sortBulkFetchedModelsBestFirst();
    const filtered = getFilteredBulkModels();
    updateBulkFetchCountLabel();
    dom.bulkFetchList.innerHTML = '';

    if (filtered.length === 0) {
      dom.bulkFetchList.innerHTML = '<div class="history-empty">No models match your filter.</div>';
      return;
    }

    const renderCap = 500;
    filtered.slice(0, renderCap).forEach((m) => {
      const row = document.createElement('div');
      row.className = 'bulk-model-row' + (m.testStatus ? ` status-${m.testStatus}` : '');
      const checkedAttr = m.checked ? 'checked' : '';
      const guessedType = inferModelType(m.id).toUpperCase();

      let badgeHtml = '';
      if (m.testStatus === 'testing') {
        badgeHtml = `<span class="bulk-status-pill testing">${escapeHtml(m.testLabel || 'Testing...')}</span>`;
      } else if (m.testStatus === 'working') {
        badgeHtml = `<span class="bulk-status-pill working" title="${escapeHtml(m.testDetail || 'Replied cleanly')}">✓ Free (${((m.latencyMs || 0) / 1000).toFixed(1)}s)</span>`;
      } else if (m.testStatus === 'paid') {
        badgeHtml = `<span class="bulk-status-pill paid" title="${escapeHtml(m.testDetail || 'Requires credits or paid plan')}">Paid / Credits</span>`;
      } else if (m.testStatus === 'ratelimit') {
        badgeHtml = `<span class="bulk-status-pill ratelimit" title="${escapeHtml(m.testDetail || 'Rate limited (429)')}">429 Limit</span>`;
      } else if (m.testStatus === 'timeout') {
        badgeHtml = `<span class="bulk-status-pill timeout" title="${escapeHtml(m.testDetail || 'Timed out waiting for reply')}">Timeout</span>`;
      } else if (m.testStatus === 'skipped') {
        badgeHtml = `<span class="bulk-status-pill skipped" title="${escapeHtml(m.testDetail || 'Skipped non-chat model')}">Non-Chat</span>`;
      } else if (m.testStatus === 'error') {
        badgeHtml = `<span class="bulk-status-pill error" title="${escapeHtml(m.testDetail || 'Failed')}">${escapeHtml(m.testLabel || 'Failed')}</span>`;
      } else if (m.pricingHint === 'free') {
        badgeHtml = `<span class="bulk-status-pill hint-free">FREE</span>`;
      } else if (m.pricingHint === 'paid') {
        badgeHtml = `<span class="bulk-status-pill hint-paid">PAID?</span>`;
      }

      row.innerHTML = `
        <label>
          <input type="checkbox" data-model-id="${escapeHtml(m.id)}" ${checkedAttr} />
          <span title="${escapeHtml(m.id)}">${escapeHtml(m.id)}</span>
        </label>
        <div class="bulk-row-badges">
          ${badgeHtml}
          <span class="vault-type-badge">${guessedType}</span>
        </div>
      `;
      row.querySelector('input').addEventListener('change', (e) => {
        m.checked = e.target.checked;
        updateBulkFetchCountLabel();
      });
      dom.bulkFetchList.appendChild(row);
    });

    if (filtered.length > renderCap) {
      const more = document.createElement('div');
      more.className = 'history-empty';
      more.textContent = `Showing first ${renderCap} of ${filtered.length} models — use the Filter box to narrow down (Select All selects all ${filtered.length}).`;
      dom.bulkFetchList.appendChild(more);
    }
  }

  function renderWorkingModelsList() {
    if (!dom.workingModelsPanel || !dom.workingModelsList) return;
    sortWorkingModelsBestFirst();
    const list = state.workingFetchedModels || [];
    if (list.length === 0) {
      dom.workingModelsPanel.classList.add('hidden');
      dom.workingModelsList.innerHTML = '';
      return;
    }

    dom.workingModelsPanel.classList.remove('hidden');
    const checkedCnt = list.filter((w) => w.checked).length;
    if (dom.workingModelsCount) {
      dom.workingModelsCount.textContent = `Working Free Models (${list.length} • Best → Worst • ${checkedCnt} selected)`;
    }
    dom.workingModelsList.innerHTML = '';

    list.forEach((w) => {
      const row = document.createElement('div');
      row.className = 'bulk-model-row working-model-row';
      const checkedAttr = w.checked ? 'checked' : '';
      const secStr = ((w.latencyMs || 0) / 1000).toFixed(1) + 's';
      const preview = String(w.replyPreview || 'OK').replace(/\s+/g, ' ').trim().slice(0, 32);

      row.innerHTML = `
        <label>
          <input type="checkbox" ${checkedAttr} />
          <div class="working-model-main">
            <span class="working-model-id" title="${escapeHtml(w.id)}">${escapeHtml(w.id)}</span>
            <span class="working-model-meta">${escapeHtml(w.providerName || 'Provider')} &bull; ${escapeHtml(secStr)} &bull; "${escapeHtml(preview)}"</span>
          </div>
        </label>
        <div class="bulk-row-badges">
          <span class="bulk-status-pill working">${escapeHtml(secStr)}</span>
          <button type="button" class="mini-btn primary use-working-now-btn" title="Save &amp; switch to this working model immediately">Use</button>
        </div>
      `;

      row.querySelector('input').addEventListener('change', (e) => {
        w.checked = e.target.checked;
        if (dom.workingModelsCount) {
          const cnt = state.workingFetchedModels.filter((x) => x.checked).length;
          dom.workingModelsCount.textContent = `Working Free Models (${state.workingFetchedModels.length} found • ${cnt} selected)`;
        }
      });

      row.querySelector('.use-working-now-btn').addEventListener('click', () => {
        saveModelsToVaultFromForm([w.id], {
          engine: w.engine,
          url: w.url,
          apiKey: w.apiKey,
          headers: w.headers,
          useRelay: w.useRelay,
          providerName: w.providerName
        });
        closeSettingsModal();
      });

      dom.workingModelsList.appendChild(row);
    });
  }

  function saveModelsToVaultFromForm(explicitModelIds = null, overrideConfig = null) {
    const engine = overrideConfig?.engine || dom.vaultEngineSelect.value || 'openai';
    const selectedType = overrideConfig?.type || dom.vaultTypeSelect.value || 'chat';
    let url = (overrideConfig ? overrideConfig.url : dom.proxyUrlInput.value).trim();
    const apiKey = (overrideConfig ? overrideConfig.apiKey : dom.proxyApiKeyInput.value).trim();
    const headers = (overrideConfig ? overrideConfig.headers : dom.proxyCustomHeadersInput.value).trim();
    const useRelay = overrideConfig ? Boolean(overrideConfig.useRelay || isCorsRestrictedHost(url)) : (dom.vaultUseRelayToggle.checked || isCorsRestrictedHost(url));
    const providerName = (overrideConfig ? overrideConfig.providerName : dom.vaultProviderNameInput.value).trim() || guessProviderName(url, engine);

    if (headers) {
      try {
        const parsed = JSON.parse(headers);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error();
      } catch (_) {
        showSettingsFeedback('Extra Headers must be valid JSON object or blank.', true);
        return;
      }
    }

    if (engine === 'openai' && !url) {
      showSettingsFeedback('Enter the Proxy / Endpoint URL first (or pick NVIDIA NIM, Baseten, DeepSeek, OpenAI, OpenRouter).', true);
      return;
    }
    if (engine === 'gemini' && !url) url = CONFIG.DEFAULT_GEMINI_ENDPOINT;

    const modelIds = explicitModelIds
      ? explicitModelIds
      : dom.proxyModelInput.value.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);

    if (modelIds.length === 0) {
      showSettingsFeedback('Enter at least one Model ID (or paste multiple separated by commas/newlines).', true);
      return;
    }

    let added = 0;
    let updated = 0;
    let lastSavedId = null;

    modelIds.forEach((rawId) => {
      const modelId = engine === 'gemini' ? rawId.replace(/^models\//, '') : rawId;
      const inferred = inferModelType(modelId);
      const finalType = explicitModelIds ? inferred : (selectedType === 'chat' && inferred !== 'chat' ? inferred : selectedType);

      const existing = state.vaultModels.find((v) => v.modelId === modelId && v.url === url && v.engine === engine);
      if (existing) {
        existing.providerName = providerName;
        existing.apiKey = apiKey || existing.apiKey;
        existing.headers = headers;
        existing.type = finalType;
        existing.useRelay = useRelay;
        lastSavedId = existing.id;
        updated++;
      } else {
        const newEntry = {
          id: 'vault_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
          providerName,
          engine,
          type: finalType,
          useRelay,
          modelId,
          url,
          apiKey,
          headers
        };
        state.vaultModels.unshift(newEntry);
        lastSavedId = newEntry.id;
        added++;
      }
    });

    if (engine === 'gemini' && apiKey && !state.apiKey) {
      state.apiKey = apiKey;
      saveSettings();
    }

    saveVaultModels();
    if (lastSavedId) activateVaultModel(lastSavedId, true);
    else renderAllModelUI();

    const summary = added > 0
      ? `Saved ${added} model(s) from ${providerName} into your 1-click Vault!`
      : `Updated ${updated} model(s) in your Vault!`;
    showSettingsFeedback(summary, false);
    showToast(summary);
  }

  function closeModelDropdown() {
    dom.modelDropdown.classList.remove('open');
    dom.modelPickerBtn.setAttribute('aria-expanded', 'false');
  }

  function renderPersonas() {
    dom.personaList.innerHTML = '';
    PERSONAS.forEach((persona) => {
      const btn = document.createElement('button');
      btn.className = 'persona-btn' + (state.settings.persona === persona.id ? ' active' : '');
      btn.textContent = persona.name;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(state.settings.persona === persona.id));
      btn.addEventListener('click', () => {
        state.settings.persona = persona.id;
        saveSettings();
        renderPersonas();
        updatePersonaIndicator();
        showToast(`Switched mode to ${persona.name}`);
      });
      dom.personaList.appendChild(btn);
    });
    updatePersonaIndicator();
  }

  function updatePersonaIndicator() {
    if (state.settings.devMode) {
      dom.activePersonaIndicator.textContent = 'Mode: ⚡ Antigravity Dev IDE';
      return;
    }
    if (state.settings.customSystemPrompt && state.settings.customSystemPrompt.trim()) {
      dom.activePersonaIndicator.textContent = 'Mode: Custom Prompt';
      return;
    }
    const p = PERSONAS.find((item) => item.id === state.settings.persona) || PERSONAS[0];
    dom.activePersonaIndicator.textContent = `Mode: ${p.name}`;
  }

  function renderChatHistory() {
    const filter = dom.chatSearchInput.value.trim().toLowerCase();
    const list = state.chats.filter((c) => c.title.toLowerCase().includes(filter));

    dom.chatHistoryList.innerHTML = '';
    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = filter ? 'No matching chats.' : 'No saved chats yet.';
      dom.chatHistoryList.appendChild(empty);
      return;
    }

    list.forEach((chat) => {
      const item = document.createElement('div');
      item.className = 'chat-item' + (chat.id === state.activeChatId ? ' active' : '');
      item.innerHTML = `
        <span class="chat-item-title">${escapeHtml(chat.title)}</span>
        <div class="chat-item-actions">
          <button class="rename-btn" title="Rename">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          </button>
          <button class="delete-btn" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
          </button>
        </div>
      `;

      item.addEventListener('click', (e) => {
        if (e.target.closest('.chat-item-actions')) return;
        state.activeChatId = chat.id;
        saveChats();
        renderChatHistory();
        renderMessages();
        closeMobileSidebar();
      });

      item.querySelector('.rename-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        const nextTitle = prompt('Rename chat:', chat.title);
        if (nextTitle && nextTitle.trim()) {
          chat.title = nextTitle.trim();
          saveChats();
          renderChatHistory();
        }
      });

      item.querySelector('.delete-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        state.chats = state.chats.filter((c) => c.id !== chat.id);
        if (state.activeChatId === chat.id) state.activeChatId = state.chats[0]?.id || null;
        saveChats();
        renderChatHistory();
        renderMessages();
      });

      dom.chatHistoryList.appendChild(item);
    });
  }

  function getActiveChat() {
    return state.chats.find((c) => c.id === state.activeChatId) || null;
  }

  function createNewChat(initialTitle = 'New Chat') {
    const chat = {
      id: 'chat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      title: initialTitle,
      createdAt: Date.now(),
      messages: [],
      projectFiles: {},
      requirements: []
    };
    state.chats.unshift(chat);
    state.activeChatId = chat.id;
    saveChats();
    renderChatHistory();
    renderMessages();
    renderChatProjectContextBar();
    return chat;
  }

  /* ========================================================================
     ANTIGRAVITY PERSISTENT PROJECT BRAIN & STATIC CODE AUDITOR (V28)
     - Keeps ALL project files remembered across EVERY turn (Chat AND Dev Mode!)
     - Never loses untouched files (index.html / style.css / game.js) during partial edits
     - Prevents single-file collapse & catches JS syntax / missing links / missing DOM IDs
     ======================================================================== */

  function isDefaultStarterTemplate(filesMap) {
    if (!filesMap || typeof filesMap !== 'object') return false;
    const keys = Object.keys(filesMap).sort();
    const tplKeys = Object.keys(PROJECT_TEMPLATES.webapp).sort();
    if (keys.length !== tplKeys.length) return false;
    for (let i = 0; i < keys.length; i++) {
      if (keys[i] !== tplKeys[i]) return false;
      if (String(filesMap[keys[i]] || '').trim() !== String(PROJECT_TEMPLATES.webapp[tplKeys[i]] || '').trim()) {
        return false;
      }
    }
    return true;
  }

  function hydrateChatProjectMemory(chat) {
    if (!chat) return {};
    if (chat.projectFiles && typeof chat.projectFiles === 'object' && Object.keys(chat.projectFiles).length > 0) {
      return chat.projectFiles;
    }
    const recovered = {};
    for (const m of (chat.messages || [])) {
      if (m.role !== 'assistant' || m.error || !m.content) continue;
      const ext = extractProjectUpdatesFromMarkdown(m.content, Object.keys(recovered).length ? recovered : null);
      for (const [fn, code] of Object.entries(ext.files)) {
        recovered[fn] = code;
      }
    }
    if (Object.keys(recovered).length > 0) {
      chat.projectFiles = recovered;
    }
    return chat.projectFiles || {};
  }

  function isPureDebugOrControlPrompt(text) {
    const clean = String(text || '').trim();
    if (!clean || clean.length < 4) return true;
    if (/^\[TCX\s|^\/compact\b|^approved!\s*now execute/i.test(clean)) return true;
    if (/^(?:continue|retry|try again|go on|proceed|ok|okay|yes|no|thanks?|thank you|fix|fix it|fix everything|fix all|fix error|fix errors|fix bugs?|still broken|not working|doesn'?t work|black screen|white screen|blank screen|same error|syntax error|it broke|broken|why\??)[\s!?.~]*$/i.test(clean)) {
      return true;
    }
    // Skip raw pasted stack traces / error logs
    if (/^(?:uncaught\s+)?(?:syntaxerror|typeerror|referenceerror|rangeerror|error:|traceback|patch failed)/i.test(clean)) {
      return true;
    }
    // Skip meta-format instructions ("without patch", "give full file only") that are not app features
    if (/\b(?:without|no|don'?t\s+use)\s+(?:any\s+)?(?:patch|replace|edit\s+block|diff)/i.test(clean) && !/\b(add|feature|theme|color|mode|button|animation|sound|history|sky|car|road|texture|layout|responsive)\b/i.test(clean)) {
      return true;
    }
    return false;
  }

  function recordChatRequirement(chat, rawText) {
    if (!chat) return;
    const clean = String(rawText || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (isPureDebugOrControlPrompt(clean)) return;
    // Ignore pure questions that do not ask for a visual/feature change
    const hasSpecSignal = /\b(add|make|change|update|upgrade|improve|create|build|use|keep|preserve|set|turn|recolor|sky|blue|daytime|night|sunset|texture|grass|road|asphalt|building|house|tree|car|wheel|tire|speed|drift|nitro|camera|hud|minimap|sound|audio|music|animation|graphics|lighting|shadow|fog|controls|touch|mobile|menu|start screen|score|traffic|physics|theme|dark|light|color|style|layout|font|button|panel|feature|mode|level|map|city)\b/i.test(clean);
    if (!hasSpecSignal) return;

    if (!Array.isArray(chat.requirements)) chat.requirements = [];
    const snippet = clean.slice(0, 155);
    const normKey = snippet.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!normKey || normKey.length < 6) return;
    // Deduplicate identical/near-identical entries (move latest wording to end)
    chat.requirements = chat.requirements.filter((r) => {
      const rk = String(r || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      return rk !== normKey && !rk.includes(normKey) && !normKey.includes(rk);
    });
    chat.requirements.push(snippet);
    if (chat.requirements.length > 12) chat.requirements = chat.requirements.slice(-12);
  }

  function getActiveWorkspaceFiles(chat = null) {
    const activeChat = chat || getActiveChat();
    const chatMap = activeChat ? hydrateChatProjectMemory(activeChat) : {};
    const hasChatMap = Object.keys(chatMap).length > 0;
    const hasDevMap = Boolean(state.projectFiles && Object.keys(state.projectFiles).length > 0);
    const hasRealDevMap = hasDevMap && !isDefaultStarterTemplate(state.projectFiles);
    const pendingMap = (state.pendingWorkspaceFiles && Object.keys(state.pendingWorkspaceFiles).length > 0)
      ? state.pendingWorkspaceFiles
      : null;

    if (state.settings.devMode) {
      // Merge Chat + Dev workspace cleanly so files uploaded in either pane are ALWAYS accessible, with newer side winning!
      const activeProj = state.projects.find((p) => p.id === state.activeProjectId);
      const devTs = Number(activeProj?.updatedAt || 0);
      const chatTs = Number(activeChat?.projectUpdatedAt || 0);
      if (hasChatMap && hasRealDevMap) {
        return chatTs >= devTs
          ? { ...state.projectFiles, ...chatMap }
          : { ...chatMap, ...state.projectFiles };
      }
      if (hasChatMap && !isDefaultStarterTemplate(chatMap)) return chatMap;
      if (hasDevMap) return state.projectFiles;
      if (pendingMap) return { ...pendingMap };
      return chatMap;
    }
    // CRITICAL ANTI-OLD-ZIP RULE: Once a chat already has live projectFiles, NEVER let an older lastUploadedZip resurrect stale files!
    if (hasChatMap) {
      return pendingMap ? { ...chatMap, ...pendingMap } : chatMap;
    }
    if (pendingMap) return { ...pendingMap };
    if (state.lastUploadedZip && (!state.lastUploadedZip.chatId || state.lastUploadedZip.chatId === activeChat?.id)) {
      return { ...state.lastUploadedZip.files };
    }
    // If user uploaded/built a real project in Dev Explorer and switched to Chat, keep it accessible!
    if (hasRealDevMap && activeChat && !activeChat._workspaceCleared) {
      return { ...state.projectFiles };
    }
    return {};
  }

  function shouldReplaceStarterProject(existingMap, incomingMap) {
    if (!existingMap || !incomingMap) return false;
    const inNames = Object.keys(incomingMap);
    if (inNames.length === 0) return false;
    if (!isDefaultStarterTemplate(existingMap)) return false;
    return inNames.some((n) => /^(?:index\.html?|main\.py|app\.jsx|app\.tsx)$/i.test(n));
  }

  function updateChatProjectMemory(chat, filesMap, replaceAll = false) {
    if (!chat || !filesMap || Object.keys(filesMap).length === 0) return;
    if (replaceAll || !chat.projectFiles || shouldReplaceStarterProject(chat.projectFiles, filesMap)) {
      chat.projectFiles = { ...filesMap };
    } else {
      chat.projectFiles = { ...chat.projectFiles, ...filesMap };
    }
    const syncNow = Date.now();
    chat._workspaceCleared = false;
    chat.projectRev = (Number(chat.projectRev) || 0) + 1;
    chat.projectUpdatedAt = syncNow;

    // CRITICAL: Keep state.lastUploadedZip.files synced with the latest edits so NO ZIP button ever reverts to the old pre-change ZIP!
    if (state.lastUploadedZip && (!state.lastUploadedZip.chatId || state.lastUploadedZip.chatId === chat.id)) {
      state.lastUploadedZip.chatId = chat.id;
      if (replaceAll) {
        state.lastUploadedZip.files = { ...chat.projectFiles };
      } else {
        state.lastUploadedZip.files = { ...state.lastUploadedZip.files, ...filesMap };
      }
    }
    // Keep Dev Explorer's active projectFiles synced too with matching timestamp so Chat <-> Dev NEVER reverts!
    if (!state.settings.devMode || state.settings.devAutoApply) {
      if (replaceAll || shouldReplaceStarterProject(state.projectFiles, chat.projectFiles)) {
        state.projectFiles = { ...chat.projectFiles };
      } else {
        state.projectFiles = { ...state.projectFiles, ...filesMap };
      }
      const keys = Object.keys(state.projectFiles);
      if (!state.activeFile || state.projectFiles[state.activeFile] === undefined) {
        state.activeFile = keys.includes('index.html') ? 'index.html' : (keys[0] || '');
      }
      saveProjectLocal();
      const syncedProj = state.projects.find((p) => p.id === state.activeProjectId);
      if (syncedProj) syncedProj.updatedAt = syncNow;
    }
    renderChatProjectContextBar();
  }

  function renderChatProjectContextBar() {
    if (!dom.chatProjectContextBar) return;
    const chat = getActiveChat();
    if (state.settings.devMode || !chat) {
      dom.chatProjectContextBar.classList.add('hidden');
      updateLiveTokenMeter();
      return;
    }
    const mem = getActiveWorkspaceFiles(chat);
    const names = Object.keys(mem).sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));
    if (names.length === 0) {
      dom.chatProjectContextBar.classList.add('hidden');
      updateLiveTokenMeter();
      return;
    }
    const pinnedCount = names.filter((n) => state.pinnedContextFiles.has(n)).length;
    dom.chatProjectBarTitle.textContent = pinnedCount > 0
      ? `Project (${names.length} • ${pinnedCount} pinned)`
      : `Project (${names.length} file${names.length > 1 ? 's' : ''})`;
    dom.chatProjectBarFiles.innerHTML = '';
    names.forEach((fn) => {
      const isPinned = state.pinnedContextFiles.has(fn);
      const tokEst = Math.max(1, Math.ceil((String(mem[fn] || '').length) / 3.8));
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'ctx-file-pill' + (isPinned ? ' pinned' : '');
      pill.title = isPinned
        ? `${fn} (~${formatTokCompact(tokEst)} tok) is PINNED into next message context — click to unpin`
        : `${fn} (~${formatTokCompact(tokEst)} tok) — click to pin into next message context`;
      pill.textContent = `${isPinned ? '📌 ' : ''}${fn}`;
      pill.addEventListener('click', () => {
        if (state.pinnedContextFiles.has(fn)) state.pinnedContextFiles.delete(fn);
        else state.pinnedContextFiles.add(fn);
        renderChatProjectContextBar();
        renderFileExplorer();
        updateLiveTokenMeter();
      });
      dom.chatProjectBarFiles.appendChild(pill);
    });
    dom.chatProjectContextBar.classList.remove('hidden');
    updateLiveTokenMeter();
  }

  /* ========================================================================
     V30 CURSOR / ANTIGRAVITY / CLAUDE CODE TOKEN ENGINE:
     1. Selective On-Demand Context Builder (Repo Map + Relevant/Pinned Files)
     2. Static System Prompt (Preserves Server-Side Prompt Caching!)
     3. TCX.md Project Rules Loader & Editor
     4. One-Click /compact History Compactor
     5. Live Pre-Send Token Meter + Real API Usage Tracking
     ======================================================================== */


  /* ========================================================================
     V35 ANTIGRAVITY CODEBASE INTELLIGENCE ENGINE:
     1. Line-Indexed Symbol & Section Scanner (reads 100% of every file locally)
     2. Smart Relevant Window Extractor (extracts intact functions/sections for
        huge files > 420 lines in Smart/Eco/413 modes — ZERO blind mid-slicing!)
     3. Autonomous <<< READ filename start..end >>> / <<< GREP query >>> /
        <<< READ_FILE filename >>> Agentic Read-Before-Edit Loop
     4. Anti-Regression Guard (prevents destructive shrinking/old-build reverts)
     ======================================================================== */

  const DOMAIN_SYNONYM_GROUPS = [
    ['sky', 'skydome', 'skybox', 'dome', 'horizon', 'sunset', 'sunrise', 'sun', 'atmosphere', 'fog', 'fogexp2', 'background', 'clearcolor', 'hemisphere', 'hemispherelight', 'directionallight', 'ambientlight', 'light', 'lighting', 'shader', 'uniforms', 'gradient', 'cloud', 'clouds', 'star', 'stars', 'red', 'color'],
    ['drive', 'driving', 'car', 'vehicle', 'player', 'speed', 'velocity', 'accel', 'accelerate', 'acceleration', 'brake', 'braking', 'steer', 'steering', 'drift', 'nitro', 'boost', 'turbo', 'throttle', 'gear', 'rpm', 'wheel', 'wheels', 'physics', 'turn'],
    ['collision', 'collide', 'crash', 'hit', 'hitbox', 'bounding', 'box3', 'intersect', 'traffic', 'enemy', 'enemies', 'npc', 'obstacle', 'building', 'buildings', 'road', 'lane', 'city'],
    ['camera', 'cam', 'chase', 'follow', 'lookat', 'fov', 'perspectivecamera', 'orbit', 'shake', 'view', 'viewport', 'resize'],
    ['touch', 'mobile', 'android', 'joystick', 'pointer', 'button', 'btn', 'keydown', 'keyup', 'control', 'controls', 'input', 'wasd', 'arrow', 'hud', 'ui', 'menu', 'overlay', 'score', 'minimap'],
    ['style', 'styles', 'css', 'theme', 'color', 'colors', 'gradient', 'glass', 'backdrop', 'shadow', 'border', 'radius', 'font', 'typography', 'layout', 'grid', 'flex', 'hover', 'active', 'transition', 'animation', 'keyframes', 'responsive', 'dark', 'light', 'polish', 'modern', 'redesign'],
    ['audio', 'sound', 'sfx', 'music', 'engine', 'oscillator', 'audiocontext', 'gain', 'volume'],
    ['performance', 'optimize', 'optimise', 'fps', 'lag', 'frame', 'animate', 'loop', 'requestanimationframe', 'delta', 'dt', 'shadow', 'pixelratio', 'dispose', 'instanced', 'pool'],
    ['debug', 'bug', 'error', 'fix', 'crash', 'init', 'initialize', 'setup', 'reset', 'restart', 'start', 'undefined', 'null', 'nan', 'listener', 'event']
  ];

  function expandPromptSearchKeywords(userPromptText) {
    const raw = String(userPromptText || '').toLowerCase();
    const stop = new Set([
      'the', 'and', 'for', 'with', 'that', 'this', 'these', 'those', 'from', 'into', 'onto', 'your', 'yours', 'mine', 'ours',
      'make', 'made', 'making', 'code', 'file', 'files', 'please', 'pls', 'plz', 'want', 'need', 'needed', 'just', 'only',
      'also', 'even', 'ever', 'still', 'again', 'when', 'what', 'where', 'which', 'while', 'then', 'than', 'have', 'has',
      'had', 'been', 'being', 'will', 'would', 'could', 'should', 'must', 'might', 'may', 'shall', 'all', 'any', 'not',
      'but', 'are', 'was', 'were', 'you', 'can', 'cant', 'dont', 'wont', 'didnt', 'doesnt', 'isnt', 'arent', 'how', 'why',
      'who', 'its', 'like', 'more', 'most', 'less', 'much', 'many', 'some', 'such', 'very', 'really', 'quite', 'pretty',
      'super', 'ultra', 'extra', 'good', 'better', 'best', 'great', 'nice', 'cool', 'awesome', 'clean', 'fresh', 'work',
      'working', 'works', 'worked', 'let', 'lets', 'give', 'given', 'get', 'got', 'getting', 'put', 'set', 'use', 'used',
      'using', 'full', 'complete', 'entire', 'whole', 'updated', 'update', 'without', 'instead', 'about', 'around', 'here',
      'there', 'now', 'right', 'well', 'done', 'next', 'first', 'last', 'same', 'other', 'another', 'thing', 'things',
      'stuff', 'part', 'parts', 'way', 'bit', 'little', 'lot', 'lots', 'try', 'keep', 'tell', 'know', 'think', 'help',
      'look', 'looks', 'feel', 'feels', 'something', 'anything', 'everything', 'nothing', 'someone', 'everyone', 'actually',
      'basically', 'simply', 'maybe', 'kind', 'sort', 'sure', 'fine', 'okay', 'yeah', 'yep', 'nope', 'yes', 'new', 'old',
      'big', 'small', 'real', 'true', 'false', 'patch', 'replace', 'blocks', 'block', 'line', 'lines', 'reply', 'chat',
      'karo', 'kar', 'kardo', 'krdo', 'hai', 'hain', 'aur', 'bhi', 'bhai', 'yaar', 'abhi', 'sab', 'kuch', 'bas', 'thik',
      'theek', 'sahi', 'acha', 'accha', 'bahut', 'bohot', 'zyada', 'thoda', 'mein', 'nahi', 'nhi', 'mat', 'mera', 'meri',
      'mere', 'apna', 'wala', 'wali', 'wale', 'isko', 'usko', 'yeh', 'woh', 'kya', 'kaise', 'kyu', 'kyun', 'kab', 'kahan',
      'banao', 'bana', 'banado', 'dena', 'dedo', 'chahiye', 'pura', 'poora'
    ]);
    const tokens = Array.from(new Set((raw.match(/[a-z0-9_]{3,}/g) || []).filter((t) => !stop.has(t) && !/^\d+$/.test(t))));
    const expanded = new Set(tokens);
    for (const grp of DOMAIN_SYNONYM_GROUPS) {
      if (tokens.some((t) => grp.includes(t) || grp.some((g) => g.length >= 4 && (t.includes(g) || g.includes(t))))) {
        grp.forEach((g) => expanded.add(g));
      }
    }
    return Array.from(expanded).slice(0, 48);
  }

  function scanFileSymbolsWithLines(filename, code) {
    const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
    const symbols = [];
    const ext = String(filename || '').split('.').pop().toLowerCase();

    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const lineNo = i + 1;

      if (['js', 'mjs', 'cjs', 'ts', 'jsx', 'tsx'].includes(ext)) {
        let m = ln.match(/^\s*(?:export\s+)?(?:default\s+)?class\s+([A-Za-z_$][\w$]*)/);
        if (m) { symbols.push({ name: `class ${m[1]}`, line: lineNo }); continue; }
        m = ln.match(/^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/);
        if (m) { symbols.push({ name: `${m[1]}()`, line: lineNo }); continue; }
        m = ln.match(/^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/);
        if (m) { symbols.push({ name: `${m[1]}()`, line: lineNo }); continue; }
        m = ln.match(/^\s*(?:\/\/|\/\*)\s*[=\-*#]{2,}\s*([A-Za-z0-9 &/()_+-]{3,42}?)\s*[=\-*#]*\s*(?:\*\/)?$/);
        if (m) { symbols.push({ name: `[${m[1].trim()}]`, line: lineNo }); continue; }
      } else if (ext === 'py' || ext === 'pyw') {
        const m = ln.match(/^\s*(?:async\s+def|def|class)\s+([A-Za-z_]\w*)/);
        if (m) symbols.push({ name: m[1], line: lineNo });
      } else if (ext === 'css' || ext === 'scss') {
        const m = ln.match(/^\s*(?:\/\*+\s*([A-Za-z0-9 &/_+-]{3,36})\s*\*\/|([#.][A-Za-z_][\w-]*)\s*\{)/);
        if (m) symbols.push({ name: (m[1] || m[2]).trim(), line: lineNo });
      }
    }
    return symbols;
  }

  function extractRelevantCodeWindows(filename, code, userPromptText, opts = {}) {
    const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
    const totalLines = lines.length;
    const maxBudgetChars = Math.max(3000, Number(opts.maxBudgetChars) || 26000);
    const useHashlines = opts.useHashlines !== false;

    const formatSlice = (startIdx, endIdx) => {
      const chunk = [];
      for (let i = startIdx; i <= endIdx; i++) {
        chunk.push(useHashlines ? `${i + 1}:${hashLine2(lines[i])}|${lines[i]}` : `${i + 1}|${lines[i]}`);
      }
      return chunk.join('\n');
    };

    const rawEst = code.length + (useHashlines ? totalLines * 7 : 0);
    if (rawEst <= maxBudgetChars) {
      return {
        text: useHashlines ? annotateFileWithHashlines(code) : code,
        isWindowed: false,
        shownLines: totalLines,
        totalLines
      };
    }

    const getRecentUserFallbackText = () => {
      if (opts.fallbackSearchText) return String(opts.fallbackSearchText);
      const msgs = getActiveChat()?.messages || [];
      return msgs
        .filter((m) => m && m.role === 'user' && m.content && !m._isInternalHeal)
        .slice(-4, -1)
        .slice(-3)
        .map((m) => String(m.content || '').replace(/```[\s\S]*?```/g, ' ').slice(0, 500))
        .join(' ');
    };
    let keywords = expandPromptSearchKeywords(userPromptText);
    const fallbackPromptText = getRecentUserFallbackText();
    if (keywords.length < 2 && fallbackPromptText) {
      keywords = Array.from(new Set([...keywords, ...expandPromptSearchKeywords(fallbackPromptText)])).slice(0, 48);
    }
    const symbols = scanFileSymbolsWithLines(filename, code);
    const hitLines = new Set();

    const headCount = Math.min(totalLines, 55);
    const tailCount = Math.min(totalLines, 45);
    const rawRanges = [
      { start: 0, end: headCount - 1, priority: 10 },
      { start: Math.max(0, totalLines - tailCount), end: totalLines - 1, priority: 9 }
    ];

    // CRITICAL: Pin the exact ROOT structural SyntaxError line (e.g. unclosed '{' at line 867)
    // and any conflict-marker lines at highest priority so the AI NEVER misses the root cause!
    if (/\.(?:js|mjs|cjs)$/i.test(filename)) {
      const rootStructErr = findJsStructuralError(code, filename);
      if (rootStructErr && rootStructErr.line >= 1) {
        const errIdx = Math.min(totalLines - 1, rootStructErr.line - 1);
        rawRanges.push({
          start: Math.max(0, errIdx - 28),
          end: Math.min(totalLines - 1, errIdx + 32),
          priority: 100
        });
      }
    }
    const markerRe = /^[ \t]*(?:<{6,9}[ \t]*(?:SEARCH|ORIGINAL|HEAD)?|={5,12}|>{6,9}[ \t]*(?:REPLACE|UPDATED|NEW)?)[ \t]*$/i;
    for (let i = 0; i < totalLines; i++) {
      if (markerRe.test(lines[i])) {
        rawRanges.push({
          start: Math.max(0, i - 14),
          end: Math.min(totalLines - 1, i + 20),
          priority: 95
        });
        i += 20;
      }
    }

    const scoreLinesWithKeywords = (kwList) => {
      const out = [];
      for (let i = 0; i < totalLines; i++) {
        const low = lines[i].toLowerCase();
        let score = 0;
        for (const kw of kwList) {
          if (low.includes(kw)) {
            score += kw.length >= 6 ? 3 : 2;
          }
        }
        if (score > 0) out.push({ idx: i, score });
      }
      return out;
    };

    if (keywords.length > 0) {
      let scored = scoreLinesWithKeywords(keywords);
      // If latest message's keywords matched 0 lines in this file (e.g. "i pinned it in panel"),
      // automatically retry with keywords from the last 3 user messages!
      if (scored.length === 0 && fallbackPromptText) {
        const extraKws = expandPromptSearchKeywords(fallbackPromptText);
        if (extraKws.length > 0) {
          keywords = Array.from(new Set([...keywords, ...extraKws])).slice(0, 48);
          scored = scoreLinesWithKeywords(keywords);
        }
      }
      scored.sort((a, b) => b.score - a.score || a.idx - b.idx);

      const radius = maxBudgetChars >= 16000 ? 26 : 16;
      for (const hit of scored) {
        if (hitLines.has(hit.idx)) continue;
        const s = Math.max(0, hit.idx - radius);
        const e = Math.min(totalLines - 1, hit.idx + radius);
        rawRanges.push({ start: s, end: e, priority: hit.score });
        for (let k = s; k <= e; k++) hitLines.add(k);
        if (rawRanges.length >= 32) break;
      }
    }

    // If short follow-up ("ok", "do it", "fix it") produced 0 keyword hits, spread symbol-anchored windows
    // across the middle of the file instead of blanking out lines 56..EOF!
    if (rawRanges.length <= 2 && totalLines > headCount + tailCount + 20) {
      const midSymbols = symbols.filter((sym) => sym.line > headCount && sym.line < totalLines - tailCount);
      if (midSymbols.length > 0) {
        const stride = Math.max(1, Math.floor(midSymbols.length / 10));
        for (let idx = 0; idx < midSymbols.length && rawRanges.length < 14; idx += stride) {
          const lineIdx = midSymbols[idx].line - 1;
          rawRanges.push({
            start: Math.max(headCount, lineIdx - 4),
            end: Math.min(totalLines - tailCount - 1, lineIdx + 32),
            priority: 6
          });
        }
      } else {
        const midSpan = totalLines - headCount - tailCount;
        const slices = 5;
        const step = Math.max(30, Math.floor(midSpan / slices));
        for (let k = 0; k < slices; k++) {
          const s = headCount + k * step;
          rawRanges.push({ start: s, end: Math.min(totalLines - tailCount - 1, s + 34), priority: 5 });
        }
      }
    }

    const prioritized = [...rawRanges].sort((a, b) => b.priority - a.priority || a.start - b.start);
    const chosen = [];
    let usedChars = 0;
    for (const r of prioritized) {
      let rChars = 0;
      for (let i = r.start; i <= r.end; i++) rChars += lines[i].length + 9;
      if (chosen.length >= 2 && usedChars + rChars > maxBudgetChars) continue;
      chosen.push({ start: r.start, end: r.end });
      usedChars += rChars;
    }

    chosen.sort((a, b) => a.start - b.start);
    const merged = [];
    for (const r of chosen) {
      if (merged.length === 0 || r.start > merged[merged.length - 1].end + 6) {
        merged.push({ ...r });
      } else {
        merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, r.end);
      }
    }

    const parts = [];
    let shownLines = 0;
    let prevEnd = -1;
    for (const r of merged) {
      if (r.start > prevEnd + 1) {
        const gapStart = prevEnd + 2;
        const gapEnd = r.start;
        const gapSyms = symbols
          .filter((sym) => sym.line >= gapStart && sym.line <= gapEnd)
          .slice(0, 8)
          .map((sym) => `${sym.name}@L${sym.line}`)
          .join(', ');
        parts.push(
          `// --- [Lines ${gapStart}–${gapEnd} omitted to save tokens${gapSyms ? ` | contains: ${gapSyms}` : ''} — emit <<< READ ${filename} ${gapStart}..${Math.min(gapEnd, gapStart + 180)} >>> if you need to inspect them] ---`
        );
      }
      parts.push(formatSlice(r.start, r.end));
      shownLines += (r.end - r.start + 1);
      prevEnd = r.end;
    }
    if (prevEnd < totalLines - 1) {
      const gapStart = prevEnd + 2;
      const gapEnd = totalLines;
      parts.push(`// --- [Lines ${gapStart}–${gapEnd} omitted — emit <<< READ ${filename} ${gapStart}..${gapEnd} >>> if needed] ---`);
    }

    return {
      text: parts.join('\n'),
      isWindowed: true,
      shownLines,
      totalLines
    };
  }

  function parseAntigravityReadDirectives(replyText) {
    const text = String(replyText || '');
    const directives = [];
    const seen = new Set();

    for (const m of text.matchAll(/<<<\s*READ(?:_FILE)?\s+([^\s>]+)\s+(?:lines?\s+|L)?(\d+)\s*(?:\.\.|-|–|to)\s*(?:L)?(\d+)\s*>>>/gi)) {
      const file = m[1].replace(/^["'`]|["'`]$/g, '');
      const start = Math.max(1, parseInt(m[2], 10));
      const end = Math.max(start, parseInt(m[3], 10));
      const key = `read:${file}:${start}:${end}`;
      if (!seen.has(key)) { seen.add(key); directives.push({ type: 'read', file, start, end }); }
    }

    for (const m of text.matchAll(/<<<\s*(?:READ_FILE|READ)\s+([^\s>]+)\s*>>>/gi)) {
      const file = m[1].replace(/^["'`]|["'`]$/g, '');
      if (!file || /^\d+$/.test(file)) continue;
      const key = `file:${file}`;
      if (!seen.has(key)) { seen.add(key); directives.push({ type: 'read_file', file }); }
    }

    for (const m of text.matchAll(/<<<\s*GREP\s+([^>\n]+?)\s*>>>/gi)) {
      const query = m[1].trim().replace(/^["'`]|["'`]$/g, '');
      if (!query) continue;
      const key = `grep:${query.toLowerCase()}`;
      if (!seen.has(key)) { seen.add(key); directives.push({ type: 'grep', query }); }
    }

    return directives.slice(0, 12);
  }

  function executeAntigravityReadDirectives(directives, filesMap) {
    const out = [];
    let totalChars = 0;
    const maxTotal = 120000;

    for (const d of directives) {
      if (totalChars >= maxTotal) break;
      if (d.type === 'read' || d.type === 'read_file') {
        const fn = matchExistingZipPath(d.file, filesMap);
        const content = filesMap[fn];
        if (content === undefined) {
          out.push(`[READ ERROR: "${d.file}" not found. Available files: ${Object.keys(filesMap).join(', ')}]`);
          continue;
        }
        const lines = String(content).replace(/\r\n/g, '\n').split('\n');
        const start = d.type === 'read' ? Math.max(1, Math.min(lines.length, d.start)) : 1;
        const end = d.type === 'read' ? Math.max(start, Math.min(lines.length, d.end, start + 1200)) : Math.min(lines.length, 1500);
        const body = lines.slice(start - 1, end).map((ln, idx) => `${start + idx}:${hashLine2(ln)}|${ln}`).join('\n');
        const block = `--- READ RESULT: ${fn} (lines ${start}–${end} of ${lines.length}) ---\n${body}`;
        out.push(block);
        totalChars += block.length;
      } else if (d.type === 'grep') {
        const q = d.query.toLowerCase();
        const hits = [];
        for (const [fn, content] of Object.entries(filesMap)) {
          const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
          for (let i = 0; i < lines.length; i++) {
            if (lines[i].toLowerCase().includes(q)) {
              const s = Math.max(0, i - 3);
              // Function-aware expansion: if match is a function/class/const-block start, capture up to 44 lines of its body!
              const isBlockDecl = /^\s*(?:export\s+)?(?:async\s+)?(?:function\s+|class\s+|(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*(?:async\s*)?(?:function|\(|\[|\{))/.test(lines[i]);
              let e = Math.min(lines.length - 1, i + (isBlockDecl ? 44 : 6));
              if (isBlockDecl) {
                let depth = 0;
                let sawOpen = false;
                for (let k = i; k <= Math.min(lines.length - 1, i + 55); k++) {
                  const opens = (lines[k].match(/\{/g) || []).length;
                  const closes = (lines[k].match(/\}/g) || []).length;
                  if (opens > 0) sawOpen = true;
                  depth += opens - closes;
                  e = k;
                  if (sawOpen && depth <= 0) break;
                }
              }
              const snip = lines.slice(s, e + 1).map((ln, idx) => `${s + idx + 1}:${hashLine2(ln)}|${ln}`).join('\n');
              hits.push(`[${fn} @ L${i + 1}${e > i + 6 ? `..L${e + 1}` : ''}]\n${snip}`);
              i = e;
              if (hits.length >= 10) break;
            }
          }
          if (hits.length >= 10) break;
        }
        const block = hits.length > 0
          ? `--- GREP RESULT for "${d.query}" (${hits.length} match block(s)) ---\n${hits.join('\n\n')}`
          : `--- GREP RESULT for "${d.query}": 0 matches across project ---`;
        out.push(block);
        totalChars += block.length;
      }
    }
    return out.join('\n\n');
  }

  function selectRelevantWorkspaceFiles(filesMap, userPromptText, activeFileName = '', forceSmartBudget = false) {
    const names = Object.keys(filesMap || {}).sort();
    if (names.length === 0) return { selected: [], skipped: [] };

    const budgetMode = forceSmartBudget ? 'eco' : (state.settings.contextBudgetMode || 'smart');
    const prompt = String(userPromptText || '');
    const promptLower = prompt.toLowerCase();
    const totalChars = names.reduce((sum, k) => sum + String(filesMap[k] || '').length, 0);

    if (!forceSmartBudget && (state.settings.unlimitedTokens || budgetMode === 'full')) {
      return { selected: names.filter((n) => n !== 'TCX.md' && n !== '.tcxrules'), skipped: [] };
    }
    if (budgetMode === 'smart' && (totalChars <= 45000 || (names.length <= 6 && totalChars <= 85000))) {
      return { selected: names.filter((n) => n !== 'TCX.md' && n !== '.tcxrules'), skipped: [] };
    }

    const asksWholeProject = /\b(all files|entire project|whole project|every file|full refactor|full audit|check everything|entire codebase|entire app|overhaul|upgrade|improve|redesign|rebuild|make.*better|make.*game|build.*game|new game|add.*features|complete game)\b/i.test(prompt);
    if (budgetMode === 'smart' && asksWholeProject && totalChars <= 140000) {
      return { selected: names.filter((n) => n !== 'TCX.md' && n !== '.tcxrules'), skipped: [] };
    }

    const picked = new Set();
    for (const fn of names) {
      if (state.pinnedContextFiles.has(fn)) picked.add(fn);
    }

    for (const fn of names) {
      const lowerFn = fn.toLowerCase();
      const base = lowerFn.split('/').pop();
      const stem = base.replace(/\.[^.]+$/, '');
      if (promptLower.includes(lowerFn) || promptLower.includes(base) || (stem.length >= 4 && new RegExp(`\\b${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(prompt))) {
        picked.add(fn);
      }
    }

    if (/\b(css|style|color|font|layout|responsive|mobile|button style|hud|theme|dark mode|align|padding|margin)\b/i.test(prompt)) {
      names.filter((n) => /\.css$/i.test(n)).forEach((n) => picked.add(n));
    }
    if (/\b(html|dom|button|modal|overlay|canvas|script tag|link tag|element|id=|menu|title|hud)\b/i.test(prompt)) {
      names.filter((n) => /\.html?$/i.test(n)).forEach((n) => picked.add(n));
    }
    if (/\b(bug|error|fix|crash|speed|physics|car|player|enemy|score|control|steering|collision|camera|audio|sound|function|logic|game|render|loop|api|fetch)\b/i.test(prompt)) {
      names.filter((n) => /\.(?:js|mjs|ts|jsx|tsx|py)$/i.test(n)).slice(0, 3).forEach((n) => picked.add(n));
    }

    if (activeFileName && filesMap[activeFileName] !== undefined && (picked.size === 0 || /\b(this file|current file|here|above)\b/i.test(prompt))) {
      picked.add(activeFileName);
    }

    if (picked.size === 0 && budgetMode === 'smart') {
      const mainJs = names.find((n) => /\.(?:js|mjs|jsx|tsx|py)$/i.test(n));
      const mainHtml = names.find((n) => /^index\.html?$/i.test(n));
      if (mainJs) picked.add(mainJs);
      else if (mainHtml) picked.add(mainHtml);
      else picked.add(names[0]);
    }

    // 1-Hop Dependency Graph Follower (Smart mode): automatically include direct local imported/linked files
    // up to a 32KB budget so the AI never edits a caller without seeing the imported module!
    if (budgetMode === 'smart' && picked.size > 0) {
      let currentChars = Array.from(picked).reduce((s, k) => s + String(filesMap[k] || '').length, 0);
      const initialList = Array.from(picked);
      for (const fn of initialList) {
        const src = String(filesMap[fn] || '');
        const refs = [];
        for (const m of src.matchAll(/(?:import\s+[^'"]+\s+from\s+|import\s*\(\s*|require\(\s*)["'](\.\.?\/[^"']+)["']/g)) refs.push(m[1]);
        for (const m of src.matchAll(/<(?:script[^>]+src|link[^>]+href)=["']([^"']+)["']/gi)) refs.push(m[1]);
        for (const ref of refs) {
          const resolved = resolveLocalProjectAsset(ref, filesMap) || resolveLocalProjectAsset(ref + '.js', filesMap);
          if (resolved && !picked.has(resolved.key) && resolved.key !== 'TCX.md' && resolved.key !== '.tcxrules') {
            const addLen = String(resolved.value || '').length;
            if (currentChars + addLen <= 32000) {
              picked.add(resolved.key);
              currentChars += addLen;
            }
          }
        }
      }
    }

    picked.delete('TCX.md');
    picked.delete('.tcxrules');

    const selected = names.filter((n) => picked.has(n));
    const skipped = names.filter((n) => !picked.has(n) && n !== 'TCX.md' && n !== '.tcxrules');
    return { selected, skipped };
  }

  function buildDynamicWorkspaceTurnContext(filesMap, userPromptText, activeTabName = '', ctxOpts = {}) {
    const names = Object.keys(filesMap || {}).sort();
    if (names.length === 0) return '';

    const tightBudget = Number(ctxOpts.maxTotalChars || 0);
    const budgetMode = tightBudget > 0 ? 'eco' : (state.settings.contextBudgetMode || 'smart');
    const isUnlimited = tightBudget <= 0 && Boolean(state.settings.unlimitedTokens);
    const isStarterDemo = isDefaultStarterTemplate(filesMap);
    const manifest = buildProjectArchitectureManifest(filesMap);

    const rulesRaw = filesMap['TCX.md'] || filesMap['.tcxrules'] || '';
    const rulesBlock = rulesRaw.trim()
      ? `\n[PROJECT RULES (TCX.md)]\n${rulesRaw.trim().slice(0, tightBudget > 0 ? 1200 : 3000)}\n`
      : '';

    // Persistent Project Requirements Ledger (survives Ctx: Smart pruning, Compact, ∞ No Limit & model switches!)
    const activeChatForReqs = getActiveChat();
    const reqList = (!isStarterDemo && Array.isArray(activeChatForReqs?.requirements))
      ? activeChatForReqs.requirements.slice(tightBudget > 0 ? -6 : -12)
      : [];
    const reqsBlock = reqList.length > 0
      ? `\n[PINNED PROJECT REQUIREMENTS — PRESERVE ALL OF THESE ACROSS EDITS & MODEL SWITCHES]\n` +
        reqList.map((r) => `- ${r}`).join('\n') +
        `\n(Never drop or revert these upgrades when fixing bugs or editing unrelated parts of the code.)\n`
      : '';

    // Proactive Antigravity Pre-Scan: surface real syntax / DOM / Three.js / performance bugs automatically
    const preAuditIssues = isStarterDemo ? [] : auditProjectFiles(filesMap);
    const auditBlock = preAuditIssues.length > 0
      ? `\n[TCX AUTO-DIAGNOSTIC PRE-SCAN — fix these automatically if relevant:\n${preAuditIssues.map((x) => '- ' + x).join('\n')}]\n`
      : '';

    const isSingleShot = isSingleShotModelActive();
    const { selected, skipped } = selectRelevantWorkspaceFiles(filesMap, userPromptText, activeTabName, tightBudget > 0);
    const useHashlines = !isStarterDemo && state.settings.smartPatchMode !== false && (tightBudget <= 0 || tightBudget >= 10000);
    const hasLargeExistingFile = !isStarterDemo && selected.some((fn) => String(filesMap[fn] || '').split('\n').length >= 220);

    let out = `\n\n${manifest}${rulesBlock}${reqsBlock}${auditBlock}`;
    if (isStarterDemo) {
      out += `\n[STARTER TEMPLATE DETECTED: The current workspace only holds the default blank counter template. When the user asks to build a game or app, REPLACE index.html, styles.css, and app.js completely with a rich, full implementation — do NOT patch the counter template.]\n`;
    }
    if (skipped.length > 0) {
      out += `\n[ON-DEMAND CONTEXT (${budgetMode.toUpperCase()} MODE): Showing ${selected.length}/${names.length} relevant file(s). Unchanged files preserved in workspace: ${skipped.join(', ')}. To inspect any omitted file, emit <<< READ_FILE filename >>> — NEVER ask the user to upload it.]\n`;
    }

    const wantsFullFileNow = userExplicitlyRequestedFullFile(userPromptText);
    if (selected.length > 0) {
      const activeChatRev = Number(getActiveChat()?.projectRev || 0);
      const revTag = activeChatRev > 0 ? ` — REVISION #${activeChatRev} (LATEST LIVE CODE — TRUST ONLY THIS, NEVER REVERT TO EARLIER CHAT CODE)` : '';
      if (wantsFullFileNow) {
        out += `\n[ACTIVE WORKSPACE FILES${revTag} — USER REQUESTED FULL FILE(S): The user explicitly asked for complete updated file(s) without patch/REPLACE blocks. Preserve existing features and output the COMPLETE updated file(s) inside standard \`\`\`lang:filename fences (e.g. \`\`\`css:styles.css, \`\`\`js:app.js, \`\`\`html:index.html) — strip any LINE:HH| prefixes and do NOT use patch/edit blocks.]\n`;
      } else if (hasLargeExistingFile) {
        out += isSingleShot
          ? `\n[ACTIVE WORKSPACE FILES${revTag} — 1-RPM SINGLE-SHOT SURGICAL MODE: Complete the ENTIRE task accurately in THIS ONE reply! Do NOT emit <<< READ >>> or <<< GREP >>> directives. Preserve ALL existing features & requirements, and emit exact \`\`\`edit:filename (<<<<<<< SEARCH / ONE ======= / >>>>>>> REPLACE with 3–8 exact context lines, NO LINE:HH| prefixes) or \`\`\`patch:filename (<<< REPLACE 42:a1..50:b2 / clean code / >>> — use real line numbers, never the word "start:") blocks that apply cleanly on the first try.]\n`
          : `\n[ACTIVE WORKSPACE FILES${revTag} — ANTIGRAVITY SURGICAL MODE: Large existing project detected. Preserve ALL existing features and edit ONLY changed lines via \`\`\`edit:filename (ALWAYS include :filename on every fence! Use <<<<<<< SEARCH / ======= / >>>>>>> REPLACE with 3–8 exact context lines, NO LINE:HH| prefixes, keep SEARCH blocks concise instead of copying 50 unchanged lines) or \`\`\`patch:filename (<<< REPLACE 42:a1..50:b2 / new lines / >>> — use real line numbers, never the word "start:"). Need unseen lines? Batch ALL needed <<< READ filename start..end >>> / <<< GREP keyword >>> lines in ONE read turn — TCX reads them automatically! NEVER stop to ask the user to upload files.]\n`;
      } else if (isUnlimited) {
        out += `\n[ACTIVE WORKSPACE FILES${revTag} — ∞ NO LIMIT MODE (FULL LIVE FILES): Trust ONLY these live workspace files (NEVER revert to any earlier uploaded ZIP or older chat code). For existing files apply surgical \`\`\`edit:filename or \`\`\`patch:filename edits (or full \`\`\`lang:filename when requested) and preserve every earlier upgrade.]\n`;
      } else {
        out += `\n[ACTIVE WORKSPACE FILES — SMALL PROJECT (<220 lines/file): Prefer outputting the COMPLETE clean updated file(s) inside standard \`\`\`lang:filename fences (e.g. \`\`\`html:index.html, \`\`\`css:styles.css, \`\`\`js:app.js) — no fragile patch/REPLACE markers needed! Preserve existing working features and verify zero runtime bugs.]\n`;
      }

      const totalSelected = Math.max(1, selected.length);
      const totalTargetBudget = tightBudget > 0
        ? Math.max(4000, tightBudget - out.length)
        : isUnlimited || budgetMode === 'full'
          ? 240000
          : budgetMode === 'eco'
            ? 16000
            : (isSingleShot ? 72000 : 58000);

      // Build fallback search keywords from the last 3 user turns + last assistant turn so short follow-ups
      // ("ok", "do it", "i pinned it") NEVER blank out the middle of large files!
      const recentChatMsgs = getActiveChat()?.messages || [];
      const fallbackSearchText = recentChatMsgs
        .slice(-7, -1)
        .map((m) => String(m?.content || '').replace(/```[\s\S]*?```/g, ' ').slice(0, 420))
        .join(' ');

      for (const fname of selected) {
        const code = String(filesMap[fname] || '');
        const lineCnt = code.split('\n').length;
        const tagLines = useHashlines && lineCnt >= 160;
        const isPinnedFile = Boolean(state.pinnedContextFiles && state.pinnedContextFiles.has(fname));
        const perFileBudget = Math.max(8000, Math.floor(totalTargetBudget / totalSelected) + (/\.(?:js|mjs|ts|jsx|tsx|py)$/i.test(fname) ? 14000 : 0));
        // Pinned files ALWAYS send the COMPLETE file (unless inside an emergency 413 retry)!
        const sendCompleteFile = isUnlimited || budgetMode === 'full' || (tightBudget <= 0 && (isPinnedFile || (wantsFullFileNow && code.length <= 160000)));

        if (!sendCompleteFile && (lineCnt > 900 || code.length > perFileBudget)) {
          const win = extractRelevantCodeWindows(fname, code, userPromptText, {
            maxBudgetChars: perFileBudget,
            useHashlines: tagLines,
            fallbackSearchText
          });
          out += `\n--- FILE: ${fname} (${lineCnt} lines${win.isWindowed ? ` • Smart View: ${win.shownLines}/${lineCnt} relevant lines — use <<< READ ${fname} start..end >>> for any other lines` : ''}) ---\n${win.text}\n`;
        } else {
          out += `\n--- FILE: ${fname} (${lineCnt} lines — complete${isPinnedFile ? ' • PINNED' : ''}) ---\n${tagLines ? annotateFileWithHashlines(code) : code}\n`;
        }
      }
    }
    // Append a crisp end-of-turn output contract right before generation (zero-poisoning format anchor!)
    if (!isStarterDemo && selected.length > 0 && (state.settings.agentMode || 'build') === 'build') {
      const hasMarkersNow = findConflictMarkerClusters(filesMap).length > 0;
      const primaryFn = selected.find((n) => /\.(?:js|mjs|ts|jsx|tsx|py|html)$/i.test(n)) || selected[0];
      if (wantsFullFileNow) {
        out += `\n[USER OVERRIDE — FULL FILE OUTPUT: Do NOT use \`\`\`patch or \`\`\`edit blocks. Output the COMPLETE updated file inside a standard \`\`\`lang:filename code fence (strip any LINE:HH| prefixes) so TCX can apply and run it directly.]\n`;
      } else {
        out += hasMarkersNow
          ? `\n[STRICT OUTPUT REQUIREMENT: The live workspace has leftover \`=======\` conflict markers. Output clean fixed code now (complete \`\`\`lang:${primaryFn} if <220 lines, or \`\`\`patch:${primaryFn} with real line numbers) to remove EVERY conflict marker.]\n`
          : hasLargeExistingFile
            ? `\n[STRICT OUTPUT REQUIREMENT: If modifying code, do NOT reply with only a prose summary — output executable \`\`\`edit:filename (\`<<<<<<< SEARCH\` / ONE \`=======\` / \`>>>>>>> REPLACE\`) or \`\`\`patch:filename (real line numbers like \`<<< REPLACE 42:a1..50:b2\` / clean code / \`>>>\`) fenced code blocks — unless the user asked for the full file or is only asking a question.]\n`
            : `\n[STRICT OUTPUT REQUIREMENT: If modifying code in this small project (<220 lines/file), output the COMPLETE clean updated file(s) inside standard \`\`\`lang:filename fences (e.g. \`\`\`js:${primaryFn}) — avoid fragile patch markers unless changing just 1-2 lines. If the user is only asking a question, reply in prose.]\n`;
      }
    }
    return out;
  }

  function openOrCreateProjectRulesFile() {
    const starter = `# TCX.md — Persistent Project Rules (Auto-loaded by TCX AI)
# Keep this concise (< 500 words) so it saves tokens on every turn!

## Tech Stack & Architecture
- Keep multi-file structure intact (do not collapse into a single file).
- Target both Windows PC (keyboard/mouse) and Android (touch-friendly responsive UI).

## Coding Rules
- Edit surgically using SEARCH/REPLACE blocks; do not rewrite untouched files.
- Verify zero console errors before finishing.
`;
    const activeChat = getActiveChat();
    const curFiles = getActiveWorkspaceFiles(activeChat);
    const existing = curFiles['TCX.md'] || state.projectFiles['TCX.md'];
    const capturedReqs = Array.isArray(activeChat?.requirements) && activeChat.requirements.length > 0
      ? `\n## Locked Visual & Feature Specs\n${activeChat.requirements.map((r) => `- ${r}`).join('\n')}\n`
      : '';
    const content = existing !== undefined ? existing : (starter + capturedReqs);

    if (!state.settings.devMode) {
      const edited = prompt('Edit TCX.md Project Rules (auto-sent with your project on every turn):', content);
      if (edited === null) return;
      const clean = edited.trim();
      if (activeChat) {
        updateChatProjectMemory(activeChat, { 'TCX.md': clean ? clean + '\n' : '' }, false);
        if (!clean && activeChat.projectFiles) delete activeChat.projectFiles['TCX.md'];
        saveChats();
      }
      if (clean) state.projectFiles['TCX.md'] = clean + '\n';
      else delete state.projectFiles['TCX.md'];
      saveProjectLocal();
      renderChatProjectContextBar();
      showToast(clean ? 'Saved TCX.md project rules!' : 'Cleared TCX.md project rules');
      return;
    }

    if (state.projectFiles['TCX.md'] === undefined) {
      pushCheckpoint('Create TCX.md rules');
      state.projectFiles['TCX.md'] = starter;
      state.dirtyFiles.add('TCX.md');
      saveProjectLocal();
    }
    openProjectFile('TCX.md');
    switchWorkbenchTab('editor');
    if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('editor');
    dom.wbCodeEditor.focus();
    showToast('Editing TCX.md — rules auto-apply to every AI turn!');
  }

  function compactCurrentChatHistory(silent = false) {
    const chat = getActiveChat();
    if (!chat || !Array.isArray(chat.messages) || chat.messages.length <= 4) {
      if (!silent) showToast('Chat is already short (nothing to compact).');
      return false;
    }
    const keepTailCount = 2;
    const older = chat.messages.slice(0, -keepTailCount);
    const recent = chat.messages.slice(-keepTailCount);

    const featureTopics = older
      .filter((m) => m.role === 'user' && m.content && !m._isInternalHeal && !isPureDebugOrControlPrompt(m.content))
      .map((m) => '- ' + String(m.content).replace(/```[\s\S]*?```/g, '[code]').replace(/\s+/g, ' ').trim().slice(0, 140))
      .slice(-10);
    const fallbackTopics = featureTopics.length > 0 ? featureTopics : older
      .filter((m) => m.role === 'user' && m.content && !m._isInternalHeal)
      .map((m) => '- ' + String(m.content).replace(/```[\s\S]*?```/g, '[code]').replace(/\s+/g, ' ').trim().slice(0, 120))
      .slice(-6);
    const reqTopics = Array.isArray(chat.requirements) && chat.requirements.length > 0
      ? chat.requirements.map((r) => `- ${r}`)
      : [];
    const touchedFiles = Object.keys(getActiveWorkspaceFiles(chat));

    const summaryText =
      `[COMPACTED CONVERSATION SUMMARY — ${older.length} older messages compressed to save ~70% API tokens]\n` +
      (reqTopics.length ? `Pinned Project Requirements (MUST PRESERVE):\n${reqTopics.join('\n')}\n` : '') +
      (fallbackTopics.length ? `Earlier feature/task steps:\n${fallbackTopics.join('\n')}\n` : '') +
      (touchedFiles.length ? `Active project files preserved in memory: ${touchedFiles.join(', ')}` : '');

    chat.messages = [
      {
        role: 'assistant',
        content: summaryText,
        compactedSummary: true,
        providerLabel: 'TCX COMPACT',
        timestamp: Date.now()
      },
      ...recent
    ];
    saveChats();
    renderMessages();
    updateLiveTokenMeter();
    if (!silent) showToast(`Compacted ${older.length} older messages — input tokens slashed!`);
    return true;
  }

  let liveTokenMeterTimer = null;

  function scheduleLiveTokenMeterUpdate(delayMs = 140) {
    clearTimeout(liveTokenMeterTimer);
    liveTokenMeterTimer = setTimeout(() => {
      updateLiveTokenMeter();
    }, delayMs);
  }

  function estimateNextRequestTokens() {
    const chat = getActiveChat();
    const draftText = dom.promptInput?.value || '';
    const wsFiles = getActiveWorkspaceFiles(chat);
    const hasWorkspace = Object.keys(wsFiles).length > 0;
    const includeWsSetting = state.settings.devMode ? Boolean(state.settings.devIncludeContext) : true;
    const intent = classifyTurnIntent(draftText, state.attachments, includeWsSetting && hasWorkspace);

    const sysChars = getActiveSystemPrompt({ includeWorkspaceFiles: false, turnIntent: intent, hasLiveWorkspace: hasWorkspace && intent.includeWorkspace }).length;

    let histChars = 0;
    const msgs = chat ? sliceHistory(chat.messages, '', '', intent.maxHistoryMsgs || null) : [];
    msgs.forEach((m, idx) => {
      const body = compactHistoryCodeIfRedundant(msgs, idx, m.role, m.content || '');
      histChars += body.length;
      if (Array.isArray(m.attachments)) {
        m.attachments.forEach((a) => {
          if (a.type === 'text' && a.textContent) {
            if (hasWorkspace && /^📦\s/.test(a.name || '') && idx < msgs.length - 1) histChars += 80;
            else histChars += a.textContent.length;
          } else if (a.type === 'image') {
            histChars += 10000;
          }
        });
      }
    });

    state.attachments.forEach((a) => {
      if (a.type === 'text' && a.textContent) histChars += a.textContent.length;
      else if (a.type === 'image') histChars += 10000;
    });

    // Zero-hash O(files) size estimate (never hashes every line on every keystroke!)
    let wsChars = 0;
    if (includeWsSetting && hasWorkspace && intent.includeWorkspace) {
      const budgetMode = state.settings.contextBudgetMode || 'smart';
      const useHashlines = state.settings.smartPatchMode !== false && budgetMode !== 'eco';
      const { selected } = selectRelevantWorkspaceFiles(wsFiles, draftText, state.activeFile);
      wsChars += 220 + Object.keys(wsFiles).length * 75;
      if (wsFiles['TCX.md'] || wsFiles['.tcxrules']) {
        wsChars += Math.min(3000, String(wsFiles['TCX.md'] || wsFiles['.tcxrules']).length);
      }
      for (const fn of selected) {
        const code = String(wsFiles[fn] || '');
        const approxLines = Math.max(1, (code.match(/\n/g) || []).length + 1);
        const tagOverhead = (useHashlines && approxLines >= 45) ? approxLines * 8 : 0;
        wsChars += code.length + tagOverhead + 40;
      }
    }

    return {
      tokens: Math.ceil((sysChars + histChars + wsChars + draftText.length) / 3.7),
      intent
    };
  }

  function updateLiveTokenMeter() {
    if (!dom.liveTokenMeterBtn) return;
    const show = state.settings.genMode === 'chat';
    dom.liveTokenMeterBtn.classList.toggle('hidden', !show);
    if (!show) return;

    const { tokens: nextEst, intent } = estimateNextRequestTokens();
    const sessTotal = (state.sessionTokens.input || 0) + (state.sessionTokens.output || 0);
    dom.liveTokenMeterBtn.textContent = sessTotal > 0
      ? `~${formatTokCompact(nextEst)} • Used ${formatTokCompact(sessTotal)}`
      : `~${formatTokCompact(nextEst)} tok`;

    dom.liveTokenMeterBtn.classList.toggle('casual', intent.mode === 'casual' && nextEst < 1500);
    dom.liveTokenMeterBtn.classList.toggle('warn', nextEst >= 15000 && nextEst < 40000);
    dom.liveTokenMeterBtn.classList.toggle('high', nextEst >= 40000);



    const routeTag = state.settings.unlimitedTokens
      ? '∞ NO LIMIT MODE (Full files, full history, max output)'
      : intent.mode === 'casual'
        ? 'FAST CASUAL (0 workspace overhead)'
        : intent.mode === 'general'
          ? 'LEAN GENERAL CHAT'
          : `${(state.settings.contextBudgetMode || 'smart').toUpperCase()} CODING CONTEXT`;

    dom.liveTokenMeterBtn.title =
      `Next send estimate: ~${nextEst.toLocaleString()} input tokens (${routeTag})\n` +
      `Session API usage: ${(state.sessionTokens.input || 0).toLocaleString()} in / ${(state.sessionTokens.output || 0).toLocaleString()} out` +
      (state.sessionTokens.cached ? ` (${state.sessionTokens.cached.toLocaleString()} cached!)` : '') +
      `\nClick to compact chat history & save tokens.`;
  }

  function recordMessageTokenUsage(assistantMsg, inputTok, outputTok, cachedTok = 0) {
    const inp = Number(inputTok) || 0;
    const out = Number(outputTok) || 0;
    const cac = Number(cachedTok) || 0;
    if (inp <= 0 && out <= 0) return;
    assistantMsg.usage = {
      input: (assistantMsg.usage?.input || 0) + inp,
      output: (assistantMsg.usage?.output || 0) + out,
      cached: (assistantMsg.usage?.cached || 0) + cac
    };
    state.sessionTokens.input += inp;
    state.sessionTokens.output += out;
    state.sessionTokens.cached += cac;
    state.sessionTokens.calls += 1;
    updateLiveTokenMeter();
  }

  function buildProjectArchitectureManifest(filesMap) {
    const names = Object.keys(filesMap || {}).sort();
    if (names.length === 0) return '';

    const lines = [
      `[ACTIVE PROJECT MANIFEST — ${names.length} file${names.length > 1 ? 's' : ''} currently in this project]`
    ];
    for (const fn of names) {
      const code = String(filesMap[fn] || '');
      const lineCnt = code.split('\n').length;
      const notes = [];
      if (/\.html?$/i.test(fn)) {
        const cssLinks = Array.from(code.matchAll(/<link[^>]+href=["']([^"']+\.css[^"']*)["']/gi)).map((m) => m[1]);
        const jsLinks = Array.from(code.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)).map((m) => m[1]);
        const ids = Array.from(code.matchAll(/\bid=["']([A-Za-z_][\w-]*)["']/g)).map((m) => '#' + m[1]).slice(0, 22);
        if (cssLinks.length) notes.push(`css:[${cssLinks.join(', ')}]`);
        if (jsLinks.length) notes.push(`scripts:[${jsLinks.join(', ')}]`);
        if (ids.length) notes.push(`ids:[${ids.join(', ')}]`);
      } else if (/\.(?:js|mjs|ts|jsx|tsx)$/i.test(fn)) {
        const importsList = Array.from(code.matchAll(/import\s+[^'"]+\s+from\s+["']([^"']+)["']/g)).map((m) => m[1]).slice(0, 6);
        const syms = scanFileSymbolsWithLines(fn, code).slice(0, 26).map((s) => `${s.name}@L${s.line}`);
        if (importsList.length) notes.push(`imports:[${importsList.join(', ')}]`);
        if (syms.length) notes.push(`symbols:[${syms.join(', ')}]`);
      } else if (/\.css$/i.test(fn)) {
        const vars = Array.from(new Set(Array.from(code.matchAll(/(--[a-z0-9-]+)\s*:/gi)).map((m) => m[1]))).slice(0, 10);
        if (vars.length) notes.push(`vars:[${vars.join(', ')}]`);
      } else if (/\.py$/i.test(fn)) {
        const defs = Array.from(code.matchAll(/(?:^|\n)\s*(?:class|def|async\s+def)\s+([A-Za-z_]\w*)/g)).map((m) => m[1]).slice(0, 16);
        if (defs.length) notes.push(`defs:[${defs.join(', ')}]`);
      }
      lines.push(`- ${fn} (${lineCnt} lines)${notes.length ? ' — ' + notes.join(' | ') : ''}`);
    }
    return lines.join('\n');
  }

  function findJsStructuralError(code, filename) {
    const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
    const stack = [];
    const openToClose = { '(': ')', '{': '}', '[': ']' };
    const closeToOpen = { ')': '(', '}': '{', ']': '[' };

    let inStr = null; // "'", '"', '`'
    let strStartLine = 0;
    let inBlockComment = false;
    let blockCommentStartLine = 0;
    const topDecls = new Map(); // name -> { kind, line }

    for (let li = 0; li < lines.length; li++) {
      const ln = lines[li];
      const lineNo = li + 1;

      // Track duplicate top-level const / let / class declarations at brace depth 0
      if (!inBlockComment && !inStr && stack.length === 0) {
        const declMatch = ln.match(/^\s*(?:export\s+)?(const|let|class)\s+([A-Za-z_$][\w$]*)\b/);
        if (declMatch) {
          const kind = declMatch[1];
          const name = declMatch[2];
          if (topDecls.has(name)) {
            const prev = topDecls.get(name);
            return {
              line: lineNo,
              message: `${filename}:${lineNo}: SyntaxError — Identifier '${name}' has already been declared (${prev.kind} ${name} at line ${prev.line})`
            };
          }
          topDecls.set(name, { kind, line: lineNo });
        }
      }

      let prevSig = '';
      for (let i = 0; i < ln.length; i++) {
        const c = ln[i];
        const nxt = ln[i + 1] || '';

        if (inBlockComment) {
          if (c === '*' && nxt === '/') { inBlockComment = false; i++; }
          continue;
        }
        if (inStr) {
          if (c === '\\') { i++; continue; }
          if (inStr === '`' && c === '$' && nxt === '{') {
            // Properly enter template literal ${ ... } expression mode (supports nested quotes & backticks!)
            stack.push({ ch: '${', line: lineNo, tplStartLine: strStartLine });
            inStr = null;
            prevSig = '${';
            i++;
            continue;
          }
          if (c === inStr) { inStr = null; prevSig = 'STR'; }
          continue;
        }
        if (c === '/' && nxt === '/') break;
        if (c === '/' && nxt === '*') { inBlockComment = true; blockCommentStartLine = lineNo; i++; continue; }
        if (c === '"' || c === "'" || c === '`') { inStr = c; strStartLine = lineNo; continue; }

        // Skip regex literals (e.g. /[a-z]/gi) so quotes/brackets inside regex never cause false positives
        if (c === '/' && prevSig !== 'ID' && prevSig !== 'NUM' && prevSig !== 'STR' && prevSig !== ')' && prevSig !== ']') {
          let inCls = false;
          let j = i + 1;
          let closedRegex = false;
          while (j < ln.length) {
            if (ln[j] === '\\') { j += 2; continue; }
            if (ln[j] === '[') inCls = true;
            else if (ln[j] === ']') inCls = false;
            else if (ln[j] === '/' && !inCls) { closedRegex = true; j++; break; }
            j++;
          }
          if (closedRegex) {
            while (j < ln.length && /[a-z]/i.test(ln[j])) j++;
            i = j - 1;
            prevSig = 'REG';
            continue;
          }
        }

        if (openToClose[c]) {
          stack.push({ ch: c, line: lineNo });
          prevSig = c;
        } else if (closeToOpen[c]) {
          const top = stack[stack.length - 1];
          if (c === '}' && top && top.ch === '${') {
            // Resume enclosing template literal after closing ${ ... }
            stack.pop();
            inStr = '`';
            strStartLine = top.tplStartLine || top.line;
            prevSig = '';
            continue;
          }
          if (!top || top.ch !== closeToOpen[c]) {
            const expected = top ? (top.ch === '${' ? '}' : openToClose[top.ch]) : '';
            return {
              line: lineNo,
              message: `${filename}:${lineNo}: SyntaxError — Unexpected closing '${c}'${top ? ` (expected '${expected}' for '${top.ch}' opened at line ${top.line})` : ''}`
            };
          }
          stack.pop();
          prevSig = c;
        } else if (!/\s/.test(c)) {
          if (/[A-Za-z_$]/.test(c)) {
            let j = i;
            while (j < ln.length && /[A-Za-z0-9_$]/.test(ln[j])) j++;
            const word = ln.slice(i, j);
            prevSig = (word === 'return' || word === 'case' || word === 'in' || word === 'of' || word === 'typeof' || word === 'void' || word === 'throw' || word === 'else') ? 'KW' : 'ID';
            i = j - 1;
          } else if (/[0-9]/.test(c)) {
            prevSig = 'NUM';
          } else {
            prevSig = c;
          }
        }
      }

      if (inStr && inStr !== '`') {
        return {
          line: strStartLine,
          message: `${filename}:${strStartLine}: SyntaxError — Unterminated string literal`
        };
      }
    }

    if (inBlockComment) {
      return { line: blockCommentStartLine, message: `${filename}:${blockCommentStartLine}: SyntaxError — Unclosed block comment '/*'` };
    }
    if (inStr === '`') {
      return { line: strStartLine, message: `${filename}:${strStartLine}: SyntaxError — Unclosed template literal` };
    }
    if (stack.length > 0) {
      const unclosed = stack[stack.length - 1];
      const expected = unclosed.ch === '${' ? '}' : openToClose[unclosed.ch];
      return {
        line: unclosed.line,
        message: `${filename}:${unclosed.line}: SyntaxError — Unclosed '${unclosed.ch}' (missing '${expected}')`
      };
    }
    return null;
  }

  function checkJsSyntaxQuick(code, filename) {
    const src = String(code || '');
    if (!src.trim()) return null;

    const structErr = findJsStructuralError(src, filename);
    if (structErr) return structErr.message;

    const stripped = src
      .replace(/^\s*import\s+[\s\S]*?from\s+["'][^"']+["'];?/gm, '/* import */')
      .replace(/^\s*import\s+["'][^"']+["'];?/gm, '/* import */')
      .replace(/^\s*export\s+default\s+/gm, 'const __tcx_default__ = ')
      .replace(/^\s*export\s+(?=(?:const|let|var|function|async\s+function|class)\b)/gm, '')
      .replace(/^\s*export\s*\{[^}]*\};?/gm, '');
    try {
      new Function(stripped);
      return null;
    } catch (err) {
      if (err instanceof SyntaxError) {
        if (/await is only valid/i.test(err.message)) {
          try {
            new Function(`return (async () => {\n${stripped}\n});`);
            return null;
          } catch (asyncErr) {
            if (asyncErr instanceof SyntaxError) {
              return `${filename}: JS SyntaxError — ${asyncErr.message}`;
            }
          }
        }
        return `${filename}: JS SyntaxError — ${err.message}`;
      }
      return null;
    }
  }

  function checkCssSyntaxDetailed(code, filename) {
    const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
    let depth = 0;
    let lastOpenLine = 1;
    let inComment = false;
    let commentLine = 1;

    for (let li = 0; li < lines.length; li++) {
      const ln = lines[li];
      const lineNo = li + 1;
      let inStr = null;
      for (let i = 0; i < ln.length; i++) {
        const c = ln[i];
        const nxt = ln[i + 1] || '';
        if (inComment) {
          if (c === '*' && nxt === '/') { inComment = false; i++; }
          continue;
        }
        if (inStr) {
          if (c === '\\') { i++; continue; }
          if (c === inStr) inStr = null;
          continue;
        }
        if (c === '/' && nxt === '*') { inComment = true; commentLine = lineNo; i++; continue; }
        if (c === '"' || c === "'") { inStr = c; continue; }
        if (c === '{') { depth++; lastOpenLine = lineNo; }
        else if (c === '}') {
          depth--;
          if (depth < 0) return `${filename}:${lineNo}: CSS SyntaxError — Unexpected closing '}'`;
        }
      }
    }
    if (inComment) return `${filename}:${commentLine}: CSS SyntaxError — Unclosed '/*' comment`;
    if (depth > 0) return `${filename}:${lastOpenLine}: CSS SyntaxError — Unclosed '{' (${depth} missing '}')`;
    return null;
  }

  function checkHtmlSyntaxDetailed(code, filename) {
    const src = String(code || '').replace(/\r\n/g, '\n');
    const openScripts = (src.match(/<script\b[^>]*>/gi) || []).length;
    const closeScripts = (src.match(/<\/script>/gi) || []).length;
    if (openScripts !== closeScripts) {
      return `${filename}: HTML SyntaxError — Mismatched <script> tags (${openScripts} open vs ${closeScripts} close)`;
    }
    const openStyles = (src.match(/<style\b[^>]*>/gi) || []).length;
    const closeStyles = (src.match(/<\/style>/gi) || []).length;
    if (openStyles !== closeStyles) {
      return `${filename}: HTML SyntaxError — Mismatched <style> tags (${openStyles} open vs ${closeStyles} close)`;
    }
    for (const m of src.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const attrs = m[1] || '';
      const body = m[2] || '';
      if (/\bsrc\s*=/i.test(attrs) || /type=["'](?:importmap|application\/json|text\/babel)["']/i.test(attrs)) continue;
      const offsetLines = src.slice(0, m.index).split('\n').length - 1;
      const err = checkJsSyntaxQuick(body, filename);
      if (err) {
        const escapedFn = filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return err.replace(new RegExp(`${escapedFn}:(\\d+)`), (_, n) => `${filename}:${parseInt(n, 10) + offsetLines}`);
      }
    }
    return null;
  }

  function findConflictMarkerClusters(filesMap) {
    const clusters = [];
    if (!filesMap || typeof filesMap !== 'object') return clusters;
    const markerRe = /^[ \t]*(?:<{6,9}[ \t]*(?:SEARCH|ORIGINAL|HEAD)?|={5,12}|>{6,9}[ \t]*(?:REPLACE|UPDATED|NEW)?)[ \t]*$/i;
    for (const [fn, content] of Object.entries(filesMap)) {
      if (!/\.(?:js|mjs|cjs|ts|jsx|tsx|css|scss|html|htm|py|json|php)$/i.test(fn)) continue;
      const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
      let curStart = -1;
      let curEnd = -1;
      for (let i = 0; i < lines.length; i++) {
        if (markerRe.test(lines[i])) {
          const lineNo = i + 1;
          if (curStart === -1) {
            curStart = lineNo;
            curEnd = lineNo;
          } else if (lineNo <= curEnd + 35) {
            curEnd = lineNo;
          } else {
            clusters.push({ file: fn, start: Math.max(1, curStart - 10), end: Math.min(lines.length, curEnd + 18) });
            curStart = lineNo;
            curEnd = lineNo;
          }
        }
      }
      if (curStart !== -1) {
        clusters.push({ file: fn, start: Math.max(1, curStart - 10), end: Math.min(lines.length, curEnd + 18) });
      }
    }
    return clusters.slice(0, 6);
  }

  function auditProjectFiles(filesMap, prevFilesMap = null, changedNames = []) {
    const issues = [];
    if (!filesMap || typeof filesMap !== 'object') return issues;
    const names = Object.keys(filesMap);

    for (const fn of names) {
      const src = String(filesMap[fn] || '');
      if (/\.(?:js|mjs|cjs|ts|jsx|tsx|css|scss|html|htm|py|json|php)$/i.test(fn)) {
        const srcLines = src.replace(/\r\n/g, '\n').split('\n');
        const markerLineNos = [];
        for (let i = 0; i < srcLines.length; i++) {
          if (/^[ \t]*(?:<{6,9}[ \t]*(?:SEARCH|ORIGINAL|HEAD)?|={5,12}|>{6,9}[ \t]*(?:REPLACE|UPDATED|NEW)?)[ \t]*$/i.test(srcLines[i])) {
            markerLineNos.push(i + 1);
          }
        }
        if (markerLineNos.length > 0) {
          issues.push(`${fn}: Leftover patch conflict marker (======= / <<<<<<< / >>>>>>>) at line(s) ${markerLineNos.slice(0, 5).join(', ')} — remove using \`\`\`patch:${fn} (\`<<< REPLACE 42:a1..50:b2\`).`);
        }
      }
      if (/\.(?:js|mjs)$/i.test(fn)) {
        const synErr = checkJsSyntaxQuick(src, fn);
        if (synErr) issues.push(synErr);
        for (const m of src.matchAll(/(?:import\s+[^'"]+\s+from\s+|import\s*\(\s*)["'](\.\.?\/[^"']+)["']/g)) {
          const ref = m[1];
          if (!resolveLocalProjectAsset(ref, filesMap) && !resolveLocalProjectAsset(ref + '.js', filesMap)) {
            issues.push(`${fn}: Imported module "${ref}" is missing from project files.`);
          }
        }
        if (/\bmap\s*:\s*undefined\b/.test(src)) {
          issues.push(`${fn}: Passing \`map: undefined\` to a Three.js material can cause shader/runtime errors.`);
        }
        if (/requestAnimationFrame\s*\(/.test(src) && /\b(?:dt|delta|deltaTime)\b/.test(src) && !/Math\.min\s*\([^)]*(?:dt|delta)/i.test(src)) {
          issues.push(`${fn}: Game loop uses delta-time without Math.min(dt, 0.05) clamping (can cause physics jumps on tab switch / mobile frame drops).`);
        }
        if (/new\s+THREE\.WebGLRenderer\b/.test(src) && !/addEventListener\s*\(\s*['"]resize['"]/.test(src)) {
          issues.push(`${fn}: Three.js renderer has no window 'resize' listener (canvas can stretch/clip on mobile rotation).`);
        }
        if (/new\s+THREE\.CanvasTexture\b/.test(src) && /fillText\s*\(/.test(src) && !/\.needsUpdate\s*=\s*true/.test(src)) {
          issues.push(`${fn}: THREE.CanvasTexture is drawn with fillText() but '.needsUpdate = true' is never set (3D texture will stay blank/stale).`);
        }
        if (/\.fillText\s*\(/.test(src) && !/\.(?:clearRect|fillRect)\s*\(/.test(src)) {
          issues.push(`${fn}: Canvas 2D fillText() is called without clearRect() or fillRect() (new text will overlap/smear on old text).`);
        }
        if (/\beval\s*\([^)]+\)/.test(src) && /result\.toString\s*\(/.test(src) && !/result\s*!==\s*undefined|String\s*\(\s*result/.test(src)) {
          issues.push(`${fn}: Calling result.toString() directly after eval() will crash on empty input when eval() returns undefined — use String(result ?? '0').`);
        }
      } else if (/\.css$/i.test(fn)) {
        const strippedCss = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:\\.|[^"])*"|'(?:\\.|[^'])*'/g, '');
        const opens = (strippedCss.match(/\{/g) || []).length;
        const closes = (strippedCss.match(/\}/g) || []).length;
        if (opens !== closes) {
          issues.push(`${fn}: CSS brace mismatch (${opens} '{' vs ${closes} '}').`);
        }
      }
    }

    const htmlKey = names.find((n) => /^index\.html?$/i.test(n)) || names.find((n) => /\.html?$/i.test(n));
    if (htmlKey) {
      const html = String(filesMap[htmlKey] || '');
      for (const m of html.matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi)) {
        const href = m[1];
        if (!/^(?:https?:|data:|blob:|\/\/)/i.test(href) && !resolveLocalProjectAsset(href, filesMap)) {
          issues.push(`${htmlKey}: Linked stylesheet "${href}" is missing from project files.`);
        }
      }
      for (const m of html.matchAll(/<script\b[^>]*src=["']([^"']+)["'][^>]*>/gi)) {
        const src = m[1];
        if (!/^(?:https?:|data:|blob:|\/\/)/i.test(src) && !resolveLocalProjectAsset(src, filesMap)) {
          issues.push(`${htmlKey}: Linked script "${src}" is missing from project files.`);
        }
      }
      for (const im of html.matchAll(/<script\b[^>]*type=["']importmap["'][^>]*>([\s\S]*?)<\/script>/gi)) {
        try {
          const parsedMap = JSON.parse(im[1]);
          if (!parsedMap || typeof parsedMap.imports !== 'object') {
            issues.push(`${htmlKey}: Invalid <script type="importmap"> — missing required top-level "imports": { ... } wrapper.`);
          }
        } catch (imErr) {
          issues.push(`${htmlKey}: Invalid JSON inside <script type="importmap"> (${imErr.message}).`);
        }
      }
      let inlineIdx = 0;
      for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        const attrs = m[1] || '';
        const body = m[2] || '';
        if (/\bsrc\s*=/i.test(attrs) || /type=["'](?:importmap|application\/json|text\/babel)["']/i.test(attrs)) continue;
        inlineIdx++;
        const synErr = checkJsSyntaxQuick(body, `${htmlKey} <script #${inlineIdx}>`);
        if (synErr) issues.push(synErr);
      }

      const htmlIds = new Set(Array.from(html.matchAll(/\bid=["']([A-Za-z_][\w-]*)["']/g)).map((m) => m[1]));
      const dynamicIdCreated = /createElement\s*\(|innerHTML\s*[+]?=/.test(
        names.filter((n) => /\.(?:js|mjs)$/i.test(n)).map((n) => filesMap[n] || '').join('\n')
      );
      if (htmlIds.size > 0 && !dynamicIdCreated) {
        const missingIds = new Set();
        for (const fn of names) {
          if (!/\.(?:js|mjs)$/i.test(fn)) continue;
          const jsCode = String(filesMap[fn] || '');
          for (const m of jsCode.matchAll(/document\.getElementById\(\s*["']([A-Za-z_][\w-]*)["']\s*\)/g)) {
            if (!htmlIds.has(m[1])) missingIds.add(`${fn}: #${m[1]}`);
          }
          for (const m of jsCode.matchAll(/document\.querySelector\(\s*["']#([A-Za-z_][\w-]*)["']\s*\)/g)) {
            if (!htmlIds.has(m[1])) missingIds.add(`${fn}: #${m[1]}`);
          }
        }
        if (missingIds.size > 0 && missingIds.size <= 4) {
          issues.push(`Missing DOM ID(s) in ${htmlKey}: ${Array.from(missingIds).join(', ')}`);
        }
      }

      if (prevFilesMap && changedNames.length === 1 && changedNames[0] === htmlKey) {
        const prevLinkedJs = Object.keys(prevFilesMap).filter((k) => /\.(?:js|mjs)$/i.test(k));
        if (prevLinkedJs.length > 0 && !/<script\b[^>]*src=["'](?:\.\/)?[^"']+\.m?js["']/i.test(html) && html.length > 4000) {
          issues.push(`Warning: ${htmlKey} was rewritten as a standalone inline file while ${prevLinkedJs.join(', ')} still exist in the project.`);
        }
      }
    }

    return issues.slice(0, 6);
  }

  function showPreviewRuntimeError(errText) {
    if (!dom.wbPreviewErrorBar || !dom.wbPreviewErrorMsg) return;
    dom.wbPreviewErrorMsg.textContent = String(errText || 'Runtime error detected');
    dom.wbPreviewErrorBar.classList.remove('hidden');
  }

  function hidePreviewRuntimeError() {
    if (!dom.wbPreviewErrorBar) return;
    dom.wbPreviewErrorBar.classList.add('hidden');
  }

  function extractErrorLineSnippets(errorText, filesMap) {
    const src = String(errorText || '');
    if (!src || !filesMap) return '';
    const snippets = [];
    const seen = new Set();
    for (const m of src.matchAll(/([\w./-]+\.(?:js|mjs|ts|jsx|tsx|html|css|py))(?:\s*[:(]\s*|\s+line\s+)(\d+)/gi)) {
      const rawName = m[1];
      const lineNo = parseInt(m[2], 10);
      const hit = resolveLocalProjectAsset(rawName, filesMap);
      if (!hit || !lineNo || lineNo < 1) continue;
      const key = `${hit.key}:${lineNo}`;
      if (seen.has(key) || snippets.length >= 2) continue;
      seen.add(key);
      const allLines = String(hit.value || '').replace(/\r\n/g, '\n').split('\n');
      const start = Math.max(0, lineNo - 12);
      const end = Math.min(allLines.length, lineNo + 12);
      const excerpt = allLines.slice(start, end).map((ln, idx) => {
        const n = start + idx + 1;
        const mark = n === lineNo ? '>>' : '  ';
        return `${mark} ${n}:${hashLine2(ln)}|${ln}`;
      }).join('\n');
      snippets.push(`--- CRASH CONTEXT: ${hit.key} around line ${lineNo} ---\n${excerpt}`);
    }
    return snippets.length ? '\n\n' + snippets.join('\n\n') : '';
  }

/* ========================================================================
     MESSAGES, MEDIA CARDS, MULTI-FILE PARSER & LIGHTBOX
     ======================================================================== */

  function openLightbox(src, caption = 'Image Preview', mimeType = 'image/png') {
    state.lightboxData = { src, caption, mimeType };
    dom.lightboxImg.src = src;
    dom.lightboxCaption.textContent = caption;
    dom.lightboxModal.classList.add('open');
    dom.lightboxModal.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    dom.lightboxModal.classList.remove('open');
    dom.lightboxModal.setAttribute('aria-hidden', 'true');
  }

  async function attachImageUrlToComposer(src, name = 'reference-image.png', mimeType = 'image/png') {
    try {
      let dataUrl = src;
      let resolvedMime = mimeType;
      if (!src.startsWith('data:')) {
        const res = await fetch(src);
        const blob = await res.blob();
        resolvedMime = blob.type || mimeType;
        dataUrl = await readBlobAsDataURL(blob);
      }
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
      state.attachments.push({ type: 'image', name, mimeType: resolvedMime, dataUrl, base64 });
      renderAttachmentsBar();
      closeLightbox();
      dom.promptInput.focus();
      showToast('Attached image to composer for editing / I2V!');
    } catch (_) {
      showToast('Could not attach external image directly (CORS blocked). Download and re-upload it.');
    }
  }

  /**
   * Parse AI markdown replies into project files!
   * Supports:
   *   ```html:index.html
   *   ```css title="styles.css"
   *   `app.js`: \n ```js
   *   First-line comments like // filename: app.js, # main.py, <!-- index.html -->
   */
  function matchExistingZipPath(candidate, baseFiles) {
    if (!candidate) return candidate;
    const cleaned = String(candidate).trim().replace(/^["'`]+|["'`]+$/g, '');
    if (!baseFiles) return cleaned;
    if (baseFiles[cleaned] !== undefined) return cleaned;
    const norm = cleaned.replace(/\\/g, '/').replace(/^\.\/+/, '').replace(/^\/+/, '');
    if (baseFiles[norm] !== undefined) return norm;
    const lower = norm.toLowerCase();
    const keys = Object.keys(baseFiles);
    const exactCI = keys.find((k) => k.toLowerCase() === lower);
    if (exactCI) return exactCI;
    const suffixMatches = keys.filter((k) => k.toLowerCase().endsWith('/' + lower));
    if (suffixMatches.length === 1) return suffixMatches[0];
    const baseName = lower.split('/').pop();
    const byBase = keys.filter((k) => k.toLowerCase().split('/').pop() === baseName);
    if (byBase.length === 1) return byBase[0];
    if (byBase.length > 1) {
      if (state.activeFile && byBase.includes(state.activeFile)) return state.activeFile;
      return byBase.sort((a, b) => a.length - b.length)[0];
    }
    return norm;
  }

  function extractTopLevelJsSymbols(code) {
    const syms = new Set();
    const src = String(code || '').replace(/\r\n/g, '\n');
    for (const m of src.matchAll(/^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function|class)\s+([A-Za-z_$][\w$]*)/gm)) {
      syms.add(m[1]);
    }
    for (const m of src.matchAll(/^(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/gm)) {
      syms.add(m[1]);
    }
    return syms;
  }

  function isLikelyPartialFragment(code, originalCode, filename = '', allowFullRewrite = false) {
    const clean = String(code || '').replace(/\r\n/g, '\n').trim();
    const orig = String(originalCode || '').replace(/\r\n/g, '\n').trim();
    if (!clean) return true;

    if (/(?:\/\/|#|\/\*|<!--)\s*\.{2,}\s*(?:rest of|unchanged|existing|omitted|same as|remaining|keep |earlier|other )/i.test(clean)) {
      return true;
    }

    if (!orig) return false;
    if (allowFullRewrite) return false;

    const fn = String(filename || '').toLowerCase();
    const cleanLines = clean.split('\n').length;
    const origLines = orig.split('\n').length;

    // Existing HTML file MUST NEVER be overwritten by a partial fragment missing <!DOCTYPE>/<html>...</html>
    if (/\.html?$/i.test(fn)) {
      const hasFullShell = /(?:<!doctype\s+html|<html\b)/i.test(clean) && /<\/html>/i.test(clean);
      if (!hasFullShell) return true;
      if (/<body\b/i.test(orig) && !/<body\b/i.test(clean)) return true;
      return false;
    }

    // Existing JS/TS file: block partial snippets & destructive symbol loss
    if (/\.(?:js|mjs|cjs|ts|tsx|jsx)$/i.test(fn) && origLines >= 25) {
      if (cleanLines < Math.max(15, Math.floor(origLines * 0.55))) return true;
      const origSyms = extractTopLevelJsSymbols(orig);
      if (origSyms.size >= 4) {
        const nextSyms = extractTopLevelJsSymbols(clean);
        let retained = 0;
        for (const s of origSyms) if (nextSyms.has(s)) retained++;
        if (retained / origSyms.size < 0.5) return true;
      }
      return false;
    }

    // Existing CSS file: block partial rule snippets from wiping the whole stylesheet
    if (/\.(?:css|scss)$/i.test(fn) && origLines >= 20) {
      if (cleanLines < Math.max(12, Math.floor(origLines * 0.5))) return true;
    }

    return origLines > 80 && cleanLines < 18 && clean.length < orig.length * 0.2;
  }

  /* ========================================================================
     SURGICAL PATCH ENGINE (V27):
     1. Hashline Anchors (LINE:HH|code — Oh-My-Pi style, zero old-code retyping)
     2. Fuzzy SEARCH / REPLACE (Aider/Cline 4-stage whitespace-tolerant matcher)
     3. Unified Diff Hunks (---/+++/@@)
     4. Whole-File Creation for Brand-New Files
     ======================================================================== */

  function hashLine2(line) {
    const norm = String(line || '').replace(/\s+/g, '');
    let h = 2166136261;
    const src = norm || '_blank_';
    for (let i = 0; i < src.length; i++) {
      h ^= src.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ((h ^ (h >>> 16)) & 0xff).toString(16).padStart(2, '0');
  }

  function annotateFileWithHashlines(content) {
    const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
    return lines.map((ln, idx) => `${idx + 1}:${hashLine2(ln)}|${ln}`).join('\n');
  }

  function stripLeadingHashlinePrefixes(text) {
    const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
    if (lines.length === 0) return text;
    let tagged = 0;
    let nonEmpty = 0;
    for (const ln of lines) {
      if (!ln.trim()) continue;
      nonEmpty++;
      if (/^\d+:[0-9a-f]{2}\|/i.test(ln)) tagged++;
    }
    if (nonEmpty > 0 && tagged / nonEmpty >= 0.7) {
      return lines.map((ln) => ln.replace(/^\d+:[0-9a-f]{2}\|/i, '')).join('\n');
    }
    return lines.join('\n');
  }

  function lineWindowSimilarity(aLines, bLines) {
    if (aLines.length !== bLines.length || aLines.length === 0) return 0;
    let total = 0;
    for (let i = 0; i < aLines.length; i++) {
      const a = aLines[i].trim().replace(/\s+/g, ' ');
      const b = bLines[i].trim().replace(/\s+/g, ' ');
      if (a === b) { total += 1; continue; }
      if (!a || !b) continue;
      const maxL = Math.max(a.length, b.length);
      let prefix = 0;
      while (prefix < a.length && prefix < b.length && a[prefix] === b[prefix]) prefix++;
      let suffix = 0;
      while (suffix < a.length - prefix && suffix < b.length - prefix && a[a.length - 1 - suffix] === b[b.length - 1 - suffix]) suffix++;
      total += (prefix + suffix) / maxL;
    }
    return total / aLines.length;
  }

  function reindentReplacement(origMatchedLines, searchLines, replaceLines) {
    const firstOrig = origMatchedLines.find((l) => l.trim().length > 0);
    const firstSearch = searchLines.find((l) => l.trim().length > 0);
    if (!firstOrig || !firstSearch) return replaceLines;
    const origIndent = (firstOrig.match(/^[ \t]*/) || [''])[0];
    const searchIndent = (firstSearch.match(/^[ \t]*/) || [''])[0];
    if (origIndent === searchIndent) return replaceLines;

    return replaceLines.map((ln) => {
      if (!ln.trim()) return ln;
      if (searchIndent && ln.startsWith(searchIndent)) {
        return origIndent + ln.slice(searchIndent.length);
      }
      if (!searchIndent && origIndent) {
        return origIndent + ln;
      }
      return ln;
    });
  }

  function isConflictMarkerLine(ln) {
    const s = String(ln || '');
    return (
      /^[ \t]*={4,12}[ \t]*$/.test(s) ||
      /^[ \t]*<{6,9}[ \t]*(?:SEARCH|ORIGINAL|FIND|BEFORE|HEAD)?[ \t]*>?[ \t]*$/i.test(s) ||
      /^[ \t]*>{6,9}[ \t]*(?:REPLACE|UPDATED|NEW|AFTER|END)?[ \t]*$/i.test(s)
    );
  }

  function sanitizeReplaceLines(linesArr) {
    // CRITICAL: NEVER allow stray conflict markers (=======, <<<<<<< SEARCH, >>>>>>> REPLACE)
    // or LLM truncation stubs ("// [Rest of file unchanged ...]") to leak into replaced code!
    return linesArr.filter((ln) => {
      if (isConflictMarkerLine(ln)) return false;
      if (/^[ \t]*(?:\/\/|#|\/\*|<!--)\s*\[?(?:\.\.\.\s*)?(?:rest of file|remaining (?:code|file)|unchanged below|same as before|existing code unchanged)[^\n]*$/i.test(ln)) {
        return false;
      }
      return true;
    });
  }

  function quickMatchesOriginal(origText, candidateSearch) {
    if (!origText || !candidateSearch || !candidateSearch.trim()) return false;
    if (origText.includes(candidateSearch)) return true;
    const oLines = origText.split('\n').map((l) => l.trim());
    const sLines = candidateSearch.split('\n').map((l) => l.trim());
    if (sLines.length === 0 || sLines.length > oLines.length) return false;
    for (let i = 0; i <= oLines.length - sLines.length; i++) {
      let ok = true;
      for (let j = 0; j < sLines.length; j++) {
        if (oLines[i + j] !== sLines[j]) { ok = false; break; }
      }
      if (ok) return true;
    }
    // Also check non-empty trimmed sequence
    const oNE = oLines.filter(Boolean);
    const sNE = sLines.filter(Boolean);
    if (sNE.length >= 2 && sNE.length <= oNE.length) {
      for (let i = 0; i <= oNE.length - sNE.length; i++) {
        let ok = true;
        for (let j = 0; j < sNE.length; j++) {
          if (oNE[i + j] !== sNE[j]) { ok = false; break; }
        }
        if (ok) return true;
      }
    }
    return false;
  }

  function parseSearchReplaceBlocks(rawCode, originalText = '') {
    const text = String(rawCode || '').replace(/\r\n/g, '\n');
    const origNorm = String(originalText || '').replace(/\r\n/g, '\n');
    const lines = text.split('\n');
    const rawHunks = [];

    const isSearchStart = (ln) => /^[ \t]*(?:<{4,9}|-{4,9})[ \t]*(?:SEARCH|ORIGINAL|FIND|BEFORE)?[ \t]*>?[ \t]*$/i.test(ln) &&
      (/[ \t]*(?:SEARCH|ORIGINAL|FIND|BEFORE)/i.test(ln) || /^[ \t]*<{6,9}[ \t]*$/.test(ln));
    const isDivider = (ln) => /^[ \t]*={4,12}[ \t]*$/.test(ln);
    const isReplaceEnd = (ln) => /^[ \t]*(?:>{4,9}|\+{4,9})[ \t]*(?:REPLACE|UPDATED|NEW|AFTER|END)?[ \t]*$/i.test(ln) &&
      (/[ \t]*(?:REPLACE|UPDATED|NEW|AFTER|END)/i.test(ln) || /^[ \t]*>{6,9}[ \t]*$/.test(ln));

    // Phase 1: Collect raw lines of each hunk between SEARCH start and REPLACE end
    let inHunk = false;
    let curBuf = [];
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      if (isSearchStart(ln)) {
        if (inHunk && curBuf.some(isDivider)) rawHunks.push(curBuf);
        curBuf = [];
        inHunk = true;
        continue;
      }
      if (inHunk && isReplaceEnd(ln)) {
        if (curBuf.some(isDivider)) rawHunks.push(curBuf);
        curBuf = [];
        inHunk = false;
        continue;
      }
      if (inHunk) curBuf.push(ln);
    }
    // Recover gracefully if model omitted closing >>>>>>> REPLACE directly before closing ``` fence!
    if (inHunk && curBuf.some(isDivider)) {
      while (curBuf.length > 0 && curBuf[curBuf.length - 1] === '') curBuf.pop();
      rawHunks.push(curBuf);
    }

    // Phase 2: Disambiguate dividers cleanly & sanitize REPLACE so ======= NEVER leaks into code!
    const origHasMarker = /^[ \t]*={4,12}[ \t]*$/m.test(origNorm);
    const blocks = [];

    for (const rawBuf of rawHunks) {
      // Strip trailing bare ======= lines right before >>>>>>> REPLACE (common LLM mistake!)
      let endIdx = rawBuf.length;
      while (endIdx > 0 && (isDivider(rawBuf[endIdx - 1]) || !rawBuf[endIdx - 1].trim())) {
        if (isDivider(rawBuf[endIdx - 1])) {
          // Only strip trailing divider if there is STILL another divider earlier in rawBuf!
          const earlierDiv = rawBuf.slice(0, endIdx - 1).some(isDivider);
          if (earlierDiv) { endIdx--; continue; }
          break;
        }
        // Only trim trailing blank line if directly preceded by a trailing divider
        if (endIdx >= 2 && isDivider(rawBuf[endIdx - 2]) && rawBuf.slice(0, endIdx - 2).some(isDivider)) {
          endIdx--;
          continue;
        }
        break;
      }
      const buf = rawBuf.slice(0, endIdx);

      const divIndices = [];
      for (let i = 0; i < buf.length; i++) {
        if (isDivider(buf[i])) divIndices.push(i);
      }
      if (divIndices.length === 0) continue;

      let chosenDiv = divIndices[0];
      if (divIndices.length > 1) {
        // Test every candidate divider against originalText!
        // If orig contains ======= (repairing a corrupted file), test from LAST divider backwards first
        // so the corrupted ======= stays inside SEARCH and gets cleanly removed!
        const order = origHasMarker ? [...divIndices].reverse() : [...divIndices];
        let matchedDiv = -1;
        if (origNorm) {
          for (const d of order) {
            const candSearch = stripLeadingHashlinePrefixes(buf.slice(0, d).join('\n'));
            if (quickMatchesOriginal(origNorm, candSearch)) {
              matchedDiv = d;
              break;
            }
          }
        }
        if (matchedDiv !== -1) {
          chosenDiv = matchedDiv;
        } else {
          // Fallback: if file has conflict markers use last divider, else first divider
          chosenDiv = origHasMarker ? divIndices[divIndices.length - 1] : divIndices[0];
        }
      }

      const rawSearchLines = buf.slice(0, chosenDiv).filter((l) => !/^[ \t]*(?:\[{4,}|\]{4,})[ \t]*$/.test(l));
      const rawReplaceLines = sanitizeReplaceLines(buf.slice(chosenDiv + 1)).filter((l) => !/^[ \t]*(?:\[{4,}|\]{4,})[ \t]*$/.test(l));
      const searchStr = stripLeadingHashlinePrefixes(rawSearchLines.join('\n'));
      const replaceStr = stripLeadingHashlinePrefixes(rawReplaceLines.join('\n'));

      if (searchStr.trim() || replaceStr.trim()) {
        blocks.push({ search: searchStr, replace: replaceStr });
      }
    }

    return blocks;
  }

  function validatePatchedFileSyntax(filename, origCode, nextCode) {
    const fn = String(filename || '').toLowerCase();
    const orig = String(origCode || '');
    const next = String(nextCode || '');

    // 1. NEVER allow any write/patch to introduce conflict markers into code files!
    if (/\.(?:js|mjs|cjs|ts|jsx|tsx|css|scss|html|htm|py|json|php)$/i.test(fn)) {
      const markerRe = /^[ \t]*(?:<{6,9}[ \t]*(?:SEARCH|ORIGINAL|HEAD)?|={5,12}|>{6,9}[ \t]*(?:REPLACE|UPDATED|NEW)?)[ \t]*$/gim;
      const prevCount = (orig.match(markerRe) || []).length;
      const nextCount = (next.match(markerRe) || []).length;
      if (nextCount > prevCount) {
        return `${filename}: Patch injected ${nextCount - prevCount} conflict marker line(s) (======= / <<<<<<< / >>>>>>>)`;
      }
    }

    // 2. Pre-apply syntax audit for JS, HTML, CSS, and JSON (blocks broken brand-new files AND broken patches!)
    if (/\.(?:js|mjs)$/i.test(fn)) {
      const origErr = orig.trim() ? checkJsSyntaxQuick(orig, filename) : null;
      const nextErr = checkJsSyntaxQuick(next, filename);
      if (!origErr && nextErr) return nextErr;
    } else if (/\.html?$/i.test(fn)) {
      const origErr = orig.trim() ? checkHtmlSyntaxDetailed(orig, filename) : null;
      const nextErr = checkHtmlSyntaxDetailed(next, filename);
      if (!origErr && nextErr) return nextErr;
    } else if (/\.css$/i.test(fn)) {
      const origErr = orig.trim() ? checkCssSyntaxDetailed(orig, filename) : null;
      const nextErr = checkCssSyntaxDetailed(next, filename);
      if (!origErr && nextErr) return nextErr;
    } else if (/\.(?:json|webmanifest)$/i.test(fn)) {
      try { JSON.parse(next); } catch (e) { return `${filename}: JSON SyntaxError — ${e.message}`; }
    }
    return null;
  }

  function applySearchReplaceBlocks(originalText, blocks) {
    let text = String(originalText || '').replace(/\r\n/g, '\n');
    let applied = 0;
    const failed = [];

    for (const blk of blocks) {
      const search = String(blk.search || '').replace(/\r\n/g, '\n');
      const replace = String(blk.replace || '').replace(/\r\n/g, '\n');

      // Empty SEARCH -> create/append whole file cleanly
      if (!search.trim()) {
        text = text.trim() ? `${text.trimEnd()}\n${replace}\n` : `${replace}\n`;
        applied++;
        continue;
      }

      const normCollapse = (s) => String(s || '').split('\n').map((l) => l.trim().replace(/\s+/g, ' ')).filter(Boolean).join('\n');
      const normSearchStr = normCollapse(search);
      const normReplaceStr = normCollapse(replace);

      if (normSearchStr && normSearchStr === normReplaceStr) {
        failed.push({
          searchPreview: search.split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 80) || '(no-op)',
          fullSearch: search.slice(0, 420),
          reason: 'No-op hunk: SEARCH and REPLACE are identical',
          isNoOp: true
        });
        continue;
      }

      // Prevent sequential hunks from duplicating code already produced by an earlier hunk
      if (normSearchStr && !quickMatchesOriginal(text, search) && normReplaceStr.length >= 24 && quickMatchesOriginal(text, replace)) {
        continue;
      }

      // Stage 1: Exact substring match (with multi-match ambiguity protection)
      const exactFirst = text.indexOf(search);
      if (exactFirst !== -1) {
        const exactSecond = text.indexOf(search, exactFirst + 1);
        if (exactSecond === -1) {
          text = text.slice(0, exactFirst) + replace + text.slice(exactFirst + search.length);
          applied++;
          continue;
        }
        failed.push({
          searchPreview: search.split('\n')[0].trim().slice(0, 80),
          reason: 'Ambiguous: matched multiple identical locations (include 2–3 surrounding context lines)'
        });
        continue;
      }

      const origLines = text.split('\n');
      const searchLines = search.split('\n');
      const replaceLines = replace.split('\n');
      const winLen = searchLines.length;

      if (winLen === 0 || winLen > origLines.length) {
        failed.push({
          searchPreview: searchLines[0]?.trim().slice(0, 80) || '(empty)',
          reason: 'SEARCH block not found in file'
        });
        continue;
      }

      // Stage 2: Trimmed line-by-line match (indentation-tolerant, preserves original indent!)
      const trimmedSearch = searchLines.map((l) => l.trim());
      const trimMatches = [];
      for (let i = 0; i <= origLines.length - winLen; i++) {
        let ok = true;
        for (let j = 0; j < winLen; j++) {
          if (origLines[i + j].trim() !== trimmedSearch[j]) { ok = false; break; }
        }
        if (ok) trimMatches.push(i);
      }
      if (trimMatches.length === 1) {
        const start = trimMatches[0];
        const adjusted = reindentReplacement(origLines.slice(start, start + winLen), searchLines, replaceLines);
        origLines.splice(start, winLen, ...adjusted);
        text = origLines.join('\n');
        applied++;
        continue;
      } else if (trimMatches.length > 1) {
        failed.push({
          searchPreview: trimmedSearch.find(Boolean)?.slice(0, 80) || '',
          reason: `Ambiguous: ${trimMatches.length} matching blocks found (add more context lines)`
        });
        continue;
      }

      // Stage 3: Internal-whitespace-collapsed line match (tabs/spaces/spacing tolerant)
      const normSearch = searchLines.map((l) => l.trim().replace(/\s+/g, ' '));
      const normMatches = [];
      for (let i = 0; i <= origLines.length - winLen; i++) {
        let ok = true;
        for (let j = 0; j < winLen; j++) {
          if (origLines[i + j].trim().replace(/\s+/g, ' ') !== normSearch[j]) { ok = false; break; }
        }
        if (ok) normMatches.push(i);
      }
      if (normMatches.length === 1) {
        const start = normMatches[0];
        const adjusted = reindentReplacement(origLines.slice(start, start + winLen), searchLines, replaceLines);
        origLines.splice(start, winLen, ...adjusted);
        text = origLines.join('\n');
        applied++;
        continue;
      } else if (normMatches.length > 1) {
        failed.push({
          searchPreview: normSearch.find(Boolean)?.slice(0, 80) || '',
          reason: `Ambiguous: ${normMatches.length} whitespace-normalized matches found`
        });
        continue;
      }

      // Stage 4: High-similarity window match (>= 0.88) with matching first & last boundary anchors
      if (winLen >= 3) {
        const firstAnchor = trimmedSearch[0];
        const lastAnchor = trimmedSearch[winLen - 1];
        let bestIdx = -1;
        let bestScore = 0;
        let secondScore = 0;
        for (let i = 0; i <= origLines.length - winLen; i++) {
          if (origLines[i].trim() !== firstAnchor || origLines[i + winLen - 1].trim() !== lastAnchor) continue;
          const sc = lineWindowSimilarity(origLines.slice(i, i + winLen), searchLines);
          if (sc > bestScore) {
            secondScore = bestScore;
            bestScore = sc;
            bestIdx = i;
          } else if (sc > secondScore) {
            secondScore = sc;
          }
        }
        if (bestIdx !== -1 && bestScore >= 0.88 && (bestScore - secondScore) >= 0.08) {
          const adjusted = reindentReplacement(origLines.slice(bestIdx, bestIdx + winLen), searchLines, replaceLines);
          origLines.splice(bestIdx, winLen, ...adjusted);
          text = origLines.join('\n');
          applied++;
          continue;
        }
      }

      // Stage 5: Blank-line-tolerant trimmed matcher (handles 1-2 extra/missing blank lines in long SEARCH blocks!)
      const searchNonEmpty = searchLines.map((l) => l.trim().replace(/\s+/g, ' ')).filter(Boolean);
      if (searchNonEmpty.length >= 2) {
        const origNonEmpty = [];
        for (let i = 0; i < origLines.length; i++) {
          const norm = origLines[i].trim().replace(/\s+/g, ' ');
          if (norm) origNonEmpty.push({ idx: i, norm });
        }
        const neLen = searchNonEmpty.length;
        const neMatches = [];
        for (let i = 0; i <= origNonEmpty.length - neLen; i++) {
          let ok = true;
          for (let j = 0; j < neLen; j++) {
            if (origNonEmpty[i + j].norm !== searchNonEmpty[j]) { ok = false; break; }
          }
          if (ok) {
            neMatches.push({ start: origNonEmpty[i].idx, end: origNonEmpty[i + neLen - 1].idx });
          }
        }
        if (neMatches.length === 1) {
          const { start, end } = neMatches[0];
          const spanLen = end - start + 1;
          const adjusted = reindentReplacement(origLines.slice(start, end + 1), searchLines, replaceLines);
          origLines.splice(start, spanLen, ...adjusted);
          text = origLines.join('\n');
          applied++;
          continue;
        }

        // Stage 6: Boundary-anchored fuzzy span for long blocks (6+ non-empty lines)
        // Matches when first 2 & last 2 non-empty lines uniquely bracket a span with >= 0.82 line overlap!
        if (neLen >= 6) {
          const f0 = searchNonEmpty[0], f1 = searchNonEmpty[1];
          const l1 = searchNonEmpty[neLen - 2], l0 = searchNonEmpty[neLen - 1];
          const searchSet = new Set(searchNonEmpty);
          const candidates = [];
          for (let i = 0; i < origNonEmpty.length - 3; i++) {
            if (origNonEmpty[i].norm !== f0 || origNonEmpty[i + 1].norm !== f1) continue;
            const minEnd = i + Math.max(4, Math.floor(neLen * 0.72)) - 1;
            const maxEnd = Math.min(origNonEmpty.length - 1, i + Math.ceil(neLen * 1.32) - 1);
            for (let k = minEnd; k <= maxEnd; k++) {
              if (k >= 1 && origNonEmpty[k - 1].norm === l1 && origNonEmpty[k].norm === l0) {
                let overlap = 0;
                for (let p = i; p <= k; p++) {
                  if (searchSet.has(origNonEmpty[p].norm)) overlap++;
                }
                const ratio = overlap / Math.max(neLen, k - i + 1);
                if (ratio >= 0.82) {
                  candidates.push({ start: origNonEmpty[i].idx, end: origNonEmpty[k].idx, ratio });
                }
              }
            }
          }
          candidates.sort((a, b) => b.ratio - a.ratio);
          if (candidates.length === 1 || (candidates.length > 1 && candidates[0].ratio - candidates[1].ratio >= 0.08)) {
            const { start, end } = candidates[0];
            const spanLen = end - start + 1;
            const adjusted = reindentReplacement(origLines.slice(start, end + 1), searchLines, replaceLines);
            origLines.splice(start, spanLen, ...adjusted);
            text = origLines.join('\n');
            applied++;
            continue;
          }
        }
      }

      failed.push({
        searchPreview: (trimmedSearch.find(Boolean) || '').slice(0, 80),
        fullSearch: search.slice(0, 420),
        reason: 'Could not find matching lines in current file'
      });
    }

    return { content: text, applied, failed };
  }

  function resolveHashlineAnchor(lines, lineNum, expectedHash) {
    const hash = String(expectedHash || '').toLowerCase();
    const targetIdx = Math.max(0, Math.min(lines.length - 1, lineNum - 1));
    if (lines[targetIdx] !== undefined && hashLine2(lines[targetIdx]) === hash) {
      return targetIdx;
    }
    // Line-drift fallback: search outward up to +/- 30 lines for unique hash match
    const maxRadius = Math.min(30, lines.length);
    for (let d = 1; d <= maxRadius; d++) {
      const up = targetIdx - d;
      const dn = targetIdx + d;
      const upMatch = up >= 0 && hashLine2(lines[up]) === hash;
      const dnMatch = dn < lines.length && hashLine2(lines[dn]) === hash;
      if (upMatch && !dnMatch) return up;
      if (dnMatch && !upMatch) return dn;
      if (upMatch && dnMatch) return -2;
    }
    return -1;
  }

  function applyHashlineOps(originalText, opsCode) {
    const lines = String(originalText || '').replace(/\r\n/g, '\n').split('\n');
    const raw = String(opsCode || '').replace(/\r\n/g, '\n');
    const resolvedOps = [];
    const failed = [];

    const rawLines = raw.split('\n');
    const isPatchOpStart = (ln) => /^[ \t]*<<<[ \t]*(REPLACE|INSERT_AFTER|INSERT_BEFORE|DELETE)\b/i.test(ln);
    const isPatchCloser = (ln) => /^[ \t]*(?:>{3,5}|}{3,5})[ \t]*$/.test(ln);
    let i = 0;
    while (i < rawLines.length) {
      // Tolerate both standard `<<< REPLACE 78:97..93:a4` AND model typo `<<< REPLACE 78:97| function ...`
      const hdr = rawLines[i].match(/^[ \t]*<<<[ \t]*(REPLACE|INSERT_AFTER|INSERT_BEFORE|DELETE)[ \t]+(?:(?:start(?:line)?|lines?|L)[:=\s]*)?(\d+)(?::([0-9a-f]{2}))?(?:[ \t]*(?:\.\.|-|–|to)[ \t]*(?:(?:end(?:line)?|lines?|L)[:=\s]*)?(\d+)(?::([0-9a-f]{2}))?)?[ \t]*(>>>)?(?:[ \t]*\|.*)?[ \t]*$/i);
      if (!hdr) { i++; continue; }
      const verb = hdr[1].toUpperCase();
      const startLine = parseInt(hdr[2], 10);
      let startHash = (hdr[3] || '').toLowerCase();
      let endLine = hdr[4] ? parseInt(hdr[4], 10) : startLine;
      let endHash = (hdr[5] || '').toLowerCase();
      const selfClosed = Boolean(hdr[6]);
      const pastedAnnotatedOnHeader = /\|/.test(rawLines[i]);

      // Auto-heal Gemma/Qwen typo where model repeats line number as hash (e.g. `78:78..93:93` or `75:75..99:99`)
      if (startHash && parseInt(startHash, 10) === startLine) startHash = '';
      if (endHash && parseInt(endHash, 10) === endLine) endHash = '';

      let bodyLines = [];
      i++;
      if (!selfClosed) {
        if (pastedAnnotatedOnHeader) {
          // Model pasted old annotated lines directly after `<<< REPLACE 78:97|...` then put `>>>>` or `=======` before the new code!
          let lastAnnotatedLine = startLine;
          while (i < rawLines.length && !isPatchCloser(rawLines[i]) && !/^[ \t]*={4,12}[ \t]*$/.test(rawLines[i]) && !isPatchOpStart(rawLines[i])) {
            const am = rawLines[i].match(/^[ \t]*(\d+):[0-9a-f]{2}\|/i);
            if (am) lastAnnotatedLine = Math.max(lastAnnotatedLine, parseInt(am[1], 10));
            i++;
          }
          if (!hdr[4] && lastAnnotatedLine >= startLine) endLine = lastAnnotatedLine;
          if (i < rawLines.length && (isPatchCloser(rawLines[i]) || /^[ \t]*={4,12}[ \t]*$/.test(rawLines[i]))) i++;
          while (i < rawLines.length && !isPatchCloser(rawLines[i]) && !isPatchOpStart(rawLines[i])) {
            bodyLines.push(rawLines[i]);
            i++;
          }
          if (i < rawLines.length && isPatchCloser(rawLines[i])) i++;
        } else {
          while (i < rawLines.length && !isPatchCloser(rawLines[i]) && !isPatchOpStart(rawLines[i])) {
            bodyLines.push(rawLines[i]);
            i++;
          }
          if (i < rawLines.length && isPatchCloser(rawLines[i])) i++;
        }
      }

      const clampedStart = (!startHash && startLine === lines.length + 1 && lines.length > 0) ? lines.length : startLine;
      let sIdx = startHash
        ? resolveHashlineAnchor(lines, startLine, startHash)
        : (clampedStart >= 1 && clampedStart <= lines.length ? clampedStart - 1 : -1);
      // Graceful fallback: if hash didn't match due to 1-2 char model typo, still accept exact line index when in range
      if (sIdx === -1 && startHash && startLine >= 1 && startLine <= lines.length) {
        sIdx = startLine - 1;
      }
      if (sIdx < 0) {
        failed.push({
          searchPreview: `${verb} ${startLine}${startHash ? ':' + startHash : ''}`,
          reason: sIdx === -2
            ? 'Ambiguous drifted hash anchor'
            : (startHash ? `Hash mismatch at line ${startLine}:${startHash} (stale anchor)` : `Line ${startLine} out of range (file has ${lines.length} lines)`)
        });
        continue;
      }
      let eIdx = sIdx;
      if (hdr[4] || (pastedAnnotatedOnHeader && endLine > startLine)) {
        const clampedEnd = (!endHash && endLine === lines.length + 1 && lines.length > 0) ? lines.length : endLine;
        eIdx = endHash
          ? resolveHashlineAnchor(lines, endLine, endHash)
          : (clampedEnd >= clampedStart && clampedEnd <= lines.length ? clampedEnd - 1 : -1);
        if (eIdx === -1 && endHash && endLine >= startLine && endLine <= lines.length) {
          eIdx = endLine - 1;
        }
        if (eIdx < 0 || eIdx < sIdx) {
          failed.push({
            searchPreview: `${verb} ${startLine}${startHash ? ':' + startHash : ''}..${endLine}${endHash ? ':' + endHash : ''}`,
            reason: endHash
              ? `End hash mismatch at line ${endLine}:${endHash}`
              : `End line ${endLine} out of range (file has ${lines.length} lines)`
          });
          continue;
        }
      }

      const cleanBody = sanitizeReplaceLines(stripLeadingHashlinePrefixes(bodyLines.join('\n')).split('\n'));
      resolvedOps.push({
        verb,
        startIdx: sIdx,
        endIdx: eIdx,
        newLines: bodyLines.length === 0 ? [] : cleanBody
      });
    }

    // Apply bottom-to-top so earlier edits never shift indices of later edits!
    resolvedOps.sort((a, b) => b.startIdx - a.startIdx);
    let applied = 0;
    for (const op of resolvedOps) {
      if (op.verb === 'REPLACE') {
        lines.splice(op.startIdx, op.endIdx - op.startIdx + 1, ...op.newLines);
        applied++;
      } else if (op.verb === 'DELETE') {
        lines.splice(op.startIdx, op.endIdx - op.startIdx + 1);
        applied++;
      } else if (op.verb === 'INSERT_AFTER') {
        lines.splice(op.startIdx + 1, 0, ...op.newLines);
        applied++;
      } else if (op.verb === 'INSERT_BEFORE') {
        lines.splice(op.startIdx, 0, ...op.newLines);
        applied++;
      }
    }

    return { content: lines.join('\n'), applied, failed };
  }

  function parseUnifiedDiffByFile(diffText, activeBase) {
    const lines = String(diffText || '').replace(/\r\n/g, '\n').split('\n');
    const fileHunks = new Map();
    let currentFile = '';
    let inHunk = false;
    let searchBuf = [];
    let replaceBuf = [];

    const flushHunk = () => {
      if (currentFile && (searchBuf.length > 0 || replaceBuf.length > 0)) {
        if (!fileHunks.has(currentFile)) fileHunks.set(currentFile, []);
        fileHunks.get(currentFile).push({ search: searchBuf.join('\n'), replace: replaceBuf.join('\n') });
      }
      searchBuf = [];
      replaceBuf = [];
    };

    for (const ln of lines) {
      const plusFile = ln.match(/^\+\+\+\s+(?:b\/)?([^\t\n]+)/);
      if (plusFile) {
        flushHunk();
        inHunk = false;
        const rawFn = plusFile[1].trim();
        if (rawFn && rawFn !== '/dev/null') {
          currentFile = matchExistingZipPath(rawFn.replace(/^\/+/, ''), activeBase);
        }
        continue;
      }
      if (ln.startsWith('--- ')) { flushHunk(); inHunk = false; continue; }
      if (ln.startsWith('@@')) { flushHunk(); inHunk = true; continue; }
      if (!inHunk) continue;
      if (ln.startsWith('\\ No newline')) continue;
      if (ln.startsWith('-')) {
        searchBuf.push(ln.slice(1));
      } else if (ln.startsWith('+')) {
        replaceBuf.push(ln.slice(1));
      } else if (ln.startsWith(' ')) {
        searchBuf.push(ln.slice(1));
        replaceBuf.push(ln.slice(1));
      } else {
        searchBuf.push(ln);
        replaceBuf.push(ln);
      }
    }
    flushHunk();
    return fileHunks;
  }

  function extractProjectUpdatesFromMarkdown(markdown, baseFiles = null) {
    const files = {};
    const patchedFiles = new Set();
    const failedDetails = [];
    let totalEdits = 0;
    let failedEdits = 0;
    let patchChars = 0;
    let fullChars = 0;

    const activeBase = baseFiles || state.lastUploadedZip?.files || (state.settings.devMode ? state.projectFiles : null);
    const text = String(markdown || '').replace(/\r\n/g, '\n');
    const fenceRe = /(?:(?:^|\n)[ \t]*(?:#{1,4}\s*|(?:\*\*|`)?)((?:[\w./-]+\.(?:html|htm|css|scss|sass|less|js|mjs|cjs|ts|tsx|jsx|py|pyw|php|json|webmanifest|cpp|cc|c|h|hpp|cs|sh|bash|ps1|bat|md|txt|sql|yaml|yml|toml|svg|xml|csv|env|ini|conf|vue|svelte|go|rs|java|kt|swift|dart|rb|lua|r)|Dockerfile|Makefile|requirements\.txt|package\.json|\.(?:htaccess|env|gitignore)))(?:`|\*\*)?:?\s*\n)?[ \t]*(?:`{3,}|~{3,})[ \t]*([^\n]*)\n([\s\S]*?)(?:\n[ \t]*(?:`{3,}|~{3,})[ \t]*(?=\n|$)|```)/gi;
    let m;
    let lastPatchedFilename = '';

    const getWorkingContent = (fname) => {
      if (files[fname] !== undefined) return files[fname];
      if (activeBase && activeBase[fname] !== undefined) return activeBase[fname];
      if (state.projectFiles && state.projectFiles[fname] !== undefined) return state.projectFiles[fname];
      return '';
    };

    while ((m = fenceRe.exec(text)) !== null) {
      const headingFile = (m[1] || '').trim();
      const info = (m[2] || '').trim();
      const code = m[3] || '';
      if (!code.trim()) continue;

      const lang = info.split(/[\s:]+/)[0].toLowerCase();

      // Only skip explicit standalone "Before:" / "Old code:" / "Original code:" comparison labels —
      // NEVER skip a fixed file just because the AI wrote "Fixed the broken/buggy collision in app.js:"!
      const beforeCtx = text.slice(Math.max(0, m.index - 170), m.index);
      const immLine = (beforeCtx.split('\n').map((l) => l.trim()).filter(Boolean).pop() || '');
      if (
        /^(?:#{1,4}\s*)?(?:\*\*|`)?(?:before|old code|original code|buggy code|current code|previously)(?:\*\*|`)?\s*:?\s*$/i.test(immLine) &&
        !/\b(fix|fixed|after|updated|new|replace|working|corrected|complete)\b/i.test(immLine)
      ) {
        continue;
      }

      // Extract filename from fence info, heading, or first-line comment
      let filename = '';
      const infoFileMatch =
        info.match(/(?:^|[\s:])(?:file(?:name)?=|title=|path=)?["']?((?:[\w./-]+\.[a-z0-9]{1,14})|(?:\.[a-z0-9_-]{2,14}))["']?(?=\s|$)/i);
      if (infoFileMatch) filename = infoFileMatch[1];
      if (!filename && headingFile) filename = headingFile;
      if (!filename) {
        const firstLine = code.split('\n')[0].trim();
        const cmtMatch = firstLine.match(/^(?:\/\/|#|\/\*|<!--)\s*(?:file(?:name)?:?\s*)?((?:[\w./-]+\.[a-z0-9]{1,14})|(?:\.[a-z0-9_-]{2,14}))\s*(?:\*\/|-->)?$/i);
        if (cmtMatch) filename = cmtMatch[1];
      }
      if (!filename) {
        // Fallback: inspect the last 2 non-empty lines directly before the fence (e.g. "### Updated `game.js`:" or "**Fix in styles.css:**")
        const prevLines = beforeCtx.split('\n').map((l) => l.trim()).filter(Boolean).slice(-2).reverse();
        const pathInLineRe = /`?((?:[\w./-]+\.(?:html|htm|css|scss|sass|less|js|mjs|cjs|ts|tsx|jsx|py|pyw|php|json|webmanifest|cpp|cc|c|h|hpp|cs|sh|bash|ps1|bat|md|txt|sql|yaml|yml|toml|svg|xml|csv|env|ini|conf|vue|svelte|go|rs|java|kt|swift|dart|rb|lua|r)|Dockerfile|Makefile|requirements\.txt|package\.json|\.(?:htaccess|env|gitignore)))`?/gi;
        for (const pl of prevLines) {
          const matches = Array.from(pl.matchAll(pathInLineRe)).map((x) => x[1]);
          if (matches.length === 1) {
            filename = matches[0];
            break;
          } else if (matches.length > 1 && activeBase) {
            const matchedExisting = matches.find((cand) => activeBase[matchExistingZipPath(cand, activeBase)] !== undefined);
            if (matchedExisting) {
              filename = matchedExisting;
              break;
            }
          }
        }
      }

      // --- MODE A: SURGICAL SEARCH / REPLACE BLOCKS ---
      const prelimSrBlocks = parseSearchReplaceBlocks(code);
      if (prelimSrBlocks.length > 0) {
        if (!filename) {
          const firstNonEmpty = code.split('\n').find((l) => l.trim()) || '';
          const fencedPath = firstNonEmpty.trim().match(/^(?:(?:\/\/|#|<!--)\s*)?((?:[\w./-]+\.[a-z0-9]{1,14})|(?:\.[a-z0-9_-]{2,14}))(?:\s*-->)?$/i);
          if (fencedPath) filename = fencedPath[1];
        }
        // Auto-locate target file if model omitted :filename on the edit fence!
        // Searches BOTH in-flight patched files AND activeBase using trimmed lines, then falls back to lastPatchedFilename!
        if (!filename) {
          const candidateMap = { ...(activeBase || {}), ...files };
          const probes = (prelimSrBlocks[0].search || '')
            .split('\n')
            .map((l) => l.trim())
            .filter((l) => l.length >= 8)
            .slice(0, 4);
          for (const probe of probes) {
            const hits = Object.keys(candidateMap).filter((k) => {
              const raw = String(candidateMap[k] || '');
              return raw.includes(probe) || raw.split('\n').some((ln) => ln.trim() === probe);
            });
            if (hits.length === 1) { filename = hits[0]; break; }
          }
          if (!filename && lastPatchedFilename && candidateMap[lastPatchedFilename] !== undefined) {
            filename = lastPatchedFilename;
          }
          if (!filename && state.activeFile && candidateMap[state.activeFile] !== undefined) {
            filename = state.activeFile;
          }
        }
        if (!filename) continue;
        filename = matchExistingZipPath(filename.replace(/\\/g, '/').replace(/^\.\/+/, '').replace(/^\/+/, ''), activeBase);
        lastPatchedFilename = filename;
        const orig = getWorkingContent(filename);
        const origNormCmp = String(orig || '').replace(/\r\n/g, '\n').trimEnd() + '\n';
        // Re-parse with exact live file `orig` so multi-divider blocks (e.g. fixing ======= markers) split cleanly!
        const srBlocks = parseSearchReplaceBlocks(code, orig);
        const res = applySearchReplaceBlocks(orig, srBlocks);
        const candidateCode = res.content.trimEnd() + '\n';
        const syntaxErr = res.applied > 0 ? validatePatchedFileSyntax(filename, orig, candidateCode) : null;
        if (syntaxErr && srBlocks.length > 1) {
          // Per-hunk atomic recovery: commit every valid hunk individually & roll back ONLY the single broken hunk!
          let curText = orig;
          let hunkApplied = 0;
          for (const blk of srBlocks) {
            const singleRes = applySearchReplaceBlocks(curText, [blk]);
            if (singleRes.applied > 0) {
              const stepCandidate = singleRes.content.trimEnd() + '\n';
              const stepErr = validatePatchedFileSyntax(filename, curText, stepCandidate);
              if (stepErr) {
                failedEdits += 1;
                failedDetails.push({
                  file: filename,
                  searchPreview: (blk.search || '').split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 80) || filename,
                  fullSearch: (blk.search || '').slice(0, 420),
                  reason: `${stepErr} — rolled back safely`
                });
              } else if (stepCandidate !== (String(curText || '').replace(/\r\n/g, '\n').trimEnd() + '\n')) {
                curText = stepCandidate;
                hunkApplied++;
              }
            } else {
              failedEdits += singleRes.failed.length;
              singleRes.failed.forEach((f) => failedDetails.push({ file: filename, ...f }));
            }
          }
          totalEdits += hunkApplied;
          if (hunkApplied > 0) {
            files[filename] = curText;
            patchedFiles.add(filename);
            patchChars += code.length;
            fullChars += Math.max(orig.length, files[filename].length);
          }
        } else if (syntaxErr) {
          failedEdits += Math.max(1, res.applied + res.failed.length);
          failedDetails.push({
            file: filename,
            searchPreview: (srBlocks[0]?.search || '').split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 80) || filename,
            fullSearch: (srBlocks[0]?.search || '').slice(0, 420),
            reason: `${syntaxErr} — rolled back safely`
          });
        } else {
          failedEdits += res.failed.length;
          res.failed.forEach((f) => failedDetails.push({ file: filename, ...f }));
          if (res.applied > 0 && candidateCode !== origNormCmp) {
            totalEdits += res.applied;
            files[filename] = candidateCode;
            patchedFiles.add(filename);
            patchChars += code.length;
            fullChars += Math.max(orig.length, files[filename].length);
          } else if (res.applied > 0 && candidateCode === origNormCmp && res.failed.length === 0) {
            failedEdits += 1;
            failedDetails.push({
              file: filename,
              searchPreview: (srBlocks[0]?.search || '').split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 80) || filename,
              fullSearch: (srBlocks[0]?.search || '').slice(0, 420),
              reason: 'No-op edit: replacement code was identical to existing file',
              isNoOp: true
            });
          }
        }
        continue;
      }

      // --- MODE B: HASHLINE ANCHOR EDITS (<<< REPLACE / INSERT_AFTER / INSERT_BEFORE / DELETE) ---
      if (/^[ \t]*<<<[ \t]*(?:REPLACE|INSERT_AFTER|INSERT_BEFORE|DELETE)[ \t]+(?:(?:start(?:line)?|lines?|L)[:=\s]*)?\d+(?::[0-9a-f]{2})?/im.test(code)) {
        if (!filename) {
          const candidateMap = { ...(activeBase || {}), ...files };
          filename = lastPatchedFilename || state.activeFile || Object.keys(candidateMap).find((k) => /\.(?:js|mjs|ts|jsx|tsx|html|css|py)$/i.test(k)) || '';
        }
        if (!filename) continue;
        filename = matchExistingZipPath(filename.replace(/\\/g, '/').replace(/^\.\/+/, '').replace(/^\/+/, ''), activeBase);
        lastPatchedFilename = filename;
        const orig = getWorkingContent(filename);
        const origNormCmp = String(orig || '').replace(/\r\n/g, '\n').trimEnd() + '\n';
        const res = applyHashlineOps(orig, code);
        const candidateCode = res.content.trimEnd() + '\n';
        const syntaxErr = res.applied > 0 ? validatePatchedFileSyntax(filename, orig, candidateCode) : null;
        if (syntaxErr) {
          failedEdits += Math.max(1, res.applied + res.failed.length);
          failedDetails.push({
            file: filename,
            searchPreview: code.split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 80) || filename,
            fullSearch: code.slice(0, 320),
            reason: `${syntaxErr} — rolled back safely`
          });
        } else {
          failedEdits += res.failed.length;
          res.failed.forEach((f) => failedDetails.push({ file: filename, ...f }));
          if (res.applied > 0 && candidateCode !== origNormCmp) {
            totalEdits += res.applied;
            files[filename] = candidateCode;
            patchedFiles.add(filename);
            patchChars += code.length;
            fullChars += Math.max(orig.length, files[filename].length);
          } else if (res.applied > 0 && candidateCode === origNormCmp && res.failed.length === 0) {
            failedEdits += 1;
            failedDetails.push({
              file: filename,
              searchPreview: code.split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 80) || filename,
              fullSearch: code.slice(0, 320),
              reason: 'No-op edit: Hashline replacement was identical to existing file',
              isNoOp: true
            });
          }
        }
        continue;
      }

      // --- MODE C: UNIFIED DIFF BLOCKS (```diff / ```patch) ---
      if (lang === 'diff' || lang === 'patch') {
        const diffMap = parseUnifiedDiffByFile(code, activeBase);
        if (diffMap.size === 0 && filename && /^[ \t]*@@/m.test(code)) {
          const singleFn = matchExistingZipPath(filename.replace(/\\/g, '/').replace(/^\.\/+/, '').replace(/^\/+/, ''), activeBase);
          const wrapped = `--- a/${singleFn}\n+++ b/${singleFn}\n${code}`;
          for (const [k, v] of parseUnifiedDiffByFile(wrapped, activeBase).entries()) diffMap.set(k, v);
        }
        for (const [dfName, hunks] of diffMap.entries()) {
          const orig = getWorkingContent(dfName);
          const origNormCmp = String(orig || '').replace(/\r\n/g, '\n').trimEnd() + '\n';
          const res = applySearchReplaceBlocks(orig, hunks);
          const candidateCode = res.content.trimEnd() + '\n';
          const syntaxErr = res.applied > 0 ? validatePatchedFileSyntax(dfName, orig, candidateCode) : null;
          if (syntaxErr) {
            failedEdits += Math.max(1, res.applied + res.failed.length);
            failedDetails.push({ file: dfName, searchPreview: dfName, reason: `${syntaxErr} — rolled back safely` });
          } else {
            failedEdits += res.failed.length;
            res.failed.forEach((f) => failedDetails.push({ file: dfName, ...f }));
            if (res.applied > 0 && candidateCode !== origNormCmp) {
              totalEdits += res.applied;
              files[dfName] = candidateCode;
              patchedFiles.add(dfName);
              patchChars += code.length;
              fullChars += Math.max(orig.length, files[dfName].length);
            }
          }
        }
        if (diffMap.size === 0 && (lang === 'patch' || lang === 'diff')) {
          const targetFn = matchExistingZipPath(
            (filename || lastPatchedFilename || state.activeFile || Object.keys(activeBase || {}).find((k) => /\.(?:js|mjs|ts|jsx|tsx|html|css|py)$/i.test(k)) || 'app.js')
              .replace(/\\/g, '/').replace(/^\.\/+/g, '').replace(/^\/+/g, ''),
            activeBase
          );
          failedEdits += 1;
          failedDetails.push({
            file: targetFn,
            searchPreview: code.split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 80) || '(empty patch block)',
            fullSearch: code.slice(0, 240),
            reason: 'Malformed patch block (expected <<< REPLACE 42:a1..50:b2 or unified diff)'
          });
        }
        continue;
      }

      // --- GUARD: MALFORMED OR PLACEHOLDER ```edit / ```patch FENCE (NEVER SILENTLY DROP!) ---
      const isExplicitEditFence = lang === 'edit' || /^edit(?::|\s|$)/i.test(info);
      const looksCompactedPlaceholder = /\[(?:Earlier|Previous turn)[^\]]*compacted|already applied\s*—\s*read ONLY/i.test(code);
      if (isExplicitEditFence || looksCompactedPlaceholder) {
        const targetFn = matchExistingZipPath(
          (filename || lastPatchedFilename || state.activeFile || Object.keys(activeBase || {}).find((k) => /\.(?:js|mjs|ts|jsx|tsx|html|css|py)$/i.test(k)) || 'app.js')
            .replace(/\\/g, '/').replace(/^\.\/+/, '').replace(/^\/+/, ''),
          activeBase
        );
        failedEdits += 1;
        failedDetails.push({
          file: targetFn,
          searchPreview: code.split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 80) || '(empty edit block)',
          fullSearch: code.slice(0, 240),
          reason: looksCompactedPlaceholder
            ? 'Model echoed a compacted history placeholder instead of real SEARCH/REPLACE code'
            : 'Malformed edit block (missing <<<<<<< SEARCH / ======= / >>>>>>> REPLACE markers)'
        });
        continue;
      }

      // --- MODE D: COMPLETE WHOLE FILE ---
      if (!filename) {
        const lineCount = code.split('\n').length;
        const hasBase = Boolean(activeBase && Object.keys(activeBase).length > 0);
        const baseKeys = hasBase ? Object.keys(activeBase) : [];
        const pickSingleOrDefault = (extRe, fallback) => {
          if (!hasBase) return fallback;
          const matches = baseKeys.filter((k) => extRe.test(k));
          if (matches.length === 1) return matches[0];
          if (matches.includes(fallback)) return fallback;
          if (state.activeFile && extRe.test(state.activeFile) && matches.includes(state.activeFile)) return state.activeFile;
          return matches[0] || fallback;
        };

        if ((lang === 'html' || lang === 'htm') && /<!doctype|<html\b|<body\b|<canvas\b|<div\b/i.test(code)) {
          filename = pickSingleOrDefault(/\.html?$/i, 'index.html');
        } else if (lang === 'css' && lineCount >= (hasBase ? 8 : 4)) {
          filename = pickSingleOrDefault(/\.css$/i, 'styles.css');
        } else if ((lang === 'jsx' || lang === 'react') && lineCount >= (hasBase ? 10 : 5)) {
          filename = pickSingleOrDefault(/\.jsx$/i, 'App.jsx');
        } else if (lang === 'tsx' && lineCount >= (hasBase ? 10 : 5)) {
          filename = pickSingleOrDefault(/\.tsx$/i, 'App.tsx');
        } else if ((lang === 'typescript' || lang === 'ts') && lineCount >= (hasBase ? 10 : 5)) {
          filename = pickSingleOrDefault(/\.ts$/i, 'app.ts');
        } else if ((lang === 'javascript' || lang === 'js' || lang === 'mjs') && lineCount >= (hasBase ? 12 : 5)) {
          filename = pickSingleOrDefault(/\.(?:js|mjs)$/i, 'app.js');
        } else if ((lang === 'python' || lang === 'py') && lineCount >= (hasBase ? 6 : 4)) {
          filename = pickSingleOrDefault(/\.py$/i, 'main.py');
        } else if (lang === 'svg' && /<svg\b/i.test(code)) {
          filename = pickSingleOrDefault(/\.svg$/i, 'icon.svg');
        } else {
          continue;
        }
      }

      filename = filename.replace(/\\/g, '/').replace(/^\.\/+/, '').replace(/^\/+/, '');
      filename = matchExistingZipPath(filename, activeBase);

      const isStarterBase = activeBase ? isDefaultStarterTemplate(activeBase) : false;
      const prevExistingSrc = activeBase && activeBase[filename] !== undefined ? String(activeBase[filename] || '') : '';
      const existingFileIsCorrupted = Boolean(
        prevExistingSrc &&
        (
          (/^[ \t]*(?:<{6,9}[ \t]*(?:SEARCH|ORIGINAL|HEAD)?|={5,12}|>{6,9}[ \t]*(?:REPLACE|UPDATED|NEW)?)[ \t]*$/im.test(prevExistingSrc)) ||
          (/\.(?:js|mjs)$/i.test(filename) && checkJsSyntaxQuick(prevExistingSrc, filename) !== null)
        )
      );
      const allowCorruptedCleanRewrite = existingFileIsCorrupted && code.split('\n').length >= 35;
      if (activeBase && activeBase[filename] !== undefined && !isStarterBase && !allowCorruptedCleanRewrite && isLikelyPartialFragment(code, activeBase[filename], filename, false)) {
        failedEdits += 1;
        failedDetails.push({
          file: filename,
          searchPreview: code.split('\n').map((l) => l.trim()).find(Boolean)?.slice(0, 80) || filename,
          fullSearch: code.slice(0, 420),
          reason: `Blocked partial overwrite of existing ${filename} — use \`\`\`edit:${filename} SEARCH/REPLACE or output the complete file`
        });
        continue;
      }

      const cleanedLines = sanitizeReplaceLines(stripLeadingHashlinePrefixes(code).split('\n'));
      const cleanedCode = cleanedLines.join('\n').trimEnd() + '\n';
      const prevFull = getWorkingContent(filename);
      const fullSynErr = validatePatchedFileSyntax(filename, prevFull, cleanedCode);
      if (fullSynErr) {
        failedEdits += 1;
        failedDetails.push({ file: filename, searchPreview: filename, reason: `${fullSynErr} — rolled back safely` });
        continue;
      }
      if (files[filename] !== undefined && cleanedCode.length < files[filename].length * 0.8) {
        continue;
      }
      files[filename] = cleanedCode;
    }

    // --- MODE E: UNFENCED LOOSE PATCH FALLBACK (if model forgot ``` backticks around SEARCH/REPLACE or <<< REPLACE!) ---
    if (Object.keys(files).length === 0 && failedDetails.length === 0 && activeBase && Object.keys(activeBase).length > 0) {
      const unfenced = text.replace(/```[\s\S]*?```/g, '');
      const hasLooseSR = /^[ \t]*<{6,9}[ \t]*(?:SEARCH|ORIGINAL|FIND|BEFORE)?[ \t]*$/im.test(unfenced) && /^[ \t]*={5,12}[ \t]*$/m.test(unfenced);
      const hasLooseHL = /^[ \t]*<<<[ \t]*(?:REPLACE|INSERT_AFTER|INSERT_BEFORE|DELETE)[ \t]+(?:(?:start(?:line)?|lines?|L)[:=\s]*)?\d+(?::[0-9a-f]{2})?/im.test(unfenced);
      if (hasLooseSR || hasLooseHL) {
        const candidateKeys = Object.keys(activeBase);
        const mentionedFn = candidateKeys.find((k) => unfenced.toLowerCase().includes(k.toLowerCase()))
          || state.activeFile
          || candidateKeys.find((k) => /\.(?:js|mjs|ts|jsx|tsx|html|css|py)$/i.test(k))
          || candidateKeys[0];
        if (mentionedFn) {
          const orig = getWorkingContent(mentionedFn);
          const origNormCmp = String(orig || '').replace(/\r\n/g, '\n').trimEnd() + '\n';
          const res = hasLooseHL
            ? applyHashlineOps(orig, unfenced)
            : applySearchReplaceBlocks(orig, parseSearchReplaceBlocks(unfenced, orig));
          const candidateCode = res.content.trimEnd() + '\n';
          const syntaxErr = res.applied > 0 ? validatePatchedFileSyntax(mentionedFn, orig, candidateCode) : null;
          if (!syntaxErr && res.applied > 0 && candidateCode !== origNormCmp) {
            totalEdits += res.applied;
            files[mentionedFn] = candidateCode;
            patchedFiles.add(mentionedFn);
          } else if (syntaxErr) {
            failedEdits += 1;
            failedDetails.push({ file: mentionedFn, searchPreview: mentionedFn, reason: `${syntaxErr} — rolled back safely` });
          } else if (res.failed.length > 0) {
            failedEdits += res.failed.length;
            res.failed.forEach((f) => failedDetails.push({ file: mentionedFn, ...f }));
          }
        }
      }
    }

    const savedPct = fullChars > 0 && patchChars > 0
      ? Math.max(0, Math.min(98, Math.round((1 - (patchChars / fullChars)) * 100)))
      : 0;

    return {
      files,
      patchedFiles,
      patchStats: { totalEdits, failedEdits, patchChars, fullChars, savedPct },
      failedDetails
    };
  }

  function extractFilesFromMarkdown(markdown, baseFiles = null) {
    return extractProjectUpdatesFromMarkdown(markdown, baseFiles).files;
  }

  function renderMessages() {
    const chat = getActiveChat();
    renderChatProjectContextBar();
    dom.messagesList.innerHTML = '';

    if (!chat || chat.messages.length === 0) {
      dom.welcomeState.classList.remove('hidden');
      updateScrollBottomBtn();
      return;
    }

    dom.welcomeState.classList.add('hidden');
    chat.messages.forEach((msg, index) => {
      if (msg && msg._isInternalHeal) return;
      dom.messagesList.appendChild(buildMessageElement(msg, index));
    });
    scrollToBottom(true);
    updateScrollBottomBtn();
  }

  function buildMessageElement(msg, index) {
    const wrap = document.createElement('article');
    wrap.className = `message ${msg.role}`;
    wrap.dataset.index = String(index);

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = msg.role === 'user' ? 'YOU' : 'TCX';

    const contentWrap = document.createElement('div');
    contentWrap.className = 'msg-content-wrap';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';

    if (msg.attachments && msg.attachments.length > 0) {
      const attachDiv = document.createElement('div');
      attachDiv.className = 'msg-attachments';
      msg.attachments.forEach((att) => {
        if (att.type === 'image' && att.dataUrl) {
          const img = document.createElement('img');
          img.src = att.dataUrl;
          img.alt = att.name;
          img.className = 'msg-attach-img';
          img.style.cursor = 'zoom-in';
          img.addEventListener('click', () => openLightbox(att.dataUrl, att.name, att.mimeType || 'image/png'));
          attachDiv.appendChild(img);
        } else {
          const chip = document.createElement('span');
          chip.className = 'msg-attach-chip';
          chip.textContent = att.name;
          attachDiv.appendChild(chip);
        }
      });
      bubble.appendChild(attachDiv);
    }

    if (msg.role === 'assistant' && (msg.reasoning || msg.streaming)) {
      const details = document.createElement('details');
      details.className = 'thinking-box' + (msg.streaming ? ' streaming-thinking' : '') + (!msg.reasoning ? ' hidden' : '');
      if (msg.truncatedNoContent || (msg.streaming && msg.reasoning && !msg.content)) {
        details.open = true;
      }
      const summary = document.createElement('summary');
      summary.textContent = msg.streaming
        ? `Thinking... (${(msg.reasoning || '').length} chars)`
        : `Model Reasoning / Thinking (${(msg.reasoning || '').length} chars)`;
      const thinkBody = document.createElement('div');
      thinkBody.className = 'thinking-content';
      thinkBody.textContent = msg.reasoning || '';
      details.appendChild(summary);
      details.appendChild(thinkBody);
      bubble.appendChild(details);
    }

    const body = document.createElement('div');
    body.className = 'markdown-body';
    if (msg.error) {
      body.appendChild(buildErrorCard(msg.error, index, msg.errorDetail || ''));
    } else if (msg.progressText) {
      body.innerHTML = `
        <div class="media-progress-card">
          <div class="media-spinner"></div>
          <div class="media-progress-text">
            <strong>${escapeHtml(msg.progressTitle || 'Generating...')}</strong>
            <span>${escapeHtml(msg.progressText)}</span>
          </div>
        </div>
      `;
    } else if (msg.role === 'user') {
      const prefix = msg.genMode === 'image' ? '[Image Studio] ' : msg.genMode === 'video' ? '[Video Studio] ' : '';
      body.textContent = prefix + (msg.content || '');
      body.style.whiteSpace = 'pre-wrap';
    } else if (msg.content) {
      renderMarkdownInto(body, msg.content, Boolean(msg.streaming));
    }
    if (body.childNodes.length > 0 || body.textContent || msg.streaming) {
      bubble.appendChild(body);
    }

    if (msg.role === 'assistant' && !msg.streaming && !msg.error && (msg.finishReason === 'length' || msg.finishReason === 'stream_cut')) {
      const contBar = document.createElement('div');
      contBar.className = 'continue-output-bar';
      const contentForEst = msg.truncatedNoContent ? '' : String(msg.content || '');
      const approxGenTok = Math.max(1, Math.ceil((contentForEst.length + String(msg.reasoning || '').length) / 3.7));
      const actualOutTok = (msg.usage && Number(msg.usage.output) > 0) ? Number(msg.usage.output) : approxGenTok;
      const tokPrefix = (msg.usage && Number(msg.usage.output) > 0) ? '' : '~';
      const capNum = Number(msg.usedMaxTokens || 0);
      const earlyCutNote = (capNum > 0 && actualOutTok < capNum * 0.75) ? ` (provider cut off early below ${capNum.toLocaleString()} cap)` : '';
      const relayHint = (msg.finishReason === 'stream_cut' && !state.settings.corsRelayUrl && !state.bridge.connected && canUseInfinityFreePhpRelay())
        ? ' Tip: Deploy modal-cors-worker.js free on Cloudflare Workers to bypass InfinityFree 90s timeouts.'
        : '';
      const cutDetail = msg.streamErrorDetail ? ` ("${String(msg.streamErrorDetail).slice(0, 120)}")` : ' (host timeout / drop)';
      const bannerText = msg.finishReason === 'stream_cut'
        ? `Stream interrupted${cutDetail} after ${tokPrefix}${actualOutTok.toLocaleString()} tokens. Click Continue to resume or Retry for a fresh full reply.${relayHint}`
        : `Output stopped after ${tokPrefix}${actualOutTok.toLocaleString()} generated tokens${earlyCutNote}. Click Continue to resume without restarting.`;
      contBar.innerHTML = `
        <span>${escapeHtml(bannerText)}</span>
        <div style="display:flex;gap:6px;flex-shrink:0;flex-wrap:wrap;">
          <button type="button" class="mini-btn primary continue-btn">Continue Output</button>
          <button type="button" class="mini-btn retry-cut-btn">Retry</button>
        </div>
      `;
      contBar.querySelector('.continue-btn').addEventListener('click', () => {
        continueCutOffAssistantMessage(index);
      });
      contBar.querySelector('.retry-cut-btn').addEventListener('click', () => {
        regenerateFromIndex(index);
      });
      bubble.appendChild(contBar);
    }

    // Downloadable Files, Surgical Patch Telemetry, Static Audit, Full Merged Project .ZIP, Diff & Apply Banner
    if (msg.role === 'assistant' && !msg.streaming && !msg.error && msg.content) {
      const activeChat = getActiveChat();
      const sourceZip = state.lastUploadedZip && (!state.lastUploadedZip.chatId || state.lastUploadedZip.chatId === state.activeChatId)
        ? state.lastUploadedZip
        : null;
      const liveWorkspaceMap = getActiveWorkspaceFiles(activeChat);
      // CRITICAL ORDER: original sourceZip first, then liveWorkspaceMap (newer edits), so OLD ZIP NEVER overwrites new changes!
      const baseContextFiles = sourceZip
        ? { ...sourceZip.files, ...liveWorkspaceMap }
        : (Object.keys(liveWorkspaceMap).length > 0 ? liveWorkspaceMap : null);

      const allMsgsList = activeChat?.messages || [];
      const isLatestAssistant = (() => {
        for (let k = allMsgsList.length - 1; k >= 0; k--) {
          if (allMsgsList[k].role === 'assistant') return k === index;
        }
        return false;
      })();
      const liveExtract = msg._resolvedFiles
        ? {
            files: msg._resolvedFiles,
            patchedFiles: new Set(msg.patchMeta?.patchedFileNames || []),
            patchStats: msg.patchMeta || { totalEdits: 0, failedEdits: 0, savedPct: 0 },
            failedDetails: msg.patchMeta?.failedDetails || []
          }
        : isLatestAssistant
          ? extractProjectUpdatesFromMarkdown(msg.content, baseContextFiles)
          : {
              files: {},
              patchedFiles: new Set(),
              patchStats: msg.patchMeta || { totalEdits: 0, failedEdits: 0, savedPct: 0 },
              failedDetails: []
            };

      const parsedFiles = liveExtract.files;
      const patchStats = msg.patchMeta || liveExtract.patchStats;
      const failedDetails = isLatestAssistant ? (msg.patchMeta?.failedDetails || liveExtract.failedDetails || []) : [];
      const changedNames = Object.keys(parsedFiles);

      const realFailedDetails = failedDetails.filter((f) => !f.isNoOp);
      if (realFailedDetails.length > 0) {
        const warnBar = document.createElement('div');
        warnBar.className = 'patch-warn-bar';
        const firstFail = realFailedDetails[0];
        const zeroMatched = !patchStats || (patchStats.totalEdits || 0) === 0;
        const badgeLabel = zeroMatched
          ? 'Patch could not be applied'
          : `${realFailedDetails.length} surgical patch hunk${realFailedDetails.length > 1 ? 's' : ''} failed`;
        warnBar.innerHTML = `
          <span><strong>${escapeHtml(badgeLabel)}</strong> in <code>${escapeHtml(firstFail.file)}</code> (${escapeHtml(firstFail.reason)}). Existing code was kept safe.</span>
          <button type="button" class="mini-btn primary retry-failed-patch-btn">⚡ Fix &amp; Apply Cleanly</button>
        `;
        warnBar.querySelector('.retry-failed-patch-btn').addEventListener('click', () => {
          const curWs = getActiveWorkspaceFiles(activeChat);
          const targetLines = String(curWs[firstFail.file] || '').split('\n').length;
          const summary = realFailedDetails.map((f) => `- ${f.file}: ${f.reason}`).join('\n');
          const ext = (firstFail.file.split('.').pop() || 'js').toLowerCase();
          const promptText = targetLines <= 320
            ? `Fix ${firstFail.file} cleanly and output the complete updated file inside \`\`\`${ext}:${firstFail.file} (previous patch failed: ${firstFail.reason}).`
            : `Apply the remaining fix to ${firstFail.file} cleanly (${summary}).`;
          sendMessage(promptText);
        });
        bubble.appendChild(warnBar);
      } else if (isLatestAssistant && msg._manualHealPrompt && changedNames.length === 0) {
        const pausedBar = document.createElement('div');
        pausedBar.className = 'patch-warn-bar';
        const targetHintFn = msg._manualHealTargetFile || state.activeFile || 'styles.css';
        const isPendingRead = /^\[ANTIGRAVITY CODE READER OUTPUT\]/i.test(String(msg._manualHealPrompt || ''));
        pausedBar.innerHTML = isPendingRead
          ? `
            <span><strong>AI requested to read <code>${escapeHtml(targetHintFn)}</code></strong> (1-RPM paused the 2nd call to protect your quota).</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;flex-shrink:0;">
              <button type="button" class="mini-btn primary run-paused-heal-btn">📖 Send Requested File Lines</button>
              <button type="button" class="mini-btn req-full-file-btn">📄 Get Full ${escapeHtml(targetHintFn)}</button>
            </div>
          `
          : `
            <span><strong>No files updated yet</strong> (1-RPM paused auto-retry to protect your quota).</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;flex-shrink:0;">
              <button type="button" class="mini-btn primary run-paused-heal-btn">⚡ Apply Patch Now</button>
              <button type="button" class="mini-btn req-full-file-btn">📄 Get Full ${escapeHtml(targetHintFn)}</button>
            </div>
          `;
        pausedBar.querySelector('.run-paused-heal-btn')?.addEventListener('click', () => {
          sendMessage(msg._manualHealPrompt, 'chat', { selfHealDepth: 1, isInternalHeal: true, thinkingOverride: 'low' });
        });
        pausedBar.querySelector('.req-full-file-btn')?.addEventListener('click', () => {
          sendMessage(`Output the complete updated ${targetHintFn} file without patch or REPLACE blocks, applying the changes from your last reply.`);
        });
        bubble.appendChild(pausedBar);
      }

      if (changedNames.length > 0) {
        const mergedZipFiles = msg._projectSnapshot
          ? { ...msg._projectSnapshot }
          : (baseContextFiles && !shouldReplaceStarterProject(baseContextFiles, parsedFiles)
              ? { ...baseContextFiles, ...parsedFiles }
              : { ...parsedFiles });
        const mergedBinaryFiles = sourceZip?.binaryFiles || null;
        const allProjectNames = Object.keys(mergedZipFiles).sort((a, b) => {
          const aEd = parsedFiles[a] !== undefined ? 0 : 1;
          const bEd = parsedFiles[b] !== undefined ? 0 : 1;
          if (aEd !== bEd) return aEd - bEd;
          if (a === 'index.html') return -1;
          if (b === 'index.html') return 1;
          return a.localeCompare(b);
        });
        const mergedTotalCount = allProjectNames.length + (mergedBinaryFiles ? Object.keys(mergedBinaryFiles).length : 0);
        const isMergedZip = Boolean(sourceZip && mergedTotalCount >= changedNames.length);
        const hasUntouchedFiles = allProjectNames.length > changedNames.length;

        const auditIssues = Array.isArray(msg.auditIssues) ? msg.auditIssues : auditProjectFiles(mergedZipFiles);
        if (auditIssues.length > 0) {
          const hasMarkerIssue = auditIssues.some((x) => /Leftover patch conflict marker/i.test(x));
          const auditBar = document.createElement('div');
          auditBar.className = 'audit-warn-bar';
          auditBar.innerHTML = `
            <span><strong>Code Check (${auditIssues.length}):</strong> <code>${escapeHtml(auditIssues[0])}</code></span>
            <div style="display:flex;gap:5px;flex-shrink:0;flex-wrap:wrap;">
              ${hasMarkerIssue ? '<button type="button" class="mini-btn strip-markers-btn" title="Instantly strip bare ======= / <<<<<<< / >>>>>>> marker lines from workspace">🧹 Strip Markers</button>' : ''}
              <button type="button" class="mini-btn primary fix-audit-btn">⚡ Quick Fix</button>
              <button type="button" class="mini-btn clean-rewrite-audit-btn" title="Rewrite only the broken file cleanly from scratch (fixes bloated/duplicated files with unclosed braces)">♻ Clean Rewrite</button>
              <button type="button" class="mini-btn deep-fix-btn deep-audit-btn" title="Fix using one-shot High Thinking">🧠 Deep Fix</button>
            </div>
          `;
          if (hasMarkerIssue) {
            auditBar.querySelector('.strip-markers-btn')?.addEventListener('click', async () => {
              const curChat = getActiveChat();
              const cleanedMap = {};
              let strippedLines = 0;
              for (const [fn, content] of Object.entries(getActiveWorkspaceFiles(curChat))) {
                const origLines = String(content || '').replace(/\r\n/g, '\n').split('\n');
                const kept = origLines.filter((ln) => !isConflictMarkerLine(ln));
                if (kept.length !== origLines.length) {
                  strippedLines += (origLines.length - kept.length);
                  cleanedMap[fn] = kept.join('\n').trimEnd() + '\n';
                }
              }
              if (strippedLines > 0) {
                if (curChat) updateChatProjectMemory(curChat, cleanedMap, false);
                if (state.settings.devMode) await applyGeneratedFilesToWorkspace(cleanedMap, true);
                saveChats();
                renderMessages();
                showToast(`Stripped ${strippedLines} conflict marker line(s) cleanly!`);
              } else {
                showToast('No conflict markers remaining in live workspace.');
              }
            });
          }
          const editFormatHint = hasMarkerIssue
            ? 'using Hashline ` ```patch:filename ` (`<<< REPLACE 42:a1..50:b2` / clean code / `>>>`) — DO NOT use `=======` markers'
            : 'using surgical ` ```edit:filename ` or ` ```patch:filename ` blocks';
          const auditFixPrompt = `TCX Static Debugger detected these issue(s) in our project:\n${auditIssues.map((x) => '- ' + x).join('\n')}\nFix ONLY the broken file(s) ${editFormatHint} while keeping ALL existing project files (${allProjectNames.join(', ')}) intact and properly linked.`;
          auditBar.querySelector('.fix-audit-btn').addEventListener('click', () => sendMessage(auditFixPrompt, null, { thinkingOverride: 'low' }));
          auditBar.querySelector('.clean-rewrite-audit-btn')?.addEventListener('click', () => {
            const brokenFile = allProjectNames.find((n) => auditIssues.some((iss) => iss.includes(n))) || allProjectNames.find((n) => /\.(?:js|mjs)$/i.test(n)) || allProjectNames[0];
            compactCurrentChatHistory(true);
            sendMessage(
              `The file \`${brokenFile}\` is structurally corrupted (${auditIssues[0]}). Rewrite ONLY \`${brokenFile}\` cleanly from scratch as a single complete, deduplicated, zero-SyntaxError file inside \`\`\`js:${brokenFile} (keeping all existing features and DOM IDs compatible with ${allProjectNames.join(', ')}). Do NOT use SEARCH/REPLACE patches on this broken file.`,
              null,
              { thinkingOverride: 'low' }
            );
          });
          auditBar.querySelector('.deep-audit-btn').addEventListener('click', () => sendMessage(auditFixPrompt, null, { thinkingOverride: 'high' }));
          bubble.appendChild(auditBar);
        }

        const banner = document.createElement('div');
        banner.className = 'apply-files-banner';

        const chipsHtml = allProjectNames.map((fn) => {
          const isEdited = parsedFiles[fn] !== undefined;
          return `
            <button type="button" class="dl-file-chip ${isEdited ? 'edited-chip' : 'intact-chip'}" data-dl-file="${escapeHtml(fn)}" title="${isEdited ? 'Updated this turn — click to download ' : 'Preserved project file — click to download '}${escapeHtml(fn)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>${isEdited && hasUntouchedFiles ? '✎ ' : ''}${escapeHtml(fn)}</span>
            </button>
          `;
        }).join('');

        const isSurgical = Boolean(patchStats && patchStats.totalEdits > 0);
        const savingsBadgeHtml = isSurgical && patchStats.savedPct >= 10
          ? `<span class="patch-savings-pill" title="Edited existing file(s) surgically instead of rewriting whole files">~${patchStats.savedPct}% tokens saved</span>`
          : (isSurgical ? `<span class="patch-savings-pill">Surgical Patch</span>` : '');

        const titleText = isMergedZip
          ? `${changedNames.length} File${changedNames.length > 1 ? 's' : ''} Updated • Full ZIP Ready (${mergedTotalCount} files)`
          : isSurgical
            ? `${patchStats.totalEdits} Surgical Edit${patchStats.totalEdits > 1 ? 's' : ''} (${changedNames.join(', ')}) • Full Project (${mergedTotalCount} files)`
            : hasUntouchedFiles
              ? `${changedNames.length} File${changedNames.length > 1 ? 's' : ''} Updated • Full Project Ready (${mergedTotalCount} files)`
              : `${mergedTotalCount} Downloadable File${mergedTotalCount > 1 ? 's' : ''} Ready`;

        const subText = isMergedZip
          ? `Merged into ${sourceZip.name} — all original files & assets preserved`
          : hasUntouchedFiles
            ? `All ${mergedTotalCount} project files remembered & preserved — Download Full .ZIP or Apply & Run everything`
            : 'Click any file below to download, or grab the complete .ZIP / Apply & Run';

        banner.innerHTML = `
          <div class="apply-files-top">
            <div class="apply-files-info">
              <strong>${escapeHtml(titleText)}${savingsBadgeHtml}</strong>
              <span>${escapeHtml(subText)}</span>
            </div>
            <div class="apply-files-actions">
              <button type="button" class="mini-btn primary dl-zip-reply-btn" title="Download complete project .zip (${mergedTotalCount} files)">↓ Download Full .ZIP (${mergedTotalCount})</button>
              <button type="button" class="mini-btn diff-review-btn" title="Review line-by-line diff before applying">Diff</button>
              <button type="button" class="mini-btn save-new-proj-btn" title="Save complete project as a new Project">+ Project</button>
              <button type="button" class="mini-btn apply-all-btn">⚡ Apply &amp; Run</button>
            </div>
          </div>
          <div class="download-chips-row">${chipsHtml}</div>
        `;

        banner.querySelectorAll('.dl-file-chip').forEach((chipBtn) => {
          chipBtn.addEventListener('click', () => {
            const fname = chipBtn.dataset.dlFile;
            if (fname && mergedZipFiles[fname] !== undefined) {
              const ext = fname.split('.').pop().toLowerCase();
              const mime = ext === 'html' || ext === 'htm' ? 'text/html;charset=utf-8'
                : ext === 'css' ? 'text/css;charset=utf-8'
                : ext === 'js' || ext === 'mjs' ? 'application/javascript;charset=utf-8'
                : ext === 'json' || ext === 'webmanifest' ? 'application/json;charset=utf-8'
                : ext === 'svg' ? 'image/svg+xml;charset=utf-8'
                : 'text/plain;charset=utf-8';
              downloadFile(fname, mergedZipFiles[fname], mime);
              showToast(`Downloaded ${fname}`);
            }
          });
        });

        banner.querySelector('.dl-zip-reply-btn').addEventListener('click', () => {
          const zipBlob = createZipBlob(mergedZipFiles, mergedBinaryFiles);
          const zipName = isMergedZip
            ? `${sourceZip.name.replace(/\.zip$/i, '')}-updated.zip`
            : `${(getActiveChat()?.title || 'tcx-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'tcx-project'}.zip`;
          downloadFile(zipName, zipBlob, 'application/zip');
          showToast(`Downloaded ${zipName} (${mergedTotalCount} files • updated: ${changedNames.join(', ')})`);
        });

        banner.querySelector('.diff-review-btn').addEventListener('click', () => {
          openDiffModal(parsedFiles);
        });

        banner.querySelector('.save-new-proj-btn').addEventListener('click', () => {
          const defaultName = (getActiveChat()?.title || 'AI App').slice(0, 30);
          const pName = prompt('New project name:', defaultName);
          if (!pName || !pName.trim()) return;
          createNewProject(pName.trim(), mergedZipFiles);
          if (!state.settings.devMode) toggleDevMode(true);
        });

        banner.querySelector('.apply-all-btn').addEventListener('click', () => {
          const curChat = getActiveChat();
          const curRev = Number(curChat?.projectRev || 0);
          const msgRev = Number(msg._projectRev || curRev);
          if (curRev > 0 && msgRev > 0 && msgRev < curRev) {
            if (!confirm(`This message is from an older revision (Rev #${msgRev} vs current Rev #${curRev}). Apply this older snapshot anyway?`)) {
              return;
            }
          }
          if (!state.settings.devMode) toggleDevMode(true);
          applyGeneratedFilesToWorkspace(mergedZipFiles, true);
        });

        bubble.appendChild(banner);
      }
    }

    // Generated Images & Videos Gallery
    if (msg.media && msg.media.length > 0) {
      const grid = document.createElement('div');
      grid.className = 'generated-media-grid';

      msg.media.forEach((item, mIdx) => {
        const card = document.createElement('div');
        card.className = 'generated-media-card';

        if (item.expired || !item.url) {
          card.innerHTML = `<div class="history-empty">Media expired from local cache. Regenerate to view again.</div>`;
        } else if (item.type === 'video') {
          const vid = document.createElement('video');
          vid.src = item.url;
          vid.className = 'generated-video';
          vid.controls = true;
          vid.playsInline = true;
          vid.loop = true;
          card.appendChild(vid);

          const bar = document.createElement('div');
          bar.className = 'generated-media-bar';
          bar.innerHTML = `
            <span class="generated-media-label">AI VIDEO #${mIdx + 1}</span>
            <div class="generated-media-actions">
              <button class="mini-btn primary dl-vid-btn">Download .mp4</button>
            </div>
          `;
          bar.querySelector('.dl-vid-btn').addEventListener('click', () => {
            downloadMediaUrl(item.url, `tcx-video-${Date.now()}.mp4`);
          });
          card.appendChild(bar);
        } else {
          const img = document.createElement('img');
          img.src = item.url;
          img.alt = item.label || 'Generated image';
          img.className = 'generated-img';
          img.addEventListener('click', () => openLightbox(item.url, item.label || `Generated Image #${mIdx + 1}`, item.mimeType || 'image/png'));
          card.appendChild(img);

          const bar = document.createElement('div');
          bar.className = 'generated-media-bar';
          bar.innerHTML = `
            <span class="generated-media-label">AI IMAGE #${mIdx + 1}</span>
            <div class="generated-media-actions">
              <button class="mini-btn edit-img-btn">Edit / I2V</button>
              <button class="mini-btn primary dl-img-btn">Download</button>
            </div>
          `;
          bar.querySelector('.edit-img-btn').addEventListener('click', () => {
            attachImageUrlToComposer(item.url, `tcx-gen-${mIdx + 1}.png`, item.mimeType || 'image/png');
          });
          bar.querySelector('.dl-img-btn').addEventListener('click', () => {
            downloadMediaUrl(item.url, `tcx-image-${Date.now()}.png`);
          });
          card.appendChild(bar);
        }
        grid.appendChild(card);
      });
      bubble.appendChild(grid);
    }

    contentWrap.appendChild(bubble);

    // Real Coding Agent Trace Bar (shows Context Read, Edits Applied, Static Audit, Live Verify & Auto-Heal!)
    if (msg.role === 'assistant' && !msg.streaming && !msg.error && Array.isArray(msg.agentTrace) && msg.agentTrace.length > 0) {
      const traceBar = document.createElement('div');
      traceBar.className = 'agent-trace-bar';
      msg.agentTrace.forEach((step) => {
        const pill = document.createElement('span');
        pill.className = 'agent-trace-step' + (step.status ? ` ${step.status}` : '');
        pill.textContent = step.text;
        traceBar.appendChild(pill);
      });
      bubble.appendChild(traceBar);
    }

    // Plan Mode Approval Bar: 1-click switch to Build Mode & execute the approved plan!
    if (msg.role === 'assistant' && !msg.streaming && !msg.error && msg.agentMode === 'plan' && msg.content) {
      const planBar = document.createElement('div');
      planBar.className = 'plan-approve-bar';
      planBar.innerHTML = `
        <span><strong>Plan Ready</strong> — No files were modified yet. Review above, then execute cleanly.</span>
        <button type="button" class="mini-btn primary approve-plan-btn">⚡ Approve &amp; Execute Plan</button>
      `;
      planBar.querySelector('.approve-plan-btn').addEventListener('click', () => {
        state.settings.agentMode = 'build';
        saveSettings();
        syncActiveModelTokenUI();
        sendMessage('Approved! Now execute the plan above cleanly using surgical SEARCH/REPLACE edits (```edit:filename) for existing files and full blocks only for brand-new files.');
      });
      bubble.appendChild(planBar);
    }

    const meta = document.createElement('div');
    meta.className = 'msg-meta';
    const metaParts = [];
    if (msg.providerLabel) metaParts.push(msg.providerLabel.toUpperCase());
    else if (msg.provider === 'proxy') metaParts.push('PROXY');
    if (msg.model) metaParts.push(msg.model);
    if (msg.latencyMs) metaParts.push(`${(msg.latencyMs / 1000).toFixed(2)}s`);

    if (metaParts.length > 0 || (msg.usage && (msg.usage.input || msg.usage.output))) {
      const infoGroup = document.createElement('div');
      infoGroup.className = 'msg-meta-info';
      if (metaParts.length > 0) {
        const metaText = document.createElement('span');
        metaText.className = 'msg-meta-label';
        metaText.textContent = metaParts.join(' • ');
        metaText.title = metaParts.join(' • ');
        infoGroup.appendChild(metaText);
      }
      if (msg.usage && (msg.usage.input || msg.usage.output)) {
        const uPill = document.createElement('button');
        uPill.type = 'button';
        uPill.className = 'msg-usage-pill' + (msg.usage.cached > 0 ? ' cached' : '');
        const cacheTag = msg.usage.cached > 0 ? ` ⚡${formatTokCompact(msg.usage.cached)}` : '';
        uPill.textContent = `${formatTokCompact(msg.usage.input)}↑ ${formatTokCompact(msg.usage.output)}↓${cacheTag}`;
        const tel = msg.requestTelemetry;
        const telSummary = tel
          ? `Route: ${tel.route.toUpperCase()} | Sys: ~${tel.sysTok}t | Hist: ${tel.histMsgs} msgs | Files: ${tel.wsFilesCount} (~${formatTokCompact(tel.wsTok)}t) | Think: ${String(tel.thinkLevel || 'off').toUpperCase()} | Cap: ${formatTokCompact(tel.maxOutTok)}`
          : '';
        uPill.title =
          `Input: ${msg.usage.input.toLocaleString()} tok | Output: ${msg.usage.output.toLocaleString()} tok` +
          (msg.usage.cached ? ` | Cached: ${msg.usage.cached.toLocaleString()} tok` : '') +
          (telSummary ? `\n${telSummary}\n(Click to inspect)` : '');
        uPill.addEventListener('click', () => {
          const detail = telSummary
            ? `${msg.usage.input.toLocaleString()} in / ${msg.usage.output.toLocaleString()} out — ${telSummary}`
            : `Tokens: ${msg.usage.input.toLocaleString()} in / ${msg.usage.output.toLocaleString()} out${msg.usage.cached ? ` (${msg.usage.cached.toLocaleString()} cached)` : ''}`;
          showToast(detail);
        });
        infoGroup.appendChild(uPill);
      }
      meta.appendChild(infoGroup);
    }

    if (!msg.streaming && !msg.progressText) {
      const actions = document.createElement('div');
      actions.className = 'msg-meta-actions';
      if (msg.content && !msg.error) {
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'msg-meta-btn';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', () => {
          copyText(msg.content);
          copyBtn.textContent = 'Copied';
          setTimeout(() => (copyBtn.textContent = 'Copy'), 1400);
        });
        actions.appendChild(copyBtn);
      }
      if (msg.role === 'assistant') {
        const regenBtn = document.createElement('button');
        regenBtn.type = 'button';
        regenBtn.className = 'msg-meta-btn';
        regenBtn.textContent = 'Regenerate';
        regenBtn.addEventListener('click', () => regenerateFromIndex(index));
        actions.appendChild(regenBtn);
      }
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'msg-meta-btn danger';
      delBtn.title = msg.role === 'user' ? 'Delete my message' : 'Delete bot reply';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => deleteMessageAtIndex(index));
      actions.appendChild(delBtn);
      meta.appendChild(actions);
    }

    contentWrap.appendChild(meta);
    wrap.appendChild(avatar);
    wrap.appendChild(contentWrap);
    return wrap;
  }

  function buildErrorCard(errorText, msgIndex, errorDetail = '') {
    const isModalErr = /modal\.direct|modal\.com|modal\.run/i.test(errorText) || isModalHost(getActiveEndpointForSpec());
    const isCorsOrBridge = /cors|bridge|nvidia|subq|relay|sse stream/i.test(errorText);
    const mode = state.settings.genMode;
    const targetTab = isModalErr
      ? 'modalcom'
      : isCorsOrBridge
        ? 'bridge'
        : mode === 'image' || mode === 'video'
          ? 'media'
          : state.settings.activeVaultId ? 'vault' : 'gemini';

    const resolvedDetail = String(errorDetail || (state.errorLogs[0] ? formatErrorLogEntryText(state.errorLogs[0]) : '') || redactSecrets(errorText));

    const card = document.createElement('div');
    card.className = 'error-card';
    card.innerHTML = `
      <div class="error-card-title">Request failed</div>
      <div class="error-card-msg">${escapeHtml(errorText)}</div>
      <details class="error-card-details">
        <summary>Click to expand full diagnostic log</summary>
        <pre class="err-log-pre">${escapeHtml(resolvedDetail)}</pre>
      </details>
      <div class="error-card-actions">
        <button class="mini-btn primary err-probe" title="Send a tiny non-streaming diagnostic ping to see exact HTTP status, headers, Worker version, and raw API reply">Run Deep Probe</button>
        <button class="mini-btn err-retry">Retry</button>
        <button class="mini-btn err-settings">${isModalErr ? 'Open Modal.com Setup' : isCorsOrBridge ? 'Open PC Bridge / Relay' : 'Open Settings'}</button>
        <button class="mini-btn err-open-log">Error Console (&gt;_)</button>
        <button class="mini-btn err-copy-log">Copy Full Log</button>
      </div>
    `;
    card.querySelector('.err-settings').addEventListener('click', () => openSettingsModal(targetTab));
    card.querySelector('.err-retry').addEventListener('click', () => regenerateFromIndex(msgIndex));
    card.querySelector('.err-open-log').addEventListener('click', () => toggleErrorLogDrawer(true));
    card.querySelector('.err-copy-log').addEventListener('click', () => {
      const latestText = card.querySelector('.err-log-pre')?.textContent || resolvedDetail;
      copyText(latestText);
      showToast('Copied full error diagnostic report (API keys redacted)!');
    });
    card.querySelector('.err-probe').addEventListener('click', async () => {
      const btn = card.querySelector('.err-probe');
      const detailsEl = card.querySelector('.error-card-details');
      const preEl = card.querySelector('.err-log-pre');
      btn.disabled = true;
      btn.textContent = 'Probing...';
      if (detailsEl) detailsEl.open = true;
      const report = await runDeepDiagnosticProbe();
      if (preEl) preEl.textContent = report + '\n\n--- ORIGINAL ERROR ---\n' + resolvedDetail;
      btn.disabled = false;
      btn.textContent = 'Run Deep Probe';
    });
    return card;
  }


  async function runDeepDiagnosticProbe() {
    const activeVault = getActiveVaultEntry();
    const modelId = getActiveModelId();
    const rawUrl = activeVault ? activeVault.url : (state.settings.provider === 'proxy' ? state.settings.proxyUrl : getGeminiBase());
    const apiKey = activeVault ? (activeVault.apiKey || (activeVault.engine === 'gemini' ? state.apiKey : '')) : (state.settings.provider === 'proxy' ? state.settings.proxyApiKey : state.apiKey);
    const customHeaders = activeVault ? (activeVault.headers || '') : (state.settings.proxyCustomHeaders || '');
    const endpointUrl = (activeVault?.engine === 'gemini' || state.settings.provider === 'gemini')
      ? rawUrl
      : resolveChatCompletionsUrl(rawUrl);
    const workerBase = (state.settings.corsRelayUrl || '').trim().replace(/\/+$/, '');
    const lines = [
      `=== TCX AI v67 DEEP DIAGNOSTIC PROBE ===`,
      `Model: ${modelId || '(none)'}`,
      `Target Endpoint: ${endpointUrl || '(none)'}`,
      `Worker Relay Setting: ${workerBase || '(none)'}`,
      `Browser Online: ${navigator.onLine ? 'Yes' : 'No'}`
    ];

    // Step 1: Probe Cloudflare Worker health & version
    if (workerBase) {
      const t0 = performance.now();
      try {
        const wRes = await fetch(`${workerBase}/?action=health`, { cache: 'no-store' });
        const wTxt = await wRes.text();
        const wkRel = wRes.headers.get('x-tcx-relay') || 'none';
        lines.push(`Worker Health: HTTP ${wRes.status} (${((performance.now() - t0) / 1000).toFixed(2)}s) | X-TCX-Relay: ${wkRel}`);
        lines.push(`Worker Body: ${wTxt.slice(0, 260)}`);
        if (!/v65/i.test(wkRel)) {
          lines.push(`WARNING: Your Cloudflare Worker is still "${wkRel}"! Paste tcx-ai-worker-kv-v65.js into Cloudflare -> Workers -> tcx-relay -> Edit code -> Deploy.`);
        }
      } catch (wErr) {
        lines.push(`Worker Health FAILED (${((performance.now() - t0) / 1000).toFixed(2)}s): ${wErr?.name || 'Error'}: ${wErr?.message || wErr}`);
      }
    }

    // Step 2: Tiny non-streaming probe to active AI model (reasoning_effort: low if Savant)
    if (endpointUrl && (!activeVault || activeVault.engine !== 'gemini') && state.settings.provider !== 'gemini') {
      const spec = resolveModelSpec(modelId, endpointUrl);
      const probePayload = {
        model: modelId,
        messages: [{ role: 'user', content: 'Reply with only the word OK.' }],
        stream: false
      };
      if (spec.thinkingStyle === 'subq_savant') {
        probePayload.reasoning_effort = 'low';
      } else if (!spec.omitMaxTokens) {
        probePayload.max_tokens = 128;
      }
      const hdrs = buildProxyHeaders(apiKey, customHeaders);
      const shouldRelay = Boolean(activeVault?.useRelay || state.settings.proxyUseRelay || isCorsRestrictedHost(endpointUrl));
      const t1 = performance.now();
      try {
        const pRes = await smartFetch(
          endpointUrl,
          { method: 'POST', headers: hdrs, body: JSON.stringify(probePayload) },
          null,
          { useRelay: shouldRelay, modelId, retries: 0 }
        );
        const pTxt = await pRes.text().catch(() => '');
        const dur = ((performance.now() - t1) / 1000).toFixed(2);
        lines.push(`AI Probe (stream:false, low effort): HTTP ${pRes.status} in ${dur}s`);
        lines.push(`Headers: X-TCX-Relay=${pRes.headers.get('x-tcx-relay') || 'direct'} | Upstream-Status=${pRes.headers.get('x-tcx-upstream-status') || pRes.status} | Request-ID=${pRes.headers.get('x-request-id') || 'none'}`);
        lines.push(`Raw Response (first 900 chars):\n${redactSecrets(pTxt.slice(0, 900))}`);
      } catch (pErr) {
        lines.push(`AI Probe (stream:false) FAILED after ${((performance.now() - t1) / 1000).toFixed(2)}s: ${pErr?.name || 'Error'}: ${pErr?.message || pErr}`);
      }

      // Step 3: Tiny SSE streaming probe (checks if this proxy actually streams SSE chunks cleanly)
      const t2 = performance.now();
      try {
        const ssePayload = { ...probePayload, stream: true };
        const sRes = await smartFetch(
          endpointUrl,
          { method: 'POST', headers: { ...hdrs, Accept: 'text/event-stream' }, body: JSON.stringify(ssePayload) },
          null,
          { useRelay: shouldRelay, modelId, retries: 0 }
        );
        const sTxt = await sRes.text().catch(() => '');
        const sDur = ((performance.now() - t2) / 1000).toFixed(2);
        lines.push(`AI Probe (stream:true, low effort): HTTP ${sRes.status} in ${sDur}s | CT=${sRes.headers.get('content-type') || 'none'} | ${sTxt.length} bytes`);
        lines.push(`SSE Sample (first 400 chars):\n${redactSecrets(sTxt.slice(0, 400))}`);
      } catch (sErr) {
        lines.push(`AI Probe (stream:true) FAILED after ${((performance.now() - t2) / 1000).toFixed(2)}s: ${sErr?.name || 'Error'}: ${sErr?.message || sErr}`);
      }
    }

    const report = redactSecrets(lines.join('\n'));
    logAppError('system', 'Deep Diagnostic Probe Result', lines.slice(1, 4).join(' | '), {
      model: modelId,
      url: endpointUrl,
      rawBody: report
    });
    return report;
  }

  // Throttled streaming markdown + live reasoning renderer — smooth on PC & Android!
  let streamRenderScheduled = false;
  let lastStreamRenderTime = 0;
  let pendingStreamTarget = null;

  function applyLiveStreamUI(target) {
    if (!target) return;
    const { mdBody, thinkDetails, thinkSummary, thinkBody, assistantMsg } = target;
    const split = splitInlineThinkTags(assistantMsg.content || '');
    const combinedReasoning = [assistantMsg.reasoning || '', split.think].filter(Boolean).join('\n\n');

    const thinkElapsedSec = assistantMsg._streamStartedAt
      ? Math.max(0, Math.round((performance.now() - assistantMsg._streamStartedAt) / 1000))
      : 0;
    if (thinkDetails && combinedReasoning) {
      thinkDetails.classList.remove('hidden');
      if (thinkSummary) {
        thinkSummary.textContent = thinkElapsedSec >= 2
          ? `Thinking... ${thinkElapsedSec}s • ${combinedReasoning.length.toLocaleString()} chars`
          : `Thinking... (${combinedReasoning.length.toLocaleString()} chars)`;
      }
      if (thinkBody) {
        thinkBody.textContent = combinedReasoning;
        thinkBody.scrollTop = thinkBody.scrollHeight;
      }
      if (!split.clean && !thinkDetails.dataset.userToggled) {
        thinkDetails.open = true;
      } else if (split.clean && !thinkDetails.dataset.userToggled) {
        thinkDetails.open = false;
      }
    }

    if (mdBody) {
      if (split.clean) {
        renderMarkdownInto(mdBody, split.clean, true);
      } else if (combinedReasoning) {
        const secStr = thinkElapsedSec >= 2 ? ` (${thinkElapsedSec}s • ${combinedReasoning.length.toLocaleString()} chars)` : '';
        mdBody.innerHTML = `<span class="muted-label">Reasoning in progress${secStr}...</span><span class="typing-cursor"></span>`;
      }
    }
    scrollToBottom();
  }

  function scheduleStreamRender(streamTarget) {
    if (!streamTarget) return;
    pendingStreamTarget = streamTarget;
    const len = (streamTarget.assistantMsg?.content?.length || 0) + (streamTarget.assistantMsg?.reasoning?.length || 0);
    const minInterval = len > 20000 ? 150 : len > 7000 ? 95 : 55;
    const now = performance.now();
    if (now - lastStreamRenderTime >= minInterval) {
      lastStreamRenderTime = now;
      applyLiveStreamUI(pendingStreamTarget);
      return;
    }
    if (streamRenderScheduled) return;
    streamRenderScheduled = true;
    setTimeout(() => {
      requestAnimationFrame(() => {
        streamRenderScheduled = false;
        lastStreamRenderTime = performance.now();
        applyLiveStreamUI(pendingStreamTarget);
      });
    }, Math.max(0, minInterval - (now - lastStreamRenderTime)));
  }

  function normalizeCustomFencesForMarkdown(markdownText) {
    const src = String(markdownText || '').replace(/\r\n/g, '\n');
    // Normalize ```edit: app.js, ```patch : src/app.js, ```diff:styles.css -> ```edit:app.js
    return src.replace(
      /^([ \t]*)(`{3,}|~{3,})[ \t]*(edit|patch|diff|html|htm|css|js|javascript|mjs|ts|tsx|jsx|py|python|json|php)[ \t]*:[ \t]*([^\s`~]+)[ \t]*$/gim,
      (_, indent, fence, kind, fname) => `${indent}${fence}${kind.toLowerCase()}:${fname.trim()}`
    );
  }

  function renderMarkdownInto(container, markdownText, isStreaming = false) {
    const normalizedMd = normalizeCustomFencesForMarkdown(markdownText || '');
    if (typeof marked !== 'undefined') container.innerHTML = marked.parse(normalizedMd);
    else container.textContent = normalizedMd;

    if (!isStreaming) {
      const preBlocks = container.querySelectorAll('pre');
      preBlocks.forEach((pre) => {
        const codeEl = pre.querySelector('code');
        if (!codeEl) return;
        const rawCode = codeEl.textContent || '';
        const langMatch = (codeEl.className || '').match(/(?:^|\s)language-([^\s"']+)/i);
        const rawLang = (langMatch ? langMatch[1] : 'code').toLowerCase();
        const colonIdx = rawLang.indexOf(':');
        const lang = colonIdx !== -1 ? rawLang.slice(0, colonIdx) : rawLang;
        const targetFile = colonIdx !== -1 ? rawLang.slice(colonIdx + 1) : '';
        const isPatchBlock = ['edit', 'patch', 'diff'].includes(lang) ||
          /^[ \t]*<{6,9}[ \t]*(?:SEARCH|ORIGINAL)?[ \t]*$/im.test(rawCode);

        if (typeof hljs !== 'undefined' && rawCode.length <= 35000) {
          try {
            if (isPatchBlock) {
              codeEl.className = 'hljs language-diff';
              hljs.highlightElement(codeEl);
            } else if (targetFile) {
              codeEl.className = `hljs language-${lang}`;
              hljs.highlightElement(codeEl);
            } else {
              hljs.highlightElement(codeEl);
            }
          } catch (_) {}
        }

        const wrapper = document.createElement('div');
        wrapper.className = 'code-block-wrap' + (isPatchBlock ? ' patch-code-block' : '');

        const header = document.createElement('div');
        header.className = 'code-block-header';

        const langSpan = document.createElement('span');
        langSpan.className = 'code-lang';
        langSpan.textContent = targetFile ? `${lang.toUpperCase()} • ${targetFile}` : rawLang;

        const actions = document.createElement('div');
        actions.className = 'code-actions';

        const isShell = ['bash', 'sh', 'shell', 'zsh', 'powershell', 'ps1', 'cmd'].includes(lang);
        const isRunnable = !isPatchBlock && ['html', 'htm', 'svg', 'javascript', 'js', 'mjs', 'jsx', 'tsx', 'ts', 'typescript', 'react', 'css', 'python', 'py', 'lua', 'gdscript', 'gd', 'csharp', 'cs', 'renpy', 'rpy', 'cpp', 'c++', 'c', 'json'].includes(lang);
        if (isShell) {
          const runCmdBtn = document.createElement('button');
          runCmdBtn.className = 'code-action-btn run-btn';
          runCmdBtn.textContent = '▶ Run Cmd';
          runCmdBtn.addEventListener('click', async () => {
            if (!state.settings.devMode) toggleWorkbench(true);
            switchWorkbenchTab('console');
            if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('console');
            const lines = rawCode.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
            if (lines.length === 0) return;
            for (const line of lines) {
              await runConsoleCommand(line);
            }
          });
          actions.appendChild(runCmdBtn);
        } else if (isRunnable) {
          const runBtn = document.createElement('button');
          runBtn.className = 'code-action-btn run-btn';
          runBtn.textContent = '▶ Run Live';
          runBtn.addEventListener('click', () => loadIntoWorkbench(rawCode, lang));
          actions.appendChild(runBtn);
        }

        const copyBtn = document.createElement('button');
        copyBtn.className = 'code-action-btn';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', () => {
          copyText(rawCode);
          copyBtn.textContent = 'Copied';
          setTimeout(() => (copyBtn.textContent = 'Copy'), 1400);
        });

        const dlBtn = document.createElement('button');
        dlBtn.className = 'code-action-btn';
        dlBtn.textContent = 'Download';
        dlBtn.addEventListener('click', () => {
          const extMap = { javascript: 'js', python: 'py', typescript: 'ts', html: 'html', css: 'css', json: 'json', markdown: 'md', bash: 'sh', shell: 'sh', cpp: 'cpp', java: 'java', sql: 'sql' };
          const dlName = targetFile || `tcx-snippet.${extMap[lang] || (lang === 'code' ? 'txt' : lang)}`;
          downloadFile(dlName, rawCode, 'text/plain;charset=utf-8');
        });

        actions.appendChild(copyBtn);
        actions.appendChild(dlBtn);
        header.appendChild(langSpan);
        header.appendChild(actions);

        pre.parentNode.insertBefore(wrapper, pre);
        wrapper.appendChild(header);
        wrapper.appendChild(pre);
      });
    } else {
      const cursor = document.createElement('span');
      cursor.className = 'typing-cursor';
      container.appendChild(cursor);
    }
  }

  function isNearBottom(threshold = 120) {
    const el = dom.chatScrollArea;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight <= threshold;
  }

  function updateScrollBottomBtn() {
    if (!dom.scrollToBottomBtn || !dom.chatScrollArea) return;
    const el = dom.chatScrollArea;
    const hasOverflow = el.scrollHeight - el.clientHeight > 180;
    const awayFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight > 160;
    dom.scrollToBottomBtn.classList.toggle('visible', hasOverflow && awayFromBottom);
  }

  function scrollToBottom(force = false, smooth = false) {
    const el = dom.chatScrollArea;
    if (!el) return;
    if (!force && !isNearBottom()) {
      updateScrollBottomBtn();
      return;
    }
    if (smooth && typeof el.scrollTo === 'function') {
      try { el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }); }
      catch (_) { el.scrollTop = el.scrollHeight; }
    } else {
      el.scrollTop = el.scrollHeight;
    }
    updateScrollBottomBtn();
  }

  /* ========================================================================
     MULTI-ENGINE RUNTIME: CHAT, NVIDIA NIM, IMAGE & VIDEO GENERATION
     ======================================================================== */

  function getActiveSystemPrompt(opts = {}) {
    if (state.settings.customSystemPrompt && state.settings.customSystemPrompt.trim()) {
      return state.settings.customSystemPrompt.trim();
    }

    if (opts.isContinuation) {
      return (
        'You are TCX AI seamlessly continuing an interrupted response from the exact cutoff character. ' +
        'Output ONLY the remaining continuation lines starting immediately after the cutoff — NEVER restart the file from line 1, NEVER repeat earlier lines, and NEVER waste tokens on long preambles or reasoning. ' +
        'Close any open markdown code fence cleanly with ``` when done.'
      );
    }

    const intent = opts.turnIntent || null;
    const hasLiveWorkspace = Boolean(opts.hasLiveWorkspace);
    if (intent && !intent.needsCodingRules) {
      if (intent.mode === 'casual') {
        return 'You are TCX AI, a warm, natural, concise AI peer. Reply directly and briefly without unnecessary code or fluff.';
      }
      const persona = PERSONAS.find((p) => p.id === state.settings.persona) || PERSONAS[0];
      return persona.prompt;
    }

    // Standalone Chat / Coding without an active multi-file workspace:
    // Keep the prompt crisp and high-craft (no distracting <<< READ >>> or edit:filename workspace jargon!)
    // so reasoning models (SubQ Savant, DeepSeek, Claude, GPT-6, Qwen, Gemma 4) think fast and produce richer, cleaner answers!
    if (!hasLiveWorkspace && !state.settings.devMode) {
      const persona = PERSONAS.find((p) => p.id === state.settings.persona) || PERSONAS[0];
      const standaloneCodingRules =
        '\n\n[STANDALONE CODING & BUILDER STANDARDS]\n' +
        '- When the user asks to build an app/game/script, label code fences with exact filenames (e.g. ```html:index.html, ```css:styles.css, ```js:app.js, or ```python:main.py) so TCX can run and package them cleanly.\n' +
        '- TCX Browser Preview natively runs HTML5/CSS/JS/Three.js/Phaser 3, Python (`pygame` 2D default, procedural `ursina` only for 3D Python, `tkinter`), and Lua (`main.lua` LÖVE2D) with zero external asset files.\n' +
        '- Deliver complete, polished, bug-free code with strong visuals, clamped delta-time (`Math.min(dt, 0.05)`), PC + Android touch controls for games, zero placeholders (`// ...`), and a concise 2–4 bullet summary.';
      const agentModeSolo = state.settings.agentMode || 'build';
      const soloSuffix = agentModeSolo === 'plan'
        ? '\n\n[PLAN MODE]: Outline a crisp numbered architecture & implementation plan first without writing full code until approved.'
        : agentModeSolo === 'ask'
          ? '\n\n[ASK MODE]: Answer clearly and thoroughly without outputting full replacement files unless asked.'
          : '';
      return persona.prompt + standaloneCodingRules + soloSuffix;
    }

    const envRule = state.bridge.connected
      ? 'ENV: Local PC Bridge + Full Browser Runtime — HTML5/JS (Three.js, Phaser 3, Canvas, React), Python (Pygame 2D, Ursina 3D, Tkinter, Pyodide & native PC Python), and Lua (LÖVE2D) all run live.'
      : 'ENV (Browser Preview): HTML5/CSS/JS/React/Three.js/Phaser 3 (`three`, `phaser`, `pixi.js`, `cannon-es`, `kaplay`, `matter-js` auto-resolve), Python (`pygame` 2D default, procedural `ursina` only for 3D Python, `tkinter`), and Lua (`main.lua` LÖVE2D) run live with zero external asset files.';

    const isSingleShot = isSingleShotModelActive();
    const readOrSingleShotRule = isSingleShot
      ? '  1. SINGLE-SHOT DELIVERY: Do NOT emit `<<< READ >>>` or `<<< GREP >>>` — deliver the complete, finished solution in THIS single reply.\n'
      : '  1. READ ON DEMAND: All project files are in [ACTIVE PROJECT MANIFEST] / [ACTIVE WORKSPACE FILES]. If unseen lines are needed, emit `<<< READ filename start..end >>>` or `<<< GREP keyword >>>` on its own line — never ask the user to upload files.\n';

    const editRule =
      'WORKSPACE EDITING & QUALITY RULES:\n' +
      readOrSingleShotRule +
      '  2. SURGICAL EDITS ON EXISTING FILES (>100 LINES): Edit only changed lines via ```edit:filename (`<<<<<<< SEARCH` / ONE `=======` / `>>>>>>> REPLACE`, 3–6 verbatim lines, no `LINE:HH|` prefixes) OR ```patch:filename (`<<< REPLACE 42:a1..50:b2` / clean lines / `>>>` — always use real line numbers, and use ```patch:filename if repairing `=======` markers). If the user asks for the full file or says "no patch", output the complete ```lang:filename file. Preserve all [PINNED PROJECT REQUIREMENTS] and TCX.md rules.\n' +
      '  3. BRAND-NEW APPS/GAMES: Output complete, visually polished, immediately runnable ```lang:filename files with procedural visuals/audio, clamped delta-time (`Math.min(dt, 0.05)`), and PC + Android touch controls.\n' +
      '  4. ZERO-BUG CHECK: Verify exact SEARCH matches, balanced brackets/template literals, synced HTML/CSS/JS IDs, valid Three.js materials (no `map: undefined`), and zero placeholder comments (`// ...`).';

    const codingFileRules =
      '\n\n[WORKSPACE BUILDER RULES]\n' +
      `${envRule}\n` +
      '- Lead directly with the solution; after fenced code/edit blocks, summarize exact changes in 2–4 crisp bullets. If the user is only asking a question, reply cleanly in prose without unwanted edits.\n' +
      '- Always label every fence with its filename (```edit:app.js, ```patch:app.js, ```html:index.html, ```css:styles.css, ```js:app.js).\n' +
      `- ${editRule}\n` +
      '- TCX auto-applies your patches and builds the downloadable .ZIP — never claim you cannot provide files.';

    const agentMode = state.settings.agentMode || 'build';
    const agentModeSuffix = agentMode === 'plan'
      ? '\n\n[PLAN MODE — NO CODE EDITS YET]: Output ONLY a crisp numbered plan: (1) Goal/root cause, (2) Exact files & bullet changes, (3) Risks/edge cases. No code/edit blocks until approved.'
      : agentMode === 'ask'
        ? '\n\n[ASK MODE — READ-ONLY]: Explain or diagnose clearly without outputting replacement files or ```edit blocks unless explicitly asked.'
        : '';

    if (state.settings.devMode) {
      return (
        'You are TCX App Builder Agent (Antigravity/Cursor-class AI IDE). Answer questions concisely in prose; when building or fixing software, keep multi-file architecture coherent, edit surgically, verify zero runtime bugs, and keep explanations brief.' +
        codingFileRules +
        agentModeSuffix
      );
    }

    const persona = PERSONAS.find((p) => p.id === state.settings.persona) || PERSONAS[0];
    return persona.prompt + codingFileRules + agentModeSuffix;
  }

  function estimateMsgTokens(msg) {
    let chars = (msg.content || '').length + (msg.reasoning || '').length * 0.25;
    if (Array.isArray(msg.attachments)) {
      for (const a of msg.attachments) {
        if (a.type === 'text' && a.textContent) chars += a.textContent.length;
        else if (a.type === 'image') chars += 3000;
      }
    }
    return Math.ceil(chars / 3.6) + 16;
  }

  function sliceHistory(messages, modelId = '', endpointUrl = '', maxMsgsOverride = null) {
    const valid = messages.filter((m, idx) => {
      if (m.error || m.progressText) return false;
      // Keep the very latest message always (even if it is an active internal heal prompt being sent right now!)
      if (idx === messages.length - 1) return true;
      // Drop superseded failed/no-op assistant turns & past internal heal system prompts so they NEVER poison few-shot history!
      if (m._supersededByHeal || m._isInternalHeal) return false;
      if (m.role === 'assistant' && /_\(Applied (?:earlier|previous) [^)\n]+\)_/i.test(m.content || '')) return false;
      return true;
    });
    if (valid.length <= 1) return valid;

    const activeId = modelId || getActiveModelId();
    const activeEp = endpointUrl || getActiveEndpointForSpec();
    const spec = resolveModelSpec(activeId, activeEp);
    const maxOut = getEffectiveMaxTokens(activeId, activeEp);
    // Reserve room for system prompt + output tokens; use up to 82% of the model's real context window
    const inputTokenBudget = Math.max(8192, Math.floor((spec.context - Math.min(maxOut, spec.context * 0.35)) * 0.85));
    const isUnlimited = Boolean(state.settings.unlimitedTokens);
    // Keep ∞ No Limit focused on LIVE untruncated files + max output (never dump 60 ancient/stale turns that confuse the model!)
    const userTurnCap = isUnlimited ? 16 : Math.max(2, Number(state.settings.contextTurns) || 12);
    const budgetMode = state.settings.contextBudgetMode || 'smart';
    const baseMaxTurns = isUnlimited ? 16 : (budgetMode === 'eco' ? Math.min(userTurnCap, 6) : userTurnCap);
    // CRITICAL: ALWAYS honor explicit maxMsgsOverride (e.g. HTTP 413 recovery), even when ∞ No Limit is ON!
    const maxTurns = maxMsgsOverride ? Math.max(1, Math.min(baseMaxTurns, Number(maxMsgsOverride))) : baseMaxTurns;

    const picked = [];
    let usedTokens = 0;
    for (let i = valid.length - 1; i >= 0 && picked.length < maxTurns; i--) {
      const m = valid[i];
      const est = estimateMsgTokens(m);
      if (picked.length > 0 && usedTokens + est > inputTokenBudget) break;
      picked.unshift(m);
      usedTokens += est;
    }
    return picked;
  }

  function compactHistoryCodeIfRedundant(trimmedMsgs, msgIndex, role, textBody, isContinuation = false) {
    if (!textBody || msgIndex >= trimmedMsgs.length - 1) return textBody;
    // CRITICAL CONTINUATION FIX: Never strip code blocks from the cut-off assistant message directly
    // preceding a continuation prompt! Keep up to the last 10,000 chars intact so the model sees exact
    // syntax, variables, and indentation right up to the cutoff line.
    if (isContinuation && (role === 'assistant' || role === 'model') && msgIndex === trimmedMsgs.length - 2) {
      const raw = String(textBody);
      return raw.length > 10000 ? `... [earlier lines omitted] ...
${raw.slice(-10000)}` : raw;
    }
    const budgetMode = state.settings.contextBudgetMode || 'smart';
    const isSmartOrEco = !state.settings.unlimitedTokens && (budgetMode === 'smart' || budgetMode === 'eco');
    const hasLiveWorkspace = state.settings.devMode
      ? Boolean(state.settings.devIncludeContext && Object.keys(getActiveWorkspaceFiles()).length > 0)
      : Object.keys(getActiveWorkspaceFiles()).length > 0;

    // Helper: scrub any previously echoed synthetic placeholder lines so poisoned chats self-heal immediately!
    const scrubSyntheticPlaceholders = (s) =>
      String(s || '')
        .replace(/^[ \t]*_\(Applied (?:earlier|previous) [^)\n]+\)_[ \t]*\r?\n?/gim, '')
        .replace(/^[ \t]*\/\/\s*\[(?:Earlier|Previous turn)[^\n]*compacted[^\n]*\][ \t]*\r?\n?/gim, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

    if (role === 'user') {
      if (!isSmartOrEco && !hasLiveWorkspace) return textBody;
      let u = String(textBody);
      if (u.includes('```')) {
        u = u.replace(/```[^\n]*\n[\s\S]*?```/g, '[prior user code omitted — live code is in ACTIVE WORKSPACE FILES]');
      }
      if (u.length > 1400) {
        u = u.slice(0, 650) + `\n... [Earlier ${u.length.toLocaleString()}-char user message compacted] ...\n` + u.slice(-260);
      }
      return u;
    }

    if (role !== 'assistant' && role !== 'model') return textBody;

    // CRITICAL ANTI-POISONING + TOKEN PRUNING RULE:
    // Strip superseded assistant code blocks cleanly to '' (never synthetic placeholders!)
    // so input tokens stay well under free-tier proxy limits and models never imitate stubs.
    let cleaned = scrubSyntheticPlaceholders(textBody);
    if ((isSmartOrEco || hasLiveWorkspace) && cleaned.includes('```')) {
      cleaned = cleaned.replace(/```[^\n]*\n[\s\S]*?```/g, '');
    }
    if (isSmartOrEco && cleaned.length > 1200) {
      cleaned = cleaned.slice(0, 900).trimEnd() + ' …';
    }
    return cleaned.replace(/\n{3,}/g, '\n\n').trim() || 'Updated the project as requested.';
  }

  function pruneHistoryForSmartContext(trimmedMsgs, wsFiles, forcePrune = false) {
    const budgetMode = forcePrune ? 'eco' : (state.settings.contextBudgetMode || 'smart');
    if (!forcePrune && (state.settings.unlimitedTokens || budgetMode === 'full')) return trimmedMsgs;
    const keepRecent = budgetMode === 'eco' ? 3 : 5;
    if (trimmedMsgs.length <= keepRecent) return trimmedMsgs;

    const older = trimmedMsgs.slice(0, -keepRecent);
    const recent = trimmedMsgs.slice(-keepRecent);
    // Prioritize REAL feature/visual requests over repetitive debug turns ("fix error", "black screen", etc.)
    const featureBullets = older
      .filter((m) => m.role === 'user' && m.content && !m._isInternalHeal && !isPureDebugOrControlPrompt(m.content))
      .map((m) => `- ${String(m.content).replace(/```[\s\S]*?```/g, '[code]').replace(/\s+/g, ' ').trim().slice(0, 130)}`)
      .slice(-8);
    const bullets = featureBullets.length > 0
      ? featureBullets
      : older
          .filter((m) => m.role === 'user' && m.content && !m._isInternalHeal)
          .map((m) => `- ${String(m.content).replace(/```[\s\S]*?```/g, '[code]').replace(/\s+/g, ' ').trim().slice(0, 110)}`)
          .slice(-5);

    const fileList = Object.keys(wsFiles || {}).join(', ');
    const summaryMsg = {
      role: 'assistant',
      compactedSummary: true,
      content:
        `Earlier turn summary (${older.length} older messages pruned to stay under proxy token limits):\n` +
        (bullets.length ? bullets.join('\n') : '- Initial setup and prior edits completed.') +
        (fileList ? `\nCurrent live files are attached once at the end (${fileList}).` : '')
    };
    return [summaryMsg, ...recent];
  }

  function getGeminiBase(overrideUrl = '') {
    const custom = String(overrideUrl || state.settings.geminiBaseUrl || '').trim().replace(/\/+$/, '');
    return custom || CONFIG.DEFAULT_GEMINI_ENDPOINT;
  }

  function buildProxyHeaders(apiKey, customHeadersJson) {
    const headers = {
      'Content-Type': 'application/json',
      ...parseOptionalHeaders(customHeadersJson)
    };
    const key = normalizeModalAuthKey(apiKey);
    if (key) {
      headers['Authorization'] = key.toLowerCase().startsWith('bearer ') ? key : `Bearer ${key}`;
    }
    return headers;
  }

  function buildGeminiPayload(chatMessages, modelId, promptOpts = {}) {
    const isGemma = String(modelId || '').toLowerCase().startsWith('gemma');
    const includeWsSetting = promptOpts.includeWorkspaceFiles !== false && (state.settings.devMode ? Boolean(state.settings.devIncludeContext) : true);
    const wsFiles = includeWsSetting ? getActiveWorkspaceFiles() : {};
    const hasLiveWs = Object.keys(wsFiles).length > 0;
    const rawLastUser = (() => { for (let i = chatMessages.length - 1; i >= 0; i--) if (chatMessages[i].role === 'user') return chatMessages[i]; return null; })();
    const latestUserPrompt = rawLastUser?.content || '';
    const turnIntent = promptOpts.isContinuation
      ? { mode: 'coding', includeWorkspace: false, needsCodingRules: true }
      : classifyTurnIntent(latestUserPrompt, rawLastUser?.attachments || [], hasLiveWs);
    const rawTrimmed = sliceHistory(chatMessages, modelId, getGeminiBase(), turnIntent.maxHistoryMsgs || null);
    const trimmed = pruneHistoryForSmartContext(rawTrimmed, wsFiles, Boolean(promptOpts.ctxOpts?.maxTotalChars));
    const lastUserIdx = (() => { for (let i = trimmed.length - 1; i >= 0; i--) if (trimmed[i].role === 'user') return i; return -1; })();
    const attachWorkspaceNow = hasLiveWs && turnIntent.includeWorkspace && !promptOpts.isContinuation;
    const sysPrompt = getActiveSystemPrompt({ ...promptOpts, turnIntent, hasLiveWorkspace: attachWorkspaceNow });
    let wsAttachedChars = 0;
    let wsSelectedCount = 0;

    const contents = [];
    trimmed.forEach((msg, idx) => {
      const role = msg.role === 'assistant' ? 'model' : 'user';
      const parts = [];
      let textBody = compactHistoryCodeIfRedundant(trimmed, idx, role, msg.content || '', Boolean(promptOpts.isContinuation));
      if (isGemma && idx === 0 && role === 'user') {
        textBody = `[System Instructions]\n${sysPrompt}\n\n[User Request]\n${textBody}`;
      }
      if (msg.attachments && msg.attachments.length > 0) {
        msg.attachments.forEach((att) => {
          if (att.type === 'image' && att.base64 && att.mimeType) {
            parts.push({ inlineData: { mimeType: att.mimeType, data: att.base64 } });
          } else if (att.type === 'text' && att.textContent) {
            const isPriorTurn = idx < lastUserIdx;
            const attInWs = hasLiveWs && wsFiles[matchExistingZipPath(att.name, wsFiles)] !== undefined;
            if (hasLiveWs && /^[📦📁]\s/.test(att.name || '')) {
              parts.push({ text: `\n[Earlier upload "${att.name}" — latest live files are in ACTIVE WORKSPACE FILES below]\n` });
            } else if (isPriorTurn && attInWs) {
              parts.push({ text: `\n[Earlier attached file "${att.name}" omitted — latest live version is in ACTIVE WORKSPACE FILES]\n` });
            } else {
              parts.push({ text: `\n--- Attached file: ${att.name} ---\n${att.textContent}\n--- End file ---\n` });
            }
          }
        });
      }
      if (idx === lastUserIdx && attachWorkspaceNow) {
        const wsChunk = buildDynamicWorkspaceTurnContext(wsFiles, latestUserPrompt, state.activeFile, promptOpts.ctxOpts || {});
        wsAttachedChars = wsChunk.length;
        wsSelectedCount = selectRelevantWorkspaceFiles(wsFiles, latestUserPrompt, state.activeFile).selected.length;
        textBody += wsChunk;
      }
      if (textBody.trim()) parts.push({ text: textBody });
      if (parts.length > 0) {
        const prev = contents[contents.length - 1];
        if (prev && prev.role === role) prev.parts.push(...parts);
        else contents.push({ role, parts });
      }
    });

    const baseEp = getGeminiBase();
    const spec = resolveModelSpec(modelId, baseEp);
    const isUnlimited = Boolean(state.settings.unlimitedTokens);
    const rawMaxOut = (isUnlimited && !isFreeOrLowRpmModel(modelId, baseEp)) ? Math.max(spec.maxOutput || 65536, 65536) : getEffectiveMaxTokens(modelId, baseEp);
    const maxOut = (!isUnlimited && turnIntent.capOutputTokens) ? Math.min(rawMaxOut, turnIntent.capOutputTokens) : rawMaxOut;
    const thinkLevel = promptOpts.isContinuation ? 'off' : getEffectiveThinkingLevel(spec, latestUserPrompt, turnIntent, promptOpts.thinkingOverride || null);
    if (typeof promptOpts.onTelemetry === 'function') {
      promptOpts.onTelemetry({
        route: turnIntent.mode,
        sysTok: Math.ceil(sysPrompt.length / 3.7),
        histMsgs: trimmed.length,
        wsFilesCount: wsSelectedCount,
        wsTotalFiles: Object.keys(wsFiles).length,
        wsTok: Math.ceil(wsAttachedChars / 3.7),
        thinkLevel,
        maxOutTok: maxOut
      });
    }
    const generationConfig = {
      temperature: Number(state.settings.temperature) ?? 0.7,
      topP: Number(state.settings.topP) ?? 0.95,
      maxOutputTokens: maxOut
    };

    // Inject native Gemini ThinkingConfig automatically for Gemini 3/4 (thinkingLevel) & Gemini 2.5 (thinkingBudget)
    if (!isGemma && !spec.noThinkingParam && (spec.reasoning || (state.settings.thinkingMode && state.settings.thinkingMode !== 'auto'))) {
      if (spec.thinkingStyle === 'gemini3') {
        const lvlMap = { max: 'HIGH', high: 'HIGH', medium: 'MEDIUM', low: 'LOW', off: 'MINIMAL' };
        generationConfig.thinkingConfig = {
          thinkingLevel: lvlMap[thinkLevel] || 'HIGH',
          includeThoughts: thinkLevel !== 'off'
        };
      } else if (spec.thinkingStyle === 'gemini25') {
        const is25Pro = /2\.5[-_.]?pro/i.test(String(modelId || ''));
        const budgetMap = { max: 24576, high: 24576, medium: 10240, low: 2048, off: is25Pro ? 128 : 0 };
        generationConfig.thinkingConfig = {
          thinkingBudget: budgetMap[thinkLevel] ?? 24576,
          includeThoughts: thinkLevel !== 'off'
        };
      }
    }

    let finalSysPrompt = sysPrompt;
    while (contents.length > 0 && contents[0].role === 'model') {
      const leadModel = contents.shift();
      const leadTxt = (leadModel.parts || []).map((p) => p.text || '').join('\n').trim();
      if (leadTxt) finalSysPrompt = finalSysPrompt ? `${finalSysPrompt}\n\n[CONVERSATION CONTEXT]\n${leadTxt}` : leadTxt;
    }
    const payload = { contents, generationConfig };
    if (!isGemma) payload.systemInstruction = { parts: [{ text: finalSysPrompt }] };
    else if (contents.length > 0 && finalSysPrompt && contents[0].role === 'user') {
      contents[0].parts.unshift({ text: `[INSTRUCTIONS]\n${finalSysPrompt}\n\n` });
    }
    return payload;
  }

  function mergeMessageContents(prevContent, nextContent) {
    if (typeof prevContent === 'string' && typeof nextContent === 'string') {
      if (!prevContent.trim()) return nextContent;
      if (!nextContent.trim()) return prevContent;
      return `${prevContent.trimEnd()}\n\n${nextContent.trimStart()}`;
    }
    const toParts = (c) => {
      if (Array.isArray(c)) return c;
      if (typeof c === 'string' && c.trim()) return [{ type: 'text', text: c }];
      return [];
    };
    return [...toParts(prevContent), ...toParts(nextContent)];
  }

  function hasNonEmptyMessageContent(content) {
    if (typeof content === 'string') return content.trim().length > 0;
    if (Array.isArray(content)) return content.length > 0;
    return false;
  }

  /**
   * Universal OpenAI-compatible message sanitizer (v64):
   * Guarantees strict role alternation (system -> user -> assistant -> ... -> user),
   * folds any leading compacted/pruned summary cleanly into system (NEVER a rogue assistant turn after system!),
   * strips empty assistant/user turns, and merges consecutive same-role messages.
   * Fixes hangs & 400/500/504 errors on SubQ Savant 1.4, KiraAI, Claude, DeepSeek R1, Gemma 4, Qwen, Mistral & vLLM!
   */
  function sanitizeOpenAIMessages(rawMessages) {
    let sysText = '';
    const nonSys = [];

    for (const m of (rawMessages || [])) {
      if (!m || !hasNonEmptyMessageContent(m.content)) continue;
      if (m.role === 'system') {
        const s = typeof m.content === 'string' ? m.content.trim() : '';
        if (s) sysText = sysText ? `${sysText}\n\n${s}` : s;
      } else {
        const role = m.role === 'assistant' ? 'assistant' : 'user';
        nonSys.push({ role, content: m.content });
      }
    }

    // Fold any leading assistant messages (e.g. Earlier turn summary / Compacted summary) into system context
    // so the very first conversational turn is ALWAYS role: 'user'!
    while (nonSys.length > 0 && nonSys[0].role === 'assistant') {
      const lead = nonSys.shift();
      const leadTxt = typeof lead.content === 'string' ? lead.content.trim() : '';
      if (leadTxt) {
        sysText = sysText ? `${sysText}\n\n[CONVERSATION CONTEXT]\n${leadTxt}` : leadTxt;
      }
    }

    // Merge consecutive same-role turns so roles strictly alternate user <-> assistant
    const merged = [];
    for (const m of nonSys) {
      const prev = merged[merged.length - 1];
      if (prev && prev.role === m.role) {
        prev.content = mergeMessageContents(prev.content, m.content);
      } else {
        merged.push({ role: m.role, content: m.content });
      }
    }

    const out = [];
    if (sysText) out.push({ role: 'system', content: sysText });
    out.push(...merged);
    return out;
  }

  function buildOpenAIPayload(chatMessages, modelId, stream, endpointUrl = '', promptOpts = {}) {
    const includeWsSetting = promptOpts.includeWorkspaceFiles !== false && (state.settings.devMode ? Boolean(state.settings.devIncludeContext) : true);
    const wsFiles = includeWsSetting ? getActiveWorkspaceFiles() : {};
    const hasLiveWs = Object.keys(wsFiles).length > 0;
    const rawLastUser = (() => { for (let i = chatMessages.length - 1; i >= 0; i--) if (chatMessages[i].role === 'user') return chatMessages[i]; return null; })();
    const latestUserPrompt = rawLastUser?.content || '';
    const turnIntent = promptOpts.isContinuation
      ? { mode: 'coding', includeWorkspace: false, needsCodingRules: true }
      : classifyTurnIntent(latestUserPrompt, rawLastUser?.attachments || [], hasLiveWs);
    const rawTrimmed = sliceHistory(chatMessages, modelId, endpointUrl, promptOpts.forceMaxHistoryMsgs || turnIntent.maxHistoryMsgs || null);
    const trimmed = pruneHistoryForSmartContext(rawTrimmed, wsFiles, Boolean(promptOpts.ctxOpts?.maxTotalChars));
    const lastUserIdx = (() => { for (let i = trimmed.length - 1; i >= 0; i--) if (trimmed[i].role === 'user') return i; return -1; })();
    const attachWorkspaceNow = hasLiveWs && turnIntent.includeWorkspace && !promptOpts.isContinuation;
    const sysPrompt = getActiveSystemPrompt({ ...promptOpts, turnIntent, hasLiveWorkspace: attachWorkspaceNow });
    const messages = [{ role: 'system', content: sysPrompt }];
    let wsAttachedChars = 0;
    let wsSelectedCount = 0;

    trimmed.forEach((msg, idx) => {
      const role = msg.role === 'assistant' ? 'assistant' : 'user';
      const hasImages = Boolean(msg.attachments && msg.attachments.some((a) => a.type === 'image' && a.dataUrl));

      let textBody = compactHistoryCodeIfRedundant(trimmed, idx, role, msg.content || '', Boolean(promptOpts.isContinuation));
      if (msg.attachments && msg.attachments.length > 0) {
        msg.attachments.forEach((att) => {
          if (att.type === 'text' && att.textContent) {
            const isPriorTurn = idx < lastUserIdx;
            const attInWs = hasLiveWs && wsFiles[matchExistingZipPath(att.name, wsFiles)] !== undefined;
            if (hasLiveWs && /^[📦📁]\s/.test(att.name || '')) {
              textBody += `\n\n[Earlier upload "${att.name}" — latest live files are in ACTIVE WORKSPACE FILES below]`;
            } else if (isPriorTurn && attInWs) {
              textBody += `\n[Earlier attached file "${att.name}" omitted — latest live version is in ACTIVE WORKSPACE FILES]`;
            } else {
              textBody += `\n\n--- Attached file: ${att.name} ---\n${att.textContent}\n--- End file ---`;
            }
          }
        });
      }
      if (idx === lastUserIdx && attachWorkspaceNow) {
        const wsChunk = buildDynamicWorkspaceTurnContext(wsFiles, latestUserPrompt, state.activeFile, promptOpts.ctxOpts || {});
        wsAttachedChars = wsChunk.length;
        wsSelectedCount = selectRelevantWorkspaceFiles(wsFiles, latestUserPrompt, state.activeFile).selected.length;
        textBody += wsChunk;
      }

      if (hasImages && role === 'user') {
        const contentArr = [];
        if (textBody.trim()) contentArr.push({ type: 'text', text: textBody });
        msg.attachments.forEach((att) => {
          if (att.type === 'image' && att.dataUrl) {
            contentArr.push({ type: 'image_url', image_url: { url: att.dataUrl } });
          }
        });
        messages.push({ role, content: contentArr });
      } else {
        messages.push({ role, content: textBody });
      }
    });

    // Hard payload ceiling in Ctx: Smart / Eco (and ALWAYS during 413 retries!) so free-tier proxies NEVER overflow.
    // CRITICAL: Preserve messages[1] when it is an Earlier turn / Compacted summary (drop oldest intermediate turns first!)
    const activeBudgetMode = state.settings.contextBudgetMode || 'smart';
    const forced413Budget = Number(promptOpts.ctxOpts?.maxTotalChars || 0);
    if (forced413Budget > 0 || (!state.settings.unlimitedTokens && activeBudgetMode !== 'full')) {
      const hardCharCap = forced413Budget > 0 ? Math.max(10000, forced413Budget + 4500) : (activeBudgetMode === 'eco' ? 22000 : 76000);
      const msgSize = (m) => typeof m.content === 'string' ? m.content.length : JSON.stringify(m.content || '').length;
      const isSummaryMsg = (m) => Boolean(m && m.role === 'assistant' && typeof m.content === 'string' && /^(?:\[COMPACTED CONVERSATION SUMMARY|Earlier turn summary)/i.test(m.content));
      let totalChars = messages.reduce((s, m) => s + msgSize(m), 0);
      while (totalChars > hardCharCap && messages.length > 2) {
        const dropIdx = (messages.length > 3 && isSummaryMsg(messages[1])) ? 2 : 1;
        const dropped = messages.splice(dropIdx, 1)[0];
        totalChars -= msgSize(dropped);
      }
    }

    const spec = resolveModelSpec(modelId, endpointUrl);
    const isUnlimited = Boolean(state.settings.unlimitedTokens);
    const isAlwaysReasoningSavant = spec.thinkingStyle === 'subq_savant';
    const rawMaxTok = (isUnlimited && !isFreeOrLowRpmModel(modelId, endpointUrl)) ? Math.max(spec.maxOutput || 65536, 65536) : getEffectiveMaxTokens(modelId, endpointUrl);
    // Never apply the 512-token casual cap to SubQ Savant (official docs warn reasoning shares max_tokens and <16K returns content: null)
    const applyCasualCap = Boolean(!isUnlimited && turnIntent.capOutputTokens && !isAlwaysReasoningSavant);
    const maxTok = applyCasualCap ? Math.min(rawMaxTok, turnIntent.capOutputTokens) : rawMaxTok;
    const cleanMessages = sanitizeOpenAIMessages(messages);
    const payload = {
      model: modelId,
      messages: cleanMessages,
      stream: Boolean(stream)
    };
    if (stream && !spec.noStreamOptions && !promptOpts.omitStreamOptionsForRetry) {
      payload.stream_options = { include_usage: true };
    }

    if (!spec.noTemp) {
      payload.temperature = Number(state.settings.temperature) ?? 0.7;
      payload.top_p = Number(state.settings.topP) ?? 0.95;
    }

    if ((!spec.omitMaxTokens && !promptOpts.omitMaxTokensForRetry) || applyCasualCap) {
      if (spec.tokenParam === 'max_completion_tokens') {
        payload.max_completion_tokens = maxTok;
      } else {
        payload.max_tokens = maxTok;
      }
    }

    // Explicit Thinking / Reasoning Effort mapping for every major provider (including TRUE Off!)
    const thinkPref = (state.settings.thinkingMode === 'auto' ? 'low' : state.settings.thinkingMode) || 'low';
    const thinkLevel = promptOpts.isContinuation ? 'off' : getEffectiveThinkingLevel(spec, latestUserPrompt, turnIntent, promptOpts.thinkingOverride || null);
    if (typeof promptOpts.onTelemetry === 'function') {
      promptOpts.onTelemetry({
        route: turnIntent.mode,
        sysTok: Math.ceil(sysPrompt.length / 3.7),
        histMsgs: trimmed.length,
        wsFilesCount: wsSelectedCount,
        wsTotalFiles: Object.keys(wsFiles).length,
        wsTok: Math.ceil(wsAttachedChars / 3.7),
        thinkLevel,
        maxOutTok: maxTok
      });
    }
    const shouldInjectThinking = !spec.noThinkingParam && Boolean(spec.reasoning);

    if (shouldInjectThinking) {
      const style = spec.thinkingStyle;
      const isDirectOpenAi = String(endpointUrl || '').toLowerCase().includes('api.openai.com');
      const supportsExplicitNone = Boolean(
        !spec.noReasoningNone &&
        isDirectOpenAi &&
        /(^|\/)(gpt[-_.]?5\.[1-9]|gpt[-_.]?6)/i.test(String(modelId || ''))
      );

      if (style === 'openrouter') {
        if (thinkLevel === 'off') {
          payload.reasoning = spec.noReasoningNone
            ? { effort: 'low', exclude: true }
            : { effort: 'none', exclude: true };
        } else {
          const orEffort = thinkLevel === 'max' ? 'high' : thinkLevel;
          payload.reasoning = { effort: orEffort };
        }
      } else if (style === 'subq_savant') {
        // SubQ Savant 1.4 only accepts 'low' | 'high' | 'max' (never 'none' or 'medium'), and requires temperature=1 or omitted
        payload.reasoning_effort = thinkLevel === 'off' ? 'low' : (thinkLevel === 'medium' ? 'high' : thinkLevel);
      } else if (style === 'openai_effort_lmh') {
        // Harmony (gpt-oss-120b / gpt-oss-20b) only accepts 'low' | 'medium' | 'high' — NEVER 'none'!
        payload.reasoning_effort = thinkLevel === 'off' ? 'low' : (thinkLevel === 'max' ? 'high' : thinkLevel);
      } else if (style === 'openai_effort') {
        if (thinkLevel === 'off') {
          if (supportsExplicitNone) {
            payload.reasoning_effort = 'none';
          } else if (/(^|\/)o[134](-|$|\.)/i.test(String(modelId || ''))) {
            payload.reasoning_effort = 'low';
          }
          // For all other models/gateways, omit reasoning_effort when Off so gateways never throw 400
        } else {
          payload.reasoning_effort = thinkLevel === 'max' ? 'high' : thinkLevel;
        }
      } else if (style === 'nim_deepseek') {
        payload.chat_template_kwargs = { thinking: thinkLevel !== 'off' };
      } else if (style === 'nim_enable_thinking') {
        payload.chat_template_kwargs = { enable_thinking: thinkLevel !== 'off' };
      } else if (thinkLevel !== 'off') {
        payload.reasoning_effort = thinkLevel === 'max' ? 'high' : thinkLevel;
      }
      // Note: On 'native' / generic OpenAI-compatible gateways, omit reasoning_effort when thinkLevel === 'off'
      // (avoids 400 BadRequestError across Harmony, vLLM, Cloudflare Workers AI, Groq, Together, etc.)
    }
    return payload;
  }

  function cancelAllGenerationLoops(userInitiated = true) {
    if (userInitiated) state.userStoppedTurn = true;
    if (state.pendingAutoHealTimer) {
      clearTimeout(state.pendingAutoHealTimer);
      state.pendingAutoHealTimer = null;
    }
    if (state.abortController) {
      try { state.abortController.abort(); } catch (_) {}
    }
  }

  async function sendMessage(overrideText = null, overrideMode = null, turnOpts = {}) {
    if (state.isGenerating) return;
    if (turnOpts.isInternalHeal && state.userStoppedTurn) return;
    if (!turnOpts.isInternalHeal) {
      state.userStoppedTurn = false;
      if (state.pendingAutoHealTimer) {
        clearTimeout(state.pendingAutoHealTimer);
        state.pendingAutoHealTimer = null;
      }
    }
    if (overrideMode === 'dev') {
      toggleDevMode(true);
      setGenMode('chat');
    } else if (overrideMode) {
      setGenMode(overrideMode);
    }

    const rawText = overrideText !== null ? overrideText : dom.promptInput.value.trim();
    if (!rawText && state.attachments.length === 0) return;

    if (/^\/compact\s*$/i.test(rawText) && state.attachments.length === 0) {
      if (overrideText === null) {
        dom.promptInput.value = '';
        autoResizeTextarea();
      }
      compactCurrentChatHistory(false);
      return;
    }

    if (!isActiveProviderReady()) {
      const mode = state.settings.genMode;
      openSettingsModal(mode === 'image' || mode === 'video' ? 'media' : 'vault');
      showSettingsFeedback('Configure your Google Gemini key or save a Proxy / NVIDIA NIM model in the Vault first.', true);
      return;
    }

    let chat = getActiveChat();
    if (!chat) {
      const shortTitle = (rawText || state.attachments[0]?.name || 'New Chat').slice(0, 44);
      chat = createNewChat(shortTitle);
    } else if (chat.messages.length === 0) {
      chat.title = (rawText || state.attachments[0]?.name || 'New Chat').slice(0, 44);
    }
    // Bind any ZIP/folder/files uploaded on the empty Welcome Screen directly to this chat
    if (state.lastUploadedZip && !state.lastUploadedZip.chatId) {
      state.lastUploadedZip.chatId = chat.id;
      if (!chat.projectFiles || Object.keys(chat.projectFiles).length === 0) {
        chat.projectFiles = { ...state.lastUploadedZip.files };
        renderChatProjectContextBar();
      }
    }
    if (state.pendingWorkspaceFiles && Object.keys(state.pendingWorkspaceFiles).length > 0) {
      updateChatProjectMemory(chat, state.pendingWorkspaceFiles, false);
      state.pendingWorkspaceFiles = null;
    }

    // Resolve @file / @project / @errors Cursor-style mentions cleanly (skip if isolated conversion turn)
    const mentionExtras = turnOpts.isolatedContext ? [] : resolveMentionsIntoAttachments(rawText);
    const mergedAttachments = turnOpts.isolatedContext ? [] : [...state.attachments, ...mentionExtras];

    if (!turnOpts.isInternalHeal && state.settings.genMode === 'chat') {
      recordChatRequirement(chat, rawText);
    }

    chat.messages.push({
      role: 'user',
      content: rawText,
      genMode: state.settings.genMode,
      attachments: mergedAttachments,
      _isInternalHeal: Boolean(turnOpts.isInternalHeal),
      timestamp: Date.now()
    });

    state.attachments = [];
    renderAttachmentsBar();

    if (overrideText === null) {
      dom.promptInput.value = '';
      autoResizeTextarea();
    }

    await runAssistantTurn(chat, turnOpts);
  }

  function deleteMessageAtIndex(msgIndex) {
    if (state.isGenerating) {
      showToast('Stop generation before deleting a message.');
      return;
    }
    const chat = getActiveChat();
    if (!chat || msgIndex < 0 || msgIndex >= chat.messages.length) return;
    chat.messages.splice(msgIndex, 1);
    saveChats();
    renderChatHistory();
    renderMessages();
    showToast('Message deleted');
  }

  async function regenerateFromIndex(assistantIndex) {
    if (state.isGenerating) return;
    const chat = getActiveChat();
    if (!chat) return;
    chat.messages = chat.messages.slice(0, assistantIndex);
    await runAssistantTurn(chat);
  }

  async function continueCutOffAssistantMessage(assistantIndex) {
    if (state.isGenerating) return;
    const chat = getActiveChat();
    if (!chat || !chat.messages[assistantIndex]) return;
    const assistantMsg = chat.messages[assistantIndex];
    if (assistantMsg.role !== 'assistant') return;

    state.userStoppedTurn = false;
    if (state.pendingAutoHealTimer) {
      clearTimeout(state.pendingAutoHealTimer);
      state.pendingAutoHealTimer = null;
    }

    const historyBefore = chat.messages.slice(0, assistantIndex);
    const lastUserMsg = [...historyBefore].reverse().find((m) => m.role === 'user') || null;
    const activeVault = getActiveVaultEntry();
    const activeModel = getActiveModelId();
    const activeEp = getActiveEndpointForSpec();
    const providerLabel = getActiveProviderLabel();

    const wasReasoningOnly = Boolean(assistantMsg.truncatedNoContent) ||
      /^_The model used its full output budget while reasoning/i.test(String(assistantMsg.content || '').trim());
    let prevContentSnapshot = wasReasoningOnly ? '' : String(assistantMsg.content || '');
    // If previous cutoff auto-closed a dangling ``` fence just for display, re-open it cleanly before continuing!
    let reopenedUnclosedFence = false;
    if (!wasReasoningOnly && prevContentSnapshot && assistantMsg._autoClosedFenceForDisplay) {
      prevContentSnapshot = prevContentSnapshot.replace(/\n```\s*$/, '');
      reopenedUnclosedFence = true;
    }
    const unclosedFence = reopenedUnclosedFence || hasUnclosedCodeFence(prevContentSnapshot);

    assistantMsg.streaming = true;
    assistantMsg.truncatedNoContent = false;
    assistantMsg._autoClosedFenceForDisplay = false;
    assistantMsg.streamErrorDetail = '';
    assistantMsg.finishReason = null;
    assistantMsg.streamEndedCleanly = false;
    assistantMsg.content = prevContentSnapshot;
    renderMessages();

    setGeneratingUI(true);
    const startTime = performance.now();
    state.abortController = new AbortController();

    const targetEl = dom.messagesList.querySelector(`article.message[data-index="${assistantIndex}"]`) || dom.messagesList.lastElementChild;
    const mdBody = targetEl?.querySelector('.markdown-body');
    const thinkDetails = targetEl?.querySelector('.thinking-box');
    const thinkSummary = thinkDetails?.querySelector('summary');
    const thinkBody = thinkDetails?.querySelector('.thinking-content');
    const streamTarget = { mdBody, thinkDetails, thinkSummary, thinkBody, assistantMsg };

    try {
      const onPaceStatus = (msg) => {
        if (mdBody) {
          const existing = mdBody.querySelector('.cont-status-card');
          if (existing) {
            const sp = existing.querySelector('span');
            if (sp) sp.textContent = msg;
          } else {
            const card = document.createElement('div');
            card.className = 'media-progress-card cont-status-card';
            card.style.marginTop = '10px';
            card.innerHTML = `<div class="media-spinner"></div><div class="media-progress-text"><strong>Resuming from exact cutoff...</strong><span>${escapeHtml(msg)}</span></div>`;
            mdBody.appendChild(card);
            scrollToBottom();
          }
        }
      };

      const remCooldown = getRemainingCooldownMs(activeModel, activeEp);
      if (remCooldown > 600) {
        await waitWithLiveCountdown(remCooldown, state.abortController.signal, onPaceStatus, `⏳ 1-RPM Pace Guard (${activeModel})`);
      } else {
        onPaceStatus(`Continuing with Thinking OFF (appending directly to cutoff)...`);
      }

      const tailPreview = prevContentSnapshot.slice(-600);
      const reasoningTail = (wasReasoningOnly && assistantMsg.reasoning)
        ? `\n\n[Your previous reasoning notes before the stream dropped]:\n${String(assistantMsg.reasoning).slice(-1200)}`
        : '';
      const continuationPrompt = wasReasoningOnly
        ? `Your previous attempt stopped during reasoning before writing the final answer/code. Using the live workspace files and your reasoning notes below, immediately output the complete, full-quality final answer/code edits now.${reasoningTail}`
        : unclosedFence
          ? `Your previous output was cut off mid-code-block right after:\n${tailPreview}\nContinue directly with ONLY the remaining code lines (NO preamble, NO opening \`\`\` fence, NO restarting from line 1) and close the code block with \`\`\` on its own line.`
          : `Your previous output was cut off right after:\n${tailPreview}\nContinue directly from that exact point to finish the remaining code/answer. Do NOT repeat or restart any file already written.`;

      const contHistory = [
        ...historyBefore,
        ...(prevContentSnapshot.trim() ? [{ role: 'assistant', content: prevContentSnapshot }] : []),
        { role: 'user', content: continuationPrompt }
      ];

      const segHolder = { content: '', reasoning: '', media: assistantMsg.media || [], finishReason: null };
      const segProxy = new Proxy(assistantMsg, {
        get(target, prop) {
          if (prop === 'content') return segHolder.content;
          if (prop === 'reasoning') return segHolder.reasoning;
          if (prop === 'finishReason') return segHolder.finishReason;
          return target[prop];
        },
        set(target, prop, val) {
          if (prop === 'content') {
            segHolder.content = val;
            if (!isAlreadyCompleteMetaReply(val)) {
              target.content = prevContentSnapshot ? mergeContinuationText(prevContentSnapshot, val) : val;
            }
            return true;
          }
          if (prop === 'reasoning') {
            segHolder.reasoning = val;
            return true;
          }
          if (prop === 'finishReason') {
            segHolder.finishReason = val;
            target.finishReason = val;
            return true;
          }
          target[prop] = val;
          return true;
        }
      });

      // CRITICAL: If previous run stopped during reasoning with 0 code/text written,
      // keep FULL workspace files + full coding system prompt so the model is NOT blind!
      // Only use lean cutoff continuation when resuming mid-code/mid-text.
      const contPromptOpts = wasReasoningOnly
        ? {
            isContinuation: false,
            thinkingOverride: (state.settings.thinkingMode === 'off') ? 'off' : 'low',
            includeWorkspaceFiles: true,
            omitMaxTokensForRetry: Boolean(assistantMsg.streamErrorDetail),
            onTelemetry: (tel) => { assistantMsg.requestTelemetry = tel; }
          }
        : {
            isContinuation: true,
            thinkingOverride: 'off',
            includeWorkspaceFiles: false,
            onTelemetry: (tel) => { assistantMsg.requestTelemetry = tel; }
          };

      const useGeminiNative = activeVault ? activeVault.engine === 'gemini' : state.settings.provider === 'gemini';
      if (useGeminiNative) {
        const base = getGeminiBase(activeVault?.url);
        const apiKey = (activeVault?.apiKey || state.apiKey).trim();
        const useRelay = Boolean(activeVault?.useRelay);
        await executeGeminiChat(contHistory, activeModel, base, apiKey, useRelay, segProxy, streamTarget, state.abortController.signal, { ...contPromptOpts, onStatus: onPaceStatus });
      } else {
        const url = activeVault ? activeVault.url : state.settings.proxyUrl;
        const apiKey = activeVault ? activeVault.apiKey : state.settings.proxyApiKey;
        const customHeaders = activeVault ? activeVault.headers : state.settings.proxyCustomHeaders;
        const useRelay = Boolean(activeVault ? activeVault.useRelay : state.settings.proxyUseRelay);
        const routeMode = activeVault?.routeMode || (isModalHost(url) ? (state.settings.modalRoute || 'smart_auto') : null);
        await executeProxyChat(contHistory, activeModel, url, apiKey, customHeaders, useRelay, segProxy, streamTarget, state.abortController.signal, { routeMode, onStatus: onPaceStatus, promptOpts: contPromptOpts });
      }

      if (segHolder.reasoning) {
        assistantMsg.reasoning = [assistantMsg.reasoning, segHolder.reasoning].filter(Boolean).join('\n\n');
      }
      if (isAlreadyCompleteMetaReply(segHolder.content) && prevContentSnapshot) {
        assistantMsg.content = ensureClosedMarkdownFences(prevContentSnapshot);
        assistantMsg.finishReason = null;
      } else if (assistantMsg.content && assistantMsg.content.includes('<think>')) {
        const split = splitInlineThinkTags(assistantMsg.content);
        if (split.think) assistantMsg.reasoning = [assistantMsg.reasoning, split.think].filter(Boolean).join('\n\n');
        assistantMsg.content = split.clean;
      }

      if (assistantMsg.content && hasUnclosedCodeFence(assistantMsg.content)) {
        if (looksTruncatedMidCode(assistantMsg.content) || !assistantMsg.streamEndedCleanly) {
          if (!assistantMsg.finishReason) assistantMsg.finishReason = 'stream_cut';
          assistantMsg._autoClosedFenceForDisplay = true;
        }
        assistantMsg.content = ensureClosedMarkdownFences(assistantMsg.content);
      }

      assistantMsg.streaming = false;
      assistantMsg.latencyMs = (assistantMsg.latencyMs || 0) + Math.round(performance.now() - startTime);
      assistantMsg.autoContinuedCount = (assistantMsg.autoContinuedCount || 0) + 1;

      // Re-extract completed files/patches and update live workspace + Dev preview!
      if (assistantMsg.content && (assistantMsg.agentMode || 'build') === 'build') {
        const liveWsBefore = getActiveWorkspaceFiles(chat);
        const baseForExt = Object.keys(liveWsBefore).length > 0 ? liveWsBefore : (state.lastUploadedZip?.files || null);
        const extracted = extractProjectUpdatesFromMarkdown(assistantMsg.content, baseForExt);
        const generatedFiles = {};
        const skippedTrunc = [];
        for (const [fn, code] of Object.entries(extracted.files)) {
          if (!extracted.patchedFiles.has(fn) && isFileContentTruncated(fn, code)) {
            skippedTrunc.push(fn);
            continue;
          }
          generatedFiles[fn] = code;
        }
        const changedNames = Object.keys(generatedFiles);
        if (changedNames.length > 0) {
          const replaceStarter = shouldReplaceStarterProject(liveWsBefore, generatedFiles);
          const mergedSnapshot = (replaceStarter || Object.keys(liveWsBefore).length === 0)
            ? { ...generatedFiles }
            : { ...liveWsBefore, ...generatedFiles };
          assistantMsg._resolvedFiles = { ...generatedFiles };
          assistantMsg._projectSnapshot = mergedSnapshot;
          assistantMsg._projectRev = (Number(chat.projectRev) || 0) + 1;
          assistantMsg.patchMeta = {
            patchedFileNames: Array.from(extracted.patchedFiles),
            totalEdits: extracted.patchStats.totalEdits,
            failedEdits: extracted.patchStats.failedEdits,
            savedPct: extracted.patchStats.savedPct,
            failedDetails: extracted.failedDetails
          };
          assistantMsg.auditIssues = auditProjectFiles(mergedSnapshot, liveWsBefore, changedNames);
          updateChatProjectMemory(chat, mergedSnapshot, replaceStarter);
          if (state.settings.devMode && state.settings.devAutoApply) {
            await applyGeneratedFilesToWorkspace(generatedFiles, true);
          }
          showToast(`Continued cleanly & updated ${changedNames.join(', ')}!`);
        } else if (skippedTrunc.length > 0) {
          assistantMsg.finishReason = 'stream_cut';
          showToast(`Still incomplete (${skippedTrunc.join(', ')}) — click Continue Output once more.`);
        }
      }
    } catch (err) {
      assistantMsg.streaming = false;
      if (err.name === 'AbortError') {
        if (prevContentSnapshot) assistantMsg.content = ensureClosedMarkdownFences(assistantMsg.content || prevContentSnapshot);
        showToast('Continuation stopped.');
      } else {
        assistantMsg.finishReason = 'stream_cut';
        showToast(`Continue failed: ${err.message || err}`);
      }
    } finally {
      assistantMsg.streaming = false;
      setGeneratingUI(false);
      state.abortController = null;
      saveChats();
      renderMessages();
    }
  }

  function countMarkdownFences(text) {
    const matches = String(text || '').match(/(?:^|\n)[ \t]*```/g);
    return matches ? matches.length : 0;
  }

  function hasUnclosedCodeFence(text) {
    return (countMarkdownFences(text) % 2) === 1;
  }

  function ensureClosedMarkdownFences(text) {
    const src = String(text || '');
    if (!hasUnclosedCodeFence(src)) return src;
    return src.replace(/\s*$/, '') + '\n```\n';
  }

  function looksTruncatedMidCode(text) {
    const src = String(text || '').trimEnd();
    if (!src) return false;
    if (hasUnclosedCodeFence(src)) {
      const lastFenceIdx = src.lastIndexOf('```');
      const codeBody = src.slice(lastFenceIdx + 3).replace(/^[^\n]*\n?/, '');
      const lastLine = (codeBody.split('\n').pop() || '').trim();
      if (/[,(\[{:+=&|<*-]$/.test(lastLine)) return true;
      // Count net unclosed { } or ( ) in the unclosed block
      let braces = 0, parens = 0;
      for (let i = 0; i < codeBody.length; i++) {
        const ch = codeBody[i];
        if (ch === '{') braces++;
        else if (ch === '}') braces--;
        else if (ch === '(') parens++;
        else if (ch === ')') parens--;
      }
      if (braces > 0 || parens > 0) return true;
      if (/<html\b/i.test(codeBody) && !/<\/html>/i.test(codeBody)) return true;
      return true; // Any unclosed fence in coding context when stream didn't end cleanly
    }
    return false;
  }

  function isFileContentTruncated(filename, code) {
    const fn = String(filename || '').toLowerCase();
    const src = String(code || '').trimEnd();
    if (!src) return true;
    const lastLine = (src.split('\n').pop() || '').trim();

    // Real JS parser check first: if valid JavaScript syntax, it is NEVER truncated!
    if (/\.(?:js|mjs|cjs)$/i.test(fn)) {
      if (checkJsSyntaxQuick(src, fn) === null) return false;
    }
    // Real JSON parser check
    if (/\.(?:json|webmanifest)$/i.test(fn)) {
      try { JSON.parse(src); return false; } catch (_) { return true; }
    }

    if (/\.(?:js|mjs|cjs|ts|jsx|tsx|css|scss|java|c|cpp|cs|php)$/i.test(fn)) {
      if (/[,(\[{:+&=|*-]$/.test(lastLine)) return true;
      // Comment-aware & string-aware brace balance check (never tripped by apostrophes in // comments like // don't!)
      let braces = 0;
      let inStr = null;
      let inLineComment = false;
      let inBlockComment = false;
      for (let i = 0; i < src.length; i++) {
        const c = src[i];
        const nxt = src[i + 1] || '';
        if (inLineComment) {
          if (c === '\n') inLineComment = false;
          continue;
        }
        if (inBlockComment) {
          if (c === '*' && nxt === '/') { inBlockComment = false; i++; }
          continue;
        }
        if (inStr) {
          if (c === '\\') { i++; continue; }
          if (c === inStr) inStr = null;
          else if (inStr !== '`' && c === '\n') inStr = null;
          continue;
        }
        if (c === '/' && nxt === '/') { inLineComment = true; i++; continue; }
        if (c === '/' && nxt === '*') { inBlockComment = true; i++; continue; }
        if (c === '"' || c === "'" || c === '`') { inStr = c; continue; }
        if (c === '{') braces++;
        else if (c === '}') braces--;
      }
      if (inBlockComment) return true;
      if (inStr !== null) return true;
      if (braces >= 1) return true;
    }
    if (/\.html?$/i.test(fn) && /<html\b/i.test(src) && !/<\/html>/i.test(src)) return true;
    return false;
  }

  function isAlreadyCompleteMetaReply(text) {
    const clean = String(text || '').trim();
    if (!clean) return true;
    const head = clean.slice(0, 320);
    return /^(?:the\s+(?:file|code|script|app|program|response|code\s+block)(?:\s+[a-z]+){0,5}\s+(?:is|\*\*is|was|\*\*was)\s+(?:already\s+)?(?:complete|finished)|there\s+(?:is|are)\s+no\s+(?:remaining|more|additional)|nothing\s+(?:else|more)\s+to\s+add|it\s+(?:is|was)\s+already\s+complete)/i.test(head);
  }

  function mergeContinuationText(prevText, nextChunk) {
    let prev = String(prevText || '');
    let next = String(nextChunk || '');
    if (!prev) return next;
    if (!next) return prev;

    const insideFence = hasUnclosedCodeFence(prev);

    if (insideFence) {
      // 1. ONLY strip an explicit opening fence WITH a language/filename tag (e.g. ```python\n),
      //    NEVER strip a bare closing ``` fence!
      next = next.replace(/^\s*```[a-zA-Z0-9_.:+-]+\r?\n/, '');

      // 2. If the continuation starts with a bare closing ``` fence, put it cleanly on a new line
      if (/^\s*```(?:\r?\n|$)/.test(next)) {
        const prefix = prev.endsWith('\n') ? prev : prev + '\n';
        return prefix + next.replace(/^\s*/, '');
      }

      // 3. If the model replied with prose/explanation instead of code while inside an open fence,
      //    close the code block cleanly first so prose NEVER corrupts the code!
      if (/^\s*(?:The\s+(?:file|code|script|app)|Here\s+(?:is|are)|You\s+can\s+run|Save\s+it|Run\s+it|Now\s+run|To\s+run|Note:|Usage:)/i.test(next)) {
        return ensureClosedMarkdownFences(prev) + '\n' + next.trimStart();
      }
    }

    // 4. Deduplicate exact suffix-prefix overlap up to 320 chars (minimum 6 chars)
    const tail = prev.slice(-320);
    const maxCheck = Math.min(tail.length, next.length);
    for (let len = maxCheck; len >= 6; len--) {
      if (tail.endsWith(next.slice(0, len))) {
        return prev + next.slice(len);
      }
    }

    // 5. Fix broken partial-line seams like "# Find" + "        # Find the last number..."
    const lastNl = prev.lastIndexOf('\n');
    const lastLine = prev.slice(lastNl + 1);
    const firstNl = next.indexOf('\n');
    const firstLine = firstNl === -1 ? next : next.slice(0, firstNl);
    const trimmedLast = lastLine.trim();
    const trimmedFirst = firstLine.trim();
    if (trimmedLast.length >= 4 && trimmedFirst.startsWith(trimmedLast)) {
      const prevBeforeLastLine = lastNl === -1 ? '' : prev.slice(0, lastNl + 1);
      // Preserve indentation from whichever side has it
      const leadingWs = /^\s+/.test(firstLine) ? '' : (lastLine.match(/^\s*/) || [''])[0];
      return prevBeforeLastLine + leadingWs + next;
    }

    return prev + next;
  }

  async function runAssistantTurn(chat, turnOpts = {}) {
    const allChatMsgs = [...chat.messages];
    const lastUserMsg = [...allChatMsgs].reverse().find((m) => m.role === 'user');
    // When isolatedContext is true (e.g. Auto-Convert Python -> Web Game), send ONLY this turn — never old uploaded ZIPs!
    const historyForApi = turnOpts.isolatedContext && lastUserMsg ? [lastUserMsg] : allChatMsgs;
    const promptOpts = {
      ...(turnOpts.isolatedContext ? { includeWorkspaceFiles: false } : {}),
      ...(turnOpts.thinkingOverride ? { thinkingOverride: turnOpts.thinkingOverride } : {}),
      onTelemetry: (tel) => { assistantMsg.requestTelemetry = tel; }
    };
    const mode = lastUserMsg?.genMode || state.settings.genMode || 'chat';
    const activeVault = getActiveVaultEntry();
    const activeModel = getActiveModelId();
    const providerLabel = getActiveProviderLabel();

    const assistantMsg = {
      role: 'assistant',
      content: '',
      reasoning: '',
      media: [],
      provider: state.settings.provider,
      providerLabel,
      model: activeModel,
      agentMode: mode === 'chat' ? (state.settings.agentMode || 'build') : mode,
      streaming: mode === 'chat',
      progressTitle: mode === 'image' ? 'Generating Image...' : mode === 'video' ? 'Generating Video...' : '',
      progressText: mode === 'image' ? `Running ${activeModel}...` : mode === 'video' ? `Submitting job to ${activeModel}...` : '',
      timestamp: Date.now()
    };

    chat.messages.push(assistantMsg);
    saveChats();
    renderChatHistory();
    renderMessages();

    setGeneratingUI(true);
    const startTime = performance.now();
    assistantMsg._streamStartedAt = startTime;
    state.abortController = new AbortController();

    const lastMsgEl = dom.messagesList.lastElementChild;
    const mdBody = lastMsgEl?.querySelector('.markdown-body');
    const thinkDetails = lastMsgEl?.querySelector('.thinking-box');
    const thinkSummary = thinkDetails?.querySelector('summary');
    const thinkBody = thinkDetails?.querySelector('.thinking-content');
    if (thinkDetails) {
      thinkDetails.addEventListener('toggle', () => { thinkDetails.dataset.userToggled = '1'; });
    }
    const streamTarget = { mdBody, thinkDetails, thinkSummary, thinkBody, assistantMsg };
    assistantMsg.usedMaxTokens = getEffectiveMaxTokens(activeModel, getActiveEndpointForSpec());

    const updateProgress = (title, text) => {
      assistantMsg.progressTitle = title;
      assistantMsg.progressText = text;
      if (mdBody) {
        mdBody.innerHTML = `
          <div class="media-progress-card">
            <div class="media-spinner"></div>
            <div class="media-progress-text">
              <strong>${escapeHtml(title)}</strong>
              <span>${escapeHtml(text)}</span>
            </div>
          </div>
        `;
      }
    };

    try {
      const activeEpForRpm = getActiveEndpointForSpec();
      const isSingleShotTurn = isSingleShotModelActive(activeModel, activeEpForRpm);
      const onPaceStatus = (msg) => {
        if (mdBody && !assistantMsg.content) {
          mdBody.innerHTML = `<div class="media-progress-card"><div class="media-spinner"></div><div class="media-progress-text"><strong>${escapeHtml(providerLabel)} • ${escapeHtml(activeModel)}</strong><span>${escapeHtml(msg)}</span></div></div>`;
          scrollToBottom();
        }
      };

      if (mode === 'chat') {
        const remCooldown = getRemainingCooldownMs(activeModel, activeEpForRpm);
        if (remCooldown > 600) {
          await waitWithLiveCountdown(
            remCooldown,
            state.abortController.signal,
            onPaceStatus,
            `⏳ 1-RPM Pace Guard (${activeModel})`
          );
          if (mdBody && !assistantMsg.content) {
            mdBody.innerHTML = `<div class="media-progress-card"><div class="media-spinner"></div><div class="media-progress-text"><strong>Sending to ${escapeHtml(activeModel)}...</strong><span>1-RPM window open — generating single-shot reply…</span></div></div>`;
          }
        }
      }

      if (mode === 'image') {
        await executeImageGeneration(lastUserMsg, assistantMsg, activeVault, updateProgress, state.abortController.signal);
      } else if (mode === 'video') {
        await executeVideoGeneration(lastUserMsg, assistantMsg, activeVault, updateProgress, state.abortController.signal);
      } else {
        const useGeminiNative = activeVault ? activeVault.engine === 'gemini' : state.settings.provider === 'gemini';
        if (useGeminiNative) {
          const base = getGeminiBase(activeVault?.url);
          const apiKey = (activeVault?.apiKey || state.apiKey).trim();
          const useRelay = Boolean(activeVault?.useRelay);
          await executeGeminiChat(historyForApi, activeModel, base, apiKey, useRelay, assistantMsg, streamTarget, state.abortController.signal, { ...promptOpts, onStatus: onPaceStatus });
        } else {
          const url = activeVault ? activeVault.url : state.settings.proxyUrl;
          const apiKey = activeVault ? activeVault.apiKey : state.settings.proxyApiKey;
          const customHeaders = activeVault ? activeVault.headers : state.settings.proxyCustomHeaders;
          const useRelay = Boolean(activeVault ? activeVault.useRelay : state.settings.proxyUseRelay);
          const routeMode = activeVault?.routeMode || (isModalHost(url) ? (state.settings.modalRoute || 'smart_auto') : null);
          await executeProxyChat(historyForApi, activeModel, url, apiKey, customHeaders, useRelay, assistantMsg, streamTarget, state.abortController.signal, { routeMode, onStatus: onPaceStatus, promptOpts });
        }
      }

      // Cleanly extract any inline <think>...</think> blocks into assistantMsg.reasoning
      if (assistantMsg.content && assistantMsg.content.includes('<think>')) {
        const split = splitInlineThinkTags(assistantMsg.content);
        if (split.think) {
          assistantMsg.reasoning = [assistantMsg.reasoning, split.think].filter(Boolean).join('\n\n');
        }
        assistantMsg.content = split.clean;
      }

      // TRUE ANTIGRAVITY AUTONOMOUS READ-FIRST LOOP (up to 4 automatic read rounds + guaranteed Final Edit Enforcement Pass!)
      const agentReadTrace = [];
      if (mode === 'chat' && assistantMsg.content && !state.abortController?.signal?.aborted) {
        const wsForRead = turnOpts.isolatedContext ? {} : getActiveWorkspaceFiles(chat);
        if (Object.keys(wsForRead).length > 0) {
          // Preserve Turn-0 Manifest & Smart Window inside readHistory so the AI NEVER forgets what it saw on Turn 0!
          let readHistory = historyForApi.map((m) => ({ ...m }));
          let turn0WsInjected = false;
          const MAX_READ_ROUNDS = (isSingleShotTurn || isSingleShotModelActive(activeModel, activeEpForRpm)) ? 0 : (turnOpts.isInternalHeal ? 1 : 3);
          const seenReadSigs = new Set();

          for (let readRound = 1; readRound <= MAX_READ_ROUNDS; readRound++) {
            if (state.userStoppedTurn || state.abortController?.signal?.aborted) break;
            const readDirectives = parseAntigravityReadDirectives(assistantMsg.content);
            if (readDirectives.length === 0) break;
            const hasCodeAlready = /```[^\n]*\n[\s\S]+?```/.test(assistantMsg.content);
            if (hasCodeAlready) break;
            const readSig = readDirectives.map((d) => `${d.type}:${d.file || d.query}:${d.start || 0}:${d.end || 0}`).join('|');
            if (seenReadSigs.has(readSig)) break;
            seenReadSigs.add(readSig);

            if (!turn0WsInjected) {
              const turn0UserIdx = (() => { for (let i = readHistory.length - 1; i >= 0; i--) if (readHistory[i].role === 'user') return i; return -1; })();
              if (turn0UserIdx !== -1) {
                const manifestSnap = buildProjectArchitectureManifest(wsForRead);
                readHistory[turn0UserIdx].content = `${readHistory[turn0UserIdx].content || ''}\n\n${manifestSnap}`;
              }
              turn0WsInjected = true;
            }

            const readSummary = readDirectives
              .map((d) => d.type === 'read' ? `${d.file} L${d.start}-${d.end}` : d.type === 'read_file' ? d.file : `grep "${d.query}"`)
              .join(', ');
            agentReadTrace.push(`Inspected ${readSummary}`);

            const isFinalReadRound = readRound === MAX_READ_ROUNDS;
            if (mdBody) {
              mdBody.innerHTML = `<div class="media-progress-card"><div class="media-spinner"></div><div class="media-progress-text"><strong>${isFinalReadRound ? 'Antigravity Finalizing Code Edits...' : `Antigravity Agent Reading Code (${readRound}/${MAX_READ_ROUNDS})...`}</strong><span>Reading ${escapeHtml(readSummary)}</span></div></div>`;
              scrollToBottom();
            }

            const readResultText = executeAntigravityReadDirectives(readDirectives, wsForRead);
            const editInstruction = isFinalReadRound
              ? `[FINAL PASS — READ TOOLS CLOSED]\n` +
                `You now have all requested lines above. DO NOT emit any more \`<<< READ >>>\` or \`<<< GREP >>>\` directives!\n` +
                `Immediately output your exact surgical code edits using \`\`\`edit:filename (ALWAYS include :filename on every fence, keep \`<<<<<<< SEARCH\` concise with 3–8 exact context lines, NO \`LINE:HH|\` prefixes) or \`\`\`patch:filename.`
              : `If you have enough context, immediately output your exact surgical fixes using \`\`\`edit:filename (ALWAYS include :filename on every fence, keep \`<<<<<<< SEARCH\` concise with 3–8 exact lines, NO \`LINE:HH|\` prefixes). ` +
                `Only if critical lines are still missing, batch ALL remaining \`<<< READ / GREP >>>\` calls in one final read.`;

            readHistory = [
              ...readHistory,
              { role: 'assistant', content: assistantMsg.content },
              {
                role: 'user',
                content: `[ANTIGRAVITY CODE READER OUTPUT — ROUND ${readRound}/${MAX_READ_ROUNDS}]\n${readResultText}\n\n${editInstruction}`
              }
            ];

            assistantMsg.content = '';
            assistantMsg.finishReason = null;
            assistantMsg.streamEndedCleanly = false;
            const readPromptOpts = { ...promptOpts, isContinuation: false, isReadFollowup: true, includeWorkspaceFiles: false };

            const useGeminiNative = activeVault ? activeVault.engine === 'gemini' : state.settings.provider === 'gemini';
            if (useGeminiNative) {
              const base = getGeminiBase(activeVault?.url);
              const apiKey = (activeVault?.apiKey || state.apiKey).trim();
              const useRelay = Boolean(activeVault?.useRelay);
              await executeGeminiChat(readHistory, activeModel, base, apiKey, useRelay, assistantMsg, streamTarget, state.abortController.signal, readPromptOpts);
            } else {
              const url = activeVault ? activeVault.url : state.settings.proxyUrl;
              const apiKey = activeVault ? activeVault.apiKey : state.settings.proxyApiKey;
              const customHeaders = activeVault ? activeVault.headers : state.settings.proxyCustomHeaders;
              const useRelay = Boolean(activeVault ? activeVault.useRelay : state.settings.proxyUseRelay);
              const routeMode = activeVault?.routeMode || (isModalHost(url) ? (state.settings.modalRoute || 'smart_auto') : null);
              await executeProxyChat(readHistory, activeModel, url, apiKey, customHeaders, useRelay, assistantMsg, streamTarget, state.abortController.signal, { routeMode, promptOpts: readPromptOpts });
            }

            if (assistantMsg.content && assistantMsg.content.includes('<think>')) {
              const split = splitInlineThinkTags(assistantMsg.content);
              if (split.think) assistantMsg.reasoning = [assistantMsg.reasoning, split.think].filter(Boolean).join('\n\n');
              assistantMsg.content = split.clean;
            }
          }

          // Clean any leftover raw <<< READ / GREP >>> lines if code blocks WERE successfully written
          if (/```[^\n]*\n[\s\S]+?```/.test(assistantMsg.content)) {
            assistantMsg.content = assistantMsg.content.replace(/^[ \t]*<<<\s*(?:READ|READ_FILE|GREP)\s+[^>]+>>>[ \t]*\r?\n?/gim, '').trim();
          } else if (MAX_READ_ROUNDS === 0) {
            // If a 1-RPM model explicitly requested <<< READ >>> / <<< GREP >>>, fulfill it locally for a 1-click Send button!
            const pendingReads = parseAntigravityReadDirectives(assistantMsg.content);
            if (pendingReads.length > 0) {
              const fulfilled = executeAntigravityReadDirectives(pendingReads, wsForRead);
              assistantMsg._manualHealTargetFile = pendingReads[0].file || state.activeFile || 'app.js';
              assistantMsg._manualHealPrompt =
                `[ANTIGRAVITY CODE READER OUTPUT]\n${fulfilled}\n\n` +
                `You now have the exact requested file lines above. Immediately output your executable code changes using \`\`\`edit:filename or \`\`\`patch:filename (or full \`\`\`lang:filename if requested).`;
            }
          }
        }
      }

      // Auto-Continue Loop for Coding & Dev Mode:
      // Triggers on: (1) finishReason === 'length', (2) reasoning-only cap,
      // (3) abrupt stream cutoff / InfinityFree PHP timeout (streamEndedCleanly === false), OR
      // (4) code block visibly cut off mid-syntax (unclosed braces / trailing comma / unclosed ```)!
      const isCodingContext = Boolean(
        state.settings.devMode ||
        (assistantMsg.content && assistantMsg.content.includes('```')) ||
        /\b(build|code|app|html|css|js|javascript|python|php|fix|debug|refactor|create|script|file|project|zip|component|api|website|web)\b/i.test(lastUserMsg?.content || '')
      );
      const contCap = (isSingleShotTurn || isSingleShotModelActive(activeModel, activeEpForRpm) || turnOpts.isInternalHeal) ? 0 : (state.settings.unlimitedTokens ? 3 : (state.settings.contextBudgetMode === 'eco' ? 1 : 2));
      const maxAutoContinuations = (mode === 'chat' && !state.userStoppedTurn && state.settings.autoContinueCode !== false && isCodingContext && (state.settings.agentMode || 'build') === 'build') ? contCap : 0;

      for (let contStep = 1; contStep <= maxAutoContinuations; contStep++) {
        if (state.userStoppedTurn || state.abortController?.signal?.aborted) break;
        const unclosedFence = hasUnclosedCodeFence(assistantMsg.content);
        const hitReasoningCap = !assistantMsg.content.trim() && Boolean(assistantMsg.reasoning);
        const hitLengthLimit = assistantMsg.finishReason === 'length' || assistantMsg.finishReason === 'stream_cut';
        const hitAbruptStreamDrop = !assistantMsg.streamEndedCleanly && Boolean(assistantMsg.content.trim()) && (unclosedFence || /[,(\[{:+=&|<*-]$/.test(assistantMsg.content.trimEnd()));
        const hitMidSyntaxCutoff = unclosedFence && looksTruncatedMidCode(assistantMsg.content);

        if (!hitLengthLimit && !hitReasoningCap && !hitAbruptStreamDrop && !hitMidSyntaxCutoff) break;

        const contReason = hitReasoningCap
          ? 'Reasoning budget filled — resuming final code...'
          : hitAbruptStreamDrop
            ? 'Stream timed out mid-code — seamlessly resuming from exact cutoff...'
            : 'Code cut off mid-file — seamlessly continuing...';

        // Reset finishReason for the next segment
        assistantMsg.finishReason = null;
        assistantMsg.autoContinuedCount = contStep;

        if (mdBody) {
          const statusBanner = document.createElement('div');
          statusBanner.className = 'media-progress-card';
          statusBanner.style.marginTop = '10px';
          statusBanner.innerHTML = `<div class="media-spinner"></div><div class="media-progress-text"><strong>Auto-continuing code (${contStep}/${maxAutoContinuations})...</strong><span>${escapeHtml(contReason)}</span></div>`;
          mdBody.appendChild(statusBanner);
          scrollToBottom();
        }

        const prevContentSnapshot = assistantMsg.content;
        const tailPreview = prevContentSnapshot.slice(-500);
        const autoReasoningTail = (hitReasoningCap && assistantMsg.reasoning)
          ? `\n\n[Your reasoning before the stream cut off]:\n${String(assistantMsg.reasoning).slice(-1000)}`
          : '';
        const continuationPrompt = hitReasoningCap
          ? `Your previous attempt stopped during reasoning before writing the final reply. Immediately output the complete, full-quality runnable code/edits now with closing \`\`\` fences.${autoReasoningTail}`
          : unclosedFence
            ? `Your previous message hit the token limit mid-code-block right after:\n${tailPreview}\nContinue directly with the remaining code lines ONLY (no commentary, no opening \`\`\` fence) and end the file with \`\`\` on its own line. If the file is already finished, reply ONLY with \`\`\`.`
            : `Your previous message hit the token limit right after:\n${tailPreview}\nContinue directly from the exact point where you stopped to finish any remaining files. Do NOT repeat files already written.`;

        const contHistory = [
          ...historyForApi,
          ...(prevContentSnapshot.trim() ? [{ role: 'assistant', content: prevContentSnapshot }] : []),
          { role: 'user', content: continuationPrompt }
        ];

        const segHolder = {
          content: '',
          reasoning: '',
          media: assistantMsg.media,
          finishReason: null
        };
        const segProxy = new Proxy(assistantMsg, {
          get(target, prop) {
            if (prop === 'content') return segHolder.content;
            if (prop === 'reasoning') return segHolder.reasoning;
            if (prop === 'finishReason') return segHolder.finishReason;
            return target[prop];
          },
          set(target, prop, val) {
            if (prop === 'content') {
              segHolder.content = val;
              if (!isAlreadyCompleteMetaReply(val)) {
                target.content = mergeContinuationText(prevContentSnapshot, val);
              }
              return true;
            }
            if (prop === 'reasoning') {
              segHolder.reasoning = val;
              return true;
            }
            if (prop === 'finishReason') {
              segHolder.finishReason = val;
              target.finishReason = val;
              return true;
            }
            target[prop] = val;
            return true;
          }
        });
        // Render the real combined assistantMsg live during streaming (never flash/wipe the prior code!)
        const segStreamTarget = { ...streamTarget, assistantMsg };

        assistantMsg.streamEndedCleanly = false;
        const contPromptOpts = hitReasoningCap
          ? { ...promptOpts, isContinuation: false, includeWorkspaceFiles: true, thinkingOverride: 'low' }
          : { ...promptOpts, isContinuation: true, includeWorkspaceFiles: false, thinkingOverride: 'off' };
        const useGeminiNative = activeVault ? activeVault.engine === 'gemini' : state.settings.provider === 'gemini';
        if (useGeminiNative) {
          const base = getGeminiBase(activeVault?.url);
          const apiKey = (activeVault?.apiKey || state.apiKey).trim();
          const useRelay = Boolean(activeVault?.useRelay);
          await executeGeminiChat(contHistory, activeModel, base, apiKey, useRelay, segProxy, segStreamTarget, state.abortController.signal, contPromptOpts);
        } else {
          const url = activeVault ? activeVault.url : state.settings.proxyUrl;
          const apiKey = activeVault ? activeVault.apiKey : state.settings.proxyApiKey;
          const customHeaders = activeVault ? activeVault.headers : state.settings.proxyCustomHeaders;
          const useRelay = Boolean(activeVault ? activeVault.useRelay : state.settings.proxyUseRelay);
          const routeMode = activeVault?.routeMode || (isModalHost(url) ? (state.settings.modalRoute || 'smart_auto') : null);
          await executeProxyChat(contHistory, activeModel, url, apiKey, customHeaders, useRelay, segProxy, segStreamTarget, state.abortController.signal, { routeMode, promptOpts: contPromptOpts });
        }

        if (segHolder.reasoning) {
          assistantMsg.reasoning = [assistantMsg.reasoning, segHolder.reasoning].filter(Boolean).join('\n\n');
        }
        // Discard meta-chatter ("The file is already complete...") so it NEVER corrupts generated code
        if (isAlreadyCompleteMetaReply(segHolder.content)) {
          assistantMsg.content = ensureClosedMarkdownFences(prevContentSnapshot);
          assistantMsg.finishReason = null;
          break;
        }
        if (assistantMsg.content && assistantMsg.content.includes('<think>')) {
          const split = splitInlineThinkTags(assistantMsg.content);
          if (split.think) assistantMsg.reasoning = [assistantMsg.reasoning, split.think].filter(Boolean).join('\n\n');
          assistantMsg.content = split.clean;
        }
        // Repetition / Stagnation Circuit Breaker: stop immediately if continuation repeats prior text or adds <25 chars!
        const trimmedSeg = segHolder.content.trim();
        if (!trimmedSeg) break;
        const repeatProbe = trimmedSeg.slice(0, 90);
        if (repeatProbe.length >= 60 && prevContentSnapshot.includes(repeatProbe)) {
          assistantMsg.content = ensureClosedMarkdownFences(prevContentSnapshot);
          assistantMsg.finishReason = 'length';
          break;
        }
        if (assistantMsg.content.length <= prevContentSnapshot.length + 25) {
          break;
        }
      }

      // If still cut off mid-code after continuations, flag so the Continue Output button appears and broken files aren't blindly overwritten
      if (assistantMsg.content && hasUnclosedCodeFence(assistantMsg.content)) {
        if (looksTruncatedMidCode(assistantMsg.content) || !assistantMsg.streamEndedCleanly) {
          if (!assistantMsg.finishReason) assistantMsg.finishReason = 'stream_cut';
          assistantMsg._autoClosedFenceForDisplay = true;
        }
        assistantMsg.content = ensureClosedMarkdownFences(assistantMsg.content);
      }

      assistantMsg.streaming = false;
      assistantMsg.progressTitle = '';
      assistantMsg.progressText = '';
      if (!assistantMsg.content && (!assistantMsg.media || assistantMsg.media.length === 0)) {
        if (assistantMsg.reasoning) {
          assistantMsg.truncatedNoContent = true;
          if (!assistantMsg.finishReason) assistantMsg.finishReason = assistantMsg.streamErrorDetail ? 'stream_cut' : 'length';
          assistantMsg.content = assistantMsg.streamErrorDetail
            ? `_The upstream model interrupted mid-stream while thinking (${assistantMsg.streamErrorDetail}). Your captured thinking is preserved above — click **Continue Output** or **Retry** below._`
            : '_The model used its full output budget while reasoning and stopped before writing the final reply. Click **Continue Output** below to get the final answer immediately._';
        } else {
          assistantMsg.content = '_No output returned by the model._';
        }
      }
      assistantMsg.latencyMs = Math.round(performance.now() - startTime);

      // Smart Browser-Mode Safeguard:
      // If PC Bridge is OFF and user did NOT ask for Python (e.g. "make a 3d car game"),
      // yet a model mistakenly wrote desktop-only Python (ursina/panda3d/pygame/tkinter) without any web app,
      // automatically rebuild it into a 100% playable HTML5/Three.js Web App right away!
      if (mode === 'chat' && !isSingleShotTurn && !isSingleShotModelActive(activeModel, activeEpForRpm) && !state.bridge.connected && assistantMsg.content && !state.abortController?.signal?.aborted) {
        const userText = String(lastUserMsg?.content || '');
        const userExplicitlyWantedPython = /\b(python|\.py\b|pygame|tkinter|ursina|panda3d|pyqt|pyside|kivy|arcade|pyglet|curses|flask|fastapi|django|streamlit|desktop\s+app|pyodide)\b/i.test(userText);
        if (!userExplicitlyWantedPython) {
          const checkFiles = extractFilesFromMarkdown(assistantMsg.content, null);
          const checkNames = Object.keys(checkFiles);
          const hasWebOutput = checkNames.some((n) => /\.(?:html?|jsx|tsx)$/i.test(n));
          const desktopPyEntry = checkNames
            .filter((n) => /\.py$/i.test(n))
            .map((n) => ({ name: n, info: detectDesktopOnlyPython(checkFiles[n]) }))
            .find((x) => Boolean(x.info));

          if (!hasWebOutput && desktopPyEntry) {
            const is3DRequest = /\b(3d|three|webgl|fps|racing|car|drive|driving|flight|voxel|minecraft|cube|planet|solar)\b/i.test(userText);
            if (mdBody) {
              mdBody.innerHTML = `<div class="media-progress-card"><div class="media-spinner"></div><div class="media-progress-text"><strong>Switching from desktop Python (${escapeHtml(desktopPyEntry.info.name)}) to Playable Browser App...</strong><span>Rebuilding as a live ${is3DRequest ? '3D Three.js WebGL' : 'HTML5/CSS/JS'} app so it plays right now in Preview!</span></div></div>`;
              scrollToBottom();
            }

            const rebuildPrompt =
              `STOP — TCX AI is running in Browser Live Preview Mode (no desktop Python/${desktopPyEntry.info.name} window is available). ` +
              `Rebuild the user's request ("${userText}") right now as a complete, 100% playable, responsive Browser Web App using \`\`\`html:index.html, \`\`\`css:styles.css, and \`\`\`js:app.js.` +
              (is3DRequest
                ? ` Use Three.js (\`import * as THREE from 'three';\` inside \`<script type="module" src="app.js"></script>\`) with 100% procedural 3D meshes (no external textures/models), smooth chase camera, HUD, keyboard controls (WASD/Arrows), AND on-screen Android touch buttons.`
                : ` Include polished dark UI, keyboard + mouse + Android touch support, and zero external build steps.`) +
              ` Do NOT output Python or pip/shell commands.`;

            const rebuildHistory = [
              ...historyForApi,
              { role: 'user', content: rebuildPrompt }
            ];
            assistantMsg.content = '';
            assistantMsg.finishReason = null;

            const useGeminiNative = activeVault ? activeVault.engine === 'gemini' : state.settings.provider === 'gemini';
            if (useGeminiNative) {
              const base = getGeminiBase(activeVault?.url);
              const apiKey = (activeVault?.apiKey || state.apiKey).trim();
              const useRelay = Boolean(activeVault?.useRelay);
              await executeGeminiChat(rebuildHistory, activeModel, base, apiKey, useRelay, assistantMsg, streamTarget, state.abortController.signal);
            } else {
              const url = activeVault ? activeVault.url : state.settings.proxyUrl;
              const apiKey = activeVault ? activeVault.apiKey : state.settings.proxyApiKey;
              const customHeaders = activeVault ? activeVault.headers : state.settings.proxyCustomHeaders;
              const useRelay = Boolean(activeVault ? activeVault.useRelay : state.settings.proxyUseRelay);
              const routeMode = activeVault?.routeMode || (isModalHost(url) ? (state.settings.modalRoute || 'smart_auto') : null);
              await executeProxyChat(rebuildHistory, activeModel, url, apiKey, customHeaders, useRelay, assistantMsg, streamTarget, state.abortController.signal, { routeMode });
            }

            if (assistantMsg.content && assistantMsg.content.includes('<think>')) {
              const split = splitInlineThinkTags(assistantMsg.content);
              if (split.think) assistantMsg.reasoning = [assistantMsg.reasoning, split.think].filter(Boolean).join('\n\n');
              assistantMsg.content = split.clean;
            }
            if (assistantMsg.content && hasUnclosedCodeFence(assistantMsg.content)) {
              assistantMsg.content = ensureClosedMarkdownFences(assistantMsg.content);
            }
          }
        }
      }

      // Resolve surgical patches & complete files BEFORE mutating workspace (skip file mutations in Plan/Ask read-only modes!)
      if (mode === 'chat' && assistantMsg.content && (assistantMsg.agentMode || 'build') === 'build') {
        const liveWorkspaceBefore = turnOpts.isolatedContext ? {} : getActiveWorkspaceFiles(chat);
        const baseForExtract = turnOpts.isolatedContext
          ? null
          : (Object.keys(liveWorkspaceBefore).length > 0 ? liveWorkspaceBefore : (state.lastUploadedZip?.files || null));
        const extracted = extractProjectUpdatesFromMarkdown(assistantMsg.content, baseForExtract);
        const generatedFiles = {};
        const skippedTruncated = [];
        const blockedRegressions = [];
        const userAskedFullRewrite = userExplicitlyRequestedFullFile(String(lastUserMsg?.content || '')) || /\b(start over|from scratch|brand[\s-]new|new game|new app|rewrite everything|replace everything|delete everything|clean slate)\b/i.test(String(lastUserMsg?.content || ''));
        const isStarterBefore = isDefaultStarterTemplate(liveWorkspaceBefore);

        for (const [fn, code] of Object.entries(extracted.files)) {
          if (!extracted.patchedFiles.has(fn) && isFileContentTruncated(fn, code)) {
            skippedTruncated.push(fn);
            continue;
          }
          // ANTI-REGRESSION GUARD: Block destructive whole-file rewrites that wipe >45% of an existing HEALTHY large (>=200 line) file!
          // (If the existing file itself already has a SyntaxError or conflict markers, ALLOW a clean valid rewrite to rescue bloated/corrupted files!)
          const prevCode = liveWorkspaceBefore && liveWorkspaceBefore[fn];
          const prevFileBroken = typeof prevCode === 'string' && (
            (/^[ \t]*(?:<{6,9}[ \t]*(?:SEARCH|ORIGINAL|HEAD)?|={5,12}|>{6,9}[ \t]*(?:REPLACE|UPDATED|NEW)?)[ \t]*$/im.test(prevCode)) ||
            (/\.(?:js|mjs)$/i.test(fn) && checkJsSyntaxQuick(prevCode, fn) !== null)
          );
          if (!extracted.patchedFiles.has(fn) && !isStarterBefore && !userAskedFullRewrite && !prevFileBroken && typeof prevCode === 'string') {
            const prevLines = prevCode.split('\n').length;
            const nextLines = String(code || '').split('\n').length;
            let droppedSymbols = [];
            if (/\.(?:js|mjs)$/i.test(fn) && prevLines >= 150) {
              const prevSyms = extractTopLevelJsSymbols(prevCode);
              if (prevSyms.size >= 6) {
                const nextSyms = extractTopLevelJsSymbols(code);
                for (const s of prevSyms) {
                  if (!nextSyms.has(s)) droppedSymbols.push(s);
                }
              }
            }
            const heavyLineShrink = prevLines >= 200 && nextLines < Math.floor(prevLines * 0.55);
            const heavySymbolLoss = droppedSymbols.length >= 4 && (droppedSymbols.length / Math.max(1, extractTopLevelJsSymbols(prevCode).size)) > 0.38;
            if (heavyLineShrink || heavySymbolLoss) {
              blockedRegressions.push({ file: fn, prevLines, nextLines, droppedSymbols: droppedSymbols.slice(0, 6) });
              continue;
            }
          }
          generatedFiles[fn] = code;
        }
        const changedNames = Object.keys(generatedFiles);
        if (changedNames.length > 0 || extracted.failedDetails.length > 0) {
          const replaceStarter = shouldReplaceStarterProject(liveWorkspaceBefore, generatedFiles);
          const mergedSnapshot = (turnOpts.isolatedContext || replaceStarter || Object.keys(liveWorkspaceBefore).length === 0)
            ? { ...generatedFiles }
            : { ...liveWorkspaceBefore, ...generatedFiles };

          assistantMsg._resolvedFiles = { ...generatedFiles };
          assistantMsg._projectSnapshot = mergedSnapshot;
          if (changedNames.length > 0) assistantMsg._projectRev = (Number(chat.projectRev) || 0) + 1;
          assistantMsg.patchMeta = {
            patchedFileNames: Array.from(extracted.patchedFiles),
            totalEdits: extracted.patchStats.totalEdits,
            failedEdits: extracted.patchStats.failedEdits,
            savedPct: extracted.patchStats.savedPct,
            failedDetails: extracted.failedDetails
          };
          if (changedNames.length > 0) {
            assistantMsg.auditIssues = auditProjectFiles(mergedSnapshot, liveWorkspaceBefore, changedNames);
            updateChatProjectMemory(chat, mergedSnapshot, turnOpts.isolatedContext || replaceStarter);
          }
        }
        if (skippedTruncated.length > 0) {
          showToast(`Skipped incomplete file (${skippedTruncated.join(', ')}) — click Continue Output to finish it.`);
          if (!assistantMsg.finishReason) assistantMsg.finishReason = 'stream_cut';
        }
        if (extracted.failedDetails.length > 0) {
          showToast(`${extracted.failedDetails.length} patch hunk(s) didn't match — click Auto-Fix Failed Patch.`);
        }
        // Build crisp Agent Trace pills for coding actions
        const traceSteps = [];
        const tel = assistantMsg.requestTelemetry;
        if (tel && tel.wsFilesCount > 0) {
          traceSteps.push({ text: `Read ${tel.wsFilesCount}/${tel.wsTotalFiles} files`, status: '' });
        }
        agentReadTrace.forEach((rt) => traceSteps.push({ text: `🔍 ${rt}`, status: 'read' }));
        if (blockedRegressions.length > 0) {
          blockedRegressions.forEach((br) => {
            traceSteps.push({ text: `🛡 Blocked destructive shrink of ${br.file} (${br.prevLines}→${br.nextLines} lines)`, status: 'shield' });
          });
          showToast(`Protected ${blockedRegressions[0].file} from destructive overwrite (${blockedRegressions[0].prevLines}→${blockedRegressions[0].nextLines} lines) — switching to surgical patch!`);
        }
        if (changedNames.length > 0) {
          const editLabel = extracted.patchStats.totalEdits > 0
            ? `✓ Patched ${changedNames.length} file${changedNames.length > 1 ? 's' : ''} (${extracted.patchStats.totalEdits} edit${extracted.patchStats.totalEdits > 1 ? 's' : ''})`
            : `✓ Wrote ${changedNames.length} file${changedNames.length > 1 ? 's' : ''}`;
          traceSteps.push({ text: editLabel, status: 'ok' });
        }

        // Antigravity Auto-Apply + Real Runtime Sandbox Verification + SILENT In-Turn Auto-Repair (ZERO fake YOU bubbles in chat!)
        const realPatchFails = (extracted.failedDetails || []).filter((f) => !f.isNoOp);
        const onlyNoOpFails = (extracted.failedDetails || []).length > 0 && realPatchFails.length === 0;
        let pendingAutoHealPrompt = null;
        let repairReasonLabel = '';

        const buildRepairFormatRule = (fn, wsMap) => {
          const lineCount = String(wsMap?.[fn] || '').split('\n').length;
          const ext = (String(fn || 'app.js').split('.').pop() || 'js').toLowerCase();
          if (lineCount > 0 && lineCount <= 320) {
            return `Because \`${fn}\` is small (${lineCount} lines), DO NOT use patch/REPLACE blocks — output the COMPLETE clean fixed \`${fn}\` inside \`\`\`${ext}:${fn} (no LINE:HH| prefixes) so it applies cleanly on the first try!`;
          }
          return `Fix ONLY the broken region(s) using \`\`\`edit:${fn} (exact \`<<<<<<< SEARCH\` / ONE \`=======\` / \`>>>>>>> REPLACE\`, no \`LINE:HH|\` prefixes) or \`\`\`patch:${fn} (\`<<< REPLACE start..end\` / clean code / \`>>>\`).`;
        };

        if (changedNames.length > 0 && (turnOpts.isolatedContext || (state.settings.devMode && state.settings.devAutoApply))) {
          const verifyErrors = [];
          state.previewVerifyCapture = verifyErrors;
          if (turnOpts.targetProjectName) {
            createNewProject(turnOpts.targetProjectName, generatedFiles);
            if (!state.settings.devMode) setWorkspaceMode('dev', true);
            toggleWorkbench(true);
            switchWorkbenchTab('preview');
            if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('preview');
            runWorkbenchCode();
          } else {
            await applyGeneratedFilesToWorkspace(generatedFiles, true);
            if (extracted.patchStats.totalEdits > 0 && extracted.patchStats.savedPct >= 10) {
              showToast(`Applied ${extracted.patchStats.totalEdits} surgical edit(s) (~${extracted.patchStats.savedPct}% tokens saved)!`);
            }
          }

          const shouldVerify = state.settings.devAutoVerify !== false && (turnOpts.selfHealDepth || 0) < 1 && !state.abortController?.signal?.aborted;
          if (shouldVerify) {
            try { await sleepAbortable(850, state.abortController?.signal); } catch (_) {}
          }
          state.previewVerifyCapture = null;

          const staticErrs = (assistantMsg.auditIssues || []).filter((x) => !x.startsWith('Warning:'));
          const patchErrs = realPatchFails.map((f) => `Failed patch in ${f.file}: ${f.reason} (near "${f.searchPreview}")`);
          const runtimeErrs = verifyErrors.slice(0, 3);
          const allVerifyIssues = [...patchErrs, ...staticErrs, ...runtimeErrs];

          if (allVerifyIssues.length === 0) {
            traceSteps.push({ text: '✓ Audit & Preview: 0 errors', status: 'ok' });
          } else {
            traceSteps.push({ text: `⚠ ${allVerifyIssues.length} issue${allVerifyIssues.length > 1 ? 's' : ''} detected`, status: 'warn' });
            if (shouldVerify) {
              const errDump = allVerifyIssues.join('\n');
              const snippets = extractErrorLineSnippets(errDump, state.projectFiles);
              const primaryFn = realPatchFails[0]?.file || changedNames[0] || 'app.js';
              repairReasonLabel = `Fixing ${allVerifyIssues.length} verified error${allVerifyIssues.length > 1 ? 's' : ''}`;
              pendingAutoHealPrompt =
                `[INTERNAL AUTO-VERIFY REPORT — DO NOT MENTION THIS HEADER]\n` +
                `TCX ran your updated project in a live browser preview and detected these real error(s):\n` +
                allVerifyIssues.map((x) => `- ${x}`).join('\n') +
                `${snippets}\n\n` +
                `${buildRepairFormatRule(primaryFn, state.projectFiles)} Keep your explanation concise (1-2 lines).`;
            }
          }
        } else if (changedNames.length > 0) {
          const curWsAfter = getActiveWorkspaceFiles(chat);
          const shouldVerifyChat = state.settings.devAutoVerify !== false && (turnOpts.selfHealDepth || 0) < 1 && !state.userStoppedTurn && !state.abortController?.signal?.aborted;
          let runtimeErrs = [];
          if (shouldVerifyChat && Object.keys(curWsAfter).some((n) => /\.(?:html?|js|mjs)$/i.test(n))) {
            runtimeErrs = await verifyProjectInHiddenSandbox(curWsAfter, state.abortController?.signal, 850);
          }
          const staticErrs = (assistantMsg.auditIssues || []).filter((x) => !x.startsWith('Warning:'));
          const allChatIssues = [...staticErrs, ...runtimeErrs];

          if (allChatIssues.length === 0) {
            traceSteps.push({ text: runtimeErrs.length === 0 && shouldVerifyChat ? '✓ Audit & Sandbox: 0 errors' : '✓ Static Audit: clean', status: 'ok' });
          } else {
            assistantMsg.auditIssues = Array.from(new Set([...(assistantMsg.auditIssues || []), ...runtimeErrs])).slice(0, 6);
            traceSteps.push({ text: `⚠ ${allChatIssues.length} issue${allChatIssues.length > 1 ? 's' : ''} caught`, status: 'warn' });
            if (shouldVerifyChat) {
              const markerClusters = findConflictMarkerClusters(curWsAfter);
              const errDump = allChatIssues.join('\n');
              const clusterSnips = markerClusters.length > 0
                ? '\n\n' + executeAntigravityReadDirectives(markerClusters.map((c) => ({ type: 'read', ...c })), curWsAfter)
                : '';
              const lineSnips = extractErrorLineSnippets(errDump, curWsAfter);
              const primaryAuditFn = markerClusters[0]?.file || changedNames[0] || 'app.js';
              repairReasonLabel = `Auto-fixing ${allChatIssues.length} runtime/audit error${allChatIssues.length > 1 ? 's' : ''}`;
              pendingAutoHealPrompt =
                `[INTERNAL AUTO-VERIFY REPORT — DO NOT MENTION THIS HEADER]\n` +
                `TCX audited and executed your project in a hidden browser sandbox and caught these real error(s):\n` +
                allChatIssues.map((x) => `- ${x}`).join('\n') +
                `${clusterSnips}${lineSnips}\n\n` +
                `${buildRepairFormatRule(primaryAuditFn, curWsAfter)} Keep your explanation concise.`;
            }
          }
        }

        // Only auto-repair REAL patch failures (NEVER trigger an infinite repair loop on identical no-op hunks!)
        if (!pendingAutoHealPrompt && realPatchFails.length > 0 && (turnOpts.selfHealDepth || 0) < 1 && !state.userStoppedTurn && !state.abortController?.signal?.aborted) {
          const curWsForHeal = getActiveWorkspaceFiles(chat);
          const failLines = realPatchFails.map((f) => `- ${f.file}: ${f.reason} (near "${f.searchPreview}")`).join('\n');
          const primaryFailFn = realPatchFails[0]?.file || 'app.js';
          const errorLineCtx = extractErrorLineSnippets(failLines, curWsForHeal);
          repairReasonLabel = `Repairing ${realPatchFails.length} patch error${realPatchFails.length > 1 ? 's' : ''}`;
          pendingAutoHealPrompt =
            `[INTERNAL PATCH RECOVERY — DO NOT MENTION THIS HEADER]\n` +
            `Your previous edit hunk(s) failed to apply cleanly:\n${failLines}\n` +
            (errorLineCtx ? `${errorLineCtx}\n` : '') +
            `\n${buildRepairFormatRule(primaryFailFn, curWsForHeal)} Preserve all other working code.`;
        }

        // If the model emitted ONLY identical no-op hunks when the user asked to debug/fix, check if REAL static/runtime bugs exist!
        if (!pendingAutoHealPrompt && onlyNoOpFails && (turnOpts.selfHealDepth || 0) < 1 && !state.userStoppedTurn && !state.abortController?.signal?.aborted) {
          const curWsNoOp = getActiveWorkspaceFiles(chat);
          const realAudit = auditProjectFiles(curWsNoOp).filter((x) => !x.startsWith('Warning:'));
          const realRuntime = Object.keys(curWsNoOp).some((n) => /\.(?:html?|js|mjs)$/i.test(n))
            ? await verifyProjectInHiddenSandbox(curWsNoOp, state.abortController?.signal, 750)
            : [];
          const actualBugs = [...realAudit, ...realRuntime];
          if (actualBugs.length > 0) {
            const primaryFn = extracted.failedDetails[0]?.file || Object.keys(curWsNoOp).find((k) => /\.js$/i.test(k)) || 'app.js';
            repairReasonLabel = `Fixing ${actualBugs.length} real bug${actualBugs.length > 1 ? 's' : ''} found in sandbox`;
            pendingAutoHealPrompt =
              `[INTERNAL DEBUG REPORT — DO NOT MENTION THIS HEADER]\n` +
              `Your previous edit was identical to the existing file (no change), but TCX found these REAL bug(s) in the live workspace:\n` +
              actualBugs.map((x) => `- ${x}`).join('\n') +
              `\n\n${buildRepairFormatRule(primaryFn, curWsNoOp)}`;
          } else {
            traceSteps.push({ text: '✓ Workspace already clean (no changes needed)', status: 'ok' });
          }
        }

        // SMART INTENT ENFORCER (never triggers on patch-retry turns or when the AI confirmed 0 bugs!)
        if (
          !pendingAutoHealPrompt &&
          changedNames.length === 0 &&
          realPatchFails.length === 0 &&
          !onlyNoOpFails &&
          blockedRegressions.length === 0 &&
          Object.keys(liveWorkspaceBefore).length > 0 &&
          (turnOpts.selfHealDepth || 0) < 1 &&
          !turnOpts.isInternalHeal &&
          !assistantMsg.truncatedNoContent &&
          assistantMsg.finishReason !== 'length' &&
          assistantMsg.finishReason !== 'stream_cut' &&
          !state.userStoppedTurn &&
          !state.abortController?.signal?.aborted
        ) {
          const uText = String(lastUserMsg?.content || '').trim();
          const aText = String(assistantMsg.content || '');
          const isCasualOnly = assistantMsg.requestTelemetry?.route === 'casual';
          const aiConfirmedNoChanges = /no further changes (?:are )?(?:needed|required)|already (?:in place|fixed|valid|clean|working)/i.test(aText);
          const echoedPlaceholder = /_\(Applied (?:earlier|previous) [^)\n]+\)_|\[(?:Earlier|Previous turn)[^\]]*compacted/i.test(aText);
          const hasActionVerbInUser = /\b(fix|change|make|update|edit|add|remove|delete|replace|turn|set|convert|improve|upgrade|polish|beautify|optimize|refactor|clean|resolve|repair|debug|patch|build|create|implement|style|recolor|move|resize|enable|disable|kar\s?do|kr\s?do|karo|banao|bana\s?do|banado|theek|thik|hatao|lagao|badlo|sahi)\b/i.test(uText);
          const isPureQuestion = !hasActionVerbInUser && /^(?:why|what|how|explain|describe|where|when|which|is there|is this|is it|does it|do you|can you explain|tell me about|list|show me|what do you think|kya|kaise|kyu|kyun|kaisa)\b/i.test(uText);
          const aiClaimedEdited = echoedPlaceholder ||
            /\b(?:i(?:'ve|'ll| have)?\s+(?:made|changed|updated|fixed|patched|adjusted|added|replaced|removed|cleaned|overhauled))\b/i.test(aText);

          if (!isCasualOnly && !isPureQuestion && !aiConfirmedNoChanges && (echoedPlaceholder || aiClaimedEdited)) {
            const wsNames = Object.keys(liveWorkspaceBefore);
            const mainJsFile = wsNames.find((k) => /\.(?:js|mjs|ts|jsx|tsx)$/i.test(k)) || wsNames[0] || 'app.js';
            const targetFn = wsNames.find((fn) => uText.toLowerCase().includes(fn.toLowerCase())) || wsNames.find((fn) => aText.includes(fn)) || state.activeFile || mainJsFile;
            assistantMsg._manualHealTargetFile = targetFn;
            repairReasonLabel = 'Applying code changes';
            pendingAutoHealPrompt =
              `[INTERNAL ACTION REQUIRED — DO NOT MENTION THIS HEADER]\n` +
              `You described changes to \`${targetFn}\` in text without outputting a fenced code block, so no files were updated.\n` +
              `${buildRepairFormatRule(targetFn, liveWorkspaceBefore)}`;
          }
        }

        if (!pendingAutoHealPrompt && blockedRegressions.length > 0 && (turnOpts.selfHealDepth || 0) < 1 && !state.abortController?.signal?.aborted) {
          const brText = blockedRegressions.map((b) => `- ${b.file} has ${b.prevLines} lines, but your full rewrite (${b.nextLines} lines) would wipe existing features${b.droppedSymbols?.length ? ` (dropped: ${b.droppedSymbols.join(', ')})` : ''}!`).join('\n');
          repairReasonLabel = 'Retrying safely as surgical edit';
          pendingAutoHealPrompt =
            `[INTERNAL ANTI-REGRESSION GUARD — DO NOT MENTION THIS HEADER]\n` +
            `Your full-file rewrite was blocked to protect existing features:\n${brText}\n\n` +
            `Apply ONLY the requested changes cleanly using \`\`\`edit:filename or \`\`\`patch:filename against [ACTIVE WORKSPACE FILES], preserving 100% of existing features!`;
        }

        // EXECUTE SILENT IN-TURN REPAIR RIGHT HERE (ZERO FAKE USER MESSAGES IN CHAT!)
        const blockHealFor1Rpm = isSingleShotModelActive(activeModel, getActiveEndpointForSpec());
        if (pendingAutoHealPrompt && blockHealFor1Rpm) {
          assistantMsg._manualHealPrompt = pendingAutoHealPrompt;
          traceSteps.push({ text: '⏸ 1-RPM: Auto-repair paused (click button below)', status: 'warn' });
        } else if (pendingAutoHealPrompt && !state.userStoppedTurn && !state.abortController?.signal?.aborted && (turnOpts.selfHealDepth || 0) < 1) {
          if (mdBody) {
            const healBanner = document.createElement('div');
            healBanner.className = 'media-progress-card';
            healBanner.style.marginTop = '10px';
            healBanner.innerHTML = `<div class="media-spinner"></div><div class="media-progress-text"><strong>⚡ TCX Silent Auto-Repair (1/1)</strong><span>${escapeHtml(repairReasonLabel || 'Verifying & repairing cleanly behind the scenes…')}</span></div>`;
            mdBody.appendChild(healBanner);
            scrollToBottom();
          }

          const prevReplyBeforeHeal = assistantMsg.content;
          const prevReasonBeforeHeal = assistantMsg.reasoning;
          const silentRepairHistory = [
            ...historyForApi,
            { role: 'assistant', content: prevReplyBeforeHeal },
            { role: 'user', content: pendingAutoHealPrompt, _isInternalHeal: true }
          ];
          const repairMsg = {
            role: 'assistant',
            content: '',
            reasoning: '',
            media: [],
            finishReason: null,
            streamEndedCleanly: false,
            _streamStartedAt: performance.now()
          };
          const repairPromptOpts = {
            ...promptOpts,
            thinkingOverride: 'low'
          };

          try {
            const useGeminiNativeRepair = activeVault ? activeVault.engine === 'gemini' : state.settings.provider === 'gemini';
            if (useGeminiNativeRepair) {
              const base = getGeminiBase(activeVault?.url);
              const apiKey = (activeVault?.apiKey || state.apiKey).trim();
              const useRelay = Boolean(activeVault?.useRelay);
              await executeGeminiChat(silentRepairHistory, activeModel, base, apiKey, useRelay, repairMsg, { mdBody, thinkDetails, thinkSummary, thinkBody, assistantMsg: repairMsg }, state.abortController.signal, { ...repairPromptOpts, onStatus: onPaceStatus });
            } else {
              const url = activeVault ? activeVault.url : state.settings.proxyUrl;
              const apiKey = activeVault ? activeVault.apiKey : state.settings.proxyApiKey;
              const customHeaders = activeVault ? activeVault.headers : state.settings.proxyCustomHeaders;
              const useRelay = Boolean(activeVault ? activeVault.useRelay : state.settings.proxyUseRelay);
              const routeMode = activeVault?.routeMode || (isModalHost(url) ? (state.settings.modalRoute || 'smart_auto') : null);
              await executeProxyChat(silentRepairHistory, activeModel, url, apiKey, customHeaders, useRelay, repairMsg, { mdBody, thinkDetails, thinkSummary, thinkBody, assistantMsg: repairMsg }, state.abortController.signal, { routeMode, onStatus: onPaceStatus, promptOpts: repairPromptOpts });
            }

            if (repairMsg.content && repairMsg.content.includes('<think>')) {
              const rSplit = splitInlineThinkTags(repairMsg.content);
              if (rSplit.think) repairMsg.reasoning = [repairMsg.reasoning, rSplit.think].filter(Boolean).join('\n\n');
              repairMsg.content = rSplit.clean;
            }
            if (repairMsg.usage) {
              recordMessageTokenUsage(assistantMsg, repairMsg.usage.input, repairMsg.usage.output, repairMsg.usage.cached);
            }

            if (repairMsg.content && repairMsg.content.trim()) {
              const wsNow = getActiveWorkspaceFiles(chat);
              const reExtracted = extractProjectUpdatesFromMarkdown(repairMsg.content, Object.keys(wsNow).length > 0 ? wsNow : baseForExtract);
              const reChanged = Object.keys(reExtracted.files);
              const reRealFails = (reExtracted.failedDetails || []).filter((f) => !f.isNoOp);

              if (reChanged.length > 0) {
                const mergedAfterRepair = { ...wsNow, ...reExtracted.files };
                assistantMsg.content = repairMsg.content;
                assistantMsg.reasoning = [prevReasonBeforeHeal, repairMsg.reasoning].filter(Boolean).join('\n\n--- Auto-Repair Reasoning ---\n');
                assistantMsg._resolvedFiles = { ...(assistantMsg._resolvedFiles || {}), ...reExtracted.files };
                assistantMsg._projectSnapshot = mergedAfterRepair;
                assistantMsg._projectRev = (Number(chat.projectRev) || 0) + 1;
                assistantMsg.patchMeta = {
                  patchedFileNames: Array.from(reExtracted.patchedFiles),
                  totalEdits: (assistantMsg.patchMeta?.totalEdits || 0) + reExtracted.patchStats.totalEdits,
                  failedEdits: reRealFails.length,
                  savedPct: reExtracted.patchStats.savedPct,
                  failedDetails: reRealFails
                };
                assistantMsg.auditIssues = auditProjectFiles(mergedAfterRepair, wsNow, reChanged);
                updateChatProjectMemory(chat, mergedAfterRepair, false);
                if (state.settings.devMode && state.settings.devAutoApply) {
                  await applyGeneratedFilesToWorkspace(reExtracted.files, true);
                }
                const remainingErrs = (assistantMsg.auditIssues || []).filter((x) => !x.startsWith('Warning:'));
                traceSteps.push({
                  text: remainingErrs.length === 0 ? '⚡ Silent Auto-Repair: fixed cleanly (0 errors)' : `⚡ Silent Auto-Repair applied (${remainingErrs.length} warning)`,
                  status: remainingErrs.length === 0 ? 'ok' : 'heal'
                });
              } else {
                traceSteps.push({ text: '⚡ Silent Auto-Repair checked (kept safe version)', status: 'heal' });
              }
            }
          } catch (repairErr) {
            if (repairErr?.name === 'AbortError') throw repairErr;
            traceSteps.push({ text: '⚠ Silent Auto-Repair skipped', status: 'warn' });
          }
        }

        if (traceSteps.length > 0) {
          assistantMsg.agentTrace = traceSteps;
        }
      }
    } catch (err) {
      state.previewVerifyCapture = null;
      assistantMsg.streaming = false;
      assistantMsg.progressTitle = '';
      assistantMsg.progressText = '';
      if (err.name === 'AbortError') {
        assistantMsg.content = (assistantMsg.content || '') + '\n\n_[Generation stopped]_';
        assistantMsg.latencyMs = Math.round(performance.now() - startTime);
      } else {
        const rawErrMsg = String(err?.message || err || 'Unknown API error.');
        const isBareNetworkErr = /^(?:typeerror:\s*)?(?:network error|failed to fetch|load failed)$/i.test(rawErrMsg.trim());
        assistantMsg.error = isBareNetworkErr
          ? `Connection dropped mid-request (${err?.name || 'Error'}: ${rawErrMsg}) on ${activeModel} after ${((performance.now() - startTime) / 1000).toFixed(1)}s. Expand the diagnostic log below or click >_ in the top bar for full details.`
          : rawErrMsg;
        const cat = /sse|stream/i.test(assistantMsg.error) ? 'stream'
          : /network|cors|fetch|offline|relay|timeout|connection dropped/i.test(assistantMsg.error) ? 'network'
          : /http\s*[45]\d\d|400|401|402|403|404|429|500|502|503|504|badrequest|invalid/i.test(assistantMsg.error) ? 'api'
          : 'system';
        const logged = logAppError(cat, 'Chat Request Failed', assistantMsg.error, {
          model: activeModel,
          url: getActiveEndpointForSpec(),
          latencyMs: Math.round(performance.now() - startTime),
          rawBody: err?._diagnosticDetail || '',
          stack: err?.stack || ''
        });
        assistantMsg.errorDetail = logged ? formatErrorLogEntryText(logged) : redactSecrets(assistantMsg.error);
      }
    } finally {
      state.previewVerifyCapture = null;
      delete assistantMsg._pendingAutoHealPrompt;
      setGeneratingUI(false);
      state.abortController = null;
      saveChats();
      renderMessages();
      updateLiveTokenMeter();
    }
  }

  /* ---- CHAT ENGINES (GEMINI NATIVE + UNIVERSAL / NVIDIA NIM PROXY) ---- */

  async function sendGeminiWithAutoHeal(url, payload, modelId, base, useRelay, signal, onStatus = null) {
    let res = await smartFetch(
      url,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
      signal,
      { useRelay, modelId, onStatus }
    );
    for (let healTry = 0; healTry < 2 && !res.ok && res.status === 400; healTry++) {
      const errJson = await res.clone().json().catch(() => null);
      const errMsg = errJson?.error?.message || '';
      let mutated = false;
      if (/thinkingConfig|thinkingLevel|thinkingBudget|includeThoughts|thinking/i.test(errMsg) && payload.generationConfig?.thinkingConfig) {
        delete payload.generationConfig.thinkingConfig;
        learnModelLimit(modelId, base, { noThinkingParam: true });
        mutated = true;
      }
      if (/maxOutputTokens|max_output_tokens|output token/i.test(errMsg)) {
        const parsedCap = parseMaxTokensFromError(errMsg) || 8192;
        payload.generationConfig.maxOutputTokens = parsedCap;
        learnModelLimit(modelId, base, { maxOutput: parsedCap, fromError: true });
        mutated = true;
      }
      if (!mutated) break;
      syncActiveModelTokenUI();
      res = await smartFetch(
        url,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
        signal,
        { useRelay, modelId, onStatus }
      );
    }
    return res;
  }

  async function executeGeminiChat(historyForApi, modelId, base, apiKey, useRelay, assistantMsg, streamTarget, signal, promptOpts = {}) {
    const keyParam = apiKey ? `key=${encodeURIComponent(apiKey)}` : '';
    const modelPath = encodeURIComponent(modelId);
    const payload = buildGeminiPayload(historyForApi, modelId, promptOpts);

    if (state.settings.streaming) {
      const streamUrl = `${base}/models/${modelPath}:streamGenerateContent?alt=sse${keyParam ? '&' + keyParam : ''}`;
      const res = await sendGeminiWithAutoHeal(streamUrl, payload, modelId, base, useRelay, signal, promptOpts.onStatus || null);

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        const errMsg = errJson?.error?.message || `HTTP ${res.status}: ${res.statusText}`;
        if ([400, 401, 403, 404, 429].includes(res.status)) throw new Error(errMsg);
        await callGeminiChatNonStreaming(base, modelPath, modelId, keyParam, payload, useRelay, assistantMsg, signal);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      const processGeminiSseLine = (line) => {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) return;
        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]') return;
        try {
          const parsed = JSON.parse(jsonStr);
          if (parsed?.usageMetadata) {
            assistantMsg._lastGemUsage = parsed.usageMetadata;
          }
          const cand = parsed?.candidates?.[0];
          if (cand?.finishReason === 'MAX_TOKENS') {
            assistantMsg.finishReason = 'length';
          } else if (cand?.finishReason && cand.finishReason !== 'FINISH_REASON_UNSPECIFIED') {
            assistantMsg.streamEndedCleanly = true;
          }
          const parts = cand?.content?.parts || [];
          for (const p of parts) {
            if (p.thought && p.text) {
              assistantMsg.reasoning += p.text;
              scheduleStreamRender(streamTarget);
            } else if (p.text) {
              assistantMsg.content += p.text;
              scheduleStreamRender(streamTarget);
            }
            if (p.inlineData?.data) {
              const mime = p.inlineData.mimeType || 'image/png';
              assistantMsg.media.push({ type: 'image', mimeType: mime, url: `data:${mime};base64,${p.inlineData.data}` });
            }
          }
        } catch (_) {}
      };

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) {
            buffer += decoder.decode();
            if (buffer.trim()) buffer.split('\n').forEach(processGeminiSseLine);
            break;
          }
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) processGeminiSseLine(line);
        }
      } catch (streamErr) {
        if (streamErr.name === 'AbortError') throw streamErr;
        const gMsg = `Gemini SSE stream dropped (${streamErr?.name || 'Error'}: ${streamErr?.message || streamErr}) | Content: ${(assistantMsg.content || '').length} chars, Thinking: ${(assistantMsg.reasoning || '').length} chars`;
        logAppError('stream', 'Gemini SSE Stream Drop', gMsg, { model: modelId, url, stack: streamErr?.stack || '' });
        if (!assistantMsg.content.trim() && !assistantMsg.reasoning.trim()) {
          throw new Error(gMsg);
        }
        // Mid-stream network/host drop after partial output -> mark as abruptly cut so Auto-Continue resumes seamlessly!
        assistantMsg.streamEndedCleanly = false;
        assistantMsg.finishReason = 'stream_cut';
      } finally {
        if (assistantMsg._lastGemUsage) {
          const u = assistantMsg._lastGemUsage;
          recordMessageTokenUsage(assistantMsg, u.promptTokenCount, (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0), u.cachedContentTokenCount || 0);
          delete assistantMsg._lastGemUsage;
        }
      }
    } else {
      await callGeminiChatNonStreaming(base, modelPath, modelId, keyParam, payload, useRelay, assistantMsg, signal);
    }
  }

  async function callGeminiChatNonStreaming(base, modelPath, modelId, keyParam, payload, useRelay, assistantMsg, signal) {
    const url = `${base}/models/${modelPath}:generateContent${keyParam ? '?' + keyParam : ''}`;
    const res = await sendGeminiWithAutoHeal(url, payload, modelId, base, useRelay, signal);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}: ${res.statusText}`);
    if (data?.usageMetadata) {
      const u = data.usageMetadata;
      recordMessageTokenUsage(assistantMsg, u.promptTokenCount, (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0), u.cachedContentTokenCount || 0);
    }
    const cand = data?.candidates?.[0];
    if (cand?.finishReason === 'MAX_TOKENS') assistantMsg.finishReason = 'length';
    else assistantMsg.streamEndedCleanly = true;
    const parts = cand?.content?.parts || [];
    for (const p of parts) {
      if (p.thought && p.text) assistantMsg.reasoning += p.text;
      else if (p.text) assistantMsg.content += p.text;
      if (p.inlineData?.data) {
        const mime = p.inlineData.mimeType || 'image/png';
        assistantMsg.media.push({ type: 'image', mimeType: mime, url: `data:${mime};base64,${p.inlineData.data}` });
      }
    }
  }

  async function sendProxyWithAutoHeal(endpointUrl, headers, payload, modelId, shouldRelay, signal, fetchExtra = {}) {
    let workingPayload = { ...payload };
    let res = await smartFetch(
      endpointUrl,
      { method: 'POST', headers, body: JSON.stringify(workingPayload) },
      signal,
      { useRelay: shouldRelay, modelId, ...fetchExtra }
    );

    // Up to 4 automatic self-healing retries on HTTP 400 / 413 / 422 (and wrapped BadRequestError inside HTTP 500 from Cloudflare/proxies)
    for (let healAttempt = 0; healAttempt < 4 && !res.ok && (res.status === 400 || res.status === 413 || res.status === 422 || res.status === 500); healAttempt++) {
      const rawErrBody = await res.clone().text().catch(() => '');
      let errData = null;
      try { errData = JSON.parse(rawErrBody); } catch (_) {}
      const rawDetail = typeof errData?.detail === 'object' ? (errData.detail?.message || JSON.stringify(errData.detail)) : errData?.detail;
      const extractedErr = extractApiError(res, errData, rawErrBody);
      const errTxt = [extractedErr, rawDetail, rawErrBody].filter(Boolean).join(' ').slice(0, 2400);
      if (
        res.status === 500 &&
        !/BadRequestError|"code"\s*:\s*400|does not support|reasoning_effort|chat_template_kwargs|enable_thinking|max_completion_tokens|stream_options|unsupported parameter|unknown field|extra_forbidden/i.test(errTxt)
      ) {
        break;
      }
      let mutated = false;

      // 0. Reactive length-limit recovery (ZERO quality loss for other models!):
      //    Catches HTTP 413, "longer than the provider could accept", "shorten the conversation", "context_length_exceeded"
      const isLengthReject = res.status === 413 ||
        /message_length_exceeds_limit|too long|longer than|shorten the conversation|lower max_tokens|payload too large|request entity too large|context_length_exceeded|maximum context length|too many tokens/i.test(errTxt);
      if (isLengthReject) {
        const tokenKey = workingPayload.max_completion_tokens !== undefined ? 'max_completion_tokens' : 'max_tokens';
        const hadHighMaxTok = workingPayload[tokenKey] !== undefined && Number(workingPayload[tokenKey]) > 16384;
        if (healAttempt === 0 && (hadHighMaxTok || /lower max_tokens|longer than/i.test(errTxt)) && workingPayload[tokenKey] !== undefined && res.status !== 413) {
          // STAGE 1 (Zero quality loss!): Only omit the max_completion_tokens/max_tokens reservation first,
          // keeping 100% of your files, history & thinking intact! Remember per host::modelId only.
          delete workingPayload[tokenKey];
          learnModelLimit(modelId, endpointUrl, { omitMaxTokens: true });
          mutated = true;
          showToast(`Removed ${tokenKey} reservation for ${modelId} (keeping full files) & retrying...`);
        } else {
          // STAGE 2: Input itself exceeded this provider's hard ceiling — prune gracefully (24K -> 12K, never 4.5K!)
          const targetBudget = healAttempt <= 1 ? 24000 : 12000;
          delete workingPayload[tokenKey];
          delete workingPayload.reasoning_effort;
          delete workingPayload.reasoning;
          delete workingPayload.chat_template_kwargs;
          delete workingPayload.thinking;
          if (typeof fetchExtra.rebuildFor413 === 'function') {
            const rebuilt = fetchExtra.rebuildFor413(targetBudget, healAttempt === 0 ? 3 : 1);
            if (rebuilt && Array.isArray(rebuilt.messages)) {
              workingPayload = { ...workingPayload, messages: rebuilt.messages };
              mutated = true;
              showToast(`Provider context limit — fitted to ~${Math.round(targetBudget / 1000)}K chars & retrying...`);
            }
          } else if (Array.isArray(workingPayload.messages) && workingPayload.messages.length > 0) {
            const sysMsgs = workingPayload.messages.filter((m) => m.role === 'system');
            const nonSys = workingPayload.messages.filter((m) => m.role !== 'system');
            workingPayload.messages = [...sysMsgs, ...nonSys.slice(-1)];
            mutated = true;
            showToast('Provider context limit — pruned old history & retrying...');
          }
        }
      }

      // 1. OpenAI o1/o3/o4/GPT-5 requires max_completion_tokens instead of max_tokens
      if (/max_completion_tokens/i.test(errTxt) && workingPayload.max_tokens !== undefined) {
        workingPayload.max_completion_tokens = workingPayload.max_tokens;
        delete workingPayload.max_tokens;
        learnModelLimit(modelId, endpointUrl, { tokenParam: 'max_completion_tokens' });
        mutated = true;
      }

      // 2. Reasoning models that reject custom temperature / top_p
      if (/temperature|top_p/i.test(errTxt) && (workingPayload.temperature !== undefined || workingPayload.top_p !== undefined)) {
        delete workingPayload.temperature;
        delete workingPayload.top_p;
        learnModelLimit(modelId, endpointUrl, { noTemp: true });
        mutated = true;
      }

      // 3. Server enforced a lower max_tokens ceiling than the model catalog -> learn exact cap or omit!
      if (/max_tokens|max_completion_tokens|context length|context_length|too large|less than or equal|maximum.*tokens|exceed/i.test(errTxt)) {
        const parsedCap = parseMaxTokensFromError(errTxt);
        const tokenKey = workingPayload.max_completion_tokens !== undefined ? 'max_completion_tokens' : 'max_tokens';
        if (parsedCap) {
          workingPayload[tokenKey] = parsedCap;
          learnModelLimit(modelId, endpointUrl, { maxOutput: parsedCap, omitMaxTokens: false, fromError: true });
          mutated = true;
        } else if (workingPayload[tokenKey] !== undefined) {
          // Omit max_tokens so the server (e.g. NVIDIA NIM / vLLM) uses its own full native ceiling!
          delete workingPayload[tokenKey];
          learnModelLimit(modelId, endpointUrl, { omitMaxTokens: true });
          mutated = true;
        }
      }

      // 3b. Endpoint does not support stream_options -> strip & remember cleanly!
      if (/stream_options|include_usage/i.test(errTxt) && workingPayload.stream_options !== undefined) {
        delete workingPayload.stream_options;
        learnModelLimit(modelId, endpointUrl, { noStreamOptions: true });
        mutated = true;
      }

      // 4. Universal thinking-parameter self-heal for ALL models & gateways:
      //    - Harmony / GPT-OSS / o-series / gateways rejecting reasoning_effort='none' or 'minimal' -> downgrade to 'low' or omit + remember noReasoningNone
      //    - OpenRouter rejecting reasoning.effort='none' -> fallback to { effort: 'low', exclude: true } or strip
      //    - chat_template_kwargs rejected on GLM/Z.ai -> try native thinking: { type: 'disabled'|'enabled' }
      //    - Any unsupported/unknown thinking field -> strip cleanly & remember noThinkingParam
      if (/reasoning_effort|reasoning|harmony|chat_template_kwargs|enable_thinking|thinking|extra_forbidden|unrecognized|unknown field|not permitted|does not support/i.test(errTxt)) {
        if (
          (workingPayload.reasoning_effort === 'none' || workingPayload.reasoning_effort === 'minimal') &&
          /does not support|not support|unsupported|invalid|allowed|enum|harmony|minimal|low|reasoning_effort/i.test(errTxt)
        ) {
          if (workingPayload.reasoning_effort === 'none' && /harmony|gpt[-_]?oss/i.test(errTxt + ' ' + String(modelId || ''))) {
            workingPayload.reasoning_effort = 'low';
          } else {
            delete workingPayload.reasoning_effort;
          }
          learnModelLimit(modelId, endpointUrl, { noReasoningNone: true });
          mutated = true;
        } else if (
          workingPayload.reasoning &&
          workingPayload.reasoning.effort === 'none' &&
          /does not support|not support|unsupported|invalid|allowed|enum|harmony|low|reasoning/i.test(errTxt)
        ) {
          workingPayload.reasoning = { effort: 'low', exclude: true };
          learnModelLimit(modelId, endpointUrl, { noReasoningNone: true });
          mutated = true;
        } else if (workingPayload.chat_template_kwargs !== undefined && /glm|zhipu|zai/i.test(String(modelId || ''))) {
          const wantOn = Boolean(workingPayload.chat_template_kwargs.enable_thinking ?? workingPayload.chat_template_kwargs.thinking);
          delete workingPayload.chat_template_kwargs;
          workingPayload.thinking = { type: wantOn ? 'enabled' : 'disabled' };
          mutated = true;
        } else if (workingPayload.reasoning_effort !== undefined || workingPayload.reasoning !== undefined || workingPayload.chat_template_kwargs !== undefined || workingPayload.thinking !== undefined) {
          delete workingPayload.reasoning_effort;
          delete workingPayload.reasoning;
          delete workingPayload.chat_template_kwargs;
          delete workingPayload.thinking;
          learnModelLimit(modelId, endpointUrl, { noThinkingParam: true });
          mutated = true;
        }
      }

      if (!mutated) break;
      syncActiveModelTokenUI();
      res = await smartFetch(
        endpointUrl,
        { method: 'POST', headers, body: JSON.stringify(workingPayload) },
        signal,
        { useRelay: shouldRelay, modelId, ...fetchExtra }
      );
    }

    return res;
  }

  function extractReasoningChunk(obj) {
    if (!obj) return '';
    for (const key of ['reasoning_content', 'reasoning', 'reasoning_text', 'thinking', 'thought']) {
      const val = obj[key];
      if (typeof val === 'string' && val) return val;
      if (val && typeof val === 'object' && typeof val.text === 'string' && val.text) return val.text;
    }
    if (Array.isArray(obj.reasoning_details)) {
      const txt = obj.reasoning_details
        .map((d) => (typeof d === 'string' ? d : (d?.text || d?.summary || d?.thinking || '')))
        .filter(Boolean)
        .join('');
      if (txt) return txt;
    }
    if (Array.isArray(obj.content)) {
      const th = obj.content
        .filter((p) => p && (p.type === 'thinking' || p.type === 'reasoning' || p.type === 'reasoning_text'))
        .map((p) => p.thinking || p.text || p.reasoning || '')
        .filter(Boolean)
        .join('');
      if (th) return th;
    }
    return '';
  }

  async function executeProxyChat(historyForApi, modelId, rawUrl, apiKey, customHeaders, useRelay, assistantMsg, streamTarget, signal, fetchExtra = {}) {
    const endpointUrl = resolveChatCompletionsUrl(rawUrl);
    if (!endpointUrl) throw new Error('Proxy URL is empty.');
    const headers = buildProxyHeaders(apiKey, customHeaders);
    const shouldRelay = Boolean(useRelay || isCorsRestrictedHost(endpointUrl));

    const rebuildFor413 = (budgetChars, maxHistMsgs) =>
      buildOpenAIPayload(historyForApi, modelId, Boolean(state.settings.streaming), endpointUrl, {
        ...(fetchExtra.promptOpts || {}),
        forceMaxHistoryMsgs: maxHistMsgs,
        ctxOpts: { maxTotalChars: budgetChars }
      });
    const healExtra = { ...fetchExtra, rebuildFor413 };

    const isHardFatalStreamError = (errMsg = '') =>
      /invalid[\s_]+api[\s_]*key|incorrect api key|unauthorized|forbidden|authentication|insufficient[_\s]+quota|insufficient[_\s]+credits|out of credits|payment required|billing|spend limit|model[_\s]+not[_\s]+found|does not exist|not a valid model|moderation|safety[_\s]+policy|content[_\s]+policy|401\b|402\b|403\b|404\b/i.test(String(errMsg || ''));

    const isRetryableMidStreamError = (errMsg = '') => {
      const m = String(errMsg || '');
      if (isHardFatalStreamError(m)) return false;
      return /network error|failed to fetch|load failed|body stream|chunked|could not complete|unable to complete|overloaded|upstream|provider returned error|internal[_\s]+error|server[_\s]+error|timeout|timed out|gateway|temporarily|unavailable|try again|busy|capacity|disconnected|interrupted|terminated|reset|eof|broken pipe|500\b|502\b|503\b|504\b/i.test(m);
    };

    const noteLearnedReasoning = () => {
      const curSpec = resolveModelSpec(modelId, endpointUrl);
      if (!curSpec.reasoning) {
        learnModelLimit(modelId, endpointUrl, { reasoning: true });
        syncActiveModelTokenUI();
      }
    };

    if (state.settings.streaming) {
      const maxStreamRetries = isSingleShotModelActive(modelId, endpointUrl) ? 0 : 2;
      let learnedReasoningThisCall = false;
      let forceLowReasoningNext = false;

      for (let streamAttempt = 0; streamAttempt <= maxStreamRetries; streamAttempt++) {
        const isSavantRetry = /(?:subq[-_./]?)?savant/i.test(String(modelId || ''));
        const attemptPromptOpts = {
          ...(fetchExtra.promptOpts || {}),
          // Keep full Ctx on every retry; drop stream_options on retry #1+ and step down to 'low' reasoning if gateway timed out at ~60s!
          omitMaxTokensForRetry: Boolean(fetchExtra.promptOpts?.omitMaxTokensForRetry) || streamAttempt >= 2 || forceLowReasoningNext,
          omitStreamOptionsForRetry: Boolean(fetchExtra.promptOpts?.omitStreamOptionsForRetry) || streamAttempt >= 1,
          ...(forceLowReasoningNext || (isSavantRetry && streamAttempt >= 2) ? { thinkingOverride: 'low' } : {})
        };
        const payload = buildOpenAIPayload(historyForApi, modelId, true, endpointUrl, attemptPromptOpts);
        const res = await sendProxyWithAutoHeal(
          endpointUrl,
          { ...headers, Accept: 'text/event-stream' },
          payload,
          modelId,
          shouldRelay,
          signal,
          healExtra
        );

        if (!res.ok) {
          const rawErr = await res.text().catch(() => '');
          let errData = null;
          try { errData = JSON.parse(rawErr); } catch (_) {}
          const errText = extractApiError(res, errData, rawErr);
          if (streamAttempt < maxStreamRetries && !state.userStoppedTurn && isRetryableMidStreamError(errText)) {
            const waitMs = 1800 * (streamAttempt + 1) + Math.floor(Math.random() * 500);
            if (typeof fetchExtra.onStatus === 'function') {
              fetchExtra.onStatus(`Upstream returned "${errText.slice(0, 90)}" — auto-retrying (${streamAttempt + 1}/${maxStreamRetries})...`);
            }
            await sleepAbortable(waitMs, signal);
            continue;
          }
          throw new Error(errText);
        }

        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (data?.error || (Array.isArray(data?.errors) && data.errors.length > 0 && !data?.choices)) {
            const jErr = extractApiError(res, data, '');
            if (streamAttempt < maxStreamRetries && !state.userStoppedTurn && isRetryableMidStreamError(jErr)) {
              const waitMs = 1800 * (streamAttempt + 1) + Math.floor(Math.random() * 500);
              if (typeof fetchExtra.onStatus === 'function') {
                fetchExtra.onStatus(`Upstream error "${jErr.slice(0, 90)}" — auto-retrying (${streamAttempt + 1}/${maxStreamRetries})...`);
              }
              await sleepAbortable(waitMs, signal);
              continue;
            }
            throw new Error(jErr);
          }
          if (data?.usage) {
            const u = data.usage;
            const cached = u.prompt_tokens_details?.cached_tokens || u.prompt_cache_hit_tokens || 0;
            recordMessageTokenUsage(assistantMsg, u.prompt_tokens, u.completion_tokens, cached);
          }
          const choice = data?.choices?.[0];
          if (choice?.finish_reason === 'length') assistantMsg.finishReason = 'length';
          else assistantMsg.streamEndedCleanly = true;
          const msg = choice?.message;
          assistantMsg.content = extractTextFromOpenAIMessage(msg);
          assistantMsg.reasoning = extractReasoningChunk(msg);
          if (assistantMsg.reasoning && !learnedReasoningThisCall) {
            learnedReasoningThisCall = true;
            noteLearnedReasoning();
          }
          extractImagesFromOpenAIMessage(msg, assistantMsg.media);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let shouldRetryFresh = false;
        const streamStartMs = performance.now();
        let chunksRead = 0;
        let bytesRead = 0;
        const resRelayHdr = res.headers.get('x-tcx-relay') || (shouldRelay ? 'relay' : 'direct');
        const resUpstreamStatus = res.headers.get('x-tcx-upstream-status') || String(res.status);
        const resRequestId = res.headers.get('x-request-id') || res.headers.get('cf-ray') || '';

        const processOpenAISseLine = (line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith(':')) return;
          if (!trimmed.startsWith('data:')) return;
          const jsonStr = trimmed.slice(5).trim();
          if (!jsonStr) return;
          if (jsonStr === '[DONE]') {
            if (assistantMsg.finishReason !== 'length') assistantMsg.streamEndedCleanly = true;
            return;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            if (parsed.error) {
              const apiErr = new Error(parsed.error.message || JSON.stringify(parsed.error));
              apiErr._isApiError = true;
              throw apiErr;
            }
            if (parsed.usage) {
              assistantMsg._lastOaiUsage = parsed.usage;
            }
            const choice = parsed?.choices?.[0];
            if (choice?.finish_reason === 'length') {
              assistantMsg.finishReason = 'length';
            } else if (choice?.finish_reason && choice.finish_reason !== 'null') {
              assistantMsg.streamEndedCleanly = true;
            }
            const delta = choice?.delta || choice?.message || {};
            const reasoningChunk = extractReasoningChunk(delta);
            const textChunk = typeof delta.content === 'string' ? delta.content : (Array.isArray(delta.content) ? delta.content.filter((p) => p && (p.type === 'text' || p.type === 'output_text') && p.text).map((p) => p.text).join('') : '');

            if (reasoningChunk) {
              if (!learnedReasoningThisCall) {
                learnedReasoningThisCall = true;
                noteLearnedReasoning();
              }
              assistantMsg.reasoning += reasoningChunk;
              scheduleStreamRender(streamTarget);
            }
            if (delta.images) extractImagesFromOpenAIMessage(delta, assistantMsg.media);
            if (textChunk) {
              assistantMsg.content += textChunk;
              scheduleStreamRender(streamTarget);
            }
          } catch (parseErr) {
            if (parseErr instanceof SyntaxError) return;
            throw parseErr;
          }
        };

        let waitTicker = null;
        if (streamTarget?.mdBody && !assistantMsg.content && !assistantMsg.reasoning) {
          waitTicker = setInterval(() => {
            if (assistantMsg.content || assistantMsg.reasoning) {
              clearInterval(waitTicker);
              waitTicker = null;
              return;
            }
            const sec = Math.floor((performance.now() - streamStartMs) / 1000);
            if (sec >= 3 && streamTarget?.mdBody) {
              streamTarget.mdBody.innerHTML = `<span class="muted-label">Waiting for ${escapeHtml(modelId)} (${sec}s)... model is reasoning on server</span><span class="typing-cursor"></span>`;
            }
          }, 1000);
        }

        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) {
              buffer += decoder.decode();
              if (buffer.trim()) buffer.split('\n').forEach(processOpenAISseLine);
              // Per SubQ docs: a streaming request that fails mid-stream closes without an error event before [DONE]!
              if (!assistantMsg.streamEndedCleanly && !assistantMsg.content.trim() && !assistantMsg.reasoning.trim() && assistantMsg.media.length === 0) {
                const eofErr = new Error(
                  `Stream closed cleanly before data: [DONE] with 0 reply tokens (upstream may have timed out or overloaded while thinking)`
                );
                throw eofErr;
              }
              break;
            }
            chunksRead++;
            bytesRead += value ? value.byteLength : 0;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';
            for (const line of lines) processOpenAISseLine(line);
          }
        } catch (streamErr) {
          if (streamErr.name === 'AbortError' || state.userStoppedTurn) throw streamErr;

          const errText = String(streamErr.message || streamErr || 'Stream interrupted');
          const elapsedNum = (performance.now() - streamStartMs) / 1000;
          const elapsedSec = elapsedNum.toFixed(1);
          const isGateway60sTimeout = bytesRead === 0 && elapsedNum >= 42;
          const sentHighEffort = payload.reasoning_effort === 'max' || payload.reasoning_effort === 'high';
          const targetHostName = getUrlHostLower(endpointUrl) || endpointUrl;
          const timeoutCauseHint = isGateway60sTimeout
            ? ` | CAUSE: ${targetHostName} closed the idle connection at ${elapsedSec}s with 0 bytes${sentHighEffort ? ` while thinking at "${payload.reasoning_effort}" effort (exceeds gateway's 60s timeout — switch Think pill to Low!)` : ''}`
            : '';
          const oldWorkerHint = (resRelayHdr && resRelayHdr !== 'direct' && !/v65/i.test(resRelayHdr))
            ? ` | TIP: Your Cloudflare Worker is still "${resRelayHdr}" — paste tcx-ai-worker-kv-v65.js into tcx-relay!`
            : '';
          const diagSummary =
            `SSE stream dropped (${streamErr.name || 'Error'}: ${errText}) after ${elapsedSec}s | ` +
            `HTTP ${res.status} (Upstream: ${resUpstreamStatus}) | Relay: ${resRelayHdr} | ` +
            `Content-Type: ${contentType || 'none'} | Chunks: ${chunksRead} (${bytesRead} bytes) | ` +
            `Content: ${(assistantMsg.content || '').length} chars, Thinking: ${(assistantMsg.reasoning || '').length} chars` +
            (resRequestId ? ` | Request-ID: ${resRequestId}` : '') + timeoutCauseHint + oldWorkerHint;

          logAppError('stream', streamErr._isApiError ? 'Mid-Stream API Error' : 'SSE Stream Network Drop', diagSummary, {
            model: modelId,
            url: endpointUrl,
            route: `${resRelayHdr} (SSE attempt ${streamAttempt + 1})`,
            httpStatus: res.status,
            upstreamStatus: resUpstreamStatus,
            relayHeader: resRelayHdr,
            latencyMs: Math.round(performance.now() - streamStartMs),
            requestMeta: summarizeRequestPayloadForLog(JSON.stringify(payload)),
            rawBody: buffer ? `Tail SSE buffer:\n${buffer.slice(-800)}` : '(0 trailing bytes — proxy or upstream closed chunked SSE stream while silent/thinking)',
            stack: streamErr?.stack || ''
          });
          const hasContent = Boolean(assistantMsg.content && assistantMsg.content.trim());
          const hasReasoning = Boolean(assistantMsg.reasoning && assistantMsg.reasoning.trim());

          // 1. If real code/text was ALREADY streamed, NEVER wipe it — preserve & let Auto-Continue / Continue Output finish!
          if (hasContent && !isHardFatalStreamError(errText)) {
            assistantMsg.streamEndedCleanly = false;
            assistantMsg.finishReason = 'stream_cut';
            assistantMsg.streamErrorDetail = `${errText} after ${elapsedSec}s`;
            break;
          }

          // 2. Zero code/text written yet:
          //    - If a ~60s gateway timeout hit on HIGH/MAX effort -> step down ONCE to LOW reasoning.
          //    - If a ~60s gateway timeout ALREADY hit on LOW (or non-high) -> DO NOT repeat another doomed 60s SSE loop! Jump straight to 1 fast non-streaming attempt.
          const canRetrySseAgain = !hasContent &&
            streamAttempt < maxStreamRetries &&
            (!streamErr._isApiError || isRetryableMidStreamError(errText)) &&
            !(isGateway60sTimeout && !sentHighEffort);
          if (canRetrySseAgain) {
            shouldRetryFresh = true;
            if (isGateway60sTimeout && sentHighEffort) {
              forceLowReasoningNext = true;
            }
            const waitMs = (streamAttempt === 0 ? 1800 : 3200) + Math.floor(Math.random() * 500);
            const retryNote = (isGateway60sTimeout && sentHighEffort)
              ? `${targetHostName} timed out at ${elapsedSec}s during "${payload.reasoning_effort}" thinking — auto-retrying (${streamAttempt + 1}/${maxStreamRetries}) with LOW reasoning so it replies under 60s...`
              : streamAttempt === 1
                ? `SSE stream dropped again after ${elapsedSec}s ("${errText.slice(0, 80)}") — retrying (${streamAttempt + 1}/${maxStreamRetries}) without max_tokens cap...`
                : `SSE stream dropped after ${elapsedSec}s ("${errText.slice(0, 80)}") — automatically retrying (${streamAttempt + 1}/${maxStreamRetries})...`;
            assistantMsg.reasoning = '';
            assistantMsg.content = '';
            assistantMsg.finishReason = null;
            assistantMsg.streamEndedCleanly = false;
            delete assistantMsg._lastOaiUsage;
            if (typeof fetchExtra.onStatus === 'function') {
              fetchExtra.onStatus(retryNote);
            }
            await sleepAbortable(waitMs, signal);
          } else if (hasReasoning && !isHardFatalStreamError(errText)) {
            // 3. All retries finished and we captured reasoning — preserve it for Continue Output instead of wiping!
            assistantMsg.streamEndedCleanly = false;
            assistantMsg.finishReason = 'stream_cut';
            assistantMsg.streamErrorDetail = `${errText} after ${elapsedSec}s`;
            break;
          } else if (!hasContent && !streamErr._isApiError && !state.userStoppedTurn) {
            // 4. Auto non-streaming JSON fallback when chunked SSE drops with 0 content (fixes SubQ / Cloudflare chunked SSE drops!)
            try {
              if (typeof fetchExtra.onStatus === 'function') {
                fetchExtra.onStatus(`SSE stream dropped after ${elapsedSec}s (${errText}) — switching automatically to non-streaming mode...`);
              }
              const isSavantNs = /(?:subq[-_./]?)?savant/i.test(String(modelId || ''));
              const nonStreamPayload = buildOpenAIPayload(historyForApi, modelId, false, endpointUrl, {
                ...(fetchExtra.promptOpts || {}),
                omitMaxTokensForRetry: true,
                ...(isSavantNs || isGateway60sTimeout || forceLowReasoningNext ? { thinkingOverride: 'low' } : {})
              });
              const nsRes = await sendProxyWithAutoHeal(endpointUrl, headers, nonStreamPayload, modelId, shouldRelay, signal, { ...healExtra, retries: 0 });
              const nsRaw = await nsRes.text().catch(() => '');
              let nsData = {};
              try { nsData = JSON.parse(nsRaw); } catch (_) {}
              if (!nsRes.ok) {
                throw new Error(extractApiError(nsRes, nsData, nsRaw));
              }
              if (nsData?.error || (Array.isArray(nsData?.errors) && nsData.errors.length > 0 && !nsData?.choices)) {
                throw new Error(extractApiError(nsRes, nsData, nsRaw));
              }
              if (nsData?.usage) {
                const u = nsData.usage;
                const cached = u.prompt_tokens_details?.cached_tokens || u.prompt_cache_hit_tokens || 0;
                recordMessageTokenUsage(assistantMsg, u.prompt_tokens, u.completion_tokens, cached);
              }
              const nsChoice = nsData?.choices?.[0];
              if (nsChoice?.finish_reason === 'length') assistantMsg.finishReason = 'length';
              else assistantMsg.streamEndedCleanly = true;
              const nsMsg = nsChoice?.message;
              assistantMsg.content = extractTextFromOpenAIMessage(nsMsg);
              assistantMsg.reasoning = extractReasoningChunk(nsMsg);
              extractImagesFromOpenAIMessage(nsMsg, assistantMsg.media);
              showToast('SSE stream dropped — recovered cleanly via non-streaming fallback!');
              return;
            } catch (nsErr) {
              if (nsErr?.name === 'AbortError') throw nsErr;
              const proxy60sHint = isGateway60sTimeout
                ? ` [FIX: ${targetHostName} has a hard 60-second proxy timeout — shorten/compact your chat, switch Think to Low, or call SubQ's official API (https://api.subq.ai/v1/chat/completions) via your updated v63 Cloudflare Worker.]`
                : '';
              const combined = new Error(
                `${diagSummary}. Non-streaming fallback also failed: ${nsErr?.message || nsErr}${proxy60sHint}`
              );
              combined._diagnosticDetail = `SSE attempt failed:\n${diagSummary}\n\nNon-streaming fallback failed:\n${nsErr?.message || nsErr}`;
              throw combined;
            }
          } else {
            const richErr = new Error(diagSummary);
            richErr._diagnosticDetail = diagSummary;
            throw richErr;
          }
        } finally {
          if (waitTicker) {
            clearInterval(waitTicker);
            waitTicker = null;
          }
          if (assistantMsg._lastOaiUsage) {
            const u = assistantMsg._lastOaiUsage;
            const cached = u.prompt_tokens_details?.cached_tokens || u.prompt_cache_hit_tokens || 0;
            recordMessageTokenUsage(assistantMsg, u.prompt_tokens, u.completion_tokens, cached);
            delete assistantMsg._lastOaiUsage;
          }
        }

        if (!shouldRetryFresh) break;
      }
    } else {
      const payload = buildOpenAIPayload(historyForApi, modelId, false, endpointUrl, fetchExtra.promptOpts || {});
      const res = await sendProxyWithAutoHeal(endpointUrl, headers, payload, modelId, shouldRelay, signal, healExtra);
      const rawErr = await res.text().catch(() => '');
      let data = {};
      try { data = JSON.parse(rawErr); } catch (_) {}
      if (!res.ok) throw new Error(extractApiError(res, data, rawErr));
      if (data?.usage) {
        const u = data.usage;
        const cached = u.prompt_tokens_details?.cached_tokens || u.prompt_cache_hit_tokens || 0;
        recordMessageTokenUsage(assistantMsg, u.prompt_tokens, u.completion_tokens, cached);
      }
      const choice = data?.choices?.[0];
      if (choice?.finish_reason === 'length') assistantMsg.finishReason = 'length';
      const msg = choice?.message;
      assistantMsg.content = extractTextFromOpenAIMessage(msg);
      assistantMsg.reasoning = extractReasoningChunk(msg);
      extractImagesFromOpenAIMessage(msg, assistantMsg.media);
    }
  }

  function extractTextFromOpenAIMessage(msg) {
    if (!msg) return '';
    if (typeof msg.content === 'string') return msg.content;
    if (Array.isArray(msg.content)) {
      return msg.content.filter((p) => p.type === 'text' && p.text).map((p) => p.text).join('\n');
    }
    return '';
  }

  function extractImagesFromOpenAIMessage(msg, outMedia) {
    if (!msg) return;
    if (Array.isArray(msg.images)) {
      msg.images.forEach((im) => {
        const u = typeof im === 'string' ? im : im?.image_url?.url || im?.url || (im?.b64_json ? `data:image/png;base64,${im.b64_json}` : '');
        if (u && !outMedia.some((x) => x.url === u)) outMedia.push({ type: 'image', url: u, mimeType: 'image/png' });
      });
    }
    if (Array.isArray(msg.content)) {
      msg.content.forEach((p) => {
        if (p.type === 'image_url' && p.image_url?.url) {
          if (!outMedia.some((x) => x.url === p.image_url.url)) {
            outMedia.push({ type: 'image', url: p.image_url.url, mimeType: 'image/png' });
          }
        }
      });
    }
  }

  /* ---- IMAGE GENERATION ENGINE ---- */

  function aspectToOpenAISize(aspect, modelId) {
    const isDalle3 = String(modelId || '').toLowerCase().includes('dall-e-3');
    if (aspect === '16:9' || aspect === '4:3') return isDalle3 ? '1792x1024' : '1536x1024';
    if (aspect === '9:16' || aspect === '3:4') return isDalle3 ? '1024x1792' : '1024x1536';
    return '1024x1024';
  }

  function aspectToPixelDims(aspect) {
    if (aspect === '16:9') return { width: 1280, height: 720 };
    if (aspect === '9:16') return { width: 720, height: 1280 };
    if (aspect === '4:3') return { width: 1152, height: 896 };
    if (aspect === '3:4') return { width: 896, height: 1152 };
    return { width: 1024, height: 1024 };
  }

  function resolveNvidiaGenAiImageUrl(rawUrl, modelId) {
    const clean = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (clean && /ai\.api\.nvidia\.com\/v1\/genai\//i.test(clean)) return clean;
    const slug = String(modelId || 'black-forest-labs/flux-3-image-klein').trim().replace(/^\/+/, '');
    return `https://ai.api.nvidia.com/v1/genai/${slug}`;
  }

  async function executeImageGeneration(userMsg, assistantMsg, activeVault, updateProgress, signal) {
    const promptText = (userMsg?.content || 'Generate a high quality image').trim();
    const refImages = (userMsg?.attachments || []).filter((a) => a.type === 'image' && a.base64);
    const aspect = dom.imageAspectSelect?.value || state.settings.imageAspect || '1:1';
    const count = Math.max(1, Math.min(4, parseInt(dom.imageCountSelect?.value || state.settings.imageCount || 1, 10)));

    let engine = state.settings.imageEngine || 'pollinations_free';
    let modelId = state.settings.imageModel || (engine === 'pollinations_free' ? 'flux' : engine === 'nvidia_nim_image' ? 'black-forest-labs/flux-3-image-klein' : 'gemini-3.1-flash-image');
    let url = state.settings.imageProxyUrl || '';
    let apiKey = (state.settings.imageProxyKey || '').trim();
    let customHeaders = state.settings.proxyCustomHeaders || '';
    let useRelay = Boolean(activeVault?.useRelay);

    if (activeVault && activeVault.type === 'image') {
      modelId = activeVault.modelId;
      url = activeVault.url || '';
      apiKey = (activeVault.apiKey || '').trim();
      customHeaders = activeVault.headers || '';
      useRelay = Boolean(activeVault.useRelay || isCorsRestrictedHost(url));
      if (activeVault.engine === 'gemini') {
        engine = modelId.toLowerCase().startsWith('imagen') ? 'gemini_imagen' : 'gemini_native';
      } else if (/ai\.api\.nvidia\.com\/v1\/genai\//i.test(url)) {
        engine = 'nvidia_nim_image';
      } else if (/\/chat\/completions/i.test(url)) {
        engine = 'openai_chat_image';
      } else {
        engine = 'openai_images';
      }
    }

    // ------------------------------------------------------------------
    // ENGINE 1: FREE BUILT-IN FLUX / POLLINATIONS (ZERO API KEY NEEDED!)
    // ------------------------------------------------------------------
    if (engine === 'pollinations_free') {
      const dims = aspectToPixelDims(aspect);
      const chosenModel = (modelId && modelId !== 'gemini-2.5-flash-image' && modelId !== 'gemini-3.1-flash-image') ? modelId : 'flux';
      assistantMsg.model = `free/${chosenModel}`;
      assistantMsg.providerLabel = 'FREE FLUX';
      updateProgress('Creating Image (Free Engine)...', `Generating ${count} image${count > 1 ? 's' : ''} (${dims.width}×${dims.height})`);

      for (let i = 0; i < count; i++) {
        if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
        const seed = Math.floor(Math.random() * 1000000000);
        const imgUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(promptText)}?width=${dims.width}&height=${dims.height}&seed=${seed}&nologo=true&model=${encodeURIComponent(chosenModel)}`;
        let finalSrc = imgUrl;
        try {
          const res = await fetch(imgUrl, { signal });
          if (res.ok && (res.headers.get('content-type') || '').startsWith('image/')) {
            const blob = await res.blob();
            finalSrc = await readBlobAsDataURL(blob);
          }
        } catch (_) {
          // Direct <img> URL still loads cleanly in browser even if fetch CORS is restricted
        }
        assistantMsg.media.push({
          type: 'image',
          mimeType: 'image/jpeg',
          url: finalSrc,
          label: `Free FLUX (${aspect})`
        });
      }
      assistantMsg.content = `Created ${assistantMsg.media.length} image${assistantMsg.media.length > 1 ? 's' : ''} (${aspect}).`;
      return;
    }

    // ------------------------------------------------------------------
    // ENGINE 2: NVIDIA NIM IMAGE GEN (ai.api.nvidia.com/v1/genai/...)
    // Supports FLUX.3 Klein (image: [...] array + width/height/steps),
    // FLUX.1-schnell / FLUX.1-dev (mode: 't2i' | 'i2i'), SD3 Medium,
    // plus automatic self-healing 422 schema adaptation!
    // ------------------------------------------------------------------
    if (engine === 'nvidia_nim_image' || /ai\.api\.nvidia\.com\/v1\/genai\//i.test(url)) {
      const nimKey = apiKey || findSavedNvidiaApiKey();
      if (!nimKey) {
        throw new Error('No NVIDIA NIM API key (nvapi-...) found. Save your NVIDIA NIM key in Settings → Model Vault or Settings → Image & Video.');
      }
      const nimModel = modelId && modelId.includes('/') ? modelId : 'black-forest-labs/flux-3-image-klein';
      const endpoint = resolveNvidiaGenAiImageUrl(url, nimModel);
      const dims = aspectToPixelDims(aspect);
      assistantMsg.model = nimModel;
      assistantMsg.providerLabel = 'NVIDIA NIM';
      updateProgress('Generating Image via NVIDIA NIM...', `${nimModel} (${aspect})`);

      const headers = buildProxyHeaders(nimKey, customHeaders);
      headers['Accept'] = 'application/json';
      const lowerM = nimModel.toLowerCase();

      const buildNimPayload = () => {
        if (lowerM.includes('stable-diffusion-3')) {
          const p = {
            prompt: promptText,
            aspect_ratio: aspect,
            cfg_scale: 5,
            steps: 30,
            mode: refImages.length > 0 ? 'i2i' : 't2i'
          };
          if (refImages.length > 0) p.image = refImages[0].dataUrl;
          return p;
        }
        if (lowerM.includes('flux.1-schnell') || lowerM.includes('flux-1-schnell')) {
          const p = {
            prompt: promptText,
            width: dims.width,
            height: dims.height,
            steps: 4,
            mode: refImages.length > 0 ? 'i2i' : 't2i'
          };
          if (refImages.length > 0) p.image = refImages[0].dataUrl;
          return p;
        }
        if (lowerM.includes('flux.1-dev') || lowerM.includes('flux-1-dev')) {
          const p = {
            prompt: promptText,
            width: dims.width,
            height: dims.height,
            steps: 25,
            cfg_scale: 3.5,
            mode: refImages.length > 0 ? 'i2i' : 't2i'
          };
          if (refImages.length > 0) p.image = refImages[0].dataUrl;
          return p;
        }
        // FLUX.3 Klein (black-forest-labs/flux-3-image-klein), FLUX.2 Klein & modern NVIDIA GenAI endpoints:
        // Uses clean { prompt, width, height, steps } + optional image: ["data:image/...;base64,..."] array!
        const p = {
          prompt: promptText,
          width: dims.width,
          height: dims.height,
          steps: 28
        };
        if (refImages.length > 0) {
          p.image = refImages.map((img) => img.dataUrl);
        }
        return p;
      };

      const healNim422Payload = (payloadObj, errDetailArr) => {
        if (!Array.isArray(errDetailArr) || errDetailArr.length === 0) return false;
        let changed = false;
        for (const item of errDetailArr) {
          if (!item || typeof item !== 'object') continue;
          const loc = Array.isArray(item.loc) ? item.loc : [];
          const field = loc[loc.length - 1];
          const type = String(item.type || '');
          const msg = String(item.msg || '');

          if ((type.includes('extra_forbidden') || /extra inputs are not permitted/i.test(msg)) && field && field in payloadObj) {
            delete payloadObj[field];
            changed = true;
          } else if (field === 'mode' && /'t2i'|'i2i'/i.test(msg)) {
            payloadObj.mode = refImages.length > 0 ? 'i2i' : 't2i';
            changed = true;
          } else if (field === 'cfg_scale' && /greater than or equal to 1/i.test(msg)) {
            delete payloadObj.cfg_scale;
            changed = true;
          } else if (field === 'image' && /valid list/i.test(msg) && typeof payloadObj.image === 'string') {
            payloadObj.image = [payloadObj.image];
            changed = true;
          } else if (field === 'image' && /valid string/i.test(msg) && Array.isArray(payloadObj.image)) {
            payloadObj.image = payloadObj.image[0] || '';
            changed = true;
          }
        }
        return changed;
      };

      for (let i = 0; i < count; i++) {
        if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
        const body = buildNimPayload();
        let res = null;
        let rawText = '';
        let data = {};

        for (let schemaTry = 0; schemaTry < 3; schemaTry++) {
          res = await smartFetch(
            endpoint,
            { method: 'POST', headers, body: JSON.stringify(body) },
            signal,
            {
              useRelay: true,
              onStatus: (s) => updateProgress('NVIDIA NIM Image Retry...', s)
            }
          );
          rawText = await res.text().catch(() => '');
          data = {};
          try { data = JSON.parse(rawText); } catch (_) {}

          if (!res.ok && res.status === 422 && healNim422Payload(body, data?.detail)) {
            continue;
          }
          break;
        }

        if (!res.ok) throw new Error(extractApiError(res, data, rawText));

        if (Array.isArray(data.artifacts)) {
          data.artifacts.forEach((art) => {
            if (art?.base64) {
              assistantMsg.media.push({
                type: 'image',
                mimeType: 'image/jpeg',
                url: `data:image/jpeg;base64,${art.base64}`,
                label: `${nimModel} (${aspect})`
              });
            }
          });
        } else if (typeof data.image === 'string' && data.image) {
          const src = data.image.startsWith('data:') ? data.image : `data:image/jpeg;base64,${data.image}`;
          assistantMsg.media.push({ type: 'image', mimeType: 'image/jpeg', url: src, label: `${nimModel} (${aspect})` });
        } else if (Array.isArray(data.data)) {
          data.data.forEach((item) => {
            if (item.b64_json) assistantMsg.media.push({ type: 'image', mimeType: 'image/png', url: `data:image/png;base64,${item.b64_json}`, label: nimModel });
            else if (item.url) assistantMsg.media.push({ type: 'image', mimeType: 'image/png', url: item.url, label: nimModel });
          });
        }
      }

      if (assistantMsg.media.length === 0) throw new Error('NVIDIA NIM returned no image data.');
      assistantMsg.content = `Generated ${assistantMsg.media.length} image${assistantMsg.media.length > 1 ? 's' : ''} with **${nimModel}**.`;
      return;
    }

    // ------------------------------------------------------------------
    // ENGINE 3: GOOGLE GEMINI NATIVE IMAGE (gemini-3.1-flash-image, etc.)
    // ------------------------------------------------------------------
    if (engine === 'gemini_native') {
      const gemKey = (apiKey || state.apiKey).trim();
      const base = getGeminiBase(activeVault?.engine === 'gemini' ? url : '');
      const keyParam = gemKey ? `key=${encodeURIComponent(gemKey)}` : '';
      let targetModel = modelId || 'gemini-3.1-flash-image';
      if (targetModel === 'gemini-2.5-flash-image') targetModel = 'gemini-3.1-flash-image';
      assistantMsg.model = targetModel;
      updateProgress('Generating Image with Gemini...', `${targetModel} (${aspect})`);

      const parts = [];
      refImages.forEach((img) => parts.push({ inlineData: { mimeType: img.mimeType || 'image/png', data: img.base64 } }));
      parts.push({ text: promptText });

      const buildGemImgBody = (includeImageConfig) => {
        const genCfg = { responseModalities: ['TEXT', 'IMAGE'] };
        if (includeImageConfig && aspect) genCfg.imageConfig = { aspectRatio: aspect };
        return JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: genCfg });
      };

      let res = await smartFetch(
        `${base}/models/${encodeURIComponent(targetModel)}:generateContent${keyParam ? '?' + keyParam : ''}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: buildGemImgBody(true) },
        signal,
        { useRelay }
      );
      let rawText = await res.text().catch(() => '');
      let data = {};
      try { data = JSON.parse(rawText); } catch (_) {}

      // Fallback 1: if model rejects imageConfig field, retry cleanly without imageConfig
      if (!res.ok && res.status === 400 && /imageConfig|aspectRatio/i.test(rawText)) {
        res = await smartFetch(
          `${base}/models/${encodeURIComponent(targetModel)}:generateContent${keyParam ? '?' + keyParam : ''}`,
          { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: buildGemImgBody(false) },
          signal,
          { useRelay }
        );
        rawText = await res.text().catch(() => '');
        try { data = JSON.parse(rawText); } catch (_) { data = {}; }
      }

      // Fallback 2: if a custom/old Gemini image model returns 404, try gemini-3.1-flash-image automatically
      if (!res.ok && res.status === 404 && targetModel !== 'gemini-3.1-flash-image') {
        targetModel = 'gemini-3.1-flash-image';
        assistantMsg.model = targetModel;
        res = await smartFetch(
          `${base}/models/${encodeURIComponent(targetModel)}:generateContent${keyParam ? '?' + keyParam : ''}`,
          { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: buildGemImgBody(true) },
          signal,
          { useRelay }
        );
        rawText = await res.text().catch(() => '');
        try { data = JSON.parse(rawText); } catch (_) { data = {}; }
      }

      if (!res.ok) {
        const errMsg = extractApiError(res, data, rawText);
        if (res.status === 429 || /quota|billing|not enabled|free tier/i.test(errMsg)) {
          throw new Error(`${errMsg} — Tip: Switch the Image bar dropdown to "Free FLUX (No Key)" or "NVIDIA NIM FLUX" for instant free image creation!`);
        }
        throw new Error(errMsg);
      }

      const resParts = data?.candidates?.[0]?.content?.parts || [];
      resParts.forEach((p) => {
        if (p.text) assistantMsg.content += (assistantMsg.content ? '\n' : '') + p.text;
        if (p.inlineData?.data) {
          const mime = p.inlineData.mimeType || 'image/png';
          assistantMsg.media.push({ type: 'image', mimeType: mime, url: `data:${mime};base64,${p.inlineData.data}`, label: `${targetModel} (${aspect})` });
        }
      });
      if (assistantMsg.media.length === 0 && !assistantMsg.content) throw new Error('Gemini returned no image.');
      return;
    }

    // ------------------------------------------------------------------
    // ENGINE 4: GOOGLE IMAGEN (:predict)
    // ------------------------------------------------------------------
    if (engine === 'gemini_imagen') {
      const gemKey = (apiKey || state.apiKey).trim();
      const base = getGeminiBase(activeVault?.engine === 'gemini' ? url : '');
      const keyParam = gemKey ? `key=${encodeURIComponent(gemKey)}` : '';
      assistantMsg.model = modelId;
      updateProgress('Generating Image with Imagen...', `${modelId} (${aspect})`);
      const res = await smartFetch(
        `${base}/models/${encodeURIComponent(modelId)}:predict${keyParam ? '?' + keyParam : ''}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instances: [{ prompt: promptText }], parameters: { sampleCount: count, aspectRatio: aspect } }) },
        signal,
        { useRelay }
      );
      const rawText = await res.text().catch(() => '');
      let data = {};
      try { data = JSON.parse(rawText); } catch (_) {}
      if (!res.ok) throw new Error(extractApiError(res, data, rawText));
      (data.predictions || []).forEach((p) => {
        const b64 = p.bytesBase64Encoded || p.image?.bytesBase64Encoded;
        const mime = p.mimeType || 'image/png';
        if (b64) assistantMsg.media.push({ type: 'image', mimeType: mime, url: `data:${mime};base64,${b64}`, label: `${modelId} (${aspect})` });
      });
      if (assistantMsg.media.length === 0) throw new Error('Imagen returned 0 images.');
      return;
    }

    // ------------------------------------------------------------------
    // ENGINE 5: OPENROUTER / OPENAI CHAT COMPLETIONS IMAGE
    // ------------------------------------------------------------------
    if (engine === 'openai_chat_image') {
      const endpoint = resolveChatCompletionsUrl(url || state.settings.proxyUrl);
      if (!endpoint) throw new Error('Image Proxy URL is empty. Set it in Settings → Image & Video.');
      const proxyKey = apiKey || state.settings.proxyApiKey;
      const headers = buildProxyHeaders(proxyKey, customHeaders);
      assistantMsg.model = modelId;
      updateProgress('Generating Image...', `${modelId} (${aspect})`);

      const contentArr = [{ type: 'text', text: `${promptText} (Aspect ratio: ${aspect})` }];
      refImages.forEach((img) => contentArr.push({ type: 'image_url', image_url: { url: img.dataUrl } }));

      const res = await smartFetch(
        endpoint,
        { method: 'POST', headers, body: JSON.stringify({ model: modelId, messages: [{ role: 'user', content: refImages.length > 0 ? contentArr : promptText }], modalities: ['image', 'text'] }) },
        signal,
        { useRelay: useRelay || isCorsRestrictedHost(endpoint) }
      );
      const rawText = await res.text().catch(() => '');
      let data = {};
      try { data = JSON.parse(rawText); } catch (_) {}
      if (!res.ok) throw new Error(extractApiError(res, data, rawText));
      const msg = data?.choices?.[0]?.message;
      const txt = extractTextFromOpenAIMessage(msg);
      extractImagesFromOpenAIMessage(msg, assistantMsg.media);
      if (txt) {
        const mdImgRegex = /!\[[^\]]*\]\(([^)]+)\)/g;
        let match;
        while ((match = mdImgRegex.exec(txt)) !== null) {
          if (match[1] && !assistantMsg.media.some((x) => x.url === match[1])) {
            assistantMsg.media.push({ type: 'image', url: match[1], mimeType: 'image/png', label: modelId });
          }
        }
        assistantMsg.content = txt.replace(mdImgRegex, '').trim();
      }
      if (assistantMsg.media.length === 0 && !assistantMsg.content) throw new Error('Proxy returned no image.');
      return;
    }

    // ------------------------------------------------------------------
    // ENGINE 6: OPENAI-COMPATIBLE /images/generations
    // ------------------------------------------------------------------
    const endpoint = resolveImagesGenerationsUrl(url || state.settings.proxyUrl);
    if (!endpoint) throw new Error('Image Proxy URL is empty. Set it in Settings → Image & Video, or switch to "Free FLUX (No Key)".');
    const proxyKey = apiKey || state.settings.proxyApiKey;
    const headers = buildProxyHeaders(proxyKey, customHeaders);
    assistantMsg.model = modelId;
    updateProgress('Generating Image...', `${modelId} (${aspect})`);

    const body = { model: modelId, prompt: promptText, n: count, size: aspectToOpenAISize(aspect, modelId) };
    if (!modelId.toLowerCase().includes('gpt-image')) body.response_format = 'b64_json';

    let res = await smartFetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body) }, signal, { useRelay: useRelay || isCorsRestrictedHost(endpoint) });
    let rawText = await res.text().catch(() => '');
    let data = {};
    try { data = JSON.parse(rawText); } catch (_) {}
    if (!res.ok && res.status === 400 && body.response_format) {
      delete body.response_format;
      res = await smartFetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body) }, signal, { useRelay: useRelay || isCorsRestrictedHost(endpoint) });
      rawText = await res.text().catch(() => '');
      try { data = JSON.parse(rawText); } catch (_) { data = {}; }
    }
    if (!res.ok) throw new Error(extractApiError(res, data, rawText));

    (Array.isArray(data.data) ? data.data : []).forEach((item) => {
      if (item.b64_json) assistantMsg.media.push({ type: 'image', mimeType: 'image/png', url: `data:image/png;base64,${item.b64_json}`, label: modelId });
      else if (item.url) assistantMsg.media.push({ type: 'image', mimeType: 'image/png', url: item.url, label: modelId });
      if (item.revised_prompt && !assistantMsg.content) assistantMsg.content = `_Prompt:_ ${item.revised_prompt}`;
    });
    if (Array.isArray(data.artifacts)) {
      data.artifacts.forEach((art) => {
        if (art?.base64) assistantMsg.media.push({ type: 'image', mimeType: 'image/png', url: `data:image/png;base64,${art.base64}`, label: modelId });
      });
    }
    if (assistantMsg.media.length === 0) throw new Error('Image API returned no images.');
  }

  /* ---- VIDEO GENERATION ENGINE ---- */

  async function executeVideoGeneration(userMsg, assistantMsg, activeVault, updateProgress, signal) {
    const promptText = userMsg?.content || 'A cinematic slow-motion shot';
    const refImg = (userMsg?.attachments || []).find((a) => a.type === 'image' && a.base64);
    const aspect = dom.videoAspectSelect?.value || state.settings.videoAspect || '16:9';
    const duration = parseInt(dom.videoDurationSelect?.value || state.settings.videoDuration || 5, 10);

    let engine = state.settings.videoEngine;
    let modelId = state.settings.videoModel || 'veo-3.1-generate-preview';
    let url = state.settings.videoProxyUrl || state.settings.proxyUrl;
    let apiKey = (state.settings.videoProxyKey || state.apiKey).trim();
    let customHeaders = state.settings.proxyCustomHeaders || '';
    let useRelay = Boolean(activeVault?.useRelay);

    if (activeVault && activeVault.type === 'video') {
      modelId = activeVault.modelId;
      url = activeVault.url;
      apiKey = (activeVault.apiKey || state.apiKey).trim();
      customHeaders = activeVault.headers || '';
      useRelay = Boolean(activeVault.useRelay || isCorsRestrictedHost(url));
      engine = activeVault.engine === 'gemini' ? 'gemini_veo' : 'openai_video';
    }

    assistantMsg.model = modelId;

    if (engine === 'gemini_veo') {
      const base = getGeminiBase(activeVault?.engine === 'gemini' ? url : '');
      const keyParam = apiKey ? `key=${encodeURIComponent(apiKey)}` : '';
      updateProgress('Starting Google Veo...', `Submitting ${refImg ? 'Image-to-Video' : 'Text-to-Video'} job to ${modelId}`);

      const instance = { prompt: promptText };
      if (refImg) instance.image = { bytesBase64Encoded: refImg.base64, mimeType: refImg.mimeType || 'image/png' };

      const startRes = await smartFetch(
        `${base}/models/${encodeURIComponent(modelId)}:predictLongRunning${keyParam ? '?' + keyParam : ''}`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instances: [instance], parameters: { aspectRatio: aspect, durationSeconds: duration } }) },
        signal,
        { useRelay }
      );
      const startData = await startRes.json().catch(() => ({}));
      if (!startRes.ok) throw new Error(startData?.error?.message || `HTTP ${startRes.status}: ${startRes.statusText}`);

      const opName = startData.name;
      if (!opName) throw new Error('Veo did not return a long-running operation ID.');

      const pollStart = Date.now();
      let opData = startData;
      while (!opData.done) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        const secs = Math.round((Date.now() - pollStart) / 1000);
        updateProgress('Rendering Video with Veo...', `${modelId} • ${secs}s elapsed (usually 30–90s)`);
        await sleepAbortable(5000, signal);

        const pollRes = await smartFetch(`${base}/${opName}${keyParam ? '?' + keyParam : ''}`, {}, signal, { useRelay });
        opData = await pollRes.json().catch(() => ({}));
        if (!pollRes.ok) throw new Error(opData?.error?.message || `Poll failed: HTTP ${pollRes.status}`);
      }

      if (opData.error) throw new Error(opData.error.message || 'Video generation failed.');
      const samples = opData?.response?.generateVideoResponse?.generatedSamples || opData?.response?.generatedVideos || [];
      const videoUri = samples[0]?.video?.uri || samples[0]?.uri;
      const videoB64 = samples[0]?.video?.bytesBase64Encoded;

      if (videoB64) {
        assistantMsg.media.push({ type: 'video', url: `data:video/mp4;base64,${videoB64}`, label: modelId });
      } else if (videoUri) {
        updateProgress('Downloading Video...', 'Preparing playback...');
        const authedUri = videoUri.includes('key=') || !apiKey ? videoUri : `${videoUri}${videoUri.includes('?') ? '&' : '?'}key=${encodeURIComponent(apiKey)}`;
        try {
          const vidRes = await fetch(authedUri, { signal });
          if (vidRes.ok) {
            const blob = await vidRes.blob();
            assistantMsg.media.push({ type: 'video', url: URL.createObjectURL(blob), label: modelId });
          } else {
            assistantMsg.media.push({ type: 'video', url: authedUri, label: modelId });
          }
        } catch (_) {
          assistantMsg.media.push({ type: 'video', url: authedUri, label: modelId });
        }
      } else {
        throw new Error('Veo completed without returning a video URL.');
      }

      assistantMsg.content = `Generated ${duration}s video (${aspect}) with **${modelId}**.`;
      return;
    }

    const endpoint = resolveVideoEndpointUrl(url);
    if (!endpoint) throw new Error('Video Proxy URL is empty.');
    const headers = buildProxyHeaders(apiKey || state.settings.proxyApiKey, customHeaders);
    updateProgress('Submitting Video Job...', `${modelId} via custom video proxy`);
    const body = { model: modelId, prompt: promptText, aspect_ratio: aspect, duration, seconds: String(duration) };
    if (refImg) body.image = refImg.dataUrl;

    const res = await smartFetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body) }, signal, { useRelay: useRelay || isCorsRestrictedHost(endpoint) });
    let data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error?.message || data?.message || `HTTP ${res.status}: ${res.statusText}`);

    let vidUrl = data.video_url || data.url || data?.data?.[0]?.url || (data?.data?.[0]?.b64_json ? `data:video/mp4;base64,${data.data[0].b64_json}` : '');
    if (!vidUrl && (data.id || data.status_url || data.poll_url)) {
      const pollUrl = data.status_url || data.poll_url || `${endpoint.replace(/\/+$/, '')}/${encodeURIComponent(data.id)}`;
      const pollStart = Date.now();
      for (let i = 0; i < 60; i++) {
        if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
        const secs = Math.round((Date.now() - pollStart) / 1000);
        updateProgress('Rendering Video...', `Status: ${data.status || 'processing'} • ${secs}s`);
        await sleepAbortable(4000, signal);

        const pRes = await smartFetch(pollUrl, { headers }, signal, { useRelay: useRelay || isCorsRestrictedHost(pollUrl) });
        data = await pRes.json().catch(() => ({}));
        if (!pRes.ok) throw new Error(data?.error?.message || `Poll HTTP ${pRes.status}`);
        vidUrl = data.video_url || data.url || data.output?.[0] || data?.data?.[0]?.url || '';
        if (vidUrl) break;
        const st = String(data.status || '').toLowerCase();
        if (st === 'failed' || st === 'error' || st === 'cancelled') throw new Error(data?.error?.message || `Video job ${st}`);
        if (st === 'completed' || st === 'succeeded') {
          const contentRes = await smartFetch(`${pollUrl}/content`, { headers }, signal, { useRelay: useRelay || isCorsRestrictedHost(pollUrl) }).catch(() => null);
          if (contentRes && contentRes.ok) vidUrl = URL.createObjectURL(await contentRes.blob());
          break;
        }
      }
    }

    if (!vidUrl) throw new Error('Video proxy did not return a playable video URL.');
    assistantMsg.media.push({ type: 'video', url: vidUrl, label: modelId });
    assistantMsg.content = `Generated video with **${modelId}**.`;
  }

  function sleepAbortable(ms, signal) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, ms);
      if (signal) {
        signal.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new DOMException('Aborted', 'AbortError'));
        }, { once: true });
      }
    });
  }

  function setGeneratingUI(active) {
    state.isGenerating = active;
    dom.sendBtn.classList.toggle('hidden', active);
    dom.stopBtn.classList.toggle('hidden', !active);
  }

  /* ========================================================================
     MODEL FETCHING & CONNECTION TESTS (WITH NVIDIA NIM RELAY SUPPORT)
     ======================================================================== */

  async function fetchGeminiModels(showInModal = false) {
    const key = (showInModal ? dom.apiKeyInput.value.trim() : state.apiKey.trim()) || state.apiKey.trim();
    if (!key) { showSettingsFeedback('Enter your Google AI Studio API key first.', true); return; }
    try {
      showSettingsFeedback('Fetching available Gemini, Gemma, Imagen & Veo models...', false);
      const base = (showInModal ? dom.geminiBaseUrlInput.value.trim().replace(/\/+$/, '') : '') || getGeminiBase();
      const res = await fetch(`${base}/models?key=${encodeURIComponent(key)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);

      const fetched = (data.models || []).map((m) => {
        const cleanId = m.name.replace(/^models\//, '');
        const type = inferModelType(cleanId);
        if (m.outputTokenLimit || m.inputTokenLimit) {
          learnModelLimit(cleanId, '', {
            maxOutput: m.outputTokenLimit || undefined,
            context: m.inputTokenLimit || undefined
          });
        }
        return {
          id: cleanId,
          label: m.displayName || cleanId,
          tag: type === 'image' ? 'IMAGE' : type === 'video' ? 'VIDEO' : cleanId.startsWith('gemma') ? 'GEMMA' : 'GOOGLE',
          type,
          desc: (m.description || m.displayName || 'Google AI model').slice(0, 72)
        };
      });

      mergeGeminiModels(fetched);
      renderAllModelUI();
      showSettingsFeedback(`Loaded ${fetched.length} Google models!`, false);
    } catch (err) {
      showSettingsFeedback(`Could not fetch Google models: ${err.message}`, true);
    }
  }

  async function fetchVaultProxyModels() {
    const engine = dom.vaultEngineSelect.value || 'openai';
    const rawUrl = dom.proxyUrlInput.value.trim();
    const rawKey = dom.proxyApiKeyInput.value.trim();
    const rawHeaders = dom.proxyCustomHeadersInput.value.trim();
    const useRelay = dom.vaultUseRelayToggle.checked || isCorsRestrictedHost(rawUrl);

    if (engine === 'gemini') {
      const key = rawKey || state.apiKey.trim();
      if (!key) { showSettingsFeedback('Enter your Google API key first.', true); return; }
      try {
        showSettingsFeedback('Fetching models from Google API...', false);
        const base = rawUrl.replace(/\/+$/, '') || CONFIG.DEFAULT_GEMINI_ENDPOINT;
        const res = await smartFetch(`${base}/models?key=${encodeURIComponent(key)}`, {}, null, { useRelay });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
        const list = (data.models || []).map((m) => ({ id: m.name.replace(/^models\//, ''), checked: false, pricingHint: '', testStatus: '', testLabel: '', testDetail: '', latencyMs: 0 }));
        if (list.length === 0) throw new Error('0 models returned.');
        state.bulkFetchedModels = list;
        dom.bulkFetchFilterInput.value = '';
        dom.bulkFetchPanel.classList.remove('hidden');
        renderBulkFetchList();
        showSettingsFeedback(`Fetched ${list.length} models! Check the ones you want and click "Save Checked".`, false);
      } catch (err) {
        showSettingsFeedback(`Fetch failed: ${err.message}`, true);
      }
      return;
    }

    if (!rawUrl) { showSettingsFeedback('Enter your Proxy URL first.', true); return; }

    try {
      showSettingsFeedback('Fetching available models from /models endpoint...', false);
      const modelsUrl = resolveProxyModelsUrl(rawUrl);
      const headers = buildProxyHeaders(rawKey, rawHeaders);
      delete headers['Content-Type'];

      const res = await smartFetch(modelsUrl, { method: 'GET', headers }, null, { useRelay });
      const data = await res.json();
      if (!res.ok) throw new Error(extractApiError(res, data));

      const rawList = Array.isArray(data.data) ? data.data : Array.isArray(data.models) ? data.models : [];
      const fetched = rawList
        .map((item) => {
          const id = typeof item === 'string' ? item : item.id || item.name || '';
          if (id && item && typeof item === 'object') {
            const apiMaxOut = Number(
              item.top_provider?.max_completion_tokens ||
              item.max_output_tokens ||
              item.max_completion_tokens ||
              item.max_tokens ||
              item.outputTokenLimit ||
              item.limits?.output ||
              0
            );
            const apiCtx = Number(
              item.context_length ||
              item.context_window ||
              item.max_context_length ||
              item.top_provider?.context_length ||
              item.max_model_len ||
              item.inputTokenLimit ||
              item.limits?.context ||
              0
            );
            if (apiMaxOut >= 256 || apiCtx >= 1024) {
              learnModelLimit(id, rawUrl, {
                maxOutput: apiMaxOut >= 256 ? apiMaxOut : undefined,
                context: apiCtx >= 1024 ? apiCtx : undefined
              });
            }
          }
          let pricingHint = '';
          if (id && item && typeof item === 'object') {
            const p = item.pricing || item.price || null;
            if (p && typeof p === 'object') {
              const pIn = parseFloat(p.prompt ?? p.input ?? 'NaN');
              const pOut = parseFloat(p.completion ?? p.output ?? 'NaN');
              if (!Number.isNaN(pIn) && !Number.isNaN(pOut)) {
                pricingHint = (pIn === 0 && pOut === 0) ? 'free' : 'paid';
              }
            }
            if (!pricingHint && (item.free === true || item.is_free === true || /:free$/i.test(id))) {
              pricingHint = 'free';
            }
          }
          return id ? { id, checked: false, pricingHint, testStatus: '', testLabel: '', testDetail: '', latencyMs: 0 } : null;
        })
        .filter(Boolean);

      if (fetched.length === 0) throw new Error('Proxy returned 0 models. Type model IDs manually above.');
      state.bulkFetchedModels = fetched;
      dom.bulkFetchFilterInput.value = '';
      dom.bulkFetchPanel.classList.remove('hidden');
      renderBulkFetchList();
      showSettingsFeedback(`Fetched ${fetched.length} models sorted Best → Worst! Click "Test All At Once" to message every model simultaneously and find the best working free ones.`, false);
    } catch (err) {
      showSettingsFeedback(`Could not fetch models: ${err.message}`, true);
    }
  }


  function isNonChatUtilityModel(modelId) {
    const low = String(modelId || '').toLowerCase();
    if (inferModelType(low) !== 'chat') return true;
    return /(?:embed|embedding|whisper|tts|moderation|rerank|transcrib|audio-only|speech|babbage-002|davinci-002|omni-moderation)/i.test(low);
  }

  function classifyProbeError(status, errMsg) {
    const low = String(errMsg || '').toLowerCase();
    if (
      status === 402 ||
      /insufficient|balance|credit|payment|billing|paid only|paid plan|upgrade|deposit|subscription|add funds|no credits|top.?up|buy credits|requires? a? ?paid|quota.*billing|account.*fund|spend limit/i.test(low)
    ) {
      return { status: 'paid', label: 'Paid / Credits' };
    }
    if (status === 429 || /rate.?limit|too many requests|rpm|tpm|throttl/i.test(low)) {
      return { status: 'ratelimit', label: '429 Limit' };
    }
    if (status === 401 || status === 403) {
      if (/tier|pro|paid|plan|upgrade|access|permission|entitle|balance|credit/i.test(low)) {
        return { status: 'paid', label: 'Paid / Locked' };
      }
      return { status: 'error', label: `HTTP ${status}` };
    }
    return { status: 'error', label: status ? `HTTP ${status}` : 'Failed' };
  }

  function extractProbeReplyFromPayload(rawText) {
    const txt = String(rawText || '').trim();
    if (!txt) return { ok: false, reply: '', error: 'Empty response body' };

    try {
      const data = JSON.parse(txt);
      if (data?.error) {
        return { ok: false, reply: '', error: extractApiError({ status: 400 }, data, txt) };
      }
      const ch = data?.choices?.[0];
      if (ch) {
        const msg = ch.message || ch.delta || {};
        const contentText = extractTextFromOpenAIMessage(msg) || (typeof ch.text === 'string' ? ch.text : '');
        const thinkText = msg.reasoning_content || msg.reasoning || '';
        const combined = String(contentText || '').trim() || String(thinkText || '').trim();
        if (combined) {
          return {
            ok: true,
            reply: contentText && String(contentText).trim() ? String(contentText).trim() : `OK (thinking: ${String(thinkText).trim().slice(0, 24)})`
          };
        }
        if (ch.finish_reason) {
          return { ok: true, reply: 'OK' };
        }
      }
      const cand = data?.candidates?.[0];
      if (cand?.content?.parts) {
        const gText = cand.content.parts.map((p) => p.text || '').join(' ').trim();
        if (gText) return { ok: true, reply: gText };
      }
      return { ok: false, reply: '', error: 'No AI reply choices returned' };
    } catch (_) {
      if (txt.includes('data:')) {
        let acc = '';
        for (const line of txt.split('\n')) {
          const t = line.trim();
          if (!t.startsWith('data:')) continue;
          const body = t.slice(5).trim();
          if (!body || body === '[DONE]') continue;
          try {
            const j = JSON.parse(body);
            if (j?.error) return { ok: false, reply: '', error: extractApiError({ status: 400 }, j, body) };
            const d = j?.choices?.[0]?.delta || j?.choices?.[0]?.message || {};
            if (typeof d.content === 'string') acc += d.content;
            else if (typeof d.reasoning_content === 'string') acc += d.reasoning_content;
            else if (typeof d.reasoning === 'string') acc += d.reasoning;
          } catch (__) {}
        }
        if (acc.trim()) return { ok: true, reply: acc.trim() };
      }
      return { ok: false, reply: '', error: txt.replace(/<[^>]+>/g, ' ').trim().slice(0, 140) || 'Invalid non-JSON response' };
    }
  }

  async function probeSingleFetchedModel(modelItem, ctx, timeoutMs, batchSignal) {
    const startedAt = performance.now();
    const ctrl = new AbortController();
    let timedOut = false;

    const onBatchAbort = () => ctrl.abort();
    if (batchSignal) {
      if (batchSignal.aborted) return { status: 'aborted' };
      batchSignal.addEventListener('abort', onBatchAbort, { once: true });
    }
    const timer = setTimeout(() => {
      timedOut = true;
      ctrl.abort();
    }, timeoutMs);

    try {
      if (ctx.engine === 'gemini') {
        const base = ctx.rawUrl.replace(/\/+$/, '') || CONFIG.DEFAULT_GEMINI_ENDPOINT;
        const gUrl = `${base}/models/${encodeURIComponent(modelItem.id)}:generateContent?key=${encodeURIComponent(ctx.apiKey)}`;
        const res = await smartFetch(
          gUrl,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }],
              generationConfig: { maxOutputTokens: 48 }
            })
          },
          ctrl.signal,
          { useRelay: ctx.useRelay, retries: 0, silentLog: true, parallelProbe: true }
        );
        const rawText = await res.text();
        const latencyMs = Math.round(performance.now() - startedAt);
        if (!res.ok) {
          let parsedErr = null;
          try { parsedErr = JSON.parse(rawText); } catch (_) {}
          const errMsg = extractApiError(res, parsedErr, rawText);
          const cls = classifyProbeError(res.status, errMsg);
          return { status: cls.status, label: cls.label, detail: errMsg, latencyMs };
        }
        const parsed = extractProbeReplyFromPayload(rawText);
        if (parsed.ok) return { status: 'working', reply: parsed.reply, latencyMs };
        return { status: 'error', label: 'No Reply', detail: parsed.error, latencyMs };
      }

      const spec = resolveModelSpec(modelItem.id, ctx.chatUrl);
      const buildBody = (minimal) => {
        const body = {
          model: modelItem.id,
          messages: [{ role: 'user', content: 'Reply with OK' }],
          stream: false
        };
        if (!minimal && !spec.omitMaxTokens) {
          const tokLimit = spec.reasoning ? 128 : 48;
          if (spec.tokenParam === 'max_completion_tokens') body.max_completion_tokens = tokLimit;
          else body.max_tokens = tokLimit;
        }
        return body;
      };

      const doCall = (minimal) => smartFetch(
        ctx.chatUrl,
        {
          method: 'POST',
          headers: ctx.headersObj,
          body: JSON.stringify(buildBody(minimal))
        },
        ctrl.signal,
        { useRelay: ctx.useRelay, retries: 0, silentLog: true, parallelProbe: true }
      );

      let res = await doCall(false);
      let rawText = await res.text();

      if (res.status === 400 && /max_tokens|max_completion_tokens|unsupported|extra_forbidden|unrecognized|invalid_request/i.test(rawText)) {
        res = await doCall(true);
        rawText = await res.text();
      }

      const latencyMs = Math.round(performance.now() - startedAt);
      if (!res.ok) {
        let parsedErr = null;
        try { parsedErr = JSON.parse(rawText); } catch (_) {}
        const errMsg = extractApiError(res, parsedErr, rawText);
        const cls = classifyProbeError(res.status, errMsg);
        return { status: cls.status, label: cls.label, detail: errMsg, latencyMs };
      }

      const parsed = extractProbeReplyFromPayload(rawText);
      if (parsed.ok) {
        return { status: 'working', reply: parsed.reply, latencyMs };
      }
      const cls = classifyProbeError(200, parsed.error);
      return { status: cls.status, label: cls.label, detail: parsed.error, latencyMs };
    } catch (err) {
      const latencyMs = Math.round(performance.now() - startedAt);
      if (batchSignal && batchSignal.aborted) return { status: 'aborted', latencyMs };
      if (timedOut || err?.name === 'AbortError') {
        return { status: 'timeout', label: 'Timeout', detail: `No reply within ${Math.round(timeoutMs / 1000)}s`, latencyMs };
      }
      const errMsg = err?.message || String(err);
      const cls = classifyProbeError(0, errMsg);
      return { status: cls.status, label: cls.label, detail: errMsg, latencyMs };
    } finally {
      clearTimeout(timer);
      if (batchSignal) batchSignal.removeEventListener('abort', onBatchAbort);
    }
  }

  async function runBulkFreeModelTest() {
    if (state.bulkTestRunning) return;
    if (!state.bulkFetchedModels.length) {
      showSettingsFeedback('Click "Fetch Available Models" first.', true);
      return;
    }

    const engine = dom.vaultEngineSelect.value || 'openai';
    const rawUrl = dom.proxyUrlInput.value.trim();
    const apiKey = dom.proxyApiKeyInput.value.trim() || (engine === 'gemini' ? state.apiKey.trim() : '');
    const headersJson = dom.proxyCustomHeadersInput.value.trim();
    const useRelay = dom.vaultUseRelayToggle.checked || isCorsRestrictedHost(rawUrl);
    const providerName = dom.vaultProviderNameInput.value.trim() || guessProviderName(rawUrl, engine);

    if (engine === 'openai' && !rawUrl) {
      showSettingsFeedback('Enter your Proxy URL first.', true);
      return;
    }
    if (engine === 'gemini' && !apiKey) {
      showSettingsFeedback('Enter your Google API key first.', true);
      return;
    }

    let targets = state.bulkFetchedModels.filter((m) => m.checked);
    if (targets.length === 0) {
      targets = getFilteredBulkModels();
      targets.forEach((m) => { m.checked = true; });
    }
    if (targets.length === 0) {
      showSettingsFeedback('No models available to test.', true);
      return;
    }

    const chatUrl = engine === 'openai' ? resolveChatCompletionsUrl(rawUrl) : (rawUrl || CONFIG.DEFAULT_GEMINI_ENDPOINT);
    const headersObj = engine === 'openai' ? buildProxyHeaders(apiKey, headersJson) : { 'Content-Type': 'application/json' };
    const timeoutSec = Math.max(15, Math.min(120, parseInt(dom.bulkTestTimeoutSelect?.value || '45', 10) || 45));
    const timeoutMs = timeoutSec * 1000;
    const ctx = { engine, rawUrl, chatUrl, apiKey, headersJson, headersObj, useRelay, providerName };

    state.bulkTestRunning = true;
    state.bulkTestAbort = new AbortController();
    const signal = state.bulkTestAbort.signal;

    if (dom.testBulkFreeBtn) dom.testBulkFreeBtn.disabled = true;
    if (dom.stopBulkTestBtn) dom.stopBulkTestBtn.classList.remove('hidden');
    if (dom.bulkTestProgressBar) dom.bulkTestProgressBar.classList.remove('hidden');

    targets.forEach((m) => {
      m.testStatus = '';
      m.testLabel = '';
      m.testDetail = '';
      m.latencyMs = 0;
    });
    renderBulkFetchList();

    let completed = 0;
    let workingCount = 0;
    let failedCount = 0;
    const activeProbes = new Map();
    const total = targets.length;

    const batchStartedAt = performance.now();
    let uiFlushTimer = null;
    const scheduleBulkUIRefresh = (workingChanged = false) => {
      if (workingChanged) renderWorkingModelsList();
      if (uiFlushTimer) return;
      uiFlushTimer = setTimeout(() => {
        uiFlushTimer = null;
        refreshProgressUI();
        renderBulkFetchList();
      }, 140);
    };

    const refreshProgressUI = () => {
      const pct = Math.round((completed / Math.max(1, total)) * 100);
      if (dom.bulkTestProgressFill) dom.bulkTestProgressFill.style.width = `${pct}%`;
      if (dom.bulkTestStatsText) {
        dom.bulkTestStatsText.textContent = `${workingCount} working • ${failedCount} paid/failed`;
      }
      if (dom.bulkTestProgressText) {
        if (activeProbes.size > 0) {
          const sec = Math.floor((performance.now() - batchStartedAt) / 1000);
          dom.bulkTestProgressText.textContent = `Testing ALL in parallel: ${completed}/${total} done • ${activeProbes.size} waiting (${sec}s / ${timeoutSec}s max)`;
        } else {
          dom.bulkTestProgressText.textContent = `Tested ${completed}/${total} models (sorted Best → Worst)`;
        }
      }
    };

    const tickTimer = setInterval(() => {
      if (activeProbes.size === 0) return;
      const now = performance.now();
      for (const [mid, st] of activeProbes.entries()) {
        const item = targetsById.get(mid);
        if (item && item.testStatus === 'testing') {
          item.testLabel = `Waiting ${Math.floor((now - st) / 1000)}s...`;
        }
      }
      refreshProgressUI();
      renderBulkFetchList();
    }, 1000);

    // Sort targets Best -> Worst BEFORE dispatching so the strongest models hit the wire first!
    targets.sort((a, b) => compareModelsBestFirst(a.id, b.id, { url: ctx.rawUrl }, { url: ctx.rawUrl }));
    const targetsById = new Map(targets.map((m) => [m.id, m]));

    const testableTargets = [];
    for (const item of targets) {
      if (isNonChatUtilityModel(item.id)) {
        item.testStatus = 'skipped';
        item.testLabel = 'Non-Chat';
        item.testDetail = 'Skipped embedding / media / audio model';
        completed++;
      } else {
        item.testStatus = 'testing';
        item.testLabel = 'Testing...';
        activeProbes.set(item.id, performance.now());
        testableTargets.push(item);
      }
    }

    const probeOneParallel = async (item) => {
      if (signal.aborted) {
        activeProbes.delete(item.id);
        item.testStatus = '';
        item.testLabel = '';
        return;
      }
      const res = await probeSingleFetchedModel(item, ctx, timeoutMs, signal);
      activeProbes.delete(item.id);

      if (res.status === 'aborted') {
        item.testStatus = '';
        item.testLabel = '';
        return;
      }

      item.testStatus = res.status;
      item.testLabel = res.label || '';
      item.testDetail = res.detail || res.reply || '';
      item.latencyMs = res.latencyMs || 0;
      completed++;

      let workingAdded = false;
      if (res.status === 'working') {
        workingCount++;
        workingAdded = true;
        const existingIdx = state.workingFetchedModels.findIndex((w) => w.id === item.id && w.url === ctx.rawUrl);
        const entry = {
          id: item.id,
          checked: true,
          latencyMs: res.latencyMs || 0,
          replyPreview: res.reply || 'OK',
          engine: ctx.engine,
          url: ctx.rawUrl || (ctx.engine === 'gemini' ? CONFIG.DEFAULT_GEMINI_ENDPOINT : ''),
          apiKey: ctx.apiKey,
          headers: ctx.headersJson,
          useRelay: ctx.useRelay,
          providerName: ctx.providerName
        };
        if (existingIdx >= 0) state.workingFetchedModels[existingIdx] = entry;
        else state.workingFetchedModels.push(entry);
      } else {
        failedCount++;
      }
      scheduleBulkUIRefresh(workingAdded);
    };

    try {
      refreshProgressUI();
      renderBulkFetchList();
      // Fire ALL models simultaneously — ZERO waiting for one model to finish before messaging the next!
      await Promise.allSettled(testableTargets.map((item) => probeOneParallel(item)));
      const wasAborted = signal.aborted;
      const doneMsg = wasAborted
        ? `Stopped after ${completed}/${total} models — found ${workingCount} working free model(s), sorted Best → Worst.`
        : `Done! Tested all ${total} models at once — found ${workingCount} working free model(s) sorted Best → Worst (${failedCount} paid/failed).`;
      showSettingsFeedback(doneMsg, workingCount === 0 && !wasAborted);
      if (workingCount > 0) showToast(`Found ${workingCount} working free model(s) — best at top!`);
    } finally {
      clearInterval(tickTimer);
      if (uiFlushTimer) { clearTimeout(uiFlushTimer); uiFlushTimer = null; }
      state.bulkTestRunning = false;
      state.bulkTestAbort = null;
      if (dom.testBulkFreeBtn) dom.testBulkFreeBtn.disabled = false;
      if (dom.stopBulkTestBtn) dom.stopBulkTestBtn.classList.add('hidden');
      refreshProgressUI();
      renderBulkFetchList();
      renderWorkingModelsList();
    }
  }

  async function testGeminiConnection() {
    const key = dom.apiKeyInput.value.trim();
    if (!key) { showSettingsFeedback('Paste your Google AI Studio API key first.', true); return; }
    try {
      const testModel = state.settings.model || CONFIG.DEFAULT_GEMINI_MODEL;
      showSettingsFeedback(`Testing Google Gemini (${testModel})...`, false);
      const base = dom.geminiBaseUrlInput.value.trim().replace(/\/+$/, '') || CONFIG.DEFAULT_GEMINI_ENDPOINT;
      const res = await fetch(`${base}/models/${encodeURIComponent(testModel)}:generateContent?key=${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }], generationConfig: { maxOutputTokens: 16 } })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      showSettingsFeedback(`Google Gemini connected! ${testModel} replied cleanly.`, false);
    } catch (err) {
      showSettingsFeedback(`Gemini test failed: ${err.message}`, true);
    }
  }

  async function testVaultConnection() {
    const engine = dom.vaultEngineSelect.value || 'openai';
    const rawModels = dom.proxyModelInput.value.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    const model = rawModels[0] || '';
    const key = dom.proxyApiKeyInput.value.trim();
    const extraHeaders = dom.proxyCustomHeadersInput.value.trim();
    const useRelay = dom.vaultUseRelayToggle.checked || isCorsRestrictedHost(dom.proxyUrlInput.value);

    if (!model) { showSettingsFeedback('Enter at least one Model ID to test.', true); return; }

    if (engine === 'gemini') {
      const useKey = key || state.apiKey.trim();
      if (!useKey) { showSettingsFeedback('Enter an API key first.', true); return; }
      try {
        showSettingsFeedback(`Testing ${model} via Gemini Native...`, false);
        const base = dom.proxyUrlInput.value.trim().replace(/\/+$/, '') || CONFIG.DEFAULT_GEMINI_ENDPOINT;
        const res = await smartFetch(
          `${base}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(useKey)}`,
          { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply OK' }] }], generationConfig: { maxOutputTokens: 16 } }) },
          null,
          { useRelay }
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
        showSettingsFeedback(`Connected! "${model}" responded cleanly.`, false);
      } catch (err) {
        showSettingsFeedback(`Test failed: ${err.message}`, true);
      }
      return;
    }

    const url = resolveChatCompletionsUrl(dom.proxyUrlInput.value);
    if (!url) { showSettingsFeedback('Enter your Proxy URL first.', true); return; }

    try {
      showSettingsFeedback(`Testing ${model}${useRelay ? ' via Zero-CORS Relay' : ''}...`, false);
      const headers = buildProxyHeaders(key, extraHeaders);
      const res = await smartFetch(
        url,
        { method: 'POST', headers, body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Reply OK' }], max_tokens: 16, stream: false }) },
        null,
        { useRelay }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message || data?.detail || data?.message || `HTTP ${res.status}`);
      const reply = extractTextFromOpenAIMessage(data?.choices?.[0]?.message) || 'OK';
      showSettingsFeedback(`Connected! "${model}" replied: ${reply.slice(0, 60)}`, false);
    } catch (err) {
      showSettingsFeedback(`Connection failed: ${err.message}`, true);
    }
  }

/* ========================================================================
     LOCAL PC BRIDGE, FILE SYSTEM ACCESS API & DEVELOPER MODE WORKSPACE
     ======================================================================== */

  let bridgeProbePromise = null;

  // Chrome 142+ Local Network Access / Loopback-aware fetch wrapper for PC Bridge!
  async function bridgeFetch(url, options = {}) {
    const isHttpsPage = Boolean(window.location && window.location.protocol === 'https:');
    const isLoopback = /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\b/i.test(String(url || ''));
    const isPrivateLan = /^http:\/\/(?:192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[0-1])\.)/i.test(String(url || ''));
    const baseOpts = { mode: 'cors', cache: 'no-store', ...options };

    if (isHttpsPage && (isLoopback || isPrivateLan)) {
      try {
        return await fetch(url, {
          ...baseOpts,
          targetAddressSpace: isLoopback ? 'loopback' : 'local'
        });
      } catch (err) {
        if (err && err.name === 'AbortError') throw err;
        // Fallback for browsers that reject targetAddressSpace or require 'local'
        try {
          if (isLoopback) {
            return await fetch(url, { ...baseOpts, targetAddressSpace: 'local' });
          }
        } catch (err2) {
          if (err2 && err2.name === 'AbortError') throw err2;
        }
        return await fetch(url, baseOpts);
      }
    }
    return await fetch(url, baseOpts);
  }

  async function probeSingleBridgeUrl(baseUrl, timeoutMs = 2500) {
    const clean = String(baseUrl || '').trim().replace(/\/+$/, '');
    if (!clean) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await bridgeFetch(`${clean}/health`, {
        method: 'GET',
        signal: controller.signal
      });
      if (!res.ok) return null;
      const info = await res.json().catch(() => null);
      if (!info || !info.ok) return null;
      return { base: clean, info };
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function checkBridgeHealth(silent = false) {
    if (bridgeProbePromise && silent) return bridgeProbePromise;

    // If opened directly from `python tcx_bridge.py --open` (http://127.0.0.1:7337/ or http://localhost:7337/), use same origin automatically!
    const isRunningOnBridgeOrigin =
      window.location &&
      /^http:$/i.test(window.location.protocol) &&
      /^(?:127\.0\.0\.1|localhost)$/i.test(window.location.hostname) &&
      window.location.port === '7337';

    const configured = (
      isRunningOnBridgeOrigin
        ? window.location.origin
        : (state.settings.bridgeUrl || CONFIG.DEFAULT_BRIDGE_URL)
    ).trim().replace(/\/+$/, '');
    if (!configured) return false;

    // Prefer http://localhost first on HTTPS pages (browsers treat localhost as a Potentially Trustworthy Secure Context!)
    const candidates = [];
    if (/^http:\/\/127\.0\.0\.1(?::(\d+))?$/i.test(configured)) {
      const port = configured.match(/:(\d+)$/)?.[1] || '7337';
      candidates.push(`http://localhost:${port}`, configured);
    } else if (/^http:\/\/localhost(?::(\d+))?$/i.test(configured)) {
      const port = configured.match(/:(\d+)$/)?.[1] || '7337';
      candidates.push(configured, `http://127.0.0.1:${port}`);
    } else {
      candidates.push(configured);
    }

    const runner = (async () => {
      // Give 18s on manual Connect so the user has time to click "Allow" on Chrome's Local Network Access prompt!
      const timeoutMs = silent ? 2800 : 18000;
      const results = await Promise.all(candidates.map((u) => probeSingleBridgeUrl(u, timeoutMs)));
      const hit = results.find(Boolean) || null;

      if (hit) {
        const wasConnected = state.bridge.connected;
        if (hit.base !== state.settings.bridgeUrl) {
          state.settings.bridgeUrl = hit.base;
          if (dom.bridgeUrlInput) dom.bridgeUrlInput.value = hit.base;
          saveSettings();
        }
        state.bridge = {
          connected: true,
          workspace: hit.info.workspace || '',
          os: hit.info.os || '',
          python: hit.info.python || '',
          node: Boolean(hit.info.node)
        };
        updateBridgeUI();
        if (!silent) {
          showSettingsFeedback(`PC Bridge connected at ${hit.base}! OS: ${hit.info.os}, Python ${hit.info.python}, Workspace: ${hit.info.workspace}`, false);
          showToast('PC Bridge connected!');
        } else if (!wasConnected) {
          showToast(`PC Bridge auto-connected (${hit.info.python})`);
        }
        return true;
      }

      state.bridge.connected = false;
      updateBridgeUI();
      if (!silent) {
        const isHttps = window.location && window.location.protocol === 'https:';
        const isMobileUa = /Android|iPhone|iPad/i.test(navigator.userAgent || '');
        const extraHint = isMobileUa
          ? ' On Android, 127.0.0.1 points to your phone, not your PC. You do NOT need PC Bridge for browser apps/3D games/Pyodide—or run "python tcx_bridge.py --host 0.0.0.0" on PC and enter your PC LAN IP.'
          : isHttps
            ? ' Click "Test in New Tab" to confirm Python is running. If that tab shows {"ok":true}, your browser is blocking HTTPS → HTTP localhost: either click Allow Local Network / disable Brave Shields for this site, OR run "python tcx_bridge.py --open" from the unzipped TCX folder to open TCX AI at http://127.0.0.1:7337/ with zero blocks!'
            : ' Start it on your PC with "python tcx_bridge.py" and click Connect again.';
        showSettingsFeedback(`Could not reach PC Bridge at ${configured}.${extraHint}`, true);
      }
      return false;
    })();

    bridgeProbePromise = runner;
    try {
      return await runner;
    } finally {
      if (bridgeProbePromise === runner) bridgeProbePromise = null;
    }
  }

  function updateBridgeUI() {
    const conn = state.bridge.connected;
    dom.bridgeStatusPill.classList.toggle('connected', conn);
    dom.bridgeStatusText.textContent = conn ? 'PC Live' : 'PC Bridge';
    if (dom.connectBridgeExplorerBtn) {
      dom.connectBridgeExplorerBtn.classList.toggle('connected', conn);
      dom.explorerBridgeLabel.textContent = conn ? 'PC Bridge On' : 'Connect PC Bridge';
    }
    if (dom.bridgeInfoText) {
      dom.bridgeInfoText.innerHTML = conn
        ? `Status: <strong>Connected</strong> (${escapeHtml(state.bridge.os)} • Python ${escapeHtml(state.bridge.python)} • NVIDIA NIM Zero-CORS active)`
        : 'Status: Not connected. Run <code>python tcx_bridge.py</code> in your project folder on PC.';
    }
    if (conn && state.bridge.workspace && dom.bridgeWorkspaceInput && !dom.bridgeWorkspaceInput.value.trim()) {
      dom.bridgeWorkspaceInput.value = state.bridge.workspace;
    }
    if (dom.consolePromptSymbol) {
      dom.consolePromptSymbol.textContent = conn ? '$' : '>';
    }
    if (dom.consoleModeLabel) {
      dom.consoleModeLabel.textContent = conn ? 'PC Terminal & Runtime Console' : 'Runtime Console (JS / Python)';
    }
    updateWorkspaceSourceBadge();
  }

  function updateWorkspaceSourceBadge() {
    if (!dom.workspaceSourceBadge) return;
    if (state.bridge.connected) {
      dom.workspaceSourceBadge.textContent = 'PC BRIDGE';
      dom.workspaceSourceBadge.classList.add('pc-live');
      dom.workspacePathLabel.textContent = state.bridge.workspace || 'PC Workspace';
    } else if (state.pcDirHandle) {
      dom.workspaceSourceBadge.textContent = 'PC FOLDER';
      dom.workspaceSourceBadge.classList.add('pc-live');
      dom.workspacePathLabel.textContent = `Local Folder: ${state.pcDirHandle.name}`;
    } else {
      dom.workspaceSourceBadge.textContent = 'VIRTUAL';
      dom.workspaceSourceBadge.classList.remove('pc-live');
      dom.workspacePathLabel.textContent = 'In-Browser Project (localStorage)';
    }
  }

  async function loadFilesFromBridge() {
    if (!state.bridge.connected) return;
    const base = (state.settings.bridgeUrl || CONFIG.DEFAULT_BRIDGE_URL).trim().replace(/\/+$/, '');
    try {
      const res = await bridgeFetch(`${base}/fs/list`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      state.bridge.workspace = data.workspace || state.bridge.workspace;
      if (dom.bridgeWorkspaceInput) dom.bridgeWorkspaceInput.value = state.bridge.workspace;

      if (data.unsafeWorkspace) {
        showToast('PC Bridge is pointed at a Chrome/System folder! Switch to a real project folder in Settings → PC Bridge.');
        return;
      }

      const binaryOrSystemRe = /\.(pak|pb|dll|exe|so|dylib|bin|dat|db|sqlite3?|asar|node|msi|cab|sys|dmp|lnk|pdb|obj|o|a|lib|class|jar|pyc|pyo|wasm|png|jpe?g|gif|webp|mp4|mov|webm|mp3|wav|ogg|zip|7z|rar|tar|gz|pdf|ico|woff2?|ttf|otf|eot)$/i;
      const badDirRe = /(^|\/)((locales|extensions|cache|code cache|gpucache|dawncache|crashpad|iwakeydistribution|user data)\/)/i;

      const fileList = (data.files || [])
        .filter((f) => f.type === 'file' && (f.size || 0) <= 256 * 1024 && !binaryOrSystemRe.test(f.path) && !badDirRe.test(f.path))
        .slice(0, 40);

      if (fileList.length === 0) {
        showToast('No code files found in PC folder — pick a project folder or ask AI to build an app!');
        renderFileExplorer();
        return;
      }

      const loaded = {};
      await Promise.all(fileList.map(async (f) => {
        try {
          const r = await bridgeFetch(`${base}/fs/read?path=${encodeURIComponent(f.path)}`);
          if (!r.ok) return;
          const rd = await r.json();
          if (typeof rd.content === 'string' && !rd.content.includes('\u0000')) {
            loaded[f.path] = rd.content;
          }
        } catch (_) {}
      }));

      if (Object.keys(loaded).length > 0) {
        state.projectFiles = loaded;
        state.dirtyFiles.clear();
        const keys = Object.keys(loaded);
        state.activeFile = keys.includes('index.html') ? 'index.html' : keys[0];
        state.openTabs = keys.slice(0, 6);
        syncEditorFromActiveFile();
        renderFileExplorer();
        renderWorkbenchFileTabs();
        updateWorkspaceSourceBadge();
        showToast(`Loaded ${keys.length} code file(s) from PC workspace`);
      }
    } catch (err) {
      showToast(`Bridge file sync error: ${err.message}`);
    }
  }

  async function openNativePcFolder() {
    if (!window.showDirectoryPicker) {
      showToast('Direct PC folder picker requires Chrome/Edge on PC. Use PC Bridge (tcx_bridge.py) instead!');
      openSettingsModal('bridge');
      return;
    }
    try {
      const dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
      state.pcDirHandle = dirHandle;
      state.pcFileHandles = {};
      const loaded = {};
      const ignore = new Set(['.git', 'node_modules', '__pycache__', 'dist', 'build', '.venv', 'venv']);

      async function walkDir(handle, prefix = '', depth = 0) {
        if (depth > 3 || Object.keys(loaded).length >= 60) return;
        for await (const [name, entry] of handle.entries()) {
          if (ignore.has(name) || name.startsWith('.')) continue;
          const rel = prefix ? `${prefix}/${name}` : name;
          if (entry.kind === 'directory') {
            await walkDir(entry, rel, depth + 1);
          } else if (entry.kind === 'file') {
            if (/\.(png|jpg|jpeg|gif|webp|mp4|zip|exe|bin|pdf|ico|woff2?)$/i.test(name)) continue;
            try {
              const file = await entry.getFile();
              if (file.size <= 512 * 1024) {
                loaded[rel] = await file.text();
                state.pcFileHandles[rel] = entry;
              }
            } catch (_) {}
          }
        }
      }

      await walkDir(dirHandle);
      if (Object.keys(loaded).length === 0) {
        loaded['index.html'] = PROJECT_TEMPLATES.webapp['index.html'];
      }
      state.projectFiles = loaded;
      state.dirtyFiles.clear();
      const keys = Object.keys(loaded);
      state.activeFile = keys.includes('index.html') ? 'index.html' : keys[0];
      state.openTabs = keys.slice(0, 6);
      syncEditorFromActiveFile();
      renderFileExplorer();
      renderWorkbenchFileTabs();
      updateWorkspaceSourceBadge();
      showToast(`Opened PC folder "${dirHandle.name}" (${keys.length} files)`);
    } catch (err) {
      if (err.name !== 'AbortError') showToast(`Could not open folder: ${err.message}`);
    }
  }

  async function writeFileToDisk(path, content) {
    // 1. Write via PC Bridge if connected
    if (state.bridge.connected) {
      const base = (state.settings.bridgeUrl || CONFIG.DEFAULT_BRIDGE_URL).trim().replace(/\/+$/, '');
      const res = await bridgeFetch(`${base}/fs/write`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path, content })
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || `HTTP ${res.status}`);
      }
      return true;
    }

    // 2. Write via Browser Native PC Folder Handle if opened
    if (state.pcDirHandle) {
      const parts = path.split('/').filter(Boolean);
      let dir = state.pcDirHandle;
      for (let i = 0; i < parts.length - 1; i++) {
        dir = await dir.getDirectoryHandle(parts[i], { create: true });
      }
      const fh = await dir.getFileHandle(parts[parts.length - 1], { create: true });
      const writable = await fh.createWritable();
      await writable.write(content);
      await writable.close();
      state.pcFileHandles[path] = fh;
      return true;
    }

    return false;
  }

  async function saveSingleFile(path, silent = false) {
    if (!path || state.projectFiles[path] === undefined) return;
    saveProjectLocal();
    try {
      const wroteDisk = await writeFileToDisk(path, state.projectFiles[path]);
      state.dirtyFiles.delete(path);
      renderFileExplorer();
      renderWorkbenchFileTabs();
      if (!silent) {
        showToast(wroteDisk ? `Saved ${path} to PC disk` : `Saved ${path}`);
      }
    } catch (err) {
      showToast(`Disk save error (${path}): ${err.message}`);
    }
  }

  async function saveAllProjectFiles() {
    saveProjectLocal();
    const names = Object.keys(state.projectFiles);
    let diskCount = 0;
    for (const p of names) {
      try {
        if (await writeFileToDisk(p, state.projectFiles[p])) diskCount++;
        state.dirtyFiles.delete(p);
      } catch (_) {}
    }
    renderFileExplorer();
    renderWorkbenchFileTabs();
    showToast(diskCount > 0 ? `Saved ${diskCount} file(s) directly to PC disk!` : 'Project saved in browser storage');
  }

  async function applyGeneratedFilesToWorkspace(filesMap, autoRun = true) {
    const names = Object.keys(filesMap);
    if (names.length === 0) return;

    pushCheckpoint(`Before applying ${names.slice(0, 2).join(', ')}${names.length > 2 ? '…' : ''}`);

    if (shouldReplaceStarterProject(state.projectFiles, filesMap)) {
      state.projectFiles = {};
      state.openTabs = [];
      state.dirtyFiles.clear();
    }

    for (const [fname, code] of Object.entries(filesMap)) {
      state.projectFiles[fname] = code;
      state.dirtyFiles.add(fname);
      if (!state.openTabs.includes(fname)) state.openTabs.push(fname);
      if (state.bridge.connected || state.pcDirHandle) {
        try {
          await writeFileToDisk(fname, code);
          state.dirtyFiles.delete(fname);
        } catch (_) {}
      }
    }

    if (state.lastUploadedZip && (!state.lastUploadedZip.chatId || state.lastUploadedZip.chatId === state.activeChatId)) {
      for (const [fname, code] of Object.entries(filesMap)) {
        state.lastUploadedZip.files[fname] = code;
      }
    }

    const syncNow = Date.now();
    const activeChat = getActiveChat();
    if (activeChat) {
      activeChat.projectFiles = { ...state.projectFiles };
      activeChat.projectRev = (Number(activeChat.projectRev) || 0) + 1;
      activeChat.projectUpdatedAt = syncNow;
    }

    saveProjectLocal();
    const activeProjForTs = state.projects.find((p) => p.id === state.activeProjectId);
    if (activeProjForTs) activeProjForTs.updatedAt = syncNow;

    const priority =
      names.find((n) => /^index\.html?$/i.test(n)) ||
      names.find((n) => /\.html?$/i.test(n)) ||
      names.find((n) => /(?:^|\/)(?:app|index|main)\.(?:jsx|tsx)$/i.test(n)) ||
      names.find((n) => /\.(?:jsx|tsx)$/i.test(n)) ||
      names.find((n) => /(?:^|\/)(?:main|app|game|calculator|run)\.py$/i.test(n)) ||
      names.find((n) => /\.py$/i.test(n)) ||
      names[0];

    state.activeFile = priority;
    syncEditorFromActiveFile();
    renderFileExplorer();
    renderWorkbenchFileTabs();
    renderChatProjectContextBar();

    toggleWorkbench(true);
    if (autoRun) {
      const lang = detectLangFromFilename(priority);
      const workspaceHasWebEntry = Boolean(state.projectFiles['index.html'] || Object.keys(state.projectFiles).some((k) => /\.(?:html?|jsx|tsx)$/i.test(k)));
      const generatedHasWeb = names.some((n) => /\.(?:html?|css|scss|jsx|tsx|svg)$/i.test(n));
      const isWebProjectJs = lang === 'javascript' && workspaceHasWebEntry;

      if (generatedHasWeb || lang === 'html' || lang === 'jsx' || lang === 'css' || isWebProjectJs) {
        switchWorkbenchTab('preview');
        if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('preview');
        runWorkbenchCode();
      } else {
        switchWorkbenchTab('console');
        if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('console');
        runWorkbenchCode();
      }
    }
    showToast(`Applied ${names.length} file${names.length > 1 ? 's' : ''} (${Object.keys(state.projectFiles).length} total in project)!`);
  }

  function detectLangFromFilename(filename) {
    const ext = String(filename || '').split('.').pop().toLowerCase();
    if (['html', 'htm', 'svg'].includes(ext)) return 'html';
    if (['jsx', 'tsx', 'ts'].includes(ext)) return 'jsx';
    if (['py', 'pyw'].includes(ext)) return 'python';
    if (ext === 'lua') return 'lua';
    if (ext === 'gd') return 'gdscript';
    if (ext === 'cs') return 'csharp';
    if (ext === 'rpy') return 'renpy';
    if (['js', 'mjs', 'cjs'].includes(ext)) return 'javascript';
    if (['css', 'scss'].includes(ext)) return 'css';
    if (['cpp', 'cc', 'cxx', 'hpp'].includes(ext)) return 'cpp';
    if (['c', 'h'].includes(ext)) return 'c';
    if (['sh', 'bash', 'ps1', 'bat', 'cmd'].includes(ext)) return 'bash';
    if (ext === 'json') return 'json';
    return 'html';
  }

  function renderFileExplorer() {
    if (!dom.devFileTree) return;
    const names = Object.keys(state.projectFiles).sort((a, b) => {
      if (a === 'index.html') return -1;
      if (b === 'index.html') return 1;
      return a.localeCompare(b);
    });

    dom.devFileTree.innerHTML = '';
    if (names.length === 0) {
      dom.devFileTree.innerHTML = '<div class="history-empty">No files yet. Click + to create one.</div>';
      return;
    }

    names.forEach((fname) => {
      const ext = fname.includes('.') ? fname.split('.').pop().slice(0, 4) : 'TXT';
      const item = document.createElement('div');
      item.className = 'file-tree-item' + (fname === state.activeFile ? ' active' : '');
      const dirty = state.dirtyFiles.has(fname) ? '<span class="file-dirty-dot" title="Unsaved changes"></span>' : '';
      const isPinned = state.pinnedContextFiles.has(fname);
      item.innerHTML = `
        <div class="file-tree-main">
          <span class="file-ext-pill">${escapeHtml(ext)}</span>
          <span class="file-tree-name" title="${escapeHtml(fname)}">${escapeHtml(fname)}</span>
          ${dirty}
        </div>
        <button class="file-pin-btn ${isPinned ? 'pinned' : ''}" title="${isPinned ? 'Unpin from AI context' : 'Pin into AI context'}">📌</button>
        <button class="file-tree-del" title="Delete file">&times;</button>
      `;

      item.addEventListener('click', (e) => {
        if (e.target.closest('.file-tree-del') || e.target.closest('.file-pin-btn')) return;
        openProjectFile(fname);
        if (window.innerWidth <= 960 && state.settings.devMode) {
          setMobileDevView('editor');
        }
      });

      item.querySelector('.file-pin-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.pinnedContextFiles.has(fname)) state.pinnedContextFiles.delete(fname);
        else state.pinnedContextFiles.add(fname);
        renderFileExplorer();
        renderChatProjectContextBar();
        updateLiveTokenMeter();
      });

      item.querySelector('.file-tree-del').addEventListener('click', async (e) => {
        e.stopPropagation();
        // Instant delete with automatic Undo checkpoint (no repetitive confirm popup!)
        pushCheckpoint(`Delete ${fname}`);
        delete state.projectFiles[fname];
        state.dirtyFiles.delete(fname);
        state.openTabs = state.openTabs.filter((t) => t !== fname);
        if (state.bridge.connected) {
          const base = (state.settings.bridgeUrl || CONFIG.DEFAULT_BRIDGE_URL).trim().replace(/\/+$/, '');
          bridgeFetch(`${base}/fs/delete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: fname })
          }).catch(() => {});
        }
        const remaining = Object.keys(state.projectFiles);
        state.activeFile = remaining[0] || '';
        saveProjectLocal();
        syncEditorFromActiveFile();
        renderFileExplorer();
        renderWorkbenchFileTabs();
      });

      dom.devFileTree.appendChild(item);
    });
  }

  function renderWorkbenchFileTabs() {
    if (!dom.wbFileTabs) return;
    const validTabs = state.openTabs.filter((f) => state.projectFiles[f] !== undefined);
    if (state.activeFile && state.projectFiles[state.activeFile] !== undefined && !validTabs.includes(state.activeFile)) {
      validTabs.unshift(state.activeFile);
    }
    state.openTabs = validTabs;

    dom.wbFileTabs.innerHTML = '';
    validTabs.forEach((fname) => {
      const btn = document.createElement('button');
      btn.className = 'wb-file-tab' + (fname === state.activeFile ? ' active' : '');
      const dirty = state.dirtyFiles.has(fname) ? '<span class="file-dirty-dot"></span>' : '';
      btn.innerHTML = `<span>${escapeHtml(fname)}</span>${dirty}`;
      btn.addEventListener('click', () => openProjectFile(fname));
      dom.wbFileTabs.appendChild(btn);
    });
  }

  function openProjectFile(fname) {
    if (state.projectFiles[fname] === undefined) return;
    state.activeFile = fname;
    if (!state.openTabs.includes(fname)) state.openTabs.push(fname);
    syncEditorFromActiveFile();
    renderFileExplorer();
    renderWorkbenchFileTabs();
  }

  function syncEditorFromActiveFile() {
    const fname = state.activeFile;
    const content = fname && state.projectFiles[fname] !== undefined ? state.projectFiles[fname] : '';
    dom.wbCodeEditor.value = content;
    if (dom.wbActiveFilenameLabel) dom.wbActiveFilenameLabel.textContent = fname || 'untitled';
    const lang = detectLangFromFilename(fname);
    if (dom.wbLangSelect) dom.wbLangSelect.value = lang;
    updateEditorLineNumbers();
  }

  let lastEditorLineCount = 0;

  function updateEditorLineNumbers() {
    if (!dom.wbLineNumbers || !dom.wbCodeEditor) return;
    const text = dom.wbCodeEditor.value;
    let lines = 1;
    for (let i = 0; i < text.length; i++) {
      if (text.charCodeAt(i) === 10) lines++;
    }
    if (lines === lastEditorLineCount) return;
    lastEditorLineCount = lines;
    const arr = new Array(lines);
    for (let i = 0; i < lines; i++) arr[i] = i + 1;
    dom.wbLineNumbers.textContent = arr.join('\n');
  }

  function setWorkspaceMode(mode, silent = false) {
    const isDev = mode === 'dev';
    state.settings.devMode = isDev;
    state.settings.simpleMode = !isDev;

    document.documentElement.classList.toggle('dev-mode', isDev);
    document.documentElement.classList.toggle('simple-mode', !isDev);
    dom.toggleDevModeBtn.classList.toggle('active', isDev);
    if (dom.modeSimpleBtn) dom.modeSimpleBtn.classList.toggle('active', !isDev);

    if (isDev) {
      // Sync newer Chat edits into Dev Explorer so switching Chat -> Dev NEVER shows an older build!
      const curChatForSync = getActiveChat();
      const curProjForSync = state.projects.find((p) => p.id === state.activeProjectId);
      if (
        curChatForSync?.projectFiles &&
        Object.keys(curChatForSync.projectFiles).length > 0 &&
        !isDefaultStarterTemplate(curChatForSync.projectFiles) &&
        Number(curChatForSync.projectUpdatedAt || 0) >= Number(curProjForSync?.updatedAt || 0)
      ) {
        state.projectFiles = { ...curChatForSync.projectFiles };
        const ks = Object.keys(state.projectFiles);
        if (!state.activeFile || state.projectFiles[state.activeFile] === undefined) {
          state.activeFile = ks.includes('index.html') ? 'index.html' : (ks[0] || '');
        }
        state.openTabs = ks.slice(0, 6);
        saveProjectLocal();
      }
      closeModelDropdown();
      if (window.innerWidth > 960) {
        dom.sidebar.classList.add('collapsed');
      } else {
        closeMobileSidebar();
        setMobileDevView(state.activeMobileDevView || 'chat');
      }
      toggleWorkbench(true);
      syncEditorFromActiveFile();
      renderProjectSelector();
      renderFileExplorer();
      renderWorkbenchFileTabs();
      if (state.projectFiles['index.html']) runWorkbenchCode();
      if (!silent) showToast('⚡ Dev IDE Mode — Multi-project App Maker ready!');
    } else {
      toggleWorkbench(false);
      if (window.innerWidth > 960) dom.sidebar.classList.remove('collapsed');
      document.documentElement.removeAttribute('data-mdev');
      if (!silent) showToast('Switched to Simple Chat Mode');
    }

    saveSettings();
    updatePersonaIndicator();
    updateProviderAndStatusUI();
    renderChatProjectContextBar();
  }

  function toggleDevMode(forceOn = null) {
    const next = forceOn !== null ? Boolean(forceOn) : !state.settings.devMode;
    setWorkspaceMode(next ? 'dev' : 'simple');
  }

  function closeCurrentProject() {
    saveProjectLocal();
    revokePreviewModuleBlobs();
    if (dom.wbPreviewFrame) {
      dom.wbPreviewFrame.removeAttribute('srcdoc');
      dom.wbPreviewFrame.src = 'about:blank';
    }
    clearWorkbenchConsole();
    setWorkspaceMode('simple', true);
    showToast('Closed project — returned to clean Chat');
  }

  async function deleteAllProjectFiles() {
    const names = Object.keys(state.projectFiles);
    if (names.length === 0) {
      showToast('Project is already empty.');
      return;
    }
    if (!confirm(`Delete all ${names.length} file${names.length > 1 ? 's' : ''} in this project at once? (You can Undo anytime)`)) return;

    pushCheckpoint(`Delete all ${names.length} files`);
    if (state.bridge.connected) {
      const base = (state.settings.bridgeUrl || CONFIG.DEFAULT_BRIDGE_URL).trim().replace(/\/+$/, '');
      for (const fn of names) {
        bridgeFetch(`${base}/fs/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: fn })
        }).catch(() => {});
      }
    }

    state.projectFiles = {};
    state.dirtyFiles.clear();
    state.openTabs = [];
    state.activeFile = '';
    if (state.lastUploadedZip) state.lastUploadedZip = null;
    saveProjectLocal();
    syncEditorFromActiveFile();
    renderProjectSelector();
    renderFileExplorer();
    renderWorkbenchFileTabs();
    revokePreviewModuleBlobs();
    if (dom.wbPreviewFrame) {
      dom.wbPreviewFrame.removeAttribute('srcdoc');
      dom.wbPreviewFrame.src = 'about:blank';
    }
    clearWorkbenchConsole();
    showToast(`Deleted all ${names.length} files (click Undo to restore)`);
  }

  function deleteAllProjectsAtOnce() {
    if (!confirm(`Delete ALL ${state.projects.length} saved project${state.projects.length > 1 ? 's' : ''} and reset to a blank workspace?`)) return;
    const blankProj = {
      id: 'proj_blank_' + Date.now(),
      name: 'Blank Project',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      files: {},
      activeFile: '',
      openTabs: []
    };
    state.projects = [blankProj];
    state.activeProjectId = blankProj.id;
    state.projectFiles = {};
    state.dirtyFiles.clear();
    state.openTabs = [];
    state.activeFile = '';
    state.checkpoints = [];
    state.redoStack = [];
    state.lastUploadedZip = null;
    saveProjectLocal();
    syncEditorFromActiveFile();
    renderProjectSelector();
    renderFileExplorer();
    renderWorkbenchFileTabs();
    updateUndoCheckpointBtn();
    revokePreviewModuleBlobs();
    if (dom.wbPreviewFrame) {
      dom.wbPreviewFrame.removeAttribute('srcdoc');
      dom.wbPreviewFrame.src = 'about:blank';
    }
    clearWorkbenchConsole();
    showToast('Deleted all projects — workspace is clean!');
  }

  function setMobileDevView(view) {
    state.activeMobileDevView = view;
    document.documentElement.setAttribute('data-mdev', view);
    dom.mobileDevBar.querySelectorAll('.mdev-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mdev === view);
    });
    if (view === 'editor' || view === 'preview' || view === 'console') {
      toggleWorkbench(true);
      switchWorkbenchTab(view);
    }
  }

  /* ========================================================================
     FAST MULTI-FILE WORKBENCH & UNIVERSAL RUNNER (HTML/HTTP/PYTHON/JS/C++/SHELL)
     ======================================================================== */

  let activePreviewBlobUrl = null;
  let autoRunTimer = null;

  function toggleWorkbench(forceOpen = null) {
    state.workbenchOpen = forceOpen !== null ? forceOpen : !state.workbenchOpen;
    dom.workbenchPane.classList.toggle('open', state.workbenchOpen);
    dom.workbenchPane.setAttribute('aria-hidden', String(!state.workbenchOpen));
    dom.toggleWorkbenchBtn.classList.toggle('active', state.workbenchOpen);

    if (state.workbenchOpen) {
      closeModelDropdown();
      if (window.innerWidth <= 960 && !state.settings.devMode) closeMobileSidebar();
      if (!dom.wbCodeEditor.value.trim() && state.activeFile && state.projectFiles[state.activeFile]) {
        syncEditorFromActiveFile();
      }
      renderWorkbenchFileTabs();
    }
  }

  function switchWorkbenchTab(tabName) {
    document.querySelectorAll('.wb-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    dom.wbPreviewPanel.classList.toggle('active', tabName === 'preview');
    dom.wbEditorPanel.classList.toggle('active', tabName === 'editor');
    dom.wbConsolePanel.classList.toggle('active', tabName === 'console');

    if (window.innerWidth <= 960 && state.settings.devMode && ['preview', 'editor', 'console'].includes(tabName)) {
      state.activeMobileDevView = tabName;
      document.documentElement.setAttribute('data-mdev', tabName);
      dom.mobileDevBar.querySelectorAll('.mdev-tab').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.mdev === tabName);
      });
    }
  }

  function loadIntoWorkbench(code, lang) {
    const cleanLang = String(lang || 'html').toLowerCase();
    let targetFile = 'index.html';
    if (cleanLang === 'python' || cleanLang === 'py') targetFile = 'main.py';
    else if (cleanLang === 'lua') targetFile = 'main.lua';
    else if (cleanLang === 'gdscript' || cleanLang === 'gd') targetFile = 'player.gd';
    else if (cleanLang === 'csharp' || cleanLang === 'cs') targetFile = 'PlayerController.cs';
    else if (cleanLang === 'renpy' || cleanLang === 'rpy') targetFile = 'script.rpy';
    else if (cleanLang === 'jsx' || cleanLang === 'react') targetFile = 'App.jsx';
    else if (cleanLang === 'tsx') targetFile = 'App.tsx';
    else if (cleanLang === 'ts' || cleanLang === 'typescript') targetFile = 'app.ts';
    else if (cleanLang === 'svg') targetFile = 'graphic.svg';
    else if (cleanLang === 'javascript' || cleanLang === 'js' || cleanLang === 'mjs') targetFile = 'app.js';
    else if (cleanLang === 'css' || cleanLang === 'scss') targetFile = 'styles.css';
    else if (cleanLang === 'cpp' || cleanLang === 'c++') targetFile = 'main.cpp';
    else if (cleanLang === 'c') targetFile = 'main.c';
    else if (cleanLang === 'bash' || cleanLang === 'sh') targetFile = 'run.sh';
    else if (cleanLang === 'json') targetFile = 'data.json';

    pushCheckpoint(`Run ${targetFile}`);
    state.projectFiles[targetFile] = code;
    state.activeFile = targetFile;
    if (!state.openTabs.includes(targetFile)) state.openTabs.push(targetFile);
    saveProjectLocal();
    syncEditorFromActiveFile();
    renderFileExplorer();
    renderWorkbenchFileTabs();

    toggleWorkbench(true);
    const pyIsInteractiveGame = (cleanLang === 'python' || cleanLang === 'py') && isInteractiveBrowserPythonGame(code);
    if (['html', 'htm', 'svg', 'css', 'scss', 'jsx', 'tsx', 'ts', 'typescript', 'react', 'lua'].includes(cleanLang) || pyIsInteractiveGame) {
      switchWorkbenchTab('preview');
      if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('preview');
    } else if (cleanLang === 'javascript' || cleanLang === 'js' || cleanLang === 'mjs') {
      const htmlUsesIt = Boolean(state.projectFiles['index.html']) && /app\.js/i.test(state.projectFiles['index.html']);
      switchWorkbenchTab(htmlUsesIt ? 'preview' : 'console');
      if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView(htmlUsesIt ? 'preview' : 'console');
    } else {
      switchWorkbenchTab('console');
      if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('console');
    }
    runWorkbenchCode();
    showToast(`Running ${targetFile} in Workbench`);
  }

  /**
   * Instant Multi-File HTML/CSS/JS Bundler (<5ms, zero network overhead!)
   */
  function uint8ToBase64(bytes) {
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function resolveLocalProjectAsset(rawPath, map) {
    if (!rawPath || !map) return null;
    const stripped = String(rawPath).trim().split(/[?#]/)[0].replace(/\\/g, '/').replace(/^\.\/+/, '').replace(/^\/+/, '');
    if (!stripped || /^(?:https?:|data:|blob:|\/\/)/i.test(stripped)) return null;
    if (map[stripped] !== undefined) return { key: stripped, value: map[stripped] };
    const lower = stripped.toLowerCase();
    const keys = Object.keys(map);
    const exactCI = keys.find((k) => k.toLowerCase() === lower);
    if (exactCI) return { key: exactCI, value: map[exactCI] };
    const base = lower.split('/').pop();
    const byBase = keys.filter((k) => k.toLowerCase().split('/').pop() === base);
    if (byBase.length === 1) return { key: byBase[0], value: map[byBase[0]] };
    return null;
  }

  function escapeInlineScript(code) {
    return String(code || '').replace(/<\/script/gi, '<\\/script');
  }

  let activeModuleBlobUrls = [];

  function revokePreviewModuleBlobs() {
    for (const u of activeModuleBlobUrls) {
      try { URL.revokeObjectURL(u); } catch (_) {}
    }
    activeModuleBlobUrls = [];
  }

  function inlineCssImports(cssText, visited = new Set()) {
    return String(cssText || '').replace(/@import\s+(?:url\()?\s*["']([^"']+)["']\s*\)?\s*;/gi, (m, href) => {
      const hit = resolveLocalProjectAsset(href, state.projectFiles);
      if (hit && !visited.has(hit.key)) {
        visited.add(hit.key);
        return `/* @import ${hit.key} */\n` + inlineCssImports(hit.value, visited);
      }
      return m;
    });
  }

  function buildReactJsxPreviewHtml(entryFile) {
    const rawCode = state.projectFiles[entryFile] || dom.wbCodeEditor.value || '';
    const extraCss = Object.entries(state.projectFiles)
      .filter(([k]) => /\.(?:css|scss)$/i.test(k))
      .map(([k, v]) => `<style data-file="${escapeHtml(k)}">\n${inlineCssImports(v)}\n</style>`)
      .join('\n');

    // Collect any companion local JSX/TS/JS helper files (sorted so entryFile runs last)
    const helperFiles = Object.entries(state.projectFiles)
      .filter(([k]) => k !== entryFile && /\.(?:jsx|tsx|ts|js|mjs)$/i.test(k))
      .map(([k, v]) => ({ name: k, code: v }));

    const needsTailwind = /className\s*=\s*["'][^"']*(?:flex|grid|bg-|text-|p-\d|px-\d|py-\d|rounded|shadow|gap-|items-|justify-)/i.test(rawCode);
    const tailwindTag = needsTailwind ? '<script src="https://cdn.tailwindcss.com"><\/script>' : '';

    // Rewrite common ES imports/exports cleanly so React/JSX runs directly in Babel Standalone
    const prepReactModule = (src, isEntry) => {
      let s = String(src || '');
      // Strip CSS side-effect imports (already inlined via extraCss)
      s = s.replace(/^\s*import\s+["'][^"']+\.css["'];?\s*$/gm, '');
      // Map `import React, { useState, ... } from 'react'` -> global React destructuring
      s = s.replace(/^\s*import\s+React\s*,\s*\{([^}]+)\}\s*from\s*["']react["'];?/gm, 'const {$1} = React;');
      s = s.replace(/^\s*import\s+\{([^}]+)\}\s*from\s*["']react["'];?/gm, 'const {$1} = React;');
      s = s.replace(/^\s*import\s+React\s+from\s*["']react["'];?/gm, '');
      s = s.replace(/^\s*import\s+\*\s+as\s+React\s+from\s*["']react["'];?/gm, '');
      s = s.replace(/^\s*import\s+ReactDOM(?:\/client)?\s+from\s*["']react-dom(?:\/client)?["'];?/gm, '');
      s = s.replace(/^\s*import\s+\{([^}]+)\}\s*from\s*["']react-dom(?:\/client)?["'];?/gm, 'const {$1} = ReactDOM;');
      // Strip relative local imports (helper files are concatenated into scope above)
      s = s.replace(/^\s*import\s+[^;\n]+\s+from\s*["']\.\.?\/[^"']+["'];?\s*$/gm, '');
      if (isEntry) {
        s = s.replace(/export\s+default\s+function\s+([A-Za-z0-9_$]+)/g, 'function $1');
        s = s.replace(/export\s+default\s+class\s+([A-Za-z0-9_$]+)/g, 'class $1');
        s = s.replace(/export\s+default\s+([A-Za-z0-9_$]+)\s*;?/g, 'window.__TCX_APP__ = $1;');
        s = s.replace(/export\s+default\s+/g, 'window.__TCX_APP__ = ');
      }
      s = s.replace(/^\s*export\s+(?=(?:const|let|var|function|class|async)\b)/gm, '');
      return s;
    };

    const combinedCode = [
      ...helperFiles.map((h) => `// --- ${h.name} ---\n` + prepReactModule(h.code, false)),
      `// --- ${entryFile} ---\n` + prepReactModule(rawCode, true)
    ].join('\n\n');

    const mountSnippet = `
      (function(){
        const rootEl = document.getElementById('root') || document.getElementById('app');
        if (!rootEl || rootEl.childNodes.length > 0) return;
        const Comp = window.__TCX_APP__ || (typeof App !== 'undefined' ? App : (typeof Main !== 'undefined' ? Main : (typeof Game !== 'undefined' ? Game : null)));
        if (Comp && window.ReactDOM) {
          if (ReactDOM.createRoot) ReactDOM.createRoot(rootEl).render(React.createElement(Comp));
          else if (ReactDOM.render) ReactDOM.render(React.createElement(Comp), rootEl);
        }
      })();
    `;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(entryFile)} — TCX Live Preview</title>
  ${tailwindTag}
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"><\/script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"><\/script>
  <script crossorigin src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
  <style>html,body,#root{min-height:100vh;margin:0;} body{background:#0b0e19;color:#f1f5f9;font-family:Inter,system-ui,sans-serif;}</style>
  ${extraCss}
</head>
<body>
  <div id="root"></div>
  <script type="text/babel" data-presets="env,react,typescript">
${escapeInlineScript(combinedCode)}
${mountSnippet}
  <\/script>
</body>
</html>`;
  }

  function bundleProjectHtml(overrideFilesMap = null) {
    const srcFiles = overrideFilesMap || state.projectFiles;
    if (!overrideFilesMap) revokePreviewModuleBlobs();

    // Standalone SVG preview
    if (!overrideFilesMap && state.activeFile && /\.svg$/i.test(state.activeFile) && srcFiles[state.activeFile]) {
      return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0e19;padding:20px;box-sizing:border-box;}svg{max-width:100%;max-height:90vh;height:auto;}</style></head><body>${srcFiles[state.activeFile]}</body></html>`;
    }

    // Direct React / JSX / TSX app preview when active file is JSX/TSX or no index.html exists
    const activeIsJsx = Boolean(!overrideFilesMap && state.activeFile && /\.(?:jsx|tsx)$/i.test(state.activeFile));
    const anyJsxFile = Object.keys(srcFiles).find((k) => /\.(?:jsx|tsx)$/i.test(k));
    if (!overrideFilesMap && (activeIsJsx || (!srcFiles['index.html'] && anyJsxFile))) {
      let html = buildReactJsxPreviewHtml(activeIsJsx ? state.activeFile : anyJsxFile);
      const hookScript = buildPreviewHookScript();
      return html.replace(/<head[^>]*>/i, (m) => m + hookScript);
    }

    let html = srcFiles['index.html'];
    if (!html) {
      const anyHtml = Object.keys(srcFiles).find((k) => k.endsWith('.html') || k.endsWith('.htm'));
      html = anyHtml ? srcFiles[anyHtml] : '';
    }
    if (!html) {
      const css = inlineCssImports(srcFiles['styles.css'] || '');
      const js = srcFiles['app.js'] || (!overrideFilesMap ? dom.wbCodeEditor.value : '') || '';
      const isMod = /^\s*(?:import|export)\s/m.test(js);
      html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><style>body{background:#09090b;color:#f4f4f5;font-family:Inter,sans-serif;padding:18px;}${css}</style></head><body><div id="app"><h3>TCX Live Output</h3><p style="color:#a1a1aa">Check Console tab for runtime logs.</p></div><script${isMod ? ' type="module"' : ''}>\n${escapeInlineScript(js)}\n<\/script></body></html>`;
    } else {
      // Ensure responsive viewport meta exists for mobile preview
      if (!/<meta[^>]+name=["']viewport["']/i.test(html) && /<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, (m) => m + '<meta name="viewport" content="width=device-width, initial-scale=1.0" />');
      }

      // Build Universal ES Module ImportMap:
      // 1) All local .js/.mjs files -> Blob URLs (`import ... from './player.js'`)
      // 2) Popular 3D/Game/UI packages + ANY bare npm import -> esm.sh CDN (`import * as THREE from 'three'`)
      const importMapEntries = {
        'three': 'https://esm.sh/three@0.169.0',
        'three/': 'https://esm.sh/three@0.169.0/',
        'three/addons/': 'https://esm.sh/three@0.169.0/examples/jsm/',
        'three/examples/jsm/': 'https://esm.sh/three@0.169.0/examples/jsm/',
        'cannon-es': 'https://esm.sh/cannon-es@0.20.0',
        'react': 'https://esm.sh/react@18',
        'react-dom': 'https://esm.sh/react-dom@18',
        'react-dom/client': 'https://esm.sh/react-dom@18/client',
        'lucide-react': 'https://esm.sh/lucide-react@0.460.0',
        'chart.js': 'https://esm.sh/chart.js@4',
        'canvas-confetti': 'https://esm.sh/canvas-confetti@1',
        'phaser': 'https://esm.sh/phaser@3.85.2',
        'pixi.js': 'https://esm.sh/pixi.js@8',
        'kaplay': 'https://esm.sh/kaplay@3001',
        'matter-js': 'https://esm.sh/matter-js@0.20.0',
        'tone': 'https://esm.sh/tone@15'
      };

      const allJsSources = [html];
      for (const [k, v] of Object.entries(srcFiles)) {
        if (/\.(?:js|mjs)$/i.test(k)) {
          allJsSources.push(String(v || ''));
          const blob = new Blob([String(v || '')], { type: 'application/javascript' });
          const blobUrl = URL.createObjectURL(blob);
          activeModuleBlobUrls.push(blobUrl);
          const cleanK = k.replace(/^\.?\/+/, '');
          importMapEntries['./' + cleanK] = blobUrl;
          importMapEntries['/' + cleanK] = blobUrl;
          importMapEntries[cleanK] = blobUrl;
          const noExt = cleanK.replace(/\.(?:js|mjs)$/i, '');
          importMapEntries['./' + noExt] = blobUrl;
        }
      }

      // Scan for any other bare npm module specifiers (e.g. 'phaser', 'pixi.js', 'tone', 'matter-js', 'simplex-noise')
      const bareImportRe = /(?:import\s+(?:[^'"]+\s+from\s+)?|import\s*\(\s*)["']([a-zA-Z@][a-zA-Z0-9._\/-]*)["']/g;
      for (const srcChunk of allJsSources) {
        let bm;
        while ((bm = bareImportRe.exec(srcChunk)) !== null) {
          const spec = bm[1];
          if (!spec || /^https?:/i.test(spec) || importMapEntries[spec]) continue;
          if (spec.startsWith('three/')) continue; // already handled by 'three/' prefix
          importMapEntries[spec] = `https://esm.sh/${spec}`;
        }
      }

      // If HTML already has an importmap, merge our local Blob URLs + Three.js mappings into it; otherwise inject into <head>
      const existingMapRe = /<script\b[^>]*type=["']importmap["'][^>]*>([\s\S]*?)<\/script>/i;
      if (existingMapRe.test(html)) {
        html = html.replace(existingMapRe, (full, innerJson) => {
          try {
            const parsed = JSON.parse(innerJson);
            const validTop = {};
            if (parsed && typeof parsed.scopes === 'object') validTop.scopes = parsed.scopes;
            if (parsed && typeof parsed.integrity === 'object') validTop.integrity = parsed.integrity;
            // Auto-heal AI importmaps missing the top-level "imports" wrapper (e.g. { "three": "https://..." })
            const looseEntries = {};
            if (parsed && typeof parsed === 'object' && !parsed.imports) {
              for (const [mk, mv] of Object.entries(parsed)) {
                if (typeof mv === 'string' && !['imports', 'scopes', 'integrity'].includes(mk)) looseEntries[mk] = mv;
              }
            }
            const merged = { ...validTop, imports: { ...importMapEntries, ...looseEntries, ...(parsed?.imports || {}) } };
            return `<script type="importmap">${JSON.stringify(merged)}<\/script>`;
          } catch (_) {
            return `<script type="importmap">${JSON.stringify({ imports: importMapEntries })}<\/script>`;
          }
        });
      } else if (/<head[^>]*>/i.test(html)) {
        const mapTag = `<script type="importmap">${JSON.stringify({ imports: importMapEntries })}<\/script>`;
        html = html.replace(/<head[^>]*>/i, (m) => m + mapTag);
      }

      // Inline local <link rel="stylesheet" href="..."> (including CSS @import resolution)
      html = html.replace(/<link\b[^>]*>/gi, (tag) => {
        if (!/rel\s*=\s*["']stylesheet["']/i.test(tag)) return tag;
        const hrefMatch = tag.match(/href\s*=\s*["']([^"']+)["']/i);
        if (!hrefMatch) return tag;
        const found = resolveLocalProjectAsset(hrefMatch[1], srcFiles);
        if (found) {
          return `<style data-file="${escapeHtml(found.key)}">\n${inlineCssImports(found.value)}\n</style>`;
        }
        return tag;
      });

      // Inline local <script src="..."></script>, auto-detecting ES module imports and escaping </script
      html = html.replace(/<script\b([^>]*)\bsrc\s*=\s*["']([^"']+)["']([^>]*)>\s*<\/script>/gi, (match, preAttrs, src, postAttrs) => {
        const found = resolveLocalProjectAsset(src, srcFiles);
        if (found) {
          const allAttrs = `${preAttrs} ${postAttrs}`;
          const isModule = /type\s*=\s*["']module["']/i.test(allAttrs) || /^\s*(?:import|export)\s/m.test(found.value);
          const isBabel = /type\s*=\s*["']text\/babel["']/i.test(allAttrs) || /\.(?:jsx|tsx)$/i.test(found.key);
          const typeAttr = isBabel ? ' type="text/babel"' : isModule ? ' type="module"' : '';
          return `<script${typeAttr} data-file="${escapeHtml(found.key)}">\n${escapeInlineScript(found.value)}\n<\/script>`;
        }
        return match;
      });

      // Inline local <img src="..."> for SVG files in projectFiles or binary images from uploaded ZIP
      const binMap = state.lastUploadedZip?.binaryFiles || null;
      html = html.replace(/(<img\b[^>]*\bsrc\s*=\s*["'])([^"']+)(["'])/gi, (match, prefix, src, quote) => {
        const svgHit = resolveLocalProjectAsset(src, state.projectFiles);
        if (svgHit && svgHit.key.toLowerCase().endsWith('.svg')) {
          return `${prefix}data:image/svg+xml;base64,${utf8ToBase64(svgHit.value)}${quote}`;
        }
        if (binMap) {
          const binHit = resolveLocalProjectAsset(src, binMap);
          if (binHit && binHit.value instanceof Uint8Array) {
            const ext = binHit.key.split('.').pop().toLowerCase();
            const mimeMap = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', ico: 'image/x-icon', svg: 'image/svg+xml' };
            const mime = mimeMap[ext];
            if (mime) {
              return `${prefix}data:${mime};base64,${uint8ToBase64(binHit.value)}${quote}`;
            }
          }
        }
        return match;
      });
    }

    const hookScript = buildPreviewHookScript();
    if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (m) => m + hookScript);
    return hookScript + html;
  }

  function buildPreviewHookScript() {
    return `<script>
      (function(){
        (function(){
          const makeStore = () => {
            const mem = Object.create(null);
            return {
              getItem: (k) => (k in mem ? mem[k] : null),
              setItem: (k, v) => { mem[k] = String(v); },
              removeItem: (k) => { delete mem[k]; },
              clear: () => { for (const k in mem) delete mem[k]; },
              key: (i) => Object.keys(mem)[i] ?? null,
              get length() { return Object.keys(mem).length; }
            };
          };
          try { Object.defineProperty(window, 'localStorage', { value: makeStore(), configurable: true }); } catch (_) {}
          try { Object.defineProperty(window, 'sessionStorage', { value: makeStore(), configurable: true }); } catch (_) {}
        })();
        const seenMsgCounts = Object.create(null);
        const send = (level, args) => {
          try {
            const text = args.map(a => {
              if (a instanceof Error) return a.stack || a.message || String(a);
              if (typeof a === 'object' && a !== null) {
                try { return JSON.stringify(a, null, 2); } catch (_) { return String(a); }
              }
              return String(a);
            }).join(' ');
            const dedupKey = level + '::' + text.slice(0, 140);
            seenMsgCounts[dedupKey] = (seenMsgCounts[dedupKey] || 0) + 1;
            if (level !== 'error' && seenMsgCounts[dedupKey] > 4) {
              if (seenMsgCounts[dedupKey] === 5) {
                parent.postMessage({ source: 'tcx-workbench-console', level: 'system', text: '(Suppressed repeated identical ' + level + ' messages to keep preview fast)' }, '*');
              }
              return;
            }
            parent.postMessage({ source: 'tcx-workbench-console', level, text }, '*');
          } catch (e) {}
        };
        ['log','warn','error','info'].forEach(fn => {
          const orig = console[fn];
          console[fn] = function(...args) {
            send(fn, args);
            if (orig) orig.apply(console, args);
          };
        });
        window.addEventListener('error', (e) => send('error', [e.message + (e.lineno ? ' (line ' + e.lineno + ')' : '')]));
        window.addEventListener('unhandledrejection', (e) => send('error', ['Unhandled Promise Rejection: ' + e.reason]));
        window.addEventListener('message', (e) => {
          if (e.data && e.data.source === 'tcx-eval-js') {
            try {
              const res = (0, eval)(e.data.code);
              if (res !== undefined) send('log', [res]);
            } catch (err) {
              send('error', [err.message || String(err)]);
            }
          }
        });
      })();
    <\/script>`;
  }

  function renderHtmlPreviewFast() {
    const urlVal = (dom.wbPreviewUrlInput?.value || 'preview://project').trim();
    if (/^https?:\/\//i.test(urlVal)) {
      dom.wbPreviewFrame.removeAttribute('srcdoc');
      dom.wbPreviewFrame.src = urlVal;
      appendConsoleLog('system', `Loaded live HTTP preview: ${urlVal}`);
      return;
    }

    const bundled = bundleProjectHtml();
    if (activePreviewBlobUrl) {
      URL.revokeObjectURL(activePreviewBlobUrl);
      activePreviewBlobUrl = null;
    }
    // Render via srcdoc inside isolated sandbox (secure + instant + storage shim active)
    dom.wbPreviewFrame.removeAttribute('src');
    dom.wbPreviewFrame.srcdoc = bundled;
  }


  async function verifyProjectInHiddenSandbox(filesMap, signal = null, waitMs = 850) {
    if (!filesMap || typeof filesMap !== 'object') return [];
    const names = Object.keys(filesMap);
    const hasWebEntry = names.some((n) => /\.html?$/i.test(n) || /\.(?:js|mjs)$/i.test(n));
    if (!hasWebEntry) return [];

    const captured = [];
    const prevCapture = state.previewVerifyCapture;
    state.previewVerifyCapture = captured;
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:320px;height:240px;opacity:0;pointer-events:none;border:0;';
    try {
      const htmlDoc = bundleProjectHtml(filesMap);
      document.body.appendChild(iframe);
      iframe.srcdoc = htmlDoc;
      await sleepAbortable(waitMs, signal);
    } catch (_) {
    } finally {
      try { iframe.remove(); } catch (_) {}
      state.previewVerifyCapture = prevCapture;
    }
    return Array.from(new Set(captured)).slice(0, 4);
  }

  async function ensurePyodide() {
    if (state.pyodide) return state.pyodide;
    if (state.pyodideLoading) return state.pyodideLoading;

    state.pyodideLoading = (async () => {
      appendConsoleLog('system', 'Loading in-browser Python (Pyodide WebAssembly)... First run takes a few seconds, then instant!');
      let loaded = typeof window.loadPyodide === 'function';
      for (const cdnUrl of CONFIG.PYODIDE_CDN_URLS) {
        if (loaded) break;
        try {
          await new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = cdnUrl;
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
          });
          loaded = typeof window.loadPyodide === 'function';
        } catch (_) {}
      }
      if (!loaded) throw new Error('Could not load Pyodide CDN. Connect PC Bridge (python tcx_bridge.py) for offline local Python!');
      const py = await window.loadPyodide();
      state.pyodide = py;
      return py;
    })();

    try {
      return await state.pyodideLoading;
    } finally {
      state.pyodideLoading = null;
    }
  }

  async function executeViaBridge(payload) {
    const base = (state.settings.bridgeUrl || CONFIG.DEFAULT_BRIDGE_URL).trim().replace(/\/+$/, '');
    const res = await bridgeFetch(`${base}/exec`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    if (data.stdout) appendConsoleLog('stdout', data.stdout.trimEnd());
    if (data.stderr) appendConsoleLog('stderr', data.stderr.trimEnd());
    appendConsoleLog('system', `Exit code ${data.exitCode} (${data.durationMs || 0}ms)`);
  }

  const TCX_PY_AST_HELPER = "\nimport ast as _tcx_ast\n\ndef _tcx_transform_sync_game_code(source_code):\n    try:\n        tree = _tcx_ast.parse(source_code)\n    except SyntaxError:\n        return source_code\n\n    def _call_is_frame_sync(node):\n        if not isinstance(node, _tcx_ast.Call):\n            return False\n        fn = node.func\n        if isinstance(fn, _tcx_ast.Attribute) and fn.attr in ('flip', 'update', 'tick', 'tick_busy_loop', 'delay'):\n            return True\n        return False\n\n    def _has_frame_sync(node):\n        for child in _tcx_ast.walk(node):\n            if _call_is_frame_sync(child):\n                return True\n        return False\n\n    def _already_has_await(node):\n        for child in _tcx_ast.walk(node):\n            if isinstance(child, _tcx_ast.Await):\n                return True\n        return False\n\n    async_funcs = set()\n    async_methods = set()\n    for node in _tcx_ast.walk(tree):\n        if isinstance(node, _tcx_ast.FunctionDef):\n            for sub in _tcx_ast.walk(node):\n                if isinstance(sub, _tcx_ast.While) and _has_frame_sync(sub) and not _already_has_await(sub):\n                    is_method = bool(node.args.args and node.args.args[0].arg == 'self')\n                    if is_method:\n                        async_methods.add(node.name)\n                    else:\n                        async_funcs.add(node.name)\n                    break\n\n    changed = True\n    while changed:\n        changed = False\n        for node in _tcx_ast.walk(tree):\n            if isinstance(node, _tcx_ast.FunctionDef) and node.name not in async_funcs and node.name not in async_methods:\n                for sub in _tcx_ast.walk(node):\n                    if isinstance(sub, _tcx_ast.Call):\n                        hit = (isinstance(sub.func, _tcx_ast.Name) and sub.func.id in async_funcs) or \\\n                              (isinstance(sub.func, _tcx_ast.Attribute) and sub.func.attr in async_methods)\n                        if hit:\n                            is_method = bool(node.args.args and node.args.args[0].arg == 'self')\n                            (async_methods if is_method else async_funcs).add(node.name)\n                            changed = True\n                            break\n\n    class _GameLoopTransformer(_tcx_ast.NodeTransformer):\n        def visit_While(self, node):\n            self.generic_visit(node)\n            if _has_frame_sync(node) and not _already_has_await(node):\n                node.body.append(_tcx_ast.Expr(value=_tcx_ast.Await(\n                    value=_tcx_ast.Call(func=_tcx_ast.Name(id='__tcx_yield__', ctx=_tcx_ast.Load()), args=[], keywords=[])\n                )))\n            return node\n\n        def visit_FunctionDef(self, node):\n            self.generic_visit(node)\n            if node.name in async_funcs or node.name in async_methods:\n                return _tcx_ast.AsyncFunctionDef(\n                    name=node.name, args=node.args, body=node.body,\n                    decorator_list=node.decorator_list, returns=node.returns,\n                    type_comment=getattr(node, 'type_comment', None)\n                )\n            return node\n\n        def visit_Call(self, node):\n            self.generic_visit(node)\n            if isinstance(node.func, _tcx_ast.Attribute) and node.func.attr == 'run':\n                if isinstance(node.func.value, _tcx_ast.Name) and node.func.value.id == 'asyncio' and len(node.args) == 1:\n                    return _tcx_ast.Await(value=node.args[0])\n            if isinstance(node.func, _tcx_ast.Name) and node.func.id in async_funcs:\n                return _tcx_ast.Await(value=node)\n            if isinstance(node.func, _tcx_ast.Attribute) and node.func.attr in async_methods:\n                return _tcx_ast.Await(value=node)\n            return node\n\n    transformed = _GameLoopTransformer().visit(tree)\n    _tcx_ast.fix_missing_locations(transformed)\n    try:\n        return _tcx_ast.unparse(transformed)\n    except Exception:\n        return source_code\n";
  const TCX_PY_PYGAME_SHIM = "\nimport math, time as _pytime, js\n\nQUIT = 256; KEYDOWN = 768; KEYUP = 769\nMOUSEMOTION = 1024; MOUSEBUTTONDOWN = 1025; MOUSEBUTTONUP = 1026; USEREVENT = 32866\nSRCALPHA = 65536; RESIZABLE = 16; FULLSCREEN = 1; DOUBLEBUF = 2; HWSURFACE = 4; NOFRAME = 32\n\nK_BACKSPACE = 8; K_TAB = 9; K_RETURN = 13; K_ESCAPE = 27; K_SPACE = 32\nK_MINUS = 45; K_EQUALS = 61; K_PLUS = 43\nK_0 = 48; K_1 = 49; K_2 = 50; K_3 = 51; K_4 = 52; K_5 = 53; K_6 = 54; K_7 = 55; K_8 = 56; K_9 = 57\nK_a = 97; K_b = 98; K_c = 99; K_d = 100; K_e = 101; K_f = 102; K_g = 103; K_h = 104; K_i = 105\nK_j = 106; K_k = 107; K_l = 108; K_m = 109; K_n = 110; K_o = 111; K_p = 112; K_q = 113; K_r = 114\nK_s = 115; K_t = 116; K_u = 117; K_v = 118; K_w = 119; K_x = 120; K_y = 121; K_z = 122\nK_UP = 1073741906; K_DOWN = 1073741905; K_RIGHT = 1073741903; K_LEFT = 1073741904\nK_LSHIFT = 1073742049; K_RSHIFT = 1073742053; K_LCTRL = 1073742048; K_RCTRL = 1073742052\nK_LALT = 1073742050; K_RALT = 1073742054\n\n_DOM_KEY_MAP = {\n    'ArrowUp': K_UP, 'ArrowDown': K_DOWN, 'ArrowLeft': K_LEFT, 'ArrowRight': K_RIGHT,\n    ' ': K_SPACE, 'Space': K_SPACE, 'Enter': K_RETURN, 'Escape': K_ESCAPE,\n    'Backspace': K_BACKSPACE, 'Tab': K_TAB, 'Shift': K_LSHIFT, 'Control': K_LCTRL, 'Alt': K_LALT,\n    '-': K_MINUS, '=': K_EQUALS, '+': K_PLUS\n}\nfor _ch in 'abcdefghijklmnopqrstuvwxyz0123456789':\n    _DOM_KEY_MAP[_ch] = ord(_ch)\n    _DOM_KEY_MAP[_ch.upper()] = ord(_ch)\n\n_NAMED_COLORS = {\n    'black': (0,0,0), 'white': (255,255,255), 'red': (255,0,0), 'green': (0,200,0),\n    'blue': (0,100,255), 'yellow': (255,230,0), 'cyan': (0,235,255), 'magenta': (255,0,255),\n    'orange': (255,150,0), 'purple': (160,60,240), 'pink': (255,120,180), 'gray': (130,130,130),\n    'grey': (130,130,130), 'darkgray': (60,60,60), 'lightgray': (200,200,200),\n    'gold': (255,215,0), 'lime': (80,255,80), 'navy': (15,25,80), 'brown': (140,80,40),\n    'skyblue': (110,195,255), 'darkgreen': (20,110,40), 'darkred': (150,20,20)\n}\n\ndef _to_css_color(c):\n    if isinstance(c, Color):\n        c = (c.r, c.g, c.b, c.a)\n    if isinstance(c, str):\n        s = c.strip()\n        if s.startswith('#') or s.startswith('rgb') or s.startswith('hsl'):\n            return s\n        rgb = _NAMED_COLORS.get(s.lower(), (255, 255, 255))\n        return f'rgb({rgb[0]},{rgb[1]},{rgb[2]})'\n    if isinstance(c, (tuple, list)):\n        if len(c) >= 4:\n            a = c[3] / 255.0 if c[3] > 1 else c[3]\n            return f'rgba({int(c[0])},{int(c[1])},{int(c[2])},{a:.3f})'\n        if len(c) == 3:\n            return f'rgb({int(c[0])},{int(c[1])},{int(c[2])})'\n    return '#ffffff'\n\nclass Color:\n    def __init__(self, r, g=0, b=0, a=255):\n        if isinstance(r, str):\n            s = r.strip()\n            if s.startswith('#') and len(s) in (7, 9):\n                self.r = int(s[1:3], 16); self.g = int(s[3:5], 16); self.b = int(s[5:7], 16)\n                self.a = int(s[7:9], 16) if len(s) == 9 else 255\n            else:\n                rgb = _NAMED_COLORS.get(s.lower(), (255,255,255))\n                self.r, self.g, self.b, self.a = rgb[0], rgb[1], rgb[2], 255\n        elif isinstance(r, (tuple, list)):\n            self.r = int(r[0]); self.g = int(r[1]); self.b = int(r[2]); self.a = int(r[3]) if len(r) > 3 else 255\n        else:\n            self.r = int(r); self.g = int(g); self.b = int(b); self.a = int(a)\n    def __iter__(self): return iter((self.r, self.g, self.b, self.a))\n    def __getitem__(self, i): return (self.r, self.g, self.b, self.a)[i]\n    def __len__(self): return 4\n\nclass Rect:\n    def __init__(self, x, y=0, w=0, h=0):\n        if isinstance(x, Rect):\n            self._x, self._y, self._w, self._h = float(x.x), float(x.y), float(x.w), float(x.h)\n        elif isinstance(x, (tuple, list)):\n            if len(x) == 4:\n                self._x, self._y, self._w, self._h = float(x[0]), float(x[1]), float(x[2]), float(x[3])\n            elif len(x) == 2 and isinstance(y, (tuple, list)):\n                self._x, self._y, self._w, self._h = float(x[0]), float(x[1]), float(y[0]), float(y[1])\n            else:\n                self._x, self._y, self._w, self._h = 0.0, 0.0, 0.0, 0.0\n        else:\n            self._x, self._y, self._w, self._h = float(x), float(y), float(w), float(h)\n    @property\n    def x(self): return int(self._x)\n    @x.setter\n    def x(self, v): self._x = float(v)\n    @property\n    def y(self): return int(self._y)\n    @y.setter\n    def y(self, v): self._y = float(v)\n    @property\n    def w(self): return int(self._w)\n    @w.setter\n    def w(self, v): self._w = float(v)\n    @property\n    def h(self): return int(self._h)\n    @h.setter\n    def h(self, v): self._h = float(v)\n    width = w; height = h; left = x; top = y\n    @property\n    def right(self): return int(self._x + self._w)\n    @right.setter\n    def right(self, v): self._x = float(v) - self._w\n    @property\n    def bottom(self): return int(self._y + self._h)\n    @bottom.setter\n    def bottom(self, v): self._y = float(v) - self._h\n    @property\n    def centerx(self): return int(self._x + self._w * 0.5)\n    @centerx.setter\n    def centerx(self, v): self._x = float(v) - self._w * 0.5\n    @property\n    def centery(self): return int(self._y + self._h * 0.5)\n    @centery.setter\n    def centery(self, v): self._y = float(v) - self._h * 0.5\n    @property\n    def center(self): return (self.centerx, self.centery)\n    @center.setter\n    def center(self, p): self.centerx = p[0]; self.centery = p[1]\n    @property\n    def topleft(self): return (self.x, self.y)\n    @topleft.setter\n    def topleft(self, p): self._x, self._y = float(p[0]), float(p[1])\n    @property\n    def topright(self): return (self.right, self.y)\n    @topright.setter\n    def topright(self, p): self.right = p[0]; self._y = float(p[1])\n    @property\n    def bottomleft(self): return (self.x, self.bottom)\n    @bottomleft.setter\n    def bottomleft(self, p): self._x = float(p[0]); self.bottom = p[1]\n    @property\n    def bottomright(self): return (self.right, self.bottom)\n    @bottomright.setter\n    def bottomright(self, p): self.right = p[0]; self.bottom = p[1]\n    @property\n    def midtop(self): return (self.centerx, self.y)\n    @midtop.setter\n    def midtop(self, p): self.centerx = p[0]; self._y = float(p[1])\n    @property\n    def midbottom(self): return (self.centerx, self.bottom)\n    @midbottom.setter\n    def midbottom(self, p): self.centerx = p[0]; self.bottom = p[1]\n    @property\n    def midleft(self): return (self.x, self.centery)\n    @midleft.setter\n    def midleft(self, p): self._x = float(p[0]); self.centery = p[1]\n    @property\n    def midright(self): return (self.right, self.centery)\n    @midright.setter\n    def midright(self, p): self.right = p[0]; self.centery = p[1]\n    @property\n    def size(self): return (self.w, self.h)\n    @size.setter\n    def size(self, s): self._w, self._h = float(s[0]), float(s[1])\n    def copy(self): return Rect(self._x, self._y, self._w, self._h)\n    def move(self, dx, dy): return Rect(self._x + dx, self._y + dy, self._w, self._h)\n    def move_ip(self, dx, dy): self._x += dx; self._y += dy\n    def inflate(self, dw, dh): return Rect(self._x - dw/2, self._y - dh/2, self._w + dw, self._h + dh)\n    def inflate_ip(self, dw, dh): self._x -= dw/2; self._y -= dh/2; self._w += dw; self._h += dh\n    def colliderect(self, other):\n        o = other if isinstance(other, Rect) else Rect(other)\n        return self._x < o._x + o._w and self._x + self._w > o._x and self._y < o._y + o._h and self._y + self._h > o._y\n    def collidepoint(self, x, y=None):\n        if y is None: x, y = x[0], x[1]\n        return self._x <= x < self._x + self._w and self._y <= y < self._y + self._h\n    def collidelist(self, rects):\n        for i, r in enumerate(rects):\n            if self.colliderect(r): return i\n        return -1\n    def collidelistall(self, rects):\n        return [i for i, r in enumerate(rects) if self.colliderect(r)]\n    def clamp_ip(self, other):\n        o = other if isinstance(other, Rect) else Rect(other)\n        if self._w >= o._w: self._x = o._x + (o._w - self._w) / 2\n        else: self._x = max(o._x, min(o._x + o._w - self._w, self._x))\n        if self._h >= o._h: self._y = o._y + (o._h - self._h) / 2\n        else: self._y = max(o._y, min(o._y + o._h - self._h, self._y))\n    def clamp(self, other):\n        r = self.copy(); r.clamp_ip(other); return r\n    def __iter__(self): return iter((self.x, self.y, self.w, self.h))\n    def __getitem__(self, i): return (self.x, self.y, self.w, self.h)[i]\n\nclass Surface:\n    def __init__(self, size, flags=0, _canvas=None):\n        w, h = int(size[0]), int(size[1])\n        if _canvas is not None:\n            self._canvas = _canvas\n            self._canvas.width = max(1, w)\n            self._canvas.height = max(1, h)\n        else:\n            self._canvas = js.document.createElement('canvas')\n            self._canvas.width = max(1, w)\n            self._canvas.height = max(1, h)\n        self._ctx = self._canvas.getContext('2d')\n        self._alpha = 1.0\n    def get_width(self): return int(self._canvas.width)\n    def get_height(self): return int(self._canvas.height)\n    def get_size(self): return (self.get_width(), self.get_height())\n    def get_rect(self, **kwargs):\n        r = Rect(0, 0, self.get_width(), self.get_height())\n        for k, v in kwargs.items():\n            setattr(r, k, v)\n        return r\n    def convert(self): return self\n    def convert_alpha(self): return self\n    def set_alpha(self, a): self._alpha = 1.0 if a is None else max(0.0, min(1.0, float(a) / 255.0))\n    def set_colorkey(self, c): pass\n    def copy(self):\n        s = Surface(self.get_size())\n        s._ctx.drawImage(self._canvas, 0, 0)\n        return s\n    def fill(self, color, rect=None):\n        ctx = self._ctx\n        ctx.save()\n        if rect is None:\n            if isinstance(color, (tuple, list)) and len(color) >= 4 and color[3] == 0:\n                ctx.clearRect(0, 0, self._canvas.width, self._canvas.height)\n            else:\n                ctx.fillStyle = _to_css_color(color)\n                ctx.fillRect(0, 0, self._canvas.width, self._canvas.height)\n        else:\n            r = rect if isinstance(rect, Rect) else Rect(rect)\n            ctx.fillStyle = _to_css_color(color)\n            ctx.fillRect(r.x, r.y, r.w, r.h)\n        ctx.restore()\n        return self.get_rect()\n    def blit(self, source, dest, area=None):\n        if source is None: return Rect(0,0,0,0)\n        dx, dy = (dest.x, dest.y) if isinstance(dest, Rect) else (float(dest[0]), float(dest[1]))\n        ctx = self._ctx\n        ctx.save()\n        ctx.globalAlpha = getattr(source, '_alpha', 1.0)\n        if area is not None:\n            ar = area if isinstance(area, Rect) else Rect(area)\n            ctx.drawImage(source._canvas, ar.x, ar.y, ar.w, ar.h, dx, dy, ar.w, ar.h)\n            ctx.restore()\n            return Rect(dx, dy, ar.w, ar.h)\n        ctx.drawImage(source._canvas, dx, dy)\n        ctx.restore()\n        return Rect(dx, dy, source.get_width(), source.get_height())\n    def subsurface(self, rect):\n        r = rect if isinstance(rect, Rect) else Rect(rect)\n        s = Surface((max(1, r.w), max(1, r.h)))\n        s._ctx.drawImage(self._canvas, r.x, r.y, r.w, r.h, 0, 0, r.w, r.h)\n        return s\n\nclass _DisplayMod:\n    def __init__(self): self._surface = None\n    def set_mode(self, size=(800, 500), flags=0):\n        canvas = js.document.getElementById('tcxPyCanvas')\n        self._surface = Surface(size, flags, _canvas=canvas)\n        js.window._tcxSetCanvasSize(int(size[0]), int(size[1]))\n        return self._surface\n    def get_surface(self): return self._surface\n    def set_caption(self, title, icontitle=None):\n        el = js.document.getElementById('tcxGameTitle')\n        if el: el.textContent = str(title)\n    def flip(self): pass\n    def update(self, rects=None): pass\n    class Info:\n        def __init__(self):\n            s = display._surface\n            self.current_w = s.get_width() if s else 800\n            self.current_h = s.get_height() if s else 500\n\nclass _DrawMod:\n    def rect(self, surface, color, rect, width=0, border_radius=0):\n        r = rect if isinstance(rect, Rect) else Rect(rect)\n        ctx = surface._ctx\n        ctx.save(); ctx.beginPath()\n        if border_radius and border_radius > 0 and hasattr(ctx, 'roundRect'):\n            ctx.roundRect(r.x, r.y, r.w, r.h, float(border_radius))\n        else:\n            ctx.rect(r.x, r.y, r.w, r.h)\n        if width == 0: ctx.fillStyle = _to_css_color(color); ctx.fill()\n        else: ctx.strokeStyle = _to_css_color(color); ctx.lineWidth = float(width); ctx.stroke()\n        ctx.restore(); return r\n    def circle(self, surface, color, center, radius, width=0):\n        cx, cy, rad = float(center[0]), float(center[1]), max(0.5, float(radius))\n        ctx = surface._ctx; ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rad, 0, math.pi * 2)\n        if width == 0: ctx.fillStyle = _to_css_color(color); ctx.fill()\n        else: ctx.strokeStyle = _to_css_color(color); ctx.lineWidth = float(width); ctx.stroke()\n        ctx.restore(); return Rect(cx - rad, cy - rad, rad * 2, rad * 2)\n    def ellipse(self, surface, color, rect, width=0):\n        r = rect if isinstance(rect, Rect) else Rect(rect)\n        ctx = surface._ctx; ctx.save(); ctx.beginPath()\n        ctx.ellipse(r.x + r.w/2, r.y + r.h/2, max(0.5, abs(r.w)/2), max(0.5, abs(r.h)/2), 0, 0, math.pi * 2)\n        if width == 0: ctx.fillStyle = _to_css_color(color); ctx.fill()\n        else: ctx.strokeStyle = _to_css_color(color); ctx.lineWidth = float(width); ctx.stroke()\n        ctx.restore(); return r\n    def line(self, surface, color, start_pos, end_pos, width=1):\n        ctx = surface._ctx; ctx.save(); ctx.beginPath()\n        ctx.strokeStyle = _to_css_color(color); ctx.lineWidth = float(width); ctx.lineCap = 'round'\n        ctx.moveTo(float(start_pos[0]), float(start_pos[1])); ctx.lineTo(float(end_pos[0]), float(end_pos[1]))\n        ctx.stroke(); ctx.restore()\n        return Rect(min(start_pos[0], end_pos[0]), min(start_pos[1], end_pos[1]), abs(end_pos[0]-start_pos[0])+1, abs(end_pos[1]-start_pos[1])+1)\n    def aaline(self, surface, color, start_pos, end_pos, blend=1): return self.line(surface, color, start_pos, end_pos, 1)\n    def lines(self, surface, color, closed, points, width=1):\n        if not points or len(points) < 2: return Rect(0,0,0,0)\n        ctx = surface._ctx; ctx.save(); ctx.beginPath()\n        ctx.strokeStyle = _to_css_color(color); ctx.lineWidth = float(width)\n        ctx.moveTo(float(points[0][0]), float(points[0][1]))\n        for p in points[1:]: ctx.lineTo(float(p[0]), float(p[1]))\n        if closed: ctx.closePath()\n        ctx.stroke(); ctx.restore(); return Rect(0,0,0,0)\n    def aalines(self, surface, color, closed, points, blend=1): return self.lines(surface, color, closed, points, 1)\n    def polygon(self, surface, color, points, width=0):\n        if not points or len(points) < 3: return Rect(0,0,0,0)\n        ctx = surface._ctx; ctx.save(); ctx.beginPath()\n        ctx.moveTo(float(points[0][0]), float(points[0][1]))\n        for p in points[1:]: ctx.lineTo(float(p[0]), float(p[1]))\n        ctx.closePath()\n        if width == 0: ctx.fillStyle = _to_css_color(color); ctx.fill()\n        else: ctx.strokeStyle = _to_css_color(color); ctx.lineWidth = float(width); ctx.stroke()\n        ctx.restore(); return Rect(0,0,0,0)\n    def arc(self, surface, color, rect, start_angle, stop_angle, width=1):\n        r = rect if isinstance(rect, Rect) else Rect(rect)\n        ctx = surface._ctx; ctx.save(); ctx.beginPath()\n        ctx.strokeStyle = _to_css_color(color); ctx.lineWidth = float(width)\n        ctx.ellipse(r.x + r.w/2, r.y + r.h/2, max(0.5, abs(r.w)/2), max(0.5, abs(r.h)/2), 0, -stop_angle, -start_angle)\n        ctx.stroke(); ctx.restore(); return r\n\nclass _FontObj:\n    def __init__(self, name, size, bold=False, italic=False):\n        self.size = max(8, int(size or 24))\n        fam = 'Inter, system-ui, sans-serif' if not name else (\n            'JetBrains Mono, monospace' if any(k in str(name).lower() for k in ('mono', 'consolas', 'courier')) else f'{name}, Inter, sans-serif'\n        )\n        prefix = ('italic ' if italic else '') + ('bold ' if bold else '')\n        self._css = f'{prefix}{self.size}px {fam}'\n    def render(self, text, antialias, color, background=None):\n        txt = str(text)\n        tmp = Surface((10, 10)); tmp._ctx.font = self._css\n        m = tmp._ctx.measureText(txt)\n        w = max(2, int(math.ceil(m.width)) + 4); h = max(2, int(math.ceil(self.size * 1.28)))\n        surf = Surface((w, h), SRCALPHA); ctx = surf._ctx\n        if background is not None: ctx.fillStyle = _to_css_color(background); ctx.fillRect(0, 0, w, h)\n        ctx.font = self._css; ctx.fillStyle = _to_css_color(color); ctx.textBaseline = 'top'\n        ctx.fillText(txt, 2, int(self.size * 0.12))\n        return surf\n    def size_of(self, text): return self.render(text, True, (255,255,255)).get_size()\n\nclass _FontMod:\n    def init(self): pass\n    def Font(self, filename, size): return _FontObj(None, size)\n    def SysFont(self, name, size, bold=False, italic=False): return _FontObj(name, size, bold, italic)\n    def get_default_font(self): return 'sans-serif'\n\nclass _TransformMod:\n    def scale(self, surf, size):\n        s = Surface(size, SRCALPHA); s._ctx.drawImage(surf._canvas, 0, 0, s.get_width(), s.get_height()); return s\n    smoothscale = scale\n    def rotate(self, surf, angle):\n        rad = -math.radians(float(angle)); w, h = surf.get_size()\n        c, sn = abs(math.cos(rad)), abs(math.sin(rad))\n        nw, nh = max(1, int(w * c + h * sn)), max(1, int(w * sn + h * c))\n        s = Surface((nw, nh), SRCALPHA); s._ctx.translate(nw/2, nh/2); s._ctx.rotate(rad)\n        s._ctx.drawImage(surf._canvas, -w/2, -h/2); return s\n    def rotozoom(self, surf, angle, scale_f):\n        w, h = surf.get_size()\n        return self.rotate(self.scale(surf, (max(1, int(w*scale_f)), max(1, int(h*scale_f)))), angle)\n    def flip(self, surf, flip_x, flip_y):\n        w, h = surf.get_size(); s = Surface((w, h), SRCALPHA)\n        s._ctx.translate(w if flip_x else 0, h if flip_y else 0); s._ctx.scale(-1 if flip_x else 1, -1 if flip_y else 1)\n        s._ctx.drawImage(surf._canvas, 0, 0); return s\n\nclass _EventObj:\n    def __init__(self, etype, **kwargs):\n        self.type = etype; self.dict = kwargs\n        for k, v in kwargs.items(): setattr(self, k, v)\n\nclass _EventMod:\n    def get(self, eventtype=None):\n        raw = list(js.window._tcxDrainEvents().to_py())\n        out = []\n        for ev in raw:\n            t = ev.get('type')\n            if t == 'keydown':\n                k = _DOM_KEY_MAP.get(ev.get('key', ''), 0)\n                obj = _EventObj(KEYDOWN, key=k, unicode=ev.get('key', '') if len(ev.get('key', '')) == 1 else '', mod=0)\n            elif t == 'keyup':\n                k = _DOM_KEY_MAP.get(ev.get('key', ''), 0)\n                obj = _EventObj(KEYUP, key=k, mod=0)\n            elif t == 'mousedown':\n                obj = _EventObj(MOUSEBUTTONDOWN, pos=(int(ev.get('x', 0)), int(ev.get('y', 0))), button=int(ev.get('button', 1)))\n            elif t == 'mouseup':\n                obj = _EventObj(MOUSEBUTTONUP, pos=(int(ev.get('x', 0)), int(ev.get('y', 0))), button=int(ev.get('button', 1)))\n            elif t == 'mousemove':\n                obj = _EventObj(MOUSEMOTION, pos=(int(ev.get('x', 0)), int(ev.get('y', 0))), rel=(int(ev.get('dx', 0)), int(ev.get('dy', 0))), buttons=(1 if ev.get('down') else 0, 0, 0))\n            elif t == 'quit':\n                obj = _EventObj(QUIT)\n            else:\n                continue\n            if eventtype is None or obj.type == eventtype or (isinstance(eventtype, (list, tuple)) and obj.type in eventtype):\n                out.append(obj)\n        return out\n    def poll(self):\n        evs = self.get(); return evs[0] if evs else _EventObj(0)\n    def clear(self, eventtype=None): self.get(eventtype)\n    def pump(self): pass\n    def post(self, ev): pass\n\nclass _KeyState:\n    def __init__(self, pressed_set): self._p = pressed_set\n    def __getitem__(self, k): return 1 if k in self._p else 0\n\nclass _KeyMod:\n    def get_pressed(self):\n        raw = list(js.window._tcxGetPressedKeys().to_py())\n        return _KeyState({_DOM_KEY_MAP.get(k, 0) for k in raw})\n    def get_mods(self): return 0\n    def name(self, k): return chr(k) if 32 <= k < 127 else str(k)\n\nclass _MouseMod:\n    def get_pos(self): m = js.window._tcxMouse; return (int(m.x), int(m.y))\n    def get_pressed(self): m = js.window._tcxMouse; return (bool(m.left), bool(m.middle), bool(m.right))\n    def get_rel(self):\n        m = js.window._tcxMouse; dx, dy = int(m.dx), int(m.dy); m.dx = 0; m.dy = 0; return (dx, dy)\n    def set_visible(self, v): pass\n\nclass _Clock:\n    def __init__(self): self._last = _pytime.perf_counter(); self._fps = 60.0\n    def tick(self, framerate=0):\n        now = _pytime.perf_counter()\n        dt = max(0.001, min(0.05, now - self._last))\n        self._last = now; self._fps = self._fps * 0.85 + (1.0 / dt) * 0.15\n        if framerate and framerate > 0: js.window._tcxTargetFps = int(framerate)\n        return int(dt * 1000)\n    tick_busy_loop = tick\n    def get_fps(self): return self._fps\n    def get_time(self): return int(1000 / max(1, self._fps))\n\nclass _TimeMod:\n    def __init__(self): self._start = _pytime.perf_counter()\n    def Clock(self): return _Clock()\n    def get_ticks(self): return int((_pytime.perf_counter() - self._start) * 1000)\n    def wait(self, ms): return int(ms)\n    def delay(self, ms): return int(ms)\n    def set_timer(self, eventid, millis): pass\n\nclass Vector2:\n    def __init__(self, x=0.0, y=0.0):\n        if isinstance(x, Vector2): self.x, self.y = float(x.x), float(x.y)\n        elif isinstance(x, (tuple, list)): self.x, self.y = float(x[0]), float(x[1])\n        else: self.x, self.y = float(x), float(y)\n    def __add__(self, o): o = o if isinstance(o, Vector2) else Vector2(o); return Vector2(self.x + o.x, self.y + o.y)\n    def __sub__(self, o): o = o if isinstance(o, Vector2) else Vector2(o); return Vector2(self.x - o.x, self.y - o.y)\n    def __mul__(self, s): return Vector2(self.x * s, self.y * s)\n    def __rmul__(self, s): return Vector2(self.x * s, self.y * s)\n    def __truediv__(self, s): return Vector2(self.x / s, self.y / s)\n    def __neg__(self): return Vector2(-self.x, -self.y)\n    def __iter__(self): return iter((self.x, self.y))\n    def __getitem__(self, i): return (self.x, self.y)[i]\n    def length(self): return math.hypot(self.x, self.y)\n    def length_squared(self): return self.x*self.x + self.y*self.y\n    def normalize(self):\n        l = self.length(); return Vector2(self.x/l, self.y/l) if l > 1e-9 else Vector2(0, 0)\n    def distance_to(self, o):\n        o = o if isinstance(o, Vector2) else Vector2(o); return math.hypot(self.x - o.x, self.y - o.y)\n    def rotate(self, deg):\n        r = math.radians(deg); c, s = math.cos(r), math.sin(r); return Vector2(self.x*c - self.y*s, self.x*s + self.y*c)\n    def dot(self, o): return self.x*o.x + self.y*o.y\n    def copy(self): return Vector2(self.x, self.y)\n\nclass _MathMod:\n    Vector2 = Vector2\n\nclass Sprite:\n    def __init__(self, *groups):\n        self._groups = set(); self.image = None; self.rect = Rect(0, 0, 0, 0)\n        for g in groups: g.add(self)\n    def update(self, *args, **kwargs): pass\n    def kill(self):\n        for g in list(self._groups): g.remove(self)\n    def alive(self): return len(self._groups) > 0\n    def add(self, *groups):\n        for g in groups: g.add(self)\n\nclass Group:\n    def __init__(self, *sprites):\n        self._sprites = []; self.add(*sprites)\n    def add(self, *sprites):\n        for s in sprites:\n            if isinstance(s, (list, tuple, set)): self.add(*s)\n            elif s not in self._sprites:\n                self._sprites.append(s)\n                if hasattr(s, '_groups'): s._groups.add(self)\n    def remove(self, *sprites):\n        for s in sprites:\n            if s in self._sprites:\n                self._sprites.remove(s)\n                if hasattr(s, '_groups'): s._groups.discard(self)\n    def empty(self):\n        for s in list(self._sprites): self.remove(s)\n    def sprites(self): return list(self._sprites)\n    def update(self, *args, **kwargs):\n        for s in list(self._sprites): s.update(*args, **kwargs)\n    def draw(self, surface):\n        for s in list(self._sprites):\n            if getattr(s, 'image', None) is not None and getattr(s, 'rect', None) is not None:\n                surface.blit(s.image, s.rect)\n    def __iter__(self): return iter(list(self._sprites))\n    def __len__(self): return len(self._sprites)\n    def __bool__(self): return len(self._sprites) > 0\n\nclass _SpriteMod:\n    Sprite = Sprite; Group = Group; GroupSingle = Group; RenderUpdates = Group; LayeredUpdates = Group\n    @staticmethod\n    def collide_rect(a, b): return a.rect.colliderect(b.rect)\n    @staticmethod\n    def collide_circle(a, b):\n        ra = getattr(a, 'radius', max(a.rect.w, a.rect.h) * 0.5)\n        rb = getattr(b, 'radius', max(b.rect.w, b.rect.h) * 0.5)\n        return math.hypot(a.rect.centerx - b.rect.centerx, a.rect.centery - b.rect.centery) < (ra + rb)\n    @staticmethod\n    def spritecollide(sprite, group, dokill, collided=None):\n        fn = collided or _SpriteMod.collide_rect\n        hits = [s for s in list(group) if fn(sprite, s)]\n        if dokill:\n            for s in hits: s.kill()\n        return hits\n    @staticmethod\n    def groupcollide(ga, gb, dokilla, dokillb, collided=None):\n        res = {}\n        for a in list(ga):\n            hits = _SpriteMod.spritecollide(a, gb, dokillb, collided)\n            if hits:\n                res[a] = hits\n                if dokilla: a.kill()\n        return res\n\nclass _SoundStub:\n    def __init__(self, *args, **kwargs): pass\n    def play(self, *args, **kwargs):\n        try: js.window._tcxBeep(440, 0.06)\n        except Exception: pass\n    def stop(self): pass\n    def set_volume(self, v): pass\n\nclass _MusicStub:\n    def load(self, *a, **k): pass\n    def play(self, *a, **k): pass\n    def stop(self): pass\n    def set_volume(self, v): pass\n\nclass _MixerMod:\n    music = _MusicStub(); Sound = _SoundStub\n    def init(self, *a, **k): pass\n    def pre_init(self, *a, **k): pass\n    def quit(self): pass\n\nclass _ImageMod:\n    def load(self, path):\n        s = Surface((36, 36), SRCALPHA)\n        draw.rect(s, (99, 102, 241), Rect(2, 2, 32, 32), border_radius=6)\n        return s\n\nclass _LocalsMod:\n    pass\n\ndisplay = _DisplayMod(); draw = _DrawMod(); font = _FontMod(); transform = _TransformMod()\nevent = _EventMod(); key = _KeyMod(); mouse = _MouseMod(); time = _TimeMod()\nmath_mod = _MathMod(); sprite = _SpriteMod(); mixer = _MixerMod(); image = _ImageMod(); locals = _LocalsMod()\nfor _k, _v in list(globals().items()):\n    if _k.startswith('K_') or _k in ('QUIT','KEYDOWN','KEYUP','MOUSEBUTTONDOWN','MOUSEBUTTONUP','MOUSEMOTION','SRCALPHA','RESIZABLE','FULLSCREEN','DOUBLEBUF'):\n        setattr(locals, _k, _v)\n\ndef init(): return (6, 0)\ndef quit(): pass\n";
  const TCX_PY_URSINA_SHIM = "\nimport math as _m, random as _rand, js\nfrom math import sin, cos, tan, atan2, sqrt, radians, degrees, floor, ceil\n\nclass Vec2:\n    def __init__(self, x=0.0, y=0.0):\n        if isinstance(x, (Vec2, Vec3)): self.x, self.y = float(x.x), float(x.y)\n        elif isinstance(x, (tuple, list)): self.x, self.y = float(x[0]), float(x[1])\n        else: self.x, self.y = float(x), float(y)\n    def __iter__(self): return iter((self.x, self.y))\n    def __getitem__(self, i): return (self.x, self.y)[i]\n    def __len__(self): return 2\n    def __add__(self, o): o = Vec2(o) if not isinstance(o, Vec2) else o; return Vec2(self.x+o.x, self.y+o.y)\n    def __sub__(self, o): o = Vec2(o) if not isinstance(o, Vec2) else o; return Vec2(self.x-o.x, self.y-o.y)\n    def __mul__(self, s): return Vec2(self.x*s, self.y*s) if isinstance(s, (int, float)) else Vec2(self.x*s[0], self.y*s[1])\n    __rmul__ = __mul__\n    def __truediv__(self, s): return Vec2(self.x/s, self.y/s)\n    def __neg__(self): return Vec2(-self.x, -self.y)\n    def length(self): return _m.hypot(self.x, self.y)\n    def normalized(self):\n        l = self.length(); return Vec2(self.x/l, self.y/l) if l > 1e-8 else Vec2(0, 0)\n\nclass Vec3:\n    def __init__(self, x=0.0, y=0.0, z=0.0):\n        if isinstance(x, Vec3): self.x, self.y, self.z = float(x.x), float(x.y), float(x.z)\n        elif isinstance(x, Vec2): self.x, self.y, self.z = float(x.x), float(x.y), float(z)\n        elif isinstance(x, (tuple, list)):\n            self.x = float(x[0]) if len(x) > 0 else 0.0\n            self.y = float(x[1]) if len(x) > 1 else 0.0\n            self.z = float(x[2]) if len(x) > 2 else 0.0\n        else: self.x, self.y, self.z = float(x), float(y), float(z)\n    def __iter__(self): return iter((self.x, self.y, self.z))\n    def __getitem__(self, i): return (self.x, self.y, self.z)[i]\n    def __len__(self): return 3\n    def __add__(self, o): o = Vec3(o) if not isinstance(o, Vec3) else o; return Vec3(self.x+o.x, self.y+o.y, self.z+o.z)\n    def __sub__(self, o): o = Vec3(o) if not isinstance(o, Vec3) else o; return Vec3(self.x-o.x, self.y-o.y, self.z-o.z)\n    def __mul__(self, s):\n        if isinstance(s, (int, float)): return Vec3(self.x*s, self.y*s, self.z*s)\n        o = Vec3(s); return Vec3(self.x*o.x, self.y*o.y, self.z*o.z)\n    __rmul__ = __mul__\n    def __truediv__(self, s): return Vec3(self.x/s, self.y/s, self.z/s)\n    def __neg__(self): return Vec3(-self.x, -self.y, -self.z)\n    def length(self): return _m.sqrt(self.x*self.x + self.y*self.y + self.z*self.z)\n    def normalized(self):\n        l = self.length(); return Vec3(self.x/l, self.y/l, self.z/l) if l > 1e-8 else Vec3(0, 0, 0)\n    def __repr__(self): return f'Vec3({self.x:.2f}, {self.y:.2f}, {self.z:.2f})'\n\nLVector3f = Vec3\nclass Vec4(tuple):\n    def __new__(cls, x=0.0, y=0.0, z=0.0, w=1.0): return super().__new__(cls, (float(x), float(y), float(z), float(w)))\n\nclass _ColorVal(tuple):\n    def __new__(cls, r, g, b, a=1.0): return super().__new__(cls, (float(r), float(g), float(b), float(a)))\n    def tint(self, amount): return _ColorVal(max(0, min(1, self[0]+amount)), max(0, min(1, self[1]+amount)), max(0, min(1, self[2]+amount)), self[3])\n    def to_hex(self): return (int(max(0,min(1,self[0]))*255) << 16) | (int(max(0,min(1,self[1]))*255) << 8) | int(max(0,min(1,self[2]))*255)\n    def to_css(self): return f'rgba({int(self[0]*255)},{int(self[1]*255)},{int(self[2]*255)},{self[3]:.2f})'\n\nclass _ColorPalette:\n    white = _ColorVal(1,1,1,1); black = _ColorVal(0.06,0.07,0.1,1); red = _ColorVal(0.95,0.25,0.32,1)\n    green = _ColorVal(0.18,0.82,0.45,1); blue = _ColorVal(0.24,0.52,0.98,1); azure = _ColorVal(0.22,0.74,0.97,1)\n    cyan = _ColorVal(0.08,0.85,0.92,1); yellow = _ColorVal(0.98,0.84,0.2,1); orange = _ColorVal(0.98,0.55,0.18,1)\n    magenta = _ColorVal(0.92,0.25,0.75,1); pink = _ColorVal(0.98,0.48,0.72,1); violet = _ColorVal(0.62,0.38,0.96,1)\n    lime = _ColorVal(0.55,0.95,0.22,1); gold = _ColorVal(0.98,0.78,0.18,1); brown = _ColorVal(0.54,0.34,0.2,1)\n    olive = _ColorVal(0.45,0.55,0.22,1); peach = _ColorVal(0.98,0.72,0.55,1); turquoise = _ColorVal(0.18,0.85,0.78,1)\n    gray = _ColorVal(0.52,0.55,0.62,1); light_gray = _ColorVal(0.78,0.8,0.86,1); dark_gray = _ColorVal(0.2,0.22,0.28,1)\n    smoke = _ColorVal(0.92,0.93,0.96,1); clear = _ColorVal(0,0,0,0)\n    white10 = _ColorVal(1,1,1,0.1); white33 = _ColorVal(1,1,1,0.33); white50 = _ColorVal(1,1,1,0.5); white66 = _ColorVal(1,1,1,0.66)\n    black10 = _ColorVal(0,0,0,0.1); black33 = _ColorVal(0,0,0,0.33); black50 = _ColorVal(0,0,0,0.5); black66 = _ColorVal(0,0,0,0.66); black90 = _ColorVal(0,0,0,0.9)\n    @staticmethod\n    def rgb(r, g, b, a=255):\n        if max(r, g, b) > 1: return _ColorVal(r/255.0, g/255.0, b/255.0, a/255.0 if a > 1 else a)\n        return _ColorVal(r, g, b, a)\n    rgba = rgb\n    rgb32 = rgb\n    @staticmethod\n    def hsv(h, s, v, a=1.0):\n        h = (h % 360) / 60.0; c = v * s; x = c * (1 - abs(h % 2 - 1)); m = v - c\n        if h < 1: r,g,b = c,x,0\n        elif h < 2: r,g,b = x,c,0\n        elif h < 3: r,g,b = 0,c,x\n        elif h < 4: r,g,b = 0,x,c\n        elif h < 5: r,g,b = x,0,c\n        else: r,g,b = c,0,x\n        return _ColorVal(r+m, g+m, b+m, a)\n    color = hsv\n    @staticmethod\n    def random_color(): return _ColorVal(_rand.uniform(0.25, 1.0), _rand.uniform(0.25, 1.0), _rand.uniform(0.25, 1.0), 1.0)\n    @staticmethod\n    def hex(s):\n        s = str(s).lstrip('#')\n        if len(s) >= 6: return _ColorVal(int(s[0:2],16)/255.0, int(s[2:4],16)/255.0, int(s[4:6],16)/255.0, 1.0)\n        return _ColorVal(1,1,1,1)\n\ncolor = _ColorPalette()\n\ndef _parse_ursina_color(c):\n    if isinstance(c, _ColorVal): return c\n    if isinstance(c, (tuple, list)) and len(c) >= 3: return color.rgb(*c[:4])\n    if isinstance(c, str):\n        if c.startswith('#'): return color.hex(c)\n        return getattr(color, c.lower(), color.white)\n    return color.white\n\nclass _TimeObj:\n    dt = 0.016\ntime = _TimeObj()\n\nclass _HeldKeys(dict):\n    def __getitem__(self, k): return 1 if js.window._tcxUrsinaKeyDown(str(k)) else 0\n    def get(self, k, d=0): return self[k]\nheld_keys = _HeldKeys()\n\nclass _MouseObj:\n    locked = False; visible = True; hovered_entity = None\n    @property\n    def x(self): return float(js.window._tcxUrsinaMouse.nx)\n    @property\n    def y(self): return float(js.window._tcxUrsinaMouse.ny)\n    @property\n    def position(self): return Vec3(self.x, self.y, 0)\n    @property\n    def velocity(self): return Vec3(float(js.window._tcxUrsinaMouse.vx), float(js.window._tcxUrsinaMouse.vy), 0)\n    @property\n    def left(self): return bool(js.window._tcxUrsinaMouse.left)\n    @property\n    def right(self): return bool(js.window._tcxUrsinaMouse.right)\nmouse = _MouseObj()\n\nclass _WindowObj:\n    def __init__(self):\n        self._title = 'TCX Ursina 3D'; self._color = color.black\n        self.borderless = False; self.fullscreen = False; self.aspect_ratio = 1.6\n        self.exit_button = type('B', (), {'visible': False})()\n        self.fps_counter = type('F', (), {'enabled': True})()\n    @property\n    def title(self): return self._title\n    @title.setter\n    def title(self, v):\n        self._title = str(v)\n        el = js.document.getElementById('tcxGameTitle')\n        if el: el.textContent = self._title\n    @property\n    def color(self): return self._color\n    @color.setter\n    def color(self, v):\n        self._color = _parse_ursina_color(v)\n        try: js.window._tcxU3SetSky(self._color.to_hex())\n        except Exception: pass\nwindow = _WindowObj()\n\nclass _SceneObj:\n    entities = []; fog_color = color.black; fog_density = 0.0\n    def clear(self):\n        for e in list(self.entities): destroy(e)\nscene = _SceneObj()\n\nclass _AppState:\n    paused = False\n    def quit(self): self.paused = True\n    def pause(self): self.paused = True\n    def resume(self): self.paused = False\napplication = _AppState()\n\n_ALL_ENTITIES = []; _INVOKES = []\n\nclass HitInfo:\n    def __init__(self, hit=False, entity=None, distance=9999.0):\n        self.hit = hit; self.entity = entity; self.entities = [entity] if entity else []; self.distance = distance\n\nclass Entity:\n    def __init__(self, model=None, color=None, scale=1, position=(0,0,0), rotation=(0,0,0),\n                 x=None, y=None, z=None, scale_x=None, scale_y=None, scale_z=None,\n                 rotation_x=None, rotation_y=None, rotation_z=None, parent=None,\n                 collider=None, texture=None, texture_scale=None, origin=None, origin_y=None,\n                 visible=True, enabled=True, name='entity', **kwargs):\n        self._id = int(js.window._tcxU3NextId())\n        self.name = name; self._model = model\n        self._color = _parse_ursina_color(color if color is not None else _ColorPalette.white)\n        self._parent = parent; self.collider = collider; self.texture = texture\n        self._visible = bool(visible); self._enabled = bool(enabled)\n        self.children = []; self._anims = []\n        if isinstance(scale, (int, float)): sx = sy = sz = float(scale)\n        else:\n            sv = Vec3(scale)\n            sx, sy, sz = sv.x, sv.y, (sv.z if len(tuple(scale)) >= 3 else 1.0)\n        if scale_x is not None: sx = float(scale_x)\n        if scale_y is not None: sy = float(scale_y)\n        if scale_z is not None: sz = float(scale_z)\n        self._scale = Vec3(sx, sy, sz)\n        pv = Vec3(position)\n        py_off = 0.0\n        if origin_y is not None: py_off = -float(origin_y) * sy\n        elif origin is not None and isinstance(origin, (tuple, list)) and len(origin) >= 2: py_off = -float(origin[1]) * sy\n        self._pos = Vec3(pv.x if x is None else float(x), (pv.y if y is None else float(y)) + py_off, pv.z if z is None else float(z))\n        rv = Vec3(rotation)\n        self._rot = Vec3(rv.x if rotation_x is None else float(rotation_x), rv.y if rotation_y is None else float(rotation_y), rv.z if rotation_z is None else float(rotation_z))\n        for k, v in kwargs.items(): setattr(self, k, v)\n        parent_id = parent._id if isinstance(parent, Entity) else 0\n        if isinstance(parent, Entity): parent.children.append(self)\n        ts_x = float(texture_scale[0]) if isinstance(texture_scale, (tuple, list)) and len(texture_scale) >= 2 else 1.0\n        ts_y = float(texture_scale[1]) if isinstance(texture_scale, (tuple, list)) and len(texture_scale) >= 2 else 1.0\n        js.window._tcxU3Create(self._id, str(model or ''), self._color.to_hex(), float(self._color[3]), str(texture or ''), parent_id, ts_x, ts_y)\n        self._sync()\n        _ALL_ENTITIES.append(self); scene.entities.append(self)\n    def _sync(self):\n        js.window._tcxU3Update(self._id, self._pos.x, self._pos.y, self._pos.z, self._rot.x, self._rot.y, self._rot.z, self._scale.x, self._scale.y, self._scale.z, self._color.to_hex(), float(self._color[3]), bool(self._visible and self._enabled))\n    @property\n    def position(self): return Vec3(self._pos)\n    @position.setter\n    def position(self, v): self._pos = Vec3(v); self._sync()\n    @property\n    def world_position(self): return (self._parent.world_position + self._pos) if isinstance(self._parent, Entity) else Vec3(self._pos)\n    @property\n    def world_x(self): return self.world_position.x\n    @property\n    def world_y(self): return self.world_position.y\n    @property\n    def world_z(self): return self.world_position.z\n    @property\n    def x(self): return self._pos.x\n    @x.setter\n    def x(self, v): self._pos.x = float(v); self._sync()\n    @property\n    def y(self): return self._pos.y\n    @y.setter\n    def y(self, v): self._pos.y = float(v); self._sync()\n    @property\n    def z(self): return self._pos.z\n    @z.setter\n    def z(self, v): self._pos.z = float(v); self._sync()\n    @property\n    def rotation(self): return Vec3(self._rot)\n    @rotation.setter\n    def rotation(self, v): self._rot = Vec3(v); self._sync()\n    @property\n    def rotation_x(self): return self._rot.x\n    @rotation_x.setter\n    def rotation_x(self, v): self._rot.x = float(v); self._sync()\n    @property\n    def rotation_y(self): return self._rot.y\n    @rotation_y.setter\n    def rotation_y(self, v): self._rot.y = float(v); self._sync()\n    @property\n    def world_rotation_y(self): return (self._parent.world_rotation_y + self._rot.y) if isinstance(self._parent, Entity) else self._rot.y\n    @property\n    def rotation_z(self): return self._rot.z\n    @rotation_z.setter\n    def rotation_z(self, v): self._rot.z = float(v); self._sync()\n    @property\n    def scale(self): return Vec3(self._scale)\n    @scale.setter\n    def scale(self, v): self._scale = Vec3(v, v, v) if isinstance(v, (int, float)) else Vec3(v); self._sync()\n    @property\n    def scale_x(self): return self._scale.x\n    @scale_x.setter\n    def scale_x(self, v): self._scale.x = float(v); self._sync()\n    @property\n    def scale_y(self): return self._scale.y\n    @scale_y.setter\n    def scale_y(self, v): self._scale.y = float(v); self._sync()\n    @property\n    def scale_z(self): return self._scale.z\n    @scale_z.setter\n    def scale_z(self, v): self._scale.z = float(v); self._sync()\n    @property\n    def color(self): return self._color\n    @color.setter\n    def color(self, v): self._color = _parse_ursina_color(v); self._sync()\n    @property\n    def visible(self): return self._visible\n    @visible.setter\n    def visible(self, v): self._visible = bool(v); self._sync()\n    @property\n    def enabled(self): return self._enabled\n    @enabled.setter\n    def enabled(self, v): self._enabled = bool(v); self._sync()\n    def enable(self): self.enabled = True\n    def disable(self): self.enabled = False\n    @property\n    def forward(self): ry = _m.radians(self._rot.y); return Vec3(_m.sin(ry), 0, _m.cos(ry))\n    @property\n    def back(self): return -self.forward\n    @property\n    def right(self): ry = _m.radians(self._rot.y); return Vec3(_m.cos(ry), 0, -_m.sin(ry))\n    @property\n    def left(self): return -self.right\n    @property\n    def up(self): return Vec3(0, 1, 0)\n    @property\n    def down(self): return Vec3(0, -1, 0)\n    def look_at(self, target):\n        tp = target.world_position if isinstance(target, Entity) else Vec3(target)\n        d = tp - self.world_position; self.rotation_y = _m.degrees(_m.atan2(d.x, d.z))\n    def intersects(self, traverse_target=None, ignore=()):\n        if not self._enabled: return HitInfo(False)\n        p1 = self.world_position; hx1, hy1, hz1 = abs(self._scale.x)*0.5, abs(self._scale.y)*0.5, abs(self._scale.z)*0.5\n        for o in _ALL_ENTITIES:\n            if o is self or o in ignore or not o._enabled or not o.collider: continue\n            p2 = o.world_position; hx2, hy2, hz2 = abs(o._scale.x)*0.5, abs(o._scale.y)*0.5, abs(o._scale.z)*0.5\n            if abs(p1.x - p2.x) < (hx1 + hx2) and abs(p1.y - p2.y) < (hy1 + hy2) and abs(p1.z - p2.z) < (hz1 + hz2):\n                return HitInfo(True, o, (p1 - p2).length())\n        return HitInfo(False)\n    def animate_position(self, target, duration=0.5): self._anims.append(['pos', Vec3(self._pos), Vec3(target), 0.0, max(0.01, float(duration))])\n    def animate_scale(self, target, duration=0.5):\n        t = Vec3(target, target, target) if isinstance(target, (int, float)) else Vec3(target)\n        self._anims.append(['scale', Vec3(self._scale), t, 0.0, max(0.01, float(duration))])\n\nclass _CameraObj:\n    def __init__(self):\n        self._pos = Vec3(0, 3, -12); self._rot = Vec3(10, 0, 0); self._fov = 65; self._parent = None; self.ui = None\n        self.clip_plane_far = 600; self.clip_plane_near = 0.1\n    def _sync(self):\n        pid = self._parent._id if isinstance(self._parent, Entity) else 0\n        js.window._tcxU3SetCamera(self._pos.x, self._pos.y, self._pos.z, self._rot.x, self._rot.y, self._rot.z, self._fov, pid)\n    @property\n    def position(self): return Vec3(self._pos)\n    @position.setter\n    def position(self, v): self._pos = Vec3(v); self._sync()\n    @property\n    def x(self): return self._pos.x\n    @x.setter\n    def x(self, v): self._pos.x = float(v); self._sync()\n    @property\n    def y(self): return self._pos.y\n    @y.setter\n    def y(self, v): self._pos.y = float(v); self._sync()\n    @property\n    def z(self): return self._pos.z\n    @z.setter\n    def z(self, v): self._pos.z = float(v); self._sync()\n    @property\n    def rotation(self): return Vec3(self._rot)\n    @rotation.setter\n    def rotation(self, v): self._rot = Vec3(v); self._sync()\n    @property\n    def rotation_x(self): return self._rot.x\n    @rotation_x.setter\n    def rotation_x(self, v): self._rot.x = float(v); self._sync()\n    @property\n    def rotation_y(self): return self._rot.y\n    @rotation_y.setter\n    def rotation_y(self, v): self._rot.y = float(v); self._sync()\n    @property\n    def rotation_z(self): return self._rot.z\n    @rotation_z.setter\n    def rotation_z(self, v): self._rot.z = float(v); self._sync()\n    @property\n    def fov(self): return self._fov\n    @fov.setter\n    def fov(self, v): self._fov = float(v); self._sync()\n    @property\n    def parent(self): return self._parent\n    @parent.setter\n    def parent(self, v): self._parent = v; self._sync()\n    def look_at(self, target):\n        tp = target.world_position if isinstance(target, Entity) else Vec3(target)\n        js.window._tcxU3CamLookAt(tp.x, tp.y, tp.z)\n\ncamera = _CameraObj()\n\nclass Text:\n    def __init__(self, text='', position=(0, 0), origin=(0, 0), scale=1, color=None, background=False, **kwargs):\n        self._el = js.document.createElement('div'); self._el.className = 'u3-hud-text'\n        self._text = str(text); self._color = _parse_ursina_color(color if color is not None else _ColorPalette.white)\n        self._pos = Vec2(position); self._scale = float(scale[0] if isinstance(scale, (tuple, list)) else scale); self._enabled = True\n        if background: self._el.style.background = 'rgba(10,14,26,0.72)'\n        js.document.getElementById('tcxHudLayer').appendChild(self._el); self._sync()\n    def _sync(self):\n        self._el.textContent = self._text; self._el.style.color = self._color.to_css()\n        self._el.style.fontSize = f'{max(11, int(15 * self._scale))}px'\n        self._el.style.left = f'{50 + self._pos.x * 55:.1f}%'; self._el.style.top = f'{50 - self._pos.y * 92:.1f}%'\n        self._el.style.display = 'block' if self._enabled else 'none'\n    @property\n    def text(self): return self._text\n    @text.setter\n    def text(self, v): self._text = str(v); self._sync()\n    @property\n    def color(self): return self._color\n    @color.setter\n    def color(self, v): self._color = _parse_ursina_color(v); self._sync()\n    @property\n    def enabled(self): return self._enabled\n    @enabled.setter\n    def enabled(self, v): self._enabled = bool(v); self._sync()\n    def enable(self): self.enabled = True\n    def disable(self): self.enabled = False\n\nclass Button(Text):\n    def __init__(self, text='', position=(0, 0), scale=(0.25, 0.08), color=None, on_click=None, **kwargs):\n        super().__init__(text=text, position=position, scale=1.0, color=_ColorPalette.white, background=True)\n        self._el.className = 'u3-hud-btn'; self.on_click = on_click\n        if color is not None: self._el.style.background = _parse_ursina_color(color).to_css()\n        from pyodide.ffi import create_proxy\n        self._cb_proxy = create_proxy(lambda ev: self.on_click() if callable(self.on_click) else None)\n        self._el.addEventListener('click', self._cb_proxy)\n\nclass Sky:\n    def __init__(self, color=None, texture=None, **kwargs):\n        c = _parse_ursina_color(color if color is not None else _ColorVal(0.45, 0.72, 0.98, 1.0))\n        js.window._tcxU3SetSky(c.to_hex())\n\nclass DirectionalLight:\n    def __init__(self, **kwargs): pass\n    def look_at(self, *a): pass\nclass AmbientLight:\n    def __init__(self, **kwargs): pass\nclass PointLight:\n    def __init__(self, **kwargs): pass\nclass EditorCamera:\n    def __init__(self, **kwargs): pass\n\nclass FirstPersonController(Entity):\n    def __init__(self, speed=8, jump_height=2, gravity=1, **kwargs):\n        super().__init__(model=None, collider='box', scale=(1, 2, 1), **kwargs)\n        self.speed = float(speed); self.jump_height = float(jump_height); self.gravity = float(gravity)\n        self._vy = 0.0; self.grounded = True\n        camera.parent = self; camera.position = (0, 1.6, 0); camera.rotation = (0, 0, 0)\n    def update(self):\n        dt = time.dt\n        if held_keys['right arrow']: self.rotation_y += 95 * dt\n        if held_keys['left arrow']: self.rotation_y -= 95 * dt\n        move = Vec3(0, 0, 0)\n        if held_keys['w'] or held_keys['up arrow']: move = move + self.forward\n        if held_keys['s'] or held_keys['down arrow']: move = move - self.forward\n        if held_keys['d']: move = move + self.right\n        if held_keys['a']: move = move - self.right\n        if move.length() > 0: self._pos = self._pos + move.normalized() * (self.speed * dt)\n        if held_keys['space'] and self.grounded:\n            self._vy = 7.5 * (self.jump_height ** 0.5); self.grounded = False\n        self._vy -= 22.0 * self.gravity * dt; self._pos.y += self._vy * dt\n        if self._pos.y <= 0.0: self._pos.y = 0.0; self._vy = 0.0; self.grounded = True\n        self._sync()\n\nclass Audio:\n    def __init__(self, *args, **kwargs): pass\n    def play(self):\n        try: js.window._tcxBeep(520, 0.05)\n        except Exception: pass\n    def stop(self): pass\n\ndef load_texture(name, *a, **k): return str(name or '')\ndef load_model(name, *a, **k): return str(name or 'cube')\ndef Func(fn, *args, **kwargs): return lambda: fn(*args, **kwargs)\ndef Wait(sec): return float(sec)\nclass Sequence:\n    def __init__(self, *items, loop=False): self.items = list(items); self.loop = loop\n    def start(self):\n        t = 0.0\n        for it in self.items:\n            if isinstance(it, (int, float)): t += float(it)\n            elif callable(it): invoke(it, delay=t)\n\ndef destroy(entity, delay=0):\n    if delay and delay > 0: invoke(destroy, entity, delay=delay); return\n    if entity is None: return\n    if isinstance(entity, Text):\n        try: entity._el.remove()\n        except Exception: pass\n        return\n    if isinstance(entity, Entity):\n        entity._enabled = False\n        if entity in _ALL_ENTITIES: _ALL_ENTITIES.remove(entity)\n        if entity in scene.entities: scene.entities.remove(entity)\n        js.window._tcxU3Destroy(entity._id)\n\ndef invoke(func, *args, delay=0, **kwargs): _INVOKES.append([float(delay), func, args, kwargs])\ndef clamp(v, lo, hi): return max(lo, min(hi, v))\ndef lerp(a, b, t):\n    if isinstance(a, (tuple, list)): a = Vec3(a) if len(a) >= 3 else Vec2(a)\n    if isinstance(b, (tuple, list)): b = Vec3(b) if len(b) >= 3 else Vec2(b)\n    return a + (b - a) * t\ndef distance(a, b):\n    pa = a.world_position if isinstance(a, Entity) else Vec3(a)\n    pb = b.world_position if isinstance(b, Entity) else Vec3(b)\n    return (pa - pb).length()\ndef distance_xz(a, b):\n    pa = a.world_position if isinstance(a, Entity) else Vec3(a)\n    pb = b.world_position if isinstance(b, Entity) else Vec3(b)\n    return _m.hypot(pa.x - pb.x, pa.z - pb.z)\ndistance_2d = distance_xz\ndef raycast(*args, **kwargs): return HitInfo(False)\n\nclass Ursina:\n    def __init__(self, **kwargs):\n        if 'title' in kwargs: window.title = kwargs['title']\n        js.window._tcxU3Init(); camera._sync()\n    def run(self):\n        import __main__\n        from pyodide.ffi import create_proxy\n        def _step(dt_sec):\n            if application.paused: return\n            time.dt = min(0.05, max(0.001, float(dt_sec)))\n            if scene.fog_density:\n                js.window._tcxU3SetFog(_parse_ursina_color(scene.fog_color).to_hex(), float(scene.fog_density))\n            for item in list(_INVOKES):\n                item[0] -= time.dt\n                if item[0] <= 0:\n                    _INVOKES.remove(item)\n                    try: item[1](*item[2], **item[3])\n                    except Exception as e: print('Invoke error:', e)\n            for ent in list(_ALL_ENTITIES):\n                if not ent._enabled: continue\n                if ent._anims:\n                    for an in list(ent._anims):\n                        an[3] += time.dt; t = min(1.0, an[3] / an[4])\n                        if an[0] == 'pos': ent._pos = lerp(an[1], an[2], t)\n                        elif an[0] == 'scale': ent._scale = lerp(an[1], an[2], t)\n                        ent._sync()\n                        if t >= 1.0: ent._anims.remove(an)\n                if hasattr(ent, 'update') and callable(ent.update):\n                    try: ent.update()\n                    except Exception as e: print('Entity update error:', e)\n            upd = getattr(__main__, 'update', None)\n            if callable(upd): upd()\n        def _on_key(key_name):\n            inp = getattr(__main__, 'input', None)\n            if callable(inp): inp(str(key_name))\n            for ent in list(_ALL_ENTITIES):\n                if ent._enabled and hasattr(ent, 'input') and callable(ent.input):\n                    try: ent.input(str(key_name))\n                    except Exception as e: print('Entity input error:', e)\n        self._step_p = create_proxy(_step); self._key_p = create_proxy(_on_key)\n        js.window._tcxU3StartLoop(self._step_p, self._key_p)\n";
  const TCX_PY_TKINTER_SHIM = "\nimport js\nfrom pyodide.ffi import create_proxy\n\nBOTH = 'both'; X = 'x'; Y = 'y'; LEFT = 'left'; RIGHT = 'right'; TOP = 'top'; BOTTOM = 'bottom'\nNW = 'nw'; N = 'n'; NE = 'ne'; W = 'w'; CENTER = 'center'; E = 'e'; SW = 'sw'; S = 's'; SE = 'se'\nEND = 'end'; NORMAL = 'normal'; DISABLED = 'disabled'; HIDDEN = 'hidden'\n\nclass _Var:\n    def __init__(self, master=None, value=''): self._v = value\n    def get(self): return self._v\n    def set(self, v): self._v = v\nStringVar = _Var; IntVar = _Var; DoubleVar = _Var; BooleanVar = _Var\n\nclass _TkEvent:\n    def __init__(self, keysym='', x=0, y=0):\n        self.keysym = keysym; self.char = keysym if len(keysym) == 1 else ''\n        self.x = int(x); self.y = int(y)\n\nclass Tk:\n    def __init__(self):\n        self._root = js.document.getElementById('tcxTkRoot')\n        self._root.style.display = 'flex'; self._root.innerHTML = ''; self._proxies = []\n    def title(self, t):\n        el = js.document.getElementById('tcxGameTitle')\n        if el: el.textContent = str(t)\n    def geometry(self, g): pass\n    def resizable(self, w=True, h=True): pass\n    def configure(self, **kw):\n        bg = kw.get('bg') or kw.get('background')\n        if bg: self._root.style.background = str(bg)\n    config = configure\n    def bind(self, seq, func):\n        s = str(seq)\n        def _handler(ev):\n            k = ev.key\n            km = {'ArrowUp':'Up','ArrowDown':'Down','ArrowLeft':'Left','ArrowRight':'Right',' ':'space','Enter':'Return','Escape':'Escape'}\n            ks = km.get(k, k)\n            if s in ('<Key>', '<KeyPress>') or s == f'<{ks}>' or s == f'<KeyPress-{ks}>' or s == ks:\n                func(_TkEvent(keysym=ks))\n        p = create_proxy(_handler); self._proxies.append(p); js.window.addEventListener('keydown', p)\n    def after(self, ms, func, *args):\n        p = create_proxy(lambda: func(*args)); self._proxies.append(p)\n        return int(js.window.setTimeout(p, max(1, int(ms))))\n    def after_cancel(self, tid): js.window.clearTimeout(int(tid))\n    def update(self): pass\n    def destroy(self): pass\n    def mainloop(self): pass\n\nclass _Widget:\n    def __init__(self, master, tag='div'):\n        self.master = master; self._el = js.document.createElement(tag)\n        parent = getattr(master, '_el', None) or getattr(master, '_root', None) or js.document.getElementById('tcxTkRoot')\n        parent.appendChild(self._el)\n    def pack(self, **kw): return self\n    def grid(self, **kw): return self\n    def place(self, x=0, y=0, **kw):\n        self._el.style.position = 'absolute'; self._el.style.left = f'{x}px'; self._el.style.top = f'{y}px'; return self\n    def destroy(self): self._el.remove()\n\nclass Frame(_Widget):\n    def __init__(self, master=None, bg=None, **kw):\n        super().__init__(master, 'div')\n        self._el.style.display = 'flex'; self._el.style.gap = '8px'; self._el.style.alignItems = 'center'\n        if bg: self._el.style.background = str(bg)\n\nclass Label(_Widget):\n    def __init__(self, master=None, text='', fg='#f1f5f9', bg='transparent', font=None, **kw):\n        super().__init__(master, 'div')\n        self._el.textContent = str(text); self._el.style.color = str(fg); self._el.style.padding = '4px 8px'\n        if bg != 'transparent': self._el.style.background = str(bg)\n        if isinstance(font, (tuple, list)) and len(font) >= 2: self._el.style.fontSize = f'{font[1]}px'\n    def config(self, **kw):\n        if 'text' in kw: self._el.textContent = str(kw['text'])\n        if 'fg' in kw: self._el.style.color = str(kw['fg'])\n    configure = config\n\nclass Button(_Widget):\n    def __init__(self, master=None, text='Button', command=None, fg='#fff', bg='#4f46e5', **kw):\n        super().__init__(master, 'button')\n        self._el.textContent = str(text); self._el.style.color = str(fg); self._el.style.background = str(bg)\n        self._el.style.border = 'none'; self._el.style.borderRadius = '8px'; self._el.style.padding = '8px 14px'; self._el.style.cursor = 'pointer'; self._el.style.fontWeight = '600'\n        if callable(command):\n            p = create_proxy(lambda ev: command()); self._p = p; self._el.addEventListener('click', p)\n    def config(self, **kw):\n        if 'text' in kw: self._el.textContent = str(kw['text'])\n    configure = config\n\nclass Entry(_Widget):\n    def __init__(self, master=None, **kw):\n        super().__init__(master, 'input')\n        self._el.style.padding = '6px 10px'; self._el.style.borderRadius = '6px'; self._el.style.border = '1px solid #334155'; self._el.style.background = '#0f172a'; self._el.style.color = '#fff'\n    def get(self): return str(self._el.value)\n    def delete(self, a, b=None): self._el.value = ''\n    def insert(self, idx, s): self._el.value = str(s)\n\nclass Canvas(_Widget):\n    def __init__(self, master=None, width=600, height=400, bg='#0b0e19', **kw):\n        super().__init__(master, 'canvas')\n        self._w, self._h, self._bg = int(width), int(height), str(bg)\n        self._el.width = self._w; self._el.height = self._h\n        self._el.style.maxWidth = '100%'; self._el.style.borderRadius = '10px'; self._el.style.border = '1px solid rgba(148,163,184,0.25)'\n        self._ctx = self._el.getContext('2d'); self._items = {}; self._order = []; self._next_id = 1; self._render()\n    def _add(self, kind, coords, opts):\n        iid = self._next_id; self._next_id += 1\n        self._items[iid] = {'kind': kind, 'coords': [float(c) for c in coords], 'opts': dict(opts)}\n        self._order.append(iid); self._render(); return iid\n    def create_rectangle(self, x1, y1, x2, y2, **kw): return self._add('rect', [x1,y1,x2,y2], kw)\n    def create_oval(self, x1, y1, x2, y2, **kw): return self._add('oval', [x1,y1,x2,y2], kw)\n    def create_line(self, *args, **kw):\n        coords = args[0] if len(args) == 1 and isinstance(args[0], (list, tuple)) else args\n        return self._add('line', coords, kw)\n    def create_polygon(self, *args, **kw):\n        coords = args[0] if len(args) == 1 and isinstance(args[0], (list, tuple)) else args\n        return self._add('poly', coords, kw)\n    def create_text(self, x, y, **kw): return self._add('text', [x,y], kw)\n    def move(self, iid, dx, dy):\n        it = self._items.get(iid)\n        if not it: return\n        c = it['coords']\n        for i in range(0, len(c), 2): c[i] += float(dx); c[i+1] += float(dy)\n        self._render()\n    def coords(self, iid, *new_coords):\n        it = self._items.get(iid)\n        if not it: return []\n        if not new_coords: return list(it['coords'])\n        flat = new_coords[0] if len(new_coords) == 1 and isinstance(new_coords[0], (list, tuple)) else new_coords\n        it['coords'] = [float(x) for x in flat]; self._render()\n    def itemconfig(self, iid, **kw):\n        it = self._items.get(iid)\n        if it: it['opts'].update(kw); self._render()\n    itemconfigure = itemconfig\n    def delete(self, target):\n        if target == 'all': self._items.clear(); self._order.clear()\n        else:\n            self._items.pop(target, None)\n            if target in self._order: self._order.remove(target)\n        self._render()\n    def bbox(self, iid):\n        it = self._items.get(iid)\n        if not it: return (0,0,0,0)\n        c = it['coords']\n        return (c[0], c[1], c[2], c[3]) if len(c) >= 4 else (c[0]-5, c[1]-5, c[0]+5, c[1]+5)\n    def find_all(self): return tuple(self._order)\n    def bind(self, seq, func):\n        if 'Button' in str(seq) or 'Motion' in str(seq):\n            ev_name = 'mousemove' if 'Motion' in str(seq) else 'mousedown'\n            def _h(e):\n                r = self._el.getBoundingClientRect(); sx = self._w / max(1, r.width); sy = self._h / max(1, r.height)\n                func(_TkEvent(x=(e.clientX - r.left)*sx, y=(e.clientY - r.top)*sy))\n            p = create_proxy(_h); self._p = p; self._el.addEventListener(ev_name, p)\n    def _render(self):\n        ctx = self._ctx; ctx.fillStyle = self._bg; ctx.fillRect(0, 0, self._w, self._h)\n        for iid in self._order:\n            it = self._items.get(iid)\n            if not it: continue\n            k, c, o = it['kind'], it['coords'], it['opts']\n            fill = o.get('fill', ''); outline = o.get('outline', ''); w = float(o.get('width', 1))\n            if k == 'rect' and len(c) >= 4:\n                x, y, rw, rh = min(c[0],c[2]), min(c[1],c[3]), abs(c[2]-c[0]), abs(c[3]-c[1])\n                if fill: ctx.fillStyle = str(fill); ctx.fillRect(x, y, rw, rh)\n                if outline: ctx.strokeStyle = str(outline); ctx.lineWidth = w; ctx.strokeRect(x, y, rw, rh)\n            elif k == 'oval' and len(c) >= 4:\n                cx, cy, rx, ry = (c[0]+c[2])/2, (c[1]+c[3])/2, max(0.5, abs(c[2]-c[0])/2), max(0.5, abs(c[3]-c[1])/2)\n                ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 6.283185)\n                if fill: ctx.fillStyle = str(fill); ctx.fill()\n                if outline: ctx.strokeStyle = str(outline); ctx.lineWidth = w; ctx.stroke()\n            elif k == 'line' and len(c) >= 4:\n                ctx.beginPath(); ctx.strokeStyle = str(fill or '#fff'); ctx.lineWidth = w; ctx.moveTo(c[0], c[1])\n                for i in range(2, len(c), 2): ctx.lineTo(c[i], c[i+1])\n                ctx.stroke()\n            elif k == 'poly' and len(c) >= 6:\n                ctx.beginPath(); ctx.moveTo(c[0], c[1])\n                for i in range(2, len(c), 2): ctx.lineTo(c[i], c[i+1])\n                ctx.closePath()\n                if fill: ctx.fillStyle = str(fill); ctx.fill()\n                if outline: ctx.strokeStyle = str(outline); ctx.lineWidth = w; ctx.stroke()\n            elif k == 'text' and len(c) >= 2:\n                f = o.get('font', ('Inter', 14)); sz = f[1] if isinstance(f, (tuple, list)) and len(f) > 1 else 14\n                ctx.fillStyle = str(fill or '#fff'); ctx.font = f'600 {sz}px Inter, sans-serif'\n                ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str(o.get('text', '')), c[0], c[1])\n";

  function isInteractiveBrowserPythonGame(code) {
    const src = String(code || '');
    return /^\s*(?:import|from)\s+(?:pygame(?:_ce)?|ursina|tkinter|Tkinter|customtkinter)\b/m.test(src);
  }

  function detectDesktopOnlyPython(code) {
    const src = String(code || '');
    // pygame, pygame_ce, ursina, tkinter, and turtle now run LIVE in TCX Browser Preview without PC Bridge!
    const libs = [
      { re: /^\s*(?:import|from)\s+(?:PyQt5|PyQt6|PySide2|PySide6|wx|kivy|panda3d)\b/m, name: 'Native C++ Desktop Framework', kind: 'Desktop Window App' },
      { re: /^\s*(?:import|from)\s+curses\b/m, name: 'curses', kind: 'Terminal TUI App' },
      { re: /^\s*(?:import|from)\s+(?:flask|fastapi|django|uvicorn|streamlit|gradio)\b/m, name: 'Web Server Framework', kind: 'Backend Server' },
      { re: /^\s*(?:import|from)\s+cv2\b/m, name: 'OpenCV (cv2)', kind: 'Desktop Computer Vision' }
    ];
    for (const item of libs) {
      if (item.re.test(src)) return item;
    }
    return null;
  }

  function buildBrowserPythonGamePreviewHtml(entryCode, entryFilename, allFilesMap) {
    const isUrsina = /^\s*(?:import|from)\s+ursina\b/m.test(String(entryCode || ''));
    const isTkinter = /^\s*(?:import|from)\s+(?:tkinter|Tkinter|customtkinter)\b/m.test(String(entryCode || ''));
    const safeFiles = {};
    for (const [k, v] of Object.entries(allFilesMap || {})) {
      if (/\.(?:py|txt|json|csv|md)$/i.test(k)) safeFiles[k] = String(v || '');
    }
    const cfgJson = JSON.stringify({
      entryCode: String(entryCode || ''),
      entryFilename: String(entryFilename || 'main.py'),
      files: safeFiles,
      isUrsina,
      isTkinter,
      pyodideUrls: CONFIG.PYODIDE_CDN_URLS,
      shims: {
        astHelper: TCX_PY_AST_HELPER,
        pygame: TCX_PY_PYGAME_SHIM,
        pygameCe: 'from pygame import *\n',
        ursina: TCX_PY_URSINA_SHIM,
        ursinaPrefabs: 'from ursina import FirstPersonController, EditorCamera\n',
        ursinaFpc: 'from ursina import FirstPersonController\n',
        ursinaShaders: 'lit_with_shadows_shader = None\nbasic_lighting_shader = None\n',
        tkinter: TCX_PY_TKINTER_SHIM,
        customtkinter: 'from tkinter import *\nCTk = Tk\nCTkLabel = Label\nCTkButton = Button\nCTkFrame = Frame\nCTkEntry = Entry\nCTkCanvas = Canvas\n',
        bootstrap: 'import sys, os, js\nif "/home/pyodide" not in sys.path: sys.path.insert(0, "/home/pyodide")\nos.chdir("/home/pyodide")\nasync def __tcx_yield__():\n    await js.window._tcxNextFrame()\n'
      }
    }).replace(/<\//g, '<\\/');

    const threeScript = '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no" />
  <title>TCX Python Live Game Runtime</title>
  ${buildPreviewHookScript()}
  ${threeScript}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #070b14; color: #f1f5f9; font-family: Inter, system-ui, sans-serif; display: flex; flex-direction: column; }
    #tcxTopHud { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 12px; background: rgba(15, 23, 42, 0.92); border-bottom: 1px solid rgba(129, 140, 248, 0.25); font-size: 12px; flex-shrink: 0; z-index: 30; }
    #tcxGameTitle { font-weight: 700; color: #e2e8f0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .hud-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .badge { font-family: monospace; font-size: 10.5px; padding: 2px 7px; border-radius: 999px; background: rgba(99, 102, 241, 0.22); color: #a5b4fc; border: 1px solid rgba(129,140,248,0.35); }
    #tcxStage { position: relative; flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #050810; }
    #tcxPyCanvas { display: block; max-width: 100%; max-height: 100%; background: #0b0e19; border-radius: 8px; box-shadow: 0 12px 40px rgba(0,0,0,0.65); outline: none; }
    #tcxThreeMount { position: absolute; inset: 0; display: none; }
    #tcxThreeMount canvas { width: 100% !important; height: 100% !important; display: block; }
    #tcxTkRoot { position: absolute; inset: 0; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 14px; overflow: auto; }
    #tcxHudLayer { position: absolute; inset: 0; pointer-events: none; z-index: 15; overflow: hidden; }
    .u3-hud-text { position: absolute; transform: translate(-50%, -50%); padding: 5px 10px; border-radius: 8px; font-weight: 700; white-space: pre-wrap; text-shadow: 0 2px 6px rgba(0,0,0,0.85); pointer-events: none; }
    .u3-hud-btn { position: absolute; transform: translate(-50%, -50%); padding: 9px 16px; border-radius: 9px; font-weight: 700; border: 1px solid rgba(255,255,255,0.25); cursor: pointer; pointer-events: auto; }
    #tcxLoader { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; background: rgba(7, 11, 20, 0.94); z-index: 40; padding: 20px; text-align: center; }
    .spin { width: 32px; height: 32px; border: 3px solid rgba(129,140,248,0.25); border-top-color: #38bdf8; border-radius: 50%; animation: sp 0.8s linear infinite; }
    @keyframes sp { to { transform: rotate(360deg); } }
    #tcxLoaderMsg { font-size: 13px; color: #cbd5e1; max-width: 360px; }
    #tcxTouchBar { position: absolute; bottom: 10px; left: 10px; right: 10px; display: flex; justify-content: space-between; align-items: flex-end; pointer-events: none; z-index: 25; opacity: 0.82; }
    .dpad { display: grid; grid-template-columns: repeat(3, 44px); grid-template-rows: repeat(2, 44px); gap: 5px; pointer-events: auto; }
    .tbtn { height: 44px; min-width: 44px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.22); background: rgba(15,23,42,0.72); color: #f8fafc; font-size: 14px; font-weight: 700; touch-action: none; cursor: pointer; }
    .tbtn:active { background: rgba(99,102,241,0.65); }
    .tact { display: flex; gap: 8px; pointer-events: auto; }
    .tbtn.wide { padding: 0 14px; font-size: 11px; letter-spacing: 0.06em; background: rgba(99,102,241,0.42); }
    @media (min-width: 900px) { #tcxTouchBar { opacity: 0.32; } #tcxTouchBar:hover { opacity: 0.92; } }
  </style>
</head>
<body>
  <div id="tcxTopHud">
    <span id="tcxGameTitle">${escapeHtml(entryFilename || 'main.py')}</span>
    <div class="hud-right">
      <span class="badge" id="tcxEngineBadge">${isUrsina ? 'PYTHON URSINA 3D (WebGL)' : isTkinter ? 'PYTHON TKINTER' : 'PYTHON PYGAME (Canvas)'}</span>
      <span class="badge" id="tcxFpsBadge">Loading...</span>
    </div>
  </div>
  <div id="tcxStage" tabindex="0">
    <canvas id="tcxPyCanvas" width="720" height="480" tabindex="0"></canvas>
    <div id="tcxThreeMount"></div>
    <div id="tcxTkRoot"></div>
    <div id="tcxHudLayer"></div>
    <div id="tcxLoader">
      <div class="spin"></div>
      <div id="tcxLoaderMsg">Starting In-Browser Python Game Engine (Pyodide WebAssembly)...</div>
    </div>
    <div id="tcxTouchBar">
      <div class="dpad">
        <div></div><button class="tbtn" data-key="ArrowUp" data-ukey="w">&#9650;</button><div></div>
        <button class="tbtn" data-key="ArrowLeft" data-ukey="a">&#9664;</button>
        <button class="tbtn" data-key="ArrowDown" data-ukey="s">&#9660;</button>
        <button class="tbtn" data-key="ArrowRight" data-ukey="d">&#9654;</button>
      </div>
      <div class="tact">
        <button class="tbtn wide" data-key="r" data-ukey="r">R</button>
        <button class="tbtn wide" data-key=" " data-ukey="space">ACTION</button>
      </div>
    </div>
  </div>
  <script>
    const CFG = ${cfgJson};
    const canvas = document.getElementById('tcxPyCanvas');
    const stage = document.getElementById('tcxStage');
    const loader = document.getElementById('tcxLoader');
    const loaderMsg = document.getElementById('tcxLoaderMsg');
    const fpsBadge = document.getElementById('tcxFpsBadge');

    if (CFG.isTkinter) canvas.style.display = 'none';
    if (CFG.isUrsina) {
      canvas.style.display = 'none';
      document.getElementById('tcxThreeMount').style.display = 'block';
    }

    // ---- Audio Synth Helper ----
    let audioCtx = null;
    window._tcxBeep = (freq = 440, dur = 0.06) => {
      try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.frequency.value = freq; g.gain.value = 0.08;
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + dur);
      } catch (_) {}
    };

    // ---- Input Queue & State (Pygame + Ursina + Touch) ----
    const pressedKeys = new Set();
    const eventQueue = [];
    window._tcxTargetFps = 60;
    window._tcxMouse = { x: 0, y: 0, dx: 0, dy: 0, left: false, middle: false, right: false };
    window._tcxUrsinaMouse = { nx: 0, ny: 0, vx: 0, vy: 0, left: false, right: false };
    let u3KeyCallback = null;

    function normUrsinaKey(k) {
      const m = { ArrowUp:'up arrow', ArrowDown:'down arrow', ArrowLeft:'left arrow', ArrowRight:'right arrow', ' ':'space', Enter:'enter', Escape:'escape', Shift:'shift', Control:'control' };
      return m[k] || String(k || '').toLowerCase();
    }
    window._tcxUrsinaKeyDown = (k) => {
      const lk = String(k || '').toLowerCase();
      const target = (lk === 'left shift' || lk === 'right shift') ? 'shift' : (lk === 'left control' || lk === 'right control') ? 'control' : lk;
      if (pressedKeys.has(target)) return true;
      for (const pk of pressedKeys) {
        const nk = normUrsinaKey(pk);
        if (nk === target || nk === lk) return true;
      }
      return false;
    };
    window._tcxGetPressedKeys = () => Array.from(pressedKeys);
    window._tcxDrainEvents = () => eventQueue.splice(0, eventQueue.length);
    window._tcxSetCanvasSize = (w, h) => {
      canvas.width = Math.max(1, w); canvas.height = Math.max(1, h);
    };

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
      pressedKeys.add(e.key);
      eventQueue.push({ type: 'keydown', key: e.key });
      if (u3KeyCallback) { try { u3KeyCallback(normUrsinaKey(e.key)); } catch (err) { console.error(err); } }
    });
    window.addEventListener('keyup', (e) => {
      pressedKeys.delete(e.key);
      eventQueue.push({ type: 'keyup', key: e.key });
    });

    function updateMouseCoords(e) {
      const rect = canvas.getBoundingClientRect();
      const sx = canvas.width / Math.max(1, rect.width);
      const sy = canvas.height / Math.max(1, rect.height);
      const nx = (e.clientX - rect.left) * sx;
      const ny = (e.clientY - rect.top) * sy;
      window._tcxMouse.dx += nx - window._tcxMouse.x;
      window._tcxMouse.dy += ny - window._tcxMouse.y;
      window._tcxMouse.x = nx; window._tcxMouse.y = ny;
      const sr = stage.getBoundingClientRect();
      const unx = ((e.clientX - sr.left) / Math.max(1, sr.width)) - 0.5;
      const uny = 0.5 - ((e.clientY - sr.top) / Math.max(1, sr.height));
      window._tcxUrsinaMouse.vx = unx - window._tcxUrsinaMouse.nx;
      window._tcxUrsinaMouse.vy = uny - window._tcxUrsinaMouse.ny;
      window._tcxUrsinaMouse.nx = unx; window._tcxUrsinaMouse.ny = uny;
    }
    stage.addEventListener('mousemove', (e) => {
      updateMouseCoords(e);
      eventQueue.push({ type: 'mousemove', x: window._tcxMouse.x, y: window._tcxMouse.y, dx: window._tcxMouse.dx, dy: window._tcxMouse.dy, down: window._tcxMouse.left });
    });
    stage.addEventListener('mousedown', (e) => {
      stage.focus();
      updateMouseCoords(e);
      if (e.button === 0) { window._tcxMouse.left = true; window._tcxUrsinaMouse.left = true; }
      if (e.button === 2) { window._tcxMouse.right = true; window._tcxUrsinaMouse.right = true; }
      eventQueue.push({ type: 'mousedown', x: window._tcxMouse.x, y: window._tcxMouse.y, button: e.button + 1 });
      if (u3KeyCallback) { try { u3KeyCallback(e.button === 2 ? 'right mouse down' : 'left mouse down'); } catch (_) {} }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) { window._tcxMouse.left = false; window._tcxUrsinaMouse.left = false; }
      if (e.button === 2) { window._tcxMouse.right = false; window._tcxUrsinaMouse.right = false; }
      eventQueue.push({ type: 'mouseup', x: window._tcxMouse.x, y: window._tcxMouse.y, button: e.button + 1 });
    });

    document.querySelectorAll('.tbtn[data-key]').forEach((btn) => {
      const k = btn.dataset.key;
      const uk = btn.dataset.ukey || k;
      const down = (e) => {
        e.preventDefault();
        pressedKeys.add(k); pressedKeys.add(uk);
        eventQueue.push({ type: 'keydown', key: k });
        if (u3KeyCallback) { try { u3KeyCallback(normUrsinaKey(k)); } catch (_) {} }
      };
      const up = (e) => {
        e.preventDefault();
        pressedKeys.delete(k); pressedKeys.delete(uk);
        eventQueue.push({ type: 'keyup', key: k });
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('pointercancel', up);
    });

    // ---- Three.js Backend for Python Ursina 3D ----
    let u3Scene = null, u3Camera = null, u3Renderer = null, u3NextId = 1, u3Nodes = new Map(), u3CamParentId = 0, u3LastT = 0;
    const u3TexCache = new Map();
    function getProceduralTexture(name) {
      if (!name) return null;
      const key = String(name).toLowerCase();
      if (u3TexCache.has(key)) return u3TexCache.get(key);
      const c = document.createElement('canvas'); c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      if (key.includes('grass')) {
        ctx.fillStyle = '#2e7d32'; ctx.fillRect(0,0,128,128);
        for (let i=0;i<320;i++) { ctx.fillStyle = i%2 ? '#388e3c' : '#1b5e20'; ctx.fillRect((i*37)%128, (i*53)%128, 4, 4); }
      } else if (key.includes('brick')) {
        ctx.fillStyle = '#7f2d22'; ctx.fillRect(0,0,128,128);
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
        for (let y=0;y<128;y+=32) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(128,y); ctx.stroke(); for (let x=(y%64===0?0:32);x<128;x+=64) { ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+32); ctx.stroke(); } }
      } else {
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0,0,128,128);
        ctx.strokeStyle = 'rgba(15,23,42,0.18)'; ctx.lineWidth = 4; ctx.strokeRect(2,2,124,124);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      u3TexCache.set(key, tex);
      return tex;
    }
    window._tcxU3NextId = () => u3NextId++;
    function syncU3ViewportSize() {
      if (!u3Renderer || !u3Camera) return;
      const mount = document.getElementById('tcxThreeMount');
      const w = (mount && mount.clientWidth) || (stage && stage.clientWidth) || window.innerWidth || 720;
      const h = (mount && mount.clientHeight) || (stage && stage.clientHeight) || window.innerHeight || 480;
      u3Camera.aspect = Math.max(1, w) / Math.max(1, h);
      u3Camera.updateProjectionMatrix();
      u3Renderer.setSize(Math.max(1, w), Math.max(1, h));
    }
    window._tcxU3Init = () => {
      if (u3Renderer) return;
      if (typeof window.THREE === 'undefined') {
        throw new Error('Three.js 3D WebGL library did not load. Check internet connection and refresh.');
      }
      const mount = document.getElementById('tcxThreeMount');
      const w = (mount && mount.clientWidth) || (stage && stage.clientWidth) || window.innerWidth || 720;
      const h = (mount && mount.clientHeight) || (stage && stage.clientHeight) || window.innerHeight || 480;
      u3Scene = new THREE.Scene();
      u3Scene.background = new THREE.Color(0x5fa8e8);
      u3Camera = new THREE.PerspectiveCamera(65, Math.max(1, w) / Math.max(1, h), 0.1, 1600);
      u3Renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      u3Renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      u3Renderer.setSize(Math.max(1, w), Math.max(1, h));
      mount.innerHTML = ''; mount.appendChild(u3Renderer.domElement);
      u3Scene.add(new THREE.HemisphereLight(0xeef6ff, 0x334155, 0.95));
      const dl = new THREE.DirectionalLight(0xffffff, 1.15); dl.position.set(24, 48, -28); u3Scene.add(dl);
      window.addEventListener('resize', syncU3ViewportSize);
    };
    const u3GeoCache = new Map();
    function getU3UnitGeometry(kind) {
      if (u3GeoCache.has(kind)) return u3GeoCache.get(kind);
      let geo;
      if (kind === 'sphere') geo = new THREE.SphereGeometry(0.5, 18, 14);
      else if (kind === 'plane') { geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2); }
      else if (kind === 'quad') geo = new THREE.PlaneGeometry(1, 1);
      else if (kind === 'cylinder') geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
      else if (kind === 'cone') geo = new THREE.ConeGeometry(0.5, 1, 16);
      else if (kind === 'circle') geo = new THREE.CircleGeometry(0.5, 18);
      else geo = new THREE.BoxGeometry(1, 1, 1);
      u3GeoCache.set(kind, geo);
      return geo;
    }
    window._tcxU3Create = (id, model, hex, alpha, texName, parentId, tsX = 1, tsY = 1) => {
      if (!u3Scene) window._tcxU3Init();
      if (!u3Scene) return;
      const m = String(model || '').toLowerCase();
      let obj;
      if (!m || m === 'none') {
        obj = new THREE.Group();
      } else {
        let kind = 'box';
        if (m.includes('sphere') || m.includes('ball')) kind = 'sphere';
        else if (m.includes('plane')) kind = 'plane';
        else if (m.includes('quad')) kind = 'quad';
        else if (m.includes('cylinder')) kind = 'cylinder';
        else if (m.includes('cone')) kind = 'cone';
        else if (m.includes('circle')) kind = 'circle';
        const geo = getU3UnitGeometry(kind);
        let tex = texName ? getProceduralTexture(texName) : null;
        if (tex && (tsX !== 1 || tsY !== 1)) {
          const tKey = String(texName).toLowerCase() + '_' + tsX + '_' + tsY;
          if (u3TexCache.has(tKey)) {
            tex = u3TexCache.get(tKey);
          } else {
            tex = tex.clone();
            tex.repeat.set(Math.max(1, tsX), Math.max(1, tsY));
            tex.needsUpdate = true;
            u3TexCache.set(tKey, tex);
          }
        }
        const mat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.62, metalness: 0.14, transparent: alpha < 0.99, opacity: alpha, side: THREE.DoubleSide, ...(tex ? { map: tex } : {}) });
        obj = new THREE.Mesh(geo, mat);
      }
      u3Nodes.set(id, obj);
      const parent = parentId && u3Nodes.has(parentId) ? u3Nodes.get(parentId) : u3Scene;
      if (parent) parent.add(obj);
    };
    window._tcxU3Update = (id, x, y, z, rx, ry, rz, sx, sy, sz, hex, alpha, vis) => {
      const obj = u3Nodes.get(id); if (!obj) return;
      obj.position.set(x, y, -z);
      obj.rotation.set(-rx * Math.PI / 180, -ry * Math.PI / 180, -rz * Math.PI / 180, 'YXZ');
      obj.scale.set(sx, sy, sz);
      obj.visible = Boolean(vis);
      if (obj.material) { obj.material.color.setHex(hex); obj.material.opacity = alpha; obj.material.transparent = alpha < 0.99; }
    };
    window._tcxU3Destroy = (id) => {
      const obj = u3Nodes.get(id); if (!obj) return;
      if (obj.parent) obj.parent.remove(obj);
      u3Nodes.delete(id);
    };
    window._tcxU3SetCamera = (x, y, z, rx, ry, rz, fov, parentId) => {
      if (!u3Camera) window._tcxU3Init();
      if (!u3Camera) return;
      if (parentId !== u3CamParentId) {
        u3CamParentId = parentId;
        const p = parentId && u3Nodes.has(parentId) ? u3Nodes.get(parentId) : u3Scene;
        if (p) p.add(u3Camera);
      }
      u3Camera.position.set(x, y, -z);
      u3Camera.rotation.set(-rx * Math.PI / 180, -ry * Math.PI / 180, -rz * Math.PI / 180, 'YXZ');
      if (fov && u3Camera.fov !== fov) { u3Camera.fov = fov; u3Camera.updateProjectionMatrix(); }
    };
    window._tcxU3CamLookAt = (x, y, z) => {
      if (u3Camera) u3Camera.lookAt(x, y, -z);
    };
    window._tcxU3SetSky = (hex) => {
      if (!u3Scene) window._tcxU3Init();
      if (u3Scene) u3Scene.background = new THREE.Color(hex);
    };
    window._tcxU3SetFog = (hex, density) => {
      if (!u3Scene) window._tcxU3Init();
      if (u3Scene) u3Scene.fog = density > 0 ? new THREE.FogExp2(hex, Math.min(0.08, density)) : null;
    };
    window._tcxU3StartLoop = (stepPy, keyPy) => {
      u3KeyCallback = keyPy;
      loader.style.display = 'none';
      syncU3ViewportSize();
      let fCount = 0, fLast = performance.now();
      u3LastT = performance.now();
      function frame(now) {
        requestAnimationFrame(frame);
        const dt = Math.min(0.05, Math.max(0.001, (now - u3LastT) / 1000));
        u3LastT = now;
        try { stepPy(dt); } catch (err) { console.error(String(err)); }
        if (u3Renderer && u3Scene && u3Camera) u3Renderer.render(u3Scene, u3Camera);
        fCount++;
        if (now - fLast >= 500) {
          fpsBadge.textContent = Math.round(fCount * 1000 / (now - fLast)) + ' FPS';
          fCount = 0; fLast = now;
        }
      }
      requestAnimationFrame(frame);
    };

    async function ensureThreeJsLoaded() {
      if (typeof window.THREE !== 'undefined') return true;
      const esmUrls = [
        'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.169.0/three.module.min.js',
        'https://esm.sh/three@0.169.0'
      ];
      for (const u of esmUrls) {
        try {
          const mod = await import(u);
          if (mod && mod.Scene && mod.WebGLRenderer) {
            window.THREE = mod;
            return true;
          }
        } catch (_) {}
      }
      const umdUrls = [
        'https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js',
        'https://unpkg.com/three@0.152.2/build/three.min.js'
      ];
      for (const u of umdUrls) {
        try {
          await new Promise((res, rej) => {
            const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = rej; document.head.appendChild(s);
          });
          if (typeof window.THREE !== 'undefined') return true;
        } catch (_) {}
      }
      return false;
    }

    function withTimeout(promise, ms, label) {
      let tid;
      const guarded = Promise.resolve(promise);
      guarded.catch(() => {});
      const timer = new Promise((_, rej) => {
        tid = setTimeout(() => rej(new Error(label + ' timed out after ' + Math.round(ms / 1000) + 's')), ms);
      });
      return Promise.race([guarded, timer]).finally(() => clearTimeout(tid));
    }

    function loadScriptWithTimeout(srcUrl, ms) {
      return withTimeout(new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = srcUrl;
        s.onload = res;
        s.onerror = () => rej(new Error('Failed to load ' + srcUrl));
        document.head.appendChild(s);
      }), ms, 'Script load');
    }

    function extractExternalImportsOnly(code) {
      const builtinAndShims = new Set([
        'ursina', 'pygame', 'pygame_ce', 'tkinter', 'Tkinter', 'customtkinter', 'turtle',
        'math', 'random', 'time', 'sys', 'os', 'json', 're', 'collections', 'itertools',
        'functools', 'dataclasses', 'typing', 'copy', 'statistics', 'datetime', 'pathlib',
        'io', 'string', 'enum', 'abc', 'heapq', 'bisect', 'operator', 'weakref', 'types',
        'asyncio', 'traceback', 'warnings', 'pprint', 'textwrap', 'uuid', 'hashlib', 'base64',
        'js', 'pyodide'
      ]);
      const extraLines = [];
      for (const rawLine of String(code || '').split(String.fromCharCode(10))) {
        const trimmed = rawLine.trim();
        const normLine = trimmed.split(String.fromCharCode(9)).join(' ');
        const m = normLine.match(/^(?:import|from) +([A-Za-z_][A-Za-z0-9_]*)/);
        if (m && !builtinAndShims.has(m[1])) {
          extraLines.push(trimmed);
        }
      }
      return extraLines.join(String.fromCharCode(10));
    }

    // ---- Load Pyodide & Launch Python Game Directly ----
    async function bootPythonGame() {
      let progressTicker = null;
      const startTickingLabel = (baseLabel) => {
        if (progressTicker) clearInterval(progressTicker);
        const t0 = performance.now();
        loaderMsg.textContent = baseLabel;
        progressTicker = setInterval(() => {
          const sec = Math.floor((performance.now() - t0) / 1000);
          loaderMsg.textContent = baseLabel + ' (' + sec + 's)';
        }, 1000);
      };
      const stopTickingLabel = () => {
        if (progressTicker) { clearInterval(progressTicker); progressTicker = null; }
      };

      try {
        if (CFG.isUrsina) {
          startTickingLabel('Loading Three.js 3D WebGL Engine for Ursina...');
          const threeOk = await withTimeout(ensureThreeJsLoaded(), 12000, 'Three.js WebGL CDN');
          if (!threeOk) throw new Error('Could not load Three.js WebGL engine from CDN.');
        }

        let activeIndexURL = '';
        let pyScriptLoaded = typeof window.loadPyodide === 'function';
        if (pyScriptLoaded && CFG.pyodideUrls && CFG.pyodideUrls.length > 0) {
          const firstUrl = CFG.pyodideUrls[0];
          activeIndexURL = firstUrl.slice(0, firstUrl.lastIndexOf('/') + 1);
        }
        for (let i = 0; i < CFG.pyodideUrls.length; i++) {
          if (pyScriptLoaded) break;
          const url = CFG.pyodideUrls[i];
          try {
            startTickingLabel(i === 0
              ? 'Starting In-Browser Python Game Engine (Pyodide)...'
              : 'Trying Backup Pyodide CDN Mirror...');
            await loadScriptWithTimeout(url, 15000);
            if (typeof window.loadPyodide === 'function') {
              pyScriptLoaded = true;
              activeIndexURL = url.slice(0, url.lastIndexOf('/') + 1);
              break;
            }
          } catch (_) {}
        }
        if (!pyScriptLoaded) {
          throw new Error('Could not load Pyodide WebAssembly script from CDN. Check internet connection and click Run again.');
        }

        startTickingLabel('Initializing Python 3.12 + Game Modules (1st run caches ~18 MB)...');
        const py = await window.loadPyodide(activeIndexURL ? { indexURL: activeIndexURL } : undefined);

        startTickingLabel('Mounting Game Modules (Ursina / Pygame / Tkinter)...');
        py.setStdout({ batched: (s) => console.log(s) });
        py.setStderr({ batched: (s) => console.error(s) });

        // Write workspace files into /home/pyodide (zero backslash escapes inside template literal!)
        const BSLASH = String.fromCharCode(92);
        for (const [rawPath, content] of Object.entries(CFG.files || {})) {
          let clean = String(rawPath || '').split(BSLASH).join('/');
          while (clean.startsWith('./') || clean.startsWith('/')) clean = clean.slice(clean.startsWith('./') ? 2 : 1);
          if (!clean || clean.includes('..')) continue;
          const parts = clean.split('/');
          let cur = '/home/pyodide';
          for (let i = 0; i < parts.length - 1; i++) { cur += '/' + parts[i]; try { py.FS.mkdir(cur); } catch (_) {} }
          py.FS.writeFile('/home/pyodide/' + clean, content, { encoding: 'utf8' });
        }

        // Install built-in zero-conversion game engines (pygame, pygame_ce, ursina, tkinter)
        py.FS.writeFile('/home/pyodide/pygame.py', CFG.shims.pygame, { encoding: 'utf8' });
        py.FS.writeFile('/home/pyodide/pygame_ce.py', CFG.shims.pygameCe, { encoding: 'utf8' });
        py.FS.writeFile('/home/pyodide/tkinter.py', CFG.shims.tkinter, { encoding: 'utf8' });
        py.FS.writeFile('/home/pyodide/customtkinter.py', CFG.shims.customtkinter, { encoding: 'utf8' });

        try { py.FS.mkdir('/home/pyodide/ursina'); } catch (_) {}
        try { py.FS.mkdir('/home/pyodide/ursina/prefabs'); } catch (_) {}
        try { py.FS.mkdir('/home/pyodide/ursina/shaders'); } catch (_) {}
        py.FS.writeFile('/home/pyodide/ursina/__init__.py', CFG.shims.ursina, { encoding: 'utf8' });
        py.FS.writeFile('/home/pyodide/ursina/prefabs/__init__.py', CFG.shims.ursinaPrefabs, { encoding: 'utf8' });
        py.FS.writeFile('/home/pyodide/ursina/prefabs/first_person_controller.py', CFG.shims.ursinaFpc, { encoding: 'utf8' });
        py.FS.writeFile('/home/pyodide/ursina/shaders/__init__.py', CFG.shims.ursinaShaders, { encoding: 'utf8' });

        const externalImports = extractExternalImportsOnly(CFG.entryCode);
        if (externalImports) {
          startTickingLabel('Loading Extra Python Packages...');
          try { await withTimeout(py.loadPackagesFromImports(externalImports), 15000, 'Python package load'); } catch (_) {}
        }

        // Non-blocking frame yielder tied to requestAnimationFrame
        let fCount = 0, fLast = performance.now();
        window._tcxNextFrame = () => new Promise((resolve) => {
          requestAnimationFrame((now) => {
            fCount++;
            if (now - fLast >= 500) {
              fpsBadge.textContent = Math.round(fCount * 1000 / (now - fLast)) + ' FPS';
              fCount = 0; fLast = now;
            }
            resolve();
          });
        });

        startTickingLabel('Building 3D Scene & Launching Game...');
        await py.runPythonAsync(CFG.shims.bootstrap + CFG.shims.astHelper);

        py.globals.set('__tcx_raw_src__', CFG.entryCode);
        const prepared = await py.runPythonAsync('_tcx_transform_sync_game_code(__tcx_raw_src__)');

        stopTickingLabel();
        loader.style.display = 'none';
        if (CFG.isTkinter) fpsBadge.textContent = 'LIVE UI';
        else if (!CFG.isUrsina) fpsBadge.textContent = '60 FPS';
        stage.focus();
        await py.runPythonAsync(prepared);
      } catch (err) {
        stopTickingLabel();
        const msg = err && err.message ? err.message : String(err);
        loader.style.display = 'flex';
        const spinEl = loader.querySelector('.spin');
        if (spinEl) spinEl.style.display = 'none';
        loaderMsg.style.color = '#fca5a5';
        loaderMsg.textContent = 'Python Runtime Error: ' + msg;
        console.error(msg);
      }
    }
    bootPythonGame();
  <\/script>
</body>
</html>`;
  }

  function buildBrowserLuaLovePreviewHtml(luaCode, filename = 'main.lua') {
    const cfgJson = JSON.stringify({
      code: String(luaCode || ''),
      filename: String(filename || 'main.lua')
    }).replace(/<\//g, '<\\/');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no" />
  <title>TCX Lua + LÖVE2D Browser Runtime</title>
  ${buildPreviewHookScript()}
  <script src="https://cdn.jsdelivr.net/npm/fengari-web@0.1.4/dist/fengari-web.js"><\/script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #070b14; color: #f1f5f9; font-family: Inter, system-ui, sans-serif; display: flex; flex-direction: column; }
    #top { display: flex; align-items: center; justify-content: space-between; padding: 6px 12px; background: rgba(15,23,42,0.92); border-bottom: 1px solid rgba(56,189,248,0.28); font-size: 12px; }
    .badge { font-family: monospace; font-size: 10.5px; padding: 2px 7px; border-radius: 999px; background: rgba(56,189,248,0.18); color: #7dd3fc; border: 1px solid rgba(56,189,248,0.35); }
    #stage { position: relative; flex: 1; display: flex; align-items: center; justify-content: center; background: #050810; overflow: hidden; }
    canvas { max-width: 100%; max-height: 100%; border-radius: 8px; box-shadow: 0 12px 36px rgba(0,0,0,0.65); background: #0b0e19; }
    #touch { position: absolute; bottom: 10px; left: 10px; right: 10px; display: flex; justify-content: space-between; pointer-events: none; opacity: 0.78; }
    .tgrp { display: flex; gap: 6px; pointer-events: auto; }
    .tbtn { min-width: 48px; height: 44px; padding: 0 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.22); background: rgba(15,23,42,0.75); color: #fff; font-weight: 700; touch-action: none; }
  </style>
</head>
<body>
  <div id="top">
    <strong id="loveTitle">${escapeHtml(filename)}</strong>
    <div><span class="badge">LUA 5.3 + LÖVE2D</span> <span class="badge" id="loveFps">60 FPS</span></div>
  </div>
  <div id="stage" tabindex="0">
    <canvas id="loveCanvas" width="720" height="480"></canvas>
    <div id="touch">
      <div class="tgrp">
        <button class="tbtn" data-k="left">&#9664;</button>
        <button class="tbtn" data-k="right">&#9654;</button>
      </div>
      <div class="tgrp">
        <button class="tbtn" data-k="space">ACTION</button>
      </div>
    </div>
  </div>
  <script>
    const CFG = ${cfgJson};
    const canvas = document.getElementById('loveCanvas');
    const ctx = canvas.getContext('2d');
    const downKeys = new Set();
    let bgCss = '#0b0e19', fgCss = '#ffffff', fps = 60, t0 = performance.now();
    const mouse = { x: 0, y: 0, down: false };

    function toCss(r, g, b, a) {
      const scale = (r <= 1 && g <= 1 && b <= 1) ? 255 : 1;
      const al = a === undefined ? 1 : (a > 1 ? a / 255 : a);
      return 'rgba(' + Math.round(r * scale) + ',' + Math.round(g * scale) + ',' + Math.round(b * scale) + ',' + al + ')';
    }
    function normLuaKey(k) {
      const m = { ArrowLeft:'left', ArrowRight:'right', ArrowUp:'up', ArrowDown:'down', ' ':'space', Enter:'return', Escape:'escape' };
      return m[k] || String(k || '').toLowerCase();
    }

    window._loveBridge = {
      log: (s) => console.log(s),
      setTitle: (t) => { document.getElementById('loveTitle').textContent = String(t); },
      setMode: (w, h) => { canvas.width = Math.max(1, Number(w)||720); canvas.height = Math.max(1, Number(h)||480); },
      getWidth: () => canvas.width,
      getHeight: () => canvas.height,
      setBg: (r,g,b,a) => { bgCss = toCss(r,g,b,a); },
      setColor: (r,g,b,a) => { fgCss = toCss(r,g,b,a); ctx.fillStyle = fgCss; ctx.strokeStyle = fgCss; },
      setLineWidth: (w) => { ctx.lineWidth = Number(w) || 1; },
      clear: () => { ctx.fillStyle = bgCss; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = fgCss; ctx.strokeStyle = fgCss; },
      rect: (mode, x, y, w, h) => { if (mode === 'line') ctx.strokeRect(x, y, w, h); else ctx.fillRect(x, y, w, h); },
      circle: (mode, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2); if (mode === 'line') ctx.stroke(); else ctx.fill(); },
      line: (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); },
      print: (txt, x, y) => { ctx.font = '600 18px Inter, monospace'; ctx.textBaseline = 'top'; ctx.fillText(String(txt), Number(x)||0, Number(y)||0); },
      push: () => ctx.save(),
      pop: () => ctx.restore(),
      translate: (x, y) => ctx.translate(x, y),
      rotate: (a) => ctx.rotate(a),
      scale: (sx, sy) => ctx.scale(sx, sy === undefined ? sx : sy),
      isDown: (k) => downKeys.has(String(k || '').toLowerCase()),
      mouseX: () => mouse.x,
      mouseY: () => mouse.y,
      mouseDown: () => mouse.down,
      getFPS: () => Math.round(fps),
      getTime: () => (performance.now() - t0) / 1000
    };

    const LOVE_PRELUDE = \`
      local js = require("js")
      local B = js.global._loveBridge
      function print(...)
        local parts = {}
        for i = 1, select("#", ...) do parts[i] = tostring(select(i, ...)) end
        B:log(table.concat(parts, "  "))
      end
      love = {
        window = {
          setTitle = function(t) B:setTitle(tostring(t)) end,
          setMode = function(w, h) B:setMode(w, h) end
        },
        graphics = {
          setBackgroundColor = function(r, g, b, a) B:setBg(r or 0, g or 0, b or 0, a) end,
          setColor = function(r, g, b, a) B:setColor(r or 1, g or 1, b or 1, a) end,
          setLineWidth = function(w) B:setLineWidth(w) end,
          rectangle = function(m, x, y, w, h) B:rect(m, x, y, w, h) end,
          circle = function(m, x, y, r) B:circle(m, x, y, r) end,
          line = function(x1, y1, x2, y2) B:line(x1, y1, x2, y2) end,
          print = function(t, x, y) B:print(tostring(t), x or 0, y or 0) end,
          printf = function(t, x, y) B:print(tostring(t), x or 0, y or 0) end,
          getWidth = function() return B:getWidth() end,
          getHeight = function() return B:getHeight() end,
          push = function() B:push() end,
          pop = function() B:pop() end,
          translate = function(x, y) B:translate(x, y) end,
          rotate = function(a) B:rotate(a) end,
          scale = function(sx, sy) B:scale(sx, sy) end
        },
        keyboard = {
          isDown = function(...)
            for i = 1, select("#", ...) do
              if B:isDown(tostring(select(i, ...))) then return true end
            end
            return false
          end
        },
        mouse = {
          getPosition = function() return B:mouseX(), B:mouseY() end,
          getX = function() return B:mouseX() end,
          getY = function() return B:mouseY() end,
          isDown = function() return B:mouseDown() end
        },
        math = {
          random = function(a, b)
            if a and b then return math.random(a, b)
            elseif a then return math.random(a)
            else return math.random() end
          end
        },
        timer = {
          getFPS = function() return B:getFPS() end,
          getTime = function() return B:getTime() end
        }
      }
    \`;

    try {
      fengari.load(LOVE_PRELUDE + String.fromCharCode(10) + CFG.code)();
      const callLove = (fnName, arg1) => {
        const runner = fengari.load('if love and type(love.' + fnName + ') == "function" then love.' + fnName + '(...) end');
        if (arg1 !== undefined) runner(arg1); else runner();
      };
      callLove('load');

      window.addEventListener('keydown', (e) => {
        const lk = normLuaKey(e.key);
        if (['left','right','up','down','space'].includes(lk)) e.preventDefault();
        downKeys.add(lk);
        try { callLove('keypressed', lk); } catch (err) { console.error(String(err)); }
      });
      window.addEventListener('keyup', (e) => {
        const lk = normLuaKey(e.key);
        downKeys.delete(lk);
        try { callLove('keyreleased', lk); } catch (err) { console.error(String(err)); }
      });
      document.querySelectorAll('.tbtn[data-k]').forEach((b) => {
        const lk = b.dataset.k;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); downKeys.add(lk); try { callLove('keypressed', lk); } catch (_) {} });
        const rel = () => { downKeys.delete(lk); try { callLove('keyreleased', lk); } catch (_) {} };
        b.addEventListener('pointerup', rel); b.addEventListener('pointerleave', rel); b.addEventListener('pointercancel', rel);
      });
      canvas.addEventListener('mousemove', (e) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = (e.clientX - r.left) * (canvas.width / Math.max(1, r.width));
        mouse.y = (e.clientY - r.top) * (canvas.height / Math.max(1, r.height));
      });
      canvas.addEventListener('mousedown', () => { mouse.down = true; });
      window.addEventListener('mouseup', () => { mouse.down = false; });

      let last = performance.now();
      function loop(now) {
        requestAnimationFrame(loop);
        const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
        last = now; fps = fps * 0.9 + (1 / dt) * 0.1;
        document.getElementById('loveFps').textContent = Math.round(fps) + ' FPS';
        try {
          callLove('update', dt);
          window._loveBridge.clear();
          callLove('draw');
        } catch (err) {
          console.error(String(err));
        }
      }
      requestAnimationFrame(loop);
    } catch (err) {
      console.error('Lua Error: ' + (err && err.message ? err.message : String(err)));
    }
  <\/script>
</body>
</html>`;
  }

  function showDesktopPythonHelper(info, filename) {
    const safeFile = escapeHtml(filename || 'main.py');
    const safeLib = escapeHtml(info.name);
    const safeKind = escapeHtml(info.kind);

    // 1. Log crisp, non-cryptic explanation + 1-click action card in Console
    appendConsoleLog(
      'warn',
      `${filename || 'main.py'} uses "${info.name}" (${info.kind}), which requires native PC Python (browsers run Pyodide WebAssembly without desktop windows).`
    );
    const card = document.createElement('div');
    card.className = 'console-action-card';
    card.innerHTML = `
      <strong>${safeFile} needs Desktop Python (${safeLib}) — or play it right now in Web Preview!</strong>
      <p>Click <strong>Convert to Playable Browser App</strong> to turn this exact ${safeKind} into a live 60 FPS HTML5 app that runs right here on PC &amp; Android, or connect PC Bridge / download <code>${safeFile}</code> for local PC Python.</p>
      <div class="console-action-btns">
        <button type="button" class="mini-btn primary py-convert-web">⚡ Convert to Playable Browser App</button>
        <button type="button" class="mini-btn py-dl-script">↓ Download ${safeFile}</button>
        <button type="button" class="mini-btn py-open-bridge">Connect PC Bridge</button>
      </div>
    `;
    card.querySelector('.py-convert-web').addEventListener('click', () => triggerConvertPythonToWeb(filename));
    card.querySelector('.py-dl-script').addEventListener('click', () => {
      downloadFile(filename || 'main.py', dom.wbCodeEditor.value || '', 'text/x-python;charset=utf-8');
      showToast(`Downloaded ${filename || 'main.py'}`);
    });
    card.querySelector('.py-open-bridge').addEventListener('click', () => openSettingsModal('bridge'));
    dom.wbConsoleLogs.appendChild(card);
    dom.wbConsoleLogs.scrollTop = dom.wbConsoleLogs.scrollHeight;

    // 2. Also show a clean interactive launch card in Preview so the user immediately sees what happened!
    const previewHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { min-height: 100vh; display: grid; place-items: center; padding: 20px; background: #0b0e19; color: #f1f5f9; font-family: Inter, system-ui, sans-serif; }
  .box { width: 100%; max-width: 480px; background: #121728; border: 1px solid rgba(129,140,248,0.34); border-radius: 16px; padding: 22px; box-shadow: 0 20px 50px rgba(0,0,0,0.45); }
  .pill { display: inline-block; font-family: monospace; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; background: rgba(99,102,241,0.2); color: #a5b4fc; margin-bottom: 10px; }
  h2 { font-size: 18px; margin-bottom: 8px; }
  p { font-size: 13.5px; color: #94a3b8; line-height: 1.55; margin-bottom: 16px; }
  code { font-family: monospace; color: #e2e8f0; background: #070911; padding: 2px 6px; border-radius: 5px; }
  .btns { display: flex; flex-direction: column; gap: 8px; }
  button { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid rgba(148,163,184,0.25); background: #181f36; color: #f1f5f9; font-size: 13.5px; font-weight: 600; cursor: pointer; }
  button.primary { background: linear-gradient(135deg,#6366f1,#3b82f6,#06b6d4); border: none; color: #fff; }
  button:active { transform: scale(0.98); }
</style>
</head>
<body>
  <div class="box">
    <span class="pill">DESKTOP PYTHON LIBRARY: ${safeLib}</span>
    <h2>${safeFile} can&rsquo;t open a desktop window inside a browser</h2>
    <p><code>${safeLib}</code> (${safeKind}) requires native PC Python — web browsers run Python in WebAssembly (Pyodide) without SDL2/Tkinter desktop windows. Pick how you want to run it:</p>
    <div class="btns">
      <button class="primary" onclick="parent.postMessage({source:'tcx-py-action',action:'convert-web'},'*')">⚡ Play Now — Auto-Convert to Live Browser Game / Web App</button>
      <button onclick="parent.postMessage({source:'tcx-py-action',action:'download-py'},'*')">↓ Download ${safeFile} to run on Windows PC (python ${safeFile})</button>
      <button onclick="parent.postMessage({source:'tcx-py-action',action:'open-bridge'},'*')">Connect PC Bridge (Run Native Desktop Python from TCX AI)</button>
    </div>
  </div>
</body>
</html>`;
    dom.wbPreviewFrame.removeAttribute('src');
    dom.wbPreviewFrame.srcdoc = previewHtml;
    switchWorkbenchTab('preview');
    if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('preview');
  }

  function triggerConvertPythonToWeb(filename) {
    const fname = filename || state.activeFile || 'main.py';
    const pyCode = state.projectFiles[fname] || dom.wbCodeEditor.value || '';
    const is3DPy = /(?:ursina|panda3d|opengl|pyopengl|3d|camera|perspective|mesh|shader)/i.test(pyCode);
    const engineHint = is3DPy
      ? `Use HTML5 + Three.js (\`import * as THREE from 'three';\` in \`<script type="module" src="app.js"></script>\`) with 100% procedural 3D meshes (zero external textures/models), chase camera, HUD, keyboard controls (WASD/Arrows), AND on-screen Android touch buttons.`
      : `Use clean HTML5 Canvas / CSS / JS with keyboard + mouse + Android touch controls and zero external dependencies.`;

    const prompt =
      `Convert ONLY this Python file (\`${fname}\`) into a brand-new, complete, 100% playable Browser Web App. ` +
      `Ignore any other files or older ZIPs. ${engineHint} ` +
      `Output ONLY \`\`\`html:index.html, \`\`\`css:styles.css, and \`\`\`js:app.js (do NOT output Python or shell commands).\n\n` +
      `\`\`\`python:${fname}\n${pyCode}\n\`\`\``;

    const cleanName = fname.replace(/\.py$/i, '').replace(/[_-]+/g, ' ').trim() || 'Browser Game';
    if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('chat');
    sendMessage(prompt, 'chat', {
      isolatedContext: true,
      targetProjectName: `${cleanName} (Web)`
    });
  }

  function syncProjectFilesToPyodide(py) {
    const rootDir = '/home/pyodide';
    const syncedModules = [];
    for (const [rawPath, content] of Object.entries(state.projectFiles)) {
      const cleanPath = String(rawPath || '').replace(/\\/g, '/').replace(/^\.?\/+/, '');
      if (!cleanPath || cleanPath.includes('..')) continue;
      const fullPath = `${rootDir}/${cleanPath}`;
      const parts = cleanPath.split('/');
      if (parts.length > 1) {
        let cur = rootDir;
        for (let i = 0; i < parts.length - 1; i++) {
          cur += '/' + parts[i];
          try { py.FS.mkdir(cur); } catch (_) {}
        }
      }
      try {
        py.FS.writeFile(fullPath, String(content || ''), { encoding: 'utf8' });
        if (cleanPath.endsWith('.py')) {
          syncedModules.push(cleanPath.replace(/\.py$/i, '').replace(/\//g, '.'));
        }
      } catch (_) {}
    }
    return syncedModules;
  }

  function getPyodideTurtleShimCode() {
    return `
import math, json

_tcx_turtle_cmds = []
_tcx_turtle_bg = "#0b0e19"

class Screen:
    def bgcolor(self, c):
        global _tcx_turtle_bg
        _tcx_turtle_bg = str(c)
    def title(self, *a, **kw): pass
    def setup(self, *a, **kw): pass
    def tracer(self, *a, **kw): pass
    def update(self, *a, **kw): pass
    def exitonclick(self, *a, **kw): pass
    def mainloop(self, *a, **kw): pass
    def listen(self, *a, **kw): pass
    def onkey(self, *a, **kw): pass
    def onkeypress(self, *a, **kw): pass

class Turtle:
    def __init__(self):
        self.x = 0.0
        self.y = 0.0
        self.angle = 0.0
        self.pen = True
        self._pencolor = "#38bdf8"
        self._fillcolor = "#6366f1"
        self._size = 2
        self._filling = False
        self._poly = []
    def speed(self, *a): pass
    def hideturtle(self): pass
    def ht(self): pass
    def showturtle(self): pass
    def st(self): pass
    def shape(self, *a): pass
    def penup(self): self.pen = False
    def pu(self): self.pen = False
    def up(self): self.pen = False
    def pendown(self): self.pen = True
    def pd(self): self.pen = True
    def down(self): self.pen = True
    def pensize(self, w): self._size = float(w)
    def width(self, w): self._size = float(w)
    def pencolor(self, c): self._pencolor = str(c)
    def fillcolor(self, c): self._fillcolor = str(c)
    def color(self, c1, c2=None):
        self._pencolor = str(c1)
        self._fillcolor = str(c2 if c2 is not None else c1)
    def begin_fill(self):
        self._filling = True
        self._poly = [(self.x, self.y)]
    def end_fill(self):
        if self._filling and len(self._poly) >= 3:
            _tcx_turtle_cmds.append({"t": "poly", "pts": self._poly, "fill": self._fillcolor, "stroke": self._pencolor, "w": self._size})
        self._filling = False
        self._poly = []
    def goto(self, x, y=None):
        if y is None and isinstance(x, (tuple, list)):
            x, y = x[0], x[1]
        nx, ny = float(x), float(y)
        if self.pen:
            _tcx_turtle_cmds.append({"t": "line", "x1": self.x, "y1": self.y, "x2": nx, "y2": ny, "c": self._pencolor, "w": self._size})
        self.x, self.y = nx, ny
        if self._filling:
            self._poly.append((self.x, self.y))
    setpos = goto
    setposition = goto
    def home(self):
        self.goto(0, 0)
        self.angle = 0.0
    def forward(self, d):
        rad = math.radians(self.angle)
        self.goto(self.x + float(d) * math.cos(rad), self.y + float(d) * math.sin(rad))
    fd = forward
    def backward(self, d): self.forward(-float(d))
    bk = backward
    back = backward
    def left(self, a): self.angle = (self.angle + float(a)) % 360.0
    lt = left
    def right(self, a): self.angle = (self.angle - float(a)) % 360.0
    rt = right
    def setheading(self, a): self.angle = float(a) % 360.0
    seth = setheading
    def circle(self, radius, extent=360, steps=48):
        r = float(radius)
        ext = float(extent)
        n = max(8, int(steps or 48))
        step_angle = ext / n
        step_len = 2 * math.pi * abs(r) * (abs(ext) / 360.0) / n
        turn = step_angle if r >= 0 else -step_angle
        for _ in range(n):
            self.forward(step_len)
            self.left(turn)
    def dot(self, size=5, color=None):
        _tcx_turtle_cmds.append({"t": "dot", "x": self.x, "y": self.y, "r": float(size)/2.0, "c": str(color or self._pencolor)})
    def write(self, arg, move=False, align="left", font=("Arial", 12, "normal")):
        _tcx_turtle_cmds.append({"t": "text", "x": self.x, "y": self.y, "s": str(arg), "c": self._pencolor, "align": str(align), "sz": int(font[1]) if isinstance(font, (tuple, list)) and len(font) > 1 else 14})
    def pos(self): return (self.x, self.y)
    position = pos
    def xcor(self): return self.x
    def ycor(self): return self.y
    def heading(self): return self.angle

_default_turtle = Turtle()
_default_screen = Screen()
for _name in ["forward","fd","backward","bk","back","left","lt","right","rt","goto","setpos","setposition","home","penup","pu","up","pendown","pd","down","pensize","width","color","pencolor","fillcolor","begin_fill","end_fill","circle","dot","write","speed","hideturtle","ht","showturtle","st","shape","setheading","seth","pos","position","xcor","ycor","heading"]:
    globals()[_name] = getattr(_default_turtle, _name)
bgcolor = _default_screen.bgcolor
title = _default_screen.title
setup = _default_screen.setup
done = _default_screen.mainloop
mainloop = _default_screen.mainloop
exitonclick = _default_screen.exitonclick
def _tcx_export_turtle():
    return json.dumps({"bg": _tcx_turtle_bg, "cmds": _tcx_turtle_cmds})
`;
  }

  function renderPythonVisualOutputInPreview(kind, payload) {
    let html = '';
    if (kind === 'plots') {
      const imgs = payload.map((b64, i) => `<figure style="margin:0 0 16px;text-align:center;"><img src="data:image/png;base64,${b64}" style="max-width:100%;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:#fff;" alt="Plot ${i + 1}" /></figure>`).join('');
      html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><style>body{margin:0;padding:18px;background:#0b0e19;color:#f1f5f9;font-family:Inter,sans-serif;}</style></head><body><h3 style="margin:0 0 12px;font-size:14px;color:#94a3b8;">Python Matplotlib Output</h3>${imgs}</body></html>`;
    } else if (kind === 'turtle') {
      html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:${escapeHtml(payload.bg || '#0b0e19')};overflow:hidden;}canvas{max-width:100%;max-height:100vh;}</style></head><body><canvas id="c" width="720" height="540"></canvas><script>
        const data = ${JSON.stringify(payload)};
        const c = document.getElementById('c'), ctx = c.getContext('2d');
        ctx.fillStyle = data.bg || '#0b0e19'; ctx.fillRect(0,0,c.width,c.height);
        const cx = c.width/2, cy = c.height/2;
        for (const cmd of (data.cmds || [])) {
          if (cmd.t === 'line') {
            ctx.beginPath(); ctx.strokeStyle = cmd.c; ctx.lineWidth = cmd.w; ctx.lineCap = 'round';
            ctx.moveTo(cx + cmd.x1, cy - cmd.y1); ctx.lineTo(cx + cmd.x2, cy - cmd.y2); ctx.stroke();
          } else if (cmd.t === 'poly' && cmd.pts.length >= 3) {
            ctx.beginPath(); ctx.fillStyle = cmd.fill; ctx.strokeStyle = cmd.stroke; ctx.lineWidth = cmd.w;
            ctx.moveTo(cx + cmd.pts[0][0], cy - cmd.pts[0][1]);
            for (let i=1;i<cmd.pts.length;i++) ctx.lineTo(cx + cmd.pts[i][0], cy - cmd.pts[i][1]);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          } else if (cmd.t === 'dot') {
            ctx.beginPath(); ctx.fillStyle = cmd.c; ctx.arc(cx + cmd.x, cy - cmd.y, cmd.r, 0, Math.PI*2); ctx.fill();
          } else if (cmd.t === 'text') {
            ctx.fillStyle = cmd.c; ctx.font = (cmd.sz || 14) + 'px Inter,sans-serif'; ctx.textAlign = cmd.align || 'left';
            ctx.fillText(cmd.s, cx + cmd.x, cy - cmd.y);
          }
        }
      <\/script></body></html>`;
    }
    if (html) {
      dom.wbPreviewFrame.removeAttribute('src');
      dom.wbPreviewFrame.srcdoc = html;
      switchWorkbenchTab('preview');
      if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('preview');
    }
  }

  async function runWorkbenchCode() {
    const lang = (dom.wbLangSelect?.value || detectLangFromFilename(state.activeFile) || 'html').toLowerCase();
    const code = dom.wbCodeEditor.value || '';

    // Keep projectFiles in sync with editor before running
    if (state.activeFile) {
      state.projectFiles[state.activeFile] = code;
      saveProjectLocal();
    }

    // HTML / CSS / React JSX/TSX / ANY JS module inside a web project with index.html -> Instant Live Preview!
    const hasWebHtmlEntry = Boolean(state.projectFiles['index.html'] || Object.keys(state.projectFiles).some((k) => /\.html?$/i.test(k)));
    const activeJsInWebProject = lang === 'javascript' && hasWebHtmlEntry;

    if (lang === 'html' || lang === 'css' || lang === 'jsx' || activeJsInWebProject) {
      clearWorkbenchConsole();
      hidePreviewRuntimeError();
      const preAudit = auditProjectFiles(state.projectFiles);
      if (preAudit.length > 0) {
        preAudit.forEach((msg) => appendConsoleLog('warn', `[Pre-Run Audit] ${msg}`));
        const firstSyntax = preAudit.find((m) => /SyntaxError|missing from project/i.test(m));
        if (firstSyntax) showPreviewRuntimeError(firstSyntax);
      }
      if (!/^https?:\/\//i.test((dom.wbPreviewUrlInput?.value || '').trim())) {
        dom.wbPreviewUrlInput.value = 'preview://project';
      }
      renderHtmlPreviewFast();
      return;
    }

    // Non-HTML runners output directly to Console
    switchWorkbenchTab('console');
    if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('console');
    clearWorkbenchConsole();

    if (lang === 'json') {
      try {
        const parsed = JSON.parse(code);
        appendConsoleLog('stdout', JSON.stringify(parsed, null, 2));
        appendConsoleLog('system', 'Valid JSON');
      } catch (err) {
        appendConsoleLog('error', `JSON Syntax Error: ${err.message}`);
      }
      return;
    }

    if (lang === 'lua') {
      clearWorkbenchConsole();
      hidePreviewRuntimeError();
      const luaHtml = buildBrowserLuaLovePreviewHtml(code, state.activeFile || 'main.lua');
      dom.wbPreviewFrame.removeAttribute('src');
      dom.wbPreviewFrame.srcdoc = luaHtml;
      switchWorkbenchTab('preview');
      if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('preview');
      appendConsoleLog('system', `Running ${state.activeFile || 'main.lua'} live in browser (Lua 5.3 + LÖVE2D Engine — zero PC Bridge needed!)`);
      return;
    }

    if (lang === 'gdscript' || lang === 'csharp' || lang === 'renpy') {
      const labelMap = {
        gdscript: 'Godot 4 GDScript (.gd) — open this script in Godot Engine (free, exports to Windows/Android/HTML5 Web)',
        csharp: 'Unity C# (.cs) — attach this script inside Unity Editor (exports to PC/Mobile/WebGL)',
        renpy: 'Ren\'Py Visual Novel (.rpy) — drop into a Ren\'Py project game/ folder (exports to PC/Android/HTML5)'
      };
      appendConsoleLog('system', labelMap[lang]);
      appendConsoleLog('stdout', `Saved ${state.activeFile || 'script'} cleanly. Ask TCX AI to build an instant playable browser version in HTML5/Phaser/Three.js, Python Pygame/Ursina, or Lua LÖVE2D anytime!`);
      return;
    }

    if (lang === 'python') {
      const isBrowserGame = isInteractiveBrowserPythonGame(code);
      if (!state.bridge.connected && !isBrowserGame) {
        await checkBridgeHealth(true);
      }
      // Run interactive Python games (Pygame, Ursina 3D, Tkinter) DIRECTLY IN BROWSER PREVIEW by default when PC Bridge is off!
      if (state.bridge.connected && !isBrowserGame) {
        appendConsoleLog('system', `Running ${state.activeFile || 'script.py'} on PC Python...`);
        try {
          await saveSingleFile(state.activeFile, true);
          await executeViaBridge({ lang: 'python', code, filename: state.activeFile });
        } catch (err) {
          appendConsoleLog('error', err.message);
        }
      } else if (isBrowserGame && !state.bridge.connected) {
        hidePreviewRuntimeError();
        const pyHtml = buildBrowserPythonGamePreviewHtml(code, state.activeFile || 'main.py', state.projectFiles);
        dom.wbPreviewFrame.removeAttribute('src');
        dom.wbPreviewFrame.srcdoc = pyHtml;
        switchWorkbenchTab('preview');
        if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('preview');
        appendConsoleLog('system', `Launching ${state.activeFile || 'main.py'} directly in TCX In-Browser Python Game Runtime (Zero conversion, Zero PC Bridge)!`);
        return;
      } else if (state.bridge.connected && isBrowserGame) {
        appendConsoleLog('system', `Running ${state.activeFile || 'main.py'} on native PC Python (PC Bridge connected)...`);
        try {
          await saveSingleFile(state.activeFile, true);
          await executeViaBridge({ lang: 'python', code, filename: state.activeFile });
        } catch (err) {
          appendConsoleLog('warn', `PC Bridge error (${err.message}) — falling back to TCX In-Browser Python Game Runtime!`);
          const pyHtml = buildBrowserPythonGamePreviewHtml(code, state.activeFile || 'main.py', state.projectFiles);
          dom.wbPreviewFrame.removeAttribute('src');
          dom.wbPreviewFrame.srcdoc = pyHtml;
          switchWorkbenchTab('preview');
        }
        return;
      } else {
        // Check for truly server/native-C Python libraries (Flask, FastAPI, OpenCV, PyQt)
        const desktopOnly = detectDesktopOnlyPython(code);
        if (desktopOnly) {
          showDesktopPythonHelper(desktopOnly, state.activeFile || 'main.py');
          return;
        }

        try {
          const py = await ensurePyodide();
          const syncedMods = syncProjectFilesToPyodide(py);

          // Inject browser turtle canvas shim if script uses turtle
          const usesTurtle = /^\s*(?:import|from)\s+turtle\b/m.test(code);
          if (usesTurtle && !state.projectFiles['turtle.py']) {
            py.FS.writeFile('/home/pyodide/turtle.py', getPyodideTurtleShimCode(), { encoding: 'utf8' });
            syncedMods.push('turtle');
          }

          // Auto-load scientific/data packages (numpy, pandas, matplotlib, scipy, sympy, pillow, etc.)
          try {
            const allPySrc = Object.entries(state.projectFiles)
              .filter(([k]) => /\.py$/i.test(k))
              .map(([, v]) => v)
              .join('\n') + '\n' + code;
            await py.loadPackagesFromImports(allPySrc);
          } catch (_) {}

          // Configure sys.path, reload edited local modules, interactive input(), and Matplotlib plot capture
          window.__tcxPyInput = (promptText) => {
            const answer = window.prompt(String(promptText || 'Python input:'));
            if (answer === null) throw new Error('TCX_INPUT_CANCELLED');
            appendConsoleLog('system', `${promptText || ''}${answer}`);
            return answer;
          };
          py.globals.set('__tcx_synced_mods__', syncedMods);
          await py.runPythonAsync(`
import sys, os, builtins, js
if '/home/pyodide' not in sys.path:
    sys.path.insert(0, '/home/pyodide')
os.chdir('/home/pyodide')
for _m in list(__tcx_synced_mods__):
    if _m in sys.modules:
        del sys.modules[_m]
def _tcx_browser_input(prompt=""):
    try:
        return str(js.window.__tcxPyInput(str(prompt)))
    except Exception as _e:
        if 'TCX_INPUT_CANCELLED' in str(_e):
            raise KeyboardInterrupt('Input cancelled by user')
        raise
builtins.input = _tcx_browser_input
_tcx_mpl_plots = []
try:
    import matplotlib
    matplotlib.use('AGG')
    import matplotlib.pyplot as _plt
    import io as _io, base64 as _b64
    def _tcx_show(*args, **kwargs):
        _buf = _io.BytesIO()
        _plt.savefig(_buf, format='png', bbox_inches='tight', dpi=120)
        _tcx_mpl_plots.append(_b64.b64encode(_buf.getvalue()).decode('ascii'))
        _plt.close()
    _plt.show = _tcx_show
except Exception:
    pass
`);

          let outBuf = [];
          let errBuf = [];
          py.setStdout({ batched: (line) => outBuf.push(line) });
          py.setStderr({ batched: (line) => errBuf.push(line) });
          const t0 = performance.now();
          const result = await py.runPythonAsync(code);
          if (outBuf.length) appendConsoleLog('stdout', outBuf.join('\n'));
          if (errBuf.length) appendConsoleLog('stderr', errBuf.join('\n'));
          if (result !== undefined && result !== null && String(result) !== 'None') {
            appendConsoleLog('log', String(result));
          }

          // Render any Matplotlib plots or Turtle graphics directly in Preview!
          try {
            const plotsJson = await py.runPythonAsync('import json; json.dumps(_tcx_mpl_plots)');
            const plots = JSON.parse(plotsJson || '[]');
            if (Array.isArray(plots) && plots.length > 0) {
              renderPythonVisualOutputInPreview('plots', plots);
              appendConsoleLog('system', `Rendered ${plots.length} Matplotlib plot(s) in Preview tab.`);
            }
          } catch (_) {}

          if (usesTurtle) {
            try {
              const tJson = await py.runPythonAsync('import turtle; turtle._tcx_export_turtle()');
              const tData = JSON.parse(tJson || '{}');
              if (tData.cmds && tData.cmds.length > 0) {
                renderPythonVisualOutputInPreview('turtle', tData);
                appendConsoleLog('system', `Rendered ${tData.cmds.length} Turtle graphics command(s) in Preview tab.`);
              }
            } catch (_) {}
          }

          appendConsoleLog('system', `Python finished in ${Math.round(performance.now() - t0)}ms (In-Browser Pyodide)`);
        } catch (err) {
          const msg = err?.message || String(err);
          appendConsoleLog('error', msg);
          if (/ModuleNotFoundError/i.test(msg)) {
            appendConsoleLog('system', 'Tip: Pure-Python & Pyodide packages (numpy, pandas, matplotlib, scipy, sympy, pillow) work in browser. Desktop C-extension libraries require PC Bridge or converting to an HTML5 Web App.');
          }
        }
      }
      return;
    }

    if (lang === 'javascript') {
      if (state.bridge.connected && state.bridge.node) {
        appendConsoleLog('system', `Running ${state.activeFile || 'script.js'} with PC Node.js...`);
        try {
          await executeViaBridge({ lang: 'javascript', code });
        } catch (err) {
          appendConsoleLog('error', err.message);
        }
      } else {
        // Run standalone JS cleanly in isolated iframe (without overwriting project index.html!)
        const isMod = /^\s*(?:import|export)\s/m.test(code);
        const runnerHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8">${buildPreviewHookScript()}</head><body style="background:#09090b;color:#f4f4f5;font-family:monospace;padding:16px"><h3>JS Runner</h3><script${isMod ? ' type="module"' : ''}>\n${escapeInlineScript(code)}\n<\/script></body></html>`;
        dom.wbPreviewFrame.removeAttribute('src');
        dom.wbPreviewFrame.srcdoc = runnerHtml;
        appendConsoleLog('system', 'Executed JavaScript in sandbox.');
      }
      return;
    }

    // C++, C, Bash/Shell -> auto-check PC Bridge first
    if (['cpp', 'c', 'bash'].includes(lang)) {
      if (!state.bridge.connected) {
        await checkBridgeHealth(true);
      }
      if (!state.bridge.connected) {
        appendConsoleLog('error', `Running ${lang.toUpperCase()} requires PC Bridge. Start "python tcx_bridge.py" on your PC and click Connect in Settings → PC Bridge / NIM.`);
        return;
      }
      appendConsoleLog('system', `Compiling / running ${lang.toUpperCase()} on PC...`);
      try {
        await executeViaBridge({ lang, code });
      } catch (err) {
        appendConsoleLog('error', err.message);
      }
    }
  }

  async function runBrowserVirtualShell(rawCmd) {
    const cmd = String(rawCmd || '').trim();
    if (!cmd) return;

    // 1. Built-in clear / cls
    if (/^(?:clear|cls)$/i.test(cmd)) {
      clearWorkbenchConsole();
      return;
    }

    // 2. Built-in help
    if (/^help$/i.test(cmd)) {
      appendConsoleLog(
        'system',
        'Zero-Bridge Browser Terminal commands: ls, cat <file>, touch <file>, rm <file>, pwd, clear, python <file.py>, pip install <pkg> (Pyodide micropip), node <file.js>, or any JS expression.'
      );
      return;
    }

    // 3. pwd
    if (/^pwd$/i.test(cmd)) {
      appendConsoleLog('stdout', '/workspace (In-Browser Virtual Workspace)');
      return;
    }

    // 4. ls / dir
    if (/^(?:ls|dir)(?:\s+.*)?$/i.test(cmd)) {
      const files = Object.keys(state.projectFiles).sort();
      appendConsoleLog('stdout', files.length ? files.join('   ') : '(empty workspace)');
      return;
    }

    // 5. cat <file>
    const catMatch = cmd.match(/^cat\s+["']?([^"']+)["']?$/i);
    if (catMatch) {
      const f = catMatch[1];
      if (state.projectFiles[f] !== undefined) appendConsoleLog('stdout', state.projectFiles[f]);
      else appendConsoleLog('error', `cat: ${f}: No such file in workspace`);
      return;
    }

    // 6. touch <file>
    const touchMatch = cmd.match(/^touch\s+["']?([^"']+)["']?$/i);
    if (touchMatch) {
      const f = touchMatch[1].replace(/^\/+/, '');
      if (state.projectFiles[f] === undefined) {
        pushCheckpoint(`Create ${f}`);
        state.projectFiles[f] = '';
        saveProjectLocal();
        renderFileExplorer();
        renderWorkbenchFileTabs();
      }
      appendConsoleLog('system', `Created ${f}`);
      return;
    }

    // 7. rm <file>
    const rmMatch = cmd.match(/^rm\s+(?:-rf?\s+)?["']?([^"']+)["']?$/i);
    if (rmMatch) {
      const f = rmMatch[1];
      if (state.projectFiles[f] !== undefined) {
        pushCheckpoint(`Delete ${f}`);
        delete state.projectFiles[f];
        state.openTabs = state.openTabs.filter((t) => t !== f);
        if (state.activeFile === f) state.activeFile = Object.keys(state.projectFiles)[0] || '';
        saveProjectLocal();
        syncEditorFromActiveFile();
        renderFileExplorer();
        renderWorkbenchFileTabs();
        appendConsoleLog('system', `Removed ${f}`);
      } else {
        appendConsoleLog('error', `rm: ${f}: No such file`);
      }
      return;
    }

    // 8. python <file.py> or python --version
    if (/^python3?\s+(?:--version|-V)$/i.test(cmd)) {
      try {
        const py = await ensurePyodide();
        const ver = await py.runPythonAsync('import sys; sys.version');
        appendConsoleLog('stdout', `Python ${ver} (In-Browser Pyodide — Zero Bridge)`);
      } catch (err) {
        appendConsoleLog('error', err.message || String(err));
      }
      return;
    }

    const pyFileMatch = cmd.match(/^python3?\s+["']?([\w./-]+\.py)["']?/i);
    if (pyFileMatch) {
      const fname = pyFileMatch[1];
      if (state.projectFiles[fname] !== undefined) {
        openProjectFile(fname);
        await runWorkbenchCode();
      } else {
        appendConsoleLog('error', `File "${fname}" not found in workspace. Files: ${Object.keys(state.projectFiles).join(', ')}`);
      }
      return;
    }

    // 9. pip install <pkg...> -> Real In-Browser micropip install (with smart desktop-GUI detector!)
    const pipMatch = cmd.match(/^(?:python3?\s+-m\s+)?pip3?\s+install\s+(.+)$/i);
    if (pipMatch) {
      const pkgs = pipMatch[1].split(/\s+/).filter((p) => p && !p.startsWith('-'));
      const builtInGamePkgs = pkgs.filter((p) => /^(?:pygame|pygame-ce|ursina|tkinter|customtkinter|tk)$/i.test(p.split(/[=<>!]/)[0]));
      if (builtInGamePkgs.length > 0) {
        appendConsoleLog('stdout', `${builtInGamePkgs.join(', ')} is ALREADY BUILT-IN to TCX AI Browser Python Game Runtime! Just click ▶ Run on your .py game — zero pip install or PC Bridge needed.`);
        return;
      }
      const desktopPkgs = pkgs.filter((p) => /^(?:panda3d|kivy|pyqt5|pyqt6|pyside2|pyside6|wxpython|opencv-python|cv2)$/i.test(p.split(/[=<>!]/)[0]));
      if (desktopPkgs.length > 0) {
        showDesktopPythonHelper({ name: desktopPkgs.join(', '), kind: 'Desktop Python Package' }, state.activeFile || 'main.py');
        return;
      }
      try {
        const py = await ensurePyodide();
        appendConsoleLog('system', `Installing ${pkgs.join(', ')} in browser via Pyodide micropip (Zero Bridge)...`);
        await py.loadPackage('micropip');
        py.globals.set('__tcx_pip_pkgs__', pkgs);
        await py.runPythonAsync('import micropip\nawait micropip.install(list(__tcx_pip_pkgs__))');
        appendConsoleLog('stdout', `Successfully installed in browser: ${pkgs.join(', ')}`);
      } catch (err) {
        appendConsoleLog('error', `Browser pip install failed: ${err.message || err}`);
        appendConsoleLog('system', 'Note: Pure-Python wheels & Pyodide packages work without PC Bridge. Native C/desktop packages need PC Bridge or an HTML5 Web App.');
      }
      return;
    }

    // 10. node <file.js>
    const nodeMatch = cmd.match(/^node\s+["']?([\w./-]+\.m?js)["']?/i);
    if (nodeMatch) {
      const fname = nodeMatch[1];
      if (state.projectFiles[fname] !== undefined) {
        openProjectFile(fname);
        await runWorkbenchCode();
      } else {
        appendConsoleLog('error', `File "${fname}" not found in workspace.`);
      }
      return;
    }

    // 11. Fallback: evaluate JavaScript directly inside Live Preview iframe
    try {
      dom.wbPreviewFrame.contentWindow?.postMessage({ source: 'tcx-eval-js', code: cmd }, '*');
    } catch (err) {
      appendConsoleLog('error', err.message);
    }
  }

  async function runConsoleCommand(explicitCmd = null) {
    const cmd = (explicitCmd !== null ? String(explicitCmd) : (dom.wbTerminalInput?.value || '')).trim();
    if (!cmd) return;
    if (explicitCmd === null && dom.wbTerminalInput) dom.wbTerminalInput.value = '';

    // Auto-probe PC Bridge first if user just started python tcx_bridge.py in another window!
    if (!state.bridge.connected) {
      await checkBridgeHealth(true);
    }

    appendConsoleLog('system', `${state.bridge.connected ? '$' : '>'} ${cmd}`);

    if (state.bridge.connected) {
      try {
        await executeViaBridge({ command: cmd });
      } catch (err) {
        appendConsoleLog('error', err.message);
      }
    } else {
      await runBrowserVirtualShell(cmd);
    }
  }

  function appendConsoleLog(level, text) {
    state.consoleLogs.push({ level, text, time: new Date().toLocaleTimeString() });
    if (level === 'error' || level === 'stderr') {
      state.consoleErrorCount++;
      dom.consoleErrorCount.textContent = String(state.consoleErrorCount);
      dom.consoleErrorCount.classList.remove('hidden');
      logAppError('runtime', level === 'stderr' ? 'Python / Terminal Stderr' : 'Preview / Console Error', String(text || ''), {
        model: state.activeFile || 'workbench'
      });
    }
    renderConsoleLogs();
    dom.wbConsoleLogs.scrollTop = dom.wbConsoleLogs.scrollHeight;
  }

  function clearWorkbenchConsole() {
    state.consoleLogs = [];
    state.consoleErrorCount = 0;
    dom.consoleErrorCount.classList.add('hidden');
    hidePreviewRuntimeError();
    renderConsoleLogs();
  }

  function renderConsoleLogs() {
    dom.wbConsoleLogs.innerHTML = '';
    if (state.consoleLogs.length === 0) {
      dom.wbConsoleLogs.innerHTML = '<div class="console-empty">Ready. Run HTML/JS, Python (PC Python or in-browser Pyodide), or type commands below.</div>';
      return;
    }
    state.consoleLogs.forEach((entry) => {
      const row = document.createElement('div');
      row.className = `console-entry ${entry.level}`;
      row.textContent = `[${entry.time}] ${entry.level.toUpperCase()}: ${entry.text}`;
      dom.wbConsoleLogs.appendChild(row);
    });
  }

  /* ---- ZERO-DEPENDENCY IN-BROWSER ZIP EXPORTER FOR DEV MODE PROJECTS ---- */

  function createZipBlob(filesMap, binaryFilesMap = null) {
    const encoder = new TextEncoder();
    const crcTable = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[i] = c >>> 0;
    }
    const crc32 = (bytes) => {
      let c = 0xffffffff;
      for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    };

    // Valid DOS timestamp for unzip compatibility across Windows, Android, macOS, and Linux
    const now = new Date();
    const dosTime = ((now.getHours() & 0x1f) << 11) | ((now.getMinutes() & 0x3f) << 5) | ((now.getSeconds() >> 1) & 0x1f);
    const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) | (((now.getMonth() + 1) & 0x0f) << 5) | (now.getDate() & 0x1f);

    const combinedEntries = [];
    const seen = new Set();

    // Text/edited files take priority over binary placeholders
    for (const [rawName, content] of Object.entries(filesMap || {})) {
      const name = String(rawName || '').replace(/\\/g, '/').replace(/^\/+/, '');
      if (!name || name.endsWith('/') || seen.has(name)) continue;
      seen.add(name);
      const dataBytes = content instanceof Uint8Array ? content : encoder.encode(String(content ?? ''));
      combinedEntries.push([name, dataBytes]);
    }

    // Preserve untouched binary assets (images, icons, fonts) from uploaded ZIPs
    if (binaryFilesMap) {
      for (const [rawName, binBytes] of Object.entries(binaryFilesMap)) {
        const name = String(rawName || '').replace(/\\/g, '/').replace(/^\/+/, '');
        if (!name || name.endsWith('/') || seen.has(name) || !(binBytes instanceof Uint8Array)) continue;
        seen.add(name);
        combinedEntries.push([name, binBytes]);
      }
    }

    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const [name, dataBytes] of combinedEntries) {
      const nameBytes = encoder.encode(name);
      const crc = crc32(dataBytes);

      const lh = new ArrayBuffer(30);
      const lhv = new DataView(lh);
      lhv.setUint32(0, 0x04034b50, true);
      lhv.setUint16(4, 20, true);
      lhv.setUint16(6, 0x0800, true); // UTF-8 filename flag
      lhv.setUint16(10, dosTime, true);
      lhv.setUint16(12, dosDate, true);
      lhv.setUint32(14, crc, true);
      lhv.setUint32(18, dataBytes.length, true);
      lhv.setUint32(22, dataBytes.length, true);
      lhv.setUint16(26, nameBytes.length, true);

      localParts.push(new Uint8Array(lh), nameBytes, dataBytes);

      const ch = new ArrayBuffer(46);
      const chv = new DataView(ch);
      chv.setUint32(0, 0x02014b50, true);
      chv.setUint16(4, 20, true);
      chv.setUint16(6, 20, true);
      chv.setUint16(8, 0x0800, true); // UTF-8 filename flag
      chv.setUint16(12, dosTime, true);
      chv.setUint16(14, dosDate, true);
      chv.setUint32(16, crc, true);
      chv.setUint32(20, dataBytes.length, true);
      chv.setUint32(24, dataBytes.length, true);
      chv.setUint16(28, nameBytes.length, true);
      chv.setUint32(42, offset, true);

      centralParts.push(new Uint8Array(ch), nameBytes);
      offset += 30 + nameBytes.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((s, a) => s + a.length, 0);
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    const count = combinedEntries.length;
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, count, true);
    ev.setUint16(10, count, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], { type: 'application/zip' });
  }

  /* ========================================================================
     ATTACHMENTS, VOICE & EXPORT
     ======================================================================== */

  async function prepareImageAttachment(file) {
    const rawDataUrl = await readBlobAsDataURL(file);
    if (file.size <= 2 * 1024 * 1024) {
      return { type: 'image', name: file.name || 'image.png', mimeType: file.type || 'image/png', dataUrl: rawDataUrl, base64: rawDataUrl.split(',')[1] };
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1920;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.88);
        resolve({ type: 'image', name: file.name || 'image.jpg', mimeType: 'image/jpeg', dataUrl: compressed, base64: compressed.split(',')[1] });
      };
      img.onerror = () => resolve({ type: 'image', name: file.name || 'image.png', mimeType: file.type || 'image/png', dataUrl: rawDataUrl, base64: rawDataUrl.split(',')[1] });
      img.src = rawDataUrl;
    });
  }

  /**
   * Zero-dependency Pure JS ZIP Extractor (supports Stored + Deflate via native DecompressionStream)
   */
  async function extractZipFile(file) {
    const buf = await file.arrayBuffer();
    const view = new DataView(buf);
    const bytes = new Uint8Array(buf);
    const decoder = new TextDecoder('utf-8', { fatal: false });
    const textFiles = {};
    const binaryFiles = {};

    // Locate End of Central Directory (EOCD)
    let eocdOffset = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocdOffset = i; break; }
    }
    if (eocdOffset === -1) throw new Error('Invalid or unsupported ZIP file.');

    const cdEntries = view.getUint16(eocdOffset + 10, true);
    let cdOffset = view.getUint32(eocdOffset + 16, true);
    const ignoreRe = /(^|\/)(\.git|node_modules|__pycache__|__MACOSX|\.DS_Store)\//i;
    const binExtRe = /\.(png|jpe?g|gif|webp|ico|avif|mp4|mov|webm|mp3|wav|ogg|pdf|exe|dll|so|woff2?|ttf|eot|otf|zip|tar|gz|7z|jar|pyc|wasm)$/i;

    for (let idx = 0; idx < cdEntries && (Object.keys(textFiles).length + Object.keys(binaryFiles).length) < 160; idx++) {
      if (cdOffset + 46 > bytes.length || view.getUint32(cdOffset, true) !== 0x02014b50) break;
      const compMethod = view.getUint16(cdOffset + 10, true);
      const compSize = view.getUint32(cdOffset + 20, true);
      const nameLen = view.getUint16(cdOffset + 28, true);
      const extraLen = view.getUint16(cdOffset + 30, true);
      const commentLen = view.getUint16(cdOffset + 32, true);
      const localHeaderOffset = view.getUint32(cdOffset + 42, true);
      const rawName = decoder.decode(bytes.slice(cdOffset + 46, cdOffset + 46 + nameLen)).replace(/\\/g, '/');
      cdOffset += 46 + nameLen + extraLen + commentLen;

      if (!rawName || rawName.endsWith('/') || ignoreRe.test(rawName) || rawName.endsWith('.DS_Store')) continue;
      if (localHeaderOffset + 30 > bytes.length || view.getUint32(localHeaderOffset, true) !== 0x04034b50) continue;
      const lNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
      if (dataStart + compSize > bytes.length) continue;
      const compressed = bytes.slice(dataStart, dataStart + compSize);

      try {
        let plainBytes = null;
        if (compMethod === 0) {
          plainBytes = compressed;
        } else if (compMethod === 8 && typeof DecompressionStream !== 'undefined') {
          const ds = new DecompressionStream('deflate-raw');
          const writer = ds.writable.getWriter();
          writer.write(compressed);
          writer.close();
          const ab = await new Response(ds.readable).arrayBuffer();
          plainBytes = new Uint8Array(ab);
        }
        if (!plainBytes) continue;
        const cleanName = rawName.replace(/^\/+/, '');
        const looksBinary = binExtRe.test(cleanName);
        if (looksBinary) {
          if (plainBytes.length <= 5 * 1024 * 1024) {
            binaryFiles[cleanName] = plainBytes;
          }
        } else if (plainBytes.length <= 2 * 1024 * 1024) {
          textFiles[cleanName] = decoder.decode(plainBytes);
        }
      } catch (_) {}
    }

    // Strip common top-level wrapper folder uniformly across BOTH text & binary files
    const allKeys = [...Object.keys(textFiles), ...Object.keys(binaryFiles)];
    if (allKeys.length > 0 && allKeys.every((k) => k.includes('/'))) {
      const firstRoot = allKeys[0].split('/')[0] + '/';
      if (allKeys.every((k) => k.startsWith(firstRoot))) {
        const strippedText = {};
        const strippedBin = {};
        for (const [k, v] of Object.entries(textFiles)) strippedText[k.slice(firstRoot.length)] = v;
        for (const [k, v] of Object.entries(binaryFiles)) strippedBin[k.slice(firstRoot.length)] = v;
        return { files: strippedText, binaryFiles: strippedBin };
      }
    }
    return { files: textFiles, binaryFiles };
  }

  async function importFilesMapIntoProject(filesMap, projectNameHint = null, openDev = true) {
    const names = Object.keys(filesMap);
    if (names.length === 0) { showToast('No readable text/code files found.'); return; }

    if (projectNameHint) {
      createNewProject(projectNameHint, filesMap);
    } else {
      pushCheckpoint('Before file upload');
      for (const [fname, content] of Object.entries(filesMap)) {
        state.projectFiles[fname] = content;
        if (!state.openTabs.includes(fname)) state.openTabs.push(fname);
        if (state.bridge.connected || state.pcDirHandle) {
          try { await writeFileToDisk(fname, content); } catch (_) {}
        }
      }
      const focus = names.find((n) => n === 'index.html') || names[0];
      state.activeFile = focus;
      saveProjectLocal();
      syncEditorFromActiveFile();
      renderProjectSelector();
      renderFileExplorer();
      renderWorkbenchFileTabs();
    }

    if (openDev && !state.settings.devMode) setWorkspaceMode('dev', true);
    if (state.projectFiles['index.html']) renderHtmlPreviewFast();
    showToast(`Loaded ${names.length} file${names.length > 1 ? 's' : ''} into project!`);
  }

  async function handleFolderFilesUpload(fileList, createSeparateProject = false) {
    const ignoreRe = /(^|\/)(\.git|node_modules|__pycache__|dist|build|\.venv|venv)\//i;
    const binExtRe = /\.(png|jpe?g|gif|webp|ico|mp4|mov|webm|mp3|wav|pdf|exe|dll|so|woff2?|ttf|eot|zip|tar|gz|pyc)$/i;
    const collected = {};
    let rootFolderName = '';
    const imagesForChat = [];

    for (const file of Array.from(fileList || [])) {
      const relRaw = (file.webkitRelativePath || file.name).replace(/^\/+/, '');
      if (!rootFolderName && relRaw.includes('/')) rootFolderName = relRaw.split('/')[0];
      if (ignoreRe.test(relRaw)) continue;

      if (file.type.startsWith('image/') && imagesForChat.length < 4 && !createSeparateProject) {
        imagesForChat.push(file);
        continue;
      }
      if (binExtRe.test(relRaw) || file.size > 5 * 1024 * 1024) continue;
      if (Object.keys(collected).length >= 500) break;

      const cleanPath = rootFolderName && relRaw.startsWith(rootFolderName + '/')
        ? relRaw.slice(rootFolderName.length + 1)
        : relRaw;
      collected[cleanPath] = await readAsText(file);
    }

    const count = Object.keys(collected).length;
    if (count > 0) {
      await importFilesMapIntoProject(collected, createSeparateProject ? (rootFolderName || 'Uploaded Folder') : null, state.settings.devMode || createSeparateProject);
      const curChatForFolder = getActiveChat();
      if (curChatForFolder) {
        curChatForFolder._workspaceCleared = false;
        updateChatProjectMemory(curChatForFolder, collected, true);
      } else {
        state.pendingWorkspaceFiles = { ...(state.pendingWorkspaceFiles || {}), ...collected };
      }
      if (!state.settings.devMode) {
        const manifestLines = Object.entries(collected).map(([k, v]) => `- ${k} (${String(v).split('\n').length} lines)`);
        state.attachments.push({
          type: 'text',
          name: `📁 ${rootFolderName || 'folder'} (${count} files)`,
          textContent: `[Uploaded folder "${rootFolderName || 'folder'}" (${count} files) loaded into Active Project Workspace:\n${manifestLines.join('\n')}]`
        });
        renderAttachmentsBar();
      }
    } else if (imagesForChat.length > 0) {
      await handleFileSelect(imagesForChat);
    } else {
      showToast('No supported code/text/image files found in that folder.');
    }
  }

  async function handleFileSelect(files, intoProject = false) {
    const projectAdds = {};
    for (const file of Array.from(files || [])) {
      if (file.size > 20 * 1024 * 1024) { showToast(`${file.name} is larger than 20MB — skipped.`); continue; }

      // Auto-extract .zip archives and preserve full original file map + binary assets for round-trip ZIP export!
      if (file.name.toLowerCase().endsWith('.zip') || file.type === 'application/zip') {
        try {
          const { files: unzipped, binaryFiles } = await extractZipFile(file);
          const count = Object.keys(unzipped).length;
          const binCount = Object.keys(binaryFiles).length;
          if (count > 0 || binCount > 0) {
            state.lastUploadedZip = {
              chatId: state.activeChatId,
              name: file.name,
              files: { ...unzipped },
              binaryFiles: { ...binaryFiles }
            };
            const projName = file.name.replace(/\.zip$/i, '') || 'Uploaded ZIP';
            if (count > 0) {
              await importFilesMapIntoProject(unzipped, projName, intoProject || state.settings.devMode);
              const curChat = getActiveChat();
              if (curChat) updateChatProjectMemory(curChat, unzipped, true);
            }
            // Files are already loaded into Active Project Workspace (updateChatProjectMemory) — attach ONLY a compact receipt so payload is never doubled!
            if (!intoProject && !state.settings.devMode) {
              const textManifest = Object.entries(unzipped).map(([k, v]) => `- ${k} (${String(v).split('\n').length} lines)`);
              const binManifest = Object.entries(binaryFiles).map(([k, v]) => `- ${k} (binary asset, ${v.length} bytes — preserved automatically)`);
              const manifest = [...textManifest, ...binManifest].join('\n');
              state.attachments.push({
                type: 'text',
                name: `📦 ${file.name} (${count + binCount} files)`,
                textContent: `[Uploaded ZIP "${file.name}" (${count + binCount} files) loaded into Active Project Workspace:\n${manifest}]`
              });
            }
          } else {
            showToast(`No readable files found inside ${file.name}`);
          }
        } catch (err) {
          showToast(`Could not unzip ${file.name}: ${err.message}`);
        }
        continue;
      }

      if (file.type.startsWith('image/')) {
        state.attachments.push(await prepareImageAttachment(file));
      } else {
        const textContent = await readAsText(file);
        // ALWAYS register uploaded code/text files into the active workspace so the AI NEVER gets "file not found"!
        projectAdds[file.name] = textContent;
        if (!intoProject) {
          state.attachments.push({ type: 'text', name: file.name, textContent });
        }
      }
    }

    if (Object.keys(projectAdds).length > 0) {
      const curChatForAdds = getActiveChat();
      if (curChatForAdds) {
        curChatForAdds._workspaceCleared = false;
        updateChatProjectMemory(curChatForAdds, projectAdds, false);
      } else {
        state.pendingWorkspaceFiles = { ...(state.pendingWorkspaceFiles || {}), ...projectAdds };
      }
      if (intoProject || state.settings.devMode) {
        await importFilesMapIntoProject(projectAdds, null, state.settings.devMode);
      } else {
        // Also keep Dev Explorer in sync quietly without forcing Dev Mode open
        for (const [fname, content] of Object.entries(projectAdds)) {
          state.projectFiles[fname] = content;
        }
        saveProjectLocal();
        renderChatProjectContextBar();
      }
    }
    renderAttachmentsBar();
  }

  /* ---- CURSOR / ANTIGRAVITY: @MENTIONS, DIFF VIEWER & PROJECT SEARCH ---- */

  function resolveMentionsIntoAttachments(promptText) {
    const extras = [];
    const text = String(promptText || '');
    const tokens = text.match(/@([\w./-]+)/g) || [];
    const seen = new Set();

    tokens.forEach((raw) => {
      const target = raw.slice(1);
      if (seen.has(target)) return;
      seen.add(target);

      const activeWsForMention = { ...(state.projectFiles || {}), ...getActiveWorkspaceFiles() };
      if (target === 'project' || target === 'all') {
        const bundle = Object.entries(activeWsForMention)
          .map(([k, v]) => `--- FILE: ${k} ---\n${v}`)
          .join('\n\n');
        if (bundle) extras.push({ type: 'text', name: '@project (All Files)', textContent: bundle });
      } else if (target === 'errors') {
        const errs = state.consoleLogs
          .filter((l) => ['error', 'stderr', 'warn'].includes(l.level))
          .map((l) => `[${l.time}] ${l.level.toUpperCase()}: ${l.text}`)
          .join('\n');
        if (errs) extras.push({ type: 'text', name: '@errors (Console)', textContent: errs });
      } else {
        const matchedTarget = matchExistingZipPath(target, activeWsForMention);
        if (activeWsForMention[matchedTarget] !== undefined) {
          extras.push({ type: 'text', name: `@${matchedTarget}`, textContent: activeWsForMention[matchedTarget] });
        }
      }
    });
    return extras;
  }

  function updateMentionPopover() {
    if (!dom.mentionPopover || !dom.promptInput) return;
    const val = dom.promptInput.value;
    const pos = dom.promptInput.selectionStart || 0;
    const before = val.slice(0, pos);
    const match = before.match(/(?:^|\s)@([\w./-]*)$/);

    if (!match) {
      dom.mentionPopover.classList.add('hidden');
      state.mentionItems = [];
      return;
    }

    const q = (match[1] || '').toLowerCase();
    const candidates = [
      { id: 'project', desc: `Attach all ${Object.keys(state.projectFiles).length} project files` },
      { id: 'errors', desc: `Attach console errors (${state.consoleErrorCount})` },
      ...Object.keys(state.projectFiles).map((f) => ({ id: f, desc: 'Workspace file' }))
    ].filter((item) => item.id.toLowerCase().includes(q));

    if (candidates.length === 0) {
      dom.mentionPopover.classList.add('hidden');
      state.mentionItems = [];
      return;
    }

    state.mentionItems = candidates.slice(0, 12);
    state.mentionActiveIdx = 0;
    renderMentionPopover();
  }

  function renderMentionPopover() {
    dom.mentionPopover.innerHTML = '';
    state.mentionItems.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mention-item' + (idx === state.mentionActiveIdx ? ' selected' : '');
      btn.innerHTML = `<span>@${escapeHtml(item.id)}</span><span class="mention-item-desc">${escapeHtml(item.desc)}</span>`;
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        insertMention(item.id);
      });
      dom.mentionPopover.appendChild(btn);
    });
    dom.mentionPopover.classList.remove('hidden');
  }

  function insertMention(id) {
    const val = dom.promptInput.value;
    const pos = dom.promptInput.selectionStart || val.length;
    const before = val.slice(0, pos).replace(/@([\w./-]*)$/, `@${id} `);
    const after = val.slice(pos);
    dom.promptInput.value = before + after;
    dom.promptInput.selectionStart = dom.promptInput.selectionEnd = before.length;
    dom.mentionPopover.classList.add('hidden');
    state.mentionItems = [];
    autoResizeTextarea();
    dom.promptInput.focus();
  }

  function computeLineDiff(oldStr, newStr) {
    const oldLines = String(oldStr || '').split('\n');
    const newLines = String(newStr || '').split('\n');
    if (!oldStr) return newLines.slice(0, 200).map((l) => ({ type: 'add', text: '+ ' + l }));

    const result = [];
    const maxLen = Math.min(Math.max(oldLines.length, newLines.length), 260);
    for (let i = 0; i < maxLen; i++) {
      const a = oldLines[i];
      const b = newLines[i];
      if (a === b) {
        if (result.length > 0 && result[result.length - 1].type !== 'ctx') {
          result.push({ type: 'ctx', text: '  ' + a });
        }
      } else {
        if (a !== undefined) result.push({ type: 'del', text: '- ' + a });
        if (b !== undefined) result.push({ type: 'add', text: '+ ' + b });
      }
    }
    return result.length > 0 ? result : [{ type: 'ctx', text: '  (No changes)' }];
  }

  function openDiffModal(filesMap) {
    state.pendingDiffFiles = filesMap;
    const names = Object.keys(filesMap);
    dom.diffModalSubtitle.textContent = `${names.length} file${names.length > 1 ? 's' : ''} ready to review. A rollback checkpoint is created automatically on Apply.`;
    dom.diffModalBody.innerHTML = '';

    names.forEach((fname) => {
      const existing = state.projectFiles[fname];
      const isNew = existing === undefined;
      const diffLines = computeLineDiff(existing || '', filesMap[fname]);

      const card = document.createElement('div');
      card.className = 'diff-file-card';
      card.innerHTML = `
        <div class="diff-file-header">
          <label class="diff-file-label">
            <input type="checkbox" class="diff-file-check" data-fname="${escapeHtml(fname)}" checked />
            <span>${escapeHtml(fname)}</span>
            <span class="${isNew ? 'diff-badge-new' : 'diff-badge-mod'}">${isNew ? 'NEW' : 'MODIFIED'}</span>
          </label>
          <button type="button" class="mini-btn diff-dl-one">↓ Download</button>
        </div>
        <div class="diff-code-view"></div>
      `;

      const viewEl = card.querySelector('.diff-code-view');
      diffLines.slice(0, 220).forEach((ln) => {
        const div = document.createElement('div');
        div.className = `diff-line ${ln.type}`;
        div.textContent = ln.text;
        viewEl.appendChild(div);
      });

      card.querySelector('.diff-dl-one').addEventListener('click', () => {
        downloadFile(fname, filesMap[fname], 'text/plain;charset=utf-8');
        showToast(`Downloaded ${fname}`);
      });

      dom.diffModalBody.appendChild(card);
    });

    dom.diffModal.classList.add('open');
    dom.diffModal.setAttribute('aria-hidden', 'false');
  }

  function closeDiffModal() {
    dom.diffModal.classList.remove('open');
    dom.diffModal.setAttribute('aria-hidden', 'true');
  }

  function renderProjectSearch() {
    if (!dom.devFileSearchInput || !dom.devSearchResults) return;
    const q = dom.devFileSearchInput.value.trim().toLowerCase();
    if (!q) {
      dom.devSearchResults.classList.add('hidden');
      dom.devSearchResults.innerHTML = '';
      return;
    }

    const hits = [];
    for (const [fname, content] of Object.entries(state.projectFiles)) {
      if (fname.toLowerCase().includes(q)) {
        hits.push({ fname, lineNo: 1, preview: '(Filename match)' });
      }
      const lines = String(content || '').split('\n');
      for (let i = 0; i < lines.length && hits.length < 40; i++) {
        if (lines[i].toLowerCase().includes(q)) {
          hits.push({ fname, lineNo: i + 1, preview: lines[i].trim() });
        }
      }
    }

    dom.devSearchResults.innerHTML = '';
    if (hits.length === 0) {
      dom.devSearchResults.innerHTML = '<div class="history-empty">No matches in project.</div>';
    } else {
      hits.forEach((h) => {
        const btn = document.createElement('button');
        btn.className = 'search-hit-item';
        btn.innerHTML = `<span class="search-hit-file">${escapeHtml(h.fname)}:${h.lineNo}</span><span class="search-hit-line">${escapeHtml(h.preview)}</span>`;
        btn.addEventListener('click', () => {
          openProjectFile(h.fname);
          switchWorkbenchTab('editor');
          if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('editor');
          dom.wbCodeEditor.focus();
        });
        dom.devSearchResults.appendChild(btn);
      });
    }
    dom.devSearchResults.classList.remove('hidden');
  }

  function triggerEditorAiAction(kind) {
    const fname = state.activeFile || 'index.html';
    const fullCode = dom.wbCodeEditor.value || '';
    const s = dom.wbCodeEditor.selectionStart;
    const e = dom.wbCodeEditor.selectionEnd;
    const selected = e > s ? fullCode.slice(s, e) : '';
    const lang = detectLangFromFilename(fname);

    let instruction = '';
    if (kind === 'edit') {
      const userReq = prompt(`What should AI change in ${selected ? 'selected code of ' : ''}${fname}?`, 'Improve styling and add smooth animations');
      if (!userReq || !userReq.trim()) return;
      instruction = userReq.trim();
    } else if (kind === 'fix') {
      instruction = 'Find and fix all bugs, edge cases, or runtime errors.';
    } else if (kind === 'explain') {
      instruction = 'Explain clearly how this code works step by step.';
    }

    const snippetBlock = selected
      ? `Selected snippet from ${fname}:
\`\`\`${lang}
${selected}
\`\`\`

Full file \`${fname}\`:
\`\`\`${lang}:${fname}
${fullCode}
\`\`\``
      : `File \`${fname}\`:
\`\`\`${lang}:${fname}
${fullCode}
\`\`\``;

    const useSmartEdit = state.settings.smartPatchMode !== false;
    const finalPrompt = kind === 'explain'
      ? `${instruction}\n\n${snippetBlock}`
      : useSmartEdit
        ? `${instruction}\nDo NOT rewrite the whole file. Return ONLY surgical SEARCH/REPLACE edits inside \`\`\`edit:${fname} (using <<<<<<< SEARCH / ======= / >>>>>>> REPLACE).\n\n${selected ? `Selected snippet from ${fname}:\n\`\`\`${lang}\n${selected}\n\`\`\`` : `Target file: \`${fname}\` (already in workspace context).`}`
        : `${instruction}\nReturn the complete updated file labeled as \`\`\`${lang}:${fname}.\n\n${snippetBlock}`;

    if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('chat');
    sendMessage(finalPrompt, 'chat');
  }

  function renderAttachmentsBar() {
    dom.attachmentsBar.innerHTML = '';
    if (state.attachments.length === 0) {
      dom.attachmentsBar.classList.add('hidden');
      if (dom.imageRefHint) dom.imageRefHint.textContent = 'Tip: attach image to edit';
      return;
    }
    dom.attachmentsBar.classList.remove('hidden');
    if (dom.imageRefHint && state.attachments.some((a) => a.type === 'image')) dom.imageRefHint.textContent = 'Reference image attached (Edit mode)';

    state.attachments.forEach((att, idx) => {
      const pill = document.createElement('div');
      pill.className = 'attachment-pill' + (att.type === 'image' ? ' is-image' : '');
      if (att.type === 'image' && att.dataUrl) {
        pill.innerHTML = `<img class="attachment-thumb" src="${att.dataUrl}" alt="" /><span>${escapeHtml(att.name)}</span><button title="Remove">&times;</button>`;
        pill.querySelector('img').addEventListener('click', () => openLightbox(att.dataUrl, att.name, att.mimeType));
      } else {
        pill.innerHTML = `<span>${escapeHtml(att.name)}</span><button title="Remove">&times;</button>`;
      }
      pill.querySelector('button').addEventListener('click', () => {
        state.attachments.splice(idx, 1);
        renderAttachmentsBar();
      });
      dom.attachmentsBar.appendChild(pill);
    });
  }

  function openAttachMenu() {
    if (!dom.composerAttachMenu || !dom.composerPlusBtn) return;
    dom.composerAttachMenu.classList.add('open');
    dom.composerAttachMenu.setAttribute('aria-hidden', 'false');
    dom.composerPlusBtn.classList.add('open');
    dom.composerPlusBtn.setAttribute('aria-expanded', 'true');
  }

  function closeAttachMenu() {
    if (!dom.composerAttachMenu || !dom.composerPlusBtn) return;
    dom.composerAttachMenu.classList.remove('open');
    dom.composerAttachMenu.setAttribute('aria-hidden', 'true');
    dom.composerPlusBtn.classList.remove('open');
    dom.composerPlusBtn.setAttribute('aria-expanded', 'false');
  }

  function toggleAttachMenu() {
    if (!dom.composerAttachMenu) return;
    if (dom.composerAttachMenu.classList.contains('open')) closeAttachMenu();
    else openAttachMenu();
  }

  function setVoiceRecordingUI(active) {
    state.isRecording = active;
    if (dom.voiceInputBtn) dom.voiceInputBtn.classList.toggle('recording', active);
    if (dom.composerPlusBtn) dom.composerPlusBtn.classList.toggle('recording', active);
    if (dom.voiceMenuLabel) dom.voiceMenuLabel.textContent = active ? 'Stop Listening' : 'Voice Input';
    if (dom.voiceMenuSub) dom.voiceMenuSub.textContent = active ? 'Tap to finish voice recording' : 'Speak your message hands-free';
  }

  function toggleVoiceInput() {
    closeAttachMenu();
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) { showToast('Voice input is not supported in this browser.'); return; }
    if (state.isRecording && state.recognition) { state.recognition.stop(); return; }
    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.onstart = () => { setVoiceRecordingUI(true); showToast('Listening... Tap the pulsing button to stop'); };
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        dom.promptInput.value = (dom.promptInput.value ? dom.promptInput.value + ' ' : '') + transcript;
        autoResizeTextarea();
        dom.promptInput.focus();
      }
    };
    rec.onerror = () => showToast('Could not capture voice audio.');
    rec.onend = () => { setVoiceRecordingUI(false); };
    state.recognition = rec;
    rec.start();
  }

  function getMessageFullReasoningAndBody(m) {
    const split = splitInlineThinkTags(m?.content || '');
    const parts = [];
    if (m?.reasoning && String(m.reasoning).trim()) parts.push(String(m.reasoning).trim());
    if (split.think && split.think.trim() && !parts.includes(split.think.trim())) {
      parts.push(split.think.trim());
    }
    return {
      reasoning: parts.join('\n\n'),
      body: split.clean || (m?.content && !parts.length ? String(m.content) : '')
    };
  }

  function exportActiveChatMarkdown() {
    const chat = getActiveChat();
    if (!chat || chat.messages.length === 0) { showToast('Nothing to export in this chat yet.'); return; }
    const lines = [`# ${chat.title}\n`, `_Exported from TCX AI on ${new Date().toLocaleString()}_\n`];
    chat.messages.forEach((m) => {
      const { reasoning, body } = getMessageFullReasoningAndBody(m);
      lines.push(`\n---\n### ${m.role === 'user' ? 'User' : `TCX AI (${m.model || 'AI'})`}\n`);
      if (reasoning) {
        lines.push(`<details>\n<summary>AI Reasoning / Thinking</summary>\n\n${reasoning}\n\n</details>\n`);
      }
      if (m.error) {
        lines.push(`> Error: ${m.error}\n`);
      } else {
        lines.push(body || '');
      }
    });
    const safeName = chat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'tcx-chat';
    downloadFile(`${safeName}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
    showToast(`Exported ${safeName}.md`);
  }

  function exportActiveChatTxt() {
    const chat = getActiveChat();
    if (!chat || !Array.isArray(chat.messages) || chat.messages.length === 0) {
      showToast('Nothing to export in this chat yet.');
      return;
    }
    const bar = '================================================================================';
    const sub = '--------------------------------------------------------------------------------';
    const out = [
      bar,
      `TCX AI FULL CHAT TRANSCRIPT (WITH AI REASONING)`,
      `Title    : ${chat.title || 'Untitled Chat'}`,
      `Exported : ${new Date().toLocaleString()}`,
      `Messages : ${chat.messages.length}`,
      bar
    ];

    chat.messages.forEach((m, idx) => {
      const roleLabel = m.role === 'user' ? 'USER' : 'AI ASSISTANT';
      const metaBits = [];
      if (m.providerLabel) metaBits.push(String(m.providerLabel).toUpperCase());
      if (m.model) metaBits.push(m.model);
      if (m.timestamp) metaBits.push(new Date(m.timestamp).toLocaleString());
      if (m.latencyMs) metaBits.push(`${(m.latencyMs / 1000).toFixed(2)}s`);
      if (m.usage && (m.usage.input || m.usage.output)) {
        metaBits.push(`Tokens: ${m.usage.input || 0} in / ${m.usage.output || 0} out`);
      }

      out.push('');
      out.push(sub);
      out.push(`[#${idx + 1}] ${roleLabel}${metaBits.length ? ' | ' + metaBits.join(' | ') : ''}`);
      out.push(sub);

      if (Array.isArray(m.attachments) && m.attachments.length > 0) {
        const attNames = m.attachments.map((a) => `${a.name || 'attachment'} (${a.type || 'file'})`).join(', ');
        out.push(`[ATTACHMENTS]: ${attNames}`);
        out.push('');
      }

      const { reasoning, body } = getMessageFullReasoningAndBody(m);
      if (reasoning) {
        out.push('[AI REASONING / THINKING]');
        out.push(reasoning);
        out.push('[END REASONING]');
        out.push('');
      }

      if (m.error) {
        out.push(`[ERROR]: ${m.error}`);
      } else if (body) {
        out.push(body);
      }

      if (Array.isArray(m.media) && m.media.length > 0) {
        out.push('');
        m.media.forEach((med, mi) => {
          out.push(`[MEDIA #${mi + 1} (${med.type || 'image'})]: ${med.label || med.url || 'generated media'}`);
        });
      }
    });

    out.push('');
    out.push(bar);
    const safeName = (chat.title || 'tcx-chat').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 42) || 'tcx-chat';
    downloadFile(`${safeName}-full-chat.txt`, out.join('\n'), 'text/plain;charset=utf-8');
    showToast(`Downloaded ${safeName}-full-chat.txt (with AI reasoning!)`);
  }

  /* ========================================================================
     SETTINGS MODAL (5 CLEAR TABS)
     ======================================================================== */

  function switchSettingsTab(tabName) {
    document.querySelectorAll('.modal-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.settingsTab === tabName);
    });
    dom.settingsTabVault.classList.toggle('active', tabName === 'vault');
    if (dom.settingsTabModalCom) dom.settingsTabModalCom.classList.toggle('active', tabName === 'modalcom');
    dom.settingsTabBridge.classList.toggle('active', tabName === 'bridge');
    dom.settingsTabGemini.classList.toggle('active', tabName === 'gemini');
    dom.settingsTabMedia.classList.toggle('active', tabName === 'media');
    dom.settingsTabParams.classList.toggle('active', tabName === 'params');
  }

  function openSettingsModal(defaultTab = null) {
    switchSettingsTab(defaultTab || 'vault');

    dom.apiKeyInput.value = state.apiKey;
    dom.apiKeyInput.type = 'password';
    dom.toggleApiKeyVisBtn.textContent = 'Show';
    dom.geminiBaseUrlInput.value = state.settings.geminiBaseUrl || '';

    const v = getActiveVaultEntry();
    dom.vaultProviderNameInput.value = v?.providerName || state.settings.proxyName || '';
    dom.vaultEngineSelect.value = v?.engine || 'openai';
    dom.vaultTypeSelect.value = v?.type || 'chat';
    dom.proxyUrlInput.value = v?.url || state.settings.proxyUrl || '';
    dom.proxyApiKeyInput.value = v?.apiKey || state.settings.proxyApiKey || '';
    dom.proxyApiKeyInput.type = 'password';
    dom.toggleProxyKeyVisBtn.textContent = 'Show';
    dom.proxyModelInput.value = v?.modelId || state.settings.proxyModel || '';
    dom.vaultUseRelayToggle.checked = Boolean(v?.useRelay || isCorsRestrictedHost(dom.proxyUrlInput.value));
    dom.proxyCustomHeadersInput.value = v?.headers || state.settings.proxyCustomHeaders || '';
    if (!state.bulkTestRunning) dom.bulkFetchPanel.classList.add('hidden');
    renderWorkingModelsList();
    if (dom.modalFetchedPanel) dom.modalFetchedPanel.classList.add('hidden');

    // Pre-fill Dedicated Modal.com Tab from active or saved Modal vault model
    const savedModalEntry = (v && isModalHost(v.url)) ? v : state.vaultModels.find((m) => isModalHost(m.url));
    if (dom.modalEndpointUrlInput) {
      const mUrl = savedModalEntry?.url || 'https://api.us-west-2.modal.direct/v1/chat/completions';
      dom.modalEndpointUrlInput.value = mUrl;
      if (dom.modalRegionSelect) {
        const knownOpts = Array.from(dom.modalRegionSelect.options).map((o) => o.value);
        dom.modalRegionSelect.value = knownOpts.includes(mUrl) ? mUrl : 'custom';
      }
    }
    if (dom.modalApiKeyInput) {
      const fullKey = savedModalEntry?.apiKey || '';
      const dotParts = fullKey.startsWith('wk-') && fullKey.includes('.ws-') ? fullKey.split('.') : null;
      if (dotParts && dotParts.length === 2) {
        dom.modalApiKeyInput.value = dotParts[0];
        if (dom.modalTokenSecretInput) dom.modalTokenSecretInput.value = dotParts[1];
      } else {
        dom.modalApiKeyInput.value = fullKey;
        if (dom.modalTokenSecretInput) dom.modalTokenSecretInput.value = '';
      }
      dom.modalApiKeyInput.type = 'password';
      if (dom.toggleModalKeyVisBtn) dom.toggleModalKeyVisBtn.textContent = 'Show';
      if (dom.modalTokenSecretInput) dom.modalTokenSecretInput.type = 'password';
      if (dom.toggleModalSecretVisBtn) dom.toggleModalSecretVisBtn.textContent = 'Show';
    }
    if (dom.modalModelIdInput) {
      dom.modalModelIdInput.value = savedModalEntry?.modelId || 'zai-org/GLM-5-FP8';
    }
    if (dom.modalRouteSelect) {
      dom.modalRouteSelect.value = savedModalEntry?.routeMode || state.settings.modalRoute || 'smart_auto';
    }
    const activeRelayUrl = (state.settings.corsRelayUrl || CONFIG.DEFAULT_CORS_RELAY_URL || '').trim().replace(/\/+$/, '');
    if (dom.modalWorkerUrlInput) {
      dom.modalWorkerUrlInput.value = activeRelayUrl;
    }

    dom.bridgeUrlInput.value = state.settings.bridgeUrl || CONFIG.DEFAULT_BRIDGE_URL;
    dom.bridgeWorkspaceInput.value = state.bridge.workspace || '';
    dom.corsRelayUrlInput.value = activeRelayUrl;
    dom.autoCorsRelayToggle.checked = Boolean(state.settings.autoCorsRelay);
    updateBridgeUI();

    dom.imageEngineSelect.value = state.settings.imageEngine || 'pollinations_free';
    dom.imageModelInput.value = state.settings.imageModel || 'flux';
    dom.imageProxyUrlInput.value = state.settings.imageProxyUrl || '';
    dom.imageProxyKeyInput.value = state.settings.imageProxyKey || '';

    dom.videoEngineSelect.value = state.settings.videoEngine || 'gemini_veo';
    dom.videoModelInput.value = state.settings.videoModel || 'veo-3.1-generate-preview';
    dom.videoProxyUrlInput.value = state.settings.videoProxyUrl || '';
    dom.videoProxyKeyInput.value = state.settings.videoProxyKey || '';

    dom.tempRange.value = String(state.settings.temperature);
    dom.tempValue.textContent = String(state.settings.temperature);
    dom.topPRange.value = String(state.settings.topP);
    dom.topPValue.textContent = String(state.settings.topP);
    dom.autoMaxTokensToggle.checked = state.settings.autoMaxTokens !== false;
    if (dom.autoSyncSpecsToggle) dom.autoSyncSpecsToggle.checked = state.settings.autoSyncSpecs !== false;
    if (dom.thinkingModeSelect) dom.thinkingModeSelect.value = (state.settings.thinkingMode === 'auto' ? 'low' : state.settings.thinkingMode) || 'low';
    if (dom.smartPatchModeToggle) dom.smartPatchModeToggle.checked = state.settings.smartPatchMode !== false;
    if (dom.autoContinueCodeToggle) dom.autoContinueCodeToggle.checked = state.settings.autoContinueCode !== false;
    dom.maxTokensInput.value = String(getEffectiveMaxTokens(getActiveModelId(), getActiveEndpointForSpec()));
    syncActiveModelTokenUI();
    dom.contextTurnsInput.value = String(state.settings.contextTurns);
    if (dom.contextBudgetSettingsSelect) dom.contextBudgetSettingsSelect.value = state.settings.contextBudgetMode || 'smart';
    dom.customSystemPromptInput.value = state.settings.customSystemPrompt || '';
    dom.streamToggle.checked = Boolean(state.settings.streaming);

    dom.settingsFeedback.classList.add('hidden');
    renderVaultSettingsList();
    updateProviderAndStatusUI();
    closeMobileSidebar();
    closeModelDropdown();
    dom.settingsModal.classList.add('open');
    dom.settingsModal.setAttribute('aria-hidden', 'false');
  }

  function closeSettingsModal() {
    dom.settingsModal.classList.remove('open');
    dom.settingsModal.setAttribute('aria-hidden', 'true');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    resetMobileViewportPosition();
  }

  function showSettingsFeedback(text, isError = false) {
    dom.settingsFeedback.textContent = text;
    dom.settingsFeedback.classList.toggle('error', isError);
    dom.settingsFeedback.classList.remove('hidden');
  }

  /* ========================================================================
     HELPERS, VIEWPORT LOCK, DRAG RESIZER & SWIPE GESTURES
     ======================================================================== */

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
  }

  function downloadFile(filename, content, mimeType) {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadMediaUrl(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function readBlobAsDataURL(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
  }

  function readAsText(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsText(file);
    });
  }

  function autoResizeTextarea() {
    dom.promptInput.style.height = 'auto';
    dom.promptInput.style.height = Math.min(dom.promptInput.scrollHeight, 180) + 'px';
  }

  function openMobileSidebar() {
    closeModelDropdown();
    dom.sidebar.classList.remove('dragging');
    dom.sidebar.style.transform = '';
    dom.sidebarBackdrop.style.opacity = '';
    dom.sidebar.classList.add('mobile-open');
    dom.sidebarBackdrop.classList.add('visible');
    dom.toggleSidebarBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileSidebar() {
    dom.sidebar.classList.remove('dragging');
    dom.sidebar.style.transform = '';
    dom.sidebarBackdrop.style.opacity = '';
    dom.sidebar.classList.remove('mobile-open');
    dom.sidebarBackdrop.classList.remove('visible');
    dom.toggleSidebarBtn.setAttribute('aria-expanded', 'false');
  }

  function setupWorkspaceResizer() {
    if (!dom.workspaceResizer) return;
    let dragging = false;

    dom.workspaceResizer.addEventListener('pointerdown', (e) => {
      if (window.innerWidth <= 960 || !state.settings.devMode) return;
      dragging = true;
      dom.workspaceResizer.classList.add('resizing');
      dom.wbPreviewFrame.style.pointerEvents = 'none';
      document.body.style.userSelect = 'none';
      e.preventDefault();
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const rightWidth = Math.max(300, Math.min(window.innerWidth * 0.54, window.innerWidth - e.clientX));
      document.documentElement.style.setProperty('--dev-chat-width', `${Math.round(rightWidth)}px`);
    });

    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      dom.workspaceResizer.classList.remove('resizing');
      dom.wbPreviewFrame.style.pointerEvents = '';
      document.body.style.userSelect = '';
    });
  }

  function resetMobileViewportPosition() {
    if (window.innerWidth > 960) return;
    try { window.scrollTo(0, 0); } catch (_) {}
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  function setupViewportSync() {
    const root = document.documentElement;
    let lastWidth = window.innerWidth;
    let baseInnerHeight = window.innerHeight;

    function syncViewport() {
      const vv = window.visualViewport;
      const scale = vv && vv.scale ? vv.scale : 1;
      const vw = (vv && scale <= 1.02) ? vv.width : window.innerWidth;
      // Guard against browser visual-zoom trapping the modal in a tiny clipped rectangle
      const rawVh = vv ? vv.height : window.innerHeight;
      const vh = scale > 1.02 ? Math.max(rawVh, Math.round(window.innerHeight * 0.88)) : rawVh;
      const offsetTop = (vv && scale <= 1.02) ? Math.max(0, vv.offsetTop) : 0;

      root.style.setProperty('--app-height', `${Math.round(vh)}px`);
      root.style.setProperty('--app-offset-top', `${Math.round(offsetTop)}px`);

      if (Math.abs(vw - lastWidth) > 80) baseInnerHeight = window.innerHeight;
      else if (window.innerHeight > baseInnerHeight) baseInnerHeight = window.innerHeight;

      const isMobile = window.innerWidth <= 960;
      const kbOpen = isMobile && scale <= 1.02 && (baseInnerHeight - vh > 130);
      const wasKbOpen = root.classList.contains('keyboard-open');
      root.classList.toggle('keyboard-open', kbOpen);

      if (isMobile && (window.scrollY !== 0 || window.scrollX !== 0)) resetMobileViewportPosition();
      if (kbOpen && !wasKbOpen && isNearBottom(180)) requestAnimationFrame(() => scrollToBottom(true));

      if (lastWidth <= 960 && window.innerWidth > 960) closeMobileSidebar();
      else if (lastWidth > 960 && window.innerWidth <= 960) {
        dom.sidebar.classList.remove('collapsed');
        if (state.settings.devMode) setMobileDevView(state.activeMobileDevView || 'chat');
      }
      lastWidth = window.innerWidth;
      updateScrollBottomBtn();
    }

    syncViewport();
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncViewport);
      window.visualViewport.addEventListener('scroll', syncViewport);
    }
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', () => setTimeout(() => { baseInnerHeight = window.innerHeight; resetMobileViewportPosition(); syncViewport(); }, 160));
    window.addEventListener('scroll', () => {
      if (window.innerWidth <= 960 && (window.scrollY !== 0 || window.scrollX !== 0)) resetMobileViewportPosition();
    }, { passive: true });

    // Smoothly keep focused Model Vault / Settings inputs centered on Android & snap viewport back cleanly on blur
    document.addEventListener('focusin', (e) => {
      if (window.innerWidth > 960) return;
      const el = e.target;
      if (el && el.closest && el.closest('.modal-body') && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) {
        setTimeout(() => {
          resetMobileViewportPosition();
          try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) {}
        }, 260);
      }
    });
    document.addEventListener('focusout', () => {
      if (window.innerWidth > 960) return;
      setTimeout(() => {
        resetMobileViewportPosition();
        syncViewport();
      }, 140);
    });
  }

  function setupTouchGestures() {
    let startX = 0, startY = 0, startTime = 0, mode = null, currentX = 0, sidebarW = 276;

    document.addEventListener('touchstart', (e) => {
      if (window.innerWidth > 960 || e.touches.length !== 1) return;
      if (dom.settingsModal.classList.contains('open') || dom.lightboxModal.classList.contains('open')) return;
      const t = e.touches[0];
      startX = t.clientX; startY = t.clientY; currentX = startX; startTime = Date.now(); mode = null;
      sidebarW = dom.sidebar.getBoundingClientRect().width || 276;

      if (dom.sidebar.classList.contains('mobile-open')) mode = 'closing';
      else if (startX <= 28 && (!state.workbenchOpen || state.settings.devMode) && !e.target.closest('pre, .command-chips, .studio-bar, .workbench-header, .mobile-dev-bar, table')) {
        mode = 'opening';
      }
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      if (!mode || window.innerWidth > 960 || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;

      if (!dom.sidebar.classList.contains('dragging')) {
        if (Math.abs(dy) > Math.abs(dx) * 1.15 && Math.abs(dy) > 10) { mode = null; return; }
        if (Math.abs(dx) < 12) return;
        if (mode === 'opening' && dx <= 0) { mode = null; return; }
        if (mode === 'closing' && dx >= 0) { mode = null; return; }
        dom.sidebar.classList.add('dragging');
        dom.sidebarBackdrop.classList.add('visible');
      }

      currentX = t.clientX;
      const progress = mode === 'opening' ? Math.max(0, Math.min(1, dx / sidebarW)) : Math.max(0, Math.min(1, 1 + dx / sidebarW));
      dom.sidebar.style.transform = `translate3d(${-sidebarW * (1 - progress)}px, 0, 0)`;
      dom.sidebarBackdrop.style.opacity = String(progress);
    }, { passive: true });

    function endDrag() {
      if (!mode) return;
      const wasDragging = dom.sidebar.classList.contains('dragging');
      const dx = currentX - startX;
      const velocity = Math.abs(dx) / Math.max(1, Date.now() - startTime);
      if (wasDragging) {
        if (mode === 'opening') {
          if (dx > sidebarW * 0.28 || (dx > 36 && velocity > 0.35)) openMobileSidebar();
          else closeMobileSidebar();
        } else {
          if (-dx > sidebarW * 0.26 || (-dx > 36 && velocity > 0.35)) closeMobileSidebar();
          else openMobileSidebar();
        }
      }
      mode = null;
    }

    document.addEventListener('touchend', endDrag, { passive: true });
    document.addEventListener('touchcancel', endDrag, { passive: true });
  }

  /* ========================================================================
     EVENT BINDINGS
     ======================================================================== */

  function bindEvents() {
    // Sidebar Toggle
    dom.toggleSidebarBtn.addEventListener('click', () => {
      if (window.innerWidth <= 960) {
        if (dom.sidebar.classList.contains('mobile-open')) closeMobileSidebar();
        else openMobileSidebar();
      } else {
        dom.sidebar.classList.toggle('collapsed');
      }
    });
    dom.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
    dom.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // Simple Chat <-> Antigravity Dev IDE Mode Switcher
    if (dom.modeSimpleBtn) dom.modeSimpleBtn.addEventListener('click', () => setWorkspaceMode('simple'));
    dom.toggleDevModeBtn.addEventListener('click', () => setWorkspaceMode('dev'));
    dom.bridgeStatusPill.addEventListener('click', () => openSettingsModal('bridge'));
    dom.bannerOpenDevModeBtn.addEventListener('click', () => setWorkspaceMode('dev'));

    // Multi-Project Manager Controls
    dom.projectSelect.addEventListener('change', () => switchProject(dom.projectSelect.value));
    dom.newProjectBtn.addEventListener('click', () => {
      const name = prompt('New project name:', `Project ${state.projects.length + 1}`);
      if (name && name.trim()) createNewProject(name.trim());
    });
    dom.renameProjectBtn.addEventListener('click', () => {
      const proj = state.projects.find((p) => p.id === state.activeProjectId);
      if (!proj) return;
      const next = prompt('Rename project:', proj.name);
      if (next && next.trim()) {
        proj.name = next.trim();
        saveProjectLocal();
        renderProjectSelector();
        showToast(`Renamed project to "${proj.name}"`);
      }
    });
    dom.deleteProjectBtn.addEventListener('click', () => {
      const proj = state.projects.find((p) => p.id === state.activeProjectId);
      if (!proj) return;
      if (state.projects.length <= 1) {
        deleteAllProjectFiles();
        return;
      }
      if (!confirm(`Delete project "${proj.name}" and all its files?`)) return;
      state.projects = state.projects.filter((p) => p.id !== proj.id);
      switchProject(state.projects[0].id);
    });
    if (dom.deleteAllProjectsBtn) dom.deleteAllProjectsBtn.addEventListener('click', deleteAllProjectsAtOnce);
    if (dom.closeProjectBtn) dom.closeProjectBtn.addEventListener('click', closeCurrentProject);
    if (dom.devCloseProjectFooterBtn) dom.devCloseProjectFooterBtn.addEventListener('click', closeCurrentProject);
    if (dom.devDeleteAllFilesBtn) dom.devDeleteAllFilesBtn.addEventListener('click', deleteAllProjectFiles);

    // Dev Explorer Upload Files/ZIP, Upload Folder, Footer ZIP & Project Search
    dom.devUploadFilesInput.addEventListener('change', (e) => {
      if (e.target.files?.length) { handleFileSelect(e.target.files, true); e.target.value = ''; }
    });
    dom.devUploadFolderInput.addEventListener('change', (e) => {
      if (e.target.files?.length) { handleFolderFilesUpload(e.target.files, true); e.target.value = ''; }
    });
    dom.devFooterZipBtn.addEventListener('click', () => dom.devDownloadZipBtn.click());
    dom.devFileSearchInput.addEventListener('input', renderProjectSearch);
    dom.devUndoCheckpointBtn.addEventListener('click', restoreLastCheckpoint);
    if (dom.devRedoCheckpointBtn) dom.devRedoCheckpointBtn.addEventListener('click', redoLastCheckpoint);
    if (dom.toggleDevExplorerBtn) {
      dom.toggleDevExplorerBtn.addEventListener('click', () => {
        document.documentElement.classList.toggle('dev-explorer-collapsed');
      });
    }
    if (dom.devAgentOptsBtn && dom.devAgentOptsMenu) {
      dom.devAgentOptsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = dom.devAgentOptsMenu.classList.contains('hidden');
        dom.devAgentOptsMenu.classList.toggle('hidden', !willOpen);
        dom.devAgentOptsBtn.setAttribute('aria-expanded', String(willOpen));
      });
      document.addEventListener('click', (e) => {
        if (dom.devAgentOptsWrap && !dom.devAgentOptsWrap.contains(e.target)) {
          dom.devAgentOptsMenu.classList.add('hidden');
          dom.devAgentOptsBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
    // Smooth horizontal mouse-wheel scrolling on single-row .studio-bar
    const studioBarEl = document.querySelector('.studio-bar');
    if (studioBarEl) {
      studioBarEl.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && studioBarEl.scrollWidth > studioBarEl.clientWidth) {
          studioBarEl.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      }, { passive: false });
    }
    // Keep scroll-to-bottom button dynamically anchored above composer height
    const composerWrapEl = document.querySelector('.composer-wrap');
    if (composerWrapEl && dom.chatPane && typeof ResizeObserver !== 'undefined') {
      const syncComposerHeightVar = () => {
        dom.chatPane.style.setProperty('--composer-height', `${Math.round(composerWrapEl.offsetHeight || 108)}px`);
      };
      syncComposerHeightVar();
      new ResizeObserver(syncComposerHeightVar).observe(composerWrapEl);
    }

    // Editor Inline AI Quick Actions (Cursor Cmd+K style)
    dom.wbAiEditBtn.addEventListener('click', () => triggerEditorAiAction('edit'));
    dom.wbAiFixFileBtn.addEventListener('click', () => triggerEditorAiAction('fix'));
    dom.wbAiExplainBtn.addEventListener('click', () => triggerEditorAiAction('explain'));

    // Server-Side Account / Sign In / Register & Sync Controls
    if (dom.authStatusPill) dom.authStatusPill.addEventListener('click', () => openAuthModal('login'));
    if (dom.sidebarAccountBtn) dom.sidebarAccountBtn.addEventListener('click', () => openAuthModal('login'));
    dom.closeAuthBtn.addEventListener('click', closeAuthModal);
    dom.closeAuthFooterBtn.addEventListener('click', closeAuthModal);
    dom.authModal.addEventListener('click', (e) => { if (e.target === dom.authModal) closeAuthModal(); });
    dom.authTabLogin.addEventListener('click', () => setAuthModeTab('login'));
    dom.authTabRegister.addEventListener('click', () => setAuthModeTab('register'));
    dom.toggleAuthPassVisBtn.addEventListener('click', () => {
      const hidden = dom.authPasswordInput.type === 'password';
      dom.authPasswordInput.type = hidden ? 'text' : 'password';
      dom.toggleAuthPassVisBtn.textContent = hidden ? 'Hide' : 'Show';
    });
    dom.authTestServerBtn.addEventListener('click', async () => {
      state.auth.serverUrl = (dom.authServerUrlInput.value || '').trim().replace(/\/+$/, '');
      const ok = await checkAuthServer(false);
      if (ok) showAuthFeedback(`Connected to ${getAuthBackendDisplayName()}!`, false);
    });
    dom.authForm.addEventListener('submit', handleAuthFormSubmit);
    dom.authSyncPushBtn.addEventListener('click', () => syncToServerNow(false));
    dom.authSyncPullBtn.addEventListener('click', () => pullFromServerNow(false));
    dom.authSignOutBtn.addEventListener('click', handleSignOut);
    dom.authAutoSyncToggle.addEventListener('change', () => {
      state.settings.autoServerSync = dom.authAutoSyncToggle.checked;
      saveSettings();
    });
    dom.authAutoRefreshModelsToggle.addEventListener('change', () => {
      state.settings.autoRefreshModels = dom.authAutoRefreshModelsToggle.checked;
      saveSettings();
    });
    dom.authChangePassBtn.addEventListener('click', async () => {
      const oldPassword = dom.authOldPassInput.value || '';
      const newPassword = dom.authNewPassInput.value || '';
      if (!oldPassword || newPassword.length < 4) {
        showAuthFeedback('Enter current password and a new password (min 4 chars).', true);
        return;
      }
      try {
        const { res, out } = await callAuthEndpoint('change_password', { oldPassword, newPassword }, state.auth.token);
        if (!res.ok) throw new Error(out.error || `HTTP ${res.status}`);
        dom.authOldPassInput.value = '';
        dom.authNewPassInput.value = '';
        showAuthFeedback('Password updated cleanly!', false);
        showToast('Password updated');
      } catch (err) {
        showAuthFeedback(err.message, true);
      }
    });

    // Diff Review Modal Controls
    dom.closeDiffBtn.addEventListener('click', closeDiffModal);
    dom.cancelDiffBtn.addEventListener('click', closeDiffModal);
    dom.diffModal.addEventListener('click', (e) => { if (e.target === dom.diffModal) closeDiffModal(); });
    dom.diffDownloadZipBtn.addEventListener('click', () => {
      if (!state.pendingDiffFiles) return;
      const liveWs = getActiveWorkspaceFiles();
      const baseMap = { ...(state.lastUploadedZip?.files || {}), ...state.projectFiles, ...liveWs };
      const merged = { ...baseMap, ...state.pendingDiffFiles };
      const zipBlob = createZipBlob(merged, state.lastUploadedZip?.binaryFiles || null);
      const outName = state.lastUploadedZip ? `${state.lastUploadedZip.name.replace(/\.zip$/i, '')}-updated.zip` : 'tcx-ai-updated.zip';
      downloadFile(outName, zipBlob, 'application/zip');
      showToast(`Downloaded ${outName} (${Object.keys(merged).length} files, updated: ${Object.keys(state.pendingDiffFiles).join(', ')})`);
    });
    dom.applyDiffSelectedBtn.addEventListener('click', async () => {
      if (!state.pendingDiffFiles) return;
      const selected = {};
      dom.diffModalBody.querySelectorAll('.diff-file-check:checked').forEach((cb) => {
        const fn = cb.dataset.fname;
        if (fn && state.pendingDiffFiles[fn] !== undefined) selected[fn] = state.pendingDiffFiles[fn];
      });
      closeDiffModal();
      if (Object.keys(selected).length > 0) {
        if (!state.settings.devMode) setWorkspaceMode('dev', true);
        await applyGeneratedFilesToWorkspace(selected, true);
      }
    });

    // Mobile Dev Mode Switcher Tabs
    dom.mobileDevBar.querySelectorAll('.mdev-tab').forEach((btn) => {
      btn.addEventListener('click', () => setMobileDevView(btn.dataset.mdev));
    });

    // Dev Explorer Controls
    dom.devNewFileBtn.addEventListener('click', () => {
      const name = prompt('New file name (e.g. script.py, style.css, utils.js):', 'script.py');
      if (!name || !name.trim()) return;
      const clean = name.trim().replace(/^\/+/, '');
      pushCheckpoint(`Create ${clean}`);
      if (state.projectFiles[clean] === undefined) state.projectFiles[clean] = '';
      state.dirtyFiles.add(clean);
      openProjectFile(clean);
      saveProjectLocal();
      switchWorkbenchTab('editor');
      if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('editor');
      dom.wbCodeEditor.focus();
    });

    dom.devRefreshFilesBtn.addEventListener('click', () => {
      if (state.bridge.connected) loadFilesFromBridge();
      else { renderFileExplorer(); renderWorkbenchFileTabs(); showToast('Workspace refreshed'); }
    });

    dom.devDownloadZipBtn.addEventListener('click', () => {
      // Flush any unsaved typing in the active Code Editor before zipping!
      if (state.activeFile && dom.wbCodeEditor && state.projectFiles[state.activeFile] !== undefined) {
        state.projectFiles[state.activeFile] = dom.wbCodeEditor.value;
        saveProjectLocal();
      }
      const proj = state.projects.find((p) => p.id === state.activeProjectId);
      const safeName = (proj?.name || 'tcx-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'tcx-project';
      const zipBlob = createZipBlob(state.projectFiles, state.lastUploadedZip?.binaryFiles || null);
      downloadFile(`${safeName}.zip`, zipBlob, 'application/zip');
      showToast(`Downloaded ${safeName}.zip (${Object.keys(state.projectFiles).length} files)`);
    });

    dom.openPcFolderBtn.addEventListener('click', openNativePcFolder);
    dom.connectBridgeExplorerBtn.addEventListener('click', async () => {
      if (state.bridge.connected) {
        await loadFilesFromBridge();
      } else {
        const ok = await checkBridgeHealth(true);
        if (ok) await loadFilesFromBridge();
        else openSettingsModal('bridge');
      }
    });

    dom.devTemplateSelect.addEventListener('change', () => {
      const tplKey = dom.devTemplateSelect.value;
      if (!tplKey || !PROJECT_TEMPLATES[tplKey]) return;
      pushCheckpoint(`Load ${tplKey} template`);
      state.projectFiles = { ...PROJECT_TEMPLATES[tplKey] };
      state.dirtyFiles.clear();
      const keys = Object.keys(state.projectFiles);
      state.activeFile = keys.includes('index.html') ? 'index.html' : keys[0];
      state.openTabs = [...keys];
      saveProjectLocal();
      syncEditorFromActiveFile();
      renderFileExplorer();
      renderWorkbenchFileTabs();
      dom.devTemplateSelect.value = '';
      runWorkbenchCode();
      showToast(`Loaded "${tplKey}" starter template`);
    });

    dom.devSaveAllBtn.addEventListener('click', saveAllProjectFiles);

    // Dev Agent Toggles
    dom.devIncludeContextToggle.addEventListener('change', () => {
      state.settings.devIncludeContext = dom.devIncludeContextToggle.checked;
      saveSettings();
    });
    dom.devAutoApplyToggle.addEventListener('change', () => {
      state.settings.devAutoApply = dom.devAutoApplyToggle.checked;
      saveSettings();
    });
    if (dom.devSmartPatchToggle) {
      dom.devSmartPatchToggle.addEventListener('change', () => {
        state.settings.smartPatchMode = dom.devSmartPatchToggle.checked;
        saveSettings();
        showToast(dom.devSmartPatchToggle.checked ? 'Smart Surgical Edit ON (70–95% fewer tokens)' : 'Smart Edit OFF (full file rewrites)');
      });
    }
    if (dom.devAutoContinueToggle) {
      dom.devAutoContinueToggle.addEventListener('change', () => {
        state.settings.autoContinueCode = dom.devAutoContinueToggle.checked;
        saveSettings();
        showToast(dom.devAutoContinueToggle.checked ? 'Auto-Continue Coding ON' : 'Auto-Continue Coding OFF');
      });
    }
    if (dom.devAutoVerifyToggle) {
      dom.devAutoVerifyToggle.addEventListener('change', () => {
        state.settings.devAutoVerify = dom.devAutoVerifyToggle.checked;
        saveSettings();
        showToast(dom.devAutoVerifyToggle.checked ? 'Autonomous Verify & Self-Heal ON (max 1 repair pass)' : 'Autonomous Verify OFF');
      });
    }

    // New Chat & Sidebar Actions
    dom.newChatBtn.addEventListener('click', () => { createNewChat('New Chat'); closeMobileSidebar(); dom.promptInput.focus(); });
    dom.sidebarAddModelBtn.addEventListener('click', () => openSettingsModal('vault'));
    dom.clearAllChatsBtn.addEventListener('click', () => {
      if (state.chats.length === 0) return;
      if (confirm('Delete all saved chat history?')) {
        state.chats = []; state.activeChatId = null; saveChats(); renderChatHistory(); renderMessages();
      }
    });
    dom.chatSearchInput.addEventListener('input', renderChatHistory);
    dom.shadeObsidianBtn.addEventListener('click', () => applyShade('obsidian'));
    dom.shadeGraphiteBtn.addEventListener('click', () => applyShade('graphite'));
    dom.exportChatBtn.addEventListener('click', exportActiveChatMarkdown);
    if (dom.exportChatTxtBtn) dom.exportChatTxtBtn.addEventListener('click', exportActiveChatTxt);
    if (dom.topbarExportTxtBtn) dom.topbarExportTxtBtn.addEventListener('click', exportActiveChatTxt);
    if (dom.toggleErrorLogBtn) dom.toggleErrorLogBtn.addEventListener('click', () => toggleErrorLogDrawer());
    if (dom.closeErrorLogBtn) dom.closeErrorLogBtn.addEventListener('click', () => toggleErrorLogDrawer(false));
    if (dom.clearErrorLogBtn) {
      dom.clearErrorLogBtn.addEventListener('click', () => {
        state.errorLogs = [];
        renderErrorLogDrawer();
        showToast('Cleared error log');
      });
    }
    if (dom.copyLatestErrorBtn) {
      dom.copyLatestErrorBtn.addEventListener('click', () => {
        if (!state.errorLogs.length) { showToast('No errors logged yet.'); return; }
        copyText(formatErrorLogEntryText(state.errorLogs[0]));
        showToast('Copied latest error report (keys redacted)!');
      });
    }
    if (dom.copyAllErrorsBtn) {
      dom.copyAllErrorsBtn.addEventListener('click', () => {
        if (!state.errorLogs.length) { showToast('No errors logged yet.'); return; }
        const header = `=== TCX AI v67 DIAGNOSTIC ERROR LOG (${state.errorLogs.length} entries) ===\nBrowser: ${navigator.userAgent}\nOrigin: ${window.location.origin}\n\n`;
        const body = state.errorLogs.map(formatErrorLogEntryText).join('\n\n----------------------------------------\n\n');
        copyText(header + body);
        showToast(`Copied all ${state.errorLogs.length} error log(s)!`);
      });
    }
    if (dom.errorLogFilters) {
      dom.errorLogFilters.addEventListener('click', (e) => {
        const btn = e.target.closest('.err-filter-btn');
        if (!btn) return;
        state.errorLogFilter = btn.dataset.errFilter || 'all';
        dom.errorLogFilters.querySelectorAll('.err-filter-btn').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderErrorLogDrawer();
      });
    }
    dom.openSettingsSidebarBtn.addEventListener('click', () => openSettingsModal('vault'));
    dom.apiKeyStatusPill.addEventListener('click', () => openSettingsModal('vault'));
    dom.bannerOpenSettingsBtn.addEventListener('click', () => openSettingsModal('gemini'));
    if (dom.bannerOpenModalBtn) dom.bannerOpenModalBtn.addEventListener('click', () => openSettingsModal('modalcom'));
    dom.bannerOpenProxyBtn.addEventListener('click', () => openSettingsModal('vault'));
    dom.dropdownManageVaultBtn.addEventListener('click', () => { closeModelDropdown(); openSettingsModal('vault'); });

    // Unified Model Picker Dropdown
    dom.modelPickerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !dom.modelDropdown.classList.contains('open');
      dom.modelDropdown.classList.toggle('open', willOpen);
      dom.modelPickerBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) { renderModelDropdown(); setTimeout(() => dom.modelSearchInput?.focus(), 60); }
    });
    document.addEventListener('click', (e) => { if (!dom.modelPicker.contains(e.target)) closeModelDropdown(); });
    dom.modelSearchInput.addEventListener('input', renderModelDropdown);
    dom.dropdownFilterBar.querySelectorAll('.dd-filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dropdownFilter = btn.dataset.filter || 'all';
        dom.dropdownFilterBar.querySelectorAll('.dd-filter').forEach((b) => b.classList.toggle('active', b === btn));
        renderModelDropdown();
      });
    });

    dom.applyCustomModelBtn.addEventListener('click', () => {
      const id = dom.customModelInput.value.trim();
      if (!id) return;
      const activeVault = getActiveVaultEntry();
      if (activeVault) {
        state.settings.proxyModel = id;
        state.settings.activeVaultId = null;
        state.settings.provider = activeVault.engine === 'gemini' ? 'gemini' : 'proxy';
        if (activeVault.engine === 'gemini') state.settings.model = id.replace(/^models\//, '');
        saveSettings(); renderAllModelUI(); showToast(`Using ${id}`);
      } else {
        selectBuiltInGeminiModel(id);
      }
      dom.customModelInput.value = '';
      closeModelDropdown();
    });
    dom.customModelInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); dom.applyCustomModelBtn.click(); } });

    dom.quickStarCurrentBtn.addEventListener('click', () => {
      const modelId = dom.customModelInput.value.trim() || getActiveModelId();
      if (!modelId) return;
      const activeVault = getActiveVaultEntry();
      const isGemini = activeVault ? activeVault.engine === 'gemini' : state.settings.provider === 'gemini';
      const url = activeVault?.url || (isGemini ? getGeminiBase() : state.settings.proxyUrl);
      const apiKey = activeVault?.apiKey || (isGemini ? state.apiKey : state.settings.proxyApiKey);
      const providerName = activeVault?.providerName || getActiveProviderLabel();

      if (state.vaultModels.some((v) => v.modelId === modelId && v.url === url)) {
        showToast(`"${modelId}" is already in your Vault!`); return;
      }
      const entry = {
        id: 'vault_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        providerName, engine: isGemini ? 'gemini' : 'openai',
        type: state.settings.genMode || inferModelType(modelId),
        useRelay: Boolean(activeVault?.useRelay || isCorsRestrictedHost(url)),
        modelId, url, apiKey, headers: activeVault?.headers || state.settings.proxyCustomHeaders || ''
      };
      state.vaultModels.unshift(entry);
      saveVaultModels();
      activateVaultModel(entry.id);
      dom.customModelInput.value = '';
    });

    // Studio Mode & Media Selectors
    document.querySelectorAll('.studio-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => setGenMode(btn.dataset.genMode));
    });
    if (dom.imageQuickEngineSelect) {
      dom.imageQuickEngineSelect.addEventListener('change', () => {
        const eng = dom.imageQuickEngineSelect.value;
        state.settings.activeVaultId = null;
        state.settings.imageEngine = eng;
        if (eng === 'pollinations_free') {
          state.settings.imageModel = 'flux';
          state.settings.imageProxyUrl = '';
        } else if (eng === 'nvidia_nim_image') {
          state.settings.imageModel = 'black-forest-labs/flux-3-image-klein';
          state.settings.imageProxyUrl = 'https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux-3-image-klein';
        } else if (eng === 'gemini_native') {
          state.settings.imageModel = 'gemini-3.1-flash-image';
          state.settings.imageProxyUrl = '';
        } else if (eng === 'openai_chat_image') {
          state.settings.imageModel = 'google/gemini-3.1-flash-image';
          if (!state.settings.imageProxyUrl) state.settings.imageProxyUrl = 'https://openrouter.ai/api/v1/chat/completions';
        } else if (eng === 'openai_images') {
          state.settings.imageModel = 'gpt-image-1';
          if (!state.settings.imageProxyUrl) state.settings.imageProxyUrl = 'https://api.openai.com/v1/images/generations';
        }
        saveSettings();
        renderAllModelUI();
        showToast(`Image Engine: ${dom.imageQuickEngineSelect.options[dom.imageQuickEngineSelect.selectedIndex]?.text || eng}`);
      });
    }
    dom.imageAspectSelect.addEventListener('change', () => { state.settings.imageAspect = dom.imageAspectSelect.value; saveSettings(); });
    dom.imageCountSelect.addEventListener('change', () => { state.settings.imageCount = parseInt(dom.imageCountSelect.value, 10) || 1; saveSettings(); });
    dom.videoAspectSelect.addEventListener('change', () => { state.settings.videoAspect = dom.videoAspectSelect.value; saveSettings(); });
    dom.videoDurationSelect.addEventListener('change', () => { state.settings.videoDuration = parseInt(dom.videoDurationSelect.value, 10) || 5; saveSettings(); });

    // Starter Cards & Chips
    document.querySelectorAll('.starter-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (card.dataset.prompt) sendMessage(card.dataset.prompt, card.dataset.mode || 'chat');
      });
    });
    if (dom.commandChips) {
      dom.commandChips.querySelectorAll('.chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          dom.promptInput.value = (chip.dataset.cmd || '') + dom.promptInput.value;
          autoResizeTextarea(); dom.promptInput.focus();
        });
      });
    }

    // Chat Scroll & Composer
    dom.chatScrollArea.addEventListener('scroll', updateScrollBottomBtn, { passive: true });
    dom.scrollToBottomBtn.addEventListener('click', () => scrollToBottom(true, true));
    dom.promptInput.addEventListener('input', () => {
      autoResizeTextarea();
      updateMentionPopover();
      scheduleLiveTokenMeterUpdate(140);
    });
    dom.promptInput.addEventListener('keydown', (e) => {
      if (!dom.mentionPopover.classList.contains('hidden') && state.mentionItems.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          state.mentionActiveIdx = (state.mentionActiveIdx + 1) % state.mentionItems.length;
          renderMentionPopover();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          state.mentionActiveIdx = (state.mentionActiveIdx - 1 + state.mentionItems.length) % state.mentionItems.length;
          renderMentionPopover();
          return;
        }
        if (e.key === 'Enter' || e.key === 'Tab') {
          e.preventDefault();
          insertMention(state.mentionItems[state.mentionActiveIdx].id);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          dom.mentionPopover.classList.add('hidden');
          return;
        }
      }
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });
    dom.promptInput.addEventListener('paste', (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files = [];
      for (const item of items) { if (item.kind === 'file') { const f = item.getAsFile(); if (f) files.push(f); } }
      if (files.length > 0) { e.preventDefault(); handleFileSelect(files); showToast(`Pasted ${files.length} file(s)`); }
    });

    let dragCounter = 0;
    dom.chatPane.addEventListener('dragenter', (e) => { e.preventDefault(); dragCounter++; dom.dropOverlay.classList.add('visible'); });
    dom.chatPane.addEventListener('dragover', (e) => { e.preventDefault(); });
    dom.chatPane.addEventListener('dragleave', (e) => { e.preventDefault(); dragCounter = Math.max(0, dragCounter - 1); if (dragCounter === 0) dom.dropOverlay.classList.remove('visible'); });
    dom.chatPane.addEventListener('drop', (e) => { e.preventDefault(); dragCounter = 0; dom.dropOverlay.classList.remove('visible'); if (e.dataTransfer?.files?.length) handleFileSelect(e.dataTransfer.files); });

    dom.sendBtn.addEventListener('click', () => sendMessage());
    dom.stopBtn.addEventListener('click', () => {
      cancelAllGenerationLoops(true);
      showToast('Stopped generation & canceled auto-retries.');
    });
    if (dom.composerPlusBtn) {
      dom.composerPlusBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.isRecording && state.recognition) {
          state.recognition.stop();
          return;
        }
        toggleAttachMenu();
      });
    }
    if (dom.composerAttachMenu) {
      dom.composerAttachMenu.querySelectorAll('label.attach-menu-item').forEach((lbl) => {
        lbl.addEventListener('click', () => { setTimeout(closeAttachMenu, 60); });
      });
    }
    document.addEventListener('click', (e) => {
      if (dom.composerPlusWrap && !dom.composerPlusWrap.contains(e.target)) closeAttachMenu();
    });
    dom.imageUploadInput.addEventListener('change', (e) => { closeAttachMenu(); if (e.target.files?.length) { handleFileSelect(e.target.files, false); e.target.value = ''; } });
    dom.fileInput.addEventListener('change', (e) => { closeAttachMenu(); if (e.target.files?.length) { handleFileSelect(e.target.files, false); e.target.value = ''; } });
    dom.folderUploadInput.addEventListener('change', (e) => { closeAttachMenu(); if (e.target.files?.length) { handleFolderFilesUpload(e.target.files, false); e.target.value = ''; } });
    dom.voiceInputBtn.addEventListener('click', toggleVoiceInput);

    // Workbench Controls (Preview, HTTP Bar, Device Switcher, Line-Numbered Editor & Terminal)
    dom.toggleWorkbenchBtn.addEventListener('click', () => toggleWorkbench());
    dom.wbCloseBtn.addEventListener('click', () => {
      if (state.settings.devMode) toggleDevMode(false);
      toggleWorkbench(false);
    });
    document.querySelectorAll('.wb-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchWorkbenchTab(tab.dataset.tab));
    });
    dom.wbRunBtn.addEventListener('click', runWorkbenchCode);

    dom.wbPreviewGoBtn.addEventListener('click', renderHtmlPreviewFast);
    dom.wbPreviewUrlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); renderHtmlPreviewFast(); } });
    document.querySelectorAll('.device-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vp = btn.dataset.viewport || 'desktop';
        document.querySelectorAll('.device-btn').forEach((b) => b.classList.toggle('active', b === btn));
        dom.wbPreviewStage.className = `preview-stage viewport-${vp}`;
      });
    });

    let editorCheckpointArmed = true;
    let editorCheckpointTimer = null;
    dom.wbCodeEditor.addEventListener('input', () => {
      if (state.activeFile) {
        if (editorCheckpointArmed) {
          pushCheckpoint(`Edit ${state.activeFile}`);
          editorCheckpointArmed = false;
        }
        clearTimeout(editorCheckpointTimer);
        editorCheckpointTimer = setTimeout(() => { editorCheckpointArmed = true; }, 1200);
        state.projectFiles[state.activeFile] = dom.wbCodeEditor.value;
        state.dirtyFiles.add(state.activeFile);
      }
      updateEditorLineNumbers();
      const lang = dom.wbLangSelect.value;
      if (dom.wbAutoRunToggle.checked && ['html', 'css', 'javascript'].includes(lang)) {
        clearTimeout(autoRunTimer);
        autoRunTimer = setTimeout(() => {
          saveProjectLocal();
          if (dom.wbPreviewPanel.classList.contains('active') || state.settings.devMode) renderHtmlPreviewFast();
        }, 320);
      }
    });

    dom.wbCodeEditor.addEventListener('scroll', () => {
      dom.wbLineNumbers.scrollTop = dom.wbCodeEditor.scrollTop;
    });

    dom.wbCodeEditor.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = dom.wbCodeEditor.selectionStart;
        const end = dom.wbCodeEditor.selectionEnd;
        dom.wbCodeEditor.value = dom.wbCodeEditor.value.slice(0, start) + '  ' + dom.wbCodeEditor.value.slice(end);
        dom.wbCodeEditor.selectionStart = dom.wbCodeEditor.selectionEnd = start + 2;
        dom.wbCodeEditor.dispatchEvent(new Event('input'));
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runWorkbenchCode();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveSingleFile(state.activeFile);
      }
    });

    dom.wbAutoRunToggle.addEventListener('change', () => { state.settings.wbAutoRun = dom.wbAutoRunToggle.checked; saveSettings(); });
    dom.wbSaveFileBtn.addEventListener('click', () => saveSingleFile(state.activeFile));
    dom.wbCopyBtn.addEventListener('click', () => { copyText(dom.wbCodeEditor.value); showToast(`Copied ${state.activeFile || 'code'}`); });
    dom.wbDownloadBtn.addEventListener('click', () => { downloadFile(state.activeFile || 'tcx-file.html', dom.wbCodeEditor.value, 'text/plain;charset=utf-8'); });
    dom.wbPopoutBtn.addEventListener('click', () => {
      const urlVal = (dom.wbPreviewUrlInput?.value || '').trim();
      if (/^https?:\/\//i.test(urlVal)) { window.open(urlVal, '_blank', 'noopener,noreferrer'); return; }
      const blob = new Blob([bundleProjectHtml()], { type: 'text/html' });
      window.open(URL.createObjectURL(blob), '_blank', 'noopener,noreferrer');
    });

    dom.wbClearConsoleBtn.addEventListener('click', clearWorkbenchConsole);
    dom.wbCopyConsoleBtn.addEventListener('click', () => {
      const txt = state.consoleLogs.map((l) => `[${l.time}] ${l.level.toUpperCase()}: ${l.text}`).join('\n');
      copyText(txt || '');
      showToast('Console output copied');
    });
    dom.wbTerminalRunBtn.addEventListener('click', () => runConsoleCommand());
    dom.wbTerminalInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runConsoleCommand(); } });

    // V30 Agent Mode Switcher (Build | Plan | Ask), Context Budget, Token Meter, TCX.md & /compact
    if (dom.agentExecSwitch) {
      dom.agentExecSwitch.querySelectorAll('.agent-exec-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.settings.agentMode = btn.dataset.agentMode || 'build';
          saveSettings();
          syncActiveModelTokenUI();
          const labels = {
            build: 'Build Mode — AI writes & patches files cleanly',
            plan: (state.settings.thinkingMode === 'off')
              ? 'Plan Mode — Tip: tap High or Max in Think for deeper plans'
              : 'Plan Mode — AI outlines plan first with zero edits',
            ask: 'Ask Mode — Read-only Q&A without changing files'
          };
          showToast(labels[state.settings.agentMode] || 'Mode updated');
        });
      });
    }
    if (dom.singleShotBtn) {
      dom.singleShotBtn.addEventListener('click', () => {
        state.settings.singleShotMode = !state.settings.singleShotMode;
        saveSettings();
        syncActiveModelTokenUI();
        showToast(
          state.settings.singleShotMode
            ? '1-RPM Single-Shot Mode ON — strictly 1 API request per chat turn + automatic 60s pacer!'
            : '1-RPM Single-Shot Mode OFF (auto-detected 1-RPM models still stay protected!)'
        );
      });
    }
    if (dom.singleShotSettingsToggle) {
      dom.singleShotSettingsToggle.addEventListener('change', () => {
        state.settings.singleShotMode = dom.singleShotSettingsToggle.checked;
        syncActiveModelTokenUI();
      });
    }
    if (dom.unlimitedTokenBtn) {
      dom.unlimitedTokenBtn.addEventListener('click', () => {
        state.settings.unlimitedTokens = !state.settings.unlimitedTokens;
        saveSettings();
        syncActiveModelTokenUI();
        showToast(
          state.settings.unlimitedTokens
            ? '∞ No Limit ON — Full live workspace files & max output (Surgical Edit + Requirements Memory kept ON!)'
            : '∞ No Limit OFF — Smart token-saving restored'
        );
      });
    }
    if (dom.unlimitedTokenSettingsToggle) {
      dom.unlimitedTokenSettingsToggle.addEventListener('change', () => {
        state.settings.unlimitedTokens = dom.unlimitedTokenSettingsToggle.checked;
        syncActiveModelTokenUI();
      });
    }
    if (dom.contextBudgetSelect) {
      dom.contextBudgetSelect.addEventListener('change', () => {
        state.settings.contextBudgetMode = dom.contextBudgetSelect.value || 'smart';
        saveSettings();
        syncActiveModelTokenUI();
        const tips = {
          smart: 'Smart Context: Repo Map + only relevant/pinned files',
          eco: 'Eco Context: Minimal tokens (last 6 turns + pinned/named files only)',
          full: 'Full Context: Sending all project files every turn'
        };
        showToast(tips[state.settings.contextBudgetMode] || 'Context updated');
      });
    }
    if (dom.liveTokenMeterBtn) {
      dom.liveTokenMeterBtn.addEventListener('click', () => {
        const chat = getActiveChat();
        if (chat && chat.messages.length > 4) {
          compactCurrentChatHistory(false);
        } else {
          showToast(dom.liveTokenMeterBtn.title.replace(/\n/g, ' | '));
        }
      });
    }
    if (dom.devRulesFileBtn) dom.devRulesFileBtn.addEventListener('click', openOrCreateProjectRulesFile);
    if (dom.chatProjectRulesBtn) dom.chatProjectRulesBtn.addEventListener('click', openOrCreateProjectRulesFile);
    if (dom.devCompactHistoryBtn) dom.devCompactHistoryBtn.addEventListener('click', () => compactCurrentChatHistory(false));
    if (dom.chatProjectCompactBtn) dom.chatProjectCompactBtn.addEventListener('click', () => compactCurrentChatHistory(false));

    // Chat Project Memory Bar actions (Simple Chat Mode)
    if (dom.chatProjectZipBtn) {
      dom.chatProjectZipBtn.addEventListener('click', () => {
        const activeChat = getActiveChat();
        const filesMap = getActiveWorkspaceFiles(activeChat);
        const names = Object.keys(filesMap);
        if (names.length === 0) return;
        const bin = (state.lastUploadedZip && (!state.lastUploadedZip.chatId || state.lastUploadedZip.chatId === activeChat?.id))
          ? state.lastUploadedZip.binaryFiles
          : null;
        const zipBlob = createZipBlob(filesMap, bin);
        const slug = (activeChat?.title || 'tcx-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'tcx-project';
        downloadFile(`${slug}.zip`, zipBlob, 'application/zip');
        showToast(`Downloaded full project (${names.length} files)`);
      });
    }
    if (dom.chatProjectPreviewBtn) {
      dom.chatProjectPreviewBtn.addEventListener('click', () => {
        const filesMap = getActiveWorkspaceFiles();
        if (Object.keys(filesMap).length === 0) return;
        if (!state.settings.devMode) setWorkspaceMode('dev', true);
        applyGeneratedFilesToWorkspace(filesMap, true);
      });
    }
    if (dom.chatProjectClearBtn) {
      dom.chatProjectClearBtn.addEventListener('click', () => {
        const activeChat = getActiveChat();
        if (activeChat) {
          activeChat.projectFiles = {};
          activeChat._workspaceCleared = true;
        }
        state.pendingWorkspaceFiles = null;
        state.pinnedContextFiles.clear();
        if (state.lastUploadedZip && state.lastUploadedZip.chatId === activeChat?.id) state.lastUploadedZip = null;
        saveChats();
        renderChatProjectContextBar();
        showToast('Cleared project file memory from this chat (back to pure chat)');
      });
    }

    // Live Preview Runtime Error Bar actions
    if (dom.wbPreviewDismissErrBtn) {
      dom.wbPreviewDismissErrBtn.addEventListener('click', hidePreviewRuntimeError);
    }
    if (dom.wbPreviewOpenConsoleBtn) {
      dom.wbPreviewOpenConsoleBtn.addEventListener('click', () => {
        switchWorkbenchTab('console');
        if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('console');
      });
    }
    const triggerPreviewErrorFix = (deepBoost = false) => {
      const errors = state.consoleLogs
        .filter((l) => ['error', 'stderr'].includes(l.level))
        .slice(-6)
        .map((l) => `${l.level.toUpperCase()}: ${l.text}`)
        .join('\n') || dom.wbPreviewErrorMsg?.textContent || 'Runtime error in preview';
      const allNames = Object.keys(state.projectFiles).sort();
      const snippets = extractErrorLineSnippets(errors, state.projectFiles);
      const prompt =
        `Fix the runtime error(s) below in our project (${allNames.join(', ')}).\n` +
        `Rules: Trace the root cause first. Do NOT rewrite unchanged files and do NOT collapse the multi-file project into a single file. Use surgical SEARCH/REPLACE edits inside \`\`\`edit:filename (or \`\`\`patch:filename) ONLY for the broken file(s).\n\n` +
        `Runtime error output:\n${errors}${snippets}`;
      hidePreviewRuntimeError();
      if (window.innerWidth <= 960 && state.settings.devMode) setMobileDevView('chat');
      sendMessage(prompt, 'chat', deepBoost ? { thinkingOverride: 'high' } : {});
    };
    if (dom.wbPreviewAutoFixBtn) {
      dom.wbPreviewAutoFixBtn.addEventListener('click', () => triggerPreviewErrorFix(false));
    }
    if (dom.wbPreviewDeepFixBtn) {
      dom.wbPreviewDeepFixBtn.addEventListener('click', () => triggerPreviewErrorFix(true));
    }

    dom.wbAskAiFixBtn.addEventListener('click', () => {
      const errors = state.consoleLogs
        .filter((l) => ['error', 'stderr', 'warn'].includes(l.level))
        .map((l) => `${l.level.toUpperCase()}: ${l.text}`)
        .join('\n');
      const fname = state.activeFile || 'index.html';
      const lang = detectLangFromFilename(fname);
      const useSmartEdit = state.settings.smartPatchMode !== false;
      const alreadyInCtx = state.settings.devMode && state.settings.devIncludeContext && state.projectFiles[fname] !== undefined;
      const fixPrompt = useSmartEdit
        ? `Fix the bug(s) in ${fname} based on this console output. Do NOT rewrite unchanged code — output ONLY surgical SEARCH/REPLACE edits inside \`\`\`edit:${fname} (or Hashline ops in \`\`\`patch:${fname}).\n\nConsole output:\n${errors || 'General review & fix'}${alreadyInCtx ? '' : `\n\n\`\`\`${lang}:${fname}\n${dom.wbCodeEditor.value}\n\`\`\``}`
        : `Fix the bugs in ${fname} based on this console output and return the complete corrected file(s).\n\nConsole output:\n${errors || 'General review & fix'}\n\n\`\`\`${lang}:${fname}\n${dom.wbCodeEditor.value}\n\`\`\``;
      if (window.innerWidth <= 960) {
        if (state.settings.devMode) setMobileDevView('chat');
        else toggleWorkbench(false);
      }
      sendMessage(fixPrompt, 'chat');
    });

    window.addEventListener('message', (e) => {
      if (!e.data) return;
      if (e.data.source === 'tcx-workbench-console') {
        const lvl = e.data.level || 'log';
        const txt = e.data.text || '';
        appendConsoleLog(lvl, txt);
        if (lvl === 'error' || lvl === 'stderr') {
          showPreviewRuntimeError(txt);
          if (Array.isArray(state.previewVerifyCapture) && state.previewVerifyCapture.length < 5) {
            state.previewVerifyCapture.push(`Runtime ${lvl.toUpperCase()}: ${txt}`);
          }
        }
      } else if (e.data.source === 'tcx-py-action') {
        if (e.data.action === 'convert-web') {
          triggerConvertPythonToWeb(state.activeFile);
        } else if (e.data.action === 'download-py') {
          const fname = state.activeFile || 'main.py';
          downloadFile(fname, state.projectFiles[fname] || dom.wbCodeEditor.value || '', 'text/x-python;charset=utf-8');
          showToast(`Downloaded ${fname}`);
        } else if (e.data.action === 'open-bridge') {
          openSettingsModal('bridge');
        }
      }
    });

    // Settings Modal Tabs & Controls
    document.querySelectorAll('.modal-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchSettingsTab(tab.dataset.settingsTab));
    });
    dom.closeSettingsBtn.addEventListener('click', closeSettingsModal);
    dom.cancelSettingsBtn.addEventListener('click', closeSettingsModal);
    dom.settingsModal.addEventListener('click', (e) => { if (e.target === dom.settingsModal) closeSettingsModal(); });

    dom.toggleApiKeyVisBtn.addEventListener('click', () => {
      const hidden = dom.apiKeyInput.type === 'password';
      dom.apiKeyInput.type = hidden ? 'text' : 'password';
      dom.toggleApiKeyVisBtn.textContent = hidden ? 'Hide' : 'Show';
    });
    dom.toggleProxyKeyVisBtn.addEventListener('click', () => {
      const hidden = dom.proxyApiKeyInput.type === 'password';
      dom.proxyApiKeyInput.type = hidden ? 'text' : 'password';
      dom.toggleProxyKeyVisBtn.textContent = hidden ? 'Hide' : 'Show';
    });

    // Auto-check Relay toggle if user pastes NVIDIA NIM URL manually
    dom.proxyUrlInput.addEventListener('input', () => {
      if (isCorsRestrictedHost(dom.proxyUrlInput.value)) {
        dom.vaultUseRelayToggle.checked = true;
      }
    });

    dom.proxyPresetBar.querySelectorAll('.preset-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = PROXY_PRESETS[btn.dataset.preset];
        if (!preset) return;
        dom.vaultProviderNameInput.value = preset.name;
        dom.vaultEngineSelect.value = preset.engine;
        dom.vaultTypeSelect.value = preset.type;
        dom.proxyUrlInput.value = preset.url;
        dom.proxyModelInput.value = preset.model;
        dom.proxyCustomHeadersInput.value = preset.headers || '';
        dom.vaultUseRelayToggle.checked = Boolean(preset.useRelay);
        dom.proxyPresetBar.querySelectorAll('.preset-chip').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        const nimHint = btn.dataset.preset === 'nvidia_nim'
          ? ' Make sure PC Bridge (python tcx_bridge.py) or a CORS Relay URL is active in the "PC Bridge / NIM" tab!'
          : '';
        showSettingsFeedback(`Preset "${preset.name}" selected! Paste your API key + model ID(s) and click ★ Save Model(s) to Vault.${nimHint}`, false);
      });
    });

    // Dedicated Modal.com Tab Controls
    if (dom.modalRegionSelect) {
      dom.modalRegionSelect.addEventListener('change', () => {
        const val = dom.modalRegionSelect.value;
        if (val && val !== 'custom') {
          dom.modalEndpointUrlInput.value = val;
        }
      });
    }
    if (dom.toggleModalKeyVisBtn) {
      dom.toggleModalKeyVisBtn.addEventListener('click', () => {
        const hidden = dom.modalApiKeyInput.type === 'password';
        dom.modalApiKeyInput.type = hidden ? 'text' : 'password';
        dom.toggleModalKeyVisBtn.textContent = hidden ? 'Hide' : 'Show';
      });
    }
    if (dom.toggleModalSecretVisBtn) {
      dom.toggleModalSecretVisBtn.addEventListener('click', () => {
        const hidden = dom.modalTokenSecretInput.type === 'password';
        dom.modalTokenSecretInput.type = hidden ? 'text' : 'password';
        dom.toggleModalSecretVisBtn.textContent = hidden ? 'Hide' : 'Show';
      });
    }
    if (dom.modalQuickModels) {
      dom.modalQuickModels.querySelectorAll('.modal-model-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.modalModel) dom.modalModelIdInput.value = btn.dataset.modalModel;
          if (btn.dataset.modalUrl) {
            dom.modalEndpointUrlInput.value = btn.dataset.modalUrl;
            const opts = Array.from(dom.modalRegionSelect.options).map((o) => o.value);
            dom.modalRegionSelect.value = opts.includes(btn.dataset.modalUrl) ? btn.dataset.modalUrl : 'custom';
          }
          dom.modalQuickModels.querySelectorAll('.modal-model-chip').forEach((b) => b.classList.toggle('selected', b === btn));
        });
      });
    }

    const MODAL_WORKER_TEMPLATE = `const RELAY_VERSION = 'cf-worker-v49';
function buildCors(o) {
  return {
    'Access-Control-Allow-Origin': o || '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept, X-Target-URL, X-Extra-Headers, X-TCX-Token',
    'Access-Control-Expose-Headers': 'X-TCX-Relay, X-TCX-Upstream-Status, Retry-After',
    'Vary': 'Origin'
  };
}
export default {
  async fetch(request) {
    const cors = buildCors(request.headers.get('Origin') || '*');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      const target = new URL(request.url).searchParams.get('url') || request.headers.get('X-Target-URL') || '';
      if (!/^https?:\\/\\//i.test(target)) return new Response(JSON.stringify({ ok: true, relay: RELAY_VERSION }), { headers: { ...cors, 'Content-Type': 'application/json', 'X-TCX-Relay': RELAY_VERSION } });
      const h = new Headers({ 'User-Agent': 'OpenAI/JS 4.85.0' });
      for (const k of ['Authorization', 'Content-Type', 'Accept']) { const v = request.headers.get(k); if (v) h.set(k, v); }
      const body = request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.arrayBuffer();
      let res = null;
      for (let i = 0; i < 3; i++) {
        res = await fetch(target, { method: request.method, headers: h, body, redirect: 'follow' });
        if ((res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504) && i < 2) {
          if (res.status === 429 && /plan credits|payment method|spend limit|insufficient_quota|billing/i.test(await res.clone().text().catch(() => ''))) break;
          await new Promise(r => setTimeout(r, 1500 * Math.pow(2, i) + Math.floor(Math.random() * 500)));
          continue;
        }
        break;
      }
      const outH = new Headers(cors);
      outH.set('Content-Type', res.headers.get('Content-Type') || 'application/json');
      outH.set('X-TCX-Relay', RELAY_VERSION);
      outH.set('X-TCX-Upstream-Status', String(res.status));
      if (res.headers.get('Retry-After')) outH.set('Retry-After', res.headers.get('Retry-After'));
      return new Response(res.body, { status: res.status, headers: outH });
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Worker relay error: ' + (err?.message || String(err)) }), { status: 502, headers: { ...cors, 'Content-Type': 'application/json', 'X-TCX-Relay': RELAY_VERSION } });
    }
  }
};`;

    if (dom.copyModalWorkerBtn) {
      dom.copyModalWorkerBtn.addEventListener('click', () => {
        copyText(MODAL_WORKER_TEMPLATE);
        showSettingsFeedback('Copied Cloudflare Worker script! Paste at dash.cloudflare.com -> Workers & Pages -> Create Worker -> Deploy, then paste your *.workers.dev URL here.', false);
        showToast('Copied modal-cors-worker.js code!');
      });
    }

    function getModalFormConfig() {
      const rawUrl = (dom.modalEndpointUrlInput?.value || '').trim();
      const url = resolveChatCompletionsUrl(rawUrl);
      const apiKey = normalizeModalAuthKey(dom.modalApiKeyInput?.value || '', dom.modalTokenSecretInput?.value || '');
      const modelIds = (dom.modalModelIdInput?.value || '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
      const routeMode = dom.modalRouteSelect?.value || 'smart_auto';
      const workerUrl = (dom.modalWorkerUrlInput?.value || '').trim();
      if (workerUrl !== (state.settings.corsRelayUrl || '')) {
        state.settings.corsRelayUrl = workerUrl;
        if (dom.corsRelayUrlInput) dom.corsRelayUrlInput.value = workerUrl;
      }
      state.settings.modalRoute = routeMode;
      saveSettings();
      const useRelay = routeMode === 'php_relay' || routeMode === 'worker';
      return { rawUrl, url, apiKey, modelIds, routeMode, useRelay };
    }

    function saveModalModelsToVault(explicitIds = null) {
      const cfg = getModalFormConfig();
      const ids = explicitIds || cfg.modelIds;
      if (!cfg.url) { showSettingsFeedback('Enter your Modal.com endpoint URL first.', true); return; }
      if (!ids.length) { showSettingsFeedback('Enter a Modal model ID (e.g. zai-org/GLM-5-FP8) or click Fetch Modal Models.', true); return; }

      let added = 0;
      let lastId = null;
      ids.forEach((modelId) => {
        const existing = state.vaultModels.find((v) => v.modelId === modelId && v.url === cfg.url && v.engine === 'openai');
        if (existing) {
          existing.providerName = 'Modal.com';
          existing.apiKey = cfg.apiKey || existing.apiKey;
          existing.useRelay = cfg.useRelay;
          existing.routeMode = cfg.routeMode;
          lastId = existing.id;
        } else {
          const entry = {
            id: 'vault_modal_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            providerName: 'Modal.com',
            engine: 'openai',
            type: inferModelType(modelId),
            useRelay: cfg.useRelay,
            routeMode: cfg.routeMode,
            modelId,
            url: cfg.url,
            apiKey: cfg.apiKey,
            headers: ''
          };
          state.vaultModels.unshift(entry);
          lastId = entry.id;
          added++;
        }
      });

      saveVaultModels();
      if (lastId) activateVaultModel(lastId, true);
      renderAllModelUI();
      const msg = added > 0
        ? `Saved & activated Modal.com (${ids[0]}) using "${cfg.routeMode}" route!`
        : `Updated & activated Modal.com (${ids[0]}) using "${cfg.routeMode}" route!`;
      showSettingsFeedback(msg, false);
      showToast(msg);
    }

    function renderModalFetchedList() {
      dom.modalFetchedCount.textContent = `Modal Models (${state.modalFetchedModels.length})`;
      dom.modalFetchedList.innerHTML = '';
      if (!state.modalFetchedModels.length) {
        dom.modalFetchedList.innerHTML = '<div class="history-empty">No models returned by /v1/models.</div>';
        return;
      }
      state.modalFetchedModels.forEach((m) => {
        const row = document.createElement('div');
        row.className = 'bulk-model-row';
        row.innerHTML = `
          <label>
            <input type="checkbox" ${m.checked ? 'checked' : ''} />
            <span>${escapeHtml(m.id)}</span>
          </label>
          <button type="button" class="mini-btn use-one-modal">Pick</button>
        `;
        row.querySelector('input').addEventListener('change', (e) => { m.checked = e.target.checked; });
        row.querySelector('.use-one-modal').addEventListener('click', () => {
          dom.modalModelIdInput.value = m.id;
          saveModalModelsToVault([m.id]);
        });
        dom.modalFetchedList.appendChild(row);
      });
    }

    if (dom.modalSaveAndUseBtn) {
      dom.modalSaveAndUseBtn.addEventListener('click', () => saveModalModelsToVault(null));
    }

    if (dom.modalFetchListBtn) {
      dom.modalFetchListBtn.addEventListener('click', async () => {
        const cfg = getModalFormConfig();
        if (!cfg.rawUrl) { showSettingsFeedback('Enter your Modal endpoint URL first.', true); return; }
        const modelsUrl = resolveProxyModelsUrl(cfg.rawUrl);
        try {
          showSettingsFeedback(`Fetching Modal models from ${modelsUrl} (${cfg.routeMode})...`, false);
          const headers = buildProxyHeaders(cfg.apiKey, '');
          delete headers['Content-Type'];
          const res = await smartFetch(modelsUrl, { method: 'GET', headers }, null, {
            routeMode: cfg.routeMode,
            onStatus: (s) => showSettingsFeedback(s, false)
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data?.error?.message || data?.detail || data?.error || `HTTP ${res.status}`);
          const rawList = Array.isArray(data.data) ? data.data : Array.isArray(data.models) ? data.models : [];
          const list = rawList
            .map((item) => {
              const id = typeof item === 'string' ? item : (item.id || item.name || '');
              return id ? { id, checked: false } : null;
            })
            .filter(Boolean);
          if (!list.length) throw new Error('Modal /v1/models returned 0 models — enter your exact model ID manually.');
          list.sort((a, b) => compareModelsBestFirst(a.id, b.id, { url: cfg.rawUrl }, { url: cfg.rawUrl }));
          state.modalFetchedModels = list;
          dom.modalFetchedPanel.classList.remove('hidden');
          renderModalFetchedList();
          showSettingsFeedback(`Found ${list.length} Modal model(s)! Click "Pick" or check multiple & click "Save Checked to Vault".`, false);
        } catch (err) {
          showSettingsFeedback(`Could not fetch Modal models: ${err.message}`, true);
        }
      });
    }

    if (dom.modalSaveCheckedBtn) {
      if (dom.modalSelectAllBtn) {
        dom.modalSelectAllBtn.addEventListener('click', () => {
          state.modalFetchedModels.forEach((m) => { m.checked = true; });
          renderModalFetchedList();
        });
      }
      if (dom.modalDeselectAllBtn) {
        dom.modalDeselectAllBtn.addEventListener('click', () => {
          state.modalFetchedModels.forEach((m) => { m.checked = false; });
          renderModalFetchedList();
        });
      }
      dom.modalSaveCheckedBtn.addEventListener('click', () => {
        const checked = state.modalFetchedModels.filter((m) => m.checked).map((m) => m.id);
        if (!checked.length) { showSettingsFeedback('Check at least one Modal model first.', true); return; }
        saveModalModelsToVault(checked);
        dom.modalFetchedPanel.classList.add('hidden');
      });
    }

    if (dom.modalHideFetchedBtn) {
      dom.modalHideFetchedBtn.addEventListener('click', () => dom.modalFetchedPanel.classList.add('hidden'));
    }

    if (dom.modalTestConnBtn) {
      dom.modalTestConnBtn.addEventListener('click', async () => {
        const cfg = getModalFormConfig();
        if (!cfg.url) { showSettingsFeedback('Enter your Modal endpoint URL first.', true); return; }
        const model = cfg.modelIds[0];
        if (!model) { showSettingsFeedback('Enter a Modal Model ID (e.g. zai-org/GLM-5-FP8) first.', true); return; }
        try {
          showSettingsFeedback(`Testing Modal.com (${model}) via ${cfg.routeMode}...`, false);
          const headers = buildProxyHeaders(cfg.apiKey, '');
          const res = await smartFetch(
            cfg.url,
            {
              method: 'POST',
              headers,
              body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Reply OK' }], max_tokens: 32, stream: false })
            },
            null,
            {
              routeMode: cfg.routeMode,
              onStatus: (s) => showSettingsFeedback(s, false)
            }
          );
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            const msg = data?.error?.message || data?.detail || data?.error || data?.message || `HTTP ${res.status}`;
            throw new Error(msg);
          }
          const msgObj = data?.choices?.[0]?.message;
          const reply = extractTextFromOpenAIMessage(msgObj) || extractReasoningChunk(msgObj) || 'OK';
          const viaTag = res.headers.get('x-tcx-relay') || 'direct-browser';
          showSettingsFeedback(`Modal.com Connected (${viaTag})! "${model}" replied: ${reply.slice(0, 80)}`, false);
        } catch (err) {
          showSettingsFeedback(`Modal.com test failed: ${err.message}`, true);
        }
      });
    }

    // PC Bridge / CORS Relay Tab Buttons
    dom.testBridgeBtn.addEventListener('click', async () => {
      state.settings.bridgeUrl = dom.bridgeUrlInput.value.trim() || CONFIG.DEFAULT_BRIDGE_URL;
      saveSettings();
      const ok = await checkBridgeHealth(false);
      if (ok && state.settings.devMode) await loadFilesFromBridge();
    });

    dom.setBridgeWorkspaceBtn.addEventListener('click', async () => {
      if (!state.bridge.connected) { showSettingsFeedback('Connect PC Bridge first.', true); return; }
      const nextPath = dom.bridgeWorkspaceInput.value.trim();
      if (!nextPath) return;
      const base = (state.settings.bridgeUrl || CONFIG.DEFAULT_BRIDGE_URL).trim().replace(/\/+$/, '');
      try {
        const res = await bridgeFetch(`${base}/workspace`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: nextPath })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        state.bridge.workspace = data.workspace;
        updateBridgeUI();
        await loadFilesFromBridge();
        showSettingsFeedback(`Workspace switched to: ${data.workspace}`, false);
      } catch (err) {
        showSettingsFeedback(`Could not switch folder: ${err.message}`, true);
      }
    });

    dom.downloadBridgePyBtn.addEventListener('click', async () => {
      try {
        const res = await fetch('./tcx_bridge.py');
        if (res.ok) {
          const text = await res.text();
          downloadFile('tcx_bridge.py', text, 'text/x-python;charset=utf-8');
          showToast('Downloaded tcx_bridge.py — run with: python tcx_bridge.py');
          return;
        }
      } catch (_) {}
      showToast('tcx_bridge.py is included inside your TCX AI folder — run: python tcx_bridge.py');
    });

    dom.copyBridgeCmdBtn.addEventListener('click', () => {
      copyText('python tcx_bridge.py');
      showToast('Copied: python tcx_bridge.py');
    });
    if (dom.openBridgeHealthBtn) {
      dom.openBridgeHealthBtn.addEventListener('click', () => {
        const base = (dom.bridgeUrlInput.value.trim() || state.settings.bridgeUrl || CONFIG.DEFAULT_BRIDGE_URL).replace(/\/+$/, '');
        window.open(`${base}/health`, '_blank', 'noopener,noreferrer');
      });
    }

    // Vault Save, Fetch, Bulk Save, Test, Export & Import
    dom.saveToVaultBtn.addEventListener('click', () => saveModelsToVaultFromForm(null));
    dom.fetchProxyModelsBtn.addEventListener('click', fetchVaultProxyModels);
    dom.testProxyBtn.addEventListener('click', testVaultConnection);
    dom.bulkFetchFilterInput.addEventListener('input', renderBulkFetchList);
    if (dom.bulkSelectAllBtn) {
      dom.bulkSelectAllBtn.addEventListener('click', () => {
        const filtered = getFilteredBulkModels();
        filtered.forEach((m) => { m.checked = true; });
        renderBulkFetchList();
        showToast(`Selected all ${filtered.length} shown model(s)`);
      });
    }
    if (dom.bulkDeselectAllBtn) {
      dom.bulkDeselectAllBtn.addEventListener('click', () => {
        const filtered = getFilteredBulkModels();
        filtered.forEach((m) => { m.checked = false; });
        renderBulkFetchList();
      });
    }
    if (dom.testBulkFreeBtn) {
      dom.testBulkFreeBtn.addEventListener('click', runBulkFreeModelTest);
    }
    if (dom.stopBulkTestBtn) {
      dom.stopBulkTestBtn.addEventListener('click', () => {
        if (state.bulkTestAbort) state.bulkTestAbort.abort();
      });
    }
    if (dom.workingSelectAllBtn) {
      dom.workingSelectAllBtn.addEventListener('click', () => {
        state.workingFetchedModels.forEach((w) => { w.checked = true; });
        renderWorkingModelsList();
      });
    }
    if (dom.workingDeselectAllBtn) {
      dom.workingDeselectAllBtn.addEventListener('click', () => {
        state.workingFetchedModels.forEach((w) => { w.checked = false; });
        renderWorkingModelsList();
      });
    }
    if (dom.saveWorkingModelsBtn) {
      dom.saveWorkingModelsBtn.addEventListener('click', () => {
        const picked = state.workingFetchedModels.filter((w) => w.checked);
        if (picked.length === 0) { showSettingsFeedback('Check at least one working free model first.', true); return; }
        const byProvider = new Map();
        picked.forEach((w) => {
          const k = `${w.engine}::${w.url}::${w.apiKey}::${w.headers}::${w.providerName}`;
          if (!byProvider.has(k)) byProvider.set(k, { cfg: w, ids: [] });
          byProvider.get(k).ids.push(w.id);
        });
        for (const grp of byProvider.values()) {
          saveModelsToVaultFromForm(grp.ids, {
            engine: grp.cfg.engine,
            url: grp.cfg.url,
            apiKey: grp.cfg.apiKey,
            headers: grp.cfg.headers,
            useRelay: grp.cfg.useRelay,
            providerName: grp.cfg.providerName
          });
        }
      });
    }
    if (dom.clearWorkingModelsBtn) {
      dom.clearWorkingModelsBtn.addEventListener('click', () => {
        state.workingFetchedModels = [];
        renderWorkingModelsList();
      });
    }
    dom.closeBulkFetchBtn.addEventListener('click', () => {
      if (state.bulkTestAbort) state.bulkTestAbort.abort();
      dom.bulkFetchPanel.classList.add('hidden');
    });
    dom.saveSelectedBulkBtn.addEventListener('click', () => {
      const checked = state.bulkFetchedModels.filter((m) => m.checked).map((m) => m.id);
      if (checked.length === 0) { showSettingsFeedback('Check at least one model first.', true); return; }
      saveModelsToVaultFromForm(checked);
      dom.bulkFetchPanel.classList.add('hidden');
    });

    dom.exportVaultBtn.addEventListener('click', () => {
      if (state.vaultModels.length === 0) { showToast('No saved models in Vault.'); return; }
      downloadFile('tcx-model-vault.json', JSON.stringify(state.vaultModels, null, 2), 'application/json');
      showToast('Exported Model Vault JSON');
    });

    dom.importVaultInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await readAsText(file));
        if (!Array.isArray(parsed)) throw new Error('Invalid JSON');
        let added = 0;
        parsed.forEach((item) => {
          if (item && item.modelId && !state.vaultModels.some((v) => v.modelId === item.modelId && v.url === (item.url || ''))) {
            state.vaultModels.push({
              id: 'vault_imp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
              providerName: item.providerName || guessProviderName(item.url, item.engine),
              engine: item.engine === 'gemini' ? 'gemini' : 'openai',
              type: ['chat', 'image', 'video'].includes(item.type) ? item.type : inferModelType(item.modelId),
              useRelay: Boolean(item.useRelay || isCorsRestrictedHost(item.url)),
              modelId: item.modelId, url: item.url || '', apiKey: item.apiKey || '', headers: item.headers || ''
            });
            added++;
          }
        });
        saveVaultModels(); renderAllModelUI();
        showSettingsFeedback(`Imported ${added} model(s) into your Vault!`, false);
      } catch (err) {
        showSettingsFeedback(`Import failed: ${err.message}`, true);
      }
      e.target.value = '';
    });

    // Gemini & Media Settings Buttons
    dom.testApiKeyBtn.addEventListener('click', testGeminiConnection);
    dom.modalFetchModelsBtn.addEventListener('click', () => fetchGeminiModels(true));
    dom.clearApiKeyBtn.addEventListener('click', () => {
      dom.apiKeyInput.value = ''; state.apiKey = ''; saveSettings(); renderAllModelUI();
      showSettingsFeedback('Google Gemini API key cleared.', false);
    });

    dom.imageModelPresets.querySelectorAll('.img-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        dom.imageEngineSelect.value = btn.dataset.engine;
        dom.imageModelInput.value = btn.dataset.model;
        if (btn.dataset.url !== undefined) dom.imageProxyUrlInput.value = btn.dataset.url;
        dom.imageModelPresets.querySelectorAll('.img-preset').forEach((b) => b.classList.toggle('selected', b === btn));
      });
    });
    dom.videoModelPresets.querySelectorAll('.vid-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        dom.videoEngineSelect.value = btn.dataset.engine;
        dom.videoModelInput.value = btn.dataset.model;
        if (btn.dataset.url) dom.videoProxyUrlInput.value = btn.dataset.url;
        dom.videoModelPresets.querySelectorAll('.vid-preset').forEach((b) => b.classList.toggle('selected', b === btn));
      });
    });

    dom.tempRange.addEventListener('input', () => { dom.tempValue.textContent = dom.tempRange.value; });
    dom.topPRange.addEventListener('input', () => { dom.topPValue.textContent = dom.topPRange.value; });
    if (dom.thinkingQuickSelect) {
      dom.thinkingQuickSelect.addEventListener('change', () => {
        const lvl = dom.thinkingQuickSelect.value || 'low';
        state.settings.thinkingMode = lvl;
        saveSettings();
        syncActiveModelTokenUI();
        const tips = {
          off: 'Thinking: OFF (Instant & lowest tokens)',
          low: 'Thinking: LOW (Fast daily coding)',
          high: 'Thinking: HIGH (Deep debugging & planning)',
          max: 'Thinking: MAX (Highest intelligence)'
        };
        showToast(tips[lvl] || `Thinking: ${lvl.toUpperCase()}`);
      });
    }
    if (dom.thinkingModeSelect) {
      dom.thinkingModeSelect.addEventListener('change', () => {
        state.settings.thinkingMode = dom.thinkingModeSelect.value || 'low';
        syncActiveModelTokenUI();
      });
    }
    if (dom.syncOnlineSpecsBtn) {
      dom.syncOnlineSpecsBtn.addEventListener('click', () => syncOnlineModelSpecs(true, false));
    }
    dom.autoMaxTokensToggle.addEventListener('change', () => {
      state.settings.autoMaxTokens = dom.autoMaxTokensToggle.checked;
      syncActiveModelTokenUI();
    });

    if (dom.modalWorkerUrlInput && dom.corsRelayUrlInput) {
      dom.modalWorkerUrlInput.addEventListener('input', () => { dom.corsRelayUrlInput.value = dom.modalWorkerUrlInput.value; });
      dom.corsRelayUrlInput.addEventListener('input', () => { dom.modalWorkerUrlInput.value = dom.corsRelayUrlInput.value; });
    }

    dom.saveSettingsBtn.addEventListener('click', () => {
      state.apiKey = dom.apiKeyInput.value.trim();
      state.settings.geminiBaseUrl = dom.geminiBaseUrlInput.value.trim();
      state.settings.bridgeUrl = dom.bridgeUrlInput.value.trim() || CONFIG.DEFAULT_BRIDGE_URL;
      state.settings.corsRelayUrl = (dom.corsRelayUrlInput.value.trim() || dom.modalWorkerUrlInput?.value.trim() || '').replace(/\/+$/, '');
      if (dom.modalWorkerUrlInput) dom.modalWorkerUrlInput.value = state.settings.corsRelayUrl;
      if (dom.corsRelayUrlInput) dom.corsRelayUrlInput.value = state.settings.corsRelayUrl;
      if (dom.modalRouteSelect) state.settings.modalRoute = dom.modalRouteSelect.value;
      state.settings.autoCorsRelay = dom.autoCorsRelayToggle.checked;

      state.settings.imageEngine = dom.imageEngineSelect.value || 'pollinations_free';
      state.settings.imageModel = dom.imageModelInput.value.trim() || (state.settings.imageEngine === 'pollinations_free' ? 'flux' : state.settings.imageEngine === 'nvidia_nim_image' ? 'black-forest-labs/flux-3-image-klein' : 'gemini-3.1-flash-image');
      if (dom.imageQuickEngineSelect && Array.from(dom.imageQuickEngineSelect.options).some((o) => o.value === state.settings.imageEngine)) dom.imageQuickEngineSelect.value = state.settings.imageEngine;
      state.settings.imageProxyUrl = dom.imageProxyUrlInput.value.trim();
      state.settings.imageProxyKey = dom.imageProxyKeyInput.value.trim();

      state.settings.videoEngine = dom.videoEngineSelect.value || 'gemini_veo';
      state.settings.videoModel = dom.videoModelInput.value.trim() || 'veo-3.1-generate-preview';
      state.settings.videoProxyUrl = dom.videoProxyUrlInput.value.trim();
      state.settings.videoProxyKey = dom.videoProxyKeyInput.value.trim();

      const tempVal = parseFloat(dom.tempRange.value);
      state.settings.temperature = Number.isNaN(tempVal) ? 0.7 : tempVal;
      state.settings.topP = parseFloat(dom.topPRange.value) || 0.95;
      state.settings.autoMaxTokens = dom.autoMaxTokensToggle.checked;
      if (dom.autoSyncSpecsToggle) state.settings.autoSyncSpecs = dom.autoSyncSpecsToggle.checked;
      if (dom.thinkingModeSelect) state.settings.thinkingMode = dom.thinkingModeSelect.value || 'low';
      if (dom.smartPatchModeToggle) {
        state.settings.smartPatchMode = dom.smartPatchModeToggle.checked;
        if (dom.devSmartPatchToggle) dom.devSmartPatchToggle.checked = state.settings.smartPatchMode;
      }
      if (dom.autoContinueCodeToggle) {
        state.settings.autoContinueCode = dom.autoContinueCodeToggle.checked;
        if (dom.devAutoContinueToggle) dom.devAutoContinueToggle.checked = state.settings.autoContinueCode;
      }
      state.settings.maxOutputTokens = parseInt(dom.maxTokensInput.value, 10) || getEffectiveMaxTokens(getActiveModelId(), getActiveEndpointForSpec());
      state.settings.contextTurns = parseInt(dom.contextTurnsInput.value, 10) || 12;
      if (dom.contextBudgetSettingsSelect) state.settings.contextBudgetMode = dom.contextBudgetSettingsSelect.value || 'smart';
      if (dom.singleShotSettingsToggle) state.settings.singleShotMode = dom.singleShotSettingsToggle.checked;
      if (dom.unlimitedTokenSettingsToggle) state.settings.unlimitedTokens = dom.unlimitedTokenSettingsToggle.checked;
      state.settings.customSystemPrompt = dom.customSystemPromptInput.value.trim();
      state.settings.streaming = dom.streamToggle.checked;

      saveSettings();
      updatePersonaIndicator();
      renderAllModelUI();
      closeSettingsModal();
      showToast('Settings saved');
    });

    // Lightbox
    dom.lightboxCloseBtn.addEventListener('click', closeLightbox);
    dom.lightboxStage.addEventListener('click', (e) => { if (e.target === dom.lightboxStage) closeLightbox(); });
    dom.lightboxDownloadBtn.addEventListener('click', () => { if (state.lightboxData?.src) downloadMediaUrl(state.lightboxData.src, `tcx-image-${Date.now()}.png`); });
    dom.lightboxUseInputBtn.addEventListener('click', () => {
      if (state.lightboxData?.src) attachImageUrlToComposer(state.lightboxData.src, 'reference-image.png', state.lightboxData.mimeType || 'image/png');
    });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      const isMod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (isMod && key === 'k') {
        e.preventDefault(); createNewChat('New Chat'); dom.promptInput.focus();
      } else if (isMod && key === 'b') {
        e.preventDefault(); dom.toggleSidebarBtn.click();
      } else if (isMod && e.shiftKey && key === 'd') {
        e.preventDefault(); toggleDevMode();
      } else if (isMod && e.altKey && key === 'z' && state.settings.devMode) {
        e.preventDefault(); restoreLastCheckpoint();
      } else if (isMod && e.altKey && key === 'y' && state.settings.devMode) {
        e.preventDefault(); redoLastCheckpoint();
      } else if (e.altKey && !isMod && key === 't') {
        e.preventDefault();
        const order = ['off', 'low', 'high', 'max'];
        const cur = state.settings.thinkingMode === 'medium' ? 'high' : (state.settings.thinkingMode || 'low');
        const next = order[(order.indexOf(cur) + 1) % order.length];
        state.settings.thinkingMode = next;
        saveSettings();
        syncActiveModelTokenUI();
        showToast(`Thinking Effort: ${next.toUpperCase()} (Alt+T)`);
      } else if (e.key === 'Escape') {
        closeAttachMenu(); closeLightbox(); closeAuthModal(); closeDiffModal(); closeSettingsModal(); closeModelDropdown(); closeMobileSidebar(); dom.mentionPopover.classList.add('hidden'); if (dom.devAgentOptsMenu) dom.devAgentOptsMenu.classList.add('hidden');
      }
    });
  }

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */

  function clearAutofilledSearchInputs() {
    const searchEls = [
      dom.chatSearchInput,
      dom.devFileSearchInput,
      dom.modelSearchInput,
      dom.bulkFetchFilterInput
    ].filter(Boolean);
    let clearedChat = false;
    let clearedFiles = false;
    searchEls.forEach((el) => {
      if (document.activeElement !== el && el.value) {
        el.value = '';
        if (el === dom.chatSearchInput) clearedChat = true;
        if (el === dom.devFileSearchInput) clearedFiles = true;
      }
    });
    if (clearedChat) renderChatHistory();
    if (clearedFiles) renderProjectSearch();
  }

  function init() {
    installGlobalErrorListeners();
    configureMarked();
    loadState();
    clearAutofilledSearchInputs();

    dom.imageAspectSelect.value = state.settings.imageAspect || '1:1';
    dom.imageCountSelect.value = String(state.settings.imageCount || 1);
    dom.videoAspectSelect.value = state.settings.videoAspect || '16:9';
    dom.videoDurationSelect.value = String(state.settings.videoDuration || 5);
    dom.devIncludeContextToggle.checked = Boolean(state.settings.devIncludeContext);
    dom.devAutoApplyToggle.checked = Boolean(state.settings.devAutoApply);
    if (dom.devSmartPatchToggle) dom.devSmartPatchToggle.checked = state.settings.smartPatchMode !== false;
    if (dom.devAutoContinueToggle) dom.devAutoContinueToggle.checked = state.settings.autoContinueCode !== false;
    if (dom.devAutoVerifyToggle) dom.devAutoVerifyToggle.checked = state.settings.devAutoVerify !== false;
    dom.wbAutoRunToggle.checked = Boolean(state.settings.wbAutoRun);

    renderPersonas();
    setGenMode(state.settings.genMode || 'chat', true);
    renderChatHistory();
    renderMessages();
    syncEditorFromActiveFile();
    renderProjectSelector();
    renderFileExplorer();
    renderWorkbenchFileTabs();
    updateUndoCheckpointBtn();
    bindEvents();
    setupWorkspaceResizer();
    setupViewportSync();
    setupTouchGestures();

    // Always start clean in Simple Chat mode on startup — never auto-preload the old Dev Workbench!
    setWorkspaceMode('simple', true);

    // Guard against delayed Chrome/Android password-manager autofill into search boxes
    setTimeout(clearAutofilledSearchInputs, 120);
    setTimeout(clearAutofilledSearchInputs, 550);
    window.addEventListener('pageshow', clearAutofilledSearchInputs);

    // Silently detect PC Bridge & auto-reconnect whenever user returns from their PC terminal!
    checkBridgeHealth(true);
    window.addEventListener('focus', () => {
      if (!state.bridge.connected) checkBridgeHealth(true);
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !state.bridge.connected) checkBridgeHealth(true);
    });
    if (state.settings.autoSyncSpecs !== false) {
      syncOnlineModelSpecs(false, true);
    } else {
      updateOnlineSpecsStatusUI();
    }
    restoreAuthSessionOnStartup();
  }

  init();
})();
