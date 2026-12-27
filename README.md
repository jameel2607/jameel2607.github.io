# Abdul Jameel A M: portfolio

My personal portfolio. React 19, TypeScript and Vite, with hand-written CSS modules. There is no UI framework and no backend.

## Run it locally

You need Node.js 20 or newer.

```powershell
cd site
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server with live reload |
| `npm run build` | Type-checks and builds the production site into `dist/` |
| `npm run preview` | Serves the built `dist/` folder locally to check the production build |
| `npm run lint` | Lints the source |
| `npm run deploy` | Publishes all three designs to https://jameel2607.github.io from `../site` (branch `main`): this branch's siblings `site` at `/v1/`, `site-alt` at `/v2/` and `site-v3` at `/v3/`. `/` forwards to `/v3/`. |

## Edit the content

All text lives in `src/content/`, so you never need to touch a component to update the site.

| File | Holds |
|---|---|
| `profile.ts` | Name, headline, intro, About paragraphs, email, links, résumé file |
| `experience.ts` | Employers and roles, newest first |
| `projects.ts` | Case studies (with their diagrams) and the "Also built" projects |
| `skills.ts` | Skill groups |
| `credentials.ts` | Certifications, courses, awards |
| `principles.ts` | "How I work" |
| `sections.ts` | Section order and which sections appear in the navigation |

**To add a résumé download:** put the PDF in `public/` (for example `public/Abdul-Jameel-Resume.pdf`) and set `resumeHref: '/Abdul-Jameel-Resume.pdf'` in `profile.ts`. The button appears automatically.

**Diagrams** are data too. Each case study's `diagram.columns` lists the stages from left to right, and `edges` connects them. Add `row` to a node to pin it to a lane.

## This branch: design v3, "Settling"

A third design, served under `/v3/`. Build it with `npx vite build --base=/v3/`.

- **Hero:** a raw WebGL field of points (`src/field/field.ts`, loaded lazily) that settles from noise onto a wave-interference surface. The pointer is a third wave source, a click sends a ring through it, and scrolling lifts the camera until the surface reads as ruled lines.
- **Scroll:** Lenis smooth scrolling, a pinned hero, stacked case-study cards, and a sideways "How I work" section on wide screens.
- **Case studies:** each card has its own small scene and opens a full sheet (problem, what was built, diagram, decisions) with a view transition.
- **Reduced motion:** the hero becomes one still frame, smooth scrolling and pinning are off, and everything is shown without animation.
- **Fonts:** Fraunces, Hanken Grotesk and JetBrains Mono, self-hosted through Fontsource.

```
src/
  content/     every piece of text and data
  components/  one component per section, each with its own CSS module
  field/       the WebGL hero
  hooks/       in-view, scroll progress, magnetic pointer, reduced motion
  lib/         the shared animation loop and smooth scrolling
  index.css    design tokens and base styles
```
