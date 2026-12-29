import { config, h, loadWriteups } from './core.js';
import { mount } from './archive.js';

const app = document.getElementById('app');
history.scrollRestoration = 'manual';

try {
  const writeups = await loadWriteups();
  app.replaceChildren();
  mount(app, writeups);
} catch (error) {
  console.error(error);
  app.replaceChildren(
    h(
      'p',
      { class: 'boot' },
      'The writeup list did not load. Reload the page, or read the writeups on ',
      h('a', { href: config.repo }, 'GitHub'),
      '.',
    ),
  );
}
