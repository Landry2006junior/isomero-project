import { useState } from 'react'
import { FiDownload, FiSearch } from 'react-icons/fi'

const mapToImportPayload = (item) => ({
  title: item.title,
  ISBN: item.ISBN,
  genre: item.genre,
  type: item.type,
  publishedYear: item.publishedYear,
  publisher: item.publisher,
  edition: item.edition,
  language: item.language,
  pageCount: item.pageCount,
  coverImageUrl: item.coverImageUrl,
  source: item.source,
})

export default function ImportBooksPanel({ authors, onSearch, onImport }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState({ openLibrary: [], googleBooks: [] })
  const [selected, setSelected] = useState([])

  const handleSearch = async (event) => {
    event.preventDefault()
    const data = await onSearch(query)
    setResults(data)
    setSelected([])
  }

  const toggleSelect = (item) => {
    setSelected((prev) => {
      const exists = prev.find((entry) => entry.sourceId === item.sourceId)
      if (exists) {
        return prev.filter((entry) => entry.sourceId !== item.sourceId)
      }
      return [...prev, item]
    })
  }

  const handleImport = async () => {
    if (!selected.length) return
    const authorId = authors[0]?._id
    if (!authorId) return
    const payload = selected.map((item) => ({
      ...mapToImportPayload(item),
      author: authorId,
    }))
    await onImport(payload)
    setSelected([])
  }

  const renderList = (items, label) => (
    <div className="import-list">
      <h3>{label}</h3>
      {items.length === 0 ? (
        <p className="muted">No results yet.</p>
      ) : (
        items.map((item) => {
          const selectedItem = selected.some((entry) => entry.sourceId === item.sourceId)
          return (
            <button
              key={item.sourceId}
              type="button"
              className={`import-row ${selectedItem ? 'active' : ''}`}
              onClick={() => toggleSelect(item)}
            >
              <div>
                <div className="label">{item.title}</div>
                <div className="muted">{item.authorName}</div>
              </div>
              <span className="chip">{item.source}</span>
            </button>
          )
        })
      )}
    </div>
  )

  return (
    <section className="card">
      <div className="import-header">
        <div>
          <h2>Import Books</h2>
          <p className="muted">Search Open Library + Google Books and import into your catalog.</p>
        </div>
        <button onClick={handleImport} disabled={!selected.length}>
          <FiDownload aria-hidden="true" />
          Import {selected.length || ''}
        </button>
      </div>
      <form className="import-form" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search for books"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit">
          <FiSearch aria-hidden="true" />
          Search
        </button>
      </form>
      <div className="import-grid">
        {renderList(results.openLibrary || [], 'Open Library')}
        {renderList(results.googleBooks || [], 'Google Books')}
      </div>
      {!authors?.length && (
        <p className="muted">
          Add an author first to import books. Imports will attach to the first available author.
        </p>
      )}
    </section>
  )
}
