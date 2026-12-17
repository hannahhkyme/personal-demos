import { NavLink, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import WorkOrders from './pages/WorkOrders.jsx'
import WorkOrderDetail from './pages/WorkOrderDetail.jsx'
import NewRequest from './pages/NewRequest.jsx'
import Technicians from './pages/Technicians.jsx'
import { resetDemoData } from './lib/store.js'
import pkg from '../package.json'

const ISSUES_URL = 'https://github.com/COG-GTM/facilities-workorders/issues/new'

export default function App() {
  function handleReset() {
    if (confirm('Reset all work orders to the demo data? Your changes in this browser will be lost.')) {
      resetDemoData()
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <img src="/favicon.svg" alt="" width="22" height="22" />
          <span>Facilities Work Orders</span>
          <span className="brand-org">Northwind Properties</span>
        </div>
        <nav className="nav">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/work-orders">Work orders</NavLink>
          <NavLink to="/technicians">Technicians</NavLink>
        </nav>
        <NavLink to="/new" className="btn btn-primary">New request</NavLink>
      </header>

      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/work-orders" element={<WorkOrders />} />
          <Route path="/work-orders/:id" element={<WorkOrderDetail />} />
          <Route path="/new" element={<NewRequest />} />
          <Route path="/technicians" element={<Technicians />} />
          <Route path="*" element={<p className="muted">Page not found.</p>} />
        </Routes>
      </main>

      <footer className="footer">
        <span>v{pkg.version} · Maintained by Facilities IT</span>
        <a href={ISSUES_URL} target="_blank" rel="noreferrer">Report a bug or request a change</a>
        <button className="link-button" onClick={handleReset}>Reset demo data</button>
      </footer>
    </div>
  )
}
