const showPlan = new URLSearchParams(location.search).get('view') === 'plan';
document.querySelector('#bot-view').hidden = showPlan;
document.querySelector('#plan-view').hidden = !showPlan;
for (const link of document.querySelectorAll('.view-nav a')) {
  if (link.dataset.view === (showPlan ? 'plan' : 'bots')) link.setAttribute('aria-current', 'page');
  else link.removeAttribute('aria-current');
}
document.title = `${showPlan ? 'Q1 2027 plan' : 'Bot status'} · Chief of Staff`;
document.querySelector('.brand-page').textContent = showPlan ? 'Q1 plan' : 'Bot status';

let data;
let owner = 'all';
const expanded = new Set();
const projects = document.querySelector('#projects');
const sortControl = document.querySelector('#sort');
const preferenceKey = 'bot-status-preferences-v1';
let notificationsConfigured = false;
const notificationResults = new Map();
try {
  const saved = JSON.parse(localStorage.getItem(preferenceKey));
  if (typeof saved?.owner === 'string') owner = saved.owner;
  if (['desc', 'asc', 'name'].includes(saved?.sort)) sortControl.value = saved.sort;
  if (Array.isArray(saved?.expanded)) {
    for (const id of saved.expanded) if (typeof id === 'string') expanded.add(id);
  }
} catch { /* Storage can be blocked or contain an older, invalid preference. */ }

function alignAttentionLayout({ matches }) {
  const grid = document.querySelector('.content-grid');
  const attention = document.querySelector('.attention');
  const focused = document.activeElement;
  const details = document.querySelector('.attention-details');
  const preserveOpen = attention.contains(focused) && details.open;
  grid.insertBefore(attention, matches ? document.querySelector('.overview') : null);
  details.open = !matches || preserveOpen;
  if (attention.contains(focused)) focused.focus({ preventScroll: true });
}
const mobileLayout = matchMedia('(max-width: 800px)');
alignAttentionLayout(mobileLayout);
mobileLayout.addEventListener('change', alignAttentionLayout);

function savePreferences() {
  try {
    localStorage.setItem(preferenceKey, JSON.stringify({ owner, sort: sortControl.value, expanded: [...expanded] }));
  } catch { /* Display preferences are optional when browser storage is unavailable. */ }
}

function appendActionLinks(container, bot) {
  for (const action of bot.links || []) {
    const link = document.createElement('a');
    link.href = action.url;
    link.textContent = `${action.label} ↗`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    container.append(link);
  }
}

