// Turns one writeup's markdown into safe DOM. Loaded only when a writeup opens.
import { Marked } from './vendor/marked.js';
import DOMPurify from './vendor/purify.js';
import hljs from './vendor/hljs/highlight.js';
import http from './vendor/hljs/http.js';
import x86asm from './vendor/hljs/x86asm.js';
import powershell from './vendor/hljs/powershell.js';
import dockerfile from './vendor/hljs/dockerfile.js';
import nginx from './vendor/hljs/nginx.js';
import { encodePath, githubUrl, h } from './core.js';

for (const [name, grammar] of Object.entries({ http, x86asm, powershell, dockerfile, nginx })) {
  hljs.registerLanguage(name, grammar);
}

hljs.registerAliases('asm', { languageName: 'x86asm' });

const marked = new Marked({ gfm: true });

const plain = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

function anchorFor(text, used) {
  const base =
    text
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .replace(/\s/g, '-') || 'section';
  let id = base;
  for (let n = 1; used.has(id); n += 1) id = `${base}-${n}`;
  used.add(id);
  return id;
}

function resolveLinks(root, base, writeup, writeups) {
  const siteRoot = new URL('.', document.baseURI).href;

  for (const img of root.querySelectorAll('img[src]')) {
    const url = new URL(img.getAttribute('src'), base).href;
    img.src = url;
    img.loading = 'lazy';
    if (!img.closest('a')) {
      const link = h('a', { href: url, target: '_blank', rel: 'noopener', class: 'shot' });
      img.replaceWith(link);
      link.append(img);
    }
  }

  for (const link of root.querySelectorAll('a[href]:not(.shot)')) {
    const href = link.getAttribute('href');
    if (href.startsWith('#')) {
      link.setAttribute('href', `${writeup.href}~${href.slice(1)}`);
      continue;
    }
    const url = new URL(href, base);
    if (url.href.startsWith(siteRoot)) {
      let path = url.pathname.slice(new URL(siteRoot).pathname.length);
      try {
        path = decodeURIComponent(path);
      } catch {
        // A stray % in a file name. Use the path as written.
      }
      const target = writeups.find((w) => w.path === path);
      if (target) {
        link.setAttribute('href', target.href);
        continue;
      }
      link.href = githubUrl(path);
    }
    if (link.protocol.startsWith('http')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }
}

function dressCode(root) {
  for (const code of root.querySelectorAll('pre > code')) {
    const language = code.className.match(/language-(\S+)/)?.[1]?.toLowerCase();
    if (language && hljs.getLanguage(language)) {
      code.innerHTML = hljs.highlight(code.textContent, { language, ignoreIllegals: true }).value;
    }
    const pre = code.parentElement;
    pre.tabIndex = 0;
    const button = h('button', { type: 'button', class: 'copy' }, 'Copy');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Copy failed';
      }
      setTimeout(() => (button.textContent = 'Copy'), 1600);
    });
    const frame = h('div', { class: 'code' });
    pre.replaceWith(frame);
    frame.append(pre, button);
  }
}

export async function renderWriteup(writeup, writeups) {
  const base = new URL(encodePath(writeup.path), document.baseURI);
  const response = await fetch(base);
  if (!response.ok) throw new Error(`${writeup.path} returned ${response.status}`);

  const html = DOMPurify.sanitize(marked.parse(await response.text()), {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'dialog'],
    FORBID_ATTR: ['style', 'class-name', 'popover', 'autofocus'],
  });
  // Parsed in an inert document so images do not load before their paths are fixed.
  const root = new DOMParser().parseFromString(html, 'text/html').body;

  // The page header already shows the title.
  const first = root.firstElementChild;
  if (first?.tagName === 'H1' && plain(first.textContent).includes(plain(writeup.title))) first.remove();

  const used = new Set();
  const toc = [];
  for (const heading of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const text = heading.textContent.trim();
    heading.id = anchorFor(text, used);
    if (/^H[123]$/.test(heading.tagName)) {
      toc.push({ id: heading.id, text, level: Number(heading.tagName[1]) });
    }
  }

  resolveLinks(root, base, writeup, writeups);
  for (const table of root.querySelectorAll('table')) {
    const frame = h('div', { class: 'table', tabindex: '0' });
    table.replaceWith(frame);
    frame.append(table);
  }
  dressCode(root);

  const body = h('div', { class: 'prose' });
  body.append(...root.childNodes);
  return { body, toc };
}
