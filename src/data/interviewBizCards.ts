import type { StudyCard } from '../types/study';

export const INTERVIEW_BIZ_CARDS: StudyCard[] = [
  {
    id: 'int-tell-me-about-yourself',
    track: 'interview',
    domain: 'STAR Behavioral',
    title: '60s Intro: "Tell Me About Yourself"',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Present (4th-yr BSIT + SAP certs) → Proof (Grounded, FocusDeck, Lalim, Revitalize Funding) → Future (why this paid internship fits).',
      mentalModel:
        'Keep it under 60–75 seconds: skip childhood/high school and lead with what you shipped and how it solves their team’s problems.',
      keyPoints: [
        'Hook: 4th-year BSIT student at TIP-QC + SAP Integration & Generative AI Developer.',
        'Proof: Built Grounded (Next.js/Electron/PostgreSQL RLS), FocusDeck (React/TS/WASM + CI/CD), and Lalim (Unity/C# with BFAR).',
        'Close: Connect your stack and Revitalize Funding communication experience to their specific role.',
      ],
      example: 'Adapt the final 15 seconds per company (e.g., Business Apps for Stolt-Nielsen vs Cloud/GenAI for IBM).',
    },
    recall: {
      kind: 'interview',
      prompt:
        'Give a crisp 60-second "Tell me about yourself" pitch tailored for a paid tech internship interview.',
      targetSeconds: 60,
      frameworkLabel: '60s Opening Pitch',
      rubricPoints: [
        'Opened with 4th-year BSIT at TIP–Quezon City + SAP Integration & Generative AI certifications.',
        'Highlighted 2–3 concrete shipped systems (Grounded, FocusDeck, Lalim/BFAR, or Smart Water IoT).',
        'Mentioned stakeholder/communication experience from Revitalize Funding or BFAR.',
        'Ended with a clear bridge to why this team’s role excites you.',
      ],
      modelAnswer:
        'I’m Kurt Stephen Hombre, a 4th-year BS Information Technology student at TIP–Quezon City and an SAP-certified Integration and Generative AI Developer. Over the past year I’ve focused on shipping end-to-end software: Grounded, a cross-platform productivity suite in Next.js, TypeScript, Electron, and Supabase PostgreSQL with Row-Level Security; FocusDeck, a React and WebAssembly study platform deployed via GitHub Actions; and Lalim, our 3D Android capstone with BFAR using Unity, C#, and a Rule-Based DDA engine. Outside school, working as a Lead Caller at Revitalize Funding sharpened how I manage Excel trackers and communicate clearly with clients and remote teams. I’m excited to bring that mix of full-stack engineering and practical business communication to your internship.',
      followUps: [
        {
          question: 'Which of those projects are you proudest of and why?',
          tip: 'Pick Grounded for SWE/Cloud/Security roles (RLS + 8 REST routes + desktop monitor) or Lalim for stakeholder/Agile roles.',
        },
        {
          question: 'What are your internship schedule and OJT hour requirements?',
          tip: 'State your exact availability and required hours upfront so HR knows you fit their timeline (e.g., 500 hrs / 4–6 mos).',
        },
      ],
      explanation:
        'A tight 60-second opener sets the tone for the entire interview and steers follow-up questions onto your strongest projects.',
      hints: ['Follow Present → Proof → Future.', 'Keep it around 120–150 spoken words.'],
    },
  },
  {
    id: 'int-star-revitalize-script',
    track: 'interview',
    domain: 'STAR Behavioral',
    title: 'STAR Story: Reforming Scripts & Ops at Revitalize Funding',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Situation (inconsistent cold-call outreach) → Task (improve engagement) → Action (audited objections, revised scripts, synced in daily Slack huddles) → Result (clearer pitch & smoother operations).',
      mentalModel:
        'Employers love interns who spot broken processes, propose structured fixes, and communicate in daily standups.',
      keyPoints: [
        'Situation: Outbound calls to multi-house contractors needed tighter consistency.',
        'Action: Tracked patterns in Excel, rewrote call scripts, and shared updates in daily Slack huddles.',
        'Transferable lesson: Gathering user/client feedback and iterating quickly works the same way in Agile software.',
      ],
      example: 'Great for Stolt-Nielsen, Regal Rexnord, IBM Consulting, and Citco behavioral rounds.',
    },
    recall: {
      kind: 'interview',
      prompt:
        'Tell me about a time you noticed a process or workflow wasn’t working well and took initiative to improve it.',
      targetSeconds: 90,
      frameworkLabel: 'STAR Behavioral',
      rubricPoints: [
        'Situation & Task: Set context at Revitalize Funding managing contractor lead sheets and outbound calls.',
        'Action: Audited recurring call friction, refactored the agency’s cold-calling scripts, and aligned with the team in daily Slack huddles.',
        'Result: Standardized team communication and improved pitch clarity without inventing fake percentages.',
        'Bridge: Connected this habit of iterative feedback directly to software UAT and Agile sprints.',
      ],
      modelAnswer:
        'While working as a Lead Caller at Revitalize Funding in 2025, I managed Excel lead-generation trackers and called multi-house contractors and builders. Early on, our team noticed calls were stalling on the same objections because the existing scripts felt rigid and didn’t address contractor priorities fast enough. I took the initiative to review the common drop-off points from our call logs, rewrote the cold-calling scripts for clearer flow and qualification, and brought the draft to our daily team huddles on Slack for feedback. Rolling out the updated script gave the team a cleaner, more consistent way to qualify leads and coordinate follow-ups—and it taught me how valuable rapid user feedback loops are, which I now apply directly to software UAT.',
      followUps: [
        {
          question: 'How did teammates react when you suggested changing the script?',
          tip: 'Emphasize listening in daily huddles, framing changes around shared pain points, and testing tweaks collaboratively rather than forcing them.',
        },
        {
          question: 'How do you keep Excel lead sheets clean when multiple calls happen daily?',
          tip: 'Consistent status categories, date-stamped notes, duplicate checks, and keeping one source of truth.',
        },
      ],
      explanation:
        'Never invent fake percentages; qualitative process clarity + concrete actions sounds far more credible to senior interviewers.',
      hints: ['Use S-T-A-R explicitly.', 'Connect script iteration to Agile/UAT iteration.'],
    },
  },
  {
    id: 'int-star-bfar-stakeholder',
    track: 'interview',
    domain: 'STAR Behavioral',
    title: 'STAR Story: Aligning Technical Design with BFAR Stakeholders',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Translating non-technical conservation goals from BFAR into concrete 3D gameplay, Rule-Based DDA rules, and ISO/IEC 25010 UAT.',
      mentalModel:
        'Consulting and Business Apps roles (IBM, Stolt-Nielsen, Unilab) test whether you can translate business needs into technical specs.',
      keyPoints: [
        'BFAR wanted youth seminars to show real ecological consequences interactively.',
        'Translated conservation topics into modular game challenges + accessible DDA difficulty.',
        'Used Hybrid RAD/Agile prototypes so stakeholders could validate early instead of late.',
      ],
      example: 'Highlight how you balanced BFAR educational accuracy with mobile hardware limits.',
    },
    recall: {
      kind: 'interview',
      prompt:
        'Describe a time you had to collaborate with non-technical stakeholders or teammates to deliver a technical project.',
      targetSeconds: 90,
      frameworkLabel: 'STAR Stakeholder Alignment',
      rubricPoints: [
        'Named BFAR (Bureau of Fisheries and Aquatic Resources) and the conservation education goal for Lalim.',
        'Explained how you translated domain feedback into concrete technical/UX features (prototypes, DDA, 3-tier scope).',
        'Mentioned iterative RAD/Agile checkpoints and ISO/IEC 25010 UAT validation.',
      ],
      modelAnswer:
        'For our capstone Lalim, we partnered with the Bureau of Fisheries and Aquatic Resources (BFAR) to turn their youth marine conservation seminars into an interactive 3D Android game. Because BFAR’s team are marine specialists rather than software engineers, technical specs alone wouldn’t have surfaced gaps. We used a Hybrid RAD and Agile approach—bringing storyboards, UI prototypes, and early builds to stakeholder reviews so they could verify marine facts and age-appropriateness early. Based on their feedback that younger students might get stuck on harder mechanics, I designed a Rule-Based Dynamic Difficulty Adjustment engine using completion rate and progression velocity, backed by ISO/IEC 25010 UAT evaluations.',
      followUps: [
        {
          question: 'What happened if a stakeholder requested a huge scope change mid-sprint?',
          tip: 'Acknowledge the goal, clarify effort vs. timeline tradeoffs, and propose either a scoped prototype or next-sprint backlog slot.',
        },
      ],
      explanation:
        'Consultancies like IBM and CGI look closely for interns who bridge business stakeholders and engineering tradeoffs.',
      hints: ['Highlight early prototypes (RAD) and translating domain goals into DDA/UI choices.'],
    },
  },
  {
    id: 'int-star-debugging-gap',
    track: 'interview',
    domain: 'STAR Behavioral',
    title: 'Defense: Bridging Gaps (e.g., CGI AI/ML or Unfamiliar Stack)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Own what you know honestly, prove rapid self-learning via shipped projects, and bridge adjacent experience (SAP GenAI + Rule-Based DDA + Python).',
      mentalModel:
        'Never bluff in a technical interview. Show how fast you ramp up on unfamiliar tools using your existing foundation.',
      keyPoints: [
        'For CGI’s AI/ML requirement: connect SAP Generative AI Developer cert + Lalim’s Rule-Based DDA + Python/Pyodide.',
        'For Java/.NET/Odoo: connect C# (very close to Java/.NET OOP) and Python/PostgreSQL (exact Odoo stack).',
        'Demonstrate structured debugging: reproduce → inspect logs/network → isolate → write regression test.',
      ],
      example: '"I haven’t deployed a custom PyTorch model in prod yet, but here is how my SAP GenAI cert, Python, and DDA work map directly—and how I’d ramp up in week one."',
    },
    recall: {
      kind: 'interview',
      prompt:
        'Some of our projects use tools you haven’t used in production yet—like Odoo ERP, Java/.NET, or deeper ML pipelines. How do you ramp up quickly, and how do you bridge that gap?',
      targetSeconds: 90,
      frameworkLabel: 'Growth & Transferability',
      rubricPoints: [
        'Remained honest without bluffing production experience.',
        'Mapped concrete existing skills to the new stack (C# → Java/.NET OOP; Python + PostgreSQL → Odoo/ML; SAP GenAI → AI/ML).',
        'Shared a concrete ramp-up method (official docs, small runnable prototype, reading existing repo tests).',
      ],
      modelAnswer:
        'I’m transparent about what I’ve shipped versus what I’m actively learning, and I map new tools onto fundamentals I already use. For example, my C# and 3-tier architecture experience in Unity transfers directly to Java and .NET OOP patterns, and my Python plus Supabase PostgreSQL work maps straight onto Odoo or backend data pipelines. For AI/ML roles, while I haven’t trained a production deep-learning model yet, I hold the SAP Generative AI Developer certification and built deterministic adaptive logic for Lalim’s DDA. When picking up a new codebase, I read the schema and tests first, build a small isolated proof-of-concept, and verify edge cases with unit tests.',
      followUps: [
        {
          question: 'Walk me through how you debugged a tricky cross-layer bug recently.',
          tip: 'Use a real bug from Grounded or FocusDeck: isolate whether the failure was UI state, API auth/status, or DB/worker boundary.',
        },
      ],
      explanation:
        'Honesty paired with fast, structured transferability scores far higher than pretending to know everything.',
      hints: ['Map C# → Java/.NET, Python+PostgreSQL → Odoo/ML, SAP GenAI → AI workflows.'],
    },
  },
  {
    id: 'int-stolt-biz-apps',
    track: 'interview',
    domain: 'Business Apps & Excel',
    title: 'Stolt-Nielsen Prep: Business Apps & Stakeholder Ops',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Stolt-Nielsen’s Business Application Intern (Confirmed Paid ₱566.25/day) blends business technology, logistics app support, stakeholder coordination, and data/process workflows.',
      mentalModel:
        'Show you can speak both "business user" (Excel, workflows, tickets, UAT) and "technical builder" (APIs, SQL, SAP Integration).',
      keyPoints: [
        'Highlight SAP Integration + GenAI certs + Revitalize Funding Excel ops + Grounded/Lalim UAT.',
        'Understand logistics/enterprise app support: reproduce issue → check data/permissions → escalate cleanly or fix.',
        'Ask smart questions about their application landscape, UAT process, and stakeholder teams.',
      ],
      example: 'Emphasize translating operational bottlenecks into clean tickets, documentation, and fixes.',
    },
    recall: {
      kind: 'interview',
      prompt:
        'Why are you interested in a Business Application Intern role (like Stolt-Nielsen), and how does your background fit?',
      targetSeconds: 90,
      frameworkLabel: 'Company Pitch (Stolt-Nielsen)',
      rubricPoints: [
        'Connected software skills (SQL, REST APIs, UAT) with business operations rather than coding in isolation.',
        'Cited SAP Integration & GenAI certifications as direct enterprise application training.',
        'Referenced Revitalize Funding (Excel tracking, script reform) and BFAR stakeholder coordination.',
      ],
      modelAnswer:
        'What excites me about Business Applications is sitting right at the intersection of technology and real operations—making sure the tools teams rely on daily actually solve bottlenecks. My background fits that bridge well: I hold SAP Integration Developer and Generative AI Developer certifications, I’ve built SQL-backed apps with clear access controls in Grounded, and I’ve run formal ISO/IEC 25010 UAT with non-technical stakeholders at BFAR. Plus, at Revitalize Funding I worked directly with Excel lead trackers and standardized workflows. I’d love to support your logistics and business systems through testing, data hygiene, documentation, and integration improvements.',
      followUps: [
        {
          question: 'A logistics user reports "my dashboard numbers look wrong." What are your first three steps?',
          tip: '1) Reproduce with exact filters/timestamp/user role; 2) Compare UI payload vs. source DB/Excel export; 3) Check recent data sync/integration failures or permission scope before escalating.',
        },
      ],
      explanation:
        'Stolt-Nielsen is your #1 Confirmed Paid target—nailing the business-tech bridge makes you stand out from pure-code applicants.',
      hints: ['Combine SAP certs + SQL/UAT + Revitalize Funding Excel & communication ops.'],
    },
  },
  {
    id: 'int-excel-xlookup-mcq',
    track: 'interview',
    domain: 'Business Apps & Excel',
    title: 'Excel & BI: XLOOKUP, Pivot Tables & Data Hygiene',
    difficulty: 'foundations',
    microNote: {
      tldr: 'XLOOKUP replaces VLOOKUP without column-index fragility; Pivot Tables summarize large tables dynamically; Power Query cleans repeatable imports.',
      mentalModel:
        'VLOOKUP breaks if someone inserts a column; XLOOKUP matches explicit lookup and return ranges with built-in not-found defaults.',
      keyPoints: [
        '=XLOOKUP(lookup_val, lookup_range, return_range, "Not Found") works left or right.',
        'Pivot Tables aggregate by Rows, Columns, Values (SUM/COUNT/AVG), and Filters.',
        'Power Query automates repeatable CSV/Excel cleanup (trim, split, type cast, merge).',
      ],
      example: 'Used across Stolt-Nielsen, Regal Rexnord, aCommerce BI, and Revitalize Funding tracking.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why is `XLOOKUP` generally preferred over `VLOOKUP` in operational Excel reporting?',
      options: [
        'XLOOKUP can look up values in any column direction, handles missing values natively, and does not break when columns are inserted',
        'VLOOKUP only works on numbers and cannot match text strings',
        'XLOOKUP automatically uploads spreadsheets to Supabase PostgreSQL',
        'VLOOKUP cannot be saved inside .xlsx files',
      ],
      correctIndex: 0,
      explanation:
        'VLOOKUP relies on a hardcoded column index number and only searches rightward; XLOOKUP binds explicit ranges and built-in `if_not_found` fallback.',
      hints: ['Think about inserting a column between the key and return column.'],
    },
  },
  {
    id: 'int-powerbi-dax-mcq',
    track: 'interview',
    domain: 'Business Apps & Excel',
    title: 'Business Intelligence: Power Query vs DAX (aCommerce / Regal)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Power Query (M) cleans and shapes data BEFORE loading into the model; DAX computes dynamic measures AT query/filter time.',
      mentalModel:
        'Power Query = kitchen prep before cooking; DAX = dynamic seasoning adjusted per plate (filter context).',
      keyPoints: [
        'Shape, filter, merge, and type-clean rows upstream in Power Query.',
        'Use DAX Measures (not calculated columns) for ratios like `DIVIDE(SUM(Sales), SUM(Target))` that react to slicers.',
      ],
      example: 'A slicer for "Metro Manila" dynamically recalculates a DAX measure without duplicating table rows.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'In Power BI, when should you use Power Query instead of DAX?',
      options: [
        'For cleaning, unpivoting, trimming, and merging raw source tables before loading them into the data model',
        'For rendering CSS animations inside buttons',
        'For encrypting SSH private keys',
        'For replacing SQL primary keys with random colors',
      ],
      correctIndex: 0,
      explanation:
        'Power Query handles ETL data shaping/cleaning at refresh time, whereas DAX calculates dynamic aggregations across filter contexts.',
      hints: ['ETL prep (Power Query) vs. dynamic report measures (DAX).'],
    },
  },
  {
    id: 'int-odoo-architecture-mcq',
    track: 'interview',
    domain: 'ERP & Integration (Odoo/SAP)',
    title: 'Odoo ERP Architecture (Casa Bella IT Intern)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Odoo is built on Python (ORM + business logic), PostgreSQL (relational DB), and XML (views, menus, security rules, QWeb reports).',
      mentalModel:
        'Model (Python class) ↔ Database Table (PostgreSQL) ↔ View/UI (XML) — customized cleanly via inheritance modules, never hacking core source.',
      keyPoints: [
        'Extend existing models using `_inherit = "sale.order"` in a custom module.',
        'Access control uses `ir.model.access.csv` (model CRUD) and `ir.rule` (record-level rules—just like Postgres RLS!).',
        'Data migration uses CSV/XML external IDs (`xml_id`) to keep imports idempotent.',
      ],
      example: 'Casa Bella explicitly lists Odoo ERP (Python/PostgreSQL), 3rd-party APIs, data migration, and Git.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'When customizing an existing Odoo ERP model (like adding a delivery field to Sales Orders), what is the standard best practice?',
      options: [
        'Edit Odoo’s core installation files directly in site-packages',
        'Create a custom addon module using `_inherit` in Python and XML view inheritance so upgrades stay clean',
        'Store extra fields inside browser cookies only',
        'Disable PostgreSQL foreign keys across all tables',
      ],
      correctIndex: 1,
      explanation:
        'Odoo’s modular inheritance (`_inherit` + XML `xpath`) keeps customizations isolated in version-controlled addons without breaking core updates.',
      hints: ['Think modular addon + Git safety during Odoo upgrades.'],
    },
  },
  {
    id: 'int-erp-migration-mcq',
    track: 'interview',
    domain: 'ERP & Integration (Odoo/SAP)',
    title: 'ERP Data Migration & Third-Party API Sync',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Safe ERP data migration maps external IDs, validates types/foreign keys in a staging dry-run, and prevents duplicate imports.',
      mentalModel:
        'Never import dirty spreadsheets straight into production—deduplicate, map parent records first (customers before orders), and test on staging.',
      keyPoints: [
        'Load dependencies in order: UoM/Categories → Customers/Vendors → Products → Open Orders/Invoices.',
        'Preserve unique External IDs so re-running an import updates instead of duplicating.',
        'Reconcile row counts and totals before & after migration.',
      ],
      example: 'Importing Casa Bella catalog SKUs: verify unique SKU codes and category references before batch upload.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Before migrating legacy customer and order spreadsheets into an ERP like Odoo, what is the safest execution sequence?',
      options: [
        'Import orders first, then create customers afterward without foreign-key validation',
        'Clean duplicates, load parent master records (customers/products) first with unique external IDs, validate on staging, then import transactional orders',
        'Delete production backups to free disk space before importing',
        'Convert all numeric prices into unstructured free-text notes',
      ],
      correctIndex: 1,
      explanation:
        'Parent master data must exist before dependent transactions, and external IDs + staging dry-runs prevent broken references and duplicates.',
      hints: ['Parent records before child records + staging validation.'],
    },
  },
  {
    id: 'int-it-troubleshooting-mcq',
    track: 'interview',
    domain: 'IT Ops & Troubleshooting',
    title: 'Structured IT Troubleshooting: ipconfig, ping, nslookup & DNS',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Troubleshoot bottom-up or isolate layers: physical/NIC (`ipconfig`) → local gateway (`ping gateway`) → external IP (`ping 1.1.1.1`) → DNS (`nslookup`).',
      mentalModel:
        'If `ping 8.8.8.8` works but `ping google.com` fails, internet routing is fine—DNS resolution is the culprit.',
      keyPoints: [
        '`ipconfig /all` (Windows) checks IP, subnet mask, default gateway, and DNS servers.',
        '`ping <gateway>` tests local LAN; `ping <public IP>` tests WAN routing; `nslookup` tests DNS.',
        'Document symptoms, scope (1 user vs whole floor/VLAN), and recent changes before escalating.',
      ],
      example: 'Essential for Amadeus SOC, aCommerce IT Admin, Unilab, SM, NCS, and Raffles.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'An employee can `ping 8.8.8.8` successfully, gets an IP from DHCP via `ipconfig`, yet cannot load any internal or external website by hostname. What is the most likely fault?',
      options: [
        'Unplugged Ethernet cable',
        'DNS resolution failure (misconfigured or unreachable DNS server)',
        'Corrupted monitor HDMI cable',
        'Missing Git merge commit',
      ],
      correctIndex: 1,
      explanation:
        'Reachability to an IP address proves Layer 1–3 connectivity works; failing only on hostnames points directly to DNS.',
      hints: ['IP works, hostname fails = name resolution layer.'],
    },
  },
  {
    id: 'int-it-iam-vlan-mdm-mcq',
    track: 'interview',
    domain: 'IT Ops & Troubleshooting',
    title: 'IT Admin Foundations: Active Directory, VLANs & MDM',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Active Directory manages identity/RBAC/GPOs, VLANs segment network traffic logically, and MDM enforces encryption/lock/wipe policies on laptops & mobile devices.',
      mentalModel:
        'AD = who you are & what groups you belong to; VLAN = which virtual lane your packets travel in; MDM = device health & compliance.',
      keyPoints: [
        'Use Role-Based Access Control (RBAC) security groups in AD rather than granting per-user ad-hoc permissions.',
        'VLANs isolate Guest Wi-Fi, IoT/printers, and Corporate/Finance subnets to contain lateral movement.',
        'MDM (e.g., Apple MDM, Intune) enforces FileVault/BitLocker, OS patches, and remote wipe on lost devices.',
      ],
      example: 'Covers aCommerce IT Admin (SOC 2 / VLANs / Apple MDM / Snipe-IT), Unilab, and Amadeus SOC.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why do IT teams place office printers, IoT sensors, and guest Wi-Fi on separate VLANs from corporate employee workstations and servers?',
      options: [
        'To increase screen brightness on employee laptops',
        'To segment broadcast domains and enforce firewall rules that block lateral movement if a guest or IoT device is compromised',
        'To disable TCP/IP across the entire office',
        'To let guest users access Active Directory domain controllers directly',
      ],
      correctIndex: 1,
      explanation:
        'VLAN segmentation limits broadcast traffic and enforces least-privilege firewall boundaries between untrusted/IoT devices and core systems.',
      hints: ['Think network segmentation and blast-radius containment.'],
    },
  },
  {
    id: 'int-ticketing-escalation-drill',
    track: 'interview',
    domain: 'IT Ops & Troubleshooting',
    title: 'Scenario: Handling Multiple Urgent Tickets (Tier 1 / Unilab / SOC)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Triage by blast radius and business impact (outage > single user > cosmetic), communicate ETAs clearly, and document root cause.',
      mentalModel:
        'One VIP complaining about font size < 40 warehouse staff locked out of inventory.',
      keyPoints: [
        'Assess Impact (how many users/systems?) × Urgency (work stopped vs workaround exists?).',
        'Acknowledge users quickly with clear expectations rather than going silent.',
        'Log reproduction steps, resolution, and KB notes so the next ticket resolves in half the time.',
      ],
      example: 'Applies to Unilab IT, Casa Bella Tier 1, Amadeus SOC alert triage, and Stolt-Nielsen.',
    },
    recall: {
      kind: 'interview',
      prompt:
        'Suppose you receive three requests at once: a critical checkout/API alert affecting multiple users, a manager asking for an Excel export tweak, and a laptop that can’t connect to Wi-Fi. How do you prioritize and communicate?',
      targetSeconds: 60,
      frameworkLabel: 'Triage & Communication (60s)',
      rubricPoints: [
        'Ranked by blast radius & business impact (multi-user critical system first, blocked individual second, enhancement third).',
        'Acknowledged all three requesters promptly with honest ETAs instead of ignoring lower-priority items.',
        'Mentioned checking quick wins / root cause isolation and documenting the fix in the ticket.',
      ],
      modelAnswer:
        'I triage by blast radius and operational impact. First, I’d acknowledge all three quickly so nobody is left guessing—then immediately tackle the multi-user critical alert because it blocks live operations. While waiting on logs or once stabilized, I’d resolve the blocked laptop Wi-Fi issue using a quick isolation check (`ipconfig`, DHCP/DNS, AP status) since one user is completely blocked. Finally, I’d handle the manager’s Excel export tweak at the agreed ETA and document root causes in the ticket system so recurring issues become faster to solve.',
      followUps: [
        {
          question: 'When should a Tier 1 intern escalate an issue instead of keeping it?',
          tip: 'Escalate immediately for suspected security incidents, production outages beyond your permissions, or after 15–20 minutes of structured isolation with full logs attached.',
        },
      ],
      explanation:
        'Calm prioritization + proactive communication is what separates reliable IT/SOC interns from panicked ones.',
      hints: ['Impact × Urgency + proactive ETA communication + documentation.'],
    },
  },
];