function openProject(bot) {
  expanded.add(bot.id);
  setOwner(bot.waitingOn);
  const toggle = document.getElementById(`project-${bot.id}`).querySelector('.project-toggle');
  toggle.focus({ preventScroll: true });
  toggle.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

function updateSnapshotAge() {
  if (!data) return;
  const seconds = Math.max(0, (Date.now() - new Date(data.asOf).getTime()) / 1000);
  const unit = seconds < 3600 ? 'minute' : seconds < 86400 ? 'hour' : 'day';
  const value = Math.floor(seconds / (unit === 'minute' ? 60 : unit === 'hour' ? 3600 : 86400));
  document.querySelector('#snapshot-age').textContent = value === 0 ? 'Saved just now' : `Saved ${new Intl.RelativeTimeFormat('en', { numeric: 'always' }).format(-value, unit)}`;
}

function renderProjects() {
  const bots = data.bots.filter(bot => owner === 'all' || bot.waitingOn === owner);
  const sort = document.querySelector('#sort').value;
  bots.sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : sort === 'asc' ? a.progress - b.progress : b.progress - a.progress);
  const fragment = document.createDocumentFragment();
  for (const bot of bots) {
    const row = document.querySelector('#project-template').content.cloneNode(true);
    const article = row.querySelector('article');
    article.id = `project-${bot.id}`;
    article.classList.toggle('teammate', bot.waitingOn !== 'Hannah');
    row.querySelector('.bot-avatar').textContent = bot.initials;
    row.querySelector('.bot-name').textContent = bot.name;
    row.querySelector('.project-name').textContent = bot.project;
    row.querySelector('.scope').textContent = bot.scope;
    row.querySelector('.progress-number').textContent = `${bot.progress}%`;
    row.querySelector('.owner-text').textContent = `Waiting on ${bot.waitingOn}`;
    const bar = row.querySelector('.bar');
    bar.setAttribute('aria-label', `${bot.name} estimated project progress`);
    bar.value = bot.progress;
    row.querySelector('.detail-summary').textContent = bot.summary;
    row.querySelector('.detail-next').textContent = bot.nextAction;
    row.querySelector('.project-next').textContent = `Next: ${bot.nextAction}`;
    appendActionLinks(row.querySelector('.project-links'), bot);
    const notify = row.querySelector('.notify-button');
    notify.textContent = `Notify ${bot.waitingOn.split(' ')[0]}`;
    notify.disabled = !notificationsConfigured;
    const status = row.querySelector('.notify-status');
    status.textContent = notificationResults.get(bot.id) || (notificationsConfigured ? 'Bot sends a Slack DM' : 'Notification setup pending');
    notify.addEventListener('click', async () => {
      notify.disabled = true;
      status.textContent = 'Requesting a Slack DM from Chief of Staff…';
      try {
        const response = await fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: bot.id }) });
        const result = await response.json();
        status.textContent = response.ok ? result.message : result.error;
        notify.textContent = response.ok ? 'Requested' : 'Try again';
        notificationResults.set(bot.id, status.textContent);
      } catch {
        status.textContent = 'Could not confirm the request. Check Slack before trying again.';
      } finally {
        notify.disabled = false;
      }
    });
    row.querySelector('.bot-link').href = `https://devin-gtm.devinenterprise.com/org/devin-gtm/bots/${bot.botId}`;
    const details = row.querySelector('.project-details');
    const toggle = row.querySelector('.project-toggle');
    details.id = `details-${bot.id}`;
    details.hidden = !expanded.has(bot.id);
    toggle.setAttribute('aria-controls', details.id);
    toggle.setAttribute('aria-expanded', String(expanded.has(bot.id)));
    toggle.setAttribute('aria-label', `${bot.name}, ${bot.progress}% estimated complete, waiting on ${bot.waitingOn}. Show project details`);
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      details.hidden = !open;
      if (open) expanded.add(bot.id);
      else expanded.delete(bot.id);
      savePreferences();
    });
    fragment.append(row);
  }
  projects.replaceChildren(fragment);
  if (!bots.length) {
    const message = document.createElement('p');
    message.className = 'empty';
    message.textContent = data.bots.length ? 'No projects are waiting on this owner.' : 'No projects in this snapshot yet.';
    projects.append(message);
  }
  projects.setAttribute('aria-busy', 'false');
  document.querySelector('#result-count').textContent = `Showing ${bots.length} ${bots.length === 1 ? 'project' : 'projects'}${owner === 'all' ? '' : ` waiting on ${owner}`}.`;
}

function setOwner(nextOwner) {
  owner = nextOwner;
  for (const filter of document.querySelectorAll('.filter')) {
    const active = filter.dataset.owner === owner;
    filter.classList.toggle('active', active);
    filter.setAttribute('aria-pressed', String(active));
  }
  renderProjects();
  savePreferences();
}

