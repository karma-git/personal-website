import {requireElement} from './dom.js';

if (location.pathname.startsWith('/ru/')) {
  const link = requireElement<HTMLAnchorElement>('#room-language');
  requireElement('#map-portrait').textContent = 'Портрет';
  link.href = '../../';
  link.lang = link.hreflang = 'en';
  link.textContent = 'EN';
  link.setAttribute('aria-label', 'Read in English');
}

// Direct room links stay in the standalone viewer. The homepage switches sites.
if (window.top === window) {
  requireElement<HTMLAnchorElement>('#room-language').href =
    location.pathname.startsWith('/ru/') ? '/room/' : '/ru/room/';
}
