import type { ExamDomainSpec, StudyCard } from '../types/study';

export const GITHUB_EXAM_DOMAINS: ExamDomainSpec[] = [
  {
    name: 'Introduction to Git and GitHub',
    weightPercent: 22,
    description: 'Git basics, commits, branches, GitHub plans, and GitHub Mobile/Desktop.',
  },
  {
    name: 'Working with GitHub Repositories',
    weightPercent: 8,
    description: 'READMEs, wikis, issues, templates, and repository insights.',
  },
  {
    name: 'Collaboration Features',
    weightPercent: 30,
    description: 'Pull requests, reviews, Issues, Discussions, forks, and notifications.',
  },
  {
    name: 'Modern Development',
    weightPercent: 13,
    description: 'GitHub Actions, Codespaces, Copilot, and Marketplace.',
  },
  {
    name: 'Project Management',
    weightPercent: 7,
    description: 'GitHub Projects (tables/boards), milestones, labels, and saved replies.',
  },
  {
    name: 'Privacy, Security, and Administration',
    weightPercent: 10,
    description: '2FA, branch protection, Dependabot, secret scanning, and org roles.',
  },
  {
    name: 'Benefits of the GitHub Community',
    weightPercent: 10,
    description: 'Open source licensing, CONTRIBUTING.md, Sponsors, and InnerSource.',
  },
];

