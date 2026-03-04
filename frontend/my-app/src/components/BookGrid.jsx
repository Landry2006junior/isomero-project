import { FiAlertTriangle, FiBookmark, FiCheckCircle, FiHeart, FiTool } from 'react-icons/fi'

export default function BookGrid({
  books,
  user,
  onBorrow,
  onHold,
  onMarkLost,
  onMarkDamaged,
  onToggleLike,
}) {
  const isLiked = (book) => book.likedBy?.some((id) => id.toString() === user?._id)

  return (
    <section className="card">
      <h2>Catalog</h2>
      <div className="book-grid">
        {books.map((book) => (
          <article key={book._id} className="book-card">
            {book.coverImageUrl && <img src={book.coverImageUrl} alt={book.title} />}
            <div className="book-info">
              <h3>{book.title}</h3>
              <p className="muted">{book.author?.name}</p>
              <div className="meta">
                <span>{book.publisher || 'Unknown publisher'}</span>
                <span>{book.edition || '—'} edition</span>
                <span>{book.language || '—'}</span>
                <span>{book.pageCount ? `${book.pageCount} pages` : '— pages'}</span>
              </div>
              <div className="status">
                Status:{' '}
                <strong>{book.status || (book.available ? 'available' : 'borrowed')}</strong>
              </div>
            </div>
            <div className="actions">
              {book.status === 'available' && (
                <button onClick={() => onBorrow(book._id)}>
                  <FiCheckCircle aria-hidden="true" />
                  Borrow
                </button>
              )}
              {book.status !== 'available' && !['lost', 'damaged'].includes(book.status) && (
                <button onClick={() => onHold(book._id)} className="secondary">
                  <FiBookmark aria-hidden="true" />
                  Place hold
                </button>
              )}
              <button onClick={() => onToggleLike(book)} className="secondary">
                <FiHeart aria-hidden="true" />
                {isLiked(book) ? 'Liked' : 'Like'} ({book.likeCount || 0})
              </button>
              {user?.role === 'admin' && (
                <>
                  <button onClick={() => onMarkLost(book._id)} className="danger">
                    <FiAlertTriangle aria-hidden="true" />
                    Mark lost
                  </button>
                  <button onClick={() => onMarkDamaged(book._id)} className="danger secondary">
                    <FiTool aria-hidden="true" />
                    Mark damaged
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
