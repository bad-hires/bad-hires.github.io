/* Google Analytics, loaded only after the visitor says yes (GDPR).

   TO TURN ANALYTICS ON: paste your Measurement ID between the quotes, e.g. 'G-XXXXXXXXXX'.
   That is the only change needed. Do not paste Google's <script> snippet into the HTML,
   because it would track visitors before they agree.

   While the ID is empty there is no banner, no cookie and no request to Google. */
const GA_ID = '';

(() => {
  if (!GA_ID) return;

  const KEY = 'analytics-consent';
  // Storage throws when it is blocked (privacy settings, some in-app browsers).
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const store = value => { try { localStorage.setItem(KEY, value); } catch { /* choice lasts this visit only */ } };

  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.append(script);
  };

  const deleteCookies = () => {
    const host = location.hostname;
    const domains = ['', host, `.${host}`, `.${host.replace(/^www\./, '')}`];
    document.cookie.split(';')
      .map(cookie => cookie.split('=')[0].trim())
      .filter(name => name.startsWith('_ga'))
      .forEach(name => domains.forEach(domain => {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
      }));
  };

  const banner = document.createElement('div');
  banner.className = 'consent';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Cookie consent');
  banner.hidden = true;

  const text = document.createElement('p');
  const more = Object.assign(document.createElement('a'), { href: '/privacy.html', textContent: 'Details' });
  text.append('Can we count your visit? Google Analytics sets cookies, only if you say yes. ', more, '.');

  const buttons = document.createElement('div');
  const button = (label, onClick) => {
    const el = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
    el.addEventListener('click', onClick);
    buttons.append(el);
    return el;
  };
  const no = button('No', () => {
    store('false');
    banner.hidden = true;
    deleteCookies();
    if (loaded) location.reload(); // consent withdrawn: reload so the Google script is gone
  });
  button('Yes', () => {
    store('true');
    banner.hidden = true;
    load();
  });

  banner.append(text, buttons);
  // first in the page, so keyboard and screen reader users meet it first
  document.body.prepend(banner);

  document.querySelectorAll('[data-cookie-settings]').forEach(link => {
    link.hidden = false;
    link.addEventListener('click', () => {
      banner.hidden = false;
      no.focus();
    });
  });

  if (read() === 'true') load();
  else if (read() === null) banner.hidden = false;
})();
