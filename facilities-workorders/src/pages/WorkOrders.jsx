import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useWorkOrders } from '../lib/store.js'
import { BUILDINGS, PRIORITIES, STATUSES, TECHNICIANS } from '../data/seed.js'
import { compareBy, downloadFile, isOverdue, matchesSearch, toCSV } from '../lib/utils.js'
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx'

const PAGE_SIZE = 15

const COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Title' },
  { key: 'building', label: 'Building' },
  { key: 'priority', label: 'Priority' },
  { key: 'status', label: 'Status' },
  { key: 'assignee', label: 'Assignee' },
  { key: 'dueDate', label: 'Due' },
]

const CSV_COLUMNS = [
  { label: 'ID', value: w => w.id },
  { label: 'Title', value: w => w.title },
  { label: 'Building', value: w => w.building },
  { label: 'Location', value: w => w.location },
  { label: 'Category', value: w => w.category },
  { label: 'Priority', value: w => w.priority },
  { label: 'Status', value: w => w.status },
  { label: 'Assignee', value: w => techName(w.assignee) },
  { label: 'Requester', value: w => w.requester },
  { label: 'Due', value: w => w.dueDate },
]

function techName(id) {
  return TECHNICIANS.find(t => t.id === id)?.name ?? ''
}

export default function WorkOrders() {
  const workOrders = useWorkOrders()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const status = params.get('status') ?? ''
  const priority = params.get('priority') ?? ''
  const building = params.get('building') ?? ''
  const overdueOnly = params.get('overdue') === '1'
  const sort = params.get('sort') ?? 'id'
  const dir = params.get('dir') ?? 'desc'
  const page = Number(params.get('page') ?? 1)

  function setParam(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next, { replace: true })
  }

  function toggleSort(key) {
    const next = new URLSearchParams(params)
    next.set('sort', key)
    next.set('dir', sort === key && dir === 'asc' ? 'desc' : 'asc')
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const rows = workOrders.filter(w =>
      matchesSearch(w, q) &&
      (!status || (status === 'open' ? w.status !== 'Completed' : w.status === status)) &&
      (!priority || w.priority === priority) &&
      (!building || w.building === building) &&
      (!overdueOnly || isOverdue(w)),
    )
    rows.sort(compareBy(sort))
    if (dir === 'desc') rows.reverse()
    return rows
  }, [workOrders, q, status, priority, building, overdueOnly, sort, dir])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function exportCSV() {
    downloadFile(`work-orders-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(filtered, CSV_COLUMNS))
  }

  return (
    <>
      <div className="page-header row">
        <div>
          <h1>Work orders</h1>
          <p className="muted">{filtered.length} matching</p>
        </div>
        <button className="btn" onClick={exportCSV}>Export CSV</button>
      </div>

      <div className="filters">
        <input
          type="search"
          placeholder="Search ID, title, location, requester"
          value={q}
          onChange={e => setParam('q', e.target.value)}
        />
        <select value={status} onChange={e => setParam('status', e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          <option value="open">Open (not completed)</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={priority} onChange={e => setParam('priority', e.target.value)} aria-label="Priority">
          <option value="">All priorities</option>
          {PRIORITIES.map(p => <option key={p}>{p}</option>)}
        </select>
        <select value={building} onChange={e => setParam('building', e.target.value)} aria-label="Building">
          <option value="">All buildings</option>
          {BUILDINGS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <label className="checkbox">
          <input type="checkbox" checked={overdueOnly} onChange={e => setParam('overdue', e.target.checked ? '1' : '')} />
          Overdue only
        </label>
      </div>

      <div className="card">
        <table className="table table-hover">
          <thead>
            <tr>
              {COLUMNS.map(c => (
                <th key={c.key}>
                  <button className="th-sort" onClick={() => toggleSort(c.key)}>
                    {c.label}{sort === c.key ? (dir === 'asc' ? ' ▲' : ' ▼') : ''}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map(w => (
              <tr key={w.id}>
                <td className="mono"><Link to={`/work-orders/${w.id}`}>{w.id}</Link></td>
                <td>{w.title}</td>
                <td>{w.building}</td>
                <td><PriorityBadge priority={w.priority} /></td>
                <td><StatusBadge status={w.status} /></td>
                <td>{techName(w.assignee) || <span className="muted">Unassigned</span>}</td>
                <td className={`mono ${isOverdue(w) ? 'text-danger' : ''}`}>{w.dueDate}</td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr><td colSpan={COLUMNS.length} className="empty">No work orders match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <div className="pager">
          <button className="btn" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))}>Previous</button>
          <span className="muted">Page {page} of {pageCount}</span>
          <button className="btn" disabled={page >= pageCount} onClick={() => setParam('page', String(page + 1))}>Next</button>
        </div>
      )}
    </>
  )
}
