# ErerTech Website (`https://erertech.dev`)

Official multi-page website for **ErerTech**, a software engineering and digital technology studio based in Addis Ababa, Ethiopia.

## Project Overview

Built with React, TypeScript, Tailwind CSS, GSAP, Three.js, and an Express server (`server.ts`), the ErerTech website delivers:

- **22+ dedicated routes** covering Studio, six individual Services, Work & Concept Studies, Industries, Technologies, Insights articles, Careers, Contact, a 5-step Project Inquiry flow, Privacy, Terms, and a custom branded 404 page.
- **Signature `DigitalPeaks` hero visualization** derived directly from the official ErerTech twin-peak brand geometry, lazy-loaded over an immediate zero-dependency architectural SVG fallback.
- **System-first theme management** supporting Light, Dark, and live OS `prefers-color-scheme` changes with automatic logo, CSS token, illustration, and WebGL material switching.
- **Production contact & project inquiry endpoints** (`POST /api/contact`, `POST /api/project-inquiry`) backed by shared TypeScript validation, rate limiting, spam filtering, duplicate prevention, and server-side Resend email delivery.
- **Server-injected Technical SEO** providing route-specific `<title>`, `<meta name="description">`, canonical URLs, Open Graph / Twitter cards (`/og-image.png`), Schema.org JSON-LD, dynamic `/sitemap.xml`, dynamic `/robots.txt`, and genuine HTTP `404` status on unknown or unpublished routes.

## Installation

Requires **Node.js 20+** and **npm 10+**.

```bash
npm install
cp .env.example .env
```

## Development Commands

```bash
# Start full-stack development server (Express + Vite middleware on port 3000)
npm run dev

# Run TypeScript type check
npm run lint

# Run automated unit tests (SEO, validation, inquiry service, geometry, motion, routing)
npm test
```

## Build Commands

```bash
# Build production client bundle with route & vendor code splitting into dist/
npm run build

# Start production Express server serving dist/ + SSR SEO metadata + /api/* routes
NODE_ENV=production npm start

# Remove build output
npm run clean
```

## Architecture

```text
├── index.html                  # Base HTML shell with SEO_HEAD markers & flash-free theme script
├── server.ts                   # Express server (API routes, dynamic sitemap/robots, SSR SEO injection, Vite/dist)
├── public/                     # Static brand assets, favicon.svg, PNG icons, og-image.png, webmanifest
└── src/
    ├── App.tsx                 # BrowserRouter with React.lazy route-based code splitting
    ├── index.css               # Centralized light/dark CSS tokens, fluid clamp() typography, motion rules
    ├── config/
    │   └── company.ts          # Centralized ErerTech company identity, optional contact/legal/social channels, logo paths & helpers
    ├── data/                   # Structured content modules (services, projects, industries, technologies, articles, careers, navigation, faqs, approach)
    ├── seo/                    # Centralized route SEO registry, JSON-LD builders, sitemap/robots generators + tests
    ├── server/                 # Server-side Resend delivery client, rate limiter, spam/dedup guards, email templates + tests
    ├── lib/                    # Shared validation, filters, geometry math, motion tokens, routing helpers + tests
    ├── hooks/                  # ThemeProvider, magnetic desktop interaction, reduced-motion, Addis Ababa clock
    ├── layouts/                # MainLayout (skip link, focusable <main>, PageTransition, Header, Footer)
    ├── components/             # Modular navigation, sections, graphics (DigitalPeaks + SVG fallback), SEO, UI primitives
    └── pages/                  # Lazy-loaded route page components
```

## Environment Variables

Define variables in `.env` for local development or in your hosting platform's secret manager for production. Never commit secrets to version control or expose private keys to frontend bundles.

| Variable | Required | Purpose | Example |
| --- | --- | --- | --- |
| `RESEND_API_KEY` | For email delivery | Private Resend API key with sending permission | `re_...` |
| `CONTACT_SENDER_EMAIL` | For email delivery | Verified sender on your Resend domain | `ErerTech Website <no-reply@erertech.dev>` |
| `CONTACT_RECEIVER_EMAIL` | For email delivery | Internal ErerTech inbox receiving inquiries | `inquiries@erertech.dev` |
| `APP_URL` | Optional | Hosting URL (auto-injected in AI Studio / Cloud Run) | `https://erertech.dev` |
| `GOOGLE_SITE_VERIFICATION` | Optional | Google Search Console HTML meta verification token | *(from Search Console)* |
| `PORT` | Optional | Server listen port (defaults to `3000`) | `3000` |
| `NODE_ENV` | Production | Set to `production` to serve `dist/` | `production` |

