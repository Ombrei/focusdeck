import type { ExamDomainSpec, StudyCard } from '../types/study';

export const RESUME_DOMAINS: ExamDomainSpec[] = [
  {
    name: 'Grounded Architecture & APIs',
    weightPercent: 25,
    description:
      'Next.js 15 + Electron monorepo, Supabase PostgreSQL RLS, REST auth, and PowerShell Win32 monitor.',
  },
  {
    name: 'FocusDeck Sandbox & CI/CD',
    weightPercent: 20,
    description:
      'Web Worker JS & Pyodide WASM execution, SM-2 SRS, GitHub Gist sync, Vitest, and GitHub Actions.',
  },
  {
    name: 'Lalim DDA & BFAR Capstone',
    weightPercent: 25,
    description:
      'Unity 3D / C# 3-tier architecture, Rule-Based DDA algorithm, RAD/Agile sprints, and ISO/IEC 25010 UAT.',
  },
  {
    name: 'Water IoT & Hardware',
    weightPercent: 15,
    description:
      'ESP32 turbidity/TDS/temp sensing, 2-way relay actuation, and Firebase telemetry alerts.',
  },
  {
    name: 'SAP Certs & Work Experience',
    weightPercent: 15,
    description:
      'SAP Integration Developer, SAP Generative AI Developer, and Revitalize Funding operations.',
  },
];

