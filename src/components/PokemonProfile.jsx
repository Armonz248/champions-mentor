import { getDefensiveChart, getOffensiveMultiplier, allTypes } from '../typeChart'
import { natures } from '../natures'
import { suggestMoves, analyzeOffensiveCoverage } from '../analysis'

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ') : ''
}

const TYPE_COLORS = {
  fire: 'bg-orange-500/20 text-orange-300', water: 'bg-blue-500/20 text-blue-300',
  grass: 'bg-green-500/20 text-green-300', electric: 'bg-yellow-500/20 text-yellow-300',
  psychic: 'bg-pink-500/20 text-pink-300', ice: 'bg-cyan-500/20 text-cyan-300',
  dragon: 'bg-indigo-500/20 text-indigo-300', dark: 'bg-gray-500/20 text-gray-300',
  fairy: 'bg-rose-500/20 text-rose-300', fighting: 'bg-red-500/20 text-red-300',
  poison: 'bg-purple-500/20 text-purple-300', ground: 'bg-amber-500/20 text-amber-300',
  rock: 'bg-stone-500/20 text-stone-300', bug: 'bg-lime-500/20 text-lime-300',
  ghost: 'bg-violet-500/20 text-violet-300', steel: 'bg-slate-500/20 text-slate-300',
  normal: 'bg-neutral-500/20 text-neutral-300', flying: 'bg-sky-500/20 text-sky-300',
}

const STAT_LABELS = {
  hp: 'HP', attack: 'Attack', defense: 'Defense',
  'special-attack': 'Sp. Atk', 'special-defense': 'Sp. Def', speed: 'Speed',
}

function statColor(v) {
  if (v >= 100) return 'bg-green-500'
  if (v >= 70)  return 'bg-yellow-500'
  return 'bg-red-500'
}

