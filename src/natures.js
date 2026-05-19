export const natures = [
  { name: 'adamant', up: 'attack',         down: 'special-attack' },
  { name: 'bashful', up: null,              down: null },
  { name: 'bold',    up: 'defense',         down: 'attack' },
  { name: 'brave',   up: 'attack',          down: 'speed' },
  { name: 'calm',    up: 'special-defense', down: 'attack' },
  { name: 'careful', up: 'special-defense', down: 'special-attack' },
  { name: 'docile',  up: null,              down: null },
  { name: 'gentle',  up: 'special-defense', down: 'defense' },
  { name: 'hardy',   up: null,              down: null },
  { name: 'hasty',   up: 'speed',           down: 'defense' },
  { name: 'impish',  up: 'defense',         down: 'special-attack' },
  { name: 'jolly',   up: 'speed',           down: 'special-attack' },
  { name: 'lax',     up: 'defense',         down: 'special-defense' },
  { name: 'lonely',  up: 'attack',          down: 'defense' },
  { name: 'mild',    up: 'special-attack',  down: 'defense' },
  { name: 'modest',  up: 'special-attack',  down: 'attack' },
  { name: 'naive',   up: 'speed',           down: 'special-defense' },
  { name: 'naughty', up: 'attack',          down: 'special-defense' },
  { name: 'quiet',   up: 'special-attack',  down: 'speed' },
  { name: 'quirky',  up: null,              down: null },
  { name: 'rash',    up: 'special-attack',  down: 'special-defense' },
  { name: 'relaxed', up: 'defense',         down: 'speed' },
  { name: 'sassy',   up: 'special-defense', down: 'speed' },
  { name: 'serious', up: null,              down: null },
  { name: 'timid',   up: 'speed',           down: 'attack' },
]

const statLabels = {
  'attack': 'Atk', 'defense': 'Def',
  'special-attack': 'Sp.Atk', 'special-defense': 'Sp.Def', 'speed': 'Spd',
}

export function natureLabel(nature) {
  if (!nature.up) return capitalize(nature.name) + ' (neutral)'
  return `${capitalize(nature.name)} (+${statLabels[nature.up]} / -${statLabels[nature.down]})`
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
