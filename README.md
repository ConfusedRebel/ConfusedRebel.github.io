# Francisco Bottazzini Portfolio

Live site: [https://confusedrebel.github.io/](https://confusedrebel.github.io/)

A responsive, English/Spanish developer portfolio with six Argentine landscape illustrations. Built with React, TypeScript, Vite, Tailwind CSS, Lucide, and original reusable SVG illustrations. Includes short, expandable project descriptions, consistent monochrome technology symbols, and a system-aware light/dark theme with saved manual selection and one-page English/Spanish résumé PDFs.

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. To check a production build:

```sh
npm test
npm run build
npm run preview
```

## Edit content

- `src/data.ts`: biography, skills, experience, projects, contact details, and résumé paths.
- `src/components/Landscapes.tsx`: all six SVG illustrations.
- `src/styles.css`: responsive layout and light/dark color tokens.
- `public/resume/`: the two downloadable PDFs.
- `scripts/build-resumes.py`: editable English/Spanish résumé text and PDF layout. Requires Python with ReportLab (`python -m pip install reportlab`). Run `python scripts/build-resumes.py` to regenerate; Fontconfig fonts are optional, with Helvetica as a fallback.

GitHub, LinkedIn, and six public repository URLs are included. Add available `demo` HTTPS URLs or a sanitized Homelab repository URL in `src/data.ts` when ready. Project buttons appear only for valid HTTPS URLs. No analytics, backend, contact form, or tracking is included; Inter Variable (Latin/Latin-Ext) is self-hosted and all UI/technology icons render as inline SVGs, while display/mono fonts (`Plus Jakarta Sans`, `Roboto Mono`) load from Google Fonts. Contact opens the visitor's email application or copies the address to the clipboard.

The résumé content follows the approved brief, with March 2026 as the IFF start date. Source documents used differing dates and included other work, phone numbers, and social links; these have not been added. The Spanish résumé uses the original degree name Ingeniería Informática. Website language auto-detects Spanish browsers on first visit, can be switched independently of the résumé download language, and persists in `localStorage`.

## Deploy to GitHub Pages

1. Create or choose a GitHub repository and upload this folder's contents at the repository root, including `.github/` and `package-lock.json`. Do not upload `node_modules/`.
2. In the repository's **Settings → Pages → Build and deployment**, select **GitHub Actions**.
3. Push to `main` or manually run **Deploy portfolio to GitHub Pages** in Actions. If your default branch differs, update `deploy.yml`.

The included workflow installs dependencies, runs tests, builds, injects canonical/Open Graph/Twitter metadata, generates `robots.txt` and `sitemap.xml`, and deploys `dist/`. Relative Vite asset paths work for both `username.github.io` and repository subpaths. This follows [Vite's GitHub Pages deployment guidance](https://vite.dev/guide/static-deploy.html#github-pages).

Production URLs are generated during deployment rather than hardcoded. For another host, build then run `SITE_URL=https://your-domain.example/ node scripts/set-site-url.mjs` before deploying `dist/`.

## Accessibility and behavior

Semantic headings and landmarks, distinct navigation labels, a skip link, visible keyboard focus, a minimal CR corner link, section navigation with Argentine region tooltips, reduced-motion CSS, print styles, hidden decorative landscapes, screen-reader copy confirmation, and native download links. The theme uses the system preference until a visitor makes a choice, then stores that preference locally. If browser storage is unavailable, the toggle still works during the visit.

Tests use Node's built-in test runner and cover theme fallback, language resolution, project media/architecture integrity, deployment metadata, and suppression of missing/unsafe links. Run `npm run build` for TypeScript validation and production bundling. Check both PDF downloads and both themes after content changes.

## Layout & projects

Section order: Introduction, About, Projects, Skills, Experience, Contact. Clicking a project card opens a native floating `<dialog>` with full details, media or architecture diagrams, technology icons, and code links. Project dialogs are deep-linkable via `#project=<id>`, preserve state across language toggles, and return focus to their trigger on close.

Current projects: Self-Hosted Multi-Node Homelab (Debian 13 / FreeBSD OpenZFS), windowcmd (C / GTK4 / Wayland / Hyprland), Arch Settings (Rust / GTK4 / Libadwaita / Tree-sitter), Numerical Modeling & Simulation Lab (Python / Streamlit), App Statistics (Python / Textual / HTTP JSON API), App Claw (TypeScript / React Native / Supabase), and CultureClub (Java / Spring Boot / MySQL). Selected brand SVG paths come from Simple Icons (CC0), with Lucide symbols for UI and generic technologies; run `node scripts/build-tech-icons.mjs` to regenerate them.
