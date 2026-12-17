import { Link } from 'react-router-dom'
import { useWorkOrders } from '../lib/store.js'
import { BUILDINGS } from '../data/seed.js'
import { isOverdue, parseLegacyDate } from '../lib/utils.js'
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx'

export default function Dashboard() {
  const workOrders = useWorkOrders()
  const open = workOrders.filter(w => w.status !== 'Completed')
  const overdue = workOrders.filter(isOverdue)
  const urgent = open.filter(w => w.priority === 'Urgent')
  const weekAgo = Date.now() - 7 * 864e5
  const completedThisWeek = workOrders.filter(
    w => w.status === 'Completed' && w.activity.some(a => a.text === 'Marked completed' && Date.parse(a.at) > weekAgo),
  )

  const attention = open
    .filter(w => w.priority === 'Urgent' || w.priority === 'High')
    .sort((a, b) => parseLegacyDate(a.dueDate) - parseLegacyDate(b.dueDate))
    .slice(0, 6)

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p className="muted">All buildings · {workOrders.length} work orders on file</p>
      </div>

      <section className="stats">
        <Stat label="Open" value={open.length} to="/work-orders?status=open" />
        <Stat label="Overdue" value={overdue.length} to="/work-orders?overdue=1" tone="danger" />
        <Stat label="Urgent" value={urgent.length} to="/work-orders?status=open&priority=Urgent" tone="warning" />
        <Stat label="Completed this week" value={completedThisWeek.length} to="/work-orders?status=Completed" />
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <h2>Needs attention</h2>
            <Link to="/work-orders?status=open">View all</Link>
          </div>
          <table className="table">
            <tbody>
              {attention.map(w => (
                <tr key={w.id}>
                  <td className="mono"><Link to={`/work-orders/${w.id}`}>{w.id}</Link></td>
                  <td>{w.title}</td>
                  <td><PriorityBadge priority={w.priority} /></td>
                  <td><StatusBadge status={w.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card">
          <div className="card-header"><h2>Open by building</h2></div>
          <table className="table">
            <thead>
              <tr><th>Building</th><th className="num">Open</th><th className="num">Urgent</th></tr>
            </thead>
            <tbody>
              {BUILDINGS.map(b => (
                <tr key={b.id}>
                  <td><Link to={`/work-orders?status=open&building=${b.id}`}>{b.name}</Link></td>
                  <td className="num mono">{open.filter(w => w.building === b.id).length}</td>
                  <td className="num mono">{urgent.filter(w => w.building === b.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  )
}

function Stat({ label, value, to, tone }) {
  return (
    <Link to={to} className={`stat ${tone ? `stat-${tone}` : ''}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </Link>
  )
}
