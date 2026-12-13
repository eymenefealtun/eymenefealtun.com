/*
 * Çerez onayı (KVKK / GDPR)
 * - Google Analytics 4 yalnızca ziyaretçi "Kabul et" derse yüklenir (onaydan önce Google'a hiçbir istek gitmez).
 * - "Kabul et", "Reddet" ve "Tercihler" eşit görünür; analitik kutusu önceden işaretli gelmez.
 * - Seçim, çerez değil tarayıcının yerel depolamasında (localStorage) tutulur ve sunucuya gönderilmez.
 * - Ziyaretçi seçimini sayfanın altındaki "Çerez ayarları" ile istediği zaman değiştirebilir.
 */
(function () {
    'use strict';

    var GA_ID = 'G-V9R3CJRECD';
    var STORAGE_KEY = 'cookieConsent';
    var CONSENT_VERSION = 1;          // Politika esaslı değişirse artırın: herkesten yeniden onay istenir.
    var CONSENT_MAX_AGE_DAYS = 365;   // Onay bir yıl sonra yeniden sorulur.

    var lang = (navigator.language || 'en').toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en';

    var TEXT = {
        tr: {
            title: 'Çerez tercihleri',
            body: 'Bu site, ziyaretleri anonim olarak ölçmek için yalnızca sizin onayınızla Google Analytics çerezleri kullanır. ' +
                'Onay verirseniz veriler Google\'ın yurt dışındaki (ABD) sunucularına aktarılır. Reddederseniz hiçbir analitik çerez kullanılmaz ve site aynı şekilde çalışır.',
            policy: 'Aydınlatma Metni ve Çerez Politikası',
            accept: 'Kabul et',
            reject: 'Reddet',
            prefs: 'Tercihler',
            save: 'Seçimi kaydet',
            acceptAll: 'Tümünü kabul et',
            rejectAll: 'Tümünü reddet',
            on: 'Açık',
            off: 'Kapalı',
            necessaryTitle: 'Zorunlu',
            necessaryBody: 'Yalnızca bu tercihinizi tarayıcınızda saklar. Çerez değildir, sunucuya gönderilmez. Kapatılamaz.',
            alwaysOn: 'Her zaman açık',
            analyticsTitle: 'Analitik (Google Analytics)',
            analyticsBody: 'Kaç kişinin hangi sayfaları ziyaret ettiğini, nereden geldiğini ve hangi cihazı kullandığını ölçer. Veriler Google\'ın ABD\'deki sunucularına aktarılır.',
            settings: 'Çerez ayarları',
            privacy: 'Gizlilik ve Çerezler'
        },
        en: {
            title: 'Cookie preferences',
            body: 'With your consent only, this site uses Google Analytics cookies to measure visits anonymously. ' +
                'If you accept, data is transferred to Google\'s servers outside your country (USA). If you reject, no analytics cookies are used and the site works the same.',
            policy: 'Privacy Notice and Cookie Policy',
            accept: 'Accept',
            reject: 'Reject',
            prefs: 'Preferences',
            save: 'Save choice',
            acceptAll: 'Accept all',
            rejectAll: 'Reject all',
            on: 'On',
            off: 'Off',
            necessaryTitle: 'Strictly necessary',
            necessaryBody: 'Only stores this choice in your browser. It is not a cookie and is never sent to a server. Cannot be turned off.',
            alwaysOn: 'Always on',
            analyticsTitle: 'Analytics (Google Analytics)',
            analyticsBody: 'Measures how many people visit which pages, where they come from and which device they use. Data is transferred to Google\'s servers in the USA.',
            settings: 'Cookie settings',
            privacy: 'Privacy & Cookies'
        }
    };
    var t = TEXT[lang];
    var policyUrl = 'privacy.html#' + lang;

    /* ---------- Onay kaydı ---------- */

    function readConsent() {
        try {
            var rec = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (!rec || rec.version !== CONSENT_VERSION) return null;
            var ageDays = (Date.now() - new Date(rec.date).getTime()) / 86400000;
            if (!(ageDays >= 0 && ageDays < CONSENT_MAX_AGE_DAYS)) return null;
            return rec;
        } catch (e) {
            return null;
        }
    }

    function saveConsent(analytics) {
        var rec = { version: CONSENT_VERSION, analytics: !!analytics, date: new Date().toISOString() };
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rec)); } catch (e) { /* depolama kapalıysa her ziyarette yeniden sorulur */ }
        return rec;
    }

    /* ---------- Google Analytics ---------- */

    var gaLoaded = false;

    function loadAnalytics() {
        if (gaLoaded) return;
        gaLoaded = true;
        window['ga-disable-' + GA_ID] = false;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        // Reklam amaçlı tüm depolama kapalı; yalnızca analitik (onay verildiği için) açık.
        window.gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'granted'
        });
        window.gtag('js', new Date());
        window.gtag('config', GA_ID, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false
        });
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
        document.head.appendChild(s);
    }

    function deleteAnalyticsCookies() {
        var host = location.hostname;
        var domains = ['', host, '.' + host];
        var parts = host.split('.');
        if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
        document.cookie.split(';').forEach(function (c) {
            var name = c.split('=')[0].trim();
            if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid' || name.indexOf('_gat') === 0) {
                domains.forEach(function (d) {
                    document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
                });
            }
        });
    }

    function applyConsent(rec) {
        if (rec && rec.analytics) {
            loadAnalytics();
        } else {
            window['ga-disable-' + GA_ID] = true;
            deleteAnalyticsCookies();
            if (gaLoaded) {
                // Yüklenmiş GA'yı tamamen durdurmanın en güvenli yolu sayfayı yenilemek.
                location.reload();
            }
        }
    }

    /* ---------- Arayüz ---------- */

    var banner = null;

    function el(tag, attrs, text) {
        var e = document.createElement(tag);
        if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
        if (text) e.textContent = text;
        return e;
    }

    function closeBanner() {
        if (banner) { banner.remove(); banner = null; }
    }

    function choose(analytics) {
        var rec = saveConsent(analytics);
        closeBanner();
        applyConsent(rec);
    }

    function openBanner(showPrefs) {
        closeBanner();
        var current = readConsent();

        banner = el('div', { 'class': 'cc-banner', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'cc-title', lang: lang });
        // Banner içindeki boşluk tuşu, sayfadaki müzik kısayolunu tetiklemesin.
        banner.addEventListener('keyup', function (e) { e.stopPropagation(); });

        var inner = el('div', { 'class': 'cc-inner' });
        inner.appendChild(el('p', { 'class': 'cc-title', id: 'cc-title' }, t.title));

        var body = el('p', { 'class': 'cc-text' }, t.body + ' ');
        var link = el('a', { href: policyUrl }, t.policy);
        body.appendChild(link);
        inner.appendChild(body);

        var prefs = el('div', { 'class': 'cc-prefs' });

        var rowN = el('div', { 'class': 'cc-row' });
        var rowNText = el('div');
        rowNText.appendChild(el('p', { 'class': 'cc-row-title' }, t.necessaryTitle));
        rowNText.appendChild(el('p', { 'class': 'cc-row-text' }, t.necessaryBody));
        rowN.appendChild(rowNText);
        rowN.appendChild(el('span', { 'class': 'cc-always' }, t.alwaysOn));
        prefs.appendChild(rowN);

        var rowA = el('label', { 'class': 'cc-row', 'for': 'cc-analytics' });
        var rowAText = el('div');
        rowAText.appendChild(el('p', { 'class': 'cc-row-title' }, t.analyticsTitle));
        rowAText.appendChild(el('p', { 'class': 'cc-row-text' }, t.analyticsBody));
        rowA.appendChild(rowAText);
        // Açık/kapalı anahtarı; durumu yazıyla da gösterilir. Önceden açık gelmez.
        var control = el('span', { 'class': 'cc-control' });
        var state = el('span', { 'class': 'cc-state', 'aria-hidden': 'true' });
        var box = el('input', { type: 'checkbox', role: 'switch', id: 'cc-analytics', 'class': 'cc-switch' });
        box.checked = !!(current && current.analytics);
        function syncState() { state.textContent = box.checked ? t.on : t.off; }
        box.addEventListener('change', syncState);
        syncState();
        control.appendChild(state);
        control.appendChild(box);
        rowA.appendChild(control);
        prefs.appendChild(rowA);
        inner.appendChild(prefs);

        var actions = el('div', { 'class': 'cc-actions' });
        var btnReject = el('button', { type: 'button', 'class': 'cc-btn' });
        var btnPrefs = el('button', { type: 'button', 'class': 'cc-btn' });
        var btnAccept = el('button', { type: 'button', 'class': 'cc-btn' });

        // Tercihler açıkken butonlar "Tümünü reddet / Seçimi kaydet / Tümünü kabul et" olur;
        // böylece anahtarın durumundan bağımsız ne yapacakları açıkça anlaşılır.
        function setPrefsMode(open) {
            prefs.hidden = !open;
            btnReject.textContent = open ? t.rejectAll : t.reject;
            btnPrefs.textContent = open ? t.save : t.prefs;
            btnAccept.textContent = open ? t.acceptAll : t.accept;
        }
        setPrefsMode(!!showPrefs);

        btnReject.addEventListener('click', function () { choose(false); });
        btnAccept.addEventListener('click', function () { choose(true); });
        btnPrefs.addEventListener('click', function () {
            if (prefs.hidden) {
                setPrefsMode(true);
                box.focus();
            } else {
                choose(box.checked);
            }
        });

        actions.appendChild(btnReject);
        actions.appendChild(btnPrefs);
        actions.appendChild(btnAccept);
        inner.appendChild(actions);

        banner.appendChild(inner);
        document.body.appendChild(banner);
        (showPrefs ? box : btnReject).focus({ preventScroll: true });
    }

    function wireLinks() {
        // Kendi dili belirtilmiş bir bölümün içindeki (ör. gizlilik sayfasındaki TR/EN) metinlere dokunulmaz.
        function hasOwnLang(node) { return !!node.closest('[lang]:not(html)'); }
        document.querySelectorAll('[data-cookie-settings]').forEach(function (b) {
            if (!hasOwnLang(b)) b.textContent = t.settings;
            b.addEventListener('click', function (e) { e.preventDefault(); openBanner(true); });
        });
        document.querySelectorAll('[data-privacy-link]').forEach(function (a) {
            if (!hasOwnLang(a)) a.textContent = t.privacy;
            a.setAttribute('href', policyUrl);
        });
    }

    /* ---------- Başlat ---------- */

    function init() {
        wireLinks();
        var rec = readConsent();
        if (rec) {
            applyConsent(rec);
        } else {
            deleteAnalyticsCookies(); // süresi dolmuş/eski onaydan kalan çerezleri temizle
            openBanner(false);
        }
    }

    window.cookieConsent = { open: function () { openBanner(true); } };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
