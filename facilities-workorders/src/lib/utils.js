// Shared helpers. Most of these were ported from the old Access/VBA version
// of the tool in 2019 and have not been touched since.

export function parseLegacyDate(str) {
  const [mm, dd, yyyy] = str.split('/').map(Number)
  return new Date(yyyy, mm - 1, dd)
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export function isOverdue(wo) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return parseLegacyDate(wo.dueDate) < today
}

export function matchesSearch(wo, query) {
  if (!query) return true
  return [wo.id, wo.title, wo.location, wo.requester].some(f => f.includes(query))
}

export function compareBy(field) {
  return (a, b) => {
    const x = a[field] ?? ''
    const y = b[field] ?? ''
    return x < y ? -1 : x > y ? 1 : 0
  }
}

export function validateEmail(email) {
  return /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)
}

export function toCSV(rows, columns) {
  const header = columns.map(c => c.label).join(',')
  const lines = rows.map(r => columns.map(c => c.value(r)).join(','))
  return [header, ...lines].join('\n')
}

export function downloadFile(filename, contents, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob([contents], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
