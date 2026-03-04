export default function MembershipCard({ user }) {
  if (!user) return null

  return (
    <section className="card">
      <h2>Membership</h2>
      <div className="grid">
        <div>
          <div className="label">Name</div>
          <div>
            {user.FirstName} {user.LastName}
          </div>
        </div>
        <div>
          <div className="label">Card Number</div>
          <div>{user.membership?.cardNumber || '—'}</div>
        </div>
        <div>
          <div className="label">Status</div>
          <div>{user.membership?.status || '—'}</div>
        </div>
        <div>
          <div className="label">Expires</div>
          <div>
            {user.membership?.expiresAt
              ? new Date(user.membership.expiresAt).toLocaleDateString()
              : '—'}
          </div>
        </div>
        <div>
          <div className="label">Role</div>
          <div>{user.role}</div>
        </div>
      </div>
    </section>
  )
}
