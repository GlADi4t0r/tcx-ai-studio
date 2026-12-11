# TCX AI v67 — InfinityFree-Only Edition + Parallel All-At-Once Model Tester & Best-to-Worst Auto-Ranking

## What's New in v67
1. **Message ALL Fetched Models At Once (True Parallel Testing):**
   - Replaced the old sequential 1–2 model queue (with 280ms delays) with `Promise.allSettled` parallel dispatch.
   - Clicking **Test All At Once** fires probes to every selected/visible chat model simultaneously so slow models never block fast ones — live results stream in as each model replies, with 1-click **Stop Test** cancelling all in-flight probes cleanly and zero spam in the topbar Error Log.
2. **Automatic Best → Worst Model Ranking Everywhere:**
   - Added a Dec 2026 frontier-aware quality ranker (`scoreModelQuality`) covering Claude Fable 5.2 / Opus 5.5 / Sonnet 5.5, GPT-6.2 Astra & Sol / GPT-6 / GPT-5 / o3, Gemini 4 Neon / Carbon / Hydrogen / Argon / 3.1 / 2.5 Pro, SubQ Savant 1.4, Kimi K3.1 Pro, MiniMax M4, Qwen4 Max, GLM-5.4, DeepSeek V4.1 / V4 / R1, Grok 4.7, Llama 4, Nemotron 3.5 / 3 Ultra, Mistral Large 4, plus automatic parameter-size (`671B` → `1B`) and tier (`max`/`pro`/`flash`/`mini`/`lite`/`nano`) scoring.
   - Applied automatically to **every** list:
     - **Fetch Available Models** (Working Best → Worst at top, Failed/Paid & Non-Chat at bottom)
     - **Working Free Models** (Best → Worst, tie-broken by fastest latency)
     - **Topbar Model Selection Dropdown** (Saved Vault & Built-in Google Gemini models, Best → Worst)
     - **Sidebar `★ Saved Models`** (Best → Worst)
     - **Settings → Model Vault Saved List** & **Modal.com Fetched List** (Best → Worst)

---

# TCX AI v66 — InfinityFree-Only Edition + Clean PC & Android UI Overhaul

## What's Fixed & Upgraded in v66
1. **Pure InfinityFree Build (Dropped Cloudflare Pages & KV Auth):**
   - Sign In, Register, and Cloud Sync connect strictly and directly to `./tcx_api.php` on your InfinityFree hosting (no Cloudflare KV fallback clutter).
2. **Dev Mode Undo & Redo Always Visible (PC + Android):**
   - Redesigned `#devAgentBar` so **↶ Undo**, **↷ Redo**, and **Compact** are pinned front-and-center and never clip off-screen on narrow panes.
   - Moved the 5 Agent checkboxes (`Context`, `Auto-Apply`, `Smart Edit`, `Auto-Continue`, `Auto-Verify`) into a clean 1-click **⚙** popover, and added a **File Explorer collapse toggle** on PC for 1024px–1366px monitors.
3. **Removed `/build`, `/fix-bugs`, `/refactor`, `/explain`, `/optimize`, `/compact` Chips:**
   - Removed the unnecessary slash-command chip row completely to declutter Dev Mode and reclaim vertical chat height (`/compact` still works if typed manually).
4. **Compact Single-Row Control Bar — Maximum Space to Read Chat:**
   - Replaced the wide 4-button Thinking switch with a compact 1-tap `Think: Off / Low / High / Max` dropdown pill.
   - Locked `.studio-bar` to a sleek **single 28px horizontal scrollable row** (with mouse-wheel scrolling on PC) so controls never stack into 3–4 rows.
   - Hid `.composer-meta` in Dev Mode and auto-hid extra bars when the Android soft keyboard opens.
5. **7 Hidden UI Bugs Fixed:**
   - Fixed `.scroll-bottom-btn` painting on top of the `+` upload menu & `@mention` popover (`z-index: 28` on `.composer-wrap`).
   - Added a `ResizeObserver` (`--composer-height`) so the scroll-to-bottom button always floats `12px` above multiline composers / attachments.
   - Cleaned up crowded Android topbar (hid duplicate mobile export icon) and raised compact URL/search bar height (`36px`) so `16px` Android no-zoom inputs never clip.
   - Kept `.workbench-header` & `.editor-statusbar` on single clean rows and removed the rigid `66vh` modal body cap so modal footers never clip on 768p / landscape screens.

---

# TCX AI v65 — Silent In-Turn Auto-Repair + Real Hidden-Sandbox Debugger + Bulletproof Small-File & Gemma 4 Editing

