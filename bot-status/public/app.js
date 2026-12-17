let data;
let owner = 'all';
const expanded = new Set();
const projects = document.querySelector('#projects');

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
    });
    fragment.append(row);
  }
  projects.replaceChildren(fragment);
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
}

async function loadOverview() {
  try {
    const response = await fetch('/data.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load the overview');
    data = await response.json();
    const hannah = data.bots.filter(bot => bot.waitingOn === 'Hannah');
    const teammates = data.bots.filter(bot => bot.waitingOn !== 'Hannah');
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
      description.textContent = `${bot.name} is waiting on ${bot.waitingOn}, not you.`;
      const shortcut = document.createElement('button');
      shortcut.className = 'text-button';
      shortcut.textContent = 'View project →';
      shortcut.setAttribute('aria-label', `View ${bot.name} project`);
      shortcut.addEventListener('click', () => {
        expanded.add(bot.id);
        setOwner(bot.waitingOn);
        document.querySelector(`#project-${bot.id} .project-toggle`).focus();
      });
      content.append(title, description, shortcut);
      note.append(icon, content);
      teammateNotes.append(note);
    }
    const time = document.querySelector('#snapshot-date');
    time.dateTime = data.asOf;
    time.textContent = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(new Date(data.asOf)) + ' UTC';
    document.querySelector('#methodology').textContent = data.methodology;
    document.querySelector('#source-link').href = data.sourceUrl;
    const actions = document.querySelector('#actions');
    actions.replaceChildren();
    hannah.forEach((bot, index) => {
      const item = document.createElement('li');
      const number = document.createElement('span');
      number.className = 'action-number';
      number.textContent = String(index + 1).padStart(2, '0');
      const content = document.createElement('div');
      const link = document.createElement('button');
      link.className = 'action-project';
      link.textContent = bot.name;
      link.addEventListener('click', () => {
        expanded.add(bot.id);
        setOwner('Hannah');
        const toggle = document.querySelector(`#project-${bot.id} .project-toggle`);
        toggle.focus();
        toggle.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
      const description = document.createElement('p');
      description.textContent = bot.nextAction;
      content.append(link, description);
      item.append(number, content);
      actions.append(item);
    });
    document.querySelector('#sort').addEventListener('change', renderProjects);
    renderProjects();
  } catch {
    projects.setAttribute('aria-busy', 'false');
    projects.replaceChildren();
    const message = document.createElement('p');
    message.className = 'error';
    message.textContent = 'The overview couldn’t load. Reload the page to try again.';
    projects.append(message);
    document.querySelector('#snapshot-date').textContent = 'Data unavailable';
    document.querySelector('#actions').textContent = 'Next steps are unavailable until the overview loads.';
    document.querySelector('#teammate-summary').textContent = 'Data unavailable';
    document.querySelector('.teammate-notes').replaceChildren();
    for (const control of document.querySelectorAll('.filter, #sort')) control.disabled = true;
  }
}

loadOverview();
