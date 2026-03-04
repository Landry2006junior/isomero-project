import { FiCheck, FiX } from 'react-icons/fi'

export default function HoldsList({ holds, onCancel, onPickup }) {
  return (
    <section className="card">
      <h2>My Holds</h2>
      {holds.length === 0 ? (
        <p className="muted">No holds placed.</p>
      ) : (
        <div className="list">
          {holds.map((hold) => (
            <div key={hold._id} className="list-row">
              <div>
                <div className="label">{hold.bookId?.title}</div>
                <div className="muted">Status: {hold.status}</div>
                <div className="muted">
                  Requested: {hold.requestedAt ? new Date(hold.requestedAt).toLocaleDateString() : '—'}
                </div>
              </div>
              <div className="actions">
                {hold.status === 'ready' && (
                  <button onClick={() => onPickup(hold._id)}>
                    <FiCheck aria-hidden="true" />
                    Pick up
                  </button>
                )}
                {['queued', 'ready'].includes(hold.status) && (
                  <button onClick={() => onCancel(hold._id)} className="secondary">
                    <FiX aria-hidden="true" />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
