import { useSyncExternalStore } from 'react'
import { buildSeedWorkOrders } from '../data/seed.js'

const STORAGE_KEY = 'fwo.workorders.v2'

let workOrders = load()
const listeners = new Set()

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // corrupted storage, fall through to seed data
  }
  return buildSeedWorkOrders()
}

function commit(next) {
  workOrders = next
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  listeners.forEach(l => l())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useWorkOrders() {
  return useSyncExternalStore(subscribe, () => workOrders)
}

export function getWorkOrder(id) {
  return workOrders.find(w => w.id === id)
}

function nextId() {
  const max = workOrders.reduce((m, w) => Math.max(m, Number(w.id.slice(3))), 0)
  return `WO-${String(max + 1).padStart(5, '0')}`
}

export function createWorkOrder(fields) {
  const now = new Date().toISOString()
  const wo = {
    ...fields,
    id: nextId(),
    status: 'New',
    assignee: null,
    createdAt: now,
    activity: [{ at: now, by: fields.requester, text: 'Request submitted' }],
  }
  commit([wo, ...workOrders])
  return wo
}

export function updateWorkOrder(id, changes, note) {
  commit(workOrders.map(w => {
    if (w.id !== id) return w
    const entry = { at: new Date().toISOString(), by: 'dispatcher', text: note }
    return { ...w, ...changes, activity: note ? [...w.activity, entry] : w.activity }
  }))
}

export function addComment(id, by, text) {
  updateWorkOrder(id, {}, `${by}: ${text}`)
}

export function resetDemoData() {
  commit(buildSeedWorkOrders())
}
