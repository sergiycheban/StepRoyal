// Keep published route prices, static HTML and dynamic currency rendering consistent.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const inventory = JSON.parse(read('assets/data/routes.json')).routes;
const extractPrices = html => Array.from(html.matchAll(/<span class="popular-destination-price">([^<]+)<\/span>/g), match => match[1]);
for (const lang of ['ru', 'ua', 'en']) {
    const list = { innerHTML: '' };
    const window = {};
    let ready;
    const document = {
        documentElement: { lang: lang === 'ua' ? 'uk' : lang },
        getElementById: id => id === 'popular-destinations-list' ? list : null,
        addEventListener: (name, callback) => { if (name === 'DOMContentLoaded') ready = callback; }
    };
    const context = vm.createContext({ window, document });
    vm.runInContext(read('assets/data/popular-destinations.js'), context);
    const config = window.SITE_POPULAR_DESTINATIONS;
    assert.equal(config.items.length, 6);
    for (const item of config.items) {
        assert.equal(item.priceEur, inventory.find(route => route.slug === item.slug).publishedComfortPriceEUR);
        assert.equal(item.prices.length, 4);
        for (const price of item.prices) {
            assert.equal(price.amount, Math.round(item.priceEur * config.mdlPerUnit.EUR / config.mdlPerUnit[price.currency]));
        }
    }
    vm.runInContext(read('assets/js/popular-destinations.js'), context);
    ready();
    const html = read(lang + '/index.html');
    assert.equal(extractPrices(html).length, 24);
    assert.deepEqual(extractPrices(html), extractPrices(list.innerHTML));
    assert(!/transferCalculatorModal|calculator\.js|pricing\.js|calculator-config\.js/.test(html));
    const translationContext = vm.createContext({ window: {} });
    vm.runInContext(read('assets/data/' + lang + '.js'), translationContext);
    const translations = translationContext.window.SITE_TRANSLATIONS;
    assert(!('calculator' in translations));
    assert(html.includes(translations.popularDestinations.description));
    assert(html.includes(translations.faq.items[0].answer));
}
console.log('Passed: six published EUR prices, currency conversions, static and dynamic prices, and localized content.');
