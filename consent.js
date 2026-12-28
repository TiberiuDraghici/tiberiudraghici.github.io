/* Consimțământ cookie-uri. Google Analytics 4 se încarcă numai după acord. */
(() => {
    const KEY = 'cookie_consent';
    const GA_ID = 'G-K3S2FWQVRQ';
    const en = document.documentElement.lang === 'en';
    const t = en ? {
        title: 'Cookie preferences',
        before: 'We use strictly necessary cookies for site functionality and, only with your consent, analytics cookies to improve your experience. See our ',
        link: 'Cookie Policy',
        after: ' for details.',
        href: 'cookies.html',
        reject: 'Reject',
        accept: 'Accept'
    } : {
        title: 'Preferințe cookie-uri',
        before: 'Folosim cookie-uri strict necesare pentru funcționarea site-ului și, doar cu acordul dumneavoastră, cookie-uri de analiză pentru a îmbunătăți experiența. Detalii în ',
        link: 'Politica de cookie-uri',
        after: '.',
        href: 'cookie.html',
        reject: 'Refuză',
        accept: 'Acceptă'
    };

    let gaLoaded = false;
    let banner = null;
    let opener = null;

    const read = () => {
        try { return localStorage.getItem(KEY); } catch (_) { return null; }
    };
    const save = value => {
        try { localStorage.setItem(KEY, value); } catch (_) { /* stocare blocată: alegerea ține doar pe pagina curentă */ }
    };

    const loadAnalytics = () => {
        window['ga-disable-' + GA_ID] = false;
        if (gaLoaded) return;
        gaLoaded = true;
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
        document.head.appendChild(script);
        window.dataLayer = window.dataLayer || [];
        function gtag() { dataLayer.push(arguments); }
        window.gtag = gtag;
        gtag('js', new Date());
        gtag('config', 'G-K3S2FWQVRQ');
    };

    const deleteCookies = () => {
        const host = location.hostname;
        const domains = ['', host, '.' + host, '.tiberiudraghici.github.io'];
        ['_ga', '_ga_K3S2FWQVRQ'].forEach(name => {
            domains.forEach(domain => {
                document.cookie = name + '=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (domain ? '; domain=' + domain : '');
            });
        });
    };

    // Rezervă loc sub subsol și la derulare, ca bannerul să nu acopere linkurile sau elementul focalizat
    const reserve = () => {
        const height = banner && banner.classList.contains('show') ? banner.offsetHeight : 0;
        const footer = document.querySelector('footer');
        document.documentElement.style.scrollPaddingBottom = height ? height + 'px' : '';
        if (footer) footer.style.marginBottom = height ? height + 'px' : '';
    };

    const hide = () => {
        if (!banner) return;
        banner.classList.remove('show');
        reserve();
        if (opener) opener.focus({ preventScroll: true });
        opener = null;
    };

    const choose = value => {
        save(value);
        hide();
        if (value === 'accepted') {
            loadAnalytics();
            return;
        }
        window['ga-disable-' + GA_ID] = true;
        deleteCookies();
        if (gaLoaded) window.location.reload();
    };

    const build = () => {
        banner = document.createElement('div');
        banner.className = 'consent';
        banner.setAttribute('role', 'dialog');
        banner.setAttribute('aria-label', t.title);
        banner.tabIndex = -1;
        banner.innerHTML =
            '<div class="consent-text"><p class="consent-title">' + t.title + '</p>' +
            '<p>' + t.before + '<a href="' + t.href + '">' + t.link + '</a>' + t.after + '</p></div>' +
            '<div class="consent-actions">' +
            '<button type="button" class="consent-reject">' + t.reject + '</button>' +
            '<button type="button" class="consent-accept">' + t.accept + '</button></div>';
        banner.querySelector('.consent-reject').addEventListener('click', () => choose('rejected'));
        banner.querySelector('.consent-accept').addEventListener('click', () => choose('accepted'));
        banner.addEventListener('keydown', e => { if (e.key === 'Escape' && read()) hide(); });
        const skip = document.querySelector('.skip');
        if (skip) skip.after(banner); else document.body.prepend(banner);
    };

    const show = () => {
        if (!banner) build();
        void banner.offsetWidth; // pornește tranziția de la starea ascunsă
        banner.classList.add('show');
        reserve();
    };

    document.addEventListener('click', e => {
        const trigger = e.target.closest('[data-cookie-settings]');
        if (!trigger) return;
        e.preventDefault();
        opener = trigger;
        show();
        banner.focus({ preventScroll: true });
    });
    window.addEventListener('resize', reserve);
    // Pagină restaurată din istoric după ce consimțământul a fost retras în altă parte
    window.addEventListener('pageshow', e => {
        if (!e.persisted) return;
        const value = read();
        if (gaLoaded && value === 'rejected') {
            window['ga-disable-' + GA_ID] = true;
            deleteCookies();
            window.location.reload();
        } else if (value) {
            hide();
        }
    });

    const stored = read();
    if (stored === 'accepted') loadAnalytics();
    else if (stored === 'rejected') deleteCookies();
    else show();
})();
