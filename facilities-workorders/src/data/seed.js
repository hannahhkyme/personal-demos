// Seed data for the demo. Dates are stored relative to "today" so the
// dashboard always has a realistic mix of overdue and upcoming work.

export const BUILDINGS = [
  { id: 'HQ', name: 'Harbor Point HQ', address: '400 Harbor Blvd', contact: 'Dana Whitfield' },
  { id: 'NW2', name: 'Northwind Tower 2', address: '118 Market St', contact: 'Luis Ortega' },
  { id: 'DC1', name: 'Riverside Distribution Center', address: '9 Foundry Rd', contact: 'Priya Raman' },
  { id: 'LAB', name: 'Innovation Lab', address: '27 Elm Court', contact: 'Marcus Bell' },
  { id: 'ANX', name: 'Westgate Annex', address: '61 Westgate Ave', contact: 'Hannah Cole' },
]

export const TECHNICIANS = [
  { id: 't1', name: 'Ray Delgado', trade: 'HVAC', phone: '555-0141' },
  { id: 't2', name: 'Mei Tanaka', trade: 'Electrical', phone: '555-0177' },
  { id: 't3', name: 'Olu Adeyemi', trade: 'Plumbing', phone: '555-0122' },
  { id: 't4', name: 'Sam Kowalski', trade: 'General', phone: '555-0109' },
  { id: 't5', name: 'Grace Lin', trade: 'Electrical', phone: '555-0183' },
  { id: 't6', name: 'Tom Brennan', trade: 'HVAC', phone: '555-0156' },
]

export const CATEGORIES = ['HVAC', 'Electrical', 'Plumbing', 'Doors & Locks', 'Cleaning', 'Furniture', 'Safety']
export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']
export const STATUSES = ['New', 'Assigned', 'In Progress', 'On Hold', 'Completed']

