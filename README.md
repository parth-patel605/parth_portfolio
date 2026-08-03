# Parth Patel — Portfolio

A single-page developer portfolio built with the Next.js App Router, TypeScript,
Tailwind CSS, Framer Motion and Lucide icons.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

## Structure

```
app/
  layout.tsx            fonts, metadata, pre-paint theme script
  page.tsx              section composition
  globals.css           design tokens + component classes
  api/contact/route.ts  contact form endpoint (validation + rate limit)
components/
  navbar · hero · hero-visual · featured-projects · stats · about
  projects · project-card · skills · experience · testimonials
  contact · contact-form · map-panel · footer · back-to-top
  ui/                   button, logo, section-heading, reveal, cta-banner,
                        social-links, theme-toggle, tech-icons
data/
  site.ts projects.ts skills.ts experience.ts testimonials.ts
public/
  profile.svg · projects/ · avatars/ · parth-patel-cv.pdf · favicon.svg
```

Copy lives in `data/` — edit those files rather than the components.

## Replace before publishing

| What | Where |
| --- | --- |
| **Testimonials** | `data/testimonials.ts` — all three are marked `placeholder: true`. While any entry is a placeholder the section shows a "sample content" notice and each card carries a **Sample** badge. Swap in real quotes and set `placeholder: false` to remove both. |
| **Portrait** | `public/profile.svg` — replace with a real photo (roughly 4:4.3). Point `components/about.tsx` at a `.jpg`/`.png` if you prefer. |
| **Project screenshots** | `public/projects/*.svg` — illustrated placeholders. Drop in real captures and update `image` in `data/projects.ts`. |
| **Avatars** | `public/avatars/*.svg` |
| **CV** | `public/parth-patel-cv.pdf` — currently a generated placeholder PDF. |
| **Phone number** | `data/site.ts` (`phone`) |
| **Social + project URLs** | `data/site.ts` (`socials`) and `data/projects.ts` (`github`, `live`) — all point at placeholder destinations. |

## Environment variables

Both are optional; nothing breaks when they are unset.

| Variable | Effect |
| --- | --- |
| `CONTACT_WEBHOOK_URL` | Server-side only. When set, `/api/contact` forwards validated submissions to this URL (email service, Slack, form provider). When unset the form still validates and confirms, then offers a `mailto:` fallback so no message is lost. |
| `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` | Renders a real embedded map in the contact section. Without it, a self-contained illustrated map placeholder is shown that links out to Google Maps. |

No secrets are referenced from client components.

## Notes

- **Theme** — light is the default and is the design the reference specifies. The
  navbar icon toggles an opt-in dark theme; both themes are driven by CSS custom
  properties in `globals.css`, so components carry a single set of classes.
- **Motion** — every reveal is viewport-triggered and 0.2–0.6s. `prefers-reduced-motion`
  is honoured globally in CSS and per-component via `useReducedMotion`.
- **Icons** — technology logos in `components/ui/tech-icons.tsx` are hand-authored
  inline SVG (no icon-font or extra dependency). Monochrome marks read from
  `--icon-ink` so they invert with the theme.
- **Hero visual** — `components/hero-cubes.tsx` is a real WebGL scene (React Three
  Fiber + drei), dynamically imported with `ssr: false` so three.js stays out of the
  first load. Four bevelled `RoundedBox` meshes use `meshPhysicalMaterial` with
  `transmission`, **not** drei's `MeshTransmissionMaterial`: the latter renders one
  offscreen pass per instance that still contains the other glass cubes, so the four
  refract each other into black. `meshPhysicalMaterial` uses three.js's single shared
  transmission pass, which both fixes that and costs one pass instead of four.
- **Pointer parallax** — the DOM layer (`hero-visual.tsx`) writes cursor position into
  a ref on `pointermove`; nothing re-renders. `useFrame` reads that ref and drives a
  damped spring, so the cluster trails the cursor and eases back to rest when it
  leaves `[data-hero]`. Tilt is ±10° on desktop, halved below 1024px, and disabled for
  coarse pointers. Idle float is additive and tiny so it never fights the spring.
  The canvas `frameloop` pauses entirely when the hero scrolls out of view.
