// Common competitive moves with type and category (physical/special/status)
// Used for offensive coverage analysis without requiring per-move API calls

export const MOVE_DATA = {
  // --- Normal ---
  'extreme-speed':   { type: 'normal', cat: 'physical' },
  'facade':          { type: 'normal', cat: 'physical' },
  'quick-attack':    { type: 'normal', cat: 'physical' },
  'hyper-voice':     { type: 'normal', cat: 'special' },
  'boomburst':       { type: 'normal', cat: 'special' },
  'tri-attack':      { type: 'normal', cat: 'special' },
  'fake-out':        { type: 'normal', cat: 'physical' },
  'helping-hand':    { type: 'normal', cat: 'status' },
  'protect':         { type: 'normal', cat: 'status' },
  'detect':          { type: 'fighting', cat: 'status' },
  'follow-me':       { type: 'normal', cat: 'status' },
  'swords-dance':    { type: 'normal', cat: 'status' },
  'belly-drum':      { type: 'normal', cat: 'status' },
  'yawn':            { type: 'normal', cat: 'status' },

  // --- Fire ---
  'flamethrower':    { type: 'fire', cat: 'special' },
  'fire-blast':      { type: 'fire', cat: 'special' },
  'heat-wave':       { type: 'fire', cat: 'special' },
  'overheat':        { type: 'fire', cat: 'special' },
  'fire-spin':       { type: 'fire', cat: 'special' },
  'will-o-wisp':     { type: 'fire', cat: 'status' },
  'flare-blitz':     { type: 'fire', cat: 'physical' },
  'fire-punch':      { type: 'fire', cat: 'physical' },
  'mystical-fire':   { type: 'fire', cat: 'special' },
  'burning-jealousy':{ type: 'fire', cat: 'special' },

  // --- Water ---
  'surf':            { type: 'water', cat: 'special' },
  'hydro-pump':      { type: 'water', cat: 'special' },
  'scald':           { type: 'water', cat: 'special' },
  'muddy-water':     { type: 'water', cat: 'special' },
  'water-spout':     { type: 'water', cat: 'special' },
  'waterfall':       { type: 'water', cat: 'physical' },
  'aqua-jet':        { type: 'water', cat: 'physical' },
  'liquidation':     { type: 'water', cat: 'physical' },
  'flip-turn':       { type: 'water', cat: 'physical' },
  'origin-pulse':    { type: 'water', cat: 'special' },

  // --- Electric ---
  'thunderbolt':     { type: 'electric', cat: 'special' },
  'thunder':         { type: 'electric', cat: 'special' },
  'discharge':       { type: 'electric', cat: 'special' },
  'volt-switch':     { type: 'electric', cat: 'special' },
  'thunder-wave':    { type: 'electric', cat: 'status' },
  'wild-charge':     { type: 'electric', cat: 'physical' },
  'volt-tackle':     { type: 'electric', cat: 'physical' },
  'thunder-punch':   { type: 'electric', cat: 'physical' },
  'rising-voltage':  { type: 'electric', cat: 'special' },

  // --- Grass ---
  'energy-ball':     { type: 'grass', cat: 'special' },
  'leaf-storm':      { type: 'grass', cat: 'special' },
  'giga-drain':      { type: 'grass', cat: 'special' },
  'solar-beam':      { type: 'grass', cat: 'special' },
  'petal-blizzard':  { type: 'grass', cat: 'special' },
  'seed-bomb':       { type: 'grass', cat: 'physical' },
  'power-whip':      { type: 'grass', cat: 'physical' },
  'wood-hammer':     { type: 'grass', cat: 'physical' },
  'grassy-glide':    { type: 'grass', cat: 'physical' },
  'spore':           { type: 'grass', cat: 'status' },
  'sleep-powder':    { type: 'grass', cat: 'status' },
  'rage-powder':     { type: 'bug',   cat: 'status' },

  // --- Ice ---
  'ice-beam':        { type: 'ice', cat: 'special' },
  'blizzard':        { type: 'ice', cat: 'special' },
  'freeze-dry':      { type: 'ice', cat: 'special' },
  'ice-punch':       { type: 'ice', cat: 'physical' },
  'ice-shard':       { type: 'ice', cat: 'physical' },
  'icicle-crash':    { type: 'ice', cat: 'physical' },
  'icicle-spear':    { type: 'ice', cat: 'physical' },
  'glacial-lance':   { type: 'ice', cat: 'physical' },
  'aurora-veil':     { type: 'ice', cat: 'status' },

  // --- Fighting ---
  'close-combat':    { type: 'fighting', cat: 'physical' },
  'superpower':      { type: 'fighting', cat: 'physical' },
  'drain-punch':     { type: 'fighting', cat: 'physical' },
  'mach-punch':      { type: 'fighting', cat: 'physical' },
  'hammer-arm':      { type: 'fighting', cat: 'physical' },
  'focus-blast':     { type: 'fighting', cat: 'special' },
  'aura-sphere':     { type: 'fighting', cat: 'special' },
  'sacred-sword':    { type: 'fighting', cat: 'physical' },
  'dynamic-punch':   { type: 'fighting', cat: 'physical' },

  // --- Poison ---
  'sludge-bomb':     { type: 'poison', cat: 'special' },
  'sludge-wave':     { type: 'poison', cat: 'special' },
  'gunk-shot':       { type: 'poison', cat: 'physical' },
  'poison-jab':      { type: 'poison', cat: 'physical' },
  'acid-spray':      { type: 'poison', cat: 'special' },
  'toxic':           { type: 'poison', cat: 'status' },

  // --- Ground ---
  'earthquake':      { type: 'ground', cat: 'physical' },
  'high-horsepower': { type: 'ground', cat: 'physical' },
  'earth-power':     { type: 'ground', cat: 'special' },
  'stomping-tantrum':{ type: 'ground', cat: 'physical' },
  'bulldoze':        { type: 'ground', cat: 'physical' },
  'shore-up':        { type: 'ground', cat: 'status' },

  // --- Flying ---
  'brave-bird':      { type: 'flying', cat: 'physical' },
  'aerial-ace':      { type: 'flying', cat: 'physical' },
  'acrobatics':      { type: 'flying', cat: 'physical' },
  'air-slash':       { type: 'flying', cat: 'special' },
  'hurricane':       { type: 'flying', cat: 'special' },
  'tailwind':        { type: 'flying', cat: 'status' },
  'sky-attack':      { type: 'flying', cat: 'physical' },

  // --- Psychic ---
  'psychic':         { type: 'psychic', cat: 'special' },
  'psyshock':        { type: 'psychic', cat: 'special' },
  'psycho-cut':      { type: 'psychic', cat: 'physical' },
  'zen-headbutt':    { type: 'psychic', cat: 'physical' },
  'expanding-force': { type: 'psychic', cat: 'special' },
  'reflect':         { type: 'psychic', cat: 'status' },
  'light-screen':    { type: 'psychic', cat: 'status' },
  'trick-room':      { type: 'psychic', cat: 'status' },
  'calm-mind':       { type: 'psychic', cat: 'status' },
  'psych-up':        { type: 'normal',  cat: 'status' },

  // --- Bug ---
  'bug-buzz':        { type: 'bug', cat: 'special' },
  'u-turn':          { type: 'bug', cat: 'physical' },
  'x-scissor':       { type: 'bug', cat: 'physical' },
  'first-impression':{ type: 'bug', cat: 'physical' },
  'leech-life':      { type: 'bug', cat: 'physical' },
  'lunge':           { type: 'bug', cat: 'physical' },
  'pollen-puff':     { type: 'bug', cat: 'special' },
  'quiver-dance':    { type: 'bug', cat: 'status' },

  // --- Rock ---
  'rock-slide':      { type: 'rock', cat: 'physical' },
  'stone-edge':      { type: 'rock', cat: 'physical' },
  'accelerock':      { type: 'rock', cat: 'physical' },
  'head-smash':      { type: 'rock', cat: 'physical' },
  'power-gem':       { type: 'rock', cat: 'special' },
  'wide-guard':      { type: 'rock', cat: 'status' },

  // --- Ghost ---
  'shadow-ball':     { type: 'ghost', cat: 'special' },
  'shadow-sneak':    { type: 'ghost', cat: 'physical' },
  'shadow-claw':     { type: 'ghost', cat: 'physical' },
  'hex':             { type: 'ghost', cat: 'special' },
  'poltergeist':     { type: 'ghost', cat: 'physical' },
  'astral-barrage':  { type: 'ghost', cat: 'special' },
  'spirit-shackle':  { type: 'ghost', cat: 'physical' },

  // --- Dragon ---
  'dragon-claw':     { type: 'dragon', cat: 'physical' },
  'outrage':         { type: 'dragon', cat: 'physical' },
  'dragon-pulse':    { type: 'dragon', cat: 'special' },
  'draco-meteor':    { type: 'dragon', cat: 'special' },
  'breaking-swipe':  { type: 'dragon', cat: 'physical' },
  'dragon-dance':    { type: 'dragon', cat: 'status' },
  'dragon-darts':    { type: 'dragon', cat: 'physical' },
  'eternabeam':      { type: 'dragon', cat: 'special' },
  'clanging-scales': { type: 'dragon', cat: 'special' },

  // --- Dark ---
  'knock-off':       { type: 'dark', cat: 'physical' },
  'sucker-punch':    { type: 'dark', cat: 'physical' },
  'crunch':          { type: 'dark', cat: 'physical' },
  'dark-pulse':      { type: 'dark', cat: 'special' },
  'foul-play':       { type: 'dark', cat: 'physical' },
  'throat-chop':     { type: 'dark', cat: 'physical' },
  'nasty-plot':      { type: 'dark', cat: 'status' },

  // --- Steel ---
  'iron-head':       { type: 'steel', cat: 'physical' },
  'bullet-punch':    { type: 'steel', cat: 'physical' },
  'flash-cannon':    { type: 'steel', cat: 'special' },
  'steel-beam':      { type: 'steel', cat: 'special' },
  'meteor-mash':     { type: 'steel', cat: 'physical' },
  'heavy-slam':      { type: 'steel', cat: 'physical' },
  'smart-strike':    { type: 'steel', cat: 'physical' },
  'sunsteel-strike': { type: 'steel', cat: 'physical' },
  'steel-wing':      { type: 'steel', cat: 'physical' },

  // --- Fairy ---
  'moonblast':       { type: 'fairy', cat: 'special' },
  'dazzling-gleam':  { type: 'fairy', cat: 'special' },
  'play-rough':      { type: 'fairy', cat: 'physical' },
  'charm':           { type: 'fairy', cat: 'status' },
  'misty-explosion': { type: 'fairy', cat: 'special' },
  'spirit-break':    { type: 'fairy', cat: 'physical' },
  'strange-steam':   { type: 'fairy', cat: 'special' },
  'baby-doll-eyes':  { type: 'fairy', cat: 'status' },
  'sparkling-aria':  { type: 'fairy', cat: 'special' },
}

// Look up the type of a move — returns null if unknown
export function getMoveType(moveName) {
  return MOVE_DATA[moveName]?.type ?? null
}

export function getMoveCategory(moveName) {
  return MOVE_DATA[moveName]?.cat ?? null
}