## What's Fixed & Upgraded in v65
1. **Zero Fake "YOU" Auto-Repair Messages in Chat:**
   - Removed the old `sendMessage('[TCX AUTO-PATCH REPAIR ...]')` injection that spammed giant repair/grep walls as user bubbles in your chat window.
   - Auto-Verify & Auto-Patch Repair now execute **silently inside the assistant's own turn** (updating a clean inline progress indicator and `⚡ Silent Auto-Repair` trace pill) — and legacy `_isInternalHeal` bubbles are hidden cleanly from old chats.
2. **Real Hidden-Sandbox Runtime Debugger (Works in Normal Chat Mode Too!):**
   - After generating/editing HTML/JS/Three.js files in Chat Mode, TCX runs a quick silent `850ms` sandboxed browser verification to catch real `ReferenceError`, `TypeError`, and WebGL crashes before finishing — and silently repairs them in the same turn.
   - Upgraded Static Auditor (`auditProjectFiles`) now catches invalid `<script type="importmap">` (missing `"imports"` wrapper — also auto-healed inside Preview!), `THREE.CanvasTexture` missing `.needsUpdate = true`, `fillText()` missing `clearRect/fillRect`, and unguarded `eval().toString()`.
3. **Kills Infinite No-Op Patch Loops Forever:**
   - Identical SEARCH/REPLACE or Hashline edits are tagged `isNoOp: true` — never mislabeled as `"search block not found"`, and never allowed to bounce between `AUTO-PATCH REPAIR` and `REAL-PATCH ENFORCER`.
