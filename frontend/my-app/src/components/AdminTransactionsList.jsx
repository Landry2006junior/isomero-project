export default function AdminTransactionsList({ transactions }) {
  return (
    <section className="card">
      <h2>Borrowed Books</h2>
      {transactions.length === 0 ? (
        <p className="muted">No transactions found.</p>
      ) : (
        <div className="list">
          {transactions.map((tx) => (
            <div key={tx._id} className="list-row">
              <div>
                <div className="label">{tx.bookId?.title}</div>
                <div className="muted">
                  Borrower: {tx.userId?.FirstName} {tx.userId?.LastName}
                </div>
                <div className="muted">
                  Due: {tx.dueDate ? new Date(tx.dueDate).toLocaleDateString() : '—'} | Status: {tx.status}
                </div>
              </div>
              <div className="admin-metrics">
                <div className="metric">
                  <div className="label">Amount Paid</div>
                  <div>${Number(tx.amountPaid || 0).toFixed(2)}</div>
                </div>
                <div className="metric">
                  <div className="label">Renewals</div>
                  <div>{tx.renewalCount || 0}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
