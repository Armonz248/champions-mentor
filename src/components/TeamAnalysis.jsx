import { analyzeDefensiveWeaknesses, analyzeRoles, analyzeSpeedTiers, analyzeOffensiveCoverage, analyzeTeamSynergy, analyzeMetaThreats } from '../analysis'
import AICoach from './AICoach'

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''
}

export default function TeamAnalysis({ team, format = 'doubles' }) {
  const filled = team.filter(Boolean)
  const isDoubles = format === 'doubles'

  if (filled.length < 2) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 text-sm">Add at least 2 Pokemon to your team to see analysis.</p>
      </div>
    )
  }

  const weaknesses = analyzeDefensiveWeaknesses(team)
  const roles      = analyzeRoles(team, format)
  const speeds     = analyzeSpeedTiers(team)
  const coverage   = analyzeOffensiveCoverage(team)
  const synergy    = analyzeTeamSynergy(team)
  const threats    = analyzeMetaThreats(team)

  const critical = weaknesses.filter(w => w.threatened >= 3)
  const concern  = weaknesses.filter(w => w.threatened === 2)
  const safe     = weaknesses.filter(w => w.threatened === 0 && w.x0 === 0)

  return (
    <div className="space-y-8">

      {/* AI Coach */}
      <AICoach team={team} format={format} />

      {/* Defensive weaknesses */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-1">Defensive Weaknesses</h2>
        <p className="text-sm text-gray-400 mb-4">How many of your Pokemon are weak to each type.</p>

        {critical.length > 0 && (
          <div className="bg-red-950/40 border border-red-800 rounded-xl p-4 mb-3">
            <p className="text-red-400 font-semibold text-sm mb-2">Critical threats</p>
            <div className="space-y-2">
              {critical.map(w => (
                <WeaknessRow key={w.type} w={w} total={filled.length} severity="critical" />
              ))}
            </div>
          </div>
        )}

        {concern.length > 0 && (
          <div className="bg-yellow-950/30 border border-yellow-800/50 rounded-xl p-4 mb-3">
            <p className="text-yellow-400 font-semibold text-sm mb-2">Worth watching</p>
            <div className="space-y-2">
              {concern.map(w => (
                <WeaknessRow key={w.type} w={w} total={filled.length} severity="concern" />
              ))}
            </div>
          </div>
        )}

        {critical.length === 0 && concern.length === 0 && (
          <div className="bg-green-950/30 border border-green-800/50 rounded-xl p-4 mb-3">
            <p className="text-green-400 text-sm">No type threatens more than one of your Pokemon. Great coverage!</p>
          </div>
        )}

        {safe.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <p className="text-green-400 font-semibold text-sm mb-2">Well covered</p>
            <div className="flex flex-wrap gap-2">
              {safe.map(w => (
                <TypeBadge key={w.type} type={w.type} />
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">No Pokemon on your team is weak to these types.</p>
          </div>
        )}
      </section>

      {/* Role check */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-1">Role Check</h2>
        <p className="text-sm text-gray-400 mb-4">
          Key roles for {isDoubles ? 'doubles' : 'singles'} — click "what?" on any row to learn why it matters.
        </p>
        <div className="bg-gray-900 border border-gray-800 rounded-xl divide-y divide-gray-800">
          <RoleRow present={roles.fastAttacker.present} note={roles.fastAttacker.note}
            label="Fast attacker"
            description="A Pokemon with 100+ Speed that moves before most opponents"
            tip="Pokemon with 100+ base Speed attack before most of the roster without needing any setup. Speed is one of the most impactful stats in competitive play."
          />
          <RoleRow present={roles.physicalPower.present} note={roles.physicalPower.note}
            label="Physical power"
            description="A strong physical attacker (100+ Attack)"
            tip="Physical attackers threaten Pokemon with low Defense. Without one, opponents can comfortably run high Sp. Def walls and wall your entire team."
          />
          <RoleRow present={roles.specialPower.present} note={roles.specialPower.note}
            label="Special power"
            description="A strong special attacker (100+ Sp. Atk)"
            tip="Having both physical and special damage sources stops opponents from building a one-dimensional defensive core. If you only have physical attackers, a single high-Defense Pokemon walls you."
          />
          <RoleRow present={roles.bulkyWall.present} note={roles.bulkyWall.note}
            label="Bulky presence"
            description="A tank that absorbs hits and stays in longer"
            tip="A bulky Pokemon gives you breathing room — it survives hits that would knock out your glass cannons, letting you reposition or set up."
          />
          <RoleRow present={roles.priorityUser.present} note={roles.priorityUser.note}
            label="Priority move user"
            description="A move that always goes first regardless of Speed"
            tip="Priority moves (Mach Punch, Sucker Punch, Aqua Jet, etc.) let you pick off weakened fast threats that your team can't outspeed. Essential against late-game sweepers."
          />
          <RoleRow present={roles.trickRoom.present} note={roles.trickRoom.note}
            label="Trick Room setter"
            description="Reverses Speed order — slowest moves first for 5 turns"
            tip="Trick Room flips the matchup for slow, powerful Pokemon. If your team is slow, a Trick Room setter turns your weakness into a weapon. It also hard-counters Tailwind teams."
          />
          <RoleRow present={roles.tailwind.present} note={roles.tailwind.note}
            label="Tailwind setter"
            description="Doubles your whole team's Speed for 4 turns"
            tip="Tailwind lets your entire team outspeed opponents for 4 turns — effectively giving everyone a Speed boost for free. Very common at high-level play, especially in doubles."
          />
          <RoleRow present={roles.screens.present} note={roles.screens.note}
            label="Screens (Reflect / Light Screen)"
            description="Halves damage taken for 5 turns"
            tip="Screens are a cheap way to dramatically increase your team's survivability in the early turns. A fast screen setter can give your whole team a major defensive buffer before going down."
          />
          {isDoubles && <>
            <RoleRow present={roles.redirect.present} note={roles.redirect.note}
              label="Redirect (Follow Me / Rage Powder)"
              description="Doubles only — draws all opponent attacks to this Pokemon"
              tip="Redirect is one of the most powerful doubles mechanics. It protects your key attacker for a full turn — letting it freely attack while the redirect user absorbs everything. Standard in high-level VGC."
            />
            <RoleRow present={roles.protect.present} note={roles.protect.note}
              label="Protect user"
              description="Doubles only — blocks all moves for one turn"
              tip="In doubles, Protect is almost mandatory. It lets one Pokemon block all attacks while the other acts freely — used to dodge spread moves, stall opponent effects, and scout what the opponent does."
            />
            <RoleRow present={roles.spreadMove.present} note={roles.spreadMove.note}
              label="Spread move"
              description="Doubles only — a move that hits both opponents at once"
              tip="Spread moves (Earthquake, Rock Slide, Discharge, Heat Wave, etc.) let you pressure both of the opponent's active Pokemon at once. Extremely efficient in doubles — one move, two targets."
            />
          </>}
        </div>
      </section>

      {/* Speed tiers */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-1">Speed Tiers</h2>
        <p className="text-sm text-gray-400 mb-4">Who moves first on your team.</p>
        <div className="bg-gray-900 border border-gray-800 rounded-xl divide-y divide-gray-800">
          {speeds.map((s, i) => (
            <div key={s.name} className="flex items-center gap-3 px-4 py-3">
              <span className="text-gray-600 text-sm w-4">{i + 1}</span>
              <span className="text-white capitalize flex-1">{s.name}</span>
              <span className="text-xs text-gray-400 capitalize">{s.nature}</span>
              <span className={`font-mono text-sm font-medium ${s.speed >= 100 ? 'text-green-400' : s.speed >= 70 ? 'text-yellow-400' : 'text-red-400'}`}>
                {s.speed}
              </span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Base Speed shown — actual in-game Speed depends on nature, effort values, and buffs.
        </p>
      </section>

      {/* Offensive coverage */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-1">Offensive Coverage</h2>
        <p className="text-sm text-gray-400 mb-4">
          Based on your team's selected moves — only moves in our database are counted.
        </p>
        {coverage.every(c => c.best === 0) ? (
          <p className="text-gray-500 text-sm">Add moves to your team to see coverage analysis.</p>
        ) : (
          <div className="space-y-3">
            {/* Super effective */}
            <div>
              <p className="text-xs text-green-400 font-medium mb-2">Hits super effectively</p>
              <div className="flex flex-wrap gap-1.5">
                {coverage.filter(c => c.best >= 2).map(c => (
                  <div key={c.type} className="group relative">
                    <TypeBadge type={c.type} />
                    {c.by && (
                      <div className="hidden group-hover:block absolute bottom-full left-0 mb-1 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-gray-200 whitespace-nowrap z-10">
                        {capitalize(c.by.pokemon)} · {capitalize(c.by.move)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            {/* Neutral */}
            {coverage.filter(c => c.best === 1).length > 0 && (
              <div>
                <p className="text-xs text-gray-400 font-medium mb-2">Only neutral coverage</p>
                <div className="flex flex-wrap gap-1.5">
                  {coverage.filter(c => c.best === 1).map(c => (
                    <TypeBadge key={c.type} type={c.type} dim />
                  ))}
                </div>
              </div>
            )}
            {/* No coverage */}
            {coverage.filter(c => c.best === 0).length > 0 && (
              <div>
                <p className="text-xs text-red-400 font-medium mb-2">No coverage — moves not in database or missing</p>
                <div className="flex flex-wrap gap-1.5">
                  {coverage.filter(c => c.best === 0).map(c => (
                    <TypeBadge key={c.type} type={c.type} dim />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Type synergy */}
      {synergy.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-white mb-1">Type Synergy</h2>
          <p className="text-sm text-gray-400 mb-4">Which pairs of Pokemon cover each other's weaknesses.</p>
          <div className="space-y-2">
            {synergy.slice(0, 5).map(pair => (
              <div key={`${pair.a}-${pair.b}`} className="bg-gray-900 border border-gray-800 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-white text-sm capitalize font-medium">{pair.a}</span>
                  <span className="text-gray-600">+</span>
                  <span className="text-white text-sm capitalize font-medium">{pair.b}</span>
                  <span className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full ${
                    pair.score >= 4 ? 'bg-green-900 text-green-300' :
                    pair.score >= 2 ? 'bg-yellow-900 text-yellow-300' :
                    'bg-gray-800 text-gray-400'
                  }`}>
                    {pair.score} mutual covers
                  </span>
                </div>
                <div className="space-y-1 text-xs text-gray-400">
                  {pair.bCoversA > 0 && (
                    <p>{capitalize(pair.b)} resists <span className="text-green-400">{pair.bCoversA}</span> of {capitalize(pair.a)}'s weaknesses</p>
                  )}
                  {pair.aCoversB > 0 && (
                    <p>{capitalize(pair.a)} resists <span className="text-green-400">{pair.aCoversB}</span> of {capitalize(pair.b)}'s weaknesses</p>
                  )}
                  {pair.sharedWeaknesses.length > 0 && (
                    <p className="text-yellow-400">
                      Shared weakness: {pair.sharedWeaknesses.join(', ')}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Meta threats */}
      {threats.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-white mb-1">Common Threats to Watch</h2>
          <p className="text-sm text-gray-400 mb-4">
            Meta Pokemon that can exploit your team's current weaknesses.
          </p>
          <div className="space-y-2">
            {threats.map(threat => (
              <ThreatRow key={threat.name} threat={threat} />
            ))}
          </div>
          <p className="text-xs text-gray-600 mt-3">
            Based on Pokemon commonly seen in competitive doubles. Restricted legendaries marked with [R].
          </p>
        </section>
      )}

    </div>
  )
}

function WeaknessRow({ w, total, severity }) {
  const color = severity === 'critical' ? 'text-red-300' : 'text-yellow-300'
  return (
    <div className="flex items-center gap-3">
      <TypeBadge type={w.type} />
      <div className="flex-1">
        <div className="flex gap-1">
          {Array(total).fill(0).map((_, i) => {
            const isX4 = i < w.x4
            const isX2 = i < w.x4 + w.x2
            return (
              <div
                key={i}
                className={`h-2 flex-1 rounded-sm ${isX4 ? 'bg-red-500' : isX2 ? 'bg-orange-400' : 'bg-gray-700'}`}
              />
            )
          })}
        </div>
      </div>
      <span className={`text-sm font-medium ${color} w-20 text-right`}>
        {w.x4 > 0 && `${w.x4}×(4x) `}{w.x2 > 0 && `${w.x2}×(2x)`}
      </span>
    </div>
  )
}

function RoleRow({ present, label, description, note, tip }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="px-4 py-3">
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 text-base ${present ? 'text-green-400' : 'text-gray-600'}`}>
          {present ? '✓' : '✗'}
        </span>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className={`text-sm font-medium ${present ? 'text-white' : 'text-gray-400'}`}>{label}</span>
            {present && note && <span className="text-xs text-gray-500">— {note}</span>}
            <button
              onClick={() => setOpen(o => !o)}
              className="ml-auto text-gray-600 hover:text-gray-300 text-xs transition-colors"
            >
              {open ? 'less' : 'what?'}
            </button>
          </div>
          {!present && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
          {open && <p className="text-xs text-indigo-300 mt-1 leading-relaxed">{tip}</p>}
        </div>
      </div>
    </div>
  )
}

function TypeBadge({ type }) {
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
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize w-20 text-center ${colors[type] || 'bg-gray-500/20 text-gray-300'}`}>
      {type}
    </span>
  )
}

function ThreatRow({ threat }) {
  const [open, setOpen] = useState(false)
  const isRestricted = threat.note.startsWith('[Restricted]')
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-3">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-white text-sm font-medium capitalize">{threat.name.replace(/-/g, ' ')}</span>
            {isRestricted && (
              <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-900/50 text-yellow-400 font-medium">R</span>
            )}
            <span className="text-xs text-gray-500">{threat.role}</span>
            <div className="flex gap-1 ml-auto">
              {threat.types.map(t => <TypeBadge key={t} type={t} />)}
            </div>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {threat.exploits.map(t => (
              <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-red-900/40 text-red-300 capitalize">
                exploits your {t} weakness
              </span>
            ))}
          </div>
          {open && (
            <p className="text-xs text-indigo-300 mt-2 leading-relaxed">
              {threat.note.replace('[Restricted] ', '')}
            </p>
          )}
        </div>
        <button
          onClick={() => setOpen(o => !o)}
          className="text-gray-600 hover:text-gray-300 text-xs transition-colors shrink-0 mt-0.5"
        >
          {open ? 'less' : 'info'}
        </button>
      </div>
    </div>
  )
}

// useState needed in RoleRow and ThreatRow — import it
import { useState } from 'react'
