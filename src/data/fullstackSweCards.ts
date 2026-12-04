import type { ExamDomainSpec, StudyCard } from '../types/study';

export const FULLSTACK_DOMAINS: ExamDomainSpec[] = [
  {
    name: 'OOP & Design Patterns',
    weightPercent: 20,
    description:
      '4 OOP pillars, SOLID principles, Factory, Strategy, Observer & Singleton patterns.',
  },
  {
    name: 'SQL, PostgreSQL & RLS',
    weightPercent: 25,
    description:
      'INNER vs LEFT JOIN, GROUP BY + HAVING, 1NF–3NF normalization, indexes & Row-Level Security.',
  },
  {
    name: 'REST APIs, Auth & Web',
    weightPercent: 20,
    description:
      'HTTP semantics, 401 vs 403, Bearer auth, Nginx reverse proxy, and Redis caching.',
  },
  {
    name: 'Testing, Docker & CI/CD',
    weightPercent: 20,
    description:
      'Unit vs integration tests, containers vs VMs, Dockerfile layers, and Agile vs Waterfall.',
  },
  {
    name: 'React, Next.js & AI/GenAI',
    weightPercent: 15,
    description:
      'React hooks/keys, Next.js API routes, and GenAI/RAG/prompt engineering fundamentals.',
  },
];

