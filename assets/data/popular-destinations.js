(function () {
    const mdlPerUnit = { EUR: 20.0813, USD: 18.8010, UAH: 0.4180, MDL: 1 };
    const exchangeRateDate = "2026-12-27";
    const destinations = {
        currencies: {
            USD: { symbol: "$" },
            EUR: { symbol: "€" },
            UAH: { symbol: "грн" },
            MDL: { symbol: "лей" }
        },

        items: [
            {
                slug: "chisinau-odessa",
                route: {
                    ru: "Кишинев - Одесса",
                    ua: "Кишинів - Одеса",
                    en: "Chisinau - Odesa"
                },
                priceEur: 140
            },
            {
                slug: "chisinau-kiev",
                route: {
                    ru: "Кишинев - Киев",
                    ua: "Кишинів - Київ",
                    en: "Chisinau - Kyiv"
                },
                priceEur: 385
            },
            {
                slug: "chisinau-dnepr",
                route: {
                    ru: "Кишинев - Днепр",
                    ua: "Кишинів - Дніпро",
                    en: "Chisinau - Dnipro"
                },
                priceEur: 430
            },
            {
                slug: "odessa-kiev",
                route: {
                    ru: "Одесса - Киев",
                    ua: "Одеса - Київ",
                    en: "Odesa - Kyiv"
                },
                priceEur: 255
            },
            {
                slug: "odessa-dnepr",
                route: {
                    ru: "Одесса - Днепр",
                    ua: "Одеса - Дніпро",
                    en: "Odesa - Dnipro"
                },
                priceEur: 255
            },
            {
                slug: "odessa-nikolaev",
                route: {
                    ru: "Одесса - Николаев",
                    ua: "Одеса - Миколаїв",
                    en: "Odesa - Mykolaiv"
                },
                priceEur: 85
            }
        ]
    };

    // EUR is the source of truth; other amounts are indicative whole-unit conversions.
    window.SITE_POPULAR_DESTINATIONS = {
        exchangeRateDate,
        mdlPerUnit,
        currencies: destinations.currencies,
        items: destinations.items.map(item => ({
            ...item,
            prices: ["EUR", "USD", "UAH", "MDL"].map(currency => ({
                currency,
                amount: Math.round(item.priceEur * mdlPerUnit.EUR / mdlPerUnit[currency])
            }))
        }))
    };
})();
