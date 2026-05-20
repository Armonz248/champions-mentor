import { getDefensiveChart, getOffensiveMultiplier, allTypes } from './typeChart'
import { getMoveType } from './moveTypes'
import { META_THREATS } from './metaThreats'

const PRIORITY_MOVES = new Set([
  'quick-attack', 'extreme-speed', 'mach-punch', 'bullet-punch',
  'shadow-sneak', 'aqua-jet', 'ice-shard', 'sucker-punch',
  'accelerock', 'first-impression', 'grassy-glide',
])
const TRICK_ROOM_MOVES = new Set(['trick-room'])
const TAILWIND_MOVES   = new Set(['tailwind'])
const SCREENS_MOVES    = new Set(['reflect', 'light-screen', 'aurora-veil'])
const REDIRECT_MOVES   = new Set(['follow-me', 'rage-powder'])
const PROTECT_MOVES    = new Set(['protect', 'detect', 'wide-guard', 'quick-guard', 'kings-shield', 'spiky-shield'])
const SPREAD_MOVES     = new Set([
  'earthquake', 'surf', 'discharge', 'blizzard', 'rock-slide',
  'heat-wave', 'hyper-voice', 'muddy-water', 'glacial-lance',
  'astral-barrage', 'breaking-swipe', 'eruption', 'water-spout',
])

// --- Defensive weakness analysis ---

export function analyzeDefensiveWeaknesses(team) {
  const filled = team.filter(Boolean)
  if (!filled.length) return []

  const counts = {}
  for (const type of allTypes) {
    counts[type] = { x4: 0, x2: 0, x1: 0, x05: 0, x0: 0 }
  }

  for (const slot of filled) {
    const types = slot.pokemon.types.map(t => t.type.name)
    const chart = getDefensiveChart(types)
    for (const [attacker, mult] of Object.entries(chart)) {
      if (mult >= 4)        counts[attacker].x4++
      else if (mult >= 2)   counts[attacker].x2++
      else if (mult === 0)  counts[attacker].x0++
      else if (mult <= 0.5) counts[attacker].x05++
      else                  counts[attacker].x1++
    }
  }

  return allTypes
    .map(type => ({
      type,
      x4: counts[type].x4,
      x2: counts[type].x2,
      x0: counts[type].x0,
      x05: counts[type].x05,
      threatened: counts[type].x4 + counts[type].x2,
      resisted: counts[type].x0 + counts[type].x05,
    }))
    .sort((a, b) => b.threatened - a.threatened || a.resisted - b.resisted)
}

// --- Role analysis (format-aware) ---

export function analyzeRoles(team, format = 'doubles') {
  const filled = team.filter(Boolean)
  const isDoubles = format === 'doubles'

  const roles = {
    // Universal
    fastAttacker:  { present: false, note: '', doublesOnly: false },
    physicalPower: { present: false, note: '', doublesOnly: false },
    specialPower:  { present: false, note: '', doublesOnly: false },
    bulkyWall:     { present: false, note: '', doublesOnly: false },
    priorityUser:  { present: false, note: '', doublesOnly: false },
    trickRoom:     { present: false, note: '', doublesOnly: false },
    tailwind:      { present: false, note: '', doublesOnly: false },
    screens:       { present: false, note: '', doublesOnly: false },
    // Doubles only
    redirect:      { present: false, note: '', doublesOnly: true },
    protect:       { present: false, note: '', doublesOnly: true },
    spreadMove:    { present: false, note: '', doublesOnly: true },
  }

  for (const slot of filled) {
    const stats = Object.fromEntries(slot.pokemon.stats.map(s => [s.stat.name, s.base_stat]))
    const moves = (slot.moves || []).filter(Boolean)
    const name  = slot.pokemon.name

    if (stats.speed >= 100) {
      roles.fastAttacker.present = true
      roles.fastAttacker.note = `${cap(name)} (${stats.speed} Spd)`
    }
    if (stats.attack >= 100) {
      roles.physicalPower.present = true
      roles.physicalPower.note = `${cap(name)} (${stats.attack} Atk)`
    }
    if (stats['special-attack'] >= 100) {
      roles.specialPower.present = true
      roles.specialPower.note = `${cap(name)} (${stats['special-attack']} Sp.Atk)`
    }
    if (stats.hp >= 90 && (stats.defense >= 80 || stats['special-defense'] >= 80)) {
      roles.bulkyWall.present = true
      roles.bulkyWall.note = cap(name)
    }
    if (moves.some(m => PRIORITY_MOVES.has(m))) {
      roles.priorityUser.present = true
      roles.priorityUser.note = cap(name)
    }
    if (moves.some(m => TRICK_ROOM_MOVES.has(m))) {
      roles.trickRoom.present = true
      roles.trickRoom.note = cap(name)
    }
    if (moves.some(m => TAILWIND_MOVES.has(m))) {
      roles.tailwind.present = true
      roles.tailwind.note = cap(name)
    }
    if (moves.some(m => SCREENS_MOVES.has(m))) {
      roles.screens.present = true
      roles.screens.note = cap(name)
    }
    if (moves.some(m => REDIRECT_MOVES.has(m))) {
      roles.redirect.present = true
      roles.redirect.note = cap(name)
    }
    if (moves.some(m => PROTECT_MOVES.has(m))) {
      roles.protect.present = true
      roles.protect.note = cap(name)
    }
    if (moves.some(m => SPREAD_MOVES.has(m))) {
      roles.spreadMove.present = true
      roles.spreadMove.note = cap(name)
    }
  }

  // Filter out doubles-only roles if in singles
  if (!isDoubles) {
    return Object.fromEntries(
      Object.entries(roles).filter(([, v]) => !v.doublesOnly)
    )
  }

  return roles
}

