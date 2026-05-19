import { ui, typeNames, languages, explainPokemon } from '../translations'

export default function PokemonCard({ pokemon, lang }) {
  const t = ui[lang]
  const types = pokemon.types.map(t => t.type.name)
  const stats = pokemon.stats.map(s => ({ name: s.stat.name, value: s.base_stat }))
  const total = stats.reduce((sum, s) => sum + s.value, 0)
  const langMeta = languages.find(l => l.code === lang)
  const typeNamesMap = typeNames[lang] ?? typeNames.en

  const displayName = pokemon.speciesData
    ? (pokemon.speciesData.names.find(n => n.language.name === langMeta.pokeapi)?.name ?? pokemon.name)
    : pokemon.name

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <div className="flex items-center gap-4 mb-6">
        <img
          src={pokemon.sprites.other['official-artwork'].front_default}
          alt={displayName}
          className="w-24 h-24 object-contain"
        />
        <div>
          <h2 className="text-2xl font-bold capitalize text-white">{displayName}</h2>
          <div className="flex gap-2 mt-2">
            {types.map(type => (
              <span key={type} className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${typeColor(type)}`}>
                {typeNamesMap[type] ?? type}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">{t.baseStats}</h3>
        <div className="space-y-2">
          {stats.map(stat => (
            <div key={stat.name} className="flex items-center gap-3">
              <span className="text-xs text-gray-400 w-28">{t.statNames[stat.name] ?? stat.name}</span>
              <div className="flex-1 bg-gray-800 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${statColor(stat.value)}`}
                  style={{ width: `${Math.min((stat.value / 255) * 100, 100)}%` }}
                />
              </div>
              <span className="text-sm font-mono text-white w-8 text-right">{stat.value}</span>
            </div>
          ))}
          <div className="flex items-center gap-3 pt-2 border-t border-gray-800 mt-1">
            <span className="text-xs text-gray-400 w-28">{t.total}</span>
            <div className="flex-1" />
            <span className="text-sm font-mono font-bold text-white w-8 text-right">{total}</span>
          </div>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">{t.whatThisMeans}</h3>
        <p className="text-gray-300 text-sm leading-relaxed">
          {explainPokemon(displayName, stats, types, lang, typeNamesMap)}
        </p>
      </div>
    </div>
  )
}

function statColor(value) {
  if (value >= 100) return 'bg-green-500'
  if (value >= 70) return 'bg-yellow-500'
  return 'bg-red-500'
}

function typeColor(type) {
  const colors = {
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
  return colors[type] || 'bg-gray-500/20 text-gray-300'
}