4. **Bulletproof Editing for Gemma 4, Qwen, Llama & All Models:**
   - **Smart File-Size Threshold (`< 220` lines):** Small files no longer force fragile Hashline/SEARCH-REPLACE syntax or inject confusing `LINE:HH|` prefixes (only injected on files `>= 160` lines). Small-file repairs automatically request a clean complete ```` ```lang:filename ```` file so fixes succeed on Try #1!
   - **Typo-Tolerant Hashline Parser:** Automatically accepts `}}}`, `>>>>`, repeated line numbers (`78:78..93:93`), and pasted annotated headers (`<<< REPLACE 78:97|...`) without breaking JS syntax.
5. **Live Elapsed Reasoning Timer:** Shows live elapsed seconds + char count (`Thinking... 142s • 18,420 chars`) during long official SubQ Savant 1.4 reasoning turns.

---

# TCX AI v64 — Universal Role-Alternation Sanitizer + SubQ Savant `stream_options` Fix + Higher Reply Quality for All Models

## What's Fixed & Upgraded in v64
1. **Fixes Multi-Turn Hangs & Timeouts on `subq-savant-1.4` (Even on `Low` Thinking), KiraAI, Claude, Gemma 4, Qwen & DeepSeek:**
   - **Root Cause Found:** Whenever a chat passed 5 messages, `pruneHistoryForSmartContext()` inserted `{ role: "assistant", content: "Earlier turn summary..." }` **right after `system`** (`system -> assistant -> assistant/user`) — and filtered error turns left adjacent `user -> user` messages. Strict chat-template models and proxies (SubQ Savant 1.4, KiraAI, Claude, DeepSeek R1, Gemma 4, Qwen, vLLM) stall, loop, or reject broken role sequences!
   - **Universal `sanitizeOpenAIMessages()` + Gemini/Gemma Fix:** Folds any leading summary cleanly into `system`, strips empty turns, and merges consecutive same-role messages so **every single request** sends strict `system -> user -> assistant -> ... -> user` alternation.
2. **Fixes SubQ Savant & Proxy SSE Stalls (`noStreamOptions`):**
   - Omits `stream_options: { include_usage: true }` on SubQ Savant 1.4 and automatically strips `stream_options` on retry #1 for any model whose proxy stalls with 0 bytes.
3. **Upgraded Reply Quality Across ALL Models (No Quality Reduction — Higher Craft!):**
   - **3-Tier Precision System Prompt:** Stops injecting the 3,500-char Antigravity workspace-editing manual (`<<< READ >>>`, `edit:filename`, `Ursina 3D`) when no workspace files are open. Models now give sharper, deeper, cleaner answers and immediately runnable code without over-thinking about nonexistent files.
   - **Universal Reasoning & Content Parser:** Safely extracts reasoning & text from SubQ (`delta.reasoning`), DeepSeek/NIM/vLLM (`reasoning_content`), OpenRouter (`reasoning_details[]`), Claude/Anthropic array content blocks, and Gemma 4 without ever dropping text or printing `[object Object]`.
4. **Keeps All v63 Fixes:** Zero 504 retry multiplication (kills 800s hangs), Kaggle/Pinggy tunnel bypass headers (`X-Pinggy-No-Screen: true`), 10s SSE keep-alive heartbeat, and `Run Deep Probe` (now shows exact `[s->u->a->u]` role pattern & warns if Cloudflare Worker is still on `v47`).

---

# TCX AI v63 — Eliminates 800-Second 504 Retry Loops + Smart Direct-Timeout Guard

## What's Fixed in v63
1. **Kills 800-Second (13-Minute) Hang on HTTP 504 Timeouts:**
   - Removed `HTTP 504` (Gateway Timeout) from retry loops in `app.js`, `tcx-ai-worker-kv-v63.js`, and `tcx_api.php`, and stopped retrying any upstream failure that already took >20 seconds.
   - Prevents `3 client retries × 3 worker retries × 62s` from multiplying a single 60s timeout into a 10+ minute stall.
2. **Never Mistakes a 60s Server Timeout for a CORS Block:**
   - If a direct browser request fails after `>= 10s`, TCX knows CORS already passed and the server timed out — so it stops re-running the timed-out request through the Cloudflare Worker.
3. **No Redundant 3rd 60s SSE Attempt:**
   - If a gateway cuts SSE at ~60s on `High`/`Max`, TCX steps down ONCE to `Low`. If `Low` also hits 60s with 0 bytes, TCX skips Attempt 3 and runs at most 1 non-streaming fallback (`retries: 0`).
4. **Upgraded Deep Probe (`v63`):**
   - Tests both `stream: false` and `stream: true` on a tiny ping so you immediately see whether a proxy supports SSE streaming and which Worker version is deployed.

---

# TCX AI v62 — Fixed Kiraai/Savant 60s Proxy Timeout + Kaggle/Pinggy Tunnel CORS + Clean Error Log

## What's Fixed in v62
1. **Fixes `Kiraai / subq-savant-1.4` 60-Second Drop:**
   - `kiraai.vn` cuts idle connections at exactly **60.0 seconds** when Savant thinks silently at `Think: Max`.
   - TCX v62 now detects any >=42s 0-byte gateway cutoff on `max`/`high` effort and **immediately steps down to `low` reasoning on the very next retry** (and on non-streaming fallback), explaining the exact 60s gateway timeout clearly instead of wasting 3 minutes retrying `max`.
2. **Fixes Kaggle / Colab / Pinggy (`*.free.pinggy.net`) & Other Tunnels:**
   - Auto-routes `pinggy.net`, `pinggy.link`, `pinggy.io`, `trycloudflare.com`, `ngrok-free.app`, `ngrok.io`, `loca.lt`, `serveo.net`, and `gradio.live` straight through your Cloudflare Worker relay (zero doomed direct CORS errors!).
   - **`tcx-ai-worker-kv-v62.js`** automatically injects `X-Pinggy-No-Screen: true`, `ngrok-skip-browser-warning: true`, and `Bypass-Tunnel-Reminder: true` so free tunnel interstitial pages never break API JSON/SSE responses.
3. **Eliminates False-Alarm `[NETWORK] Fetch Failed (direct)` Spam:**
   - When `direct` fails due to CORS and the Cloudflare Worker relay fallback succeeds, TCX remembers the host for the session and does NOT pollute your Error Console with fake network errors.

---

# TCX AI v61 — SubQ Savant 1.4 Fix (Worker SSE Keep-Alive + Real Stream Diagnostics + Deep Probe)

## What's Fixed in v61
1. **Fixes `network error` on SubQ Savant 1.4 (`subq-savant-1.4` / `subq/savant-1.4`):**
   - **Worker SSE Keep-Alive (`tcx-ai-worker-kv-v61.js`):** Sends `: tcx-keepalive` SSE comments every 10 seconds while Savant reasons silently on SubQ's servers, preventing Cloudflare Edge and Chrome from killing the idle HTTP/2 stream.
   - **Real Upstream Stream Diagnostics (No More Blind `network error`):** Catches upstream stream drops and premature EOFs (before `data: [DONE]`) *inside* the Cloudflare Worker and emits a readable JSON error with exact elapsed seconds, bytes received, `x-request-id`, and upstream reason.
   - **Matches All Savant ID Formats:** Fixed regex so `subq-savant-1.4`, `subq-savant-latest`, `subq/savant-1.4`, and `savant-1.4` all omit `temperature`/`top_p`, omit `max_tokens` (per SubQ's official docs), skip the 512-token casual cap, and map `reasoning_effort` strictly to `low` / `high` / `max`.
   - **1-Click `Run Deep Probe` Button on Error Cards:** Tests both your Cloudflare Worker version and a tiny `stream: false` ping to Savant so you immediately see exact HTTP status, headers, and raw response body.
2. **InfinityFree Anti-Cache `.htaccess`:** Included in `tcx-ai-infinityfree-v61.zip` so InfinityFree never serves stale 30-day cached `index.html` files again.

---

# TCX AI v60 — Full Cloudflare Pages + Workers KV Cloud Sync (Temporary / Permanent Backup for InfinityFree)

Works seamlessly on **Cloudflare Pages** right now AND on **InfinityFree** whenever InfinityFree comes back online — with zero code changes!

## Included Files
1. **`tcx-ai-worker-kv-v60.js`** (also inside zip as `modal-cors-worker.js`):
   - Paste into your existing `tcx-relay` Cloudflare Worker (`https://tcx-relay.jaymalviya20032.workers.dev`).
   - Bind ONE free Cloudflare KV namespace with Variable name **`TCX_KV`**.
   - Powers **both** your Zero-CORS AI Proxy AND full Sign In / Register / Cross-Device Auto-Sync!
