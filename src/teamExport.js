function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ') : ''
}

function capMove(s) {
  return s ? s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : ''
}

export function toShowdown(team) {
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

export function toAIPrompt(team, format) {
  const filled = team.filter(Boolean)
  const teamText = filled.map((slot, i) => {
    const { pokemon, ability, nature, item, moves } = slot
    const name = capitalize(pokemon.name)
    const moveList = moves.filter(Boolean).map(capMove).join(', ') || 'No moves set'
    return `${i + 1}. ${name}${item ? ` @ ${item}` : ''}\n   Ability: ${capitalize(ability)} | Nature: ${capitalize(nature)}\n   Moves: ${moveList}`
  }).join('\n\n')
  return `I'm building a Pokemon Champions ${format} team and would like feedback. Here's my current roster:\n\n${teamText}\n\nCan you analyze this team's strengths and weaknesses, and suggest improvements for competitive play?`
}
