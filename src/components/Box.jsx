import { useState } from 'react'
import { ui } from '../translations'
import { natures, natureLabel } from '../natures'
import { itemGroups } from '../items'
import MoveSelector from './MoveSelector'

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

export default function Box({ lang, box, setBox, team, setTeam, onAnalyze }) {
  const t = ui[lang]
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [expanded, setExpanded] = useState(null)
  const [filter, setFilter] = useState('')

  async function addToBox(e) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    try {
      const pokemon = await fetchPokemon(query.trim())
      setBox(prev => [...prev, defaultSlot(pokemon)])
      setQuery('')
      setExpanded(box.length) // expand the newly added slot
    } catch {
      setError(t.error)
    } finally {
      setLoading(false)
    }
  }

  function updateSlot(index, updates) {
    setBox(prev => {
      const next = [...prev]
      next[index] = { ...next[index], ...updates }
      return next
    })
  }

  function removeFromBox(index) {
    setBox(prev => prev.filter((_, i) => i !== index))
    setExpanded(null)
  }

  function addToTeam(index) {
    const slot = box[index]
    const emptyIndex = team.findIndex(s => s === null)
    if (emptyIndex === -1) {
      alert('Your team is full. Remove a Pokemon from your team first.')
      return
    }
    setTeam(prev => {
      const next = [...prev]
      next[emptyIndex] = slot
      return next
    })
  }

  const teamNames = new Set(team.filter(Boolean).map(s => s.pokemon.name))

  const filtered = filter.trim()
    ? box.filter(s => s.pokemon.name.includes(filter.toLowerCase().trim()) ||
        s.pokemon.types.some(t => t.type.name.includes(filter.toLowerCase().trim())))
    : box

  return (
    <div>
      {/* Add to box */}
      <form onSubmit={addToBox} className="flex gap-2 mb-4">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={t.placeholder}
          className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-5 py-2 rounded-lg font-medium transition-colors"
        >
          {loading ? '...' : '+ Add'}
        </button>
      </form>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      {box.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-600 text-sm">Your box is empty. Add Pokemon above to get started.</p>
        </div>
      )}

      {box.length > 0 && (
        <>
          {/* Filter */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-gray-500">{box.length} Pokemon in box</p>
            <input
              type="text"
              value={filter}
              onChange={e => setFilter(e.target.value)}
              placeholder="Filter by name or type..."
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 w-48"
            />
          </div>

          {/* Grid */}
          <div className="space-y-2">
            {filtered.map((slot, i) => {
              const realIndex = box.indexOf(slot)
              const isExpanded = expanded === realIndex
              const onTeam = teamNames.has(slot.pokemon.name)
              const selectedNature = natures.find(n => n.name === slot.nature)
              const baseStats = Object.fromEntries(slot.pokemon.stats.map(s => [s.stat.name, s.base_stat]))
              const moveList = slot.pokemon.moves.map(m => m.move.name).sort()
              const abilities = slot.pokemon.abilities.map(a => a.ability.name)
              const types = slot.pokemon.types.map(t => t.type.name)

              return (
                <div key={realIndex} className="bg-gray-900 border border-gray-800 rounded-xl">
                  {/* Card header */}
                  <div className="flex items-center gap-3 p-3">
                    <button
                      onClick={() => setExpanded(isExpanded ? null : realIndex)}
                      className="flex items-center gap-3 flex-1 text-left hover:opacity-80 transition-opacity"
                    >
                      <img
                        src={slot.pokemon.sprites.front_default}
                        alt={slot.pokemon.name}
                        className="w-12 h-12 object-contain"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium capitalize">{slot.pokemon.name}</p>
                        <p className="text-xs text-gray-400 capitalize">{types.join(' / ')}</p>
                        <p className="text-xs text-gray-600 capitalize">{capitalize(slot.nature)} · {capitalize(slot.ability)}</p>
                      </div>
                    </button>

                    <div className="flex flex-col gap-1.5 items-end">
                      {onTeam ? (
                        <span className="text-xs text-indigo-400 font-medium">On team</span>
                      ) : (
                        <button
                          onClick={() => addToTeam(realIndex)}
                          className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-2 py-1 rounded transition-colors"
                        >
                          → Team
                        </button>
                      )}
                      <button
                        onClick={() => onAnalyze(slot)}
                        className="text-xs text-gray-400 hover:text-white transition-colors"
                      >
                        Analyze
                      </button>
                    </div>
                  </div>

                  {/* Expanded edit */}
                  {isExpanded && (
                    <div className="border-t border-gray-800 p-3 space-y-3">

                      <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Ability</label>
                        <select
                          value={slot.ability}
                          onChange={e => updateSlot(realIndex, { ability: e.target.value })}
                          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                        >
                          {abilities.map(a => (
                            <option key={a} value={a}>{capitalize(a)}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Nature</label>
                        <select
                          value={slot.nature}
                          onChange={e => updateSlot(realIndex, { nature: e.target.value })}
                          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                        >
                          {natures.map(n => (
                            <option key={n.name} value={n.name}>{natureLabel(n)}</option>
                          ))}
                        </select>
                        {selectedNature?.up && (
                          <div className="mt-2 flex gap-2 text-xs">
                            <span className="text-green-400">
                              ▲ {STAT_LABELS[selectedNature.up]} {baseStats[selectedNature.up]} → {Math.floor(baseStats[selectedNature.up] * 1.1)}
                            </span>
                            <span className="text-red-400">
                              ▼ {STAT_LABELS[selectedNature.down]} {baseStats[selectedNature.down]} → {Math.floor(baseStats[selectedNature.down] * 0.9)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Item</label>
                        <select
                          value={slot.item}
                          onChange={e => updateSlot(realIndex, { item: e.target.value })}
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

                      <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">
                          Moves <span className="normal-case font-normal text-gray-600">— type to search</span>
                        </label>
                        <div className="space-y-1.5">
                          {slot.moves.map((move, mi) => (
                            <MoveSelector
                              key={mi}
                              value={move}
                              moveList={moveList}
                              onChange={val => {
                                const next = [...slot.moves]
                                next[mi] = val
                                updateSlot(realIndex, { moves: next })
                              }}
                              placeholder={`Move ${mi + 1}...`}
                            />
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => removeFromBox(realIndex)}
                        className="w-full text-xs text-red-400 hover:text-red-300 py-1 transition-colors"
                      >
                        Remove from box
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
