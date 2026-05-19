import { useState } from 'react'
import { ui } from '../translations'
import PokemonCard from './PokemonCard'

export default function PokemonSearch({ lang }) {
  const [query, setQuery] = useState('')
  const [pokemon, setPokemon] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const t = ui[lang]

  async function search(e) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    setPokemon(null)
    try {
      const [pokeRes, speciesRes] = await Promise.all([
        fetch(`https://pokeapi.co/api/v2/pokemon/${query.toLowerCase().trim()}`),
        fetch(`https://pokeapi.co/api/v2/pokemon-species/${query.toLowerCase().trim()}`),
      ])
      if (!pokeRes.ok) throw new Error('Not found')
      const pokeData = await pokeRes.json()
      const speciesData = speciesRes.ok ? await speciesRes.json() : null
      setPokemon({ ...pokeData, speciesData })
    } catch {
      setError(t.error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <form onSubmit={search} className="flex gap-2 mb-8">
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
          {loading ? t.searching : t.search}
        </button>
      </form>
      {error && <p className="text-red-400 mb-6">{error}</p>}
      {pokemon && <PokemonCard pokemon={pokemon} lang={lang} />}
    </div>
  )
}
