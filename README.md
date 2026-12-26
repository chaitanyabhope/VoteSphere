# VoteSphere

**Your Voice. Your Vote. Your Future.**

VoteSphere is a modern digital election and voting platform designed for educational institutions, companies, housing societies, communities, associations, and independent groups.

> **Project Phase: Part 1 — Foundation, Architecture & UI/UX**
>
> All authentication, Cloud Firestore persistence, and protected ballot submission workflows are intentionally **not yet connected** in Part 1. Sample elections, statistics, and notifications are clearly labelled **DEMO DATA**.

## Features Implemented in Part 1

- **Brand Identity & Logo**: Geometric VoteSphere SVG mark combining a sphere-inspired contour and ballot checkmark.
- **Design System**: Light and dark themes using deep navy (`#14213D`), royal blue (`#3157D5`), electric violet (`#7657E8`), semantic status tones, `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono` typography, tabular numerals, and accessible focus indicators.
- **Complete Public Landing Page**: Hero, 6 Platform Features, 4-Step How It Works, 8 Election Categories, Featured Elections (`DEMO DATA`), Trust & Security Principles (explicitly distinguishing implemented vs. planned capabilities), CTA, and Footer.
- **Election Discovery & Details**: Live search, computed lifecycle status tabs (`Draft`, `Scheduled`, `Upcoming`, `Live`, `Completed`, `Cancelled`), category/access/sort filters, pagination, and candidate manifesto modal.
- **Dashboard & Workspace Foundation**: Welcome view, demo KPI cards, active/upcoming/created elections, recently viewed table, activity timeline, `My Elections`, `My Votes`, `Create Election` validated form placeholder, `Notifications`, `Profile`, `Settings`, and `Admin Console` UI structure.
- **Authentication UI Layouts**: Login, Registration, and 6-digit OTP verification UI with strict input validation (never collects Aadhaar numbers or Aadhaar OTPs; never fakes login sessions).
- **Accessibility & Error Handling**: Semantic HTML, skip links, ARIA attributes, global ErrorBoundary, custom 404 page, toast notifications, skeleton loaders, empty states, and reduced-motion support.
- **Unit-Tested Pure Logic**: Election lifecycle status calculation, filtering/pagination, and input validation tested with `node:test`.

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide React
- **Planned Backend (Part 2+)**: Firebase Authentication (Phone OTP), Cloud Firestore, Cloud Functions, Firestore Security Rules
- **Hosting Targets**: GitHub Pages (static frontend only) or Firebase Hosting

## Getting Started

```bash
# Install dependencies
npm install

# Copy environment template (never commit real secrets)
cp .env.example .env.local

# Start development server
npm run dev

# Run TypeScript type check
npm run lint

# Run unit tests
npx --yes tsx --test src/utils/electionStatus.test.ts src/utils/validation.test.ts

# Build for production
npm run build
```

## Environment Variables

Copy `.env.example` to `.env.local` and supply only public Firebase Web SDK identifiers when Part 2 begins:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID`
- `VITE_FIREBASE_CONNECTED` (`false` in Part 1)

**Security Rules**: Never place private keys, service account JSON files, or Firebase Admin SDK credentials anywhere in the frontend repository.

## Project Structure

```text
public/
  logo/           # VoteSphere geometric SVG application icon
  icons/          # Monochrome icon mark
src/
  assets/images/  # Generated editorial visual assets
  components/
    cards/        # StatCard, ElectionCard, CandidateCard
    common/       # BrandLogo, Button, Badge, Avatar, Card, Modal, ConfirmDialog, Dropdown, Tabs, Pagination, ThemeToggle, DemoBanner
    feedback/     # LoadingSpinner, SkeletonLoader, EmptyState, ErrorState, ToastContainer, ErrorBoundary
    forms/        # Input, Textarea, Select, SearchBar, FilterPanel
    layout/       # Footer
    navigation/   # Navbar, Sidebar
  constants/      # App metadata, categories, routes, navigation, labelled DEMO DATA
  contexts/       # ThemeContext, ToastContext, AuthContext (prep only)
  hooks/          # useDocumentTitle
  layouts/        # PublicLayout, DashboardLayout
  pages/
    admin/        # AdminDashboardPage (UI prep only)
    authentication/ # LoginPage, RegisterPage, VerifyOtpPage
    dashboard/    # DashboardPage, MyElectionsPage, MyVotesPage, CreateElectionPage, NotificationsPage
    elections/    # ExploreElectionsPage, ElectionDetailsPage
    errors/       # NotFoundPage
    landing/      # LandingPage, AboutPage, ContactPage, LegalPage
    profile/      # ProfilePage, SettingsPage
  routes/         # AppRoutes (lazy-loaded), ProtectedRoute (prep only)
  services/
    auth/         # Auth service boundary (no fake OTP)
    elections/    # Election service boundary (explicit demo reads)
    firebase/     # Firebase public config placeholder
    voting/       # Voting service boundary (no fake votes)
  types/          # Preliminary TypeScript entity interfaces
  utils/          # Status engine, validation, filtering, unit tests
```

## GitHub Repository & GitHub Pages Preparation

1. Initialize and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: Part 1 VoteSphere foundation, design system, and UI architecture"
   git branch -M main
   git remote add origin https://github.com/<your-username>/votesphere.git
   git push -u origin main
   ```
2. For GitHub Pages static deployment (note: **GitHub Pages is NEVER a backend**):
   - Configure `base: '/votesphere/'` in `vite.config.ts` if deploying under a repository subpath, or keep `'/'` for a custom domain.
   - Use a GitHub Actions workflow running `npm ci && npm run build` and deploying `./dist`.
   - Switch to `HashRouter` or add a `404.html` SPA redirect fallback on GitHub Pages so deep routes refresh cleanly.

## Known Limitations (Part 1)

- Firebase Authentication (Mobile OTP) is not connected yet — OTP screens validate formatting only.
- Cloud Firestore is not connected yet — all records shown are labelled `DEMO DATA`.
- Ballot submission and certified results are intentionally disabled to prevent fake voting.
- Admin navigation hiding is a UI convenience only; real RBAC will be enforced server-side with Firebase custom claims and Security Rules.
- Contact form validates client-side without transmitting emails.
