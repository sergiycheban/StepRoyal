// Unit-level browser API stubs; no network calls or dependencies.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(process.argv[2] || './analytics.js', 'utf8');
class Element {
    constructor(tag) { this.tag = tag; this.children = []; this.events = {}; this.hidden = false; }
    appendChild(child) { this.children.push(child); return child; }
    append(...children) { children.forEach(c => this.appendChild(c)); }
    setAttribute() {}
    focus() {}
    addEventListener(name, callback) { this.events[name] = callback; }
    querySelector(tag) { return this.children.find(e => e.tag === tag); }
    closest(selector) { return selector === 'a[href]' && this.tag === 'a' ? this : selector === '.site-topbar' ? true : null; }
    getAttribute(name) { return this[name]; }
}
function initialize(saved, lang = 'ru') {
    const document = { documentElement: {lang}, body: new Element('body'), head: new Element('head'), readyState: 'complete', events: {}, createElement: tag => new Element(tag), addEventListener(name, f) { this.events[name] = f; } };
    const store = { value: saved, getItem() { return this.value; }, setItem(key, value) { this.value = value; } };
    const location = { pathname: '/ru/chisinau-odessa/', reloaded: false, reload() { this.reloaded = true; } };
    const window = {};
    vm.runInNewContext(source, { window, document, localStorage: store, location, Element });
    const data = () => Array.from(window.dataLayer, x => Array.from(x));
    const events = () => data().filter(x => x[0] === 'event');
    const panel = document.body.children[0];
    const settings = document.body.children[1];
    const clickChoice = index => panel.children[2].children[index].events.click();
    const contact = href => { const target = new Element('a'); target.href = href; document.events.click({ type: 'click', target }); };
    return { window, document, store, location, panel, settings, clickChoice, contact, data, events };
}
let b = initialize(null);
assert.equal(b.document.head.children.length, 0);
assert.equal(b.data()[0][2].analytics_storage, 'denied');
b.contact('tel:+38012345'); assert.equal(b.events().length, 0);
b.clickChoice(0); assert.equal(b.store.value, 'necessary'); assert.equal(b.document.head.children.length, 0);
b = initialize('necessary'); assert.equal(b.panel.hidden, true); assert.equal(b.document.head.children.length, 0);
b.settings.events.click(); b.clickChoice(1);
assert.equal(b.document.head.children.length, 1);
assert.equal(b.data().filter(x => x[0] === 'consent').at(-1)[2].ad_storage, 'denied');
['tel:+38012345', 'https://t.me/example', 'https://wa.me/12345', 'viber://chat?number=12345', 'mailto:test@example.com'].forEach(b.contact);
b.window.StepRoyalAnalytics.track('calculator_used', { distance_km: 300 });
assert.deepEqual(b.events().map(x => x[1]), ['phone_click','telegram_click','whatsapp_click','viber_click','email_click','calculator_used']);
assert.equal(b.events()[0][2].send_to,'G-M5RY77DGTE');
assert.equal(b.events()[0][2].route_slug,'chisinau-odessa');
assert.equal(b.events()[0][2].phone_country,'UA');
assert(!JSON.stringify(b.events()).includes('12345'));
b.settings.events.click(); b.clickChoice(0);
assert.equal(b.location.reloaded,true);
b.contact('tel:+37312345'); assert.equal(b.events().length, 6);
b = initialize('all');
assert.equal(b.data()[0][2].ad_storage,'granted');
assert.equal(b.document.head.children.length,1);
assert.equal(b.data().filter(x=>x[0]==='config').length,1);
assert.equal(initialize(null,'uk').panel.children[0].textContent,'Налаштування конфіденційності');
assert.equal(initialize(null,'en').panel.children[0].textContent,'Privacy preferences');
console.log('Passed: consent defaults, persistence, rejection, analytics-only/full grant, six event names and payload, withdrawal and localization.');
