# FocusDeck

An ADHD-friendly, zero-overwhelm study web app built for **Data Structures & Algorithms**, **GitHub Foundations Certification**, and **Cybersecurity Fundamentals**. Hosted 100% statically on GitHub Pages, with automatic device detection:

- **iPhone / Mobile**: Tap-friendly active recall (pattern recognition, Big-O drills, multiple choice, flashcards, and Parsons code-block ordering) with generous touch targets.
- **Desktop**: Full in-browser DSA code editor with runnable test cases in **JavaScript** (instant Web Worker sandbox) and **Python** (lazy-loaded Pyodide WASM).

## Features Built for ADHD Brains

- **Energy-Level Session Caps**: Pick *Low Fog (3 min · 5 cards)*, *Steady (7 min · 10 cards)*, or *Hyperfocus (15 min · 20 cards)* so you always see a clear finish line.
- **Learn-then-Recall Loop**: Unseen cards start with a 30-second scannable Micro-Note (TL;DR, mental model, 3 key points, example, watch-out trap) before immediately testing you.
- **Strict Single-Task Focus**: One card at a time, progressive hints, and a **Bored? Switch Track** button to harness novelty without abandoning your session.
- **Guilt-Free Momentum**: Automatic streak freeze shields (earned every 3 active days) and a 1-tap **Lighten the Load** overdue backlog trimmer so missed days never turn into a wall of doom.
- **Domain-Weighted Mock Exams**: Simulate GitHub Foundations (all 7 official domains) and Cybersecurity Fundamentals (all 5 pillars) with weak-area targeted follow-up drills.
- **Soft Focus Timer & Ambient Sound**: Optional built-in Brown Noise, Soft Rain, or Warm Drone generated via Web Audio API.
- **Quick Add & Deck Import**: Create custom cards or import Markdown/JSON decks directly in the app.

## Local Development

```bash
npm install
npm run dev
```

Run tests and production build check:

```bash
npm test
npm run build
```

## Deploy to GitHub Pages (3 Steps)

1. Create a new GitHub repository and push this folder (`main` branch).
2. In your GitHub repo, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Wait ~1 minute for the `Deploy FocusDeck to GitHub Pages` workflow to finish, then open your live `https://<username>.github.io/<repo>/` URL on desktop and iPhone Safari.

## Optional: Free Cross-Device Sync via GitHub Gist

1. Go to GitHub **Settings → Developer settings → Personal access tokens → Tokens (classic)** (or fine-grained token with Gist read/write) and create a token with **only** the `gist` scope.
2. Open **Sync** in FocusDeck, paste your token, and click **Create Sync Gist**.
3. Copy the generated **Gist ID** and paste your token + Gist ID into FocusDeck on your iPhone. Your progress, custom decks, and streak freezes stay merged automatically.
