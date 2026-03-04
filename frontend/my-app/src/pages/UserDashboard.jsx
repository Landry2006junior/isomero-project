import { FiBookmark, FiRefreshCw } from 'react-icons/fi'
import Header from '../components/Header'
import MembershipCard from '../components/MembershipCard'
import BookGrid from '../components/BookGrid'
import TransactionsList from '../components/TransactionsList'
import HoldsList from '../components/HoldsList'

export default function UserDashboard({
  user,
  books,
  transactions,
  holds,
  loading,
  onRefresh,
  onLogout,
  onBorrow,
  onHold,
  onToggleLike,
  onRenew,
  onReturn,
  onCancelHold,
  onPickupHold,
}) {
  const sampleBooks = [
    { id: 's1', title: 'Sample: The Library Guide', author: 'Test Author' },
    { id: 's2', title: 'Sample: React for Readers', author: 'Demo Writer' },
    { id: 's3', title: 'Sample: MongoDB Tales', author: 'Backend Team' },
  ]

  return (
    <div className="app">
      <Header onRefresh={onRefresh} onLogout={onLogout} loading={loading} />

      <section id="overview" className="hero">
        <div>
          <h2>Welcome back, {user?.FirstName}</h2>
          <p>Browse the catalog, manage loans, and keep your holds moving.</p>
        </div>
        <div className="hero-actions">
          <button onClick={onRefresh} disabled={loading}>
            <FiRefreshCw aria-hidden="true" />
            Refresh
          </button>
          <a className="button-link secondary" href="#catalog">
            <FiBookmark aria-hidden="true" />
            Browse catalog
          </a>
        </div>
      </section>

      <section id="profile">
        <MembershipCard user={user} />
      </section>

      <section id="catalog">
        <BookGrid books={books} user={user} onBorrow={onBorrow} onHold={onHold} onToggleLike={onToggleLike} />
        {books.length === 0 && (
          <div className="card subtle-card">
            <h3>Sample books (UI preview)</h3>
            <p className="muted">
              No books were returned from the backend. These are placeholder items for UI testing.
            </p>
            <div className="list">
              {sampleBooks.map((item) => (
                <div key={item.id} className="list-row">
                  <div>
                    <div className="label">{item.title}</div>
                    <div className="muted">{item.author}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section id="loans">
        <TransactionsList transactions={transactions} onRenew={onRenew} onReturn={onReturn} />
      </section>

      <section id="holds">
        <HoldsList holds={holds} onCancel={onCancelHold} onPickup={onPickupHold} />
      </section>
    </div>
  )
}
