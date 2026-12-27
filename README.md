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

## Interactions

This branch (`design/alt`) is the alternate "working drawings" design: blueprint blue, wide Archivo type, and small working models you can operate.

- **Hero ledger:** press the buttons to send late, repeated, early or lost processor events and watch the ledger still agree.
- **Case studies:** each opens in place with a working model (ledger, rule engine, key rotation, OCR pipeline) beside its diagram. Hover a diagram node to trace its connections.
- **Experience:** the schedule bars are tabs. Click one, or use the arrow keys, to read that role.
- **Skills:** select an outlined skill to see the roles and projects that name it.
- **Command menu:** press `Ctrl K` (`⌘K` on Mac) or `/`. `J` and `K` step through sections.
- **Hero crosshair:** a drafting crosshair follows the mouse.
- **Reduced motion:** with "reduce motion" switched on in the operating system, every model shows its outcome at once and nothing animates.

## Structure

```
src/
  content/     every piece of text and data
  components/  one component per section, each with its own CSS module
  components/sims/  the working models
  hooks/       active section, scroll state, reduced motion, scripted simulations
  lib/         small helpers
  index.css    design tokens (colour, type scale, spacing) and base styles
```
