import {requireElement} from './dom.js';

if (location.pathname.startsWith('/ru/')) {
  const link = requireElement<HTMLAnchorElement>('#room-language');
  link.href = '../../';
  link.lang = link.hreflang = 'en';
  link.textContent = 'EN';
  link.setAttribute('aria-label', 'Read in English');
}