2. **`tcx-ai-cloudflare-v60.zip`**:
   - Ready to drag-and-drop straight into **Cloudflare Pages → Direct Upload** (contains only `index.html`, `styles.css`, `app.js`).
3. **`tcx-ai-infinityfree-v60.zip`**:
   - Complete 8-file bundle (including `tcx_api.php`, `.htaccess`, `tcx_bridge.py`) to upload to InfinityFree `htdocs/` whenever InfinityFree recovers.

## What's New in v60
- **Dual-Backend Auth Auto-Detection:** On `*.pages.dev` (or if InfinityFree PHP is down), Sign In & Cloud Sync automatically connect to your Cloudflare Worker + KV (`TCX_KV`). On InfinityFree, it automatically uses `./tcx_api.php` first and falls back cleanly if PHP fails.
- **Zero-Break Compatibility:** PC Bridge (`tcx_bridge.py`), SubQ / NVIDIA NIM / Modal relay, Python Pyodide/Ursina 3D, Dev IDE, and the v59 Error Log + SSE non-streaming fallback all work identically on both Cloudflare Pages and InfinityFree.

---

# TCX AI v59 — Fixed Chrome SSE `"network error"` Drop (Auto Non-Streaming Fallback) + Click-to-Expand Diagnostics on Every Error Card

Upload `index.html`, `styles.css`, and `app.js` into InfinityFree `htdocs/` and hard-refresh (`Ctrl+Shift+R`).

## What's Fixed in v59
1. **Fixes Bare `"Request failed / network error"` on SubQ Savant 1.4 & Heavy Reasoning Models:**
   - Chrome throws lowercase `TypeError: network error` whenever an upstream server or relay closes a chunked SSE stream mid-response (e.g., while `subq-savant-1.4` reasons silently before outputting tokens).
   - `executeProxyChat()` now automatically falls back to **non-streaming JSON (`stream: false`)** when an SSE stream drops with 0 content received, recovering the full response instead of failing.
   - Added `api.subq.ai` to `isCorsRestrictedHost()` so existing SubQ Vault entries automatically route through your relay.
2. **Inline Click-to-Expand Full Error Log on Every Error Card (plus Top-Bar `>_` Console):**
   - TCX AI never shows just `"network error"` anymore — it records exact elapsed time, HTTP status, relay used (`cf-worker` / `php` / `direct`), chunks & bytes read, request parameters, and trailing SSE buffer.
   - Click **"Click to expand full diagnostic log"** directly on any red error card (or click **`Copy Full Log`** / **`>_`** in the top bar) to view and copy the complete redacted report.

---

# TCX AI v58 — Click-to-Expand Error & Diagnostics Console + SubQ Savant 1.4 Native Support

Upload `index.html`, `styles.css`, and `app.js` into InfinityFree `htdocs/` and hard-refresh (`Ctrl+Shift+R`).

## What's New in v58
1. **Collapsible Error & Diagnostics Log Console (`>_` Button in Top Bar):**
   - Stays completely hidden until you click the **`>_` icon** in the top bar (shows a live red badge count whenever an error occurs) or click **Inspect Error Log** / **Copy Error** on any failed chat card.
   - Records EVERY error category automatically: **Network / CORS** (direct + relay route details), **API / HTTP** (exact status code, upstream headers, request params, raw response body), **Stream / SSE** (mid-stream drops, characters received), **Runtime / Python** (browser JS exceptions, unhandled promises, Pyodide/Preview console errors), and **System**.
   - Automatically **redacts API keys** (`Bearer`, `sk-`, `nvapi-`, `AIza`, `subq_`, etc.) so **Copy Latest** / **Copy All** is 100% safe to paste straight into chat.
2. **Native SubQ Savant 1.4 (`subq-savant-1.4`) Support:**
   - Added **SubQ AI** preset (`https://api.subq.ai/v1/chat/completions`) and model spec (4M context window, `noTemp: true` because SubQ Savant 1.4 rejects temperatures other than `1`, and `low`/`high`/`max` reasoning effort so `none` or `medium` never trigger HTTP 400).

---

# TCX AI v57 — Fixed `Harmony does not support reasoning_effort='none'` for GPT-OSS 120B & All Reasoning Models

Upload `index.html` and `app.js` into InfinityFree `htdocs/` and hard-refresh (`Ctrl+Shift+R`).

