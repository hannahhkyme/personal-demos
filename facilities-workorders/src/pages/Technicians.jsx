import { Link } from 'react-router-dom'
import { useWorkOrders } from '../lib/store.js'
import { TECHNICIANS } from '../data/seed.js'

export default function Technicians() {
  const workOrders = useWorkOrders()

  return (
    <>
      <div className="page-header">
        <h1>Technicians</h1>
        <p className="muted">Current workload across all buildings</p>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Trade</th><th>Phone</th><th className="num">Active</th><th className="num">Completed</th></tr>
          </thead>
          <tbody>
            {TECHNICIANS.map(t => {
              const mine = workOrders.filter(w => w.assignee === t.id)
              const active = mine.filter(w => w.status !== 'Completed').length
              return (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  <td>{t.trade}</td>
                  <td className="mono">{t.phone}</td>
                  <td className="num mono">{active}</td>
                  <td className="num mono">{mine.length - active}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="muted small">Need to reassign work? Open the <Link to="/work-orders?status=open">open work orders</Link> and change the assignee.</p>
    </>
  )
}