// [title, building, location, category, priority, status, tech, createdDaysAgo, dueInDays, requester, description]
const ROWS = [
  ['AC not cooling in conference room', 'HQ', 'Floor 3, Room 305', 'HVAC', 'High', 'In Progress', 't1', 6, -2, 'amy.chen@northwind.example', 'Room reads 81°F during afternoon meetings. Thermostat shows set point 70°F, fan running.'],
  ['Flickering lights in east stairwell', 'HQ', 'East stairwell, L2-L4', 'Electrical', 'Medium', 'Assigned', 't2', 4, 3, 'jordan.park@northwind.example', 'Three fixtures flicker constantly. Possible ballast issue.'],
  ['Leaking faucet, 2nd floor kitchen', 'NW2', 'Floor 2 kitchen', 'Plumbing', 'Low', 'Completed', 't3', 15, -8, 'sofia.martins@northwind.example', 'Drips steadily, about one drop per second. Cartridge likely worn.'],
  ['Badge reader offline at loading dock', 'DC1', 'Dock door 4', 'Doors & Locks', 'Urgent', 'In Progress', 't4', 1, 0, 'kevin.osei@northwind.example', 'Reader shows red LED, no beep. Drivers propping the door open, security concern.'],
  ['Replace broken office chair', 'ANX', 'Desk 14B', 'Furniture', 'Low', 'New', null, 2, 12, 'li.wei@northwind.example', 'Gas lift failed. Chair sinks to lowest setting.'],
  ['Server room temperature alarm', 'LAB', 'B1 server room', 'HVAC', 'Urgent', 'Completed', 't6', 9, -7, 'it-ops@northwind.example', 'CRAC unit 2 tripped. Temp hit 88°F before failover.'],
  ['Clogged drain in men\'s restroom', 'HQ', 'Floor 1 restroom', 'Plumbing', 'Medium', 'Completed', 't3', 12, -9, 'facilities@northwind.example', 'Floor drain backing up after cleaning.'],
  ['Emergency exit sign out', 'NW2', 'Floor 5, north corridor', 'Safety', 'High', 'Assigned', 't5', 3, -1, 'safety@northwind.example', 'Exit sign not illuminated. Fire inspection is next month.'],
  ['Carpet stain, lobby entrance', 'HQ', 'Main lobby', 'Cleaning', 'Low', 'On Hold', null, 20, -5, 'reception@northwind.example', 'Coffee stain near the revolving door, waiting on vendor quote, "deep clean" package.'],
  ['Warehouse heater not starting', 'DC1', 'Bay C', 'HVAC', 'High', 'New', null, 1, 2, 'kevin.osei@northwind.example', 'Unit heater clicks but no ignition. Pickers working in 45°F.'],
  ['Outlet sparking at workstation', 'ANX', 'Desk 22A', 'Electrical', 'Urgent', 'Completed', 't2', 30, -28, 'raj.patel@northwind.example', 'Outlet sparked when plugging in a monitor. Breaker tripped.'],
  ['Door closer slamming', 'LAB', 'Lab entrance', 'Doors & Locks', 'Medium', 'In Progress', 't4', 5, 1, 'marcus.bell@northwind.example', 'Closer needs adjustment; door slams and startles people.'],
  ['Water cooler leaking', 'NW2', 'Floor 3 break area', 'Plumbing', 'Medium', 'New', null, 0, 5, 'sofia.martins@northwind.example', 'Small puddle forms under the cooler every morning.'],
  ['Ceiling tile water damage', 'HQ', 'Floor 4, above desk 41', 'Plumbing', 'High', 'Assigned', 't3', 7, -3, 'amy.chen@northwind.example', 'Brown stain growing on ceiling tile. Possible leak from roof unit.'],
  ['Restock first aid kits', 'DC1', 'All bays', 'Safety', 'Medium', 'Completed', 't4', 18, -14, 'safety@northwind.example', 'Monthly restock, bays A-F.'],
  ['Thermostat unresponsive', 'ANX', 'Floor 1 open office', 'HVAC', 'Medium', 'In Progress', 't6', 3, 2, 'hannah.cole@northwind.example', 'Touchscreen frozen. Power cycle did not help.'],
  ['Motion sensor lights stay on', 'LAB', 'Floor 2 hallway', 'Electrical', 'Low', 'New', null, 6, 10, 'marcus.bell@northwind.example', 'Lights never turn off overnight, wasting energy.'],
  ['Desk height adjustment broken', 'NW2', 'Desk 7C', 'Furniture', 'Low', 'Completed', 't4', 25, -20, 'tyler.ng@northwind.example', 'Standing desk motor stuck at sitting height.'],
  ['Parking garage light out', 'HQ', 'Garage level P2', 'Electrical', 'Medium', 'Assigned', 't5', 8, -4, 'security@northwind.example', 'Two fixtures out near the elevator lobby; area is dark at night.'],
  ['Window won\'t latch', 'ANX', 'Floor 2, Room 210', 'Doors & Locks', 'Medium', 'On Hold', 't4', 14, 4, 'li.wei@northwind.example', 'Latch mechanism broken, waiting on replacement part.'],
  ['Spill cleanup, aisle 12', 'DC1', 'Aisle 12', 'Cleaning', 'High', 'Completed', 't4', 2, -1, 'kevin.osei@northwind.example', 'Hydraulic fluid leak from forklift.'],
  ['Annual sprinkler inspection', 'NW2', 'All floors', 'Safety', 'High', 'New', null, 4, 21, 'safety@northwind.example', 'Schedule annual inspection with the fire protection vendor.'],
  ['Toilet running constantly', 'LAB', 'Floor 1 restroom, stall 2', 'Plumbing', 'Low', 'Assigned', 't3', 2, 6, 'facilities@northwind.example', 'Flapper valve likely needs replacement.'],
  ['Exhaust fan noisy', 'HQ', 'Floor 2 kitchen', 'HVAC', 'Low', 'Completed', 't1', 40, -33, 'jordan.park@northwind.example', 'Rattling noise from the range hood fan.'],
  ['Projector screen stuck', 'HQ', 'Floor 3, Room 301', 'Furniture', 'Medium', 'In Progress', 't4', 2, 1, 'amy.chen@northwind.example', 'Motorized screen stops halfway down.'],
  ['Generator monthly test', 'DC1', 'Generator yard', 'Electrical', 'Medium', 'Completed', 't2', 31, -30, 'facilities@northwind.example', 'Monthly load test, 30 minutes.'],
  ['Kitchen sink slow drain', 'ANX', 'Floor 1 kitchen', 'Plumbing', 'Low', 'New', null, 1, 9, 'hannah.cole@northwind.example', 'Sink takes several minutes to drain.'],
  ['Lobby door sensor misfiring', 'NW2', 'Main entrance', 'Doors & Locks', 'High', 'Assigned', 't4', 1, 1, 'luis.ortega@northwind.example', 'Automatic door opens randomly with no one there.'],
  ['Mold smell in storage room', 'LAB', 'B1 storage', 'Safety', 'High', 'In Progress', 't3', 10, -6, 'marcus.bell@northwind.example', 'Musty odor, possible humidity issue. Dehumidifier requested.'],
  ['Replace air filters, floors 1-3', 'HQ', 'Floors 1-3', 'HVAC', 'Medium', 'Completed', 't1', 45, -40, 'facilities@northwind.example', 'Quarterly filter replacement.'],
  ['Broken blinds', 'NW2', 'Floor 4, Room 412', 'Furniture', 'Low', 'New', null, 9, 14, 'tyler.ng@northwind.example', 'Blind cord snapped, blinds stuck half open.'],
  ['Power outage, Bay A', 'DC1', 'Bay A', 'Electrical', 'Urgent', 'Completed', 't5', 22, -22, 'kevin.osei@northwind.example', 'Breaker panel 3 tripped. Conveyor down 40 minutes.'],
  ['Restroom soap dispensers empty', 'ANX', 'All restrooms', 'Cleaning', 'Low', 'Completed', 't4', 5, -4, 'reception@northwind.example', 'Refill all dispensers, leave spare cartridges.'],
  ['Elevator inspection certificate expired', 'HQ', 'Elevator bank A', 'Safety', 'Urgent', 'On Hold', null, 16, -10, 'safety@northwind.example', 'Certificate in cab shows expired date. Waiting on state inspector.'],
  ['Hot water not working', 'LAB', 'Floor 2 kitchen', 'Plumbing', 'High', 'New', null, 0, 1, 'marcus.bell@northwind.example', 'Only cold water from the kitchen tap since this morning.'],
  ['Rooftop unit making grinding noise', 'NW2', 'Roof, RTU-3', 'HVAC', 'High', 'Assigned', 't6', 5, -2, 'luis.ortega@northwind.example', 'Grinding noise, likely bearing failure. Tenants on floor 8 complaining.'],
  ['Lock rekey for departed employee', 'ANX', 'Office 104', 'Doors & Locks', 'Medium', 'Completed', 't4', 11, -9, 'hr@northwind.example', 'Rekey office lock and collect old keys.'],
  ['Dock leveler hydraulic leak', 'DC1', 'Dock door 2', 'Safety', 'High', 'In Progress', 't4', 4, -1, 'kevin.osei@northwind.example', 'Fluid pooling under leveler. Dock 2 tagged out.'],
  ['Lab fume hood airflow low', 'LAB', 'Lab 3', 'HVAC', 'Urgent', 'Assigned', 't1', 1, 0, 'marcus.bell@northwind.example', 'Airflow monitor alarming at 60 fpm, minimum is 80 fpm.'],
  ['Move 12 desks to floor 6', 'NW2', 'Floor 4 to floor 6', 'Furniture', 'Medium', 'New', null, 3, 18, 'luis.ortega@northwind.example', 'Team relocation, desks and pedestals, Friday after 5pm.'],
  ['Window cleaning, exterior', 'HQ', 'Exterior, all floors', 'Cleaning', 'Low', 'New', null, 7, 30, 'facilities@northwind.example', 'Quarterly exterior window cleaning, vendor to schedule.'],
  ['GFCI outlet keeps tripping', 'ANX', 'Floor 1 kitchen', 'Electrical', 'Medium', 'Completed', 't5', 9, -6, 'hannah.cole@northwind.example', 'Trips when the microwave and kettle run together.'],
]

