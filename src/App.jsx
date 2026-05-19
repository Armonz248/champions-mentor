import { useState } from 'react'
import { languages } from './translations'
import PokemonSearch from './components/PokemonSearch'
import TeamBuilder from './components/TeamBuilder'
import TeamAnalysis from './components/TeamAnalysis'
import Box from './components/Box'
import PokemonProfile from './components/PokemonProfile'

const TEAMS_KEY  = 'champions-mentor-teams'
const ACTIVE_KEY = 'champions-mentor-active-team'
const BOX_KEY    = 'champions-mentor-box'

function makeId() {
  return `team-${Date.now()}`
}

function loadTeams() {
  try {
    const saved = localStorage.getItem(TEAMS_KEY)
    if (saved) return JSON.parse(saved)
    // Migrate from old single-team format
    const old = localStorage.getItem('champions-mentor-team')
    const slots = old ? JSON.parse(old) : Array(6).fill(null)
    return [{ id: 'team-1', name: 'Team 1', slots }]
  } catch {
    return [{ id: 'team-1', name: 'Team 1', slots: Array(6).fill(null) }]
  }
}

function loadActiveId(teams) {
  try {
    const saved = localStorage.getItem(ACTIVE_KEY)
    if (saved && teams.some(t => t.id === saved)) return saved
  } catch {}
  return teams[0]?.id
}

function load(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch { return fallback }
}

const tabs = [
  { id: 'pokedex',  label: 'Pokédex' },
  { id: 'box',      label: 'Box' },
  { id: 'team',     label: 'My Team' },
  { id: 'analysis', label: 'Analysis' },
  { id: 'pokemon',  label: 'Pokemon' },
]

export default function App() {
  const [lang, setLang]       = useState('en')
  const [tab, setTab]         = useState('pokedex')
  const [format, setFormat]   = useState('doubles')
  const [teams, setTeamsRaw]  = useState(() => loadTeams())
  const [activeTeamId, setActiveTeamIdRaw] = useState(() => loadActiveId(loadTeams()))
  const [boxRaw, setBoxRaw]   = useState(() => load(BOX_KEY, []))
  const [profileSlot, setProfileSlot] = useState(null)

  const box = boxRaw

  function setTeams(updater) {
    setTeamsRaw(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      localStorage.setItem(TEAMS_KEY, JSON.stringify(next))
      return next
    })
  }

  function setActiveTeamId(id) {
    setActiveTeamIdRaw(id)
    localStorage.setItem(ACTIVE_KEY, id)
  }

  function setBox(updater) {
    setBoxRaw(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      localStorage.setItem(BOX_KEY, JSON.stringify(next))
      return next
    })
  }

  const activeTeam = teams.find(t => t.id === activeTeamId) ?? teams[0]
  const team = activeTeam?.slots ?? Array(6).fill(null)

  function setTeam(updater) {
    setTeams(prev => prev.map(t =>
      t.id === activeTeamId
        ? { ...t, slots: typeof updater === 'function' ? updater(t.slots) : updater }
        : t
    ))
  }

  function addTeam() {
    const id = makeId()
    const newTeam = { id, name: `Team ${teams.length + 1}`, slots: Array(6).fill(null) }
    setTeams(prev => [...prev, newTeam])
    setActiveTeamId(id)
  }

  function deleteTeam(id) {
    setTeams(prev => {
      const next = prev.filter(t => t.id !== id)
      if (next.length === 0) {
        const fallback = { id: makeId(), name: 'Team 1', slots: Array(6).fill(null) }
        setActiveTeamIdRaw(fallback.id)
        localStorage.setItem(ACTIVE_KEY, fallback.id)
        return [fallback]
      }
      if (activeTeamId === id) {
        const newActive = next[0].id
        setActiveTeamIdRaw(newActive)
        localStorage.setItem(ACTIVE_KEY, newActive)
      }
      return next
    })
  }

  function renameTeam(id, name) {
    setTeams(prev => prev.map(t => t.id === id ? { ...t, name } : t))
  }

  const filledCount = team.filter(Boolean).length

  function openProfile(slot) {
    setProfileSlot(slot)
    setTab('pokemon')
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Champions Mentor</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-gray-500">Format:</span>
              <div className="flex bg-gray-900 rounded-lg p-0.5 gap-0.5">
                {['singles', 'doubles'].map(f => (
                  <button
                    key={f}
                    onClick={() => setFormat(f)}
                    className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                      format === f ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              {format === 'doubles' && (
                <span className="text-xs text-indigo-400">Official competitive format</span>
              )}
            </div>
          </div>
          <div className="flex gap-1 mt-1">
            {languages.map(l => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  lang === l.code ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-gray-900 p-1 rounded-xl">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                tab === t.id ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t.label}
              {t.id === 'box' && box.length > 0 && (
                <span className="ml-1 bg-indigo-800 text-indigo-200 text-xs px-1.5 py-0.5 rounded-full">{box.length}</span>
              )}
              {t.id === 'team' && filledCount > 0 && (
                <span className="ml-1 bg-indigo-800 text-indigo-200 text-xs px-1.5 py-0.5 rounded-full">{filledCount}/6</span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {tab === 'pokedex'  && <PokemonSearch lang={lang} />}
        {tab === 'box'      && <Box lang={lang} box={box} setBox={setBox} team={team} setTeam={setTeam} onAnalyze={openProfile} />}
        {tab === 'team'     && (
          <TeamBuilder
            lang={lang}
            team={team}
            setTeam={setTeam}
            box={box}
            setBox={setBox}
            teams={teams}
            activeTeamId={activeTeamId}
            onSwitchTeam={setActiveTeamId}
            onNewTeam={addTeam}
            onDeleteTeam={deleteTeam}
            onRenameTeam={renameTeam}
            onAnalyze={openProfile}
            format={format}
          />
        )}
        {tab === 'analysis' && <TeamAnalysis team={team} format={format} />}
        {tab === 'pokemon'  && <PokemonProfile slot={profileSlot} box={box} team={team} onClose={() => setProfileSlot(null)} />}

      </div>
    </div>
  )
}