async function loadOverview() {
  try {
    try {
      const settings = await fetch('/api/notifications', { cache: 'no-store' });
      notificationsConfigured = settings.ok && (await settings.json()).configured === true;
    } catch { notificationsConfigured = false; }
    const response = await fetch('/data.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load the overview');
    data = await response.json();
    const requiredStrings = ['id', 'name', 'project', 'scope', 'waitingOn', 'summary', 'nextAction', 'botId', 'initials'];
    if (!Array.isArray(data.bots) || !Number.isFinite(Date.parse(data.asOf)) ||
      typeof data.methodology !== 'string' || !/^https:\/\//.test(data.sourceUrl) ||
      !data.bots.every(bot => bot && requiredStrings.every(key => typeof bot[key] === 'string' && bot[key].trim()) &&
        Number.isFinite(bot.progress) && bot.progress >= 0 && bot.progress <= 100 &&
        (bot.links === undefined || (Array.isArray(bot.links) && bot.links.every(link => typeof link.label === 'string' && /^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+$/.test(link.url))))) ||
      new Set(data.bots.map(bot => bot.id)).size !== data.bots.length) throw new Error('Invalid snapshot');
    const hannah = data.bots.filter(bot => bot.waitingOn === 'Hannah');
    const teammates = data.bots.filter(bot => bot.waitingOn !== 'Hannah');
    if (!['all', 'Hannah', ...teammates.map(bot => bot.waitingOn)].includes(owner)) owner = 'all';
    for (const id of expanded) if (!data.bots.some(bot => bot.id === id)) expanded.delete(id);
    document.querySelector('#project-count').textContent = data.bots.length;
    document.querySelector('#hannah-count').textContent = hannah.length;
    document.querySelector('#teammate-count').textContent = teammates.length;
    const teammateOwners = [...new Set(teammates.map(bot => bot.waitingOn))];
    document.querySelector('#teammate-summary').textContent = teammateOwners.join(', ') || 'No teammate blockers';
    const filters = document.querySelector('.filters');
    filters.replaceChildren();
    for (const filterOwner of ['all', 'Hannah', ...teammateOwners]) {
      const filter = document.createElement('button');
      filter.className = 'filter';
      filter.classList.toggle('active', filterOwner === owner);
      filter.dataset.owner = filterOwner;
      filter.setAttribute('aria-pressed', String(filterOwner === owner));
      filter.textContent = filterOwner === 'all' ? 'All bots ' : filterOwner === 'Hannah' ? 'Waiting on me ' : `${filterOwner} `;
      const count = document.createElement('span');
      count.textContent = data.bots.filter(bot => filterOwner === 'all' || bot.waitingOn === filterOwner).length;
      filter.append(count);
      filter.addEventListener('click', () => setOwner(filterOwner));
      filters.append(filter);
    }
    const teammateNotes = document.querySelector('.teammate-notes');
    teammateNotes.replaceChildren();
    for (const bot of teammates) {
      const note = document.createElement('div');
      note.className = 'teammate-note';
      const icon = document.createElement('span');
      icon.className = 'note-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '⇄';
      const content = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = `With ${bot.waitingOn}`;
      const description = document.createElement('p');
      description.textContent = `${bot.name}: ${bot.nextAction}`;
      const shortcut = document.createElement('button');
      shortcut.className = 'text-button';
      shortcut.textContent = 'View project →';
      shortcut.setAttribute('aria-label', `View ${bot.name} project`);
      shortcut.addEventListener('click', () => openProject(bot));
      content.append(title, description, shortcut);
      appendActionLinks(content, bot);
      note.append(icon, content);
      teammateNotes.append(note);
    }
    const time = document.querySelector('#snapshot-date');
    time.dateTime = data.asOf;
    time.textContent = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(data.asOf)) + ' UTC';
    updateSnapshotAge();
    document.querySelector('#methodology').textContent = data.methodology;
    document.querySelector('#source-link').href = data.sourceUrl;
    const actions = document.querySelector('#actions');
    actions.replaceChildren();
    document.querySelector('#attention-caption').textContent = hannah.length ? `${hannah.length} projects waiting on you · view next steps` : 'No projects waiting on you';
    if (!hannah.length) {
      const empty = document.createElement('li');
      empty.className = 'empty';
      empty.textContent = 'Nothing needs your attention in this snapshot.';
      actions.append(empty);
    }
    hannah.forEach((bot, index) => {
      const item = document.createElement('li');
      const number = document.createElement('span');
      number.className = 'action-number';
      number.textContent = String(index + 1).padStart(2, '0');
      const content = document.createElement('div');
      const link = document.createElement('button');
      link.className = 'action-project';
      link.textContent = bot.name;
      link.addEventListener('click', () => openProject(bot));
      const description = document.createElement('p');
      description.textContent = bot.nextAction;
      content.append(link, description);
      appendActionLinks(content, bot);
      item.append(number, content);
      actions.append(item);
    });
    sortControl.addEventListener('change', () => { renderProjects(); savePreferences(); });
    renderProjects();
    savePreferences();
  } catch {
    data = undefined;
    projects.setAttribute('aria-busy', 'false');
    projects.replaceChildren();
    const message = document.createElement('p');
    message.className = 'error';
    message.textContent = 'The overview couldn’t load. Reload the page to try again.';
    projects.append(message);
    document.querySelector('#snapshot-date').textContent = 'Data unavailable';
    document.querySelector('#snapshot-date').removeAttribute('datetime');
    document.querySelector('#snapshot-age').textContent = '';
    const unavailable = document.createElement('li');
    unavailable.className = 'empty';
    unavailable.textContent = 'Next steps are unavailable until the overview loads.';
    document.querySelector('#actions').replaceChildren(unavailable);
    document.querySelector('#attention-caption').textContent = 'Next steps unavailable';
    document.querySelector('#result-count').textContent = 'Project data unavailable.';
    document.querySelector('#methodology').textContent = 'This saved snapshot is currently unavailable. Reload to try again.';
    for (const count of document.querySelectorAll('#project-count, #hannah-count, #teammate-count')) count.textContent = '—';
    document.querySelector('.filters').replaceChildren();
    document.querySelector('#teammate-summary').textContent = 'Data unavailable';
    document.querySelector('.teammate-notes').replaceChildren();
    for (const control of document.querySelectorAll('.filter, #sort')) control.disabled = true;
  }
}

loadOverview();
setInterval(updateSnapshotAge, 60000);
