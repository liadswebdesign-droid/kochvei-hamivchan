// Test helper: just enough of a document for Preact to render into (this project has no DOM library). Elements keep their
// children, attributes and listeners; `find` / `tap` / `text` read them.
class Node {
  constructor(type, name) {
    Object.assign(this, { nodeType: type, localName: name, nodeName: name, childNodes: [], parentNode: null, attributes: [], attrs: {}, listeners: {}, style: { setProperty() {} }, namespaceURI: 'http://www.w3.org/1999/xhtml' });
  }
  get firstChild() { return this.childNodes[0] || null; }
  get nextSibling() { return this.parentNode ? this.parentNode.childNodes[this.parentNode.childNodes.indexOf(this) + 1] || null : null; }
  get ownerDocument() { return fakeDocument; }
  contains(n) { for (let x = n; x; x = x.parentNode) if (x === this) return true; return false; }
  insertBefore(n, ref) {
    if (n.parentNode) n.parentNode.removeChild(n);
    const at = ref ? this.childNodes.indexOf(ref) : -1;
    this.childNodes.splice(at < 0 ? this.childNodes.length : at, 0, n);
    n.parentNode = this;
    return n;
  }
  appendChild(n) { return this.insertBefore(n, null); }
  removeChild(n) { this.childNodes.splice(this.childNodes.indexOf(n), 1); n.parentNode = null; return n; }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(k, fn) { this.listeners[k.toLowerCase()] = fn; }
  removeEventListener(k) { delete this.listeners[k.toLowerCase()]; }
  querySelector() { return null; }
  scrollIntoView() {}
}
const fakeDocument = {
  createElement: (n) => new Node(1, n),
  createElementNS: (_, n) => new Node(1, n),
  createTextNode: (data) => Object.assign(new Node(3, '#text'), { data }),
};
export function installDom() {
  globalThis.document = fakeDocument;
  globalThis.window = globalThis;
  return new Node(1, 'div');
}
const all = (n) => [n, ...n.childNodes.flatMap(all)];
export const find = (root, cls) => all(root).filter((n) => String(n.attrs.class ?? n.className ?? '').split(' ').includes(cls));
export const text = (n) => (n.nodeType === 3 ? n.data : n.childNodes.map(text).join(''));
export function tap(n) {
  if (!n) throw new Error('nothing to tap');
  if (n.disabled || 'disabled' in n.attrs) return;
  n.listeners.click.call(n, { type: 'click', target: n, stopPropagation() {} });
}
