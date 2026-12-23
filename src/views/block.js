import { TYPES } from '../registry.js';
import { html, raw } from '../lib/html.js';

export const block = (m) => html`
  <a class="block ${m.color} ${m.wide && 'wide'} ${m.art && 'has-art'}" href="#m-${m.id}">
    <div class="words">
      <p class="kind">${TYPES[m.type]}${m.sample && html`<span class="sample">예시</span>`}</p>
      <h2>${m.title}</h2>
      <p>${m.summary}</p>
    </div>
    ${m.art && raw(m.art)}
  </a>`;
