import { FiCornerDownLeft, FiRepeat } from 'react-icons/fi'

export default function TransactionsList({ transactions, onRenew, onReturn }) {
  return (
    <section className="card">
      <h2>My Transactions</h2>
      {transactions.length === 0 ? (
        <p className="muted">No transactions yet.</p>
      ) : (
        <div className="list">
          {transactions.map((tx) => (
            <div key={tx._id} className="list-row">
              <div>
                <div className="label">{tx.bookId?.title}</div>
                <div className="muted">
                  Due: {tx.dueDate ? new Date(tx.dueDate).toLocaleDateString() : '—'} | Status:{' '}
                  {tx.status}
                </div>
                <div className="muted">Renewals: {tx.renewalCount || 0}</div>
              </div>
              <div className="actions">
                {tx.status === 'borrowed' && (
                  <>
                    <button onClick={() => onRenew(tx._id)} className="secondary">
                      <FiRepeat aria-hidden="true" />
                      Renew
                    </button>
                    <button onClick={() => onReturn(tx._id)}>
                      <FiCornerDownLeft aria-hidden="true" />
                      Return
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
