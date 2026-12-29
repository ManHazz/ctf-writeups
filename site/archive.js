// The index: every challenge name set as running text.
//   Event      shows one event and has its own link to share: #/rectf26
//   Group by   changes the headings
//   Highlight  marks names without removing the rest, so the page never jumps
import { config, groupWriteups, h, matches, readRoute, setPageTitle, slashFocuses } from './core.js';
import { createReader } from './reader.js';

const GROUPINGS = [
  ['event', 'Event'],
  ['category', 'Category'],
  ['month', 'Month added'],
  ['letter', 'A to Z'],
];

// Matches the width where archive.css pins the controls to the top.
const wide = matchMedia('(min-width: 80rem)');
const still = matchMedia('(prefers-reduced-motion: reduce)');

export function mount(app, writeups) {
  const events = groupWriteups(writeups, 'event');
  const links = new Map();
  let scope = null; // the event being shown, or null for all
  let grouping = 'event';
  let category = null;
  let missing = false;
  let homeScroll = 0;
  let lastSlug = null;

  const reader = createReader(writeups, {
    back: () => (scope ? `${scope.name} writeups` : 'All writeups'),
    backHref: () => (scope ? `#/${scope.id}` : '#/'),
  });

  const title = h('h1', { tabindex: '-1' });
  const index = h('div', { class: 'index' });
  const status = h('p', { class: 'status', role: 'status' });
  const search = h('input', {
    type: 'search',
    id: 'find',
    autocomplete: 'off',
    spellcheck: 'false',
    oninput: () => {
      mark();
      if (wide.matches) reveal();
    },
    onkeydown: (key) => key.key === 'Enter' && firstHit()?.focus(),
  });

  const eventLinks = [{ id: null, name: 'All' }, ...events].map(({ id, name }) => {
    const link = h('a', { href: id ? `#/${id}` : '#/' }, name);
    return { id, link };
  });

  const groupInputs = GROUPINGS.map(([id, name]) => {
    const input = h('input', { type: 'radio', name: 'group', value: id, onchange: () => ((grouping = id), draw()) });
    return { id, input, label: h('label', {}, input, h('span', {}, name)) };
  });

  const categoryButtons = config.categories.map(([id, name]) => {
    const button = h('button', { type: 'button', onclick: () => ((category = category === id ? null : id), mark(), reveal()) }, name);
    return { id, button };
  });

  const highlightRow = h(
    'div',
    { class: 'control', role: 'group', 'aria-labelledby': 'mark-label' },
    h('span', { id: 'mark-label' }, 'Highlight'),
    h('div', { class: 'choices marks' }, categoryButtons.map(({ button }) => button)),
  );

  const home = h(
    'div',
    { class: 'home' },
    h('header', { class: 'mast' }, title, h('p', {}, h('span', {}, config.bio), h('a', { href: config.github }, 'GitHub'))),
    h(
      'div',
      { class: 'controls' },
      h('nav', { class: 'control events', 'aria-labelledby': 'event-label' }, h('span', { id: 'event-label' }, 'Event'), h('div', { class: 'choices' }, eventLinks.map(({ link }) => link))),
      h(
        'div',
        { class: 'control', role: 'radiogroup', 'aria-labelledby': 'group-label' },
        h('span', { id: 'group-label' }, 'Group by'),
        h('div', { class: 'choices' }, groupInputs.map(({ label }) => label)),
      ),
      highlightRow,
      h('div', { class: 'find' }, h('label', { for: 'find' }, 'Find'), search),
      status,
    ),
    h('main', {}, index),
  );

  const shown = () => (scope ? scope.items : writeups);

  function draw() {
    // Inside one event, grouping by event would give a single group.
    const by = scope && grouping === 'event' ? 'category' : grouping;
    const categories = new Set(shown().map((w) => w.category));
    if (!categories.has(category)) category = null;

    title.textContent = `${scope ? scope.name : 'CTF'} writeups by ${config.handle}`;
    for (const { id, link } of eventLinks) {
      if (id === (scope?.id ?? null)) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    for (const { id, input, label } of groupInputs) {
      input.checked = id === by;
      label.hidden = Boolean(scope) && id === 'event';
    }
    for (const { id, button } of categoryButtons) button.hidden = !categories.has(id);
    highlightRow.hidden = categories.size < 2;

    // The small note beside a name says what the heading does not.
    const note = (w) => {
      if (scope) return by === 'category' ? null : w.categoryName;
      return by === 'event' ? w.categoryName : w.eventName;
    };

    links.clear();
    index.replaceChildren(
      ...groupWriteups(shown(), by).map((group) =>
        h(
          'section',
          {},
          h('h2', {}, by === 'event' ? h('a', { href: `#/${group.id}` }, group.name) : group.name, h('span', {}, String(group.items.length))),
          h(
            'ul',
            { class: 'names' },
            group.items.map((w) => {
              const link = h('a', { href: w.href }, h('span', {}, w.title));
              links.set(w, link);
              return h('li', {}, link, h('small', {}, note(w)));
            }),
          ),
        ),
      ),
    );
    mark();
  }

  function mark() {
    const query = search.value.trim();
    const active = Boolean(category || query);
    const total = shown().length;
    let count = 0;
    for (const { id, button } of categoryButtons) button.setAttribute('aria-pressed', String(id === category));
    for (const [w, link] of links) {
      const hit = active && (!category || w.category === category) && matches(w, query);
      if (hit) count += 1;
      link.parentElement.classList.toggle('hit', hit);
    }
    index.classList.toggle('marking', active);
    if (active) status.textContent = count ? `${count} of ${total} highlighted` : 'Nothing matches. Try a challenge or category name.';
    else if (missing) status.textContent = `That link matches no event or writeup. Showing all ${total}.`;
    else status.textContent = total === 1 ? '1 writeup' : `${total} writeups`;
  }

  const firstHit = () => index.querySelector('.hit a');

  // Bring a highlighted name on screen when none is showing.
  function reveal() {
    const showing = [...index.querySelectorAll('.hit a')].some((link) => {
      const { top, bottom } = link.getBoundingClientRect();
      return top > 0 && bottom < innerHeight;
    });
    if (!showing) firstHit()?.scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' });
  }

  function route() {
    const found = readRoute(writeups);
    const { writeup, section } = found;

    if (writeup) {
      setPageTitle(`${writeup.title}, ${writeup.eventName} writeup by ${config.handle}`);
      if (!home.hidden) homeScroll = scrollY;
      home.hidden = true;
      if (lastSlug !== writeup.slug) scrollTo(0, 0);
      lastSlug = writeup.slug;
      reader.open(writeup, section);
      return;
    }

    const next = events.find((group) => group.id === found.event) ?? null;
    const moved = next !== scope;
    scope = next;
    missing = found.missing;
    setPageTitle(scope && `${scope.name} writeups by ${config.handle}`);
    reader.close();
    home.hidden = false;
    draw();
    if (moved) scrollTo(0, 0);
    else if (lastSlug) scrollTo(0, homeScroll);
    if (lastSlug) [...links].find(([w]) => w.slug === lastSlug)?.[1].focus({ preventScroll: true });
    lastSlug = null;
  }

  app.append(home, reader.el);
  slashFocuses(search);
  addEventListener('hashchange', route);
  route();
}
