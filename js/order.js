/* Order page: opens from a card, hash routing, price panel with counter-offer and timer. */
'use strict';

// ---------- order detail: click a card → full version ----------
const ILL = ['assets/img/extras/fuel.svg', 'assets/img/extras/insurance.svg', 'assets/img/extras/bonus.svg'];
const OFFER_TTL = 30 * 60 * 1000;
const timerText = (ms) => { if (ms <= 0) return 'Время ожидания истекло'; const t = Math.ceil(ms / 1000); return 'Ожидание ответа ' + String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
setInterval(() => {
  const at = S.offerAt[V.id];
  if (!at) return;
  const timer = document.querySelector('.wtimer');
  if (!timer) return;
  const label = timerText(OFFER_TTL - (Date.now() - at));
  if (timer.textContent !== label) timer.textContent = label;
}, 1000);
const V = { id: null, edit: false, seg: 'tariff', pay: true, map: false, only: false, closed: {}, docs: {}, section: 'manager', odocs: { 0: true, 1: true, 2: true }, /* «Прочие условия» open by default */ offer: '' , listY: 0 };

// «Прочие условия»: a stable per-order subset of each list (mock data)
const OTHER_REQS = ['Медицинская книжка', 'Санитарная обработка', 'Отслеживание машины', 'Погрузка/разгрузка силами водителя', 'Возврат тары', 'Смартфон'];
const OTHER_EQUIP = ['Гидроборт', 'Сдвижные стойки', 'Крепежные ремни 6 шт'];
// «Дополнительная информация»: free-text comment from the cargo owner (mock data)
const OWNER_NOTES = [
  'Въезд на склад по пропуску — данные водителя и госномер прислать за сутки до погрузки. Погрузка с рампы, ждём не дольше 2 часов, дальше простой оплачиваем по договору.',
  'Груз хрупкий: паллеты не штабелировать, обязательно закрепить ремнями. На выгрузке получатель проверяет пломбу и пересчитывает места при водителе.',
  'Окно выгрузки строго по записи, при опоздании больше чем на час запись переносится на следующий день. Просим заранее предупреждать о задержках диспетчеру.',
  'Температурный режим держать всю дорогу, распечатку с термописца отдать на выгрузке. Перед погрузкой кузов должен быть охлаждён до +4 °С.',
  'Документы забрать у кладовщика на втором КПП. Оригиналы ТН и ТТН вернуть почтой или курьером в течение 10 дней — без них оплата не проводится.',
  'На территории склада скорость не больше 5 км/ч, водитель в жилете и закрытой обуви. Курить можно только в отведённом месте у ворот.',
  'Возможна догрузка попутно по маршруту до 2 паллет — согласуем отдельно, доплата сверху. Оплата по факту доставки, без отсрочки.',
  'Получатель — торговая сеть, нужна медкнижка и санобработка кузова с отметкой. Без справки машину на выгрузку не пустят.',
];
// «Прочие условия» header button: same mechanics as the route's expand/collapse-all
const ODOCS_N = 3;
function oallBtn() {
  const anyOpen = Array.from({ length: ODOCS_N }, (x, i) => i).some((i) => V.odocs[i]); const t = anyOpen ? 'Свернуть все пункты' : 'Раскрыть все пункты';
  return '<button type="button" class="xall" data-d="oall" aria-label="' + t + '" title="' + t + '">' + (anyOpen ? EXPAND_ALL : COLLAPSED_ALL) + '</button>';
}
// the cold-chain note only makes sense for refrigerated / isothermal bodies
function ownerNote(o) {
  const pool = OWNER_NOTES.filter((t) => tempMode(o.body) !== 'Не требуется' || !/Температурный режим/.test(t));
  return pool[hashStr(o.id + 'n') % pool.length];
}
function pickSome(list, seed, min) {
  const h = hashStr(seed); const out = list.filter((x, i) => (h >> i) & 1);
  return out.length >= min ? out : list.slice(0, Math.max(min, out.length));
}

function detailHTML(o) {
  const X = orderInfo(o);
  const k = vatK();
  const price = listedPrice(o) * k;
  const saved = !!S.saved[o.id], taken = !!S.taken[o.id], offered = S.offers[o.id];
  const gross = Math.round(o.kg * 1.05 / 10) * 10;
  const cargoLine = esc(o.cargo) + ' — ' + o.pl + ' плт, Бр./Нетто (кг): ' + nf(gross) + '/' + nf(o.kg) + ', Стоимость: ' + money(X.cargoValue);
  let h = '';
  // head
  h += '<div class="dhead phead"><button type="button" class="dback" data-d="back">' + DI.back + (trips ? 'К моим перевозкам' : 'К грузам') + '</button><span class="phead-sp"></span>' +
    (trips ? '' : '<button type="button" class="sq" data-d="share" data-tip="Поделиться заявкой" aria-label="Поделиться заявкой">' + DI.share + '</button>' +
    '<button type="button" class="sq" data-d="save" aria-pressed="' + saved + '" data-tip="' + (saved ? 'Убрать из избранного' : 'В избранное') + '" aria-label="' + (saved ? 'Убрать из избранного' : 'В избранное') + '">' + BOOK24 + '</button>') + '</div>';
  h += '<div class="dl">';
  // summary
  const mpt = (k, city, day, key) => '<div class="mpt ' + k + '"><i></i><span><span class="c">' + esc(city) + '</span><span class="w">' + winHTML(day, key) + '</span></span></div>';
  h += '<section class="dcard dsum" aria-label="Заявка ' + o.id + '">' +
    '<div class="mdsum"><div class="mdtop"><h2>' + o.id + '</h2><div class="minis"><span class="mini" data-tip="Заявку просматривали">' + sqb(SQ_B, 'sqmB') + EYE16 + X.views + '</span><span class="mini" data-tip="Рейтинг заявки">' + sqb(SQ_B, 'sqmB') + I.star + X.oRating + '</span></div></div>' +
    '<div class="mroute">' + mpt('ld', o.from, o.fromDay, o.id + 'f') + (o.stops ? '<div class="mstops"><i></i><span>+' + o.stops + ' ' + stopsWord(o.stops) + ' в рейсе</span></div>' : '') + mpt('ul', o.to, o.toDay, o.id + 't') + '</div></div>' +
    '<div class="rbox">' +
    '<div><div class="c" title="' + esc(o.from) + '">' + esc(o.from) + '</div><div class="w">' + winHTML(o.fromDay, o.id + 'f') + '</div></div>' +
    '<div class="mid2"><div class="arr2">' + DI.arrS + (o.stops ? '<span class="plus2" title="Промежуточные точки">+' + o.stops + '</span>' : '<span class="plus2" title="Без промежуточных точек" aria-label="Без промежуточных точек">—</span>') + DI.arrS + '</div><span class="km2">' + nf(o.dist) + ' км</span></div>' +
    '<div class="end"><div class="c" title="' + esc(o.to) + '">' + esc(o.to) + '</div><div class="w">' + winHTML(o.toDay, o.id + 't') + '</div></div></div>' +
    '<div class="co"><span class="ava" aria-hidden="true">' + X.ini + '</span><span class="coname"><b>' + esc(X.company) + '</b><button type="button" data-d="profile">Профиль компании</button></span>' +
    '<div class="minis"><button type="button" class="mini" data-d="chat" data-tip="Начать чат с грузовладельцем" aria-label="Чат с ' + esc(X.company) + '">' + sqb(SQ_B, 'sqmB') + '<span class="chat">' + DI.chat + '</span>Чат</button>' +
    '<span class="mini" data-tip="Рейтинг грузовладельца">' + sqb(SQ_B, 'sqmB') + I.star + o.rating + '</span></div><span class="vsep" aria-hidden="true"></span>' +
    '<div class="minis"><span class="mini" data-tip="Заявку просматривали">' + sqb(SQ_B, 'sqmB') + EYE16 + X.views + '</span><span class="mini" data-tip="Рейтинг заявки">' + sqb(SQ_B, 'sqmB') + I.star + X.oRating + '</span></div></div></section>';
  // tabs
  h += '<div class="dtabs" role="tablist" aria-label="Разделы заявки">' +
    [['cond', 'Условия перевозки'], ['route', 'Маршрут и груз'], ['extra', 'Дополнительно'], ['docs', 'Документы']].map(([id, t], i) => '<button type="button" class="tab' + (i === 0 ? ' on' : '') + '" data-d="jump" data-to="' + id + '">' + t + '</button>').join('') + '</div>';
  // conditions
  const kv = (k, v) => '<div class="kv"><span>' + k + '</span><b>' + v + '</b></div>';
  const nCargo = X.pts.filter((p) => p.kind === 'ld').length || 1;
  const cargoWord = nCargo % 10 === 1 && nCargo % 100 !== 11 ? 'груз' : [2, 3, 4].indexOf(nCargo % 10) > -1 && [12, 13, 14].indexOf(nCargo % 100) === -1 ? 'груза' : 'грузов';
  h += '<section class="dcard dsec" id="d-cond" aria-label="Условия перевозки"><div class="cond">' +
    '<div class="cgrp"><h2>Требования к транспорту</h2><div class="kvs">' +
      kv('Тип кузова', esc(bodyKind(o.body))) + kv('Грузоподъемность', o.t + ' т | ' + o.m3 + ' м³') +
      kv('Тип погрузки', loadType(o.body)) + kv('Температурный режим', tempMode(o.body)) + '</div></div>' +
    '<div class="cgrp"><h2>Груз</h2><div class="kvs">' +
      kv('Количество', nCargo + ' ' + cargoWord) + kv('Упаковка', o.pl + ' Плт.') +
      kv('Категория груза', esc(o.cargo)) + kv('Стоимость груза', money(X.cargoValue)) + '</div></div>' +
    '<div class="cgrp wide"><div class="rhd"><h2>Прочие условия</h2>' + oallBtn() + '</div><div class="docs">' +
      [['Дополнительно', pickSome(OTHER_REQS, o.id + 'r', 2)], ['Дополнительное оборудование', pickSome(OTHER_EQUIP, o.id + 'e', 1)]].map((d, i) => {
        const open = !!V.odocs[i];
        return '<div class="doc' + (open ? ' open' : '') + '"><button type="button" class="dhd" data-d="odoc" data-i="' + i + '" aria-expanded="' + open + '"><span>' + d[0] + '</span><span class="ttag ld">' + d[1].length + ' шт.</span>' + CHEV24 + '</button><p class="dnote">' + esc(d[1].join(', ')) + '</p></div>';
      }).join('') +
      '<div class="doc' + (V.odocs[2] ? ' open' : '') + '"><button type="button" class="dhd" data-d="odoc" data-i="2" aria-expanded="' + !!V.odocs[2] + '"><span>Дополнительная информация</span>' + CHEV24 + '</button><p class="dnote">' + esc(ownerNote(o)) + '</p></div>' +
      '</div></div>' +
  '</div></section>';
  h += orderRouteHTML(o, X, price, cargoLine);
  // extras
  h += '<section class="dcard dsec" id="d-extra"><h2>Дополнительно</h2><div class="extras">' + EXTRAS.map((x, i) => '<div class="xitem"><img src="' + ILL[i] + '" alt=""><span><b>' + x[0] + '<button type="button" class="info" data-d="info" data-i="' + i + '" aria-label="Подробнее: ' + x[0] + '">' + INFO + '</button></b><small>' + x[1] + '</small></span></div>').join('') + '</div></section>';
  h += orderDocsHTML(DOCS);
  h += '</div>';
  // right panel: tariff / counter-offer (edit → sent with timer)
  const canCounter = !trips && o.tags.includes('Встречное');
  const counter = canCounter && V.seg === 'counter';
  const pending = canCounter && offered && !taken;
  const editing = counter && (!pending || V.edit);
  const left = pending ? Math.max(0, OFFER_TTL - (Date.now() - (S.offerAt[o.id] || Date.now()))) : 0;
  const payHTML = '<div class="pay' + (V.pay ? '' : ' closed') + '"><button type="button" data-d="pay" aria-expanded="' + V.pay + '">Способы оплат' + CHEV16 + '</button><div class="prows">' +
      '<div>Стандартная оплата<b>за ' + X.payDays + ' дней</b></div>' +
      '<div><b>Начислим бонусов</b><span class="bonus">' + COIN + '+' + o.bonus + '</span></div></div></div>';
  let body, ctaHTML;
  if (!counter) {
    body = '<div class="cost"><small>Стоимость перевозки</small><b>' + money(price) + '</b></div>';
    ctaHTML = trips ? '<div class="cost"><small>Статус заявки</small><span>' + tripStatus(S.taken[o.id]) + '</span></div>' : taken ? '<button type="button" class="big2 done" disabled>Забронировано</button>' : '<button type="button" class="big2" data-d="take">Забрать груз</button>';
  } else if (editing) {
    body = '<div class="obox"><label class="ofield2" for="dOffer"><span class="sr">Ваша цена, ₽</span><input id="dOffer" inputmode="numeric" autocomplete="off" value="' + nf(V.offer || offered || Math.round(price * 1.1 / 1000) * 1000) + '"><span>₽</span></label>' +
      '<button type="button" class="osend" data-d="send" aria-label="Отправить встречное предложение">' + CHEVR24 + '</button></div>';
    ctaHTML = '<button type="button" class="big2 sec2" data-d="close">Закрыть</button>';
  } else {
    body = '<div class="cost2"><div class="cost"><small>Начальная цена</small><b>' + money(price) + '</b></div>' +
      '<div class="cost mine"><small>Ваше предложение</small><b>' + money(offered) + '</b></div></div>';
    ctaHTML = '<button type="button" class="big2" data-d="edit">Изменить предложение</button>';
  }
  h += '<aside class="dr">' + (pending ? '<div class="wbanner" role="status"><span class="wtimer">' + timerText(left) + '</span></div>' : '') +
    '<div class="dcard panel' + (pending ? ' under' : '') + '">' + (canCounter ? '<div class="seg" role="tablist" aria-label="Цена">' +
    '<button type="button" role="tab" data-d="seg" data-seg="tariff" aria-selected="' + !counter + '">Тариф заказчика</button>' +
    '<button type="button" role="tab" data-d="seg" data-seg="counter" aria-selected="' + counter + '">Встречное</button></div>' : '') +
    body + (trips ? '' : payHTML) + ctaHTML +
    '<div class="pnote">Цены указаны <button type="button" data-d="vat" aria-label="Переключить НДС">' + (S.vat ? 'с учетом НДС 22%' : 'без НДС') + CHEV16 + '</button></div>' +
    '</div></aside>';
  return h;
}

function orderRouteCargoSwitch(only, large = false) {
  return '<button type="button" class="only" role="switch" aria-checked="' + only +
    '" data-d="only">Показать только грузы<span class="sw' + (large ? ' lg' : '') + (only ? ' on' : '') + '"></span></button>';
}

function orderRouteToggleButton(expanded) {
  const label = expanded ? 'Свернуть все точки' : 'Раскрыть все точки';
  return '<button type="button" class="xall" data-d="all" aria-label="' + label + '" title="' + label + '">' +
    (expanded ? EXPAND_ALL : COLLAPSED_ALL) + '</button>';
}

function orderRouteHTML(o, X, price, cargoLine, state = V, embedded = false) {
  const anyOpen = X.pts.some((p, i) => !state.closed[i]);
  let h = '<section class="dcard dsec' + (state.only ? ' only-cargo' : '') + '" id="' + (embedded ? 'trip-order-route' : 'd-route') + '">' +
    (embedded ? '' : '<div class="rhd"><h2>Маршрут</h2>' + orderRouteCargoSwitch(state.only) +
      orderRouteToggleButton(anyOpen) + '</div>') +
    (o.dist ? '<div class="map' + (state.map ? ' open' : '') + '"><img src="' + MAP_SRC + '" alt="Карта маршрута ' + esc(o.from) + ' — ' + esc(o.to) + '">' +
    '<span class="mpill">' + nf(o.dist) + ' км — ' + (price / o.dist).toFixed(2).replace('.', ',') + ' ₽/км</span>' +
    '<button type="button" class="mbtn" data-d="map" aria-expanded="' + state.map + '">' + (state.map ? 'Скрыть карту' : 'Показать карту') + CHEV16 + '</button></div>' : '') + '<div class="stops">';
  X.pts.forEach((p, i) => {
    const closed = !!state.closed[i];
    const label = p.kind === 'ld' ? 'Погрузка' : 'Разгрузка';
    h += '<div class="stop ' + p.kind + (closed ? ' closed' : '') + '"><span class="num ' + p.kind + '">' + (i + 1) + '</span>' +
      '<button type="button" class="shead" data-d="stop" data-i="' + i + '" aria-expanded="' + !closed + '">' + (p.rating ? '<span class="rpill">' + I.star + esc(p.rating) + '</span>' : '') + '<span class="sc">' + esc(p.city) + '</span>' + CHEV24.replace('<svg ', '<svg class="chev" ') + '</button>' +
      '<span class="rail ' + p.kind + '"><span class="ring"></span></span><div class="sbody">' +
      '<div class="scard addr"><div class="trow ' + p.kind + '"><span class="ttag">' + label + (p.part ? ' (частичная)' : '') + '</span>' + (p.window ? esc(p.window) : plainWin(p.day, p.key)) + '</div>' +
        '<button type="button" class="geo txt" data-d="geo" data-geo="' + esc(p.addr) + '" aria-label="Скопировать адрес ' + esc(p.addr) + '">' + esc(p.addr) + GEO_ICONS + '</button>' +
        (p.geo ? '<button type="button" class="geo" data-d="geo" data-geo="' + esc(p.geo) + '" aria-label="Скопировать координаты ' + esc(p.geo) + '">' + esc(p.geo) + GEO_ICONS + '</button>' : '') +
        (p.site ? '<span>' + esc(p.site) + '</span>' : '') + '</div>' +
      (p.cargos ? p.cargos.map((cargo, index) => '<div class="scard"><small>Груз ' + (index + 1) + '</small><span>' +
        placementCargoLine(cargo) + '</span></div>').join('') : '<div class="scard"><small>Груз 1</small><span>' + cargoLine + '</span></div>') +
      (p.note ? '<div class="scard cmt"><small>Комментарий</small><span>' + esc(p.note) + '</span></div>' : '') + '</div></div>';
  });
  h += '</div></section>';
  return h;
}

function handleOrderRouteAction(route, button, state, controls = route) {
  const stops = [...route.querySelectorAll('[data-d="stop"]')];
  switch (button.dataset.d) {
    case 'only':
      state.only = !state.only;
      route.classList.toggle('only-cargo', state.only);
      button.setAttribute('aria-checked', state.only);
      button.querySelector('.sw').classList.toggle('on', state.only);
      return;
    case 'map':
      state.map = !state.map;
      route.querySelector('.map').classList.toggle('open', state.map);
      button.setAttribute('aria-expanded', state.map);
      button.firstChild.textContent = state.map ? 'Скрыть карту' : 'Показать карту';
      return;
    case 'geo': {
      const done = () => {
        button.classList.add('done');
        showTip(button, 'Скопировано');
        clearTimeout(button._t);
        button._t = setTimeout(() => { button.classList.remove('done'); hideInfo(); }, 1600);
      };
      try { navigator.clipboard.writeText(button.dataset.geo).then(done, done); } catch (err) { done(); }
      return;
    }
    case 'all':
    case 'stop': {
      const toggleAll = button.dataset.d === 'all';
      const closeAll = stops.some((stop) => !state.closed[stop.dataset.i]);
      for (const stop of toggleAll ? stops : [button]) {
        const index = stop.dataset.i;
        const closed = toggleAll ? closeAll : !state.closed[index];
        state.closed[index] = closed;
        stop.closest('.stop').classList.toggle('closed', closed);
        stop.setAttribute('aria-expanded', !closed);
      }
      const all = controls.querySelector('[data-d="all"]');
      const expanded = stops.some((stop) => !state.closed[stop.dataset.i]);
      const label = expanded ? 'Свернуть все точки' : 'Раскрыть все точки';
      all.setAttribute('aria-label', label);
      all.title = label;
      all.innerHTML = expanded ? EXPAND_ALL : COLLAPSED_ALL;
      break;
    }
  }
}

function orderDocsHTML(documents) {
  return '<section class="dcard dsec" id="d-docs"><h2>Документы</h2><div class="docs">' +
    (documents.length ? documents.map((d, i) => { const open = !!V.docs[i]; return '<div class="doc' + (open ? ' open' : '') + '"><button type="button" class="dhd" data-d="doc" data-i="' + i + '" aria-expanded="' + open + '"><span>' + d[0] + '</span><span class="ttag ld">' + d[1] + ' шт.</span>' + CHEV24 + '</button><p class="dnote">' + d[2] + '</p></div>'; }).join('') : '<p>Документы пока не добавлены</p>') + '</div></section>';
}

const mainEl = document.querySelector('.main');
const detailEl = document.createElement('div');
detailEl.id = 'detail';
mainEl.appendChild(detailEl);

function renderDetail() {
  const o = ALL.find((x) => x.id === V.id);
  if (!o) return;
  detailEl.innerHTML = placement ? placementDetailHTML(o) : detailHTML(o);
}
function showDetail(id, push) {
  const o = ALL.find((x) => x.id === id);
  if (!o) return hideDetail(false);
  if ((placement && !placementOrders.has(id)) || (trips && !S.taken[id])) return hideDetail(false);
  if (trips) {
    if (V.id === id && tripDrawer.open) return;
    const tab = tripTab(S.taken[id]);
    if (!push && S.tab !== tab) { S.tab = tab; render(); }
    V.id = id;
    V.tripOpenedFromList = push;
    if (push) history.pushState({ trip: id }, '', '#' + encodeURIComponent(id));
    openTripDrawer(o);
    return;
  }
  if (o.pickup && !placement) return location[push ? 'assign' : 'replace']('?view=created&id=' + encodeURIComponent(id));
  if (V.id === null) V.listY = window.innerWidth >= 768 ? mainEl.scrollTop : window.scrollY;
  if (V.id !== id) Object.assign(V, { edit: false, seg: 'tariff', pay: true, map: false, only: false, closed: {}, docs: {}, section: 'manager', odocs: { 0: true, 1: true, 2: true }, offer: '' });
  V.id = id;
  if (push) { try { history.pushState({ order: id }, '', '#' + encodeURIComponent(id)); } catch (e) {} }
  mainEl.classList.add('is-detail');
  renderDetail();
  if (window.innerWidth >= 768) mainEl.scrollTop = 0;
  else window.scrollTo(0, 0);
  const b = detailEl.querySelector('.dback'); if (b) b.focus({ preventScroll: true });
}
function hideDetail(push) {
  if (V.id === null) return;
  if (trips) {
    if (push && V.tripOpenedFromList && history.state?.trip === V.id) { history.back(); return; }
    if (push) history.replaceState({}, '', location.pathname + location.search);
    const id = V.id;
    V.id = null;
    closeTripDrawer();
    if (!tripDrawer.contains(document.activeElement) && document.activeElement !== document.body) return;
    $('list').querySelector('.order[data-id="' + CSS.escape(id) + '"]')?.focus({ preventScroll: true });
    return;
  }
  const id = V.id; V.id = null;
  if (push) { try { history.pushState({}, '', location.pathname + location.search); } catch (e) {} }
  mainEl.classList.remove('is-detail');
  render();
  if (window.innerWidth >= 768) mainEl.scrollTop = V.listY;
  else window.scrollTo(0, V.listY);
  const card = document.querySelector('.order[data-id="' + id + '"]'); if (card) card.focus({ preventScroll: true });
}
const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); if (id && ALL.some((x) => x.id === id)) showDetail(id, false); else hideDetail(false); };
window.addEventListener('popstate', fromHash);
window.addEventListener('hashchange', fromHash);