export const FULLSTACK_SWE_CARDS: StudyCard[] = [
  {
    id: 'fs-oop-pillars',
    track: 'fullstack',
    domain: 'OOP & Design Patterns',
    title: 'The 4 Pillars of OOP (With Concrete Examples)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Encapsulation hides state, Abstraction exposes clean contracts, Inheritance shares behavior, and Polymorphism lets callers swap implementations seamlessly.',
      mentalModel:
        'Think of a car: pedals are Abstraction, locked engine internals are Encapsulation, ElectricCar extends Car is Inheritance, and `start()` behaving differently per engine is Polymorphism.',
      keyPoints: [
        'Encapsulation: bundle data + methods and restrict direct external mutation.',
        'Abstraction: hide implementation complexity behind an interface/method signature.',
        'Polymorphism: one interface (`PaymentProcessor.charge()`), multiple interchangeable implementations.',
      ],
      example: 'In Lalim (C#), an `IDifficultyRule` interface lets different rule evaluators run through one DDA loop.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'In Object-Oriented Programming, which pillar allows a single function to call `notifier.send(msg)` on EmailNotifier, PushNotifier, or SmsNotifier without knowing which concrete class it received?',
      options: [
        'Encapsulation',
        'Polymorphism',
        'Normalization',
        'Memoization',
      ],
      correctIndex: 1,
      explanation:
        'Polymorphism lets different classes implement a shared interface or base method so callers can treat them uniformly.',
      hints: ['"Many forms" behind a shared interface.'],
    },
  },
  {
    id: 'fs-design-patterns-mcq',
    track: 'fullstack',
    domain: 'OOP & Design Patterns',
    title: 'Design Patterns: Singleton vs Factory vs Observer vs Strategy',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Factory creates objects, Strategy swaps algorithms, Observer broadcasts state changes, and Singleton guarantees one shared instance.',
      mentalModel:
        'Factory = kiosk picking which object to build; Strategy = swappable brain; Observer = pub/sub event listeners; Singleton = single DB connection pool.',
      keyPoints: [
        'Singleton: one shared instance (e.g., config or DB pool — watch out for hidden global state in tests).',
        'Factory: centralizes creation logic without exposing concrete constructors to callers.',
        'Observer: decoupled subscribers react whenever a subject emits an event.',
        'Strategy: encapsulate interchangeable algorithms (e.g., shipping rates or DDA modes).',
      ],
      example: 'Grounded’s dual storage provider behaves like Strategy: local storage vs Supabase behind one storage interface.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'You need multiple dashboard widgets and a desktop tray badge to update automatically whenever a habit completion event fires, without hardcoding references to each widget inside the store. Which pattern fits best?',
      options: ['Singleton', 'Observer', 'Builder', 'Adapter'],
      correctIndex: 1,
      explanation:
        'The Observer pattern lets subscribers register for state/event updates without tightly coupling the publisher to concrete consumers.',
      hints: ['Think pub/sub or event-listener architecture.'],
    },
  },
  {
    id: 'fs-strategy-pattern-code',
    track: 'fullstack',
    domain: 'OOP & Design Patterns',
    title: 'Strategy Pattern Shipping Calculator (Live Code)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Replace sprawling if/else chains with a strategy map keyed by mode so adding new pricing rules is O(1) and clean.',
      mentalModel:
        'A lookup table of pure rate functions is the cleanest modern Strategy pattern in JS/Python.',
      keyPoints: [
        'Standard: 50 + 10 * weightKg.',
        'Express: 120 + 25 * weightKg.',
        'Freight: 200 + 8 * weightKg; throw/raise error for unknown strategy or weight <= 0.',
      ],
      example: 'calculateShipping("express", 2) → 170.',
    },
    recall: {
      kind: 'parsons',
      prompt: 'Order the steps to implement a clean Strategy dispatch table:',
      blocks: [
        'Validate input weightKg > 0',
        'Define a map of strategy names to calculation functions',
        'Look up the handler function by strategy key',
        'If no handler exists, throw an explicit error',
        'Invoke handler(weightKg) and return the result',
      ],
      distractorBlocks: ['Mutate a global shippingTotal variable inside each branch'],
      explanation:
        'Validating inputs first and dispatching via a strategy map keeps branching flat and extensible.',
      hints: ['Validate early, then look up in the strategy map.'],
    },
    codeChallenge: {
      prompt:
        'Implement `calculateShipping(strategy, weightKg)` using a Strategy lookup:\n- `"standard"`: `50 + 10 * weightKg`\n- `"express"`: `120 + 25 * weightKg`\n- `"freight"`: `200 + 8 * weightKg`\nIf `weightKg <= 0` or `strategy` is unknown, return `-1`.',
      fnName: 'calculateShipping',
      starterJs: `function calculateShipping(strategy, weightKg) {\n  // Use a strategy map; return -1 on invalid input\n  \n}`,
      starterPy: `def calculateShipping(strategy, weightKg):\n    # Use a strategy dict; return -1 on invalid input\n    pass`,
      solutionJs: `function calculateShipping(strategy, weightKg) {\n  if (weightKg <= 0) return -1;\n  const strategies = {\n    standard: (w) => 50 + 10 * w,\n    express: (w) => 120 + 25 * w,\n    freight: (w) => 200 + 8 * w,\n  };\n  const fn = strategies[strategy];\n  return fn ? fn(weightKg) : -1;\n}`,
      solutionPy: `def calculateShipping(strategy, weightKg):\n    if weightKg <= 0:\n        return -1\n    strategies = {\n        'standard': lambda w: 50 + 10 * w,\n        'express': lambda w: 120 + 25 * w,\n        'freight': lambda w: 200 + 8 * w,\n    }\n    fn = strategies.get(strategy)\n    return fn(weightKg) if fn else -1`,
      testCases: [
        { args: ['standard', 3], expected: 80, label: 'Standard 3kg' },
        { args: ['express', 2], expected: 170, label: 'Express 2kg' },
        { args: ['freight', 10], expected: 280, label: 'Freight 10kg' },
        { args: ['overnight', 2], expected: -1, label: 'Unknown strategy returns -1' },
        { args: ['standard', 0], expected: -1, label: 'Non-positive weight returns -1' },
      ],
      hints: [
        'Guard `weightKg <= 0` right at the top.',
        'Store each pricing formula in an object/dict keyed by strategy name.',
      ],
      bigO: 'O(1) time · O(1) space',
    },
  },
  {
    id: 'fs-solid-srp-mcq',
    track: 'fullstack',
    domain: 'OOP & Design Patterns',
    title: 'SOLID: Single Responsibility & Dependency Inversion',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'SRP means a module has one reason to change; DIP means high-level business logic depends on abstractions, not concrete database drivers.',
      mentalModel:
        'Keep SQL queries out of your React/controller formatting code, and inject storage behind an interface so tests can swap in mocks.',
      keyPoints: [
        'Single Responsibility: separate domain calculation from HTTP transport and DB persistence.',
        'Dependency Inversion: depend on interfaces (`StoragePort`) instead of hardcoding `SupabaseClient`.',
      ],
      example: 'In Grounded, packages/shared has zero Next.js or Electron imports so its logic is pure and testable.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which SOLID principle explains why high-level business rules should depend on an abstract interface (like `UserRepository`) rather than a concrete MySQL or Firebase SDK?',
      options: [
        'Dependency Inversion Principle (DIP)',
        'Open-Closed Recursion Principle',
        'Database Sharding Principle',
        'Single Inheritance Rule',
      ],
      correctIndex: 0,
      explanation:
        'Dependency Inversion decouples business logic from concrete infrastructure details, making code easier to test and swap.',
      hints: ['It is the "D" in SOLID.'],
    },
  },
  {
    id: 'fs-sql-joins-mcq',
    track: 'fullstack',
    domain: 'SQL, PostgreSQL & RLS',
    title: 'SQL: INNER JOIN vs LEFT JOIN',
    difficulty: 'foundations',
    microNote: {
      tldr: 'INNER JOIN keeps only matching pairs; LEFT JOIN keeps every row from the left table and fills unmatched right columns with NULL.',
      mentalModel:
        'INNER = intersection of both tables; LEFT = all left rows + matching right details where available.',
      keyPoints: [
        'Use LEFT JOIN + `WHERE right.id IS NULL` to find left rows with zero matches (e.g., users with 0 orders).',
        'Filtering a right-table column in `WHERE` (instead of `ON`) accidentally turns a LEFT JOIN into an INNER JOIN!',
      ],
      example: 'SELECT u.name, COUNT(o.id) FROM users u LEFT JOIN orders o ON o.user_id = u.id GROUP BY u.id, u.name;',
      watchOut: 'Never put `WHERE o.status = \'paid\'` on a LEFT JOIN if you still want users with 0 orders—put it in the `ON` clause.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'You want a list of ALL interns in the `interns` table along with their assigned project title (or NULL if they have not been assigned one yet). Which query is correct?',
      options: [
        'SELECT i.name, p.title FROM interns i INNER JOIN projects p ON p.id = i.project_id;',
        'SELECT i.name, p.title FROM interns i LEFT JOIN projects p ON p.id = i.project_id;',
        'SELECT i.name, p.title FROM interns i RIGHT JOIN projects p ON p.id = i.project_id;',
        'SELECT i.name, p.title FROM interns i CROSS JOIN projects p;',
      ],
      correctIndex: 1,
      explanation:
        'LEFT JOIN preserves every row from `interns` even when `i.project_id` has no match in `projects`, returning NULL for `p.title`.',
      hints: ['Which join keeps all rows from the first (left) table?'],
    },
  },
  {
    id: 'fs-sql-where-having-mcq',
    track: 'fullstack',
    domain: 'SQL, PostgreSQL & RLS',
    title: 'SQL: WHERE vs GROUP BY + HAVING',
    difficulty: 'foundations',
    microNote: {
      tldr: 'WHERE filters individual rows BEFORE grouping; HAVING filters aggregated groups AFTER `GROUP BY`.',
      mentalModel:
        'Pipeline order: FROM/JOIN → WHERE (row filter) → GROUP BY → Aggregates (SUM/COUNT) → HAVING (group filter) → ORDER BY.',
      keyPoints: [
        'You cannot use aggregate functions like `SUM(amount) > 1000` inside `WHERE`.',
        'Filtering raw rows with `WHERE` first shrinks the data before `GROUP BY` runs, making queries faster.',
      ],
      example: 'SELECT dept, SUM(spend) FROM expenses WHERE year = 2026 GROUP BY dept HAVING SUM(spend) > 5000;',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which SQL clause correctly keeps only departments whose total expense exceeds 10,000 after grouping?',
      options: [
        'WHERE SUM(amount) > 10000 GROUP BY dept',
        'GROUP BY dept HAVING SUM(amount) > 10000',
        'ORDER BY dept HAVING amount > 10000',
        'FILTER BY SUM(amount) > 10000',
      ],
      correctIndex: 1,
      explanation:
        'HAVING evaluates conditions on grouped aggregate values after GROUP BY has run.',
      hints: ['WHERE filters rows; another clause filters groups.'],
    },
  },
  {
    id: 'fs-sql-groupby-code',
    track: 'fullstack',
    domain: 'SQL, PostgreSQL & RLS',
    title: 'SQL GROUP BY + HAVING Aggregator (Live Code)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Group records in a hash map by key, sum amounts, and filter groups by a minimum threshold—just like SQL GROUP BY + HAVING.',
      mentalModel:
        'This mirrors both SQL aggregation and data-cleaning/reporting pipelines (Citco, IBM, Regal Rexnord, Stolt-Nielsen).',
      keyPoints: [
        'Accumulate `{ [dept]: total }` in one O(n) pass.',
        'Filter entries where `total >= minTotal` (HAVING).',
        'Sort alphabetically by `dept` so output is deterministic.',
      ],
      example: '[{dept:"IT",amount:400},{dept:"HR",amount:100},{dept:"IT",amount:300}], 500 → [{dept:"IT",total:700}].',
    },
    recall: {
      kind: 'flashcard',
      prompt:
        'In SQL execution order, why does `WHERE` run before `GROUP BY`, while `HAVING` runs after `GROUP BY`?',
      answer:
        'WHERE eliminates irrelevant individual rows before aggregation work happens; HAVING inspects the final aggregate values (COUNT, SUM, AVG) of each group.',
      explanation:
        'Understanding SQL execution order prevents aggregate syntax errors and improves query performance.',
      hints: ['Can you compute SUM() before rows are grouped?'],
    },
    codeChallenge: {
      prompt:
        'Implement `summarizeByDepartment(records, minTotal)` (simulating SQL `SELECT dept, SUM(amount) AS total FROM records GROUP BY dept HAVING SUM(amount) >= minTotal ORDER BY dept ASC`):\nGiven `records` (list of `{ dept, amount }`) and `minTotal`, return an array of `{ dept, total }` sorted ascending by `dept`.',
      fnName: 'summarizeByDepartment',
      starterJs: `function summarizeByDepartment(records, minTotal) {\n  // Group by dept, sum amount, keep total >= minTotal, sort by dept\n  \n}`,
      starterPy: `def summarizeByDepartment(records, minTotal):\n    # Group by dept, sum amount, keep total >= minTotal, sort by dept\n    pass`,
      solutionJs: `function summarizeByDepartment(records, minTotal) {\n  const totals = new Map();\n  for (const r of records) {\n    totals.set(r.dept, (totals.get(r.dept) || 0) + r.amount);\n  }\n  return Array.from(totals.entries())\n    .filter(([, total]) => total >= minTotal)\n    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))\n    .map(([dept, total]) => ({ dept, total }));\n}`,
      solutionPy: `def summarizeByDepartment(records, minTotal):\n    totals = {}\n    for r in records:\n        d = r['dept']\n        totals[d] = totals.get(d, 0) + r['amount']\n    result = [\n        {'dept': d, 'total': t}\n        for d, t in sorted(totals.items(), key=lambda x: x[0])\n        if t >= minTotal\n    ]\n    return result`,
      testCases: [
        {
          args: [
            [
              { dept: 'IT', amount: 400 },
              { dept: 'HR', amount: 100 },
              { dept: 'IT', amount: 300 },
              { dept: 'Ops', amount: 500 },
            ],
            500,
          ],
          expected: [
            { dept: 'IT', total: 700 },
            { dept: 'Ops', total: 500 },
          ],
          label: 'Groups, filters HAVING >= 500, and sorts by dept',
        },
        {
          args: [[{ dept: 'Sales', amount: 200 }], 300],
          expected: [],
          label: 'Empty result when no group meets HAVING threshold',
        },
        {
          args: [
            [
              { dept: 'Zeta', amount: 10 },
              { dept: 'Alpha', amount: 10 },
            ],
            10,
          ],
          expected: [
            { dept: 'Alpha', total: 10 },
            { dept: 'Zeta', total: 10 },
          ],
          label: 'Alphabetical sort by dept',
        },
      ],
      hints: [
        'First pass: accumulate totals per `dept` in a Map / dict.',
        'Second pass: filter by `total >= minTotal` and sort keys ascending.',
      ],
      bigO: 'O(n + k log k) time · O(k) space',
    },
  },
  {
    id: 'fs-sql-normalization-mcq',
    track: 'fullstack',
    domain: 'SQL, PostgreSQL & RLS',
    title: 'Database Normalization (1NF, 2NF, 3NF) & Indexes',
    difficulty: 'intermediate',
    microNote: {
      tldr: '1NF = atomic values (no comma lists); 2NF = no partial dependency on a composite PK; 3NF = no transitive dependency between non-key columns.',
      mentalModel:
        'Every non-key attribute should depend on "the key, the whole key, and nothing but the key."',
      keyPoints: [
        'Indexes speed up WHERE/JOIN/ORDER BY reads via B-Tree lookups, at the cost of extra disk and slightly slower INSERT/UPDATE writes.',
        'Foreign keys enforce referential integrity between related tables.',
      ],
      example: 'Storing `skills = "React,Python,SQL"` in one column violates 1NF; use a junction table instead.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'A table `orders(order_id, customer_id, customer_city)` has `order_id` as its primary key, and `customer_city` depends on `customer_id` rather than directly on `order_id`. Which normal form does this violate?',
      options: ['First Normal Form (1NF)', 'Third Normal Form (3NF)', 'Zero Normal Form', 'Index Normal Form'],
      correctIndex: 1,
      explanation:
        'A non-key column (`customer_city`) depending on another non-key column (`customer_id`) is a transitive dependency, which 3NF eliminates.',
      hints: ['"Nothing but the key" — transitive dependencies violate which NF?'],
    },
  },
  {
    id: 'fs-rest-status-codes-mcq',
    track: 'fullstack',
    domain: 'REST APIs, Auth & Web',
    title: 'REST Semantics: 401 vs 403 & Idempotent Methods',
    difficulty: 'foundations',
    microNote: {
      tldr: '401 Unauthorized means "who are you?" (missing/invalid credentials); 403 Forbidden means "I know who you are, but you lack permission."',
      mentalModel:
        '401 = badge missing/expired at the front gate; 403 = valid employee badge trying to enter the executive server room.',
      keyPoints: [
        'Idempotent methods (GET, PUT, DELETE) produce the same server state if called multiple times.',
        'POST is NOT idempotent by default; PUT replaces a resource idempotently; PATCH partially updates.',
        '422 / 400 = validation error; 409 = state conflict (e.g. duplicate email).',
      ],
      example: 'In Grounded, missing GROUNDED_API_TOKEN returns 401; valid user lacking RLS role returns 403.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'A logged-in intern sends a valid JWT Bearer token to `DELETE /api/admin/billing`, and the backend rejects it because their role is `intern` instead of `admin`. Which HTTP status code is most accurate?',
      options: ['400 Bad Request', '401 Unauthorized', '403 Forbidden', '404 Method Not Allowed'],
      correctIndex: 2,
      explanation:
        'Authentication succeeded (identity is known), so 401 is wrong; authorization failed due to insufficient permissions, which is 403 Forbidden.',
      hints: ['Authentication (401) vs. Authorization (403).'],
    },
  },
  {
    id: 'fs-auth-guard-code',
    track: 'fullstack',
    domain: 'REST APIs, Auth & Web',
    title: 'REST Bearer Auth & Rate Limit Guard (Live Code)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'API middleware checks authentication (401) before rate limits (429) so unauthenticated bots don’t masquerade behind normal traffic.',
      mentalModel:
        'Extract `Bearer <token>`, compare cleanly, check `recentCount >= limit` → 429, else 200.',
      keyPoints: [
        'Handle missing/null header or missing `"Bearer "` prefix safely.',
        'Check auth first → return `401` if invalid.',
        'Check rate limit second → return `429` if `recentCount >= limit`, else `200`.',
      ],
      example: 'authorizeRequest("Bearer sec-1", "sec-1", 4, 5) → 200.',
    },
    recall: {
      kind: 'flashcard',
      prompt:
        'In an API gateway or middleware pipeline, why do we typically check authentication (401) and rate limits (429) before hitting the database?',
      answer:
        'Rejecting unauthenticated or rate-limited requests at the edge/middleware saves expensive database connections and protects downstream services from overload.',
      explanation:
        'CGI, IBM, and Amadeus backends place auth + Redis rate-limiting early in the request pipeline (e.g., behind Nginx).',
      hints: ['Think about protecting database CPU and connections.'],
    },
    codeChallenge: {
      prompt:
        'Implement `authorizeRequest(authHeader, expectedToken, recentCount, limit)`:\n- Parse `authHeader` expecting `"Bearer <token>"`. If `authHeader` is missing/falsy, lacks `"Bearer "`, or the token does not equal `expectedToken`, return `401`.\n- Otherwise, if `recentCount >= limit`, return `429`.\n- Otherwise, return `200`.',
      fnName: 'authorizeRequest',
      starterJs: `function authorizeRequest(authHeader, expectedToken, recentCount, limit) {\n  // Return 401, 429, or 200\n  \n}`,
      starterPy: `def authorizeRequest(authHeader, expectedToken, recentCount, limit):\n    # Return 401, 429, or 200\n    pass`,
      solutionJs: `function authorizeRequest(authHeader, expectedToken, recentCount, limit) {\n  if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {\n    return 401;\n  }\n  const token = authHeader.slice(7).trim();\n  if (token !== expectedToken) {\n    return 401;\n  }\n  if (recentCount >= limit) {\n    return 429;\n  }\n  return 200;\n}`,
      solutionPy: `def authorizeRequest(authHeader, expectedToken, recentCount, limit):\n    if not authHeader or not isinstance(authHeader, str) or not authHeader.startswith('Bearer '):\n        return 401\n    token = authHeader[7:].strip()\n    if token != expectedToken:\n        return 401\n    if recentCount >= limit:\n        return 429\n    return 200`,
      testCases: [
        { args: ['Bearer secret-123', 'secret-123', 2, 10], expected: 200, label: 'Valid token within limit' },
        { args: ['', 'secret-123', 0, 10], expected: 401, label: 'Empty header returns 401' },
        { args: ['Basic secret-123', 'secret-123', 0, 10], expected: 401, label: 'Wrong scheme returns 401' },
        { args: ['Bearer wrong', 'secret-123', 0, 10], expected: 401, label: 'Wrong token returns 401' },
        { args: ['Bearer secret-123', 'secret-123', 10, 10], expected: 429, label: 'At rate limit returns 429' },
      ],
      hints: [
        'Check `!authHeader` and `!authHeader.startsWith("Bearer ")` before slicing.',
        'Slice after `"Bearer "` (7 characters) and trim whitespace.',
      ],
      bigO: 'O(1) time · O(1) space',
    },
  },
  {
    id: 'fs-nginx-redis-mcq',
    track: 'fullstack',
    domain: 'REST APIs, Auth & Web',
    title: 'CGI Stack: Nginx Reverse Proxy & Redis Cache',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Nginx terminates TLS, serves static assets, and routes traffic to backend services; Redis stores ultra-fast in-memory cache/rate-limit/session state with TTLs.',
      mentalModel:
        'Browser → Nginx (reverse proxy / load balancer) → App Server (Python/Java/.NET) → Redis (hot cache) + MySQL/PostgreSQL (source of truth).',
      keyPoints: [
        'Reverse proxy hides internal backend ports, handles HTTPS termination, and balances load.',
        'Redis sits in RAM (sub-ms reads) and uses TTL (Time-To-Live) so cached items expire automatically.',
        'Cache-Aside pattern: check Redis → on miss, query DB → write to Redis with TTL.',
      ],
      example: 'CGI’s stack explicitly lists React → Nginx → Python/Java/.NET → MySQL/MongoDB + Redis.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'In a typical React → Nginx → Backend API → Redis + MySQL architecture, what is Redis primarily used for?',
      options: [
        'Replacing CSS styling inside React components',
        'High-speed in-memory caching, session storage, and rate-limiting with TTL expiration',
        'Compiling TypeScript files into Docker images',
        'Storing multi-gigabyte 3D game textures long-term on disk',
      ],
      correctIndex: 1,
      explanation:
        'Redis is an in-memory key-value store ideal for low-latency caching, sessions, queues, and rate-limiting counters.',
      hints: ['Think RAM-speed key-value store with TTLs.'],
    },
  },
  {
    id: 'fs-docker-containers-mcq',
    track: 'fullstack',
    domain: 'Testing, Docker & CI/CD',
    title: 'Docker Containers vs Virtual Machines (IBM Stack)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Containers share the host OS kernel and package only the app + dependencies (lightweight, ms–sec startup); VMs virtualize full guest OS kernels via a hypervisor.',
      mentalModel:
        'VMs are separate houses each with their own plumbing/foundation; Containers are apartments sharing the building’s core OS kernel.',
      keyPoints: [
        'Dockerfile defines layered build steps (`FROM`, `WORKDIR`, `COPY`, `RUN`, `CMD`).',
        'Order Dockerfile instructions from least-frequently changed (dependencies) to most-frequently changed (app source) to maximize layer cache hits.',
        'Containers solve "works on my machine" across dev, CI, and cloud.',
      ],
      example: 'COPY package*.json before COPY . . so `npm ci` stays cached when only React components change.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why do Docker containers start much faster and consume less RAM than traditional Virtual Machines?',
      options: [
        'Containers skip network interfaces completely',
        'Containers share the host OS kernel instead of booting a separate guest OS kernel per instance',
        'Containers only run HTML/CSS files without any runtime',
        'VMs cannot run on Linux servers',
      ],
      correctIndex: 1,
      explanation:
        'Containers use OS-level virtualization (namespaces & cgroups) sharing the host kernel, avoiding full guest OS overhead.',
      hints: ['Compare what each unit boots: guest OS vs. isolated user-space processes.'],
    },
  },
  {
    id: 'fs-testing-pyramid-mcq',
    track: 'fullstack',
    domain: 'Testing, Docker & CI/CD',
    title: 'Unit vs Integration Tests & Peer Code Reviews',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Unit tests verify isolated functions quickly with mocks; Integration tests verify modules working together (e.g., API route + DB); E2E tests verify full user flows.',
      mentalModel:
        'Fast unit tests run on every save/PR; integration tests verify contracts; peer reviews catch design clarity and edge cases.',
      keyPoints: [
        'Citco, Amdocs, and Amadeus Navitaire all highlight unit/automated testing and peer code reviews.',
        'Good PR reviews check correctness, edge cases, readability, and test coverage—not personal nitpicks.',
      ],
      example: 'FocusDeck uses Vitest (`curriculum.test.ts`, `srs.test.ts`); Grounded uses `node:test` on shared rules.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'What is the main advantage of pairing fast Unit Tests (`Vitest` / `pytest` / `JUnit`) with Integration Tests in CI?',
      options: [
        'Unit tests replace the need for Git branches',
        'Unit tests isolate logic bugs in milliseconds, while integration tests verify that APIs, databases, and modules wire together properly',
        'Integration tests make unit tests run slower intentionally',
        'It eliminates the need for peer code reviews',
      ],
      correctIndex: 1,
      explanation:
        'Unit tests give rapid feedback on pure logic, while integration tests catch contract/wiring bugs across boundaries.',
      hints: ['Think speed + isolation vs. real boundary wiring.'],
    },
  },
  {
    id: 'fs-agile-waterfall-mcq',
    track: 'fullstack',
    domain: 'Testing, Docker & CI/CD',
    title: 'SDLC: Agile/Scrum vs Waterfall (Citco / Amdocs)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Waterfall executes sequential phases upfront (great when specs are fixed/regulated); Agile delivers working increments in short sprints with continuous feedback.',
      mentalModel:
        'Waterfall = bridge blueprint finalized before pouring concrete; Agile = shipping usable slices every 1–2 weeks and adapting to feedback.',
      keyPoints: [
        'Agile ceremonies: Sprint Planning, Daily Standup, Sprint Review/Demo, Retrospective.',
        'Backlog grooming breaks user stories into testable acceptance criteria.',
      ],
      example: 'In Lalim, Hybrid RAD/Agile sprints let BFAR review prototypes early rather than waiting 6 months.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'When is an Agile/Scrum workflow strongly preferred over strict Waterfall?',
      options: [
        'When requirements are expected to evolve from stakeholder testing and early working increments reduce delivery risk',
        'When stakeholders never want to see the product until the final contract deadline',
        'When the project has no users or testing phase',
        'When Git version control is disabled',
      ],
      correctIndex: 0,
      explanation:
        'Agile excels when early feedback and iterative course-correction reduce the risk of building the wrong product.',
      hints: ['Think about changing requirements and iterative demos.'],
    },
  },
  {
    id: 'fs-react-hooks-mcq',
    track: 'fullstack',
    domain: 'React, Next.js & AI/GenAI',
    title: 'React Fundamentals: Keys, State Immutability & Effects',
    difficulty: 'foundations',
    microNote: {
      tldr: 'React relies on stable `key` props for list reconciliation and immutable state updates (`setItems([...items, next])`) to detect changes.',
      mentalModel:
        'Never mutate arrays/objects in place in React state; always derive values during render instead of redundant `useEffect` chains.',
      keyPoints: [
        'Avoid array index as `key` when items can be reordered, inserted, or deleted.',
        'Clean up timers/listeners inside `useEffect` return callbacks to prevent memory leaks.',
        'Next.js App Router distinguishes Server Components (no browser APIs) from `"use client"` components.',
      ],
      example: 'FocusDeck uses `key={`${currentCard.id}-code`}` so switching cards cleanly resets editor state.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why should you avoid using array index (`key={index}`) when rendering a dynamic list where items can be deleted or reordered?',
      options: [
        'TypeScript forbids numeric keys in JSX',
        'React ties component state to the key, so shifting indices causes stale state or wrong inputs to stick to the wrong item',
        'Array indices prevent CSS Tailwind classes from loading',
        'It triggers an infinite re-render loop automatically',
      ],
      correctIndex: 1,
      explanation:
        'Stable unique IDs (`key={item.id}`) allow React’s reconciler to track each item’s identity across insertions, deletions, and sorts.',
      hints: ['What happens to item #1’s state if item #0 is deleted?'],
    },
  },
  {
    id: 'fs-genai-rag-mcq',
    track: 'fullstack',
    domain: 'React, Next.js & AI/GenAI',
    title: 'GenAI & RAG: Grounding LLMs Safely (IBM / CGI / SAP)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Retrieval-Augmented Generation (RAG) injects verified documents into an LLM prompt at query time to reduce hallucinations and keep knowledge fresh.',
      mentalModel:
        'Closed-book exam (base LLM weights) vs. Open-book exam with citations (RAG).',
      keyPoints: [
        'RAG pipeline: Chunk docs → Embed → Vector/Keyword search → Inject top chunks → Generate cited answer.',
        'Use structured JSON outputs + schema validation before triggering downstream API actions.',
        'Always treat untrusted user/document text as data, guarding against prompt injection.',
      ],
      example: 'Pairs directly with your SAP Generative AI Developer certification for IBM & CGI interviews.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why do enterprise GenAI apps commonly use Retrieval-Augmented Generation (RAG) instead of fine-tuning an LLM every time company policy docs change?',
      options: [
        'RAG retrieves fresh, cited context at query time without retraining model weights and reduces hallucinations on private data',
        'Fine-tuning disables HTTPS encryption on API calls',
        'RAG runs strictly inside CSS stylesheets without tokens',
        'Fine-tuning guarantees zero latency under 1 millisecond',
      ],
      correctIndex: 0,
      explanation:
        'RAG keeps private or fast-changing knowledge external and retrievable on demand, improving factual grounding and auditability.',
      hints: ['Compare updating a search index vs. retraining neural weights.'],
    },
  },
];
