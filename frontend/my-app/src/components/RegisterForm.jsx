export default function RegisterForm({ form, onChange, onSubmit, error, onSwitchToLogin }) {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Create account</h1>
        <p>Join Isomero Library to borrow, renew, and place holds.</p>
      </header>
      <form className="card" onSubmit={onSubmit}>
        <h2>Register</h2>
        {error && <div className="error">{error}</div>}
        <label>
          First name
          <input
            type="text"
            value={form.FirstName}
            onChange={(e) => onChange({ ...form, FirstName: e.target.value })}
            required
          />
        </label>
        <label>
          Last name
          <input
            type="text"
            value={form.LastName}
            onChange={(e) => onChange({ ...form, LastName: e.target.value })}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.Email}
            onChange={(e) => onChange({ ...form, Email: e.target.value })}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(e) => onChange({ ...form, password: e.target.value })}
            required
          />
        </label>
        <button type="submit">Create account</button>
        <button type="button" className="secondary" onClick={onSwitchToLogin}>
          I already have an account
        </button>
      </form>
    </div>
  )
}