const TODAY = new Date()

function daysFromToday(n) {
  const d = new Date(TODAY)
  d.setDate(d.getDate() + n)
  return d
}

// Legacy format: the old Access database exported due dates as MM/DD/YYYY strings.
function toLegacyDate(d) {
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${mm}/${dd}/${d.getFullYear()}`
}

export function buildSeedWorkOrders() {
  return ROWS.map((r, i) => {
    const [title, building, location, category, priority, status, techId, createdAgo, dueIn, requester, description] = r
    const created = daysFromToday(-createdAgo)
    const activity = [{ at: created.toISOString(), by: requester, text: 'Request submitted' }]
    if (techId) {
      activity.push({ at: daysFromToday(-createdAgo + 1).toISOString(), by: 'dispatcher', text: `Assigned to ${TECHNICIANS.find(t => t.id === techId).name}` })
    }
    if (status === 'Completed') {
      activity.push({ at: daysFromToday(dueIn - 1).toISOString(), by: 'dispatcher', text: 'Marked completed' })
    }
    return {
      id: `WO-${String(1040 + i).padStart(5, '0')}`,
      title,
      building,
      location,
      category,
      priority,
      status,
      assignee: techId,
      requester,
      description,
      createdAt: created.toISOString(),
      dueDate: toLegacyDate(daysFromToday(dueIn)),
      activity,
    }
  })
}
