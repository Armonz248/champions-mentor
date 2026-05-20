# How Champions Mentor Works — Plain English

A quick reference for understanding what's happening under the hood. No coding experience assumed.

---

## The Big Picture

Champions Mentor is a **frontend-only web app** (except for the AI Coach). That means almost everything runs directly in your browser — there's no database, no user accounts, no server storing your teams. Your data lives in your browser's `localStorage` (the same place websites remember your preferences).

The only exception is the AI Coach, which sends your team to a small server function that calls Google's AI.

---

## The Tech Stack

| Layer | Tool | What it does |
|---|---|---|
| UI framework | **React** | Breaks the app into reusable components (TeamBuilder, Analysis tab, etc.) |
| Build tool | **Vite** | Packages all the files into fast, optimised JS the browser can run |
| Styling | **Tailwind CSS** | Utility classes for layout and colour (`bg-gray-900`, `text-white`, etc.) |
| Pokemon data | **PokeAPI** | Free public API that returns stats, types, moves, sprites for any Pokemon |
| Your data | **localStorage** | Browser storage — teams, box, active team ID are all saved here |
| AI Coach | **Gemini Flash** | Google's free AI model, called via a small Vercel server function |
| Hosting | **Vercel** | Serves the built app files and runs the AI server function |

---

## How the App is Structured

```
src/
  App.jsx              — Root of the app: tabs, format toggle, language, team state
  analysis.js          — All the math: weaknesses, roles, speed tiers, coverage, synergy, AI threats
  typeChart.js         — The full 18×18 type effectiveness table (e.g. Fire → Grass = 2×)
  moveTypes.js         — ~361 competitive moves with type + category (physical/special/status)
  metaThreats.js       — 33 curated competitive Pokemon with notes, used in Analysis tab
  teamExport.js        — Formats a team as Showdown text or an AI prompt (shared by export + AI Coach)
  natures.js           — 25 natures and their stat modifiers
  items.js             — Champions-specific item pool
  translations.js      — UI strings in EN/ES/FR/DE/IT/PT-BR

  components/
    TeamBuilder.jsx    — The "My Team" tab: slots, abilities, natures, items, moves, export
    TeamAnalysis.jsx   — The "Analysis" tab: weaknesses, roles, speed, coverage, synergy, threats, AI Coach
    AICoach.jsx        — The AI Coach section: sends your team to /api/analyze, shows the response
    PokemonSearch.jsx  — The Pokédex tab: search by name, see stats, types, plain-English explanation
    PokemonCard.jsx    — A single search result card
    PokemonProfile.jsx — Deep per-Pokemon analysis: stat chart, matchups, move suggestions
    Box.jsx            — Unlimited Pokemon storage with inline editing
    MoveSelector.jsx   — Searchable move input with manual fallback

api/
  analyze.js           — Vercel server function: receives your team prompt, calls Gemini, returns coaching text
```

---

## How Each Feature Works

### Pokédex Search
1. You type a Pokemon name and press Enter
2. The app calls `https://pokeapi.co/api/v2/pokemon/{name}` — a completely free public API
3. PokeAPI sends back JSON with the Pokemon's stats, types, abilities, and full move list
4. The app displays it with stat bars and plain-language descriptions

### Team Builder
- Your team is an array of 6 slots in React's state (memory while the app is open)
- Every time you change anything, the new team is saved to `localStorage` automatically
- When you reload the page, it reads from `localStorage` to restore your teams

### Analysis Tab
All the analysis is **pure math** — no AI, no network call. It runs instantly.

- **Defensive Weaknesses** — for each of the 18 types, counts how many of your Pokemon are weak to it using `typeChart.js`
- **Role Check** — scans your Pokemon's stats and moves against thresholds (e.g. Speed ≥ 100 = fast attacker)
- **Speed Tiers** — sorts your team by base Speed stat
- **Offensive Coverage** — for every move on your team, calculates what types it hits super-effectively using `typeChart.js` and `moveTypes.js`
- **Type Synergy** — for every pair of Pokemon, counts how many of A's weaknesses B resists (and vice versa)
- **Common Threats** — matches the types your team is weak to against `metaThreats.js` to highlight dangerous opponents

### AI Coach
1. You click "Analyze with AI"
2. `AICoach.jsx` builds a text prompt from your team using `toAIPrompt()` in `teamExport.js` (same format as the "AI Prompt" export button in Team Builder)
3. It sends that prompt as a POST request to `/api/analyze` on your Vercel server
4. `api/analyze.js` receives it, checks the rate limit (max 10 requests per IP per hour), then calls Google's Gemini Flash API using your `GEMINI_API_KEY` environment variable
5. Gemini sends back a coaching response (Team Overview, Strengths, Weaknesses, Suggestions)
6. The function returns the text to the browser, which renders it with **bold headers**

The key insight: **your Gemini API key never leaves the server**. It's stored as an environment variable in Vercel's dashboard — the browser only talks to your own `/api/analyze` endpoint, never directly to Google.

### Team Export
`src/teamExport.js` has two formatters:
- `toShowdown()` — outputs the Smogon Showdown paste format (used by simulators)
- `toAIPrompt()` — outputs the natural-language prompt used by both the export button AND the AI Coach

Both are imported by `TeamBuilder.jsx` (for the export panel) and `AICoach.jsx` (for the AI call) — one source of truth.

---

## Data Flow Diagram

```
User action
    │
    ▼
React component (e.g. TeamBuilder.jsx)
    │  updates state
    ▼
App.jsx (holds team state)
    │  saves to localStorage
    ▼
localStorage (persists across page reloads)

                    ┌─────────────────────────────┐
                    │  Analysis tab (no network)  │
                    │  analysis.js + typeChart.js │
                    │  Pure math, runs instantly  │
                    └─────────────────────────────┘

                    ┌─────────────────────────────┐
                    │  AI Coach (network call)    │
                    │  AICoach.jsx                │
                    │    → POST /api/analyze      │
                    │    → api/analyze.js (Vercel)│
                    │    → Gemini Flash API       │
                    │    ← coaching text          │
                    └─────────────────────────────┘

                    ┌─────────────────────────────┐
                    │  Pokédex / Profile          │
                    │  PokemonSearch / Profile    │
                    │    → GET pokeapi.co         │
                    │    ← stats, types, moves    │
                    └─────────────────────────────┘
```

---

## Why No Backend for Teams?

Storing teams server-side would require a database, user accounts, and authentication — a lot of infrastructure for a personal learning tool. `localStorage` is simpler: instant, free, works offline, and your data stays private on your own device.

The tradeoff: you can't sync teams between devices or share a team link. That's a future feature if the app grows.

---

## Deployment Flow

```
You push to GitHub (master branch)
    │
    ▼
Vercel detects the push automatically
    │
    ▼
Vercel runs: npm run build  (Vite compiles React → dist/)
    │
    ▼
Vercel serves dist/ for the frontend
Vercel serves api/ as serverless functions
    │
    ▼
Live at your Vercel URL
```

Environment variables (like `GEMINI_API_KEY`) are set once in the Vercel dashboard and injected at runtime — they're never in the code or the git history.
