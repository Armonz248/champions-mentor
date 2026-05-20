# Champions Mentor — Claude Instructions

## What this is

A competitive Pokemon Champions learning companion web app for new players.
Built by the user as their first personal project while learning competitive play themselves.
**Not a Sudima work task.** GitHub: https://github.com/Armonz248/champions-mentor

## Tech stack

- React + Vite + Tailwind CSS v4 (`@tailwindcss/vite` plugin — no `tailwind.config.js`)
- PokeAPI (pokeapi.co) — public, no auth, no rate limit abuse
- localStorage only — no backend, no database
- `npm run dev` to start the dev server

## Project structure

```
src/
  App.jsx              — root: tabs, multi-team state, format toggle, lang
  analysis.js          — all analysis functions (weaknesses, roles, coverage, synergy, suggestions)
  typeChart.js         — full 18×18 type effectiveness matrix
  moveTypes.js         — ~130 competitive moves with type/category (expand this as needed)
  natures.js           — 25 natures with stat modifiers
  items.js             — Champions-specific item pool (no Life Orb, Choice items, AV — not in game)
  translations.js      — UI strings + type name maps for EN/ES/FR/DE/IT/PT-BR
  components/
    TeamBuilder.jsx    — multi-team switcher, slot editing, add-to-box
    TeamAnalysis.jsx   — defensive weaknesses, role check, speed tiers, coverage, synergy
    PokemonProfile.jsx — per-Pokemon deep analysis, nature assessment, move suggestions
    Box.jsx            — unlimited Pokemon storage
    PokemonSearch.jsx  — Pokédex search tab
    PokemonCard.jsx    — search result card with plain-language explanation
    MoveSelector.jsx   — searchable move input with manual-add fallback
```

## Key conventions

- `team` is always an array of 6 slots (`null` or `{ pokemon, ability, nature, item, moves }`)
- Multi-team state: `teams = [{ id, name, slots }]` + `activeTeamId` stored in localStorage
- Move lookup goes through `getMoveType(name)` in `moveTypes.js` — returns `null` if unknown
- Analysis functions are pure: they take `team` array and return data, no side effects
- Format toggle (`'doubles'` | `'singles'`) lives in App state, passed down as prop
- Corporate TLS proxy workaround: `npm config set strict-ssl false` (already applied locally)

## What NOT to do

- Do not use content from vgcguide.com (user explicitly requested this out of respect for creators)
- Do not commit `.env` — it is gitignored; `.env.example` is the safe template
- Do not add items that don't exist in Pokemon Champions at launch (no Life Orb, Choice Band, Choice Specs, Assault Vest)
- Do not push directly to `master` — branch protection is on; use feature branches + PR

## Git workflow

```bash
git checkout -b feature/your-feature
# ... make changes ...
git add <files>
git commit -m "description"
git push -u origin feature/your-feature
gh pr create
```

## Deployment (Vercel)

- `npm run dev` — Vite only (no API routes; AI Coach will error locally)
- `npm run dev:full` — `vercel dev` (runs Vite + API routes; requires `vercel link` once)
- Deploy: push to GitHub → Vercel auto-deploys on merge to master
- Set `GEMINI_API_KEY` in Vercel dashboard → Settings → Environment Variables
- `GEMINI_API_KEY` is server-side only — never use `VITE_` prefix

## Session startup

1. Read `HANDOFF.md` for current state
2. Run `/compact` before starting work
3. Check `src/analysis.js` and the relevant component before editing
