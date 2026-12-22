/* Tiny renderer for the Muda Busters pages: {{holes}}, sc-for, sc-if and on* handlers. */
(function () {
  class DCLogic {
    constructor() { this.props = {}; this.state = null; }
    setState(p) { this.state = Object.assign({}, this.state || {}, p); schedule(); }
    forceUpdate() { schedule(); }
  }
  window.DCLogic = DCLogic;
  const tpl = document.getElementById('dc');
  const root = document.getElementById('app');
  const src = document.getElementById('dc-logic').textContent;
  const Comp = new Function('DCLogic', src + '\nreturn Component;')(DCLogic);
  const comp = new Comp();
  let queued = false;
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; render(); }); } }
  function lookup(path, ctx) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    const parts = path.split('.');
    let v = parts[0] in ctx ? ctx[parts[0]] : undefined;
    for (let i = 1; i < parts.length && v != null; i++) v = v[parts[i]];
    return v;
  }
  const HOLE = /\{\{([^}]+)\}\}/g, ONLY = /^\s*\{\{([^}]+)\}\}\s*$/;
  const interp = (s, ctx) => s.replace(HOLE, (_, p) => { const v = lookup(p, ctx); return v == null ? '' : String(v); });
  function build(node, ctx, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(interp(node.nodeValue, ctx))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      const list = lookup((node.getAttribute('list') || '').replace(/[{}]/g, ''), ctx) || [];
      const as = node.getAttribute('as') || 'item';
      list.forEach((item, i) => { const c = Object.create(ctx); c[as] = item; c.$index = i; node.childNodes.forEach(n => build(n, c, out)); });
      return;
    }
    if (tag === 'sc-if') {
      if (lookup((node.getAttribute('value') || '').replace(/[{}]/g, ''), ctx)) node.childNodes.forEach(n => build(n, ctx, out));
      return;
    }
    const el = document.createElementNS(node.namespaceURI, node.tagName.toLowerCase() === node.tagName ? node.tagName : node.localName);
    for (const a of Array.from(node.attributes)) {
      const name = a.name;
      if (name.startsWith('hint-')) continue;
      const m = a.value.match(ONLY);
      if ((name.startsWith('on') || name.startsWith('data-on')) && m) { const fn = lookup(m[1], ctx); if (typeof fn === 'function') el.addEventListener(name.replace(/^data-/, '').slice(2), fn); continue; }
      if (m && (name === 'checked' || name === 'value')) { const v = lookup(m[1], ctx); if (name === 'checked') el.checked = !!v; else el.value = v == null ? '' : v; if (name === 'value' && el.tagName !== 'TEXTAREA') el.setAttribute('value', v == null ? '' : v); continue; }
      el.setAttribute(name, m ? (lookup(m[1], ctx) ?? '') : interp(a.value, ctx));
    }
    const kids = node.content ? node.content.childNodes : node.childNodes;
    kids.forEach(n => build(n, ctx, el));
    out.appendChild(el);
  }
  function render() {
    const a = document.activeElement, id = a && a.id, s = a && a.selectionStart, e = a && a.selectionEnd;
    const key = d => { const m = d.querySelector('summary'); return m ? m.textContent : ''; };
    const open = new Set(Array.from(root.querySelectorAll('details[open]')).map(key));
    const vals = comp.renderVals() || {};
    const frag = document.createDocumentFragment();
    tpl.content.childNodes.forEach(n => build(n, vals, frag));
    root.replaceChildren(frag);
    if (open.size) root.querySelectorAll('details').forEach(d => { if (open.has(key(d))) d.open = true; });
    if (id) { const n = document.getElementById(id); if (n) { n.focus(); try { if (s != null) n.setSelectionRange(s, e); } catch (x) {} } }
  }
  render();
  if (comp.componentDidMount) comp.componentDidMount();
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  try {
    const v = sessionStorage.getItem('mb-map');
    if (v !== null) { sessionStorage.removeItem('mb-map'); const m = document.querySelector('.bmap');
      if (m && !location.hash) window.scrollTo({ top: m.getBoundingClientRect().top + window.scrollY - Number(v), behavior: 'instant' }); }
  } catch (e) {}
  document.addEventListener('click', ev => { const a = ev.target.closest && ev.target.closest('.bmap a'); if (!a) return;
    try { sessionStorage.setItem('mb-map', String(document.querySelector('.bmap').getBoundingClientRect().top)); } catch (e) {} }, true);
  try { const c = document.querySelector('.btab[aria-current]'); if (c) { const w = c.parentElement; w.scrollLeft = c.offsetLeft - w.offsetLeft - 24; } } catch (e) {}
  try { if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {}); } catch (e) {}
})();