## What's Fixed in v57
1. **Fixed `Harmony does not support reasoning_effort='none'` (`gpt-oss-120b` / `gpt-oss-20b` & All Other Models):**
   - `gpt-oss-120b`, `gpt-oss-20b` (OpenAI Harmony format), `o1` / `o3` / `o4`, and most OpenAI-compatible gateways only accept `low` / `medium` / `high` for `reasoning_effort` and reject `'none'` with HTTP 400.
   - TCX AI now maps **Think: Off** on GPT-OSS / Harmony models cleanly to `reasoning_effort: "low"` and **omits** `reasoning_effort` on generic/third-party gateways instead of sending `'none'`.
2. **Universal Auto-Heal for Cloudflare Workers AI / Gateway `{"errors": [...]}` Responses:**
   - Upgraded `extractApiError()` and `sendProxyWithAutoHeal()` to parse `errors[]` arrays, nested `AiError` JSON strings, and wrapped 400 `BadRequestError` payloads inside HTTP 500 responses.
   - If *any* other model or provider rejects `reasoning_effort`, `reasoning`, or `chat_template_kwargs`, TCX AI now automatically retries without the rejected value (or strips the field) and permanently remembers the fix (`noReasoningNone` / `noThinkingParam`) per provider+model.

---

# TCX AI v56 — Fetch Models "Select All" + Live Free Model Tester + Separate Working Models List

Upload `index.html`, `styles.css`, and `app.js` into InfinityFree `htdocs/` and hard-refresh (`Ctrl+Shift+R`).

## What's New in v56
1. **Select All / Clear in Fetch Models:**
   - Added **Select All** and **Clear** buttons right in the **Fetch Available Models** bar (and on the Modal.com fetch panel) so you can select all filtered models in 1 click without checking them one by one.
   - Displays live counts (`Fetched X • Y shown • Z selected`) and subtle `FREE` / `PAID?` hints whenever the provider's `/models` endpoint returns pricing metadata.
2. **Patient Live Free-Model Tester (`Test Free Models`):**
   - Click **Test Free Models** to ping checked models (or all visible models if none are checked) with a lightweight `"Reply with OK"` probe.
   - Built-in **Wait 30s / 45s / 60s / 90s** timeout selector (default **45s**) + live per-model seconds counter + **Stop Test** button so slow or reasoning AI providers have plenty of time to reply without timing out prematurely.
   - Automatically handles `max_completion_tokens` vs `max_tokens` (with minimal-body auto-retry on HTTP 400), detects reasoning replies, skips non-chat embedding/audio models, and tags failed models cleanly (`Paid / Credits`, `429 Limit`, `Timeout`, or `HTTP err`).
3. **Separate `Working Free Models` Panel for Easy Selection:**
   - Every model that actually replies is added immediately into a dedicated green **Working Free Models** list directly below the fetch panel — showing latency (`2.4s`), reply preview (`"OK"`), auto-checked boxes, **Select All / Clear**, **★ Save Checked to Vault**, and a 1-click **Use** button on every working model.

---

# TCX AI v55 — Fixed Pyodide Lockfile Version Mismatch (`0.26.4` vs `0.27.5`) + Full Chat `.txt` Export (with AI Reasoning)

Upload `index.html`, `styles.css`, and `app.js` into InfinityFree `htdocs/` and hard-refresh (`Ctrl+Shift+R`).

## What's Fixed & Added in v55
1. **Fixed `Error: Lock file version doesn't match Pyodide version (0.26.4 vs 0.27.5)` & Unhandled Promise Rejection:**
   - Replaced the mixed-version CDN fallback (`v0.27.5` → `v0.26.4`) with same-version mirrors (`cdn.jsdelivr.net` + `fastly.jsdelivr.net`, both `v0.27.5`).
   - Removed the premature 28-second cutoff on `window.loadPyodide()` that collided with a background WASM download on slower first loads, and guarded `withTimeout()` so no abandoned promise can ever raise an Unhandled Promise Rejection.
   - Kept the live seconds timer, `pyodide-lock.json` skip for stdlib/shims (`ursina`, `pygame`, `tkinter`), and cached Three.js unit geometries for fast 3D city startup.
2. **Added Full Chat `.txt` Export (Including AI Reasoning / Thinking):**
   - Click **Export .txt** in the sidebar footer (or the **document-download icon** in the top bar) to download the entire active conversation as `<chat-title>-full-chat.txt` — including every user message, attachment list, full `[AI REASONING / THINKING]` blocks (both API reasoning and inline `<think>` blocks), full AI answers/code, timestamps, model info, and token counts.

---

# TCX AI v54 — Fixed v53 `app.js` Parse Crash (Clicks & Sign-In Restored) + Fast Pyodide/Ursina Boot

