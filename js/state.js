/* Global UI state of the list screen. */
'use strict';

// ---------- state ----------
const S = { ...emptyTripFilters, tab: trips ? 'active' : placement ? 'published' : 'all', status: '', q: '', from: '', to: '', day: '', body: '', cap: '', vol: '', wt: '', types: {}, sort: 'default', vat: false, page: 1,
            saved: store.get('saved', {}), taken: store.get('taken', {}), offers: {}, offerAt: {}, nav: store.get('nav-open', window.matchMedia('(min-width:1024px)').matches), theme: store.get('theme', 'light'), offerId: null };

const vatK = () => (S.vat ? 1.22 : 1);
