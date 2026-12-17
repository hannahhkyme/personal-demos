import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { addComment, updateWorkOrder, useWorkOrders } from '../lib/store.js'
import { BUILDINGS, STATUSES, TECHNICIANS } from '../data/seed.js'
import { formatDate, formatDateTime, isOverdue } from '../lib/utils.js'
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx'

export default function WorkOrderDetail() {
  const { id } = useParams()
  const wo = useWorkOrders().find(w => w.id === id)
  const [comment, setComment] = useState('')

  if (!wo) {
    return (
      <div className="card padded">
        <p>Work order {id} was not found.</p>
        <Link to="/work-orders">Back to work orders</Link>
      </div>
    )
  }

  const building = BUILDINGS.find(b => b.id === wo.building)
  const tech = TECHNICIANS.find(t => t.id === wo.assignee)

  function changeStatus(status) {
    updateWorkOrder(wo.id, { status }, status === 'Completed' ? 'Marked completed' : `Status changed to ${status}`)
  }

  function changeAssignee(techId) {
    const name = TECHNICIANS.find(t => t.id === techId)?.name
    updateWorkOrder(
      wo.id,
      { assignee: techId || null, status: techId && wo.status === 'New' ? 'Assigned' : wo.status },
      techId ? `Assigned to ${name}` : 'Unassigned',
    )
  }

  function submitComment(e) {
    e.preventDefault()
    if (!comment.trim()) return
    addComment(wo.id, 'dispatcher', comment.trim())
    setComment('')
  }

  return (
    <>
      <div className="breadcrumbs"><Link to="/work-orders">Work orders</Link> / <span className="mono">{wo.id}</span></div>
      <div className="page-header row">
        <div>
          <h1>{wo.title}</h1>
          <div className="meta-row">
            <StatusBadge status={wo.status} />
            <PriorityBadge priority={wo.priority} />
            {isOverdue(wo) && <span className="badge badge-overdue">Overdue</span>}
          </div>
        </div>
      </div>

      <div className="grid-detail">
        <div className="stack">
          <section className="card padded">
            <h2>Description</h2>
            <p>{wo.description}</p>
          </section>

          <section className="card padded">
            <h2>Activity</h2>
            <ol className="timeline">
              {[...wo.activity].reverse().map((a, i) => (
                <li key={i}>
                  <span className="timeline-text">{a.text}</span>
                  <span className="muted small">{formatDateTime(a.at)} · {a.by}</span>
                </li>
              ))}
            </ol>
            <form className="comment-form" onSubmit={submitComment}>
              <input value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a note for the technician or requester" />
              <button className="btn" type="submit">Add note</button>
            </form>
          </section>
        </div>

        <aside className="card padded">
          <dl className="details">
            <dt>Status</dt>
            <dd>
              <select value={wo.status} onChange={e => changeStatus(e.target.value)} aria-label="Change status">
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </dd>
            <dt>Assignee</dt>
            <dd>
              <select value={wo.assignee ?? ''} onChange={e => changeAssignee(e.target.value)} aria-label="Change assignee">
                <option value="">Unassigned</option>
                {TECHNICIANS.map(t => <option key={t.id} value={t.id}>{t.name} ({t.trade})</option>)}
              </select>
              {tech && <div className="muted small">{tech.phone}</div>}
            </dd>
            <dt>Building</dt>
            <dd>{building.name}<div className="muted small">{building.address}</div></dd>
            <dt>Location</dt>
            <dd>{wo.location}</dd>
            <dt>Category</dt>
            <dd>{wo.category}</dd>
            <dt>Requester</dt>
            <dd>{wo.requester}</dd>
            <dt>Created</dt>
            <dd>{formatDate(wo.createdAt)}</dd>
            <dt>Due</dt>
            <dd className="mono">{wo.dueDate}</dd>
          </dl>
        </aside>
      </div>
    </>
  )
}