export const RESUME_DEFENSE_CARDS: StudyCard[] = [
  {
    id: 'res-grounded-walkthrough',
    track: 'resume',
    domain: 'Grounded Architecture & APIs',
    title: '90s Walkthrough: Grounded Monorepo & Architecture',
    difficulty: 'applied',
    microNote: {
      tldr: 'Grounded is a 3-workspace npm monorepo (packages/shared, apps/web, apps/desktop) delivering a dual-mode Next.js 15 PWA and Electron Windows HUD.',
      mentalModel:
        'Shared domain rules live once in packages/shared so the iOS PWA and Windows desktop HUD never drift in momentum or schedule math.',
      keyPoints: [
        'packages/shared holds pure TypeScript schedule, momentum, reward rules, and node:test unit tests.',
        'apps/web (Next.js 15 App Router) serves the iOS PWA + 8 REST endpoints for Apple Shortcuts, Scriptable, and Web Push.',
        'apps/desktop (Electron + electron-builder) adds a system tray, translucent HUD, and PowerShell P/Invoke Win32 window awareness.',
      ],
      example:
        'Lead with the problem (habit apps forget ADHD out-of-sight friction), then explain the 3 workspaces and dual local/Supabase storage.',
      watchOut: 'Never say it requires Supabase to run—local mode uses localStorage + BroadcastChannel with zero config.',
    },
    recall: {
      kind: 'interview',
      prompt:
        'Walk me through Grounded from your resume. Why did you split it into a monorepo, and how do the web and desktop apps stay in sync?',
      targetSeconds: 90,
      frameworkLabel: '90s Architecture Walkthrough',
      rubricPoints: [
        'Explained the 3 workspaces: packages/shared, apps/web (Next.js 15 PWA), and apps/desktop (Electron HUD).',
        'Highlighted dual-mode storage: localStorage + BroadcastChannel offline, or Supabase PostgreSQL + Realtime in cloud mode.',
        'Mentioned the 8 authenticated REST API routes (Shortcuts, Scriptable widget, Web Push, Vercel Cron nudges).',
        'Called out Win32 foreground-window monitoring via PowerShell P/Invoke and node:test verification.',
      ],
      modelAnswer:
        'Grounded is an ADHD-first habit tracker I built across Windows PC and iPhone using a 3-workspace npm monorepo. I put all schedule, momentum, and reward rules into packages/shared with unit tests via node:test so both apps share one source of truth. apps/web is a Next.js 15 PWA with 8 REST endpoints for iOS Apple Shortcuts, Scriptable widgets, and scheduled Web Push nudges. apps/desktop wraps an Electron tray HUD that polls active Windows foreground windows via PowerShell P/Invoke—automatically pausing nudges during fullscreen games or video calls. For storage, it works zero-config with localStorage and BroadcastChannel, or switches to Supabase PostgreSQL with Row-Level Security migrations and Realtime sync.',
      followUps: [
        {
          question: 'Why use PowerShell P/Invoke instead of a native C++ Node addon?',
          tip: 'Zero native C++ build-tool friction on Windows machines while still reading Win32 foreground window titles reliably on a persistent process.',
        },
        {
          question: 'How do you secure those personal automation API routes?',
          tip: 'Bearer / query GROUNDED_API_TOKEN checks on Shortcuts/widget endpoints, CRON_SECRET verification on /api/cron/nudges, and Supabase RLS policies.',
        },
      ],
      explanation:
        'Interviewers love hearing why you chose a monorepo (shared domain invariants) and how you balanced local-first speed with cloud security.',
      hints: [
        'Mention the three folders: packages/shared, apps/web, apps/desktop.',
        'Connect storage to Supabase PostgreSQL RLS + REST API auth.',
      ],
    },
  },
  {
    id: 'res-grounded-rls-mcq',
    track: 'resume',
    domain: 'Grounded Architecture & APIs',
    title: 'Grounded: Supabase Row-Level Security (RLS)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Row-Level Security enforces per-user row access inside PostgreSQL itself, not just in frontend or API code.',
      mentalModel:
        'Think of RLS as a database-level bouncer attached to every SELECT/INSERT/UPDATE/DELETE query using auth.uid().',
      keyPoints: [
        'Even if a client uses the Supabase anon key, RLS blocks reading or mutating another user’s rows.',
        'Server-side cron or admin tasks use the service-role key only inside trusted server routes.',
        'Migrations live in supabase/migrations/ so schema and policies are version-controlled.',
      ],
      example: 'CREATE POLICY "Users read own habits" ON habits FOR SELECT USING (auth.uid() = user_id);',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'In Grounded’s Supabase PostgreSQL setup, what is the primary security benefit of enabling Row-Level Security (RLS) policies in migrations?',
      options: [
        'It compresses JSON payloads over WebSockets automatically',
        'It enforces row-level authorization inside PostgreSQL so users can only access their own records even via direct client queries',
        'It replaces HTTPS TLS encryption between Next.js and Vercel',
        'It automatically compiles TypeScript types from SQL tables',
      ],
      correctIndex: 1,
      explanation:
        'RLS enforces tenant/user isolation directly at the PostgreSQL query engine level via policies like auth.uid() = user_id.',
      hints: ['Think about authorization at the database layer vs. UI layer.'],
    },
  },
  {
    id: 'res-grounded-api-mcq',
    track: 'resume',
    domain: 'Grounded Architecture & APIs',
    title: 'Grounded: 8 REST Endpoints & Cron Auth',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Grounded exposes 8 Next.js App Router API routes protected by GROUNDED_API_TOKEN or CRON_SECRET.',
      mentalModel:
        'Personal iOS Shortcuts call /api/shortcuts/* with a token; scheduled Vercel Cron calls /api/cron/nudges with CRON_SECRET.',
      keyPoints: [
        '/api/health checks active storage and push configuration.',
        '/api/shortcuts/checkin, /complete, and /braindump accept Bearer tokens or ?token=.',
        '/api/cron/nudges dispatches scheduled Web Push alerts using VAPID keys.',
      ],
      example: 'GET /api/widget returns a compact JSON snapshot consumed by the iOS Scriptable widget.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'How does Grounded protect its scheduled `/api/cron/nudges` endpoint from unauthorized public triggers?',
      options: [
        'By verifying a server-side CRON_SECRET credential on incoming requests',
        'By storing the admin password in localStorage',
        'By disabling GET requests completely in Next.js',
        'By running the route inside an Electron renderer process',
      ],
      correctIndex: 0,
      explanation:
        'Scheduled cron routes validate the CRON_SECRET environment variable so external callers cannot trigger Web Push blasts.',
      hints: ['Check how Vercel Cron routes verify authenticity in Grounded’s API table.'],
    },
  },
  {
    id: 'res-grounded-desktop-mcq',
    track: 'resume',
    domain: 'Grounded Architecture & APIs',
    title: 'Grounded: Win32 Awareness & Meeting Guard',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Grounded’s Electron HUD uses a persistent PowerShell P/Invoke sampler to detect active windows and suppress nudges during calls or fullscreen apps.',
      mentalModel:
        'A helpful nudge respects flow state—it uses showInactive() so it never steals keyboard focus.',
      keyPoints: [
        'Persistent PowerShell process calls Win32 APIs without requiring C++ node-gyp.',
        'showInactive() displays the bottom-right HUD notification without stealing focus.',
        'Auto-pauses during fullscreen games and Zoom/Teams/Google Meet/Webex calls.',
      ],
      example: 'If active window title matches "Zoom Meeting", drift nudges are suppressed automatically.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'In Grounded’s Windows Electron app, why does the drift nudge window call `showInactive()` instead of standard `show()`?',
      options: [
        'To hide the window from the Windows taskbar permanently',
        'To display the reminder without stealing keyboard focus from whatever the user is typing',
        'To force Windows into fullscreen kiosk mode',
        'To bypass Electron’s main process IPC',
      ],
      correctIndex: 1,
      explanation:
        'showInactive() renders the non-intrusive nudge while keeping the user’s cursor and focus inside their active editor or meeting.',
      hints: ['Think about UX when a popup appears while you are coding or in a call.'],
    },
  },
  {
    id: 'res-focusdeck-walkthrough',
    track: 'resume',
    domain: 'FocusDeck Sandbox & CI/CD',
    title: '90s Walkthrough: FocusDeck Sandbox & CI/CD',
    difficulty: 'applied',
    microNote: {
      tldr: 'FocusDeck is a zero-backend React 19 + TypeScript static app with isolated JS Web Worker + Python Pyodide WASM execution and GitHub Actions CI/CD.',
      mentalModel:
        'Untrusted user code runs inside sandboxed workers in the browser while progress syncs optionally via a token-scoped GitHub Gist.',
      keyPoints: [
        'JS runs in a sandboxed Web Worker with timeout protection; Python lazy-loads Pyodide WASM.',
        'SM-2 spaced repetition + backlog trimming prevents missed-day overwhelm.',
        'Vitest runs curriculum & SRS integrity tests before GitHub Actions deploys to GitHub Pages.',
      ],
      example: 'Mention how curriculum.test.ts executes every reference solution against its testCases in CI.',
    },
    recall: {
      kind: 'interview',
      prompt:
        'Explain how FocusDeck safely runs user-written JavaScript and Python code in the browser without a backend server.',
      targetSeconds: 90,
      frameworkLabel: '90s Technical Defense',
      rubricPoints: [
        'Explained that JavaScript executes inside an isolated Web Worker off the main UI thread.',
        'Mentioned timeout guards against infinite loops so the UI never freezes.',
        'Explained that Python runs client-side via lazy-loaded Pyodide (WebAssembly) only when needed.',
        'Connected quality & delivery to Vitest unit tests, TypeScript checks, and GitHub Actions CI/CD.',
      ],
      modelAnswer:
        'FocusDeck is 100% static with no backend code-execution server. On desktop, user JavaScript runs inside an isolated Web Worker with an execution timeout so an infinite loop cannot freeze the React UI. For Python, I lazy-load Pyodide WebAssembly only when the user switches to Python mode, keeping initial page load fast on mobile. Test cases are deep-equality checked in the runner, and Vitest verifies every built-in problem’s reference solution before GitHub Actions deploys the Vite bundle to GitHub Pages.',
      followUps: [
        {
          question: 'How does cross-device sync work without a backend database?',
          tip: 'Optional GitHub Gist REST API sync using a PAT scoped strictly to `gist`, with deterministic timestamp-based merging in `mergeAppStates` and sanitizing the token out before upload.',
        },
        {
          question: 'Why lazy-load Pyodide instead of bundling it upfront?',
          tip: 'Pyodide WASM is multi-megabyte; lazy-loading keeps mobile/iOS Safari snappy while desktop users get full Python execution on demand.',
        },
      ],
      explanation:
        'This proves you understand browser isolation, bundle/performance tradeoffs, and automated CI testing—huge talking points for IBM, Amdocs, and CGI.',
      hints: [
        'Contrast JS Web Worker isolation vs. lazy-loaded Pyodide WASM.',
        'Mention how infinite loops and mobile bundle size are handled.',
      ],
    },
  },
  {
    id: 'res-focusdeck-worker-mcq',
    track: 'resume',
    domain: 'FocusDeck Sandbox & CI/CD',
    title: 'FocusDeck: Web Worker Isolation & Security',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Running user JS in a Web Worker isolates DOM access and lets the host terminate runaway infinite loops.',
      mentalModel:
        'A Web Worker is a separate background thread with no `window` or `document` object.',
      keyPoints: [
        'Prevents infinite loops (`while (true) {}`) from freezing the main UI thread.',
        'Worker lacks direct DOM access (no `document.cookie` or DOM manipulation).',
        'Host terminates the worker if execution exceeds the timeout budget.',
      ],
      example: 'In codeRunner.ts, a timeout rejects and calls worker.terminate() if user code hangs.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why does FocusDeck execute user-submitted JavaScript inside a Web Worker rather than calling `eval()` on the main UI thread?',
      options: [
        'Web Workers automatically compile JavaScript to C++ machine code',
        'A Web Worker runs off the main UI thread without DOM access and can be terminated on timeout if user code hits an infinite loop',
        'Web Workers allow direct SQL connections to PostgreSQL from the browser',
        'eval() is unsupported in React 19 components',
      ],
      correctIndex: 1,
      explanation:
        'Web Workers isolate execution from the DOM and main event loop, allowing clean timeout termination on infinite loops.',
      hints: ['Think about UI responsiveness and DOM isolation.'],
    },
  },
  {
    id: 'res-focusdeck-sync-mcq',
    track: 'resume',
    domain: 'FocusDeck Sandbox & CI/CD',
    title: 'FocusDeck: Gist Sync Merge & Secret Hygiene',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'gistSync.ts strips your GitHub PAT before writing to the Gist and merges progress deterministically by latest `lastReviewedAt`.',
      mentalModel:
        'CRDT-like last-write-wins per card ID ensures practicing on iPhone and PC never overwrites the other device.',
      keyPoints: [
        'sanitizeForRemoteSync removes `settings.gistSync` so your PAT is never uploaded to GitHub.',
        'For each cardId, whichever progress record has the higher `lastReviewedAt` wins.',
        'activeDays, customCards, and examHistory are unioned cleanly.',
      ],
      example: 'If iPhone reviewed card-1 at 14:00 and PC reviewed card-2 at 14:05, mergeAppStates keeps both.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'When FocusDeck syncs progress to a private GitHub Gist, what does `sanitizeForRemoteSync()` ensure before pushing?',
      options: [
        'It deletes all custom cards to save bandwidth',
        'It strips the user’s GitHub Personal Access Token from settings so credentials are never stored inside the Gist payload',
        'It converts all TypeScript code into minified Python',
        'It resets streakCount to zero on every sync',
      ],
      correctIndex: 1,
      explanation:
        'Credentials should never be persisted inside remote sync payloads; sanitizeForRemoteSync omits `gistSync` before calling the GitHub API.',
      hints: ['Think about secret hygiene when storing AppState JSON in a Gist.'],
    },
  },
  {
    id: 'res-lalim-defense',
    track: 'resume',
    domain: 'Lalim DDA & BFAR Capstone',
    title: '90s Defense: Lalim 3-Tier Architecture & Rule-Based DDA',
    difficulty: 'applied',
    microNote: {
      tldr: 'Lalim is a 3D Android marine conservation game built with BFAR using Unity 3D/C#, a 3-tier architecture, Rule-Based DDA, and ISO/IEC 25010 evaluation.',
      mentalModel:
        'Presentation (UI/Gameplay) → Logic (Player Stats + Rule-Based DDA) → Data (Android Local Storage).',
      keyPoints: [
        'Measures Completion Rate and Progression Velocity to adjust difficulty dynamically.',
        'Built in partnership with BFAR to support youth marine conservation seminars.',
        'Follows Hybrid RAD/Agile sprints with formal ISO/IEC 25010 quality & UAT validation.',
      ],
      example: 'If a young player struggles, DDA scales challenge down to maintain flow without frustration.',
    },
    recall: {
      kind: 'interview',
      prompt:
        'Tell me about your Lalim capstone with BFAR. How does the Rule-Based DDA algorithm work, and how did you structure the codebase?',
      targetSeconds: 90,
      frameworkLabel: 'Capstone Defense',
      rubricPoints: [
        'Stated the goal & stakeholder: 3D Android game built with BFAR for youth marine conservation seminars.',
        'Described the 3-tier architecture: Presentation Tier (UI/3D gameplay), Logic Tier (Player Stats + DDA engine), Data Tier (local storage).',
        'Explained the Rule-Based DDA inputs (Completion Rate & Progression Velocity) and why rule-based beats heavy ML on mobile.',
        'Mentioned Hybrid RAD/Agile methodology and ISO/IEC 25010 UAT criteria.',
      ],
      modelAnswer:
        'Lalim is our capstone 3D Android game built in Unity and C# in partnership with BFAR to make their youth marine conservation seminars interactive. We structured it as a clean 3-tier architecture: a Presentation Tier for UI and 3D exploration, a Logic Tier tracking Player Statistics and running our Rule-Based Dynamic Difficulty Adjustment engine, and a Data Tier for local Android persistence. Rather than running a heavy neural net on entry-level Android phones, the Rule-Based DDA uses completion rate and progression velocity thresholds to transparently scale challenge up or down—keeping students engaged without frustration. We deliver in Hybrid RAD/Agile sprints and validate against ISO/IEC 25010 quality attributes during UAT.',
      followUps: [
        {
          question: 'Why choose Rule-Based DDA over Reinforcement Learning or ML?',
          tip: 'Deterministic, explainable to BFAR educators, zero training-data cold start, and negligible CPU/thermal overhead on 2GB RAM Android 10+ devices.',
        },
        {
          question: 'Which ISO/IEC 25010 characteristics matter most for an offline Android educational game?',
          tip: 'Performance Efficiency (thermal/resource usage on mid-range phones), Usability/Learnability for youth, Reliability, and Compatibility.',
        },
      ],
      explanation:
        'This directly connects your capstone to software architecture, AI/decision logic (great for CGI), and Agile/QA (great for Amdocs, Citco, and Amadeus).',
      hints: [
        'Name the 3 tiers: Presentation, Logic, Data.',
        'Name the two DDA metrics: Completion Rate and Progression Velocity.',
      ],
    },
  },
  {
    id: 'res-lalim-dda-code',
    track: 'resume',
    domain: 'Lalim DDA & BFAR Capstone',
    title: 'Lalim Rule-Based DDA Stepper (Live Code)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Rule-Based DDA uses deterministic threshold rules on completionRate and velocity clamped within [1, 5].',
      mentalModel:
        'High mastery + fast pace → step up (+1, max 5); low completion → step down (-1, min 1); steady zone → hold.',
      keyPoints: [
        'If completionRate >= 0.85 and velocity >= 1.2, return min(5, currentLevel + 1).',
        'Else if completionRate < 0.5, return max(1, currentLevel - 1).',
        'Otherwise keep currentLevel unchanged so difficulty never oscillates wildly.',
      ],
      example: 'adjustDifficulty(3, 0.9, 1.3) → 4; adjustDifficulty(1, 0.3, 0.8) → 1.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'In Lalim’s Rule-Based DDA, why should difficulty changes be clamped and stepped incrementally (±1 level) rather than jumping straight from Level 1 to Level 5?',
      options: [
        'Unity C# integers cannot store values above 5',
        'Incremental stepping with hysteresis prevents jarring difficulty spikes and keeps players in flow state',
        'Android local storage only saves boolean values',
        'Git version control rejects functions with multiple return statements',
      ],
      correctIndex: 1,
      explanation:
        'Gradual ±1 adjustments clamped between min and max bounds keep difficulty smooth and predictable for players.',
      hints: ['Think about player experience when one fast round happens.'],
    },
    codeChallenge: {
      prompt:
        'Implement `adjustDifficulty(currentLevel, completionRate, velocity)` for Lalim’s Rule-Based DDA:\n- If `completionRate >= 0.85` AND `velocity >= 1.2`, increase `currentLevel` by 1 (capped at 5).\n- Else if `completionRate < 0.5`, decrease `currentLevel` by 1 (floored at 1).\n- Otherwise, return `currentLevel` unchanged.',
      fnName: 'adjustDifficulty',
      starterJs: `function adjustDifficulty(currentLevel, completionRate, velocity) {\n  // Clamp result between 1 and 5\n  \n}`,
      starterPy: `def adjustDifficulty(currentLevel, completionRate, velocity):\n    # Clamp result between 1 and 5\n    pass`,
      solutionJs: `function adjustDifficulty(currentLevel, completionRate, velocity) {\n  if (completionRate >= 0.85 && velocity >= 1.2) {\n    return Math.min(5, currentLevel + 1);\n  }\n  if (completionRate < 0.5) {\n    return Math.max(1, currentLevel - 1);\n  }\n  return currentLevel;\n}`,
      solutionPy: `def adjustDifficulty(currentLevel, completionRate, velocity):\n    if completionRate >= 0.85 and velocity >= 1.2:\n        return min(5, currentLevel + 1)\n    if completionRate < 0.5:\n        return max(1, currentLevel - 1)\n    return currentLevel`,
      testCases: [
        { args: [2, 0.9, 1.3], expected: 3, label: 'Step up on high mastery + velocity' },
        { args: [5, 0.95, 1.5], expected: 5, label: 'Clamp at max level 5' },
        { args: [3, 0.4, 0.9], expected: 2, label: 'Step down on low completion' },
        { args: [1, 0.2, 0.5], expected: 1, label: 'Clamp at min level 1' },
        { args: [3, 0.75, 1.1], expected: 3, label: 'Hold in steady flow zone' },
      ],
      hints: [
        'Check the step-up condition first: `completionRate >= 0.85 && velocity >= 1.2`.',
        'Use `Math.min(5, ...)` and `Math.max(1, ...)` (or `min`/`max` in Python).',
      ],
      bigO: 'O(1) time · O(1) space',
    },
  },
  {
    id: 'res-lalim-iso-mcq',
    track: 'resume',
    domain: 'Lalim DDA & BFAR Capstone',
    title: 'Lalim: Hybrid RAD/Agile & ISO/IEC 25010',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Lalim combines Rapid Application Development (RAD) prototyping with Agile iterations and evaluates software quality via ISO/IEC 25010.',
      mentalModel:
        'RAD gets playable prototypes in front of BFAR early; ISO/IEC 25010 gives a formal 8-characteristic rubric for capstone defense.',
      keyPoints: [
        'Phases: Requirement Planning → User Design (prototypes) → Construction → Cutover/UAT.',
        'ISO/IEC 25010 covers Functional Suitability, Performance Efficiency, Compatibility, Usability, Reliability, Security, Maintainability, Portability.',
      ],
      example: 'Testing Android thermal performance and frame stability falls under Performance Efficiency.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Under the ISO/IEC 25010 software quality model used in Lalim’s evaluation, which characteristic evaluates thermal behavior, resource utilization, and device capacity?',
      options: [
        'Portability',
        'Performance Efficiency',
        'Functional Completeness',
        'Non-Repudiation',
      ],
      correctIndex: 1,
      explanation:
        'Performance Efficiency in ISO/IEC 25010 covers time behavior, resource utilization, and capacity (including thermal performance on mobile).',
      hints: ['Think CPU/RAM/thermal constraints on mobile hardware.'],
    },
  },
  {
    id: 'res-water-iot-mcq',
    track: 'resume',
    domain: 'Water IoT & Hardware',
    title: 'Smart Water Quality: Sensors, Relay & Firebase',
    difficulty: 'foundations',
    microNote: {
      tldr: 'An ESP32 reads turbidity, TDS, and temperature sensors across inlet/outlet, triggers a 2-way relay between filtering and bypass modes, and streams alerts to Firebase.',
      mentalModel:
        'Sense (ESP32 ADC/digital pins) → Decide (threshold rules) → Actuate (2-way relay) → Notify (Firebase + Mobile App).',
      keyPoints: [
        'Turbidity measures water cloudiness/suspended particles; TDS measures dissolved solids (ppm).',
        '2-way relay routes flow automatically to filtering when thresholds are exceeded or bypass when clean.',
        'Firebase stores telemetry for monitoring and triggers mobile alerts.',
      ],
      example: 'High turbidity at inlet → ESP32 switches relay to FILTER mode and updates Firebase status.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'In your Smart Water Quality Detection System, what role does the 2-way relay play in the control loop?',
      options: [
        'It hosts the Firebase authentication server locally on the ESP32',
        'It physically switches water flow paths between filtering mode and bypass mode based on sensor readings',
        'It converts JavaScript code into Python bytecode',
        'It encrypts Wi-Fi packets using AES-256',
      ],
      correctIndex: 1,
      explanation:
        'The ESP32 drives the 2-way relay actuator to switch automatically between filtering and bypass paths when turbidity/TDS/temp thresholds trip.',
      hints: ['Relay = hardware actuation switch in the inlet/outlet pipeline.'],
    },
  },
  {
    id: 'res-water-relay-code',
    track: 'resume',
    domain: 'Water IoT & Hardware',
    title: 'Water Quality Relay Threshold Controller (Live Code)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Deterministic threshold evaluation decides whether the 2-way relay routes water through FILTER or BYPASS.',
      mentalModel:
        'Fail-safe hardware logic: if ANY safety metric (turbidity, TDS, or temperature) exceeds safe limits, route to FILTER.',
      keyPoints: [
        'Thresholds: turbidityNtu > 5, tdsPpm > 500, or tempC > 35.',
        'Returns "FILTER" if any threshold is exceeded, otherwise "BYPASS".',
        'Simple pure functions make embedded control rules easy to unit test off-device.',
      ],
      example: 'selectWaterMode(6.2, 300, 26) → "FILTER".',
    },
    recall: {
      kind: 'flashcard',
      prompt:
        'Why should embedded threshold logic (like deciding FILTER vs. BYPASS) be written as a pure, isolated helper function before flashing to an ESP32?',
      answer:
        'Isolating threshold logic as a pure function lets you unit-test boundary cases (exact limits, spikes, sensor anomalies) on your laptop before deploying to hardware.',
      explanation:
        'Hardware debugging is slow; decoupling decision logic from GPIO/Wi-Fi I/O makes edge cases trivial to verify.',
      hints: ['Think about testability without needing physical sensors plugged in.'],
    },
    codeChallenge: {
      prompt:
        'Implement `selectWaterMode(turbidityNtu, tdsPpm, tempC)` for the Smart Water Quality controller:\nReturn `"FILTER"` if `turbidityNtu > 5` OR `tdsPpm > 500` OR `tempC > 35`. Otherwise return `"BYPASS"`.',
      fnName: 'selectWaterMode',
      starterJs: `function selectWaterMode(turbidityNtu, tdsPpm, tempC) {\n  // Return "FILTER" or "BYPASS"\n  \n}`,
      starterPy: `def selectWaterMode(turbidityNtu, tdsPpm, tempC):\n    # Return "FILTER" or "BYPASS"\n    pass`,
      solutionJs: `function selectWaterMode(turbidityNtu, tdsPpm, tempC) {\n  if (turbidityNtu > 5 || tdsPpm > 500 || tempC > 35) {\n    return 'FILTER';\n  }\n  return 'BYPASS';\n}`,
      solutionPy: `def selectWaterMode(turbidityNtu, tdsPpm, tempC):\n    if turbidityNtu > 5 or tdsPpm > 500 or tempC > 35:\n        return 'FILTER'\n    return 'BYPASS'`,
      testCases: [
        { args: [2.1, 250, 26], expected: 'BYPASS', label: 'All metrics safe' },
        { args: [5, 500, 35], expected: 'BYPASS', label: 'Exact boundary values stay BYPASS' },
        { args: [5.1, 250, 26], expected: 'FILTER', label: 'Turbidity spike triggers FILTER' },
        { args: [2.0, 520, 26], expected: 'FILTER', label: 'High TDS triggers FILTER' },
        { args: [2.0, 200, 36.5], expected: 'FILTER', label: 'High temperature triggers FILTER' },
      ],
      hints: [
        'Use strict `>` comparisons so exact boundary values (5, 500, 35) remain `"BYPASS"`.',
        'Combine all three checks with logical OR (`||` / `or`).',
      ],
      bigO: 'O(1) time · O(1) space',
    },
  },
  {
    id: 'res-sap-certs-pitch',
    track: 'resume',
    domain: 'SAP Certs & Work Experience',
    title: 'Pitching Your SAP Integration & GenAI Certifications',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Combine your SAP Integration Developer & SAP Generative AI Developer certs with your real REST API and Python/TypeScript projects.',
      mentalModel:
        'Enterprise firms (IBM, CGI, Stolt-Nielsen, Casa Bella) care about connecting systems reliably AND applying GenAI safely with business context.',
      keyPoints: [
        'Integration Developer = APIs, data mapping, auth/tokens, error handling, and system-to-system workflows.',
        'Generative AI Developer = prompt design, grounding/RAG concepts, structured outputs, and AI guardrails.',
        'Pair certifications with Grounded’s 8 REST endpoints to prove hands-on execution, not just exam theory.',
      ],
      example: 'For IBM Consulting: "SAP Integration + GenAI training aligns directly with your Cloud, REST API, and GenAI stack."',
    },
    recall: {
      kind: 'interview',
      prompt:
        'I see you hold SAP Integration Developer and SAP Generative AI Developer certifications. How do those help you contribute on Day 1 as an intern?',
      targetSeconds: 60,
      frameworkLabel: 'Credential Pitch (60s)',
      rubricPoints: [
        'Connected SAP Integration Developer to real API contracts, payload transformation, auth, and error handling.',
        'Connected SAP Generative AI Developer to grounded LLM workflows, structured outputs, and enterprise safety/guardrails.',
        'Bridged the certs to actual code you built (Grounded REST APIs, FocusDeck, or Lalim rule logic).',
      ],
      modelAnswer:
        'My two SAP certifications gave me a strong enterprise foundation alongside my hands-on coding projects. The SAP Integration Developer track trained me to think in terms of clean API contracts, authentication, payload mapping, and resilient error handling—concepts I applied directly when building Grounded’s 8 authenticated REST endpoints. Meanwhile, the SAP Generative AI Developer track taught me how to design grounded GenAI workflows with clear prompts, guardrails, and evaluation rather than treating LLMs like magic boxes. Together, they help me onboard faster on enterprise API, ERP, and AI-assisted projects.',
      followUps: [
        {
          question: 'What is the difference between calling a raw LLM and building a grounded GenAI workflow?',
          tip: 'Grounded workflows retrieve verified context (RAG/business data), constrain output formats (JSON/schemas), and enforce safety/validation before acting.',
        },
        {
          question: 'If an API integration fails intermittently downstream, how should a service handle it?',
          tip: 'Log correlation details, retry transient 5xx/429 errors with exponential backoff, use idempotency keys where mutations occur, and avoid retrying 4xx client bugs.',
        },
      ],
      explanation:
        'Framing certifications through real engineering tradeoffs turns a bullet line into an instant Tier 1 differentiator.',
      hints: [
        'Tie Integration Developer to Grounded’s REST APIs.',
        'Tie GenAI Developer to grounding, structured outputs, and guardrails.',
      ],
    },
  },
  {
    id: 'res-sap-integration-mcq',
    track: 'resume',
    domain: 'SAP Certs & Work Experience',
    title: 'Enterprise Integration: Idempotency & Retries',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Retrying failed integration calls requires distinguishing transient errors (503/429) from permanent client errors (400/401) and preventing duplicate writes.',
      mentalModel:
        'An idempotency key ensures that if a network timeout causes a retry, the receiver processes the order or record only once.',
      keyPoints: [
        'Retry on 429 / 502 / 503 / network timeout with exponential backoff + jitter.',
        'Do NOT blindly retry 400 Bad Request or 401/403 Auth errors.',
        'Use idempotency keys on POST integrations so retries never duplicate business records.',
      ],
      example: 'Syncing ERP orders across two systems: attach `Idempotency-Key: order-8841` on retry.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'When integrating two enterprise APIs, why is an idempotency key critical before enabling automatic retries on a POST endpoint?',
      options: [
        'It compresses the HTTP headers to save TLS handshakes',
        'It guarantees that retried requests after a timeout do not create duplicate records or transactions',
        'It bypasses authentication tokens on retry attempts',
        'It converts synchronous HTTP calls into UDP broadcasts',
      ],
      correctIndex: 1,
      explanation:
        'Idempotency keys let the server recognize a retried request and return the original outcome instead of duplicating side effects.',
      hints: ['What happens if the server processed your first POST, but the response timed out?'],
    },
  },
  {
    id: 'res-revitalize-mcq',
    track: 'resume',
    domain: 'SAP Certs & Work Experience',
    title: 'Revitalize Funding: Operational Transferable Skills',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Lead Caller at Revitalize Funding proves real-world communication, Excel data hygiene, process improvement, and remote team collaboration.',
      mentalModel:
        'Don’t apologize for a non-coding job—translate it into stakeholder communication, structured data tracking, and SOP iteration.',
      keyPoints: [
        'Managed structured Excel lead-generation trackers for high-profile multi-house contractors.',
        'Reformed cold-calling scripts after observing recurring objection patterns.',
        'Collaborated remotely via Slack and daily standup huddles.',
      ],
      example: 'In IT/Business interviews (Stolt-Nielsen, Regal Rexnord, IBM Consulting), emphasize communicating clearly with non-technical clients.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'When discussing your Lead Caller role at Revitalize Funding in a software or IT interview, which framing creates the strongest signal?',
      options: [
        'Skipping over the role completely because it did not involve writing React code',
        'Highlighting structured Excel pipeline tracking, reforming standard scripts from feedback, and daily remote Slack/huddle collaboration',
        'Claiming you built a custom Kubernetes cluster for the sales floor',
        'Listing only the number of hours you worked per week',
      ],
      correctIndex: 1,
      explanation:
        'Consulting and corporate IT teams value interns who can manage structured data, refine workflows from feedback, and communicate cleanly with stakeholders.',
      hints: ['Focus on authentic operational impact: Excel tracking, script reform, daily huddles.'],
    },
  },
];
