import type { ExamDomainSpec, StudyCard } from '../types/study';

export const CYBERSEC_DOMAINS: ExamDomainSpec[] = [
  {
    name: 'OWASP Top 10 & AppSec',
    weightPercent: 25,
    description: 'Broken access control, SQLi, XSS, SSRF, and CSRF defenses.',
  },
  {
    name: 'Networking Fundamentals',
    weightPercent: 20,
    description: 'TCP/UDP, ports, DNS, TLS handshake, firewalls, and Zero Trust.',
  },
  {
    name: 'Linux Security & CLI',
    weightPercent: 15,
    description: 'File permissions, sudo/least privilege, process & log triage.',
  },
  {
    name: 'Cryptography Essentials',
    weightPercent: 20,
    description: 'Hashing vs encryption, symmetric vs asymmetric, and password storage.',
  },
  {
    name: 'Incident Response & Threats',
    weightPercent: 20,
    description: 'CIA triad, PICERL phases, STRIDE threat modeling, and IAM/MFA.',
  },
];

export const CYBERSEC_CARDS: StudyCard[] = [
  // Pillar 1: OWASP Top 10 & AppSec (5 cards)
  {
    id: 'sec-broken-access-control',
    track: 'cybersec',
    domain: 'OWASP Top 10 & AppSec',
    title: 'Broken Access Control & IDOR (OWASP #1)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Never trust client-supplied IDs or hidden UI buttons—verify resource ownership and role permissions on the server for EVERY request.',
      mentalModel:
        'Hiding a "VIP Door" link on the map does nothing if anyone who walks up to `/api/invoices/102` can open it without showing their badge.',
      keyPoints: [
        '**IDOR** (Insecure Direct Object Reference): changing `/orders/101` to `/orders/102` leaks another user’s record.',
        'Always enforce authorization server-side: `order.ownerId === req.user.id`.',
        'Deny by default across all API routes, not just frontend routes.',
      ],
      example: 'Use unguessable UUIDs PLUS server-side ownership checks on every query.',
      watchOut: 'Authentication ("who are you?") is NOT Authorization ("are you allowed to touch this record?").',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'A logged-in user changes `GET /api/invoices/405` to `GET /api/invoices/406` and sees someone else’s invoice. What vulnerability is this?',
      options: [
        'Broken Access Control (IDOR)',
        'Cross-Site Scripting (XSS)',
        'Weak TLS cipher suite',
        'Buffer Overflow',
      ],
      correctIndex: 0,
      explanation:
        'Insecure Direct Object Reference (IDOR) is a form of Broken Access Control (#1 on OWASP Top 10) where the server fails to verify ownership.',
      hints: ['Which OWASP category deals with missing ownership checks?'],
    },
  },
  {
    id: 'sec-sql-injection',
    track: 'cybersec',
    domain: 'OWASP Top 10 & AppSec',
    title: 'SQL Injection & Parameterized Queries',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Concatenating user strings into SQL lets attackers alter query logic; use Parameterized Queries (Prepared Statements) so input stays pure data.',
      mentalModel:
        'Fill-in-the-blank form vs open dictation: parameterized queries put user input inside a sealed box that the SQL parser can never treat as commands.',
      keyPoints: [
        'Unsafe: `"SELECT * FROM users WHERE email = \'" + email + "\'"`.',
        'Safe: `db.query("SELECT * FROM users WHERE email = ?", [email])`.',
        'Input validation/escaping helps, but **parameterized queries** are the primary defense.',
      ],
      example: 'Typing `\' OR 1=1 --` turns an unsafe login string into an always-true condition.',
      watchOut: 'ORMs can still be vulnerable if you call raw query helpers with string interpolation!',
    },
    recall: {
      kind: 'mcq',
      prompt: 'What is the most reliable primary defense against SQL Injection?',
      options: [
        'Parameterized queries / prepared statements that separate SQL structure from data',
        'Hiding database errors in the browser console',
        'Base64-encoding user passwords before sending them over HTTP',
        'Renaming database tables to random names',
      ],
      correctIndex: 0,
      explanation:
        'Prepared statements bind parameters outside the SQL parser, guaranteeing user input can never alter SQL syntax.',
      hints: ['How do you separate code (SQL) from data (user input)?'],
    },
  },
  {
    id: 'sec-xss-defenses',
    track: 'cybersec',
    domain: 'OWASP Top 10 & AppSec',
    title: 'Cross-Site Scripting (XSS): Stored, Reflected, DOM',
    difficulty: 'foundations',
    microNote: {
      tldr: 'XSS injects malicious JavaScript into a victim’s browser; defeat it via context-aware output encoding, avoiding `innerHTML`, and Content Security Policy (CSP).',
      mentalModel:
        'If a website echoes your comment verbatim without escaping `<script>`, every visitor’s browser executes your comment as site code.',
      keyPoints: [
        '**Stored XSS**: payload saved in DB (e.g., profile bio) hits every viewer.',
        '**Reflected XSS**: payload bounces straight back from a URL query parameter.',
        'Use `textContent` / React auto-escaping instead of `dangerouslySetInnerHTML`, plus `HttpOnly` cookies + `CSP`.',
      ],
      example: '`HttpOnly` stops `document.cookie` from reading session cookies even if XSS fires.',
      watchOut: 'Escaping HTML alone isn’t enough if you inject user input into `href="javascript:..."`—validate URL schemes (`https:`).',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which cookie flag prevents client-side JavaScript (`document.cookie`) from reading a session cookie during an XSS attack?',
      options: ['HttpOnly', 'Secure', 'SameSite=None', 'Max-Age'],
      correctIndex: 0,
      explanation:
        '`HttpOnly` blocks JS access to the cookie, while `Secure` restricts transmission to HTTPS.',
      hints: ['Only HTTP requests can carry it—not JavaScript.'],
    },
  },
  {
    id: 'sec-ssrf',
    track: 'cybersec',
    domain: 'OWASP Top 10 & AppSec',
    title: 'Server-Side Request Forgery (SSRF)',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'SSRF tricks your backend server into fetching an attacker-chosen URL—often probing `localhost` or cloud metadata (`169.254.169.254`).',
      mentalModel:
        'Instead of breaking through the front gate, the attacker asks your trusted butler inside the house to fetch private files from the safe.',
      keyPoints: [
        'Common in URL previewers, webhook testers, and PDF generators.',
        'Attackers target internal services (`http://127.0.0.1:8080/admin` or cloud IAM metadata).',
        'Defend with strict domain allowlists, blocking private/link-local IP ranges after DNS resolution, and IMDSv2.',
      ],
      example: 'User enters `http://169.254.169.254/latest/meta-data/` as their avatar URL.',
      watchOut: 'Checking the URL string before DNS lookup can be bypassed via DNS rebinding or redirects!',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'An app lets users paste an image URL and the **backend server** downloads it. An attacker enters `http://169.254.169.254/latest/meta-data/`. What attack is this?',
      options: [
        'Server-Side Request Forgery (SSRF)',
        'Cross-Site Request Forgery (CSRF)',
        'Clickjacking',
        'ARP Spoofing',
      ],
      correctIndex: 0,
      explanation:
        'SSRF abuses the server’s network position to reach internal or cloud metadata endpoints unreachable from the public internet.',
      hints: ['Who is making the forged HTTP request: the victim’s browser or the backend server?'],
    },
  },
  {
    id: 'sec-csrf-samesite',
    track: 'cybersec',
    domain: 'OWASP Top 10 & AppSec',
    title: 'CSRF vs XSS & SameSite Cookies',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'CSRF tricks a logged-in user’s browser into sending an unwanted state-changing request; defend with anti-CSRF tokens and `SameSite=Lax/Strict` cookies.',
      mentalModel:
        'XSS runs malicious JS inside the target site; CSRF sends a silent forged form from an evil site riding on your auto-attached cookies.',
      keyPoints: [
        'Browsers attach cookies automatically to cross-site requests unless restricted by `SameSite`.',
        'Use unpredictable per-session/request **CSRF tokens** (or custom headers with strict CORS) on state-changing requests.',
        'Never mutate state (like delete/transfer) on `GET` requests.',
      ],
      example: 'Hidden `<form action="https://bank.example/transfer" method="POST">` auto-submitting on an attacker’s page.',
      watchOut: 'XSS defeats CSRF tokens because malicious JS on the same origin can read the token!',
    },
    recall: {
      kind: 'flashcard',
      prompt:
        'What is the core difference between **XSS** and **CSRF**, and name two defenses against CSRF?',
      answer:
        'XSS executes attacker JavaScript inside the trusted site; CSRF tricks the victim’s browser into sending an authenticated cross-site request. Defend CSRF with Anti-CSRF tokens + `SameSite=Lax/Strict` cookies.',
      explanation:
        'Knowing both attack directions helps you choose the right cookie flags and headers.',
      hints: ['One runs script on the target site; the other rides on auto-sent cookies from another site.'],
    },
  },

  // Pillar 2: Networking Fundamentals (5 cards)
  {
    id: 'sec-tcp-vs-udp',
    track: 'cybersec',
    domain: 'Networking Fundamentals',
    title: 'TCP vs UDP & Common Security Ports',
    difficulty: 'foundations',
    microNote: {
      tldr: 'TCP is reliable and connection-oriented (3-way handshake); UDP is connectionless and fast. Memorize core ports: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS.',
      mentalModel:
        'TCP is certified mail with delivery receipts (SYN → SYN-ACK → ACK); UDP is throwing postcards over the fence as fast as possible.',
      keyPoints: [
        'TCP 3-way handshake: `SYN` → `SYN-ACK` → `ACK`.',
        'Key ports: **22** (SSH), **25** (SMTP), **53** (DNS - UDP/TCP), **80** (HTTP), **443** (HTTPS), **3389** (RDP).',
        'SYN Flood attacks exhaust server half-open connection tables during the TCP handshake.',
      ],
      example: 'Closing unencrypted port 80/23 and forcing SSH (22) + HTTPS (443) shrinks attack surface.',
      watchOut: 'DNS usually uses UDP/53 for fast queries, switching to TCP/53 for zone transfers or large responses.',
    },
    recall: {
      kind: 'mcq',
      prompt: 'Which port numbers correspond to **SSH**, **DNS**, and **HTTPS** respectively?',
      options: [
        '22, 53, 443',
        '21, 80, 443',
        '23, 53, 8080',
        '22, 25, 3389',
      ],
      correctIndex: 0,
      explanation:
        '22 = SSH (encrypted remote shell), 53 = DNS (name resolution), 443 = HTTPS (HTTP over TLS).',
      hints: ['FTP is 21, Telnet is 23, SMTP is 25, HTTP is 80.'],
    },
  },
  {
    id: 'sec-tls-handshake',
    track: 'cybersec',
    domain: 'Networking Fundamentals',
    title: 'HTTPS / TLS Handshake & Certificates',
    difficulty: 'foundations',
    microNote: {
      tldr: 'TLS uses asymmetric crypto (certificates & key exchange) to verify identity and agree on a fast symmetric session key for encrypting traffic.',
      mentalModel:
        'Exchange secret padlock keys inside a public-key armored envelope first, then talk fast using that shared secret key.',
      keyPoints: [
        'Provides **Confidentiality** (encryption), **Integrity** (MAC/AEAD), and **Authentication** (CA-signed cert).',
        'TLS 1.3 drops weak legacy ciphers and completes handshake in 1-RTT.',
        'HSTS (`Strict-Transport-Security`) prevents SSL-stripping downgrade attacks.',
      ],
      example: 'Browser checks the server’s certificate chain up to a trusted Root Certificate Authority (CA).',
      watchOut: 'TLS encrypts data **in transit**—it does NOT encrypt data at rest in your database.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why does TLS combine **asymmetric** cryptography during the handshake with **symmetric** cryptography for the rest of the session?',
      options: [
        'Asymmetric crypto handles identity & safe key exchange without pre-shared secrets; symmetric crypto is vastly faster for bulk traffic',
        'Symmetric crypto cannot encrypt HTTP headers',
        'Asymmetric crypto is only used by browsers, never servers',
        'TLS 1.3 removed symmetric encryption entirely',
      ],
      correctIndex: 0,
      explanation:
        'Hybrid cryptography gives you the best of both worlds: trust + key exchange via asymmetric math, high speed via AES/ChaCha20.',
      hints: ['Think key distribution vs encryption speed.'],
    },
  },
  {
    id: 'sec-dns-attacks',
    track: 'cybersec',
    domain: 'Networking Fundamentals',
    title: 'DNS Resolution, Spoofing & DNSSEC',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'DNS translates domain names to IP addresses; DNS cache poisoning redirects users to fake servers, while DNSSEC cryptographically signs DNS records.',
      mentalModel:
        'DNS is the internet’s phonebook—if an attacker scribbles a fake number in the local cache, callers dial the attacker’s booth.',
      keyPoints: [
        'Record types: `A` (IPv4), `AAAA` (IPv6), `CNAME` (alias), `MX` (mail), `TXT` (SPF/DKIM/verification).',
        '**DNSSEC** proves DNS answers are authentic & untampered (integrity), though queries remain unencrypted.',
        '**DoH / DoT** (DNS over HTTPS / TLS) encrypt DNS queries for privacy against eavesdroppers.',
      ],
      example: 'TXT records hold `SPF` and `DMARC` policies to fight email spoofing.',
      watchOut: 'DNSSEC provides integrity/authenticity, NOT confidentiality—use DoH/DoT for privacy.',
    },
    recall: {
      kind: 'mcq',
      prompt: 'What security gap does **DNSSEC** solve, and what does it NOT provide?',
      options: [
        'DNSSEC verifies record authenticity/integrity via signatures, but does NOT encrypt DNS queries for privacy',
        'DNSSEC encrypts all HTTP payloads automatically',
        'DNSSEC blocks SQL injection on web servers',
        'DNSSEC replaces TLS certificates',
      ],
      correctIndex: 0,
      explanation:
        'DNSSEC signs DNS records against spoofing/tampering; DNS over HTTPS (DoH) or TLS (DoT) adds query encryption.',
      hints: ['Signature = authenticity, not encryption.'],
    },
  },
  {
    id: 'sec-firewall-waf-ids',
    track: 'cybersec',
    domain: 'Networking Fundamentals',
    title: 'Firewall vs WAF vs IDS/IPS',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Network Firewalls filter IPs/ports (L3/L4); WAFs inspect HTTP payloads for SQLi/XSS (L7); IDS alerts passively while IPS blocks inline.',
      mentalModel:
        'Firewall = street gate checking IDs & ports; WAF = mail inspector opening envelopes for SQLi/XSS; IDS = security camera; IPS = guard who tackles.',
      keyPoints: [
        'Stateful firewalls track active connection state rather than isolated packets.',
        'WAF (Web Application Firewall) sits at Layer 7 in front of web apps.',
        'IDS = **Detection** (alerts only, out-of-band); IPS = **Prevention** (blocks traffic inline).',
      ],
      example: 'Cloudflare WAF rules blocking `UNION SELECT` HTTP payloads before hitting your app.',
      watchOut: 'A WAF is defense-in-depth, NOT an excuse to leave SQLi unfixed in application code.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which security control inspects Layer 7 HTTP traffic specifically to detect and block web attacks like SQL injection and XSS?',
      options: [
        'Web Application Firewall (WAF)',
        'Stateless Layer-3 Packet Filter',
        'DHCP Server',
        'ARP Table',
      ],
      correctIndex: 0,
      explanation:
        'A WAF operates at the Application layer (L7) to inspect HTTP headers, cookies, and bodies for web exploits.',
      hints: ['Which tool understands HTTP payloads rather than just TCP ports?'],
    },
  },
  {
    id: 'sec-zero-trust-segmentation',
    track: 'cybersec',
    domain: 'Networking Fundamentals',
    title: 'Zero Trust & Network Segmentation',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Zero Trust assumes breach ("never trust, always verify"): authenticate & authorize every request regardless of network location, paired with microsegmentation.',
      mentalModel:
        'Castle-and-moat trusts anyone inside the walls; Zero Trust works like a submarine with sealed compartments and keycards on every bulkhead.',
      keyPoints: [
        'Verify explicitly (identity, device posture, context) on every session.',
        'Enforce **least privilege** & just-in-time access.',
        'Microsegmentation limits **lateral movement** if one service or laptop is compromised.',
      ],
      example: 'Frontend app can reach only the API subnet—not directly query the internal HR database.',
      watchOut: 'Being on the corporate VPN no longer implies automatic trust under Zero Trust.',
    },
    recall: {
      kind: 'flashcard',
      prompt: 'What are the three core principles behind a **Zero Trust** architecture?',
      answer:
        '1) Verify explicitly (every user/device/request), 2) Use least-privilege access, 3) Assume breach (segment networks to contain lateral movement).',
      explanation:
        'Location inside a network perimeter never grants implicit trust.',
      hints: ['Verify, Least Privilege, Assume ___.'],
    },
  },

  // Pillar 3: Linux Security & CLI (4 cards)
  {
    id: 'sec-linux-permissions',
    track: 'cybersec',
    domain: 'Linux Security & CLI',
    title: 'Linux Permissions (`chmod`, `rwx`, `600`, `755`)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Linux permissions split into User (owner), Group, Others with Read=4, Write=2, Execute=1. SSH private keys require strict `600` (`rw-------`).',
      mentalModel:
        'Three 3-bit dials (`u g o`): add 4(r) + 2(w) + 1(x) for each dial. `755` = `rwxr-xr-x`; `600` = `rw-------`.',
      keyPoints: [
        '`4 = read (r)`, `2 = write (w)`, `1 = execute (x)`.',
        '`chmod 600 ~/.ssh/id_ed25519` gives read/write ONLY to the owner (OpenSSH refuses looser permissions).',
        '`chmod 755` is standard for executable scripts/directories (owner edits; others read/run).',
      ],
      example: 'Web config `.env` with DB passwords → `600` or `640`, never `777`!',
      watchOut: 'Running `chmod 777` "to fix a permission error" exposes files to every local user—huge security anti-pattern.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'What does `chmod 640 secrets.env` grant to **Owner**, **Group**, and **Others**?',
      options: [
        'Owner: read+write (6); Group: read-only (4); Others: no access (0)',
        'Owner: read+exec; Group: write-only; Others: read',
        'Everyone gets read and write access',
        'Owner: execute only; Group: read+write; Others: read',
      ],
      correctIndex: 0,
      explanation:
        '6 = 4(r) + 2(w), 4 = 4(r), 0 = none (`-rw-r-----`).',
      hints: ['Remember: Read = 4, Write = 2, Execute = 1.'],
    },
  },
  {
    id: 'sec-linux-least-privilege-sudo',
    track: 'cybersec',
    domain: 'Linux Security & CLI',
    title: 'Least Privilege, `sudo` & SUID Risk',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Operate as a non-root user and elevate single commands with `sudo`; watch for risky SUID binaries that run with the file owner’s (often root) privileges.',
      mentalModel:
        'Don’t walk around holding the master skeleton key (`root`) all day—keep it locked up and check it out only for one specific door (`sudo`).',
      keyPoints: [
        'Disable direct SSH root login (`PermitRootLogin no`) and password auth in `/etc/ssh/sshd_config`.',
        'Audit `sudo -l` and `/etc/sudoers` (edited safely with `visudo`).',
        'Find SUID files (`find / -perm -4000 2>/dev/null`) during hardening/audits—misconfigured SUID tools allow privilege escalation.',
      ],
      example: 'Service accounts (like `www-data` or `nginx`) run with minimal permissions and no interactive login shell.',
      watchOut: 'Never grant `NOPASSWD: ALL` in sudoers unless strictly justified.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why is disabling direct `root` SSH login (`PermitRootLogin no`) and using `sudo` per named user a core Linux hardening step?',
      options: [
        'It creates individual accountability in auth logs, stops automated root brute-forcing, and limits accidental system-wide damage',
        'It makes the CPU clock faster',
        'It disables all local network sockets',
        'It automatically encrypts `/home` partitions',
      ],
      correctIndex: 0,
      explanation:
        'Named accounts + `sudo` provide an audit trail ("who ran what") and stop attackers from hammering a known `root` username over SSH.',
      hints: ['Think accountability + shrinking brute-force targets.'],
    },
  },
  {
    id: 'sec-linux-log-triage',
    track: 'cybersec',
    domain: 'Linux Security & CLI',
    title: 'Linux Log & Process Triage Essentials',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Inspect auth logs (`/var/log/auth.log` or `journalctl`), open listening ports (`ss -tulpn`), and running processes (`ps aux`) during incident triage.',
      mentalModel:
        'Three fast vital signs on a Linux box: Who logged in (`auth.log`), What’s running (`ps`), and What doors are open (`ss`).',
      keyPoints: [
        '`ss -tulpn` lists TCP/UDP listening sockets and the owning PID/process.',
        '`journalctl -u ssh` or `grep "Failed password" /var/log/auth.log` catches SSH brute-force probes.',
        '`ps aux` / `top` reveals unexpected processes or suspicious paths like `/tmp/.hidden`.',
      ],
      example: 'Spotting an unknown Python reverse shell listening on port 4444 via `ss -tulpn`.',
      watchOut: 'Use `ss` (modern replacement for legacy `netstat`) on modern Linux distros.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which command shows all currently listening TCP and UDP network ports along with numeric addresses and owning processes?',
      options: ['ss -tulpn', 'chmod -R 700', 'tar -xzf', 'df -h'],
      correctIndex: 0,
      explanation:
        '`ss -tulpn` shows TCP (`-t`), UDP (`-u`), listening (`-l`), processes (`-p`), and numeric ports (`-n`).',
      hints: ['Socket Statistics (`ss`).'],
    },
  },
  {
    id: 'sec-linux-ssh-keys',
    track: 'cybersec',
    domain: 'Linux Security & CLI',
    title: 'SSH Key Authentication (`ed25519`)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'SSH key auth uses an asymmetric key pair: keep the private key (`id_ed25519`) secret on your machine and copy the public key (`id_ed25519.pub`) to `~/.ssh/authorized_keys`.',
      mentalModel:
        'You hand the server a copy of your custom padlock (`.pub`), while ONLY you hold the matching physical key (private key).',
      keyPoints: [
        'Prefer `ssh-keygen -t ed25519` over legacy RSA 2048 or DSA.',
        'Protect private keys with a passphrase + `ssh-agent`.',
        'Never upload your private key—only `.pub` goes to GitHub or remote servers.',
      ],
      example: 'Test GitHub SSH auth: `ssh -T git@github.com`.',
      watchOut: 'World-readable `~/.ssh/authorized_keys` or `id_ed25519` causes SSH to reject key login silently or warn.',
    },
    recall: {
      kind: 'flashcard',
      prompt:
        'Which SSH key file stays strictly on your own device (`chmod 600`), and which file gets added to GitHub or `~/.ssh/authorized_keys`?',
      answer:
        'Private key (`id_ed25519`) stays strictly on your device; Public key (`id_ed25519.pub`) goes to GitHub / `authorized_keys`.',
      explanation:
        'Anyone can hold your public key safely; only the private key proves ownership.',
      hints: ['`.pub` stands for public.'],
    },
  },

  // Pillar 4: Cryptography Essentials (5 cards)
  {
    id: 'sec-hash-vs-encrypt-encode',
    track: 'cybersec',
    domain: 'Cryptography Essentials',
    title: 'Encoding vs Hashing vs Encryption',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Encoding changes format with NO key (reversible by anyone); Hashing is ONE-WAY integrity fingerprint; Encryption is TWO-WAY confidentiality using a key.',
      mentalModel:
        'Encoding = translating to Morse code; Hashing = blending a smoothie (can’t un-blend); Encryption = locking a box with a key.',
      keyPoints: [
        '**Base64 is NOT encryption**—anyone can decode Base64 in one command.',
        '**Hashing** (SHA-256) verifies file integrity and is irreversible.',
        '**Encryption** (AES, RSA) protects confidentiality and requires a key to decrypt.',
      ],
      example: 'JWT payloads are Base64URL-encoded—anyone can read the claims, though the signature verifies tampering!',
      watchOut: 'Classic security bug: thinking Base64 hides sensitive tokens or passwords.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'A developer stores API secrets using Base64 encoding so they aren’t plaintext. Is this secure?',
      options: [
        'No — Base64 is reversible encoding with no secret key, not encryption',
        'Yes — Base64 uses 256-bit AES under the hood',
        'Yes — Base64 is a one-way cryptographic hash',
        'Only if decoded inside HTTPS',
      ],
      correctIndex: 0,
      explanation:
        'Encoding transforms data representation for transport/compatibility; it provides zero confidentiality.',
      hints: ['Does Base64 require a secret key to decode?'],
    },
  },
  {
    id: 'sec-symmetric-vs-asymmetric',
    track: 'cybersec',
    domain: 'Cryptography Essentials',
    title: 'Symmetric vs Asymmetric Cryptography',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Symmetric (AES-GCM, ChaCha20) uses ONE shared key and is blazing fast; Asymmetric (RSA, ECC/Ed25519) uses a public/private keypair for key exchange & signatures.',
      mentalModel:
        'Symmetric = one house key shared between two people; Asymmetric = a public mailbox slot (anyone drops mail in) + private key (only you open the box).',
      keyPoints: [
        'Symmetric encrypts data-at-rest and bulk TLS streams (`AES-256-GCM`).',
        'Asymmetric solves key distribution and creates **digital signatures** (sign with private key, verify with public key).',
        'Prefer authenticated encryption (AEAD like AES-GCM) over plain AES-ECB/CBC without MAC.',
      ],
      example: 'Git commit signing uses your private key (GPG/SSH) so GitHub verifies it with your public key.',
      watchOut: 'Never use AES-ECB mode—identical plaintext blocks produce identical ciphertext patterns.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'To create a **digital signature** proving you authored a file without tampering, which key do you sign with and which key does everyone else verify with?',
      options: [
        'Sign with your PRIVATE key; everyone verifies with your PUBLIC key',
        'Sign with your PUBLIC key; everyone verifies with your PRIVATE key',
        'Sign and verify both using Base64',
        'Sign with AES-GCM and email the symmetric key publicly',
      ],
      correctIndex: 0,
      explanation:
        'Only the holder of the private key can generate the signature, while anyone with the public key can verify it.',
      hints: ['Encryption uses public→private; signatures reverse the roles!'],
    },
  },
  {
    id: 'sec-password-hashing',
    track: 'cybersec',
    domain: 'Cryptography Essentials',
    title: 'Password Storage: Salted Argon2 / bcrypt',
    difficulty: 'foundations',
    microNote: {
      tldr: 'NEVER store passwords in plaintext or fast SHA-256; use a slow, salted memory-hard KDF like **Argon2id**, **bcrypt**, or **scrypt**.',
      mentalModel:
        'Fast hashes like SHA-256 let GPUs guess billions of passwords per second; Argon2/bcrypt intentionally make every guess slow and costly.',
      keyPoints: [
        'A unique random **salt** per user defeats precomputed Rainbow Tables and hides identical passwords.',
        'Argon2id is the modern OWASP #1 recommendation (resists GPU & ASIC cracking via memory hardness).',
        'SHA-256 is great for file checksums, BAD for raw password hashing.',
      ],
      example: 'Two users both pick `hunter2` → unique salts produce completely different stored hashes.',
      watchOut: 'MD5 and SHA-1 are cryptographically broken for collision resistance—never use them for security.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why should passwords be hashed with **Argon2id** or **bcrypt** + a unique salt instead of plain **SHA-256**?',
      options: [
        'SHA-256 is designed to be ultra-fast (easy for GPUs to brute-force), whereas Argon2id/bcrypt are intentionally slow and salted against rainbow tables',
        'SHA-256 can be reversed directly without brute force',
        'bcrypt encrypts passwords so admins can email them back to users',
        'Argon2id only works on 4-character passwords',
      ],
      correctIndex: 0,
      explanation:
        'Password KDFs add per-user salts and configurable CPU/memory work factors to slow down offline cracking.',
      hints: ['Speed is a bug, not a feature, when hashing passwords.'],
    },
  },
  {
    id: 'sec-pki-cia',
    track: 'cybersec',
    domain: 'Cryptography Essentials',
    title: 'The CIA Triad & Non-Repudiation',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Security goals map to **Confidentiality** (only authorized read), **Integrity** (untampered data), and **Availability** (accessible when needed).',
      mentalModel:
        'Confidentiality = locked diary; Integrity = wax seal showing nobody altered it; Availability = the library doors are open during hours.',
      keyPoints: [
        'Ransomware attacks **Availability** (and Confidentiality if data is exfiltrated).',
        'DDoS attacks target **Availability**.',
        'Hashing / HMAC / Digital Signatures protect **Integrity** (and signatures add **Non-Repudiation**).',
      ],
      example: 'Verifying a downloaded ISO’s SHA-256 checksum checks **Integrity**.',
      watchOut: 'Don’t confuse Integrity (accuracy/untampered) with Confidentiality (secrecy).',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'A Distributed Denial-of-Service (DDoS) attack floods a web server until legitimate customers cannot load the site. Which pillar of the CIA triad is primarily violated?',
      options: ['Availability', 'Confidentiality', 'Integrity', 'Non-repudiation'],
      correctIndex: 0,
      explanation:
        'DDoS prevents authorized users from accessing systems/data, directly attacking Availability.',
      hints: ['The site is down, not necessarily leaked or altered.'],
    },
  },
  {
    id: 'sec-jwt-pitfalls',
    track: 'cybersec',
    domain: 'Cryptography Essentials',
    title: 'JWT Security & Common Pitfalls',
    difficulty: 'applied',
    microNote: {
      tldr: 'JWTs are signed (integrity), NOT encrypted—never put secrets inside the payload, always enforce expected `alg` on the server, and set short expirations.',
      mentalModel:
        'A JWT is a tamper-evident wristband: anyone can read what’s printed on it, only the venue’s stamp proves it wasn’t forged.',
      keyPoints: [
        'Reject `alg: none` and pin accepted algorithms (`HS256` or `RS256`) explicitly in verification config.',
        'Never store sensitive PII or API keys in JWT claims (Base64URL is readable by anyone).',
        'Keep access tokens short-lived (`5–15m`) and rotate refresh tokens.',
      ],
      example: 'Always pass `{ algorithms: ["RS256"] }` when calling `jwt.verify()`.',
      watchOut: 'Algorithm confusion attacks trick servers expecting `RS256` into verifying an `HS256` token using the public key as the HMAC secret!',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which mistake exposes a signed JWT (`JWS`) to reading sensitive user secrets?',
      options: [
        'Assuming a signed JWT is encrypted—JWT payloads are only Base64URL-encoded and readable by anyone',
        'Using RS256 asymmetric signatures',
        'Setting a 10-minute `exp` claim',
        'Sending the token in an `Authorization: Bearer` header over HTTPS',
      ],
      correctIndex: 0,
      explanation:
        'Standard signed JWTs (JWS) provide integrity via signature, not confidentiality—never put secrets inside claims.',
      hints: ['Signature ≠ Encryption.'],
    },
  },

  // Pillar 5: Incident Response & Threat Modeling (5 cards)
  {
    id: 'sec-incident-response-picerl',
    track: 'cybersec',
    domain: 'Incident Response & Threats',
    title: 'Incident Response Lifecycle (PICERL)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Follow the 6 IR phases in order: **Preparation → Identification → Containment → Eradication → Recovery → Lessons Learned**.',
      mentalModel:
        'Firefighter protocol: train & stock gear (Prep), spot smoke (ID), close fire doors (Contain), put out embers (Eradicate), reopen safely (Recover), update playbook (Lessons).',
      keyPoints: [
        '**Contain** BEFORE eradicating—isolate the host/revoke tokens while preserving forensic evidence.',
        'Don’t rush to wipe a machine before capturing volatile memory/logs if forensics are needed.',
        '**Lessons Learned** turns every incident into updated alerts, rules, and runbooks.',
      ],
      example: 'Revoking compromised IAM credentials and isolating an EC2 instance = Containment.',
      watchOut: 'Skipping Containment and jumping straight to rebooting/deleting can destroy forensic evidence and let attackers persist.',
    },
    recall: {
      kind: 'parsons',
      prompt: 'Put the 6 Incident Response (PICERL) phases in standard order:',
      blocks: [
        'Preparation (playbooks, logging, backups ready)',
        'Identification (detect & confirm the security incident)',
        'Containment (isolate affected systems to stop spread)',
        'Eradication (remove malware, close root cause)',
        'Recovery (restore clean systems & monitor closely)',
        'Lessons Learned (post-incident review & harden controls)',
      ],
      explanation:
        'PICERL: Preparation, Identification, Containment, Eradication, Recovery, Lessons Learned.',
      hints: ['Contain the blast radius before trying to clean up and restore.'],
    },
  },
  {
    id: 'sec-stride-threat-modeling',
    track: 'cybersec',
    domain: 'Incident Response & Threats',
    title: 'STRIDE Threat Modeling Framework',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'STRIDE helps you brainstorm threats during design: Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege.',
      mentalModel:
        'Run a 6-question checklist across every arrow on your architecture diagram before writing code.',
      keyPoints: [
        '**S**poofing (fake identity → fix with auth/MFA).',
        '**T**ampering (altered data → fix with signatures/integrity).',
        '**R**epudiation (denying an action → fix with immutable audit logs).',
        '**I**nformation Disclosure (data leak → encryption/access control), **D**oS (availability), **E**levation of Privilege (RBAC/least privilege).',
      ],
      example: 'Missing audit logs on admin role changes = **Repudiation** risk.',
      watchOut: 'Threat modeling is cheapest during **design**, before features hit production.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'In STRIDE, an attacker modifies an order total in transit or in an unprotected API payload. Which threat category is this?',
      options: [
        'Tampering',
        'Repudiation',
        'Denial of Service',
        'Spoofing',
      ],
      correctIndex: 0,
      explanation:
        'Tampering is unauthorized modification of data (violating Integrity).',
      hints: ['Data was altered, not faked identity or blocked uptime.'],
    },
  },
  {
    id: 'sec-mfa-phishing-resistant',
    track: 'cybersec',
    domain: 'Incident Response & Threats',
    title: 'MFA & Phishing-Resistant Authentication (FIDO2)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'MFA combines ≥2 distinct factors (Knowledge, Possession, Inherence); **FIDO2 / WebAuthn passkeys** bind cryptographically to the real domain to defeat phishing.',
      mentalModel:
        'SMS/TOTP codes can be typed into a fake lookalike website by mistake; a FIDO2 passkey checks the domain name mathematically and refuses to sign on `githuh.com`.',
      keyPoints: [
        '3 Factor types: Something you **know** (password), **have** (passkey/phone), **are** (FaceID/fingerprint).',
        'Strongest → weakest MFA: **FIDO2/WebAuthn hardware/passkeys** > Authenticator TOTP > Push > SMS (SIM-swap risk).',
        'MFA push fatigue ("MFA bombing") tricks users into tapping "Approve" after dozens of prompts—use number matching.',
      ],
      example: 'GitHub enforces 2FA for active contributors and supports hardware security keys / passkeys.',
      watchOut: 'Typing a password + PIN is NOT MFA—both are "something you know" (single factor).',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Why are **FIDO2 / WebAuthn passkeys** considered **phishing-resistant** compared to 6-digit SMS or TOTP codes?',
      options: [
        'The cryptographic challenge is bound to the exact origin domain, so it will not authenticate on a lookalike phishing domain',
        'Passkeys don’t use cryptography',
        'Passkeys automatically block all malware on the laptop',
        'SMS codes expire after 30 days',
      ],
      correctIndex: 0,
      explanation:
        'WebAuthn verifies the browser’s true origin (`github.com` vs `githuh.com`), stopping adversary-in-the-middle phishing proxies.',
      hints: ['What check happens against the website’s domain origin?'],
    },
  },
  {
    id: 'sec-social-engineering',
    track: 'cybersec',
    domain: 'Incident Response & Threats',
    title: 'Phishing, Spear Phishing & Supply-Chain Risks',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Attackers exploit human urgency (phishing/pretexting) and trusted dependencies (typosquatting/compromised packages) to bypass perimeter tech.',
      mentalModel:
        'Why pick a reinforced lock when you can call the front desk pretending to be IT support with an "urgent reset"?',
      keyPoints: [
        '**Spear phishing**: tailored to a specific person/company; **Whaling**: targets executives.',
        '**Typosquatting**: publishing malicious `reqeusts` hoping devs mistype `requests`.',
        'Mitigate supply-chain risk with lockfiles, Dependabot, pinned GitHub Actions SHAs, and code review.',
      ],
      example: 'Verify urgent wire/credential requests out-of-band (call known number, don’t reply to the suspicious email).',
      watchOut: 'Even seasoned engineers fall for urgent "your account will be suspended in 10 minutes" pretexting.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'An attacker publishes a malicious npm package named `lodahs` hoping developers mistype `lodash`. What is this attack called?',
      options: [
        'Typosquatting (supply-chain attack)',
        'ARP Poisoning',
        'Clickjacking',
        'Privilege Escalation via SUID',
      ],
      correctIndex: 0,
      explanation:
        'Typosquatting registers lookalike package or domain names to catch developer typos and execute malicious install scripts.',
      hints: ['Squatting on a common typo.'],
    },
  },
  {
    id: 'sec-defense-in-depth',
    track: 'cybersec',
    domain: 'Incident Response & Threats',
    title: 'Defense in Depth & Risk Management',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Layer independent controls (network, IAM, app validation, encryption, monitoring) so one failed defense doesn’t cause total breach.',
      mentalModel:
        'Swiss cheese slices: one slice has holes, but stacking five slices blocks a straight path all the way through.',
      keyPoints: [
        'Risk = Likelihood × Impact (evaluated against threats and vulnerabilities).',
        '4 Risk responses: **Mitigate** (add controls), **Transfer** (insurance), **Accept** (documented low risk), **Avoid** (drop risky feature).',
        'Combine Preventive (WAF, MFA), Detective (logs/SIEM), and Corrective (backups/IR) controls.',
      ],
      example: 'Parameterized queries + least-privilege DB user + WAF + anomaly alerts = layered SQLi defense.',
      watchOut: 'Never rely on a single perimeter control ("hard shell, soft gooey center").',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'A company buys cyber insurance to shift the financial impact of a potential breach. Which risk management strategy is this?',
      options: ['Risk Transference', 'Risk Avoidance', 'Risk Acceptance', 'Risk Eradication'],
      correctIndex: 0,
      explanation:
        'Cyber insurance or outsourcing liability transfers financial risk to a third party.',
      hints: ['Moving financial risk to an insurer.'],
    },
  },
];
