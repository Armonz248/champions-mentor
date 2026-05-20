# Handoff — Champions Mentor

## Completed (all sessions)

- Full React + Vite + Tailwind v4 app scaffolded and running
- Pokédex tab: search by name, stat bars, plain-language explanations, 6-language support
- Box tab: unlimited Pokemon storage, inline build editing, filter by name/type
- Team Builder: 6-slot team, ability/nature/item/moves per slot, MoveSelector with manual-add fallback
- Multi-team support: create, rename (double-click), delete, switch teams; persisted to localStorage
- Add to Box button on each team slot (copies current build)
- Analysis tab: defensive weaknesses, role check (doubles/singles), speed tiers, offensive coverage with hover tooltips, type synergy pairs
- Pokemon Profile: stat chart, defensive matchups, offensive coverage by typing, nature assessment, move suggestions, suggested box partners
- Team export: Showdown format + AI Prompt format (shared via `src/teamExport.js`)
- moveTypes.js expanded from ~157 to 361 competitive moves across all 18 types
- metaThreats.js: 33 curated competitive Pokemon (support, sweepers, restricted legendaries)
- Analysis tab: "Common Threats to Watch" section — cross-references team weaknesses against meta threats
- AI Coach section at top of Analysis tab — sends team to `/api/analyze`, renders structured coaching feedback
- `api/analyze.js` — Vercel serverless function proxying Gemini Flash; key server-side only, IP rate-limited at 10 req/IP/hr
- Vercel deploy configured: `vercel.json`, Vercel CLI in devDeps, `npm run dev:full` for local full-stack dev
- GitHub repo live: https://github.com/Armonz248/champions-mentor
- Branch protection on master (no force push, no deletion, no required reviews)

## Decisions made

- No backend for data — localStorage only for Pokemon/team storage
- PokeAPI for base data; custom moveTypes.js instead of per-move API calls
- Champions-specific item pool only (no Life Orb, Choice items, AV — absent from game at launch)
- VGC Guide content explicitly NOT used (user's request, respect for creators)
- Doubles is default format; singles supported via format toggle
- Multi-team storage: `champions-mentor-teams` key (migrates old `champions-mentor-team` automatically)
- AI Coach uses Gemini Flash (free tier) via Vercel serverless proxy — no credentials exposed to client
- AI prompt built by `toAIPrompt()` in `src/teamExport.js` — shared by TeamBuilder export and AICoach
- Future: paid AI model (Claude) can be added as an optional upgrade path in AICoach

## Deployment

- Live on Vercel — `GEMINI_API_KEY` must be set in Vercel dashboard → Settings → Environment Variables
- After adding/changing env vars: redeploy manually (Vercel doesn't auto-apply to existing deploys)
- Local full-stack dev: `npx vercel link` once, then `npm run dev:full`
- Local frontend-only dev: `npm run dev` (AI Coach will error — expected)

## Next steps (priority order)

- Damage calculator — base power + STAB + spread penalty; most-used competitive tool
- EV/stat point system — Champions uses stat points, not standard EVs (future feature)
- Expand metaThreats.js as the Champions meta develops — manual curation, no API
- Screenshot import (OCR) — deferred to later phase

## Known gaps

- metaThreats.js uses mainline VGC threats as a proxy; should be updated as Champions meta is established
- AI Coach uses Gemini Flash — quality is good but Claude would give better coaching (future upgrade)
- No EV/stat point system yet
- Screenshot import (OCR) deferred
