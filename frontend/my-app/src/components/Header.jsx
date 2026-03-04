import { FiLogOut, FiRefreshCw } from 'react-icons/fi'

export default function Header({ onRefresh, onLogout, loading }) {
  return (
    <header className="app-header">
      <div>
        <h1>Isomero Library</h1>
        <p>Manage loans, renewals, holds, and collection status.</p>
      </div>
      <div className="header-actions">
        <button onClick={onRefresh} disabled={loading}>
          <FiRefreshCw aria-hidden="true" />
          Refresh
        </button>
        <button onClick={onLogout} className="secondary">
          <FiLogOut aria-hidden="true" />
          Log out
        </button>
      </div>
    </header>
  )
}