// open from the list: any click on a card that isn't one of its buttons
$('list').addEventListener('click', (e) => {
  if (e.target.closest('button,a,input,select,summary')) return;
  const c = e.target.closest('.order[data-id]'); if (c) showDetail(c.dataset.id, true);
});
$('list').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const c = e.target.closest('.order[data-id]'); if (!c || e.target !== c) return;
  e.preventDefault(); showDetail(c.dataset.id, true);
});
// «Поиск грузов» in the menu returns to the list
document.querySelectorAll('#side .nv.on, .bnav .bn.on').forEach((a) => a.addEventListener('click', (e) => { if (V.id !== null) { e.preventDefault(); hideDetail(true); } }));

detailEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-d]'); if (!b) return;
  const o = ALL.find((x) => x.id === V.id); if (!o) return;
  const X = placement ? placementOrderInfo(o) : orderInfo(o);
  const route = b.closest('#d-route');
  if (route) { handleOrderRouteAction(route, b, V); return; }
  switch (b.dataset.d) {
    case 'back': if (history.state && history.state.order) history.back(); else hideDetail(true); break;
    case 'placement-edit':
    case 'placement-copy': {
      const mode = b.dataset.d === 'placement-edit' ? 'edit' : 'copy';
      detailEl.querySelector('.placement-detail-menu').open = false;
      location.assign('?view=create&' + mode + '=' + encodeURIComponent(o.id));
      break;
    }
    case 'share':
      detailEl.querySelector('.placement-detail-menu')?.removeAttribute('open');
 try { navigator.clipboard.writeText(location.href).then(() => toast('Ссылка на заявку ' + o.id + ' скопирована'), () => toast('Заявка ' + o.id)); } catch (err) { toast('Заявка ' + o.id); } break;
    case 'save': if (S.saved[o.id]) { delete S.saved[o.id]; toast('Убрано из избранного'); } else { S.saved[o.id] = true; toast('Добавлено в избранное'); } store.set('saved', S.saved); renderDetail(); break;
    case 'profile': toast('Профиль компании ' + X.company + ' — в следующей итерации'); break;
    case 'chat': toast('Чат с ' + X.company + ' откроется здесь'); break;
    case 'jump': { V.section = b.dataset.to; detailEl.querySelectorAll('.dtabs .tab').forEach((t) => { t.classList.toggle('on', t === b); if (placement) t.setAttribute('aria-current', t === b ? 'location' : 'false'); }); const s = $('d-' + b.dataset.to); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
    case 'seg': V.seg = b.dataset.seg; if (V.seg === 'tariff') V.edit = false; renderDetail(); if (V.seg === 'counter') { const f = $('dOffer'); if (f) { f.focus(); f.select(); } } break;
    case 'pay': V.pay = !V.pay; b.closest('.pay').classList.toggle('closed', !V.pay); b.setAttribute('aria-expanded', V.pay); break;
    case 'vat': S.vat = !S.vat; renderDetail(); break;
    case 'info': showInfo(b); break;
    case 'odoc': { const i = +b.dataset.i; V.odocs[i] = !V.odocs[i]; b.closest('.doc').classList.toggle('open', V.odocs[i]); b.setAttribute('aria-expanded', V.odocs[i]); const ob = detailEl.querySelector('[data-d="oall"]'); if (ob) ob.outerHTML = oallBtn(); break; }
    case 'oall': { const anyOpen = Array.from({ length: ODOCS_N }, (x, i) => i).some((i) => V.odocs[i]); for (let i = 0; i < ODOCS_N; i++) V.odocs[i] = !anyOpen; renderDetail(); const nb = detailEl.querySelector('[data-d="oall"]'); if (nb) nb.focus(); break; }
    case 'doc': { const i = +b.dataset.i; V.docs[i] = !V.docs[i]; b.closest('.doc').classList.toggle('open', V.docs[i]); b.setAttribute('aria-expanded', V.docs[i]); break; }
    case 'take': location.href = 'checkout.html?id=' + encodeURIComponent(o.id); break;
    case 'close': V.seg = 'tariff'; V.edit = false; V.offer = ''; renderDetail(); break;
    case 'edit': V.edit = true; renderDetail(); { const f = $('dOffer'); if (f) { f.focus(); f.select(); } } break;
    case 'send': {
      const f = $('dOffer'); const v = parseInt((f ? f.value : '').replace(/\s/g, ''), 10);
      if (!v || v <= 0) { toast('Введите сумму больше нуля'); if (f) f.focus(); return; }
      S.offers[o.id] = v; S.offerAt[o.id] = Date.now(); V.offer = ''; V.edit = false; renderDetail(); toast('Встречное предложение ' + money(v) + ' отправлено');
      break;
    }
  }
});
function showInfo(b) {
  const tip = $('navTip'); if (!tip) return;
  tip.textContent = EXTRAS[+b.dataset.i][2];
  tip.style.whiteSpace = 'normal'; tip.style.width = '280px'; tip.style.height = 'auto'; tip.style.fontSize = '12px'; tip.style.lineHeight = '16px'; tip.style.fontWeight = '400'; tip.style.padding = '8px 12px';
  const r = b.getBoundingClientRect();
  tip.style.left = Math.min(r.right + 12, window.innerWidth - 292) + 'px'; tip.style.top = (r.top + r.height / 2) + 'px';
  requestAnimationFrame(() => tip.classList.add('show'));
}
function showTip(el, text) {
  const tip = $('navTip'); if (!tip) return;
  tip.style.cssText = ''; tip.textContent = text;
  const ic = [...el.querySelectorAll('.gi')].find((x) => getComputedStyle(x).display !== 'none');
  const r = (ic || el).getBoundingClientRect();
  tip.style.left = Math.max(8, Math.min(r.right + 12, window.innerWidth - tip.offsetWidth - 8)) + 'px'; tip.style.top = (r.top + r.height / 2) + 'px';
  requestAnimationFrame(() => tip.classList.add('show'));
}
$('list').addEventListener('mouseover', (e) => { const g = e.target.closest('[data-act="copy"]'); if (g && !g.contains(e.relatedTarget)) showTip(g, g.classList.contains('done') ? 'Скопировано' : 'Скопировать'); });
$('list').addEventListener('mouseout', (e) => { const g = e.target.closest('[data-act="copy"]'); if (g && !g.contains(e.relatedTarget)) hideInfo(); });
detailEl.addEventListener('mouseover', (e) => { const g = e.target.closest('.geo'); if (g && !g.contains(e.relatedTarget)) showTip(g, g.classList.contains('done') ? 'Скопировано' : 'Скопировать'); });
detailEl.addEventListener('mouseout', (e) => { const g = e.target.closest('.geo'); if (g && !g.contains(e.relatedTarget)) hideInfo(); });
detailEl.addEventListener('focusin', (e) => { const g = e.target.closest('.geo'); if (g && g.matches(':focus-visible')) showTip(g, 'Скопировать'); });
detailEl.addEventListener('focusout', (e) => { if (e.target.closest('.geo')) hideInfo(); });
const hideInfo = () => { const tip = $('navTip'); if (!tip) return; tip.classList.remove('show'); setTimeout(() => { if (!tip.classList.contains('show')) { tip.style.cssText = ''; } }, 150); };
detailEl.addEventListener('mouseover', (e) => { const b = e.target.closest('.info'); if (b) showInfo(b); });
// small stat chips (views, ratings): tooltip with their meaning
detailEl.addEventListener('mouseover', (e) => { const t = e.target.closest('[data-tip]'); if (t && !t.contains(e.relatedTarget)) showTip(t, t.dataset.tip); });
detailEl.addEventListener('mouseout', (e) => { const t = e.target.closest('[data-tip]'); if (t && !t.contains(e.relatedTarget)) hideInfo(); });
detailEl.addEventListener('mouseout', (e) => { if (e.target.closest('.info')) hideInfo(); });
detailEl.addEventListener('focusout', (e) => { if (e.target.closest('.info')) hideInfo(); });
window.addEventListener('scroll', hideInfo, { passive: true });
// scroll-spy: highlight the anchor tab of the section in view
let spyRaf = 0;
window.addEventListener('scroll', () => {
  if (V.id === null || spyRaf) return;
  spyRaf = requestAnimationFrame(() => {
    spyRaf = 0;
    const tabs = detailEl.querySelectorAll('.dtabs .tab'); if (!tabs.length) return;
    let cur = tabs[0].dataset.to;
    tabs.forEach((t) => { const sec = $('d-' + t.dataset.to); if (sec && sec.getBoundingClientRect().top <= 150) cur = t.dataset.to; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = tabs[tabs.length - 1].dataset.to;
    tabs.forEach((t) => t.classList.toggle('on', t.dataset.to === cur));
  });
}, { passive: true });
detailEl.addEventListener('input', (e) => { if (e.target.id === 'dOffer') { e.target.value = e.target.value.replace(/[^\d\s]/g, ''); V.offer = e.target.value; } });
detailEl.addEventListener('keydown', (e) => { if (e.target.id === 'dOffer' && e.key === 'Enter') { e.preventDefault(); detailEl.querySelector('[data-d="send"]').click(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && V.id !== null && $('modal').hidden && !document.querySelector('.menu.open')) { if (history.state && history.state.order) history.back(); else hideDetail(true); } });
if (location.hash.length > 1) fromHash();

// sticky page head (component): «К грузам» + actions replace the app header while scrolling
const hdrSync = initPageHead(() => detailEl.querySelector('.phead'), () => mainEl.classList.contains('is-detail'));
new MutationObserver(hdrSync).observe(mainEl, { attributes: true, attributeFilter: ['class'] });

// Keep the price panel beside the internally scrolling order content.
function syncPricePanel() {
  const panel = detailEl.querySelector('.dr');
  if (!panel) return;
  const pin = mainEl.classList.contains('is-detail') && window.innerWidth >= 1024 && mainEl.scrollTop > 0;
  if (!pin) {
    panel.style.position = '';
    panel.style.top = '';
    panel.style.left = '';
    panel.style.width = '';
    panel.style.zIndex = '';
    return;
  }
  const width = window.innerWidth < 1280 ? 340 : 400;
  panel.style.position = 'fixed';
  panel.style.top = '84px';
  panel.style.left = (detailEl.getBoundingClientRect().right - width) + 'px';
  panel.style.width = width + 'px';
  panel.style.zIndex = '12';
}
mainEl.addEventListener('scroll', syncPricePanel, { passive: true });
window.addEventListener('resize', syncPricePanel);
new MutationObserver(syncPricePanel).observe(detailEl, { childList: true });
