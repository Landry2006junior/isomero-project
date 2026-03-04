import { FiAlertTriangle, FiRefreshCw, FiShield } from 'react-icons/fi'
import Header from '../components/Header'
import MembershipCard from '../components/MembershipCard'
import BookGrid from '../components/BookGrid'
import AdminTransactionsList from '../components/AdminTransactionsList'
import HoldsList from '../components/HoldsList'
import AnalyticsPanel from '../components/AnalyticsPanel'
import ImportBooksPanel from '../components/ImportBooksPanel'

export default function AdminDashboard({
  user,
  books,
  transactions,
  holds,
  authors,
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
  onMarkLost,
  onMarkDamaged,
  analytics,
  onImportSearch,
  onImportBooks,
}) {
  return (
    <div className="app">
      <Header onRefresh={onRefresh} onLogout={onLogout} loading={loading} />

      <section id="overview" className="hero admin-hero">
        <div>
          <div className="badge">
            <FiShield aria-hidden="true" />
            Admin access
          </div>
          <h2>Library control center</h2>
          <p>Manage catalog status, monitor holds, and keep the collection healthy.</p>
        </div>
        <div className="hero-actions">
          <button onClick={onRefresh} disabled={loading}>
            <FiRefreshCw aria-hidden="true" />
            Refresh
          </button>
          <a className="button-link danger" href="#admin">
            <FiAlertTriangle aria-hidden="true" />
            Review flagged
          </a>
        </div>
      </section>

      <section id="profile">
        <MembershipCard user={user} />
      </section>

      <section id="catalog">
        <BookGrid
          books={books}
          user={user}
          onBorrow={onBorrow}
          onHold={onHold}
          onToggleLike={onToggleLike}
          onMarkLost={onMarkLost}
          onMarkDamaged={onMarkDamaged}
        />
      </section>

      <section id="loans">
        <AdminTransactionsList transactions={transactions} />
      </section>

      <section id="holds">
        <HoldsList holds={holds} onCancel={onCancelHold} onPickup={onPickupHold} />
      </section>

      <section id="admin">
        <AnalyticsPanel analytics={analytics} />
      </section>

      <section id="import">
        <ImportBooksPanel authors={authors} onSearch={onImportSearch} onImport={onImportBooks} />
      </section>

      <section className="card admin-card">
        <h2>Admin Tools</h2>
        <p className="muted">
          Use the catalog actions above to mark items lost or damaged. Holds and renewals
          reflect role-based policies.
        </p>
      </section>
    </div>
  )
}
