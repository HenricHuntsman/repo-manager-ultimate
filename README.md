# RepoForge Dashboard · 2027

RepoForge is a local-first repository health and cleanup dashboard. It makes active projects, experiments, upstream mirrors, CI state, and cleanup candidates understandable without performing destructive actions.

## Find recent changes

Filter repositories by the date of their last push in Melbourne. Choose a month, a Monday-starting week or a day, then narrow the list by project type or search text. Switching periods clears the date selection.

The [November and December calendar](https://github.com/HenricHuntsman/HenricHuntsman/blob/main/docs/ACTIVITY-CHECK-2026-12-20.md) counts commits on default branches and links to files changed since 9 December. The dashboard uses GitHub’s most recent push timestamp, which can include another branch.

## Dashboard and reports

- [Development download and evidence centre](https://repoforge-dashboard.vercel.app/downloads.html) — hosted qualification, unsigned packages and development source snapshots. GitHub retention and authentication rules apply.
- [RepoForge dashboard](https://repoforge-dashboard.vercel.app/) · [DragonHub status](https://repoforge-dashboard.vercel.app/dragonhub.html) — browse the published project snapshot. Check the report date before comparing it with GitHub.
- **[Public project hub / repository list](https://github.com/HenricHuntsman?tab=repositories)** — browse code, history and public projects.
- **[Cloud progress reports](https://github.com/HenricHuntsman/repo-manager-ultimate/actions/workflows/cloud-continuity.yml)** — run/view the read-only status scan; its completed runs include a short report and downloadable JSON.
- **[Shared programming queue](https://github.com/HenricHuntsman/repo-manager-ultimate/issues/13)** — keep next actions in one place.
- **[RepoForge build & test results](https://github.com/HenricHuntsman/repo-manager-ultimate/actions/workflows/ci.yml)** — confirm the dashboard is building.
- **[RepoForge website build / optional Pages deployment](https://github.com/HenricHuntsman/repo-manager-ultimate/actions/workflows/repoforge-website.yml)** — validates the separate GitHub Pages variant.
- **[DragonForge Code](https://github.com/HenricHuntsman/dragonforge-code)** · **[Greenlight / mini-AGI](https://github.com/HenricHuntsman/mini-AGI)** · **[AgentFoundry](https://github.com/HenricHuntsman/AgentFoundry-instantly)** — public source and per-project Actions.

Optional GitHub Pages publishing requires **Settings → Pages → Source: GitHub Actions**, then a manual run of **Free RepoForge website** on `main`. [Instructions](docs/FREE-WEB-HOSTING.md). No GitHub token or private repo content belongs on public hosting. Public status checks **do not** train models, run local Ollama, or automatically fix code.

The bundled 1 January 2027 (UTC) catalogue covers 57 public repositories, rechecked against public metadata and their default-branch commits. The [live GitHub repository list](https://github.com/HenricHuntsman?tab=repositories) is authoritative. Each bundled signal summarises up to 30 GitHub Actions runs for the displayed commit. Activity labels reflect push dates. Use a live scan to refresh the list and inspect individual projects for current results. Alpha004 supplies shared DragonHub branding, favicon and social-card assets, robots.txt, sitemap, canonical metadata, a lightweight manifest and a download/evidence page. The Vercel build keeps the high-severity dependency audit gate; web app metadata is not a service-worker-backed offline PWA. The landing page keeps a dated snapshot or the last successful live view when GitHub is unavailable, without claiming it is current. The React startup page links directly to the landing page and profile while its scripts load.

[Guardian dev](https://github.com/HenricHuntsman/DragonHub-Guardian/deployments/dev) and [DragonForge OS dev](https://github.com/HenricHuntsman/DragonForge-OS/deployments/dev) delivered source archives with verified checksums. [DragonNova's binary deployment proposal](https://github.com/HenricHuntsman/DragonNova-LLM/pull/5) remains a candidate. Native hardware, boot and production validation are separate. Current hosting publication is not inferred from source or CI.

Importing a local DragonHub JSON records HTTP observations only; authenticated Forgejo/MCP access and a real ChatGPT tool read need separate verification.

---
## Version 0.7

- Responsive repository health dashboard
- Search and category filters
- Health, activity, and CI summaries
- Safe cleanup recommendations
- Seeded fallback data based on a historical account audit; sample data is not a current scan
- Live read-only scan of public GitHub repositories
- Loading, API failure, and public rate-limit handling
- Automatic metadata classification and activity signals
- On-demand open pull-request counts
- Latest GitHub Actions workflow status and date
- Explicit no-workflow, unavailable, pending, success, and failure states
- Read-only recursive tree comparison for duplicate review
- Downloadable JSON cleanup-plan exports
- Security-hardened Electron desktop wrapper
- Isolated renderer with Node integration disabled
- External navigation restricted to GitHub links
- AppImage and Debian package generation
- Manual GitHub Actions packaging with downloadable artifacts
- Optional fine-grained read-only GitHub token
- Token retained only in memory for the active window
- No token persistence, export, logging, or build embedding
- Explicit non-destructive design

## Free homegrown tools, Colab and reusable skills

RepoForge now includes a filterable **Free Toolbox** alongside the live public repo dashboard.

- **[DragonHub Repo Studio in Colab](https://colab.research.google.com/github/HenricHuntsman/repo-manager-ultimate/blob/main/colab/RepoForge_Greenlight_Workbench.ipynb)**: rebuild, test and temporarily preview this React/Vite dashboard in a CPU Colab session (no paid model API, token or training requirement). The notebook can optionally inspect saved Greenlight **file presence** after explicit Drive authorization. It never restores or trains the historical weights automatically.
- **RepoForge Doctor CLI**: `python3 tools/repoforge_doctor.py repos` reads limited public GitHub metadata, while `python3 tools/repoforge_doctor.py runtime` inspects nonsecret runtime basics. No account token required. Outputs to stdout; `--output path.json` saves a report only on request, refusing to overwrite existing files.
- **Reusable local workflow skills**: [Repo audit](skills/repoforge-audit/SKILL.md), [Greenlight recovery](skills/greenlight-recovery/SKILL.md), [Colab session](skills/colab-session/SKILL.md). These are source-controlled instructions for future development work, not automatically installed agents, new service accounts or subscription features.
- **Archived vs live evidence**: [Colab and Greenlight guide](docs/FREE-COLAB-WORKBENCH.md) documents 12 October 2026 Greenlight tests separately from live GitHub/Colab execution.

The static website can remain online without your Ubuntu PC. Colab runtimes are temporary and limited, and some platforms' free-tier rules or usage limits apply; no paid model API is needed for DragonHub Repo Studio. The historical native Greenlight checkpoint is still not recovered.

## Free hosted web dashboard

The public dashboard is deployed on **Vercel** and can be opened from iPhone or desktop without the Ubuntu machine. **GitHub Pages** and **Cloudflare Pages** remain optional hosting alternatives; see the [free web-hosting instructions](docs/FREE-WEB-HOSTING.md) for their setup and separate deployment checks.

## Phone and cloud progress

Run read-only public repository checks from [GitHub Actions](https://github.com/HenricHuntsman/repo-manager-ultimate/actions) on iPhone or desktop. See [Phone & Cloud Continuity](docs/MOBILE-CLOUD-CONTINUITY.md) for manual triggering, the scheduled Melbourne-time check-ins and what still requires a powered-on Ubuntu computer. These checks do not write code or include private repositories.

## Run locally

Use Node.js 22.12+ on the 22 LTS release line, 24.x, or 26+. The supported range is recorded in `package.json` and covers the updated Vitest and Electron toolchains.

```bash
npm ci
npm run dev
```

Open the Vite address shown in the terminal.

## Run as a desktop application

```bash
npm ci
npm run desktop
```

For Vite live development, start `npm run dev` and then run:

```bash
REPOFORGE_DEV_URL=http://localhost:4173 npm run desktop:dev
```

## Build Linux packages

```bash
npm ci
npm run package:linux
```

Packages are written to `release/`. These development packages are currently unsigned.

## Validate

```bash
npm ci
npm run build
node scripts/check-archive.mjs
npm test
python3 -m unittest discover -s tests
npm audit --audit-level=high
```

The [archive check](scripts/check-archive.mjs) tests the packaging file patterns, creates a temporary ASAR from the dashboard and verifies that its HTML matches the build output.

## Planned next steps

1. Installer signing through protected GitHub Secrets

RepoForge never deletes or archives repositories automatically.

## Optional higher API limits

Paste a fine-grained GitHub token into the session-only field. Grant only read access to repository metadata, pull requests, and Actions. RepoForge does not persist the token; closing or refreshing the window clears it. Never commit tokens to the repository or place them in Vite environment variables.

## Folder organisation and recovery

See the [project and folder guide](docs/PROJECT-GUIDE.md) for preserved material, verified limits and the next milestone.

## Qualification status

The merged toolchain repair passed [main CI](https://github.com/HenricHuntsman/repo-manager-ultimate/actions/runs/41307981671) and [Linux package qualification](https://github.com/HenricHuntsman/repo-manager-ultimate/actions/runs/41307981652). It built AppImage/deb packages and captured the sandboxed Electron source entry under offline Xvfb. Ubuntu installation, upgrade/rollback and physical-GPU acceptance remain open. Use the committed lockfile with Node 22.12+ or Node 24. On 20 December 2026 the full npm audit reported eight moderate findings and no high or critical findings. The production-only audit reported zero findings. The remaining chain runs through the Windows installer’s temporary-file cleanup dependency. Avoid forcing a newer glob API into the callback-based cleanup code.

The packaging overrides select ASAR 4.3.4, minimatch 11.0.19 for consumers of versions 9 and 10, semver 7.8.6 for version 7 consumers and tar 8.1.10. Recheck [Linux package qualification](https://github.com/HenricHuntsman/repo-manager-ultimate/actions/workflows/linux-package-qualification.yml) after changing these versions. Version 0.7 remains a development build.