Upload `index.html` and `app.js` into InfinityFree `htdocs/` and hard-refresh (`Ctrl+Shift+R`).

## What's Fixed in v54
1. **Fixed Broken Clicks & Missing Sign-In Profile from v53:**
   - In v53, an unescaped template literal (`` `${String(texName)...}` ``) was accidentally added inside `buildBrowserPythonGamePreviewHtml()`'s outer HTML template literal at line 12650 of `app.js`. That closed the outer template literal prematurely and caused a top-level JS `SyntaxError`, preventing `app.js` from running (so no click listeners attached and `restoreAuthSessionOnStartup()` never loaded your sign-in profile).
   - Replaced it with plain string concatenation (`String(texName).toLowerCase() + '_' + tsX + '_' + tsY`) and replaced `\s+` in `extractExternalImportsOnly()` so there are **zero** unescaped backticks, unexpected `${...}`, or stray backslashes anywhere inside the HTML template literal.
2. **Keeps All v53 Python & Ursina 3D Speed/Timeout Improvements:**
   - Explicit `indexURL` + 28s timeout + backup CDN fallback (`v0.27.5` → `v0.26.4`) with live elapsed seconds timer.
   - Skips unnecessary `pyodide-lock.json` fetch for built-in stdlib and shims (`ursina`, `pygame`, `tkinter`).
   - Cached Three.js unit geometries & tiled textures for fast 3D city startup.

---

# TCX AI v53 — Fixed Python Runtime Hang on "Initializing Python 3.12 + Game Modules..."

Upload `index.html` and `app.js` into InfinityFree `htdocs/` and hard-refresh (`Ctrl+Shift+R`).

## What's Fixed in v53
1. **Fixed Hang on `"Initializing Python 3.12 + Game Modules..."`:**
   - Added explicit `indexURL` + 28s timeout + automatic backup CDN fallback (`v0.27.5` → `v0.26.4`) around `window.loadPyodide()` so a stalled jsDelivr WebAssembly download never freezes the loader forever.
   - Filtered out Python stdlib & built-in shims (`ursina`, `pygame`, `tkinter`, `math`, `random`) before calling `py.loadPackagesFromImports()` so standard games skip fetching the 1.2 MB `pyodide-lock.json` file completely.
   - Added a live second-by-second progress counter (`(3s)`, `(4s)`, ...) and visible error readout if a CDN or Python script fails.
2. **10× Faster 3D City Startup in Ursina WebGL:**
   - Cached unit Three.js geometries (`BoxGeometry`, `PlaneGeometry`, `SphereGeometry`, `CylinderGeometry`, `ConeGeometry`, `CircleGeometry`) and tiled textures so 300–600 entity 3D cities with traffic cars and buildings initialize in under 15 ms.

---

# TCX AI v52 — Fixed Ursina 3D `Cannot read properties of null (reading 'position')` (Three.js ESM Loader Fix)

Upload `index.html` and `app.js` into InfinityFree `htdocs/` and hard-refresh (`Ctrl+Shift+R`).

## What's Fixed in v52
1. **Fixed `TypeError: Cannot read properties of null (reading 'position')` in `_tcxU3SetCamera`:**
   - Three.js removed the non-module `build/three.min.js` file after r152, so `three@0.169.0/build/three.min.js` returned HTTP 404 and left `window.THREE` undefined — causing `u3Camera` to stay `null`.
   - Replaced the dead script tag with an async `ensureThreeJsLoaded()` multi-CDN loader (loads `three@0.169.0/build/three.module.min.js` via jsDelivr, cdnjs, or esm.sh, with a guaranteed `three@0.152.2/build/three.min.js` UMD fallback) awaited *before* Pyodide executes `main.py`.
2. **Improved 3D City Camera, Lighting & Viewport Sync:**
   - Extended camera far clip plane (`600` → `1600`) for large 3D cities, upgraded to `HemisphereLight` + `DirectionalLight`, added null guards across all `_tcxU3*` bridge calls, and auto-synced WebGL renderer dimensions right when the loader hides.

---

# TCX AI v51 — Fixed Python & Lua Preview SyntaxError (`line 385`) + Ursina 3D City Car Upgrade

Upload `index.html` and `app.js` into InfinityFree `htdocs/` and hard-refresh (`Ctrl+Shift+R`). (No Cloudflare Worker changes needed.)

## What's Fixed in v51
1. **Fixed `Uncaught SyntaxError: missing ) after argument list (line 385)` in Python & Lua Browser Preview**
   - In v50, single-escaped `\` and `
