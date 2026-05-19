import { useState } from 'react'
import { ui } from '../translations'
import { natures, natureLabel } from '../natures'
import { itemGroups } from '../items'
import MoveSelector from './MoveSelector'

const EMPTY_SLOT = null
const TEAM_SIZE = 6

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ') : ''
}

async function fetchPokemon(name) {
  const [pokeRes, speciesRes] = await Promise.all([
    fetch(`https://pokeapi.co/api/v2/pokemon/${name.toLowerCase().trim()}`),
    fetch(`https://pokeapi.co/api/v2/pokemon-species/${name.toLowerCase().trim()}`),
  ])
  if (!pokeRes.ok) throw new Error('Not found')
  const pokeData = await pokeRes.json()
  const speciesData = speciesRes.ok ? await speciesRes.json() : null
  return { ...pokeData, speciesData }
}

function defaultSlot(pokemon) {
  return {
    pokemon,
    ability: pokemon.abilities[0]?.ability.name ?? '',
    nature: 'serious',
    item: '',
    moves: [null, null, null, null],
  }
}

const STAT_LABELS = {
  hp: 'HP', attack: 'Attack', defense: 'Defense',
  'special-attack': 'Sp. Atk', 'special-defense': 'Sp. Def', speed: 'Speed',
}

function capMove(s) {
  return s ? s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : ''
}

function toShowdown(team) {
  return team.filter(Boolean).map(slot => {
    const { pokemon, ability, nature, item, moves } = slot
    const name = capitalize(pokemon.name)
    const lines = [item ? `${name} @ ${item}` : name]
    lines.push(`Ability: ${capitalize(ability)}`)
    lines.push(`Nature: ${capitalize(nature)}`)
    moves.filter(Boolean).forEach(m => lines.push(`- ${capMove(m)}`))
    return lines.join('\n')
  }).join('\n\n')
}

function toAIPrompt(team, format) {
  const filled = team.filter(Boolean)
  const teamText = filled.map((slot, i) => {
    const { pokemon, ability, nature, item, moves } = slot
    const name = capitalize(pokemon.name)
    const moveList = moves.filter(Boolean).map(capMove).join(', ') || 'No moves set'
    return `${i + 1}. ${name}${item ? ` @ ${item}` : ''}\n   Ability: ${capitalize(ability)} | Nature: ${capitalize(nature)}\n   Moves: ${moveList}`
  }).join('\n\n')
  return `I'm building a Pokemon Champions ${format} team and would like feedback. Here's my current roster:\n\n${teamText}\n\nCan you analyze this team's strengths and weaknesses, and suggest improvements for competitive play?`
}