// --- Speed tier breakdown ---

export function analyzeSpeedTiers(team) {
  return team
    .filter(Boolean)
    .map(slot => ({
      name: slot.pokemon.name,
      speed: slot.pokemon.stats.find(s => s.stat.name === 'speed')?.base_stat ?? 0,
      nature: slot.nature,
    }))
    .sort((a, b) => b.speed - a.speed)
}

// --- Offensive coverage (based on selected moves) ---

export function analyzeOffensiveCoverage(team) {
  const filled = team.filter(Boolean)

  // For each of the 18 types, find the best multiplier any team member can hit it with
  const coverage = {}
  for (const defType of allTypes) {
    coverage[defType] = { best: 0, by: null }
  }

  for (const slot of filled) {
    const moves = (slot.moves || []).filter(Boolean)
    for (const move of moves) {
      const moveType = getMoveType(move)
      if (!moveType) continue
      for (const defType of allTypes) {
        const mult = getOffensiveMultiplier(moveType, [defType])
        if (mult > coverage[defType].best) {
          coverage[defType].best = mult
          coverage[defType].by = { pokemon: slot.pokemon.name, move, moveType }
        }
      }
    }
  }

  return allTypes.map(type => ({
    type,
    best: coverage[type].best,
    by: coverage[type].by,
  })).sort((a, b) => b.best - a.best)
}

// --- Type synergy between team members ---

export function analyzeTeamSynergy(team) {
  const filled = team.filter(Boolean)
  if (filled.length < 2) return []

  const pairs = []
  for (let i = 0; i < filled.length; i++) {
    for (let j = i + 1; j < filled.length; j++) {
      const a = filled[i]
      const b = filled[j]

      const aTypes = a.pokemon.types.map(t => t.type.name)
      const bTypes = b.pokemon.types.map(t => t.type.name)

      const aDefChart = getDefensiveChart(aTypes)
      const bDefChart = getDefensiveChart(bTypes)

      // Count how many of A's weaknesses B resists, and vice versa
      const aWeaknesses = allTypes.filter(t => aDefChart[t] >= 2)
      const bWeaknesses = allTypes.filter(t => bDefChart[t] >= 2)

      const bCoversA = aWeaknesses.filter(t => (bDefChart[t] ?? 1) <= 0.5).length
      const aCoversB = bWeaknesses.filter(t => (aDefChart[t] ?? 1) <= 0.5).length

      const sharedWeaknesses = aWeaknesses.filter(t => bDefChart[t] >= 2)

      const score = bCoversA + aCoversB

      pairs.push({
        a: a.pokemon.name,
        b: b.pokemon.name,
        bCoversA,
        aCoversB,
        sharedWeaknesses,
        score,
      })
    }
  }

  return pairs.sort((a, b) => b.score - a.score)
}

// --- Move suggestions based on team coverage gaps ---

export function suggestMoves(slot, teamCoverage) {
  if (!slot) return []
  const moveList = slot.pokemon.moves.map(m => m.move.name)
  const currentMoveTypes = new Set(
    (slot.moves || []).filter(Boolean).map(m => getMoveType(m)).filter(Boolean)
  )

  // Find types the team can't hit super effectively
  const uncovered = teamCoverage
    .filter(c => c.best < 2)
    .map(c => c.type)

  const suggestions = []
  for (const move of moveList) {
    const moveType = getMoveType(move)
    if (!moveType) continue
    if (currentMoveTypes.has(moveType)) continue
    const coversGaps = uncovered.filter(def => getOffensiveMultiplier(moveType, [def]) >= 2)
    if (coversGaps.length > 0) {
      suggestions.push({ move, moveType, coversGaps })
    }
  }

  // Deduplicate by moveType, keep one representative per type
  const seen = new Set()
  return suggestions
    .filter(s => { if (seen.has(s.moveType)) return false; seen.add(s.moveType); return true })
    .sort((a, b) => b.coversGaps.length - a.coversGaps.length)
    .slice(0, 5)
}

// --- Meta threat matchup ---

export function analyzeMetaThreats(team) {
  const filled = team.filter(Boolean)
  if (!filled.length) return []

  const weaknesses = analyzeDefensiveWeaknesses(team)
  // Types where 2+ Pokemon are weak
  const weakTypes = new Set(weaknesses.filter(w => w.threatened >= 2).map(w => w.type))

  return META_THREATS
    .map(threat => {
      const attackTypes = new Set([
        ...threat.types,
        ...threat.keyMoves.map(m => getMoveType(m)).filter(Boolean),
      ])
      const exploits = [...attackTypes].filter(t => weakTypes.has(t))
      return { ...threat, exploits }
    })
    .filter(t => t.exploits.length > 0)
    .sort((a, b) => b.exploits.length - a.exploits.length)
    .slice(0, 8)
}

function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