export default function PokemonProfile({ slot, box, team, onClose }) {
  if (!slot) return (
    <div className="text-center py-16">
      <p className="text-gray-500 text-sm">No Pokemon selected.</p>
      <p className="text-gray-600 text-xs mt-1">Click ⚡ on any Pokemon in your team or box.</p>
    </div>
  )

  const { pokemon, ability, nature, item, moves } = slot
  const types = pokemon.types.map(t => t.type.name)
  const stats = pokemon.stats.map(s => ({ name: s.stat.name, value: s.base_stat }))
  const total = stats.reduce((sum, s) => sum + s.value, 0)

  // Defensive matchups
  const defChart = getDefensiveChart(types)
  const weakTo    = Object.entries(defChart).filter(([, v]) => v >= 2).sort((a, b) => b[1] - a[1])
  const resistsTo = Object.entries(defChart).filter(([, v]) => v < 1 && v > 0).sort((a, b) => a[1] - b[1])
  const immuneTo  = Object.entries(defChart).filter(([, v]) => v === 0)

  // Offensive coverage from this Pokemon's type
  const offCoverage = allTypes.map(def => ({
    type: def,
    mult: Math.max(...types.map(atk => getOffensiveMultiplier(atk, [def]))),
  }))
  const superEffective = offCoverage.filter(o => o.mult >= 2).sort((a, b) => b.mult - a.mult)
  const notVeryEff     = offCoverage.filter(o => o.mult < 1 && o.mult > 0)
  const noEffect       = offCoverage.filter(o => o.mult === 0)

  // Nature assessment
  const selectedNature = natures.find(n => n.name === nature)
  const atk  = stats.find(s => s.name === 'attack')?.value ?? 0
  const spatk = stats.find(s => s.name === 'special-attack')?.value ?? 0
  const spd  = stats.find(s => s.name === 'speed')?.value ?? 0
  const isPhysical = atk >= spatk
  const suggestedNature = isPhysical
    ? (spd >= 80 ? 'jolly' : 'adamant')
    : (spd >= 80 ? 'timid' : 'modest')
  const natureOptimal = nature === suggestedNature || (selectedNature && !selectedNature.down)

  // Move suggestions to fill team coverage gaps
  const teamCoverage = analyzeOffensiveCoverage(team || [])
  const moveSuggestions = suggestMoves(slot, teamCoverage)

  // Box partners that cover this Pokemon's weaknesses
  const myWeakTypes = new Set(weakTo.map(([t]) => t))
  const partners = (box || [])
    .filter(s => s.pokemon.name !== pokemon.name)
    .map(s => {
      const partnerDefChart = getDefensiveChart(s.pokemon.types.map(t => t.type.name))
      const covered = [...myWeakTypes].filter(t => (partnerDefChart[t] ?? 1) <= 0.5).length
      return { slot: s, covered }
    })
    .filter(p => p.covered > 0)
    .sort((a, b) => b.covered - a.covered)
    .slice(0, 3)

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center gap-4">
        <img
          src={pokemon.sprites.other['official-artwork'].front_default}
          alt={pokemon.name}
          className="w-20 h-20 object-contain"
        />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-bold capitalize text-white">{pokemon.name}</h2>
            {onClose && (
              <button onClick={onClose} className="ml-auto text-gray-500 hover:text-white text-sm transition-colors">✕ close</button>
            )}
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {types.map(t => (
              <span key={t} className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${TYPE_COLORS[t] || ''}`}>{t}</span>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {capitalize(ability)} · {capitalize(nature)} · {item || 'No item'}
          </p>
        </div>
      </div>

      {/* Stats */}
      <section>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Base Stats</h3>
        <div className="space-y-2">
          {stats.map(stat => (
            <div key={stat.name} className="flex items-center gap-3">
              <span className="text-xs text-gray-400 w-24">{STAT_LABELS[stat.name]}</span>
              <div className="flex-1 bg-gray-800 rounded-full h-2">
                <div className={`h-2 rounded-full ${statColor(stat.value)}`} style={{ width: `${Math.min((stat.value / 255) * 100, 100)}%` }} />
              </div>
              <span className="text-sm font-mono text-white w-8 text-right">{stat.value}</span>
            </div>
          ))}
          <div className="flex items-center gap-3 pt-2 border-t border-gray-800">
            <span className="text-xs text-gray-400 w-24">Total</span>
            <div className="flex-1" />
            <span className="text-sm font-mono font-bold text-white w-8 text-right">{total}</span>
          </div>
        </div>
      </section>

      {/* Defensive matchups */}
      <section>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Defensive Matchups</h3>
        <div className="space-y-2">
          {weakTo.length > 0 && (
            <div>
              <p className="text-xs text-red-400 mb-1">Weak to</p>
              <div className="flex flex-wrap gap-1.5">
                {weakTo.map(([t, v]) => (
                  <span key={t} className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${TYPE_COLORS[t] || ''}`}>
                    {t} {v >= 4 ? '×4' : '×2'}
                  </span>
                ))}
              </div>
            </div>
          )}
          {resistsTo.length > 0 && (
            <div>
              <p className="text-xs text-green-400 mb-1 mt-2">Resists</p>
              <div className="flex flex-wrap gap-1.5">
                {resistsTo.map(([t, v]) => (
                  <span key={t} className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize opacity-70 ${TYPE_COLORS[t] || ''}`}>
                    {t} {v <= 0.25 ? '×¼' : '×½'}
                  </span>
                ))}
              </div>
            </div>
          )}
          {immuneTo.length > 0 && (
            <div>
              <p className="text-xs text-blue-400 mb-1 mt-2">Immune to</p>
              <div className="flex flex-wrap gap-1.5">
                {immuneTo.map(([t]) => (
                  <span key={t} className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${TYPE_COLORS[t] || ''}`}>{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Offensive coverage from type */}
      <section>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">Offensive Coverage (by type)</h3>
        <p className="text-xs text-gray-600 mb-3">Based on {types.join(' / ')} typing — not counting actual moves.</p>
        {superEffective.length > 0 && (
          <div className="mb-2">
            <p className="text-xs text-green-400 mb-1">Hits super effectively</p>
            <div className="flex flex-wrap gap-1.5">
              {superEffective.map(o => (
                <span key={o.type} className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${TYPE_COLORS[o.type] || ''}`}>
                  {o.type} {o.mult >= 4 ? '×4' : '×2'}
                </span>
              ))}
            </div>
          </div>
        )}
        {(notVeryEff.length > 0 || noEffect.length > 0) && (
          <div>
            <p className="text-xs text-red-400 mb-1 mt-2">Resisted or blocked</p>
            <div className="flex flex-wrap gap-1.5">
              {[...notVeryEff, ...noEffect].map(o => (
                <span key={o.type} className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize opacity-60 ${TYPE_COLORS[o.type] || ''}`}>
                  {o.type} {o.mult === 0 ? '×0' : '×½'}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Nature assessment */}
      <section>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Nature Assessment</h3>
        <div className={`rounded-lg p-3 ${natureOptimal ? 'bg-green-950/40 border border-green-800/50' : 'bg-yellow-950/30 border border-yellow-800/50'}`}>
          {natureOptimal ? (
            <p className="text-green-400 text-sm">
              {capitalize(nature)} looks good for {pokemon.name} — it aligns with its role as a {isPhysical ? 'physical' : 'special'} attacker{spd >= 80 ? ' that wants to outspeed things' : ''}.
            </p>
          ) : (
            <div>
              <p className="text-yellow-300 text-sm mb-1">
                {capitalize(nature)} may not be optimal. Consider <strong>{capitalize(suggestedNature)}</strong> instead.
              </p>
              <p className="text-yellow-400/70 text-xs">
                {pokemon.name} has higher {isPhysical ? 'Attack' : 'Sp. Atk'} than {isPhysical ? 'Sp. Atk' : 'Attack'} — {capitalize(suggestedNature)} boosts its best offensive stat and {spd >= 80 ? 'keeps it fast' : 'gives it more power'}.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Move suggestions */}
      {moveSuggestions.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">Move Suggestions</h3>
          <p className="text-xs text-gray-600 mb-3">Moves {capitalize(pokemon.name)} can learn that fill your team's coverage gaps.</p>
          <div className="space-y-2">
            {moveSuggestions.map(({ move, moveType, coversGaps }) => (
              <div key={move} className="flex items-center gap-3 bg-gray-900 border border-gray-800 rounded-lg p-2.5">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize flex-shrink-0 ${TYPE_COLORS[moveType] || ''}`}>{moveType}</span>
                <span className="text-white text-sm capitalize flex-1">{capitalize(move)}</span>
                <div className="flex gap-1 flex-wrap justify-end">
                  {coversGaps.map(t => (
                    <span key={t} className={`px-1.5 py-0.5 rounded text-xs capitalize ${TYPE_COLORS[t] || ''}`}>{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Box partners */}
      {partners.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">Suggested Partners</h3>
          <p className="text-xs text-gray-600 mb-3">From your box — Pokemon that resist {pokemon.name}'s weaknesses.</p>
          <div className="space-y-2">
            {partners.map(({ slot: s, covered }) => (
              <div key={s.pokemon.name} className="flex items-center gap-3 bg-gray-900 border border-gray-800 rounded-lg p-2.5">
                <img src={s.pokemon.sprites.front_default} alt={s.pokemon.name} className="w-10 h-10 object-contain" />
                <div className="flex-1">
                  <p className="text-white text-sm capitalize">{s.pokemon.name}</p>
                  <p className="text-xs text-gray-400 capitalize">{s.pokemon.types.map(t => t.type.name).join(' / ')}</p>
                </div>
                <span className="text-xs text-green-400">Covers {covered} weakness{covered > 1 ? 'es' : ''}</span>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  )
}
