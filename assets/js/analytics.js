// Shared Google tag, consent preferences and conversion-intent events.
(function () {
    'use strict';

    const TAG_ID = 'AW-18070619369';
    const GA_ID = 'G-M5RY77DGTE';
    const STORAGE_KEY = 'steproyal_consent_v1';
    const choices = ['necessary', 'analytics', 'all'];
    const language = (document.documentElement.lang || 'ru').toLowerCase().split('-')[0];
    const strings = {
        ru: {
            title: 'Настройки конфиденциальности',
            description: 'Мы используем необязательные файлы cookie для аналитики и измерения эффективности рекламы. Вы можете разрешить их или оставить только необходимые.',
            reject: 'Только необходимые', analytics: 'Только аналитика', accept: 'Разрешить все', settings: 'Настройки cookie'
        },
        uk: {
            title: 'Налаштування конфіденційності',
            description: 'Ми використовуємо необов’язкові файли cookie для аналітики та оцінки ефективності реклами. Ви можете дозволити їх або залишити лише необхідні.',
            reject: 'Лише необхідні', analytics: 'Лише аналітика', accept: 'Дозволити всі', settings: 'Налаштування cookie'
        },
        en: {
            title: 'Privacy preferences',
            description: 'We use optional cookies for analytics and advertising measurement. You can allow them or keep only essential cookies.',
            reject: 'Essential only', analytics: 'Analytics only', accept: 'Allow all', settings: 'Cookie preferences'
        }
    };
    const copy = strings[language === 'ua' ? 'uk' : language] || strings.en;
    let preference = null;
    let loaded = false;
    let panel;
    let preferencesButton;

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (choices.includes(saved)) preference = saved;
    } catch (error) {
        // Consent remains available for the current page if storage is blocked.
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    const gtag = window.gtag;

    function consentFor(choice) {
        return {
            analytics_storage: choice === 'all' || choice === 'analytics' ? 'granted' : 'denied',
            ad_storage: choice === 'all' ? 'granted' : 'denied',
            ad_user_data: choice === 'all' ? 'granted' : 'denied',
            ad_personalization: 'denied'
        };
    }

    // Basic consent mode: do not load Google tags until optional consent is granted.
    gtag('consent', 'default', consentFor(preference));
    // The existing Ads tag is connected to GA4; one configuration avoids duplicate page views.
    function startTag() {
        if (loaded || preference === null || preference === 'necessary') return;
        loaded = true;
        gtag('js', new Date());
        gtag('config', TAG_ID);
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + TAG_ID;
        document.head.appendChild(script);
    }
    startTag();

    function track(event, parameters) {
        if (!loaded || preference === null || preference === 'necessary') return;
        const segments = location.pathname.split('/').filter(Boolean);
        const pageLanguage = segments[0];
        gtag('event', event, Object.assign({
            send_to: GA_ID,
            site_language: pageLanguage === 'ua' ? 'uk' : (pageLanguage || language),
            route_slug: segments[1] || 'home'
        }, parameters || {}));
    }
    window.StepRoyalAnalytics = { track: track };

    function trackContact(event) {
        if (event.type === 'auxclick' && event.button !== 1) return;
        const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
        if (!link) return;
        const href = (link.getAttribute('href') || '').trim().toLowerCase();
        let type;
        let country;
        if (href.startsWith('tel:')) {
            type = 'phone';
            country = href.startsWith('tel:+380') ? 'UA' : href.startsWith('tel:+373') ? 'MD' : 'other';
        } else if (href.startsWith('mailto:')) {
            type = 'email';
        } else if (href.startsWith('viber:')) {
            type = 'viber';
        } else if (href.startsWith('https://t.me/')) {
            type = 'telegram';
        } else if (href.startsWith('https://wa.me/') || href.startsWith('https://api.whatsapp.com/')) {
            type = 'whatsapp';
        }
        if (!type) return;
        const locationLabel = link.closest('.site-topbar') ? 'header' : link.closest('footer') ? 'footer' : link.closest('#contact') ? 'contact' : 'content';
        const params = { contact_channel: type, link_location: locationLabel };
        if (country) params.phone_country = country;
        // Never send the destination phone number, email address or messenger URL.
        track(type + '_click', params);
    }
    document.addEventListener('click', trackContact, true);
    document.addEventListener('auxclick', trackContact, true);

    function setPreference(choice) {
        const changed = choice !== preference;
        const wasLoaded = loaded;
        let persisted = false;
        preference = choice;
        try {
            localStorage.setItem(STORAGE_KEY, choice);
            persisted = true;
        } catch (error) {
            // Apply the preference without persistence if storage is blocked.
        }
        gtag('consent', 'update', consentFor(choice));
        panel.hidden = true;
        preferencesButton.hidden = false;
        preferencesButton.focus();
        if (changed && wasLoaded && persisted) {
            // Reload after a changed decision so previously loaded automatic tags cannot keep running.
            location.reload();
            return;
        }
        startTag();
    }

    function renderPreferences() {
        if (!document.body) return;
        panel = document.createElement('section');
        panel.className = 'sr-consent-panel';
        panel.setAttribute('aria-label', copy.title);
        panel.hidden = preference !== null;
        const heading = document.createElement('h2');
        heading.textContent = copy.title;
        const description = document.createElement('p');
        description.textContent = copy.description;
        const actions = document.createElement('div');
        actions.className = 'sr-consent-actions';
        [['necessary', copy.reject], ['analytics', copy.analytics], ['all', copy.accept]].forEach(function (item) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = item[1];
            button.addEventListener('click', function () { setPreference(item[0]); });
            actions.appendChild(button);
        });
        panel.append(heading, description, actions);
        document.body.appendChild(panel);

        preferencesButton = document.createElement('button');
        preferencesButton.type = 'button';
        preferencesButton.className = 'sr-consent-settings';
        preferencesButton.textContent = copy.settings;
        preferencesButton.hidden = preference === null;
        preferencesButton.addEventListener('click', function () {
            panel.hidden = false;
            preferencesButton.hidden = true;
            actions.querySelector('button').focus();
        });
        document.body.appendChild(preferencesButton);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderPreferences, { once: true });
    else renderPreferences();
})();
