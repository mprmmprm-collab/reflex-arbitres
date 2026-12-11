import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const app = fs.readFileSync('app.js', 'utf8');
const start = app.indexOf('function initDataSectionMenu(){');
const end = app.indexOf('\nfunction initDataLab(){', start);
assert.ok(start >= 0 && end > start, 'initDataSectionMenu must exist');
const source = app.slice(start, end) + '\nthis.initDataSectionMenu = initDataSectionMenu;';

class Element {
  constructor(id) {
    this.id = id;
    this.attributes = {};
    this.listeners = {};
    this.hidden = false;
    this.value = '';
    this.clicked = false;
    this.scrolled = false;
    this.focused = false;
    this.dispatched = [];
    this.classList = {
      values: new Set(),
      toggle: (name, force) => {
        const on = force === undefined ? !this.classList.values.has(name) : force;
        if (on) this.classList.values.add(name); else this.classList.values.delete(name);
        return on;
      },
      contains: name => this.classList.values.has(name)
    };
  }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  dispatchEvent(event) { this.dispatched.push(event.type); }
  click() { this.clicked = true; for (const fn of this.listeners.click || []) fn({ target: this, preventDefault() {} }); }
  focus() { this.focused = true; }
  scrollIntoView() { this.scrolled = true; }
  contains(target) { return target === this || target?.insideMenu === true; }
}

const ids = ['dataSectionMenu','dataMenuToggle','dataMenuPanel','feedResults','feedRegionFilter','feedTypeFilter','dataImportSection','downloadTemplate','dataExploreSection','dataSearch','exportData','clearDataSearch','dataSourcesSection'];
const elements = Object.fromEntries(ids.map(id => [id, new Element(id)]));
const menu = elements.dataSectionMenu;
const toggle = elements.dataMenuToggle;
const panel = elements.dataMenuPanel;
panel.hidden = true;
toggle.setAttribute('aria-expanded', 'false');
const documentListeners = {};
const document = {
  getElementById: id => elements[id] || null,
  addEventListener: (type, fn) => { (documentListeners[type] ||= []).push(fn); }
};
const sandbox = {
  document,
  window: { matchMedia: () => ({ matches: false }) },
  Event: class { constructor(type, options) { this.type = type; this.options = options; } },
  $: selector => selector === '#dataSectionMenu' ? menu : selector === '#dataMenuToggle' ? toggle : selector === '#dataMenuPanel' ? panel : selector === '#feedTypeFilter' ? elements.feedTypeFilter : null
};
vm.runInNewContext(source, sandbox);
sandbox.initDataSectionMenu();

const emitMenuClick = target => {
  for (const fn of menu.listeners.click || []) fn({ target, preventDefault() { this.prevented = true; } });
};
const makeLink = (targetId, extra = {}) => ({
  dataset: { dataTarget: targetId, ...extra },
  insideMenu: true,
  closest(selector) { return selector === 'a[data-data-target]' ? this : null; }
});

toggle.click();
assert.equal(toggle.getAttribute('aria-expanded'), 'true', 'toggle opens the menu');
assert.equal(panel.hidden, false, 'panel becomes visible');
assert.equal(menu.classList.contains('is-open'), true, 'open state class is applied');

emitMenuClick(makeLink('feedResults', { feedChoice: 'clubs' }));
assert.equal(elements.feedTypeFilter.value, 'clubs', 'club shortcut selects the clubs filter');
assert.ok(elements.feedTypeFilter.dispatched.includes('change'), 'filter change is dispatched');
assert.equal(elements.feedResults.scrolled, true, 'shortcut scrolls to the feed results');
assert.equal(panel.hidden, true, 'selecting an item closes the menu');
assert.equal(toggle.getAttribute('aria-expanded'), 'false', 'ARIA state is reset');

toggle.click();
emitMenuClick(makeLink('feedRegionFilter', { feedChoice: 'clubs', focusTarget: 'feedRegionFilter' }));
assert.equal(elements.feedRegionFilter.focused, true, 'regional filter shortcut focuses the real filter');

toggle.click();
emitMenuClick(makeLink('downloadTemplate', { menuAction: 'downloadTemplate' }));
assert.equal(elements.downloadTemplate.clicked, true, 'CSV template shortcut triggers the real download control');

toggle.click();
for (const fn of documentListeners.click || []) fn({ target: { outside: true } });
assert.equal(panel.hidden, true, 'clicking outside closes the menu');

toggle.click();
for (const fn of documentListeners.keydown || []) fn({ key: 'Escape' });
assert.equal(panel.hidden, true, 'Escape closes the menu');
assert.equal(toggle.focused, true, 'Escape returns focus to the menu button');

console.log('Data menu interaction tests passed: open, close, outside click, Escape, filter, focus and CSV action.');