export const GITHUB_FOUNDATIONS_CARDS: StudyCard[] = [
  // Domain 1: Introduction to Git and GitHub (22%)
  {
    id: 'gh-git-vs-github',
    track: 'github',
    domain: 'Introduction to Git and GitHub',
    title: 'Git vs GitHub (Distributed VCS vs Platform)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Git is the local distributed version-control CLI; GitHub is the cloud collaboration platform hosting Git repos.',
      mentalModel:
        'Git is like a camera with local film rolls; GitHub is the shared cloud album where teammates review and merge photos.',
      keyPoints: [
        'Git works 100% offline—every clone holds the full commit history.',
        'GitHub adds Pull Requests, Issues, Actions, Codespaces, and access controls on top of Git.',
        'Every Git commit gets a unique SHA-1 hash ID.',
      ],
      example: '`git commit` saves locally; `git push` uploads commits to GitHub.',
      watchOut: 'Never confuse `git commit` (local) with `git push` (remote sync).',
    },
    recall: {
      kind: 'mcq',
      prompt: 'Which statement accurately describes the relationship between Git and GitHub?',
      options: [
        'Git is a distributed version control system; GitHub is a cloud hosting & collaboration platform built around Git',
        'Git requires an internet connection, while GitHub runs offline',
        'GitHub replaces Git commands so repositories no longer store commit history locally',
        'Git is a paid add-on inside GitHub Enterprise',
      ],
      correctIndex: 0,
      explanation:
        'Git is an open-source distributed VCS installed locally; GitHub hosts Git repositories and adds collaboration workflows.',
      hints: ['Which one runs locally offline?'],
    },
  },
  {
    id: 'gh-three-trees',
    track: 'github',
    domain: 'Introduction to Git and GitHub',
    title: 'Working Directory, Staging Area & Commit',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Edits move from Working Directory → Staging Area (`git add`) → Local Repo (`git commit`) → Remote (`git push`).',
      mentalModel:
        'Think of shipping a box: pick items onto your desk (working dir), pack only what you want into the box (`git add`), tape & label the box (`git commit`), mail it (`git push`).',
      keyPoints: [
        '`git status` shows modified, staged, and untracked files.',
        '`git add .` stages changes without saving a snapshot yet.',
        '`git commit -m "..."` permanently records staged snapshots in history.',
      ],
      example: 'Modify `app.ts` → `git add app.ts` → `git commit -m "fix bug"`.',
      watchOut: 'Running `git commit` without `git add` (or `-a`) skips newly created untracked files.',
    },
    recall: {
      kind: 'parsons',
      prompt: 'Order the standard workflow to publish a new file to a remote GitHub branch:',
      blocks: [
        'Edit or create files in the Working Directory',
        'Run `git add <file>` to place changes in the Staging Area',
        'Run `git commit -m "message"` to record a local snapshot',
        'Run `git push` to upload commits to GitHub',
      ],
      distractorBlocks: ['Run `git clone` after committing to save locally'],
      explanation:
        'Changes flow Working Directory → Staging Area (`add`) → Local Repository (`commit`) → Remote (`push`).',
      hints: ['You must stage before committing, and commit before pushing.'],
    },
  },
  {
    id: 'gh-branching-flow',
    track: 'github',
    domain: 'Introduction to Git and GitHub',
    title: 'GitHub Flow & Feature Branching',
    difficulty: 'foundations',
    microNote: {
      tldr: 'GitHub Flow keeps `main` always deployable: branch off `main`, commit, open a Pull Request, review, test, then merge.',
      mentalModel:
        'A branch is a lightweight movable sticky note pointing to a commit—creating one is instant and safe.',
      keyPoints: [
        'Create a descriptive branch (`git switch -c feat/login`) before making changes.',
        '`main` stays clean and deployable at all times.',
        'Delete merged feature branches to keep the repo tidy.',
      ],
      example: 'Branch `fix/typo` → commit → PR → CI passes + review → merge to `main`.',
      watchOut: 'GitHub Flow uses ONE long-lived branch (`main`), unlike GitFlow which maintains `develop` + `release` branches.',
    },
    recall: {
      kind: 'mcq',
      prompt: 'What is the core rule of **GitHub Flow**?',
      options: [
        'Anything on the `main` branch should always be deployable, with changes developed in short-lived branches and merged via Pull Requests',
        'Developers must maintain separate `main`, `develop`, `release`, and `hotfix` long-lived branches',
        'Commits must be pushed directly to `main` before opening a Pull Request',
        'Branches can only be created by repository administrators',
      ],
      correctIndex: 0,
      explanation:
        'GitHub Flow is intentionally lightweight: `main` is always deployable, and every feature/fix uses a branch + Pull Request.',
      hints: ['How many long-lived branches does GitHub Flow rely on?'],
    },
  },
  {
    id: 'gh-markdown-mentions',
    track: 'github',
    domain: 'Introduction to Git and GitHub',
    title: 'GitHub Flavored Markdown (GFM) & Autolinks',
    difficulty: 'foundations',
    microNote: {
      tldr: 'GFM supports task lists (`- [ ]`), `@mentions`, `#issue` autolinks, fenced code blocks, and Mermaid diagrams.',
      mentalModel:
        'Markdown plus GitHub superpowers: typing `#42` or `@teammate` automatically wires up clickable links and notifications.',
      keyPoints: [
        'Task lists: `- [ ] todo` and `- [x] done` render interactive checkboxes in Issues/PRs.',
        '`@username` or `@org/team` notifies that person or team.',
        '`Fixes #12` or `Closes #12` in a PR description auto-closes Issue #12 upon merge to default branch.',
      ],
      example: 'Writing `Resolves #48` in a PR body closes Issue #48 automatically when merged.',
      watchOut: 'Auto-closing keywords (`Fixes`, `Closes`, `Resolves`) only trigger when the PR merges into the **default** branch.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'In a Pull Request targeting `main` (the default branch), what happens if the PR description contains `Closes #84`?',
      options: [
        'Issue #84 is automatically closed when the PR is merged into `main`',
        'Issue #84 is closed immediately when the PR is opened',
        'Issue #84 is deleted permanently',
        'GitHub creates a new branch named `issue-84`',
      ],
      correctIndex: 0,
      explanation:
        'Closing keywords (`Closes`, `Fixes`, `Resolves`) link the PR to the issue and automatically close it once merged into the default branch.',
      hints: ['When does the auto-close trigger: on open or on merge?'],
    },
  },
  {
    id: 'gh-plans-tiers',
    track: 'github',
    domain: 'Introduction to Git and GitHub',
    title: 'GitHub Plans: Free, Team, Enterprise',
    difficulty: 'foundations',
    microNote: {
      tldr: 'GitHub Free gives unlimited public & private repos; Team adds required reviewers & CODEOWNERS on private repos; Enterprise adds SAML SSO & EMU.',
      mentalModel:
        'Free = individual & open source; Team = growing org governance; Enterprise = compliance, SAML SSO, and audit logs.',
      keyPoints: [
        'Unlimited public and private repositories are included even on GitHub Free.',
        'GitHub Pro upgrades personal accounts with features like protected branches on private repos and extra Codespaces/Actions minutes.',
        'Enterprise Managed Users (EMU) lets companies provision accounts managed by their identity provider.',
      ],
      example: 'A startup wanting SAML Single Sign-On across all org repos chooses GitHub Enterprise.',
      watchOut: 'Public repos get many advanced features (like branch protection and secret scanning alerts) for free!',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which GitHub plan is required for an organization to enforce SAML Single Sign-On (SSO) and Enterprise Managed Users?',
      options: [
        'GitHub Enterprise',
        'GitHub Free for Organizations',
        'GitHub Pro',
        'GitHub Team',
      ],
      correctIndex: 0,
      explanation:
        'SAML SSO, audit log streaming, and Enterprise Managed Users are GitHub Enterprise capabilities.',
      hints: ['Which tier targets large-scale identity and compliance controls?'],
    },
  },

  // Domain 2: Working with GitHub Repositories (8%)
  {
    id: 'gh-repo-docs',
    track: 'github',
    domain: 'Working with GitHub Repositories',
    title: 'README, Templates & Repository Health Files',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Special files (`README.md`, `LICENSE`, `.github/ISSUE_TEMPLATE`, `PULL_REQUEST_TEMPLATE.md`) standardize onboarding and contributions.',
      mentalModel:
        'Repository health files are the welcome sign, rulebook, and intake forms at your project’s front desk.',
      keyPoints: [
        '`README.md` renders automatically on the repository home page.',
        'Put `ISSUE_TEMPLATE/` and `PULL_REQUEST_TEMPLATE.md` inside `.github/` (or root/docs).',
        'Check Insights → Community Standards to see which recommended files your repo is missing.',
      ],
      example: 'Create `.github/ISSUE_TEMPLATE/bug_report.yml` so bug reporters include repro steps.',
      watchOut: 'GitHub templates belong in `.github/`, not `.git/` (`.git/` is internal Git metadata and never pushed).',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Where should you place Issue and Pull Request templates to keep the repository root clean?',
      options: [
        'Inside the `.github/` folder',
        'Inside the `.git/` folder',
        'Inside `node_modules/`',
        'Inside the repository Wiki only',
      ],
      correctIndex: 0,
      explanation:
        'GitHub looks for community health files and templates in `.github/` (as well as root or `docs/`). `.git/` is local Git internals.',
      hints: ['Notice the difference between `.git` and `.github`.'],
    },
  },
  {
    id: 'gh-gist-vs-repo',
    track: 'github',
    domain: 'Working with GitHub Repositories',
    title: 'GitHub Gists (Public vs Secret)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'A Gist is a lightweight Git-backed snippet (code, notes, JSON) — ideal for quick sharing or syncing small state.',
      mentalModel:
        'If a Repository is a full folder/project, a Gist is a single version-controlled sticky note.',
      keyPoints: [
        'Every Gist is itself a Git repo with revision history and can be starred or forked.',
        '**Secret Gists** do NOT appear in search/discover, **but anyone with the URL can view them** (they are NOT encrypted/private!).',
        'FocusDeck can use a secret Gist via your personal token to sync study progress!',
      ],
      example: 'Sharing a 20-line config script with a teammate without spinning up a full repo.',
      watchOut: 'Exam favorite: Secret Gists are unlisted, NOT truly private—never paste passwords or API keys into a Secret Gist.',
    },
    recall: {
      kind: 'mcq',
      prompt: 'Which statement is TRUE about a **Secret Gist** on GitHub?',
      options: [
        'It is hidden from public discovery/search, but anyone who has the exact URL can read it',
        'It is encrypted end-to-end and only visible to you even if someone has the URL',
        'It cannot store revision history',
        'It requires GitHub Enterprise',
      ],
      correctIndex: 0,
      explanation:
        'Secret Gists are unlisted ("security by obscurity of URL"), not access-controlled private repos.',
      hints: ['What happens if you share the link of a Secret Gist with a friend?'],
    },
  },
  {
    id: 'gh-clone-fork-template',
    track: 'github',
    domain: 'Working with GitHub Repositories',
    title: 'Clone vs Fork vs Template Repository',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Clone copies to your machine; Fork creates a linked GitHub copy with shared history; Template creates a brand-new repo with clean commit history.',
      mentalModel:
        'Clone = download to desk; Fork = photocopy a book with a link back to the author; Template = print a blank workbook with zero past scribbles.',
      keyPoints: [
        'Use **Fork** to contribute to open-source repos where you lack write permission.',
        'Use **Template repository** ("Use this template") when starting a new project with clean single-commit history.',
        'Forks retain upstream connection so you can open cross-repo Pull Requests.',
      ],
      example: 'Starter boilerplates should be marked as Template repositories so learners start with 1 clean commit.',
      watchOut: 'You cannot directly open a PR back to the original repo from a Template copy because histories are unrelated.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'You created a starter project repo and want students to start their own projects from it with a **fresh, clean commit history** (not forked). What should you enable?',
      options: [
        'Enable "Template repository" in repository settings',
        'Ask students to Fork the repository',
        'Create a Secret Gist',
        'Archive the repository',
      ],
      correctIndex: 0,
      explanation:
        'Template repositories generate new repos with the same files and directories but a brand-new single initial commit.',
      hints: ['Which option drops old commit history?'],
    },
  },

  // Domain 3: Collaboration Features (30% — highest weight!)
  {
    id: 'gh-pull-requests',
    track: 'github',
    domain: 'Collaboration Features',
    title: 'Pull Requests & Draft PRs',
    difficulty: 'foundations',
    microNote: {
      tldr: 'A Pull Request proposes merging a branch (`head`) into a target (`base`) and hosts code review, CI checks, and discussion.',
      mentalModel:
        'A PR is a live workbench where teammates inspect diffs line-by-line before accepting code into `main`.',
      keyPoints: [
        '**Draft PRs** let you share work-in-progress early and CANNOT be merged until marked "Ready for review".',
        'Draft PRs do not auto-request reviews from CODEOWNERS until marked ready.',
        'You can suggest exact single-line or multi-line code edits right inside review comments.',
      ],
      example: 'Open a Draft PR on day 1 to trigger CI checks and get architecture feedback early.',
      watchOut: 'Know the difference: `base` = branch you want to merge INTO (`main`); `compare/head` = branch containing your changes.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'You want early CI feedback on unfinished code while preventing anyone from accidentally merging it. What should you open?',
      options: [
        'A Draft Pull Request',
        'A GitHub Release',
        'A Closed Issue',
        'A Protected Tag',
      ],
      correctIndex: 0,
      explanation:
        'Draft PRs block merging and hold off CODEOWNERS review pings until you click "Ready for review".',
      hints: ['Which PR state blocks the Merge button?'],
    },
  },
  {
    id: 'gh-merge-strategies',
    track: 'github',
    domain: 'Collaboration Features',
    title: 'Merge Commit vs Squash vs Rebase',
    difficulty: 'intermediate',
    microNote: {
      tldr: 'Merge commit keeps full branch history; Squash combines all PR commits into 1 clean commit on base; Rebase replays commits linearly.',
      mentalModel:
        'Merge = keep every rough draft tied together; Squash = bind the final essay into one clean chapter; Rebase = rewrite drafts cleanly on top of today’s page.',
      keyPoints: [
        '**Create a merge commit**: preserves exact feature branch commit history + adds a merge commit.',
        '**Squash and merge**: combines messy WIP commits ("fix typo", "wip") into one commit on `main`.',
        '**Rebase and merge**: replays individual commits linearly without a merge commit.',
      ],
      example: 'Teams wanting a clean linear `main` where each PR = 1 commit prefer Squash and merge.',
      watchOut: 'Never rebase a shared branch that teammates have already pulled—it rewrites commit SHAs.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Your feature branch has 14 messy "wip" commits and your team wants `main` to show just **one clean commit** per Pull Request. Which merge method should you pick?',
      options: [
        'Squash and merge',
        'Create a merge commit',
        'Rebase and merge',
        'Cherry-pick all 14 commits',
      ],
      correctIndex: 0,
      explanation:
        'Squash and merge collapses all commits from the PR branch into a single new commit on the base branch.',
      hints: ['Think: 14 commits squeezed down to 1.'],
    },
  },
  {
    id: 'gh-pr-reviews',
    track: 'github',
    domain: 'Collaboration Features',
    title: 'PR Review States: Comment, Approve, Request Changes',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Reviews end in Comment (feedback only), Approve (green check), or Request changes (blocks merge when branch protection requires reviews).',
      mentalModel:
        'Comment = "thought out loud"; Approve = "looks good to ship"; Request changes = "hold the gate until fixed".',
      keyPoints: [
        'Batch multiple line comments via "Start a review" so reviewers send 1 notification instead of 15.',
        'If branch protection enables "Dismiss stale pull request approvals when new commits are pushed", new pushes reset old approvals.',
        'CODEOWNERS automatically requests reviews from designated teams based on file paths.',
      ],
      example: '`.github/CODEOWNERS`: `/docs/** @docs-team` auto-assigns docs reviews.',
      watchOut: 'Commenting alone does NOT satisfy a "Require 1 approving review" branch protection rule.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which feature automatically requests reviews from specific people or teams whenever files in certain directories (e.g. `/security/`) are modified in a PR?',
      options: [
        'CODEOWNERS file',
        'SECURITY.md file',
        'Saved Replies',
        'GitHub Discussions',
      ],
      correctIndex: 0,
      explanation:
        'A `CODEOWNERS` file maps file patterns to users/teams and auto-requests their review on matching PRs.',
      hints: ['The file name literally describes owning parts of the codebase.'],
    },
  },
  {
    id: 'gh-issues-vs-discussions',
    track: 'github',
    domain: 'Collaboration Features',
    title: 'GitHub Issues vs GitHub Discussions',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Use Issues for actionable, trackable tasks (bugs, features); use Discussions for open-ended Q&A, brainstorming, and announcements.',
      mentalModel:
        'Issues are tickets on a kitchen rail (open → done); Discussions are the town hall forum where ideas live and answers get upvoted.',
      keyPoints: [
        'Discussions support Q&A format with "Mark as answer", polls, and categories.',
        'You can convert an Issue to a Discussion (or create an Issue from a Discussion) anytime.',
        'Issues have assignees, milestones, and open/closed states tied to PRs.',
      ],
      example: '"How do I configure OAuth?" → Discussion. "OAuth callback crashes on Safari" → Issue.',
      watchOut: 'Avoid cluttering your Issue tracker with general "how-to" questions—route them to Discussions.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'A user asks an open-ended architecture question ("Best practices for structuring plugins?") in your repo. Where does this belong?',
      options: [
        'GitHub Discussions (Q&A category)',
        'A Pull Request',
        'A GitHub Release',
        'Branch Protection Rules',
      ],
      correctIndex: 0,
      explanation:
        'GitHub Discussions is built for Q&A, community polls, and open-ended conversations without polluting actionable Issue backlogs.',
      hints: ['Which space lets community members mark a comment as the accepted answer?'],
    },
  },
  {
    id: 'gh-notifications-triage',
    track: 'github',
    domain: 'Collaboration Features',
    title: 'Notifications, Watching & Subscriptions',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Control noise via Watch settings (Participating & @mentions vs All Activity) and triage inbox threads with Done, Unsubscribe, or Saved.',
      mentalModel:
        'Treat GitHub Notifications like an inbox zero filter: unsubscribe from noisy threads without leaving the repo.',
      keyPoints: [
        '**Participating and @mentions** is the default—notifies only when mentioned or involved.',
        '**Watching (All Activity)** notifies on every new issue, PR, and comment.',
        '**Custom Watch** lets you subscribe ONLY to Releases or Security Alerts.',
      ],
      example: 'Follow a huge OSS library solely for new Releases via Watch → Custom → Releases.',
      watchOut: 'Starring a repo bookmarks it and signals appreciation—it does NOT subscribe you to notifications.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'You want to be notified ONLY when a popular open-source repository publishes a new version tag/release, without receiving Issue or PR emails. What should you choose?',
      options: [
        'Watch → Custom → Releases',
        'Star the repository',
        'Watch → All Activity',
        'Fork the repository',
      ],
      correctIndex: 0,
      explanation:
        'Custom Watch settings let you pick granular events such as Releases, Issues, Pull Requests, or Security alerts.',
      hints: ['Starring only bookmarks; check the Watch dropdown options.'],
    },
  },
  {
    id: 'gh-fork-sync',
    track: 'github',
    domain: 'Collaboration Features',
    title: 'Syncing a Fork with Upstream',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Forks don’t auto-update when the original repo moves forward—click "Sync fork" in the GitHub UI or pull from `upstream`.',
      mentalModel:
        'Your fork is a snapshot branch in your own account; periodically pull fresh changes from the original ("upstream") before coding.',
      keyPoints: [
        '`origin` usually points to YOUR fork; `upstream` points to the original repo.',
        'GitHub UI offers a 1-click **Sync fork → Update branch** button.',
        'Always sync before starting a new PR branch to avoid nasty merge conflicts.',
      ],
      example: '`git fetch upstream && git merge upstream/main` updates your local copy.',
      watchOut: 'Confusing `origin` (your fork) with `upstream` (original repo) is a classic beginner trap.',
    },
    recall: {
      kind: 'flashcard',
      prompt:
        'In a forked repository workflow, what do the remote names `origin` and `upstream` conventionally refer to?',
      answer:
        '`origin` = your personal fork on GitHub; `upstream` = the original repository you forked from.',
      explanation:
        'You push your branches to `origin` and pull updates from `upstream`.',
      hints: ['Think of water flowing downstream from the original source.'],
    },
  },

  // Domain 4: Modern Development (13%)
  {
    id: 'gh-actions-basics',
    track: 'github',
    domain: 'Modern Development',
    title: 'GitHub Actions: Events, Workflows, Jobs, Steps',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Workflows (`.github/workflows/*.yml`) trigger on Events (`on: push`), run Jobs in parallel on Runners, and execute sequential Steps.',
      mentalModel:
        'Event (doorbell rings) → Workflow (YAML playbook) → Jobs (parallel workers on VMs) → Steps (commands/actions inside each job).',
      keyPoints: [
        'Jobs run in **parallel** by default unless linked with `needs: job_id`.',
        'Steps inside a single job run **sequentially** on the same runner VM.',
        'Use `uses: actions/checkout@v4` to clone your repo inside a job.',
      ],
      example: 'Run `npm test` and `npm run build` automatically on every `pull_request` event.',
      watchOut: 'Workflow YAML files MUST live inside `.github/workflows/` (not arbitrary folders).',
    },
    recall: {
      kind: 'mcq',
      prompt: 'By default, how do multiple **jobs** defined in the same GitHub Actions workflow execute?',
      options: [
        'In parallel on separate runner instances (unless `needs:` is specified)',
        'Sequentially from top to bottom on the exact same runner',
        'Only when manually approved by a maintainer',
        'Only on Windows runners',
      ],
      correctIndex: 0,
      explanation:
        'Jobs run concurrently in isolated runners by default; `needs:` creates sequential dependencies between jobs.',
      hints: ['Steps inside a job are sequential; what about jobs themselves?'],
    },
  },
  {
    id: 'gh-codespaces',
    track: 'github',
    domain: 'Modern Development',
    title: 'GitHub Codespaces & devcontainer.json',
    difficulty: 'foundations',
    microNote: {
      tldr: 'GitHub Codespaces spins up a full cloud VS Code dev environment in seconds, configured consistently via `.devcontainer/devcontainer.json`.',
      mentalModel:
        'Instead of spending 3 hours installing Node, Python, and Docker on your laptop, open a pre-configured cloud desk in your browser.',
      keyPoints: [
        'Eliminates "works on my machine" onboarding friction.',
        '`.devcontainer/devcontainer.json` defines container image, tools, extensions, and `postCreateCommand`.',
        'Codespaces auto-suspend after idle timeout to save compute billing.',
      ],
      example: 'Reviewing a PR on an iPad or Chromebook using a cloud Codespace.',
      watchOut: 'Unsaved changes inside a deleted Codespace are lost if not committed/pushed to a branch.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which file configures the container image, preinstalled extensions, and setup scripts for a GitHub Codespace?',
      options: [
        '.devcontainer/devcontainer.json',
        '.github/workflows/codespace.yml',
        'package.json',
        '.github/CODEOWNERS',
      ],
      correctIndex: 0,
      explanation:
        'Codespaces reads `.devcontainer/devcontainer.json` (or root `.devcontainer.json`) to standardize the dev environment.',
      hints: ['Think "dev container".'],
    },
  },
  {
    id: 'gh-copilot-basics',
    track: 'github',
    domain: 'Modern Development',
    title: 'GitHub Copilot Capabilities & Plans',
    difficulty: 'foundations',
    microNote: {
      tldr: 'GitHub Copilot is an AI coding assistant offering inline completions, chat, PR summaries, and CLI help across IDEs and GitHub.com.',
      mentalModel:
        'An AI pair programmer reading your open file context to draft boilerplate, tests, and explanations while you remain the reviewer.',
      keyPoints: [
        'Available in VS Code, JetBrains, Neovim, Visual Studio, GitHub Mobile, and GitHub.com.',
        'Copilot Business/Enterprise add organization policy controls and exclude telemetry from public model training.',
        'You are still responsible for reviewing generated code for security and correctness!',
      ],
      example: 'Writing a descriptive comment or function signature to get an instant implementation draft.',
      watchOut: 'Never treat Copilot suggestions as automatically secure—always review & test.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'What key governance benefit does **GitHub Copilot Business/Enterprise** provide over Individual usage?',
      options: [
        'Centralized org policy management, IP indemnity, and code suggestions are not used to train public models',
        'It automatically deploys all code to production without tests',
        'It removes the need for Git commits',
        'It grants unlimited GitHub Actions self-hosted runners',
      ],
      correctIndex: 0,
      explanation:
        'Copilot Business/Enterprise gives admins license/policy controls (like blocking suggestions matching public code) and privacy guarantees.',
      hints: ['Think enterprise privacy and policy controls.'],
    },
  },

  // Domain 5: Project Management (7%)
  {
    id: 'gh-projects',
    track: 'github',
    domain: 'Project Management',
    title: 'GitHub Projects (Tables, Boards, Roadmaps)',
    difficulty: 'foundations',
    microNote: {
      tldr: 'GitHub Projects is a flexible spreadsheet/kanban/roadmap planner that links directly to Issues and PRs across multiple repos.',
      mentalModel:
        'Same underlying Issues & PRs, viewed through three lenses: Table (spreadsheet), Board (Kanban columns), or Roadmap (timeline).',
      keyPoints: [
        'Projects can span **multiple repositories** inside a user or organization.',
        'Custom fields support Iterations (sprints), Status, Priority, and Numbers.',
        'Built-in automation workflows auto-move items to "Done" when a linked PR merges.',
      ],
      example: 'Grouping mobile + backend repo issues into one Sprint Board.',
      watchOut: 'Classic repository-only Projects were replaced by modern GitHub Projects (which live at org/user level and link to repos).',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'Which layout views are built into modern GitHub Projects using the exact same linked issues?',
      options: [
        'Table, Board, and Roadmap',
        'Terminal, Diff, and Wiki',
        'Gist, Release, and Graph',
        'Actions, Secrets, and Pages',
      ],
      correctIndex: 0,
      explanation:
        'You can switch any Project view between Table, Kanban Board, and Roadmap timeline.',
      hints: ['Spreadsheet, Kanban, and Timeline.'],
    },
  },
  {
    id: 'gh-milestones-labels',
    track: 'github',
    domain: 'Project Management',
    title: 'Labels, Milestones & Saved Replies',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Labels categorize issues (`bug`, `good first issue`); Milestones track progress toward a release/date; Saved Replies reuse frequent responses.',
      mentalModel:
        'Labels = color tags; Milestones = progress bar toward a target launch; Saved Replies = canned email snippets for maintainers.',
      keyPoints: [
        'Milestones display a live `% complete` progress bar based on closed vs open issues.',
        '`good first issue` and `help wanted` labels attract new open-source contributors.',
        'Saved replies live in personal Settings and speed up repetitive triage.',
      ],
      example: 'Tagging `v1.2 Launch` milestone on 10 issues shows `70% complete` once 7 close.',
      watchOut: 'Milestones are scoped to a **single repository**, whereas GitHub Projects can span multiple repos.',
    },
    recall: {
      kind: 'flashcard',
      prompt:
        'What is the key scope difference between a **Milestone** and a **GitHub Project**?',
      answer:
        'A Milestone belongs to a single repository (and tracks % closed issues toward a target), while a GitHub Project can track Issues and PRs across multiple repositories.',
      explanation:
        'Use Milestones for single-repo release targets and Projects for cross-repo planning.',
      hints: ['Single repo vs multi-repo!'],
    },
  },

  // Domain 6: Privacy, Security, and Administration (10%)
  {
    id: 'gh-branch-protection',
    track: 'github',
    domain: 'Privacy, Security, and Administration',
    title: 'Branch Protection & Rulesets',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Branch protection rules & Rulesets guard critical branches like `main` by requiring PRs, approvals, status checks, and blocking force pushes.',
      mentalModel:
        'A security bouncer in front of `main`: nobody walks straight in without a passed CI badge and peer approval.',
      keyPoints: [
        'Common rules: Require a pull request before merging, Require status checks to pass, Require signed commits.',
        'Repository **Rulesets** are the modern way to layer rules across branches/tags and even evaluate rules in "Evaluate" (dry-run) mode.',
        'Even admins follow rules if "Do not allow bypassing" / enforcement is active.',
      ],
      example: 'Require 1 approval + passing `build` check before merging into `main`.',
      watchOut: 'Branch protection doesn’t stop someone from creating a local commit; it blocks unauthorized pushes/merges on GitHub.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'How do you prevent developers from force-pushing or pushing directly to `main` without code review and passing CI tests?',
      options: [
        'Configure a Branch Protection Rule / Ruleset on `main` requiring PRs, approvals, and status checks',
        'Add a note in `README.md`',
        'Make the repository Public',
        'Enable GitHub Discussions',
      ],
      correctIndex: 0,
      explanation:
        'Branch protection rules and Rulesets enforce merge requirements server-side on GitHub.',
      hints: ['Enforced server-side on the target branch.'],
    },
  },
  {
    id: 'gh-dependabot-secret-scanning',
    track: 'github',
    domain: 'Privacy, Security, and Administration',
    title: 'Dependabot, Secret Scanning & Push Protection',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Dependabot patches vulnerable dependencies; Secret Scanning detects leaked tokens; Push Protection blocks secrets BEFORE the push succeeds.',
      mentalModel:
        'Dependabot = automatic software health checkup; Push Protection = airport scanner that catches exposed API keys before they ever board.',
      keyPoints: [
        '**Dependabot alerts** warn about vulnerable packages; **Dependabot security/version updates** open automated PRs.',
        '**Secret scanning** notifies you and partner providers if an API key is committed.',
        '**Push protection** actively rejects `git push` if a supported secret pattern is detected.',
      ],
      example: 'Accidentally committing a GitHub PAT triggers Push Protection and blocks the push locally.',
      watchOut: 'If a secret WAS pushed to a public repo, deleting the commit is NOT enough—you must **revoke and rotate** the secret immediately!',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'You accidentally pushed an active API key to a public GitHub repository. What MUST you do first (even if you rewrite Git history)?',
      options: [
        'Revoke and rotate the API key immediately, because bots scrape public commits in seconds',
        'Run `git commit --amend` only and keep using the same key',
        'Convert the repo to a Secret Gist',
        'Disable Dependabot alerts',
      ],
      correctIndex: 0,
      explanation:
        'Once a secret hits a public repo, assume it is compromised forever—always revoke/rotate it first.',
      hints: ['Rewriting Git history does not erase what bots already read.'],
    },
  },
  {
    id: 'gh-org-roles-2fa',
    track: 'github',
    domain: 'Privacy, Security, and Administration',
    title: 'Repo Permissions, Org Roles & 2FA',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Follow least privilege across Read, Triage, Write, Maintain, Admin roles, and enforce Two-Factor Authentication (2FA) org-wide.',
      mentalModel:
        'Give collaborators the smallest key they need: Triage manages issues without touching code; Maintain manages settings without deleting the repo.',
      keyPoints: [
        '5 Repo Roles (lowest → highest): **Read**, **Triage** (manage issues/PR labels), **Write** (push code), **Maintain** (settings without destructive actions), **Admin** (full control + delete).',
        'Organizations can require **2FA** for all members; members without 2FA are removed until enabled.',
        'GitHub Teams group users so permissions scale cleanly across repos.',
      ],
      example: 'Give community moderators the **Triage** role so they can label/close issues without write access to code.',
      watchOut: 'Exam favorite: **Triage** = manage issues/PRs without pushing code; **Maintain** = manage repo without destructive Admin powers.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'A team member needs to label, close, and assign Issues and Pull Requests, but should NOT be able to push code or merge PRs. Which repository role fits?',
      options: ['Triage', 'Read', 'Write', 'Maintain'],
      correctIndex: 0,
      explanation:
        'The **Triage** role sits between Read and Write specifically for managing issues/PR metadata without code push access.',
      hints: ['One step above Read, one step below Write.'],
    },
  },

  // Domain 7: Benefits of the GitHub Community (10%)
  {
    id: 'gh-licenses-oss',
    track: 'github',
    domain: 'Benefits of the GitHub Community',
    title: 'Open Source Licenses & Public vs Private Rules',
    difficulty: 'foundations',
    microNote: {
      tldr: 'Without a LICENSE file, default copyright applies—others can view public code, NOT legally copy or modify it. Pick MIT/Apache (permissive) or GPL (copyleft).',
      mentalModel:
        'Public repo ≠ free-for-all! A `LICENSE` file is the explicit permission slip telling others how they may reuse your code.',
      keyPoints: [
        'No license = exclusive copyright (all rights reserved by default).',
        '**Permissive** (MIT, Apache 2.0): allows proprietary reuse with attribution.',
        '**Copyleft** (GPLv3): derivative works distributed must also share source under the same license.',
      ],
      example: 'Use MIT for simple permissive sharing; Apache 2.0 adds an explicit patent grant.',
      watchOut: 'Always examine `LICENSE` before copying open-source code into commercial software.',
    },
    recall: {
      kind: 'mcq',
      prompt:
        'A public GitHub repository has **no `LICENSE` file**. What are other developers legally allowed to do with the code under default copyright?',
      options: [
        'View and fork it on GitHub under Terms of Service, but NOT freely copy, modify, or redistribute it',
        'Sell it commercially with no attribution',
        'Assume it is automatically under the MIT License',
        'Relicense it under GPLv3',
      ],
      correctIndex: 0,
      explanation:
        'Without an open-source license, default copyright laws retain all rights with the author.',
      hints: ['Public visibility does not equal open-source permission.'],
    },
  },
  {
    id: 'gh-innersource-sponsors',
    track: 'github',
    domain: 'Benefits of the GitHub Community',
    title: 'InnerSource, CONTRIBUTING.md & GitHub Sponsors',
    difficulty: 'foundations',
    microNote: {
      tldr: 'InnerSource applies open-source habits (discoverable internal repos, PRs, docs) inside a company; GitHub Sponsors funds OSS maintainers.',
      mentalModel:
        'InnerSource breaks down company silos by treating internal tools like shared community projects.',
      keyPoints: [
        '**InnerSource**: teams use internal repositories, Pull Requests, `CONTRIBUTING.md`, and CODEOWNERS across company departments.',
        '`CONTRIBUTING.md` explains how to run tests, code style, and submit PRs.',
        '**GitHub Sponsors** lets individuals and companies fund open-source contributors directly with zero GitHub platform fees on personal accounts.',
      ],
      example: 'Adding `FUNDING.yml` inside `.github/` displays a "Sponsor" button on your repo.',
      watchOut: 'InnerSource uses **Internal** repo visibility (Enterprise feature)—visible to the enterprise, hidden from the public internet.',
    },
    recall: {
      kind: 'mcq',
      prompt: 'What is **InnerSource** on GitHub?',
      options: [
        'Applying open-source collaboration practices (shared internal repos, PR reviews, clear docs) across teams within an organization',
        'Publishing proprietary company secrets to public repositories',
        'Replacing Git with centralized file shares',
        'Running GitHub Actions only on self-hosted runners',
      ],
      correctIndex: 0,
      explanation:
        'InnerSource brings open-source transparency, discoverability, and PR-based collaboration inside private enterprise boundaries.',
      hints: ['Open-source habits, kept inside an organization.'],
    },
  },
];