export default function TeamBuilder({
  lang, team, setTeam, box, setBox,
  teams, activeTeamId, onSwitchTeam, onNewTeam, onDeleteTeam, onRenameTeam,
  onAnalyze, format,
}) {
  const t = ui[lang]
  const [expandedSlot, setExpandedSlot]   = useState(null)
  const [addingToSlot, setAddingToSlot]   = useState(null)
  const [editingTeamId, setEditingTeamId] = useState(null)
  const [editNameValue, setEditNameValue] = useState('')
  const [showExport, setShowExport]       = useState(false)
  const [exportMode, setExportMode]       = useState('showdown')
  const [copied, setCopied]               = useState(false)

  function updateSlot(index, updates) {
    setTeam(prev => {
      const next = [...prev]
      next[index] = { ...next[index], ...updates }
      return next
    })
  }

  function removeSlot(index) {
    setTeam(prev => {
      const next = [...prev]
      next[index] = EMPTY_SLOT
      return next
    })
    if (expandedSlot === index) setExpandedSlot(null)
  }

  function addToBox(slot) {
    setBox(prev => [...prev, slot])
  }

  function pickFromBox(boxSlot) {
    setTeam(prev => {
      const next = [...prev]
      next[addingToSlot] = boxSlot
      return next
    })
    setExpandedSlot(addingToSlot)
    setAddingToSlot(null)
  }

  function copyExport() {
    const text = exportMode === 'showdown' ? toShowdown(team) : toAIPrompt(team, format)
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  function startRename(teamObj) {
    setEditingTeamId(teamObj.id)
    setEditNameValue(teamObj.name)
  }

  function commitRename(id, fallback) {
    onRenameTeam(id, editNameValue.trim() || fallback)
    setEditingTeamId(null)
  }

  return (
    <div>
      {/* Team switcher */}
      <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1">
        {teams.map(teamObj => (
          editingTeamId === teamObj.id ? (
            <input
              key={teamObj.id}
              autoFocus
              value={editNameValue}
              onChange={e => setEditNameValue(e.target.value)}
              onBlur={() => commitRename(teamObj.id, teamObj.name)}
              onKeyDown={e => {
                if (e.key === 'Enter')  commitRename(teamObj.id, teamObj.name)
                if (e.key === 'Escape') setEditingTeamId(null)
              }}
              className="bg-gray-800 border border-indigo-500 rounded-lg px-2 py-1 text-xs text-white w-28 focus:outline-none flex-shrink-0"
            />
          ) : (
            <div key={teamObj.id} className="flex items-center flex-shrink-0">
              <button
                onClick={() => onSwitchTeam(teamObj.id)}
                onDoubleClick={() => startRename(teamObj)}
                title="Double-click to rename"
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  teamObj.id === activeTeamId
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                {teamObj.name}
              </button>
              {teams.length > 1 && (
                <button
                  onClick={() => onDeleteTeam(teamObj.id)}
                  className="text-gray-600 hover:text-red-400 text-xs px-1 transition-colors leading-none"
                  title="Delete team"
                >
                  ×
                </button>
              )}
            </div>
          )
        ))}
        <button
          onClick={onNewTeam}
          className="flex-shrink-0 px-2 py-1.5 rounded-lg text-xs text-gray-500 hover:text-indigo-400 hover:bg-gray-800 transition-colors"
        >
          + New
        </button>
      </div>

      {/* Team slots */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        {team.map((slot, i) => (
          slot
            ? <FilledSlot
                key={i}
                slot={slot}
                index={i}
                expanded={expandedSlot === i}
                onToggle={() => setExpandedSlot(expandedSlot === i ? null : i)}
                onRemove={() => removeSlot(i)}
                onUpdate={updates => updateSlot(i, updates)}
                onAnalyze={() => onAnalyze(slot)}
                onAddToBox={() => addToBox(slot)}
                lang={lang}
                t={t}
              />
            : <EmptySlot
                key={i}
                onAdd={() => setAddingToSlot(i)}
              />
        ))}
      </div>

      {/* Export button */}
      {team.some(Boolean) && (
        <div className="mb-4">
          <button
            onClick={() => setShowExport(v => !v)}
            className="text-xs text-gray-500 hover:text-indigo-400 transition-colors border border-gray-800 hover:border-indigo-700 rounded-lg px-3 py-1.5"
          >
            {showExport ? 'Hide Export' : '↗ Export Team'}
          </button>
        </div>
      )}

      {/* Export panel */}
      {showExport && team.some(Boolean) && (
        <div className="mb-6 bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex gap-1 bg-gray-800 rounded-lg p-0.5">
              {[['showdown', 'Showdown'], ['prompt', 'AI Prompt']].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setExportMode(key)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    exportMode === key ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              onClick={copyExport}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                copied
                  ? 'border-green-700 text-green-400'
                  : 'border-gray-700 text-gray-400 hover:text-white hover:border-gray-500'
              }`}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
          <textarea
            readOnly
            value={exportMode === 'showdown' ? toShowdown(team) : toAIPrompt(team, format)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-xs text-gray-300 font-mono resize-none focus:outline-none"
            rows={exportMode === 'showdown' ? Math.max(8, team.filter(Boolean).length * 6) : 12}
          />
          {exportMode === 'prompt' && (
            <p className="text-xs text-gray-600">Paste this into Claude or any AI chat to get team feedback.</p>
          )}
        </div>
      )}

      {addingToSlot !== null && (
        <PokemonPicker
          t={t}
          box={box}
          teamNames={new Set(team.filter(Boolean).map(s => s.pokemon.name))}
          onPickFromBox={pickFromBox}
          onPick={async (name) => {
            try {
              const pokemon = await fetchPokemon(name)
              setTeam(prev => {
                const next = [...prev]
                next[addingToSlot] = defaultSlot(pokemon)
                return next
              })
              setExpandedSlot(addingToSlot)
              setAddingToSlot(null)
            } catch {
              alert(t.error)
            }
          }}
          onCancel={() => setAddingToSlot(null)}
        />
      )}
    </div>
  )
}

function EmptySlot({ onAdd }) {
  return (
    <button
      onClick={onAdd}
      className="h-28 border-2 border-dashed border-gray-700 rounded-xl flex items-center justify-center text-gray-600 hover:border-indigo-500 hover:text-indigo-400 transition-colors"
    >
      <span className="text-3xl">+</span>
    </button>
  )
}

function FilledSlot({ slot, index, expanded, onToggle, onRemove, onUpdate, onAnalyze, onAddToBox, lang, t }) {
  const { pokemon, ability, nature, item, moves } = slot
  const sprite = pokemon.sprites.front_default
  const types = pokemon.types.map(t => t.type.name)
  const moveList = pokemon.moves.map(m => m.move.name).sort()
  const abilities = pokemon.abilities.map(a => a.ability.name)

  const selectedNature = natures.find(n => n.name === nature)
  const baseStats = Object.fromEntries(pokemon.stats.map(s => [s.stat.name, s.base_stat]))

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl">
      <div className="flex items-center gap-3 p-3">
        <button onClick={onToggle} className="flex items-center gap-3 flex-1 text-left hover:opacity-80 transition-opacity">
          <img src={sprite} alt={pokemon.name} className="w-12 h-12 object-contain" />
          <div className="flex-1 min-w-0">
            <p className="text-white font-medium capitalize truncate">{pokemon.name}</p>
            <p className="text-xs text-gray-400 capitalize">{types.join(' / ')}</p>
          </div>
          <span className="text-gray-500 text-xs">{expanded ? '▲' : '▼'}</span>
        </button>
        <button onClick={onAnalyze} className="text-xs text-gray-500 hover:text-indigo-400 transition-colors px-1">⚡</button>
      </div>

      {expanded && (
        <div className="border-t border-gray-800 p-3 space-y-3">

          {/* Ability */}
          <div>
            <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Ability</label>
            <select
              value={ability}
              onChange={e => onUpdate({ ability: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {abilities.map(a => (
                <option key={a} value={a}>{capitalize(a)}</option>
              ))}
            </select>
          </div>

          {/* Nature + stat impact */}
          <div>
            <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Nature</label>
            <select
              value={nature}
              onChange={e => onUpdate({ nature: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {natures.map(n => (
                <option key={n.name} value={n.name}>{natureLabel(n)}</option>
              ))}
            </select>
            {selectedNature?.up && (
              <div className="mt-2 flex gap-2 text-xs">
                <span className="text-green-400">
                  ▲ {STAT_LABELS[selectedNature.up]} {baseStats[selectedNature.up]}
                  {' → '}
                  {Math.floor(baseStats[selectedNature.up] * 1.1)}
                </span>
                <span className="text-red-400">
                  ▼ {STAT_LABELS[selectedNature.down]} {baseStats[selectedNature.down]}
                  {' → '}
                  {Math.floor(baseStats[selectedNature.down] * 0.9)}
                </span>
              </div>
            )}
            {!selectedNature?.up && (
              <p className="mt-1 text-xs text-gray-600">Neutral — no stat changes</p>
            )}
          </div>

          {/* Item */}
          <div>
            <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Item</label>
            <select
              value={item}
              onChange={e => onUpdate({ item: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="">— No item —</option>
              {itemGroups.map(group => (
                <optgroup key={group.group} label={group.group}>
                  {group.items.map(it => (
                    <option key={it} value={it}>{it}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Moves */}
          <div>
            <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">
              Moves <span className="normal-case font-normal text-gray-600">— type to search</span>
            </label>
            <div className="space-y-1.5">
              {moves.map((move, mi) => (
                <MoveSelector
                  key={mi}
                  value={move}
                  moveList={moveList}
                  onChange={val => {
                    const next = [...moves]
                    next[mi] = val
                    onUpdate({ moves: next })
                  }}
                  placeholder={`Move ${mi + 1}...`}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              onClick={onAddToBox}
              className="flex-1 text-xs text-indigo-400 hover:text-indigo-300 py-1 border border-indigo-800 hover:border-indigo-600 rounded-lg transition-colors"
            >
              → Add to Box
            </button>
            <button
              onClick={onRemove}
              className="flex-1 text-xs text-red-400 hover:text-red-300 py-1 border border-red-900 hover:border-red-700 rounded-lg transition-colors"
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function PokemonPicker({ t, box, teamNames, onPickFromBox, onPick, onCancel }) {
  const [query, setQuery]   = useState('')
  const [loading, setLoading] = useState(false)
  const [mode, setMode]     = useState(box.length > 0 ? 'box' : 'search')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    await onPick(query.trim())
    setLoading(false)
  }

  return (
    <div className="bg-gray-900 border border-indigo-500 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex gap-2">
          {box.length > 0 && (
            <button
              onClick={() => setMode('box')}
              className={`text-xs px-3 py-1 rounded-lg transition-colors ${mode === 'box' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              From Box ({box.length})
            </button>
          )}
          <button
            onClick={() => setMode('search')}
            className={`text-xs px-3 py-1 rounded-lg transition-colors ${mode === 'search' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Search New
          </button>
        </div>
        <button onClick={onCancel} className="text-gray-500 hover:text-white text-xs transition-colors">Cancel</button>
      </div>

      {mode === 'box' && (
        <div className="max-h-56 overflow-y-auto space-y-1.5">
          {box.map((slot, i) => {
            const onTeam = teamNames.has(slot.pokemon.name)
            return (
              <button
                key={i}
                onClick={() => !onTeam && onPickFromBox(slot)}
                disabled={onTeam}
                className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors ${
                  onTeam ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gray-800'
                }`}
              >
                <img src={slot.pokemon.sprites.front_default} alt={slot.pokemon.name} className="w-9 h-9 object-contain" />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm capitalize">{slot.pokemon.name}</p>
                  <p className="text-xs text-gray-400 capitalize">
                    {slot.pokemon.types.map(t => t.type.name).join(' / ')}
                    {' · '}{slot.nature}
                  </p>
                </div>
                {onTeam && <span className="text-xs text-indigo-400">On team</span>}
              </button>
            )
          })}
        </div>
      )}

      {mode === 'search' && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            autoFocus
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={t.placeholder}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? '...' : 'Add'}
          </button>
        </form>
      )}
    </div>
  )
}