` inside `buildBrowserPythonGamePreviewHtml()` and `buildBrowserLuaLovePreviewHtml()` template literals were evaluated by JS before the iframe parsed them — turning `/\/g` into an invalid regex `/\/g` at generated line 385 and breaking single-quoted strings with raw newlines.
   - All multi-line Python shim strings are now safely passed via JSON (`CFG.shims`), and path/newline handling uses `String.fromCharCode(92)` / `String.fromCharCode(10)` so zero template-literal escaping bugs can ever occur.
2. **Upgraded Ursina 3D Browser Engine for GTA-Style Car Games**
   - Added `left shift` / `right shift` / `control` aliases to `held_keys` (so Shift boost works cleanly).
   - Fixed camera default yaw orientation (removed extra `+ Math.PI` flip so `camera.rotation` faces forward down `+Z` cleanly).
   - Added `texture_scale`, `origin_y`, `window.color` sky sync, `world_x/y/z`, `world_rotation_y`, `load_texture`, `load_model`, `Func`, `Sequence`, `Wait`, tuple-safe `lerp()`, and full Ursina color palette.

---

# TCX AI v50 — Zero-Conversion In-Browser Python Game Engine, Lua/LÖVE2D, Multi-Engine Studio & Chrome LNA PC Bridge Fix

Upload `index.html` and `app.js` into InfinityFree `htdocs/` and hard-refresh (`Ctrl+Shift+R`). (You do NOT need to re-deploy Cloudflare Worker.) If you use PC Bridge, also grab the updated `tcx_bridge.py`.

## What's New & Fixed in v50
1. **Run Real Python Games Directly in Browser (Zero Conversion, Zero PC Bridge!)**
   - **`pygame` / `pygame_ce` (2D):** Built-in pure-Python Canvas + Web Audio runtime + **automatic Python AST async loop transformer** so standard desktop `while running:` + `clock.tick(60)` Pygame games run smoothly at 60 FPS in Preview without freezing or converting to JS!
   - **`ursina` (3D WebGL):** Built-in pure-Python Ursina runtime backed by Three.js WebGL (`Entity`, `Vec2/Vec3`, `color`, `camera`, `Sky`, `FirstPersonController`, `Text`, `Button`, `held_keys`, `time.dt`, `update()`, `input(key)`, `.intersects()`).
   - **`tkinter` (Live UI & Canvas Games):** Real DOM widgets + Canvas + `root.after()` animation loop.
   - Automatic on-screen **Android Touch D-Pad + Action buttons** for every Python & Lua game.
2. **Lua + LÖVE2D Live Browser Runtime & Multi-Engine Game Studio**
   - Run `.lua` LÖVE2D games natively in Preview via Fengari Web (`love.load`, `love.update`, `love.draw`, `love.graphics`, `love.keyboard`, `love.mouse`).
   - Auto-importmap expanded with **Phaser 3 (`3.85.2`), PixiJS, Kaplay, Matter.js, Tone.js, Three.js, Cannon-es**.
   - 8 new Game Dev Starter Templates: **Python Pygame 2D**, **Python Ursina 3D**, **Lua LÖVE2D**, **JS Phaser 3**, **PyScript HTML5**, **Godot 4 GDScript**, **Unity C#**, and **Ren'Py Visual Novel**.
   - AI system prompt updated so it no longer defaults every Python game to broken Ursina — it picks `pygame` for 2D Python, procedural `ursina` only for 3D Python, and respects HTML5/Phaser/Three.js/Lua requests cleanly.
3. **PC Bridge Fixed for Chrome 142–147 Local Network Access (HTTPS → localhost)**
   - Added `bridgeFetch()` using `targetAddressSpace: 'loopback'` so Chrome actually triggers the "Allow Local Network Access" prompt from HTTPS sites instead of failing silently.
   - Probes `http://localhost:7337` first (trustworthy secure context) alongside `http://127.0.0.1:7337` and extends manual Connect timeout to 18s so the permission prompt never aborts prematurely.
   - Updated `tcx_bridge.py` v50 with `Origin: null` CORS fix, `Access-Control-Allow-Private-Network: true`, missing `pip install` hints, and PC Lua support.

---

# TCX AI v49 — Full-Quality Mid-Stream Auto-Recovery, Stealth Reasoning Support & Read-Loop Fix

Keeps your full `Ctx: Full`, `THINK: Max`, and `∞ No Limit` quality intact while automatically recovering from unstable upstream/stealth mid-stream errors (`"The stealth model could not complete the request."`).

Upload `index.html` and `app.js` (or all 8 files) from this ZIP into InfinityFree `htdocs/`, then hard-refresh (`Ctrl+Shift+R`).

