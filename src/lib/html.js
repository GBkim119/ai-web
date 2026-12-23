// 글자는 자동으로 이스케이프하고, raw()로 감싼 것만 HTML로 넣습니다.
const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

class Raw {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}

const show = (value) => {
  if (value instanceof Raw) return value.text;
  if (Array.isArray(value)) return value.map(show).join('');
  if (value === null || value === undefined || value === false) return '';
  return String(value).replace(/[&<>"']/g, (c) => escapes[c]);
};

export const raw = (text) => new Raw(text);
export const html = (parts, ...values) =>
  new Raw(parts.reduce((out, part, i) => out + show(values[i - 1]) + part));
