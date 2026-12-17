import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createWorkOrder } from '../lib/store.js'
import { BUILDINGS, CATEGORIES, PRIORITIES } from '../data/seed.js'
import { validateEmail } from '../lib/utils.js'

// Days until due, by priority. Agreed with Facilities in the 2021 SLA review.
const SLA_DAYS = { Urgent: 1, High: 3, Medium: 7, Low: 14 }

const EMPTY = { title: '', building: '', location: '', category: '', priority: 'Medium', requester: '', description: '' }

export default function NewRequest() {
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})

  function set(field) {
    return e => setForm({ ...form, [field]: e.target.value })
  }

  function validate() {
    const e = {}
    if (!form.title.trim()) e.title = 'Give the request a short title.'
    if (!form.building) e.building = 'Choose a building.'
    if (!form.location.trim()) e.location = 'Say where in the building.'
    if (!form.category) e.category = 'Choose a category.'
    if (!validateEmail(form.requester)) e.requester = 'Enter a valid email address.'
    return e
  }

  function submit(e) {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) return
    const due = new Date()
    due.setDate(due.getDate() + SLA_DAYS[form.priority])
    const dueDate = `${String(due.getMonth() + 1).padStart(2, '0')}/${String(due.getDate()).padStart(2, '0')}/${due.getFullYear()}`
    const wo = createWorkOrder({ ...form, title: form.title.trim(), dueDate })
    navigate(`/work-orders/${wo.id}`)
  }

  return (
    <>
      <div className="page-header">
        <h1>New maintenance request</h1>
        <p className="muted">Requests are triaged by the facilities dispatcher within one business day.</p>
      </div>

      <form className="card padded form" onSubmit={submit} noValidate>
        <Field label="Title" error={errors.title}>
          <input value={form.title} onChange={set('title')} placeholder="e.g. AC not cooling in Room 305" />
        </Field>
        <div className="form-row">
          <Field label="Building" error={errors.building}>
            <select value={form.building} onChange={set('building')}>
              <option value="">Select…</option>
              {BUILDINGS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </Field>
          <Field label="Location" error={errors.location}>
            <input value={form.location} onChange={set('location')} placeholder="Floor, room or area" />
          </Field>
        </div>
        <div className="form-row">
          <Field label="Category" error={errors.category}>
            <select value={form.category} onChange={set('category')}>
              <option value="">Select…</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Priority" hint={`Due in ${SLA_DAYS[form.priority]} day${SLA_DAYS[form.priority] > 1 ? 's' : ''}`}>
            <select value={form.priority} onChange={set('priority')}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Your email" error={errors.requester}>
          <input type="email" value={form.requester} onChange={set('requester')} placeholder="name@northwind.example" />
        </Field>
        <Field label="Description">
          <textarea rows={4} value={form.description} onChange={set('description')} placeholder="What's wrong, since when, anything already tried" />
        </Field>
        <div className="form-actions">
          <button className="btn" type="button" onClick={() => navigate(-1)}>Cancel</button>
          <button className="btn btn-primary" type="submit">Submit request</button>
        </div>
      </form>
    </>
  )
}

function Field({ label, error, hint, children }) {
  return (
    <label className={`field ${error ? 'field-error' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-message">{error}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}