## What's Fixed in v49
1. **Automatic Mid-Stream SSE Error Recovery & Retry (Zero Quality Reduction)**
   - Transient mid-stream SSE `data: {"error": ...}` crashes (e.g., `"The stealth model could not complete the request."`) no longer wipe your turn into a red `Request failed` card.
   - If real code/text was already streamed, TCX preserves it and seamlessly resumes via Auto-Continue / **Continue Output**.
   - If the crash happens during thinking (0 code written yet), TCX auto-retries up to 2× with full `Ctx: Full` + `THINK: Max` kept intact (and on Retry #2 drops only the forced `max_tokens: 65536` reservation so the upstream doesn't choke, without shrinking files or quality).
   - If retries still fail (or in 1-RPM mode), your captured reasoning is preserved with both **Continue Output** and **Retry** buttons.
2. **Stealth & Unknown Reasoning Model Auto-Detection**
   - `stealth/*` models now show **Think** (instead of **STD**) so `Off / Low / High / Max` actually controls them.
   - Any unknown model that streams `reasoning_content` / `reasoning` automatically learns `reasoning: true` on the spot.
3. **Reasoning-Only Continuation Fixed (No Longer Blind)**
   - Resuming a reasoning-only drop (auto or manual **Continue Output**) now keeps your full workspace files + coding system prompt + distilled reasoning notes instead of stripping files.
4. **Fixed `<<< READ >>>` Loop System Prompt Bug**
   - Antigravity `<<< READ >>>` follow-up rounds now keep the full coding/edit system prompt instead of accidentally receiving the cutoff-continuation prompt.

---

# TCX AI v48 — Pre-Configured Cloudflare Worker Relay (`https://tcx-relay.jaymalviya20032.workers.dev`)

Your personal Cloudflare Worker URL (`https://tcx-relay.jaymalviya20032.workers.dev`) is now built in as the default CORS/SSE relay across Settings, localStorage migrations, and account sync — bypassing InfinityFree's 90s PHP relay timeout automatically.

Upload `index.html` and `app.js` (or all 8 files) from this ZIP into InfinityFree `htdocs/`, then hard-refresh (`Ctrl+Shift+R`).

---

# TCX AI v47 — Seamless In-Place Continue, Real Token Telemetry, Smart :free Cap & Full File Access

Upload all 8 files in this folder to your InfinityFree `htdocs/` directory (overwriting previous files), then hard-refresh (`Ctrl+Shift+R`) or reopen on mobile.

## What's Fixed & Upgraded in v47

1. **Fix A — True In-Place "Continue Output" (Zero Restart, Zero Reasoning Loop)**
   - Clicking **Continue Output** now runs `continueCutOffAssistantMessage(index)` in place instead of creating a brand-new user turn.
   - Passes `{ isContinuation: true, thinkingOverride: 'off', includeWorkspaceFiles: false }`, uses a lean continuation system prompt, preserves up to the last 10,000 chars of the cut-off assistant code (fixing a hidden bug where `compactHistoryCodeIfRedundant()` stripped ``` blocks out of the cut-off reply!), merges seamlessly via `mergeContinuationText()`, and automatically re-extracts & applies finished files.

2. **Fix B — Smart `:free` / `1-RPM` Output Cap & Zero-Quality-Loss Auto-Heal**
   - `getEffectiveMaxTokens()` caps `:free` and `1-RPM` models to `16384` output tokens so free proxies never reject `input + 128000` upfront, while all non-free models (Gemini, DeepSeek, Modal, paid OpenAI/Claude) keep their full 32K–128K output limits untouched.
   - `sendProxyWithAutoHeal()` catches `"longer than"` / `"shorten the conversation"` / `"lower max_tokens"`, drops `max_completion_tokens`/`max_tokens` first with full files intact (Stage 1), and raises 413 fallback budgets to `24K` → `12K` chars (Stage 2).

3. **Fix C — Real Generated Token Count in Cutoff Banners**
   - Cutoff banners now show actual generated tokens (`msg.usage.output` or `~Math.ceil((content.length + reasoning.length) / 3.7)`) instead of displaying a fake `128000 tokens` ceiling when a proxy stops early.

4. **Fix D — Full AI File Access & Zero-Blanking Short Follow-Ups**
   - Pinned files (`📌 app.js`) always send 100% of the file in `Ctx: Smart`.
   - `extractRelevantCodeWindows()` automatically falls back to keywords from the last 3 user messages whenever `keywords.length < 2` OR when the latest message gets 0 hits inside the file, plus symbol-anchored spreading.
   - Unified upload sync across Chat, Dev Explorer, and Welcome Screen eliminates `"app.js not found"` errors.

5. **Extra Deep-Debug Fixes & Cloudflare Workers Tip**
   - Preserves reasoning-only SSE drops (90s PHP timeout while thinking) as resumable `stream_cut` instead of throwing an error card.
   - Records `data.usage` in `executeProxyChat` JSON fallback responses.
   - To bypass InfinityFree's ~90s PHP relay timeout permanently, deploy the included `modal-cors-worker.js` free on Cloudflare Workers (unlimited HTTP streaming duration, 100,000 req/day) and paste its URL into **Settings → PC Bridge / NIM → Custom CORS Relay URL**.
