// The writeup page: header, contents, body, previous and next.
import { githubUrl, h } from './core.js';

const wide = matchMedia('(min-width: 68rem)');

export function createReader(writeups, { back, backHref }) {
  const el = h('article', { class: 'reader', hidden: true });
  let openSlug = null;
  let body = null;
  let spy = null;

  function goTo(section) {
    if (!section || !body) return;
    const target = [...body.querySelectorAll('[id]')].find((node) => node.id === section);
    target?.scrollIntoView({ block: 'start' });
  }

  function contents(writeup, toc) {
    const links = new Map(
      toc.map(({ id, text, level }) => [
        id,
        h('a', { href: `${writeup.href}~${encodeURIComponent(id)}`, class: `level-${level}` }, text),
      ]),
    );
    const list = h('details', { class: 'toc', open: wide.matches }, h('summary', {}, 'Contents'), h('nav', { 'aria-label': 'Contents' }, [...links.values()]));

    spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const link of links.values()) link.removeAttribute('aria-current');
          links.get(entry.target.id)?.setAttribute('aria-current', 'location');
        }
      },
      { rootMargin: '0px 0px -75% 0px' },
    );
    for (const heading of body.querySelectorAll('h1, h2, h3')) spy.observe(heading);
    return list;
  }

  function pager(writeup) {
    const siblings = writeups.filter((w) => w.event === writeup.event);
    const at = siblings.indexOf(writeup);
    const link = (w, label) => w && h('a', { href: w.href }, h('span', {}, label), w.title);
    const previous = link(siblings[at - 1], 'Previous');
    const next = link(siblings[at + 1], 'Next');
    return (previous || next) && h('nav', { class: 'pager', 'aria-label': `More from ${writeup.eventName}` }, previous, next);
  }

  async function open(writeup, section) {
    el.hidden = false;
    if (openSlug === writeup.slug) return goTo(section);
    openSlug = writeup.slug;
    spy?.disconnect();
    body = null;

    const facts = [
      ['Event', h('a', { href: `#/${writeup.event}` }, writeup.eventName)],
      ['Category', writeup.categoryName],
      ['Difficulty', writeup.difficulty],
      ['Added', writeup.added],
    ].filter(([, value]) => value);

    const title = h('h1', { tabindex: '-1' }, writeup.title);
    const main = h('div', { class: 'reader-body', 'aria-busy': 'true' }, h('div', { class: 'skeleton', 'aria-label': 'Loading writeup' }, h('i'), h('i'), h('i'), h('i')));
    el.dataset.category = writeup.category;
    el.replaceChildren(
      h(
        'header',
        { class: 'reader-head' },
        h('a', { class: 'back', href: backHref() }, back()),
        title,
        h('dl', { class: 'facts' }, facts.map(([name, value]) => h('div', {}, h('dt', {}, name), h('dd', {}, value)))),
        h('a', { class: 'source', href: githubUrl(writeup.path), target: '_blank', rel: 'noopener' }, 'View on GitHub'),
      ),
      main,
    );
    title.focus({ preventScroll: true });

    try {
      const { renderWriteup } = await import('./markdown.js');
      const rendered = await renderWriteup(writeup, writeups);
      if (openSlug !== writeup.slug) return;
      body = rendered.body;
      main.replaceChildren(rendered.toc.length > 1 ? contents(writeup, rendered.toc) : '', body);
      const more = pager(writeup);
      if (more) main.after(more);
      goTo(section);
    } catch (error) {
      console.error(error);
      if (openSlug !== writeup.slug) return;
      openSlug = null;
      main.replaceChildren(
        h('p', { class: 'failed' }, 'This writeup did not load. Reload the page, or ', h('a', { href: githubUrl(writeup.path) }, 'read it on GitHub'), '.'),
      );
    }
    main.removeAttribute('aria-busy');
  }

  function close() {
    el.hidden = true;
    openSlug = null;
    spy?.disconnect();
    el.replaceChildren();
  }

  return { el, open, close };
}