## Email Configuration

Contact (`/api/contact`) and project inquiry (`/api/project-inquiry`) submissions are delivered server-side via [Resend](https://resend.com):

1. Verify `erertech.dev` inside your Resend dashboard (SPF + DKIM DNS records).
2. Create a sending-scoped API key and set `RESEND_API_KEY`, `CONTACT_SENDER_EMAIL`, and `CONTACT_RECEIVER_EMAIL` in your server environment.
3. Restart the server and verify `GET /api/health` returns `{"ok":true,"deliveryConfigured":true,"timezone":"Africa/Addis_Ababa"}`.
4. Outgoing messages always send `From: CONTACT_SENDER_EMAIL` and attach the visitor's validated address strictly as `Reply-To`.
5. If credentials are missing, endpoints honestly return `503 Service Unavailable` and the UI notifies the visitor that their message was not delivered.

## Content Management & Owner Guide

All company knowledge and public content live in strongly typed TypeScript modules so the website owner can update business details and publish new content without touching layout components or duplicating strings.

### 1. Updating Company Information (`src/config/company.ts`)

`COMPANY_CONFIG` in `src/config/company.ts` is the single source of truth for pages, navigation footers, Schema.org `Organization` JSON-LD, and server-side email templates:

- **Confirmed core identity**: `name`, `domain` (`erertech.dev`), `website` (`https://erertech.dev`), `country`, `city`, `timezone`, `language`, `brandColors`, `tagline`, and `brandStatement`.
- **Optional contact channels (`COMPANY_CONFIG.contact`)**: `mainEmail`, `salesEmail`, `supportEmail`, `careersEmail`, `securityContact`, `phone`, `whatsapp`, `officeAddress`, `googleMapsUrl`, and `workingHours`.
- **Optional legal profile (`COMPANY_CONFIG.legal`)**: `foundingYear` (e.g., `2025`) and `businessRegistration`.
- **Optional social profiles (`COMPANY_CONFIG.socialLinks`)**: `LinkedIn`, `Instagram`, `Facebook`, `GitHub`, `YouTube`, and `X`.

**How conditional display works:** Leave any unconfirmed value as `null`. The moment you enter a verified value (for example, setting `contact.mainEmail: 'hello@erertech.dev'` or setting a social link `url` to `'https://github.com/...'`), the Contact page, Footer, Careers page, Legal pages, and Schema.org `Organization` JSON-LD automatically display it—with zero invented placeholders shown beforehand.

### 2. Publishing & Editing Structured Content (`src/data/`)

| Content Area | File | Owner Publishing Guide |
| --- | --- | --- |
| **Services** | `src/data/services.ts` | Edit service descriptions, challenges, capabilities, delivery steps, or related slugs. Footer service links, `/services/:slug` pages, and `/sitemap.xml` update automatically. |
| **Projects & Case Studies** | `src/data/projects.ts` | Add a new `ProjectItem` object to `PROJECTS`. Set `isConcept: false` for real completed client work and `published: true` to make it visible on `/work`, `/work/:slug`, and `/sitemap.xml`. Set `published: false` to keep drafts hidden (returns HTTP 404). |
| **Industries** | `src/data/industries.ts` | Add or revise sector opportunities and focus areas rendered on `/industries`. |
| **Technologies** | `src/data/technologies.ts` | Update engineering stack categories and items displayed on `/technologies`. |
| **Insights Articles** | `src/data/articles.ts` | Add a new `ArticleItem` entry to `ARTICLES` with a unique `slug`, `sections`, and `keyTakeaways`. The article automatically appears on `/insights`, `/insights/:slug` (with `Article` JSON-LD), and `/sitemap.xml`. |
| **Careers / Open Roles** | `src/data/careers.ts` | Add confirmed openings to `OPEN_POSITIONS` with `published: true`. When no published roles exist, `/careers` displays the honest no-vacancies state automatically. |
| **Navigation** | `src/data/navigation.ts` | Manage `DESKTOP_NAV`, `MOBILE_NAV`, `FOOTER_COLUMNS`, and `MARQUEE_ITEMS` in one place (`FOOTER_COLUMNS.services` syncs directly from `SERVICES`). |
| **FAQs** | `src/data/faqs.ts` | Manage per-service FAQs (`SERVICE_FAQS_BY_SLUG`, powering service pages and `FAQPage` JSON-LD) and studio-wide FAQs (`GENERAL_FAQS`). |
| **Engineering Approach** | `src/data/approach.ts` | Update the six-stage delivery model steps shown on the homepage and `/studio`. |

After editing `src/config/company.ts` or any file in `src/data/`, run `npm run lint && npm test && npm run build` before deploying to confirm all types, routes, and SEO metadata remain valid.

## Logo Replacement

Official ErerTech transparent PNG assets live in `public/assets/aistudio/` and are referenced centrally through `BRAND_ASSETS` in `src/config/company.ts`:

- `symbolBlack` / `lockupBlack` — rendered automatically in Light Mode
- `symbolWhite` / `lockupWhite` — rendered automatically in Dark Mode
- `public/favicon.svg`, `public/apple-touch-icon.png` (180x180), `public/icon-192.png`, `public/icon-512.png`, and `public/og-image.png` (1200x630) — browser icons and social share preview card.

To replace logos with updated vector or higher-resolution transparent exports, place the files in `public/assets/` and update `BRAND_ASSETS` in `src/config/company.ts` (preserving the twin-peak aspect ratio without distortion).

## Theme Configuration

- **Default**: `System` (follows the visitor's OS `prefers-color-scheme` and reacts live to OS theme changes).
- **Manual Override**: Footer switcher offers `System`, `Light`, and `Dark`. Selecting `Light` or `Dark` stores `erertech-theme` in `localStorage`; selecting `System` removes the override and resumes live OS tracking.
- **Flash Prevention**: An inline script in `index.html` applies `.dark` and `color-scheme` before first paint.
- **Brand Tokens**: Centralized in `src/index.css` (`:root` and `.dark`) using the official White, Black, and Orange (`#FF5700` / `#FF640F`) palette.

## Deployment Instructions

The application runs as a single Node.js full-stack service (`Express` serving both `/api/*` and the compiled Vite `dist/` bundle):

1. Install dependencies: `npm ci`
2. Run verification: `npm run lint && npm test && npm run build`
3. Configure production environment variables (`NODE_ENV=production`, `PORT`, `RESEND_API_KEY`, `CONTACT_SENDER_EMAIL`, `CONTACT_RECEIVER_EMAIL`, optional `GOOGLE_SITE_VERIFICATION`).
4. Start the server: `npm start` (runs `tsx server.ts`).
5. Confirm `GET /api/health`, `GET /robots.txt`, and `GET /sitemap.xml` respond with `200 OK`.

Compatible with Google Cloud Run, Render, Railway, Fly.io, or any Node 20+ VPS behind Nginx/Caddy/Cloudflare.

## Domain Configuration

1. Point DNS `A` / `AAAA` or `CNAME` records for `erertech.dev` to your production host.
2. Enable automatic HTTPS/TLS and configure permanent `301` redirects from `http://erertech.dev` and `www.erertech.dev` to `https://erertech.dev`.
3. Add Resend SPF/DKIM/DMARC DNS records for verified transactional email delivery from `erertech.dev`.
4. Add Google Search Console DNS TXT verification (recommended) or configure `GOOGLE_SITE_VERIFICATION`.

## Remaining Launch Checklist

- [ ] Configure `RESEND_API_KEY`, `CONTACT_SENDER_EMAIL`, and `CONTACT_RECEIVER_EMAIL` on the production host and send one real test inquiry from `/contact` and `/start-project`.
- [ ] Review and replace draft legal copy on `/privacy` and `/terms` (`src/pages/LegalPages.tsx`) with ErerTech counsel-approved policies.
- [ ] Add confirmed business contact email, phone, office address (if public), and active social profile URLs in `src/config/company.ts`.
- [ ] Verify `https://erertech.dev` in Google Search Console and submit `https://erertech.dev/sitemap.xml`.
- [ ] Validate live URLs with Google Rich Results Test, Open Graph / LinkedIn / X card debuggers, and Lighthouse on the production domain.
