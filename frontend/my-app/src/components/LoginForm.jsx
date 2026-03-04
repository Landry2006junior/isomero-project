export default function LoginForm({ form, onChange, onSubmit, error, onSwitchToRegister }) {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Isomero Library</h1>
        <p>Sign in to manage loans, renewals, and holds.</p>
      </header>
      <form className="card" onSubmit={onSubmit}>
        <h2>Login</h2>
        {error && <div className="error">{error}</div>}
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
        <button type="submit">Sign in</button>
        <button type="button" className="secondary" onClick={onSwitchToRegister}>
          Create an account
        </button>
      </form>
    </div>
  )
}
