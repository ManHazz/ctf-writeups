// Data, routing and small DOM helpers.
import config from './config.js';

export { config };

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'class') el.className = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat().filter((child) => child != null && child !== false));
  return el;
}

export const encodePath = (path) => path.split('/').map(encodeURIComponent).join('/');
export const githubUrl = (path) => `${config.repo}/blob/${config.branch}/${encodePath(path)}`;

export async function loadWriteups() {
  const response = await fetch('site/writeups.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error(`site/writeups.json returned ${response.status}`);

  const eventNames = new Map(config.events);
  const categoryNames = new Map(config.categories);
  return (await response.json()).map((w) => {
    const eventName = eventNames.get(w.event) ?? w.event;
    const categoryName = categoryNames.get(w.category) ?? w.category;
    return {
      ...w,
      eventName,
      categoryName,
      href: `#/${w.slug}`,
      haystack: [w.title, w.slug, eventName, categoryName, w.category, w.difficulty]
        .join(' ')
        .toLowerCase(),
    };
  });
}

// Every word must appear somewhere in the title, event, category or difficulty.
export function matches(writeup, query) {
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => writeup.haystack.includes(word));
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const GROUPERS = {
  event: { key: (w) => w.event, name: (w) => w.eventName, order: config.events.map(([key]) => key) },
  category: { key: (w) => w.category, name: (w) => w.categoryName, order: config.categories.map(([key]) => key) },
  month: {
    key: (w) => w.added?.slice(0, 7) ?? 'undated',
    name: (w) => (w.added ? `${MONTHS[Number(w.added.slice(5, 7)) - 1]} ${w.added.slice(0, 4)}` : 'Undated'),
  },
  letter: {
    key: (w) => (/[a-z]/i.test(w.title[0]) ? w.title[0].toUpperCase() : '#'),
    name: (w) => (/[a-z]/i.test(w.title[0]) ? w.title[0].toUpperCase() : '#'),
  },
};

export function groupWriteups(writeups, by) {
  const { key, name, order } = GROUPERS[by];
  const groups = new Map();
  for (const w of [...writeups].sort((a, b) => a.title.localeCompare(b.title))) {
    const id = key(w);
    if (!groups.has(id)) groups.set(id, { id, name: name(w), items: [] });
    groups.get(id).items.push(w);
  }
  const list = [...groups.values()];
  if (order) {
    const rank = (group) => (order.includes(group.id) ? order.indexOf(group.id) : order.length);
    return list.sort((a, b) => rank(a) - rank(b));
  }
  list.sort((a, b) => a.id.localeCompare(b.id));
  return by === 'month' ? list.reverse() : list;
}

// #/                       index
// #/rectf26                one event
// #/rectf26/atlas          one writeup
// #/rectf26/atlas~recon    one section of it
export function readRoute(writeups) {
  let hash = location.hash.replace(/^#\/?/, '');
  try {
    hash = decodeURIComponent(hash);
  } catch {
    // Keep the raw text. It will not match a writeup and falls through below.
  }
  const [slug, section] = hash.split('~');
  const writeup = writeups.find((w) => w.slug === slug) ?? null;
  const event = writeup?.event ?? writeups.find((w) => w.event === slug)?.event ?? null;
  return { writeup, event, section, missing: Boolean(slug) && !event };
}

export function setPageTitle(page) {
  const site = `CTF writeups by ${config.handle}`;
  document.title = page ?? site;
}

// Press / anywhere outside a text field to jump to search.
export function slashFocuses(input) {
  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest?.('input, textarea, select')) return;
    if (!input.checkVisibility()) return;
    event.preventDefault();
    input.focus();
    input.select();
  });
}
