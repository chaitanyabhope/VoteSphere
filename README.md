# VoteSphere

**Your Voice. Your Vote. Your Future.**

VoteSphere is a modern digital election and voting platform designed for educational institutions, companies, housing societies, clubs, communities, and public groups.

> **Current Stage: Prompt 1 of 4 — Frontend Foundation & Landing Page**
>
> This stage delivers the responsive UI architecture, design system, custom SVG brand assets, landing page, and clearly marked placeholder routes. Authentication, database persistence, live voting, and backend APIs are intentionally excluded until Prompts 2–4. All displayed metrics and featured elections are clearly labelled **DEMO DATA**.

## 4-Prompt Roadmap

1. **Prompt 1 (Current)** — Design system, theme toggle, navigation, custom SVG brand & hero graphic, complete landing page, placeholder pages, and GitHub Pages deployment pipeline.
2. **Prompt 2 (Planned)** — User authentication workflows, protected dashboards, and profile management.
3. **Prompt 3 (Planned)** — Election creation wizard, candidate management, and discovery filters.
4. **Prompt 4 (Planned)** — Secure voting flow, audit-ready receipts, and live results/analytics.

## Features Completed in Prompt 1

- **Original Brand Identity**: Geometric VoteSphere SVG logo combining a sphere contour and ballot checkmark, plus a custom inline SVG hero ballot illustration (no stock images).
- **Light & Dark Theme**: Deep Indigo (`#4338CA`), Electric Violet (`#7C3AED`), Cyan (`#06B6D4`), cool light grey canvas (`#F4F6FB`), dark navy text (`#0F172A`), and dark charcoal/navy surfaces (`#0B1020` / `#141B2D`). Persisted locally in `localStorage`.
- **Reusable Design System**: Buttons (primary, secondary, outline, ghost, destructive), inputs, search bar, dropdowns, badges, status indicators (icon + label), cards, modals, toast notifications, loading skeletons, empty states, section headings, avatars, tooltips, theme toggle, and responsive mobile menu.
- **Complete Landing Page**:
  - Navigation bar (`Home`, `Explore Elections`, `How It Works`, `Features`, `About`, `Login`, `Get Started`, theme toggle, mobile drawer)
  - Hero section (*"Every Voice Deserves to Be Heard."*) with custom SVG graphic and clearly marked illustrative demo stats
  - 4-step *How It Works* workflow
  - 8 *Platform Features* cards clearly marked as planned capabilities
  - 6 *Election Categories* cards
  - 4 *Featured Elections* preview cards (`DEMO DATA`) with interactive *View Details* modal
  - Call to Action (*"Ready to Make Your Voice Count?"*)
  - Footer with logo, tagline, Product/Platform/Legal links, and copyright
- **GitHub Pages-Ready Routing**: Uses `HashRouter` from `react-router-dom` so every route works cleanly from a repository subpath with zero server rewrite rules.
- **Routes**: `/`, `/explore`, `/how-it-works`, `/features`, `/about`, `/login`, `/register`, `/help`, `/privacy`, `/terms`, and custom 404 (`*`).

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- React Router v7 (`HashRouter`)
- Lucide React icons

No backend, Firebase, database, paid API, or application environment variables are required to run Prompt 1 locally.

## Local Development

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev

# Run TypeScript type check
npm run lint

# Run unit tests
npx --yes tsx --test src/utils/basePath.test.ts src/utils/electionStatus.test.ts src/utils/validation.test.ts

# Build for production
npm run build
```

## GitHub Pages Deployment

The repository includes `.github/workflows/deploy.yml`, which automatically builds and deploys `./dist` to GitHub Pages on every push to `main` (or manual `workflow_dispatch`).

1. Push this repository to GitHub on the `main` branch.
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Push to `main` (or trigger the **Deploy VoteSphere to GitHub Pages** workflow from the **Actions** tab).
5. The workflow automatically sets `VITE_BASE_URL=/${{ github.event.repository.name }}/` so CSS, JS, and favicon assets resolve cleanly on `https://<username>.github.io/<repo-name>/`.
6. *(Optional)* If you configure a custom domain, add a repository variable named `VITE_BASE_URL` set to `/` under **Settings → Secrets and variables → Actions → Variables**.

To test a subpath build locally:

```bash
VITE_BASE_URL=/votesphere/ npm run build
```

## Limitations (Prompt 1)

- No real authentication, registration, or session persistence yet (`Login` and `Get Started` lead to clearly marked stage placeholder pages).
- No backend database or live ballot submission; `Create an Election` displays a demo notice toast.
- All statistics and featured election cards are illustrative `DEMO DATA`.
- `localStorage` is used strictly for the light/dark theme toggle.
