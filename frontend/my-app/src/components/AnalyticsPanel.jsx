import { FiBarChart2 } from 'react-icons/fi'

const AnalyticsList = ({ title, items }) => (
  <div className="analytics-card">
    <h3>{title}</h3>
    {items.length === 0 ? (
      <p className="muted">No likes yet.</p>
    ) : (
      <div className="list">
        {items.map((item) => (
          <div key={item._id || 'unknown'} className="list-row">
            <div className="label">{item._id || 'Unspecified'}</div>
            <div className="metric">{item.likes}</div>
          </div>
        ))}
      </div>
    )}
  </div>
)

export default function AnalyticsPanel({ analytics }) {
  return (
    <div className="card">
      <div className="analytics-header">
        <FiBarChart2 aria-hidden="true" />
        <h2>Analytics</h2>
      </div>
      <div className="analytics-grid">
        <AnalyticsList title="Most liked genres" items={analytics?.topGenres || []} />
        <AnalyticsList title="Most liked types" items={analytics?.topTypes || []} />
      </div>
    </div>
  )
}
