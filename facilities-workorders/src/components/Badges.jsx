const STATUS_CLASS = {
  New: 'badge-new',
  Assigned: 'badge-assigned',
  'In Progress': 'badge-progress',
  'On Hold': 'badge-hold',
  Completed: 'badge-done',
}

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_CLASS[status]}`}>{status}</span>
}

export function PriorityBadge({ priority }) {
  return <span className={`priority priority-${priority.toLowerCase()}`}>{priority}</span>
}
