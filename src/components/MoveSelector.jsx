import { useState, useRef, useEffect } from 'react'

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ') : ''
}

export default function MoveSelector({ value, moveList, onChange, placeholder = 'Search move...' }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const filtered = query.trim().length > 0
    ? moveList.filter(m =>
        m.replace(/-/g, ' ').includes(query.toLowerCase().trim().replace(/-/g, ' '))
      ).slice(0, 40)
    : []

  const noResults = query.trim().length > 0 && filtered.length === 0

  function select(move) {
    onChange(move)
    setQuery('')
    setOpen(false)
  }

  function saveManual() {
    if (!query.trim()) return
    // Store as lowercase-hyphenated to stay consistent with PokeAPI format
    const manual = query.trim().toLowerCase().replace(/\s+/g, '-')
    onChange(manual)
    setQuery('')
    setOpen(false)
  }

  function clear(e) {
    e.stopPropagation()
    onChange(null)
    setQuery('')
  }

  useEffect(() => {
    function handler(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={containerRef} className="relative">
      {value && !open ? (
        <div className="flex items-center justify-between bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5">
          <span className="text-sm text-white">{capitalize(value)}</span>
          <div className="flex gap-2">
            <button
              onClick={() => { setOpen(true); setQuery('') }}
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              change
            </button>
            <button onClick={clear} className="text-xs text-red-400 hover:text-red-300 transition-colors">✕</button>
          </div>
        </div>
      ) : (
        <input
          autoFocus={open}
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder={value ? capitalize(value) : placeholder}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
        />
      )}

      {open && filtered.length > 0 && (
        <ul className="absolute z-20 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl max-h-48 overflow-y-auto">
          {filtered.map(move => (
            <li key={move}>
              <button
                onMouseDown={() => select(move)}
                className="w-full text-left px-3 py-2 text-sm text-gray-200 hover:bg-indigo-600 hover:text-white transition-colors"
              >
                {capitalize(move)}
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && noResults && (
        <div className="absolute z-20 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl">
          <p className="px-3 py-2 text-xs text-gray-500">
            Not in PokeAPI — may be a Champions-specific move.
          </p>
          <button
            onMouseDown={saveManual}
            className="w-full text-left px-3 py-2 text-sm text-indigo-300 hover:bg-indigo-600 hover:text-white transition-colors border-t border-gray-700"
          >
            Add "{query.trim()}" manually
          </button>
        </div>
      )}
    </div>
  )
}
