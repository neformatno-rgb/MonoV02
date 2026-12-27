/* Trip timeline and point confirmations in the My Trips drawer. */
'use strict';

const tripDrawer = trips ? document.createElement('dialog') : null;
const tripDetails = { order: null, info: null, points: {}, expanded: new Set(), segment: 'next' };
const tripChecksKey = (id) => 'trip-checks-' + id;
const tripChats = new Map();
let tripChatHeaderObserver;
const tripChatIcons = {
  search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>',
  attach: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.0975 20.3032C11.7046 20.6914 11.7036 21.3218 12.0953 21.7112C12.4869 22.1006 13.1228 22.1017 13.5156 21.7135L12.8066 21.0083L12.0975 20.3032ZM6.19966 14.2505C5.80682 14.6387 5.80582 15.2691 6.19743 15.6585C6.58903 16.048 7.22496 16.049 7.6178 15.6608L6.90873 14.9556L6.19966 14.2505ZM11.138 4.83599L10.4289 4.13085L2.54223 11.9243L3.2513 12.6294L3.96037 13.3346L11.8471 5.54113L11.138 4.83599ZM9.24372 18.5886L9.95279 19.2938L17.1547 12.1771L16.4456 11.472L15.7365 10.7668L8.53465 17.8835L9.24372 18.5886ZM13.4494 8.49235L12.7403 7.78721L6.19966 14.2505L6.90873 14.9556L7.6178 15.6608L14.1584 9.19749L13.4494 8.49235ZM12.8066 21.0083L13.5156 21.7135L15.5535 19.6996L14.8445 18.9945L14.1354 18.2894L12.0975 20.3032L12.8066 21.0083ZM14.8445 18.9945L15.5535 19.6996L20.8369 14.4788L20.1278 13.7736L19.4188 13.0685L14.1354 18.2894L14.8445 18.9945ZM16.4503 8.49711L17.1616 7.79422C15.9426 6.58199 13.9631 6.57885 12.7403 7.78721L13.4494 8.49235L14.1584 9.19749C14.5956 8.76552 15.3032 8.76664 15.739 9.2L16.4503 8.49711ZM16.4456 11.472L17.1547 12.1771C18.3775 10.9687 18.3806 9.00646 17.1616 7.79422L16.4503 8.49711L15.739 9.2C16.1748 9.63336 16.1737 10.3348 15.7365 10.7668L16.4456 11.472ZM3.24186 18.5791L2.53056 19.282C4.57693 21.317 7.89997 21.3223 9.95279 19.2938L9.24372 18.5886L8.53465 17.8835C7.26752 19.1356 5.21632 19.1324 3.95316 17.8762L3.24186 18.5791ZM3.2513 12.6294L2.54223 11.9243C0.48942 13.9528 0.484192 17.247 2.53056 19.282L3.24186 18.5791L3.95316 17.8762C2.69001 16.6201 2.69324 14.5867 3.96037 13.3346L3.2513 12.6294ZM20.1408 4.85027L20.8521 4.14738C17.9784 1.28956 13.3117 1.28216 10.4289 4.13085L11.138 4.83599L11.8471 5.54113C13.9442 3.46882 17.339 3.47421 19.4295 5.55316L20.1408 4.85027ZM20.1408 4.85027L19.4295 5.55316C21.5203 7.63235 21.5156 10.9964 19.4188 13.0685L20.1278 13.7736L20.8369 14.4788C23.72 11.6298 23.7256 7.00497 20.8521 4.14738L20.1408 4.85027Z" fill="currentColor"/></svg>',
  send: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.0576 2.0332C21.0704 2.03429 21.083 2.03651 21.0957 2.03809C21.1209 2.04121 21.146 2.04477 21.1709 2.0498C21.184 2.05246 21.197 2.05542 21.21 2.05859C21.2333 2.06428 21.2564 2.07074 21.2793 2.07812C21.2895 2.08141 21.2995 2.08525 21.3096 2.08887C21.3362 2.0984 21.3628 2.10826 21.3887 2.12012C21.3942 2.12266 21.3998 2.12528 21.4053 2.12793C21.4286 2.13912 21.4511 2.15194 21.4736 2.16504C21.4868 2.17265 21.4999 2.18025 21.5127 2.18848C21.5284 2.19857 21.5434 2.20965 21.5586 2.2207C21.5718 2.23025 21.5849 2.23978 21.5977 2.25C21.6257 2.27254 21.6537 2.29627 21.6797 2.32227C21.7329 2.37552 21.7777 2.43408 21.8164 2.49512C21.8223 2.50438 21.8275 2.514 21.833 2.52344C21.8449 2.54365 21.8559 2.56414 21.8662 2.58496C21.8731 2.59882 21.8795 2.61281 21.8857 2.62695C21.8951 2.6482 21.9033 2.66968 21.9111 2.69141C21.9143 2.70024 21.918 2.70886 21.9209 2.71777C21.9549 2.82146 21.9715 2.92908 21.9707 3.03711C21.9706 3.04623 21.9701 3.05532 21.9697 3.06445C21.9687 3.09516 21.9668 3.12573 21.9629 3.15625C21.9627 3.15785 21.9631 3.15953 21.9629 3.16113L21.7129 5.04102C20.8992 11.1436 18.9695 17.0444 16.0215 22.4492C15.8707 22.7257 15.5988 22.9149 15.2871 22.96C14.9752 23.0049 14.6594 22.9006 14.4365 22.6777C12.1518 20.3928 10.7855 17.3487 10.5957 14.123L10.5557 13.4463L9.87891 13.4062C6.65302 13.2165 3.60823 11.8494 1.32324 9.56445C1.10064 9.34171 0.996248 9.02655 1.04102 8.71484C1.08604 8.40317 1.27533 8.13036 1.55176 7.97949C6.95664 5.0314 12.8583 3.10177 18.9609 2.28809L20.8398 2.03809C20.8459 2.03728 20.8523 2.03683 20.8584 2.03613C20.8798 2.03369 20.9013 2.03231 20.9229 2.03125C20.9339 2.0307 20.945 2.02948 20.9561 2.0293H20.9717C21.0004 2.02928 21.029 2.03076 21.0576 2.0332ZM12.5254 12.8896L12.5918 14.0059C12.7255 16.2769 13.5481 18.441 14.9316 20.2197C17.2248 15.7005 18.7931 10.8483 19.5752 5.83984L12.5254 12.8896ZM18.1611 4.4248C13.1525 5.20687 8.29955 6.77511 3.78027 9.06836C5.55942 10.4526 7.72427 11.2765 9.99609 11.4102L11.1104 11.4756L18.1611 4.4248Z" fill="currentColor"/></svg>',
  call: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2 16 16 0 0 0 16 16 2 2 0 0 0 2-2v-3l-5-2-2 2a11 11 0 0 1-6-6l2-2-2-5Z"/></svg>',
};
const tripChatDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const tripSections = [
  ['route', 'В рейсе', 'routes'],
  ['order', 'Заявка', 'tracking'],
  ['messages', 'Чат', 'chat'],
  ['return', 'Обратный рейс', 'document-exchange'],
];

if (tripDrawer) {
  tripDrawer.className = 'trip-drawer';
  tripDrawer.setAttribute('aria-labelledby', 'trip-heading');
  const closeIcon = document.querySelector('#fFromFld .fld-clear svg').outerHTML;
  tripDrawer.innerHTML = '<div class="fd-scrim" data-trip="close" aria-hidden="true"></div>' +
    '<section class="fd trip-sheet"><nav class="trip-navigation" aria-label="Разделы перевозки">' +
    tripSections.map(([key, label, icon]) => '<button type="button" data-trip="section" data-section="' + key +
      '" aria-label="' + label + '" aria-pressed="' + (key === 'route') + '"' +
      (key === 'return' ? ' aria-disabled="true"' : '') + '>' +
      '<span class="trip-nav-icon trip-nav-' + icon + '" aria-hidden="true"></span>' +
      '<span class="tip trip-nav-tip" aria-hidden="true">' + label + '</span></button>').join('') +
    '</nav><div class="trip-content"><header class="fd-head">' +
    '<button type="button" class="fd-x" data-trip="close" aria-label="Закрыть перевозку" autofocus>' + closeIcon + '</button>' +
    '<h2 id="trip-heading">Перевозка</h2>' +
    '<details class="trip-options"><summary class="sq" aria-label="Действия с заявкой"><span aria-hidden="true">•••</span></summary>' +
    '<div class="trip-menu"><button type="button" data-trip="reject">Отклонить</button>' +
    '<button type="button" data-trip="delete">Удалить</button></div></details>' +
    '</header><div class="fd-body trip-body"><div class="trip-identity"></div>' +
    '<div class="trip-route-view"></div><section class="trip-section-view" hidden></section></div></div></section>';
  document.body.append(tripDrawer);
  tripDrawer.addEventListener('cancel', (event) => {
    event.preventDefault();
    hideDetail(true);
  });
  tripDrawer.addEventListener('click', handleTripAction);
  tripDrawer.addEventListener('submit', (event) => {
    if (event.target.matches('.trip-chat-form')) {
      event.preventDefault();
      const chat = currentTripChat();
      const message = chat.draft.trim();
      if (!message && !chat.files.length) return;
      chat.messages.push({ message, files: chat.files, time: new Date() });
      chat.draft = '';
      chat.files = [];
      event.target.elements.message.value = '';
      const search = tripDrawer.querySelector('.trip-chat-search input');
      search.value = '';
      renderTripChat();
      syncTripChatComposer();
      event.target.elements.message.focus();
      return;
    }
    if (!event.target.matches('.trip-remark')) return;
    event.preventDefault();
    const form = event.target;
    const comment = form.elements.remark.value.trim();
    if (!comment) {
      form.elements.remark.focus();
      return;
    }
    recordTripCargo(+form.dataset.point, +form.dataset.cargo, { comment });
  });
  tripDrawer.addEventListener('keydown', (event) => {
    if (!event.target.matches('#trip-message') || event.key !== 'Enter' || !event.ctrlKey || event.isComposing) return;
    event.preventDefault();
    event.target.form.requestSubmit();
  });
  tripDrawer.addEventListener('input', (event) => {
    if (event.target.matches('.trip-chat-search input')) {
      renderTripChat();
      return;
    }
    if (!event.target.matches('.trip-chat-form textarea')) return;
    currentTripChat().draft = event.target.value;
    syncTripChatComposer();
  });
  tripDrawer.addEventListener('change', (event) => {
    if (!event.target.matches('.trip-chat-form input[type="file"]')) return;
    currentTripChat().files.push(...event.target.files);
    event.target.value = '';
    syncTripChatComposer();
  });
}

function openTripDrawer(order) {
  tripDetails.order = order;
  tripDetails.info = orderInfo(order);
  tripDetails.points = store.get(tripChecksKey(order.id), {});
  tripDetails.segment = tripTab(S.taken[order.id]) === 'completed' ? 'done' : 'next';
  tripDetails.expanded.clear();
  const current = currentTripPoint();
  if (current !== -1) tripDetails.expanded.add(current);
  tripDrawer.querySelector('.trip-identity').innerHTML = '<h3 tabindex="-1">Заявка №' + esc(order.id) +
    '</h3><span class="tag t-cnt">' + tripStatus(S.taken[order.id]) + '</span>';
  paintTripDrawer();
  showTripSection('route');
  const options = tripDrawer.querySelector('.trip-options');
  options.open = false;
  const status = tripTab(S.taken[order.id]);
  options.hidden = status === 'completed';
  options.querySelector('[data-trip="reject"]').hidden = status !== 'active';
  options.querySelector('[data-trip="delete"]').hidden = status !== 'rejected';
  tripDrawer.querySelector('.trip-body').scrollTop = 0;
  closeDD();
  dpClose();
  if (!tripDrawer.open) tripDrawer.showModal();
  requestAnimationFrame(() => { if (tripDrawer.open) tripDrawer.classList.add('fd-open'); });
}

function closeTripDrawer() {
  tripChatHeaderObserver?.disconnect();
  tripDrawer.classList.remove('fd-open');
  tripDrawer.close();
  tripDetails.order = null;
}

function currentTripPoint() {
  if (tripTab(S.taken[tripDetails.order.id]) !== 'active') return -1;
  return tripDetails.info.pts.findIndex((point, index) => !tripDetails.points[index]?.done);
}

function tripLaterPoints() {
  const current = currentTripPoint();
  const status = tripTab(S.taken[tripDetails.order.id]);
  return tripDetails.info.pts.map((point, index) => index).filter((index) => {
    const done = status === 'completed' || !!tripDetails.points[index]?.done;
    return tripDetails.segment === 'done' ? done : index !== current && !done;
  });
}

function tripCargoLines(point) {
  const { order, info } = tripDetails;
  return point.cargos?.map(placementCargoLine) || [
    esc(order.cargo) + ' — ' + order.pl + ' плт. · Бр./Нетто (кг) ' +
    nf(Math.round(order.kg * 1.05 / 10) * 10) + '/' + nf(order.kg) + ' · ' + money(info.cargoValue),
  ];
}

const tripOperation = (point) => point.kind === 'ld' ? 'Погрузка' : 'Разгрузка';

function tripPointHTML(index, current) {
  const point = tripDetails.info.pts[index];
  const operation = tripOperation(point);
  const closed = !tripDetails.expanded.has(index);
  const lines = tripCargoLines(point);
  const cargoChecks = tripDetails.points[index]?.cargos || {};
  const pointDone = lines.every((line, cargo) => cargoChecks[cargo]);
  const hasRemark = Object.values(cargoChecks).some((check) => check.comment);
  return '<div class="stop ' + point.kind + (closed ? ' closed' : '') + '">' +
    '<span class="num ' + point.kind + '">' + (index + 1) + '</span>' +
    '<button type="button" class="shead" data-trip="point" data-point="' + index +
    '" aria-controls="trip-point-' + index + '" aria-expanded="' + !closed + '">' +
    (point.rating ? '<span class="rpill">' + I.star + esc(point.rating) + '</span>' : '') +
    '<span class="sc">' + esc(point.city) + '</span>' + CHEV24.replace('<svg ', '<svg class="chev" ') + '</button>' +
    '<span class="rail ' + point.kind + '"><span class="ring"></span></span>' +
    '<div class="sbody" id="trip-point-' + index + '">' +
    '<div class="scard addr"><div class="trow ' + point.kind + '"><span class="ttag">' + operation + '</span>' +
    (point.window ? esc(point.window) : plainWin(point.day, point.key)) + '</div>' +
    '<span>' + esc(point.addr) + '</span>' +
    (point.geo ? '<span class="trip-coordinates">' + esc(point.geo) + '</span>' : '') +
    (point.site ? '<span>' + esc(point.site.split(' | ')[0]) + '</span>' : '') + '</div>' +
    lines.map((line, cargo) => {
      const check = cargoChecks[cargo];
      const attrs = ' data-point="' + index + '" data-cargo="' + cargo + '"';
      return '<div class="scard"><small>Груз ' + (cargo + 1) + '</small><span>' + line + '</span>' +
        (check ? '<small class="trip-response">' + (check.comment ? 'Замечание: ' + esc(check.comment) : 'Без замечаний') + '</small>' : '') +
        (current ? '<div class="trip-cargo-actions">' +
          '<button type="button" class="trip-action" data-trip="remark"' + attrs + '>Есть замечания</button>' +
          '<button type="button" class="trip-action trip-secondary" data-trip="clear"' + attrs +
          ' aria-pressed="' + !!(check && !check.comment) + '">Нет замечаний</button></div>' : '') + '</div>';
    }).join('') +
    (current && (pointDone || !hasRemark) ? '<button type="button" class="trip-action trip-confirm" data-point="' + index + '" data-trip="' +
      (pointDone ? 'confirm' : 'confirm-all') + '">' +
      (pointDone ? 'Подтвердить точку' : 'Подтвердить все без замечаний') + '</button>' : '') +
    '</div></div>';
}

function paintTripDrawer(focusSelector) {
  const { info } = tripDetails;
  const current = currentTripPoint();
  const later = tripLaterPoints();
  const expanded = later.some((index) => tripDetails.expanded.has(index));
  const laterLabel = expanded ? 'Свернуть все точки' : 'Раскрыть все точки';
  tripDrawer.querySelector('.trip-route-view').innerHTML =
    (current !== -1 ? '<div class="stops trip-current">' + tripPointHTML(current, true) + '</div>' : '') +
    '<div class="trip-route"><div class="rhd"><h3>' +
    (current === -1 ? 'Маршрут' : info.pts[current].kind === 'ld' ? 'Вы на погрузке' : 'Вы на разгрузке') +
    '</h3><button type="button" class="xall" data-trip="toggle" aria-label="' + laterLabel +
    '" title="' + laterLabel + '"' + (later.length ? '' : ' disabled') + '>' +
    (expanded ? EXPAND_ALL : COLLAPSED_ALL) + '</button></div>' +
    '<div class="seg" role="group" aria-label="Точки маршрута">' +
    [['next', 'Следующие'], ['done', 'Выполненные']].map(([key, label]) =>
      '<button type="button" data-trip="segment" data-segment="' + key + '" aria-pressed="' + (key === tripDetails.segment) + '">' + label + '</button>').join('') +
    '</div>' +
    (later.length ? '<div class="stops">' + later.map((index) => tripPointHTML(index, false)).join('') + '</div>' :
      '<p class="trip-empty">' + (tripDetails.segment === 'done' ? 'Выполненных точек пока нет.' : 'Следующих точек нет.') + '</p>') +
    '</div>';
  if (focusSelector) tripDrawer.querySelector(focusSelector)?.focus({ preventScroll: true });
}

function showTripSection(section) {
  if (section === 'return') return;
  tripChatHeaderObserver?.disconnect();
  tripDrawer.querySelectorAll('[data-trip="section"]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.section === section);
  });
  const route = tripDrawer.querySelector('.trip-route-view');
  const panel = tripDrawer.querySelector('.trip-section-view');
  route.hidden = section !== 'route';
  panel.hidden = section === 'route';
  const isChat = section === 'messages';
  panel.classList.toggle('trip-chat', isChat);
  panel.classList.toggle('trip-order', section === 'order');
  tripDrawer.querySelector('.trip-identity').hidden = isChat;
  tripDrawer.querySelector('.trip-body').scrollTop = 0;
  if (panel.hidden) return;

  const { order, info } = tripDetails;
  if (section === 'messages') {
    panel.innerHTML = '<div class="trip-chat-top"><div class="trip-chat-header"><div class="trip-chat-contact">' +
      '<span class="ava" aria-hidden="true">' + esc(info.ini) + '</span><div><h3>' + esc(info.company) +
      '</h3><small>Грузовладелец</small></div></div>' +
      '<div class="trip-chat-header-actions"><details class="trip-chat-call"><summary class="trip-chat-icon-button" aria-label="Звонок" title="Звонок">' + tripChatIcons.call + '</summary>' +
      tripChatCallHTML(order) + '</details><button type="button" class="trip-chat-icon-button" data-trip="chat-search" aria-label="Поиск по чату" aria-controls="trip-chat-search" aria-expanded="false">' +
      tripChatIcons.search + '</button></div></div>' +
      '<div class="trip-chat-search" id="trip-chat-search" hidden><input type="search" class="inp" aria-label="Найти в чате" placeholder="Найти в чате"></div></div>' +
      '<div class="trip-chat-log" role="log" aria-label="История чата"></div>' +
      '<form class="trip-chat-form"><div class="trip-chat-files"></div><div class="trip-chat-controls">' +
      '<input type="file" name="attachments" multiple hidden>' +
      '<button type="button" class="trip-chat-icon-button" data-trip="attach" aria-label="Прикрепить файлы" title="Прикрепить файлы">' + tripChatIcons.attach + '</button>' +
      '<div class="trip-chat-input-shell"><label for="trip-message" class="sr">Сообщение</label><textarea id="trip-message" name="message" class="inp" rows="1" placeholder="Сообщение…">' +
      esc(currentTripChat().draft) + '</textarea>' +
      '<button type="submit" class="big2 trip-chat-send" aria-label="Отправить" aria-keyshortcuts="Control+Enter" title="Отправить (Ctrl+Enter)">' + tripChatIcons.send + '</button></div></div></form>';
    const log = panel.querySelector('.trip-chat-log');
    const top = panel.querySelector('.trip-chat-top');
    let idle;
    log.addEventListener('scroll', () => {
      log.classList.add('is-scrolling');
      clearTimeout(idle);
      idle = setTimeout(() => log.classList.remove('is-scrolling'), 650);
    }, { passive: true });
    const sizeHeader = () => {
      const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight <= 2;
      log.style.setProperty('--trip-chat-top', top.offsetHeight + 'px');
      if (atBottom) log.scrollTop = log.scrollHeight;
    };
    sizeHeader();
    tripChatHeaderObserver = new ResizeObserver(sizeHeader);
    tripChatHeaderObserver.observe(top);
    renderTripChat();
    syncTripChatComposer();
    return;
  }

  renderTripOrder(panel, order, info, S.taken[order.id]);
}

function tripOrderFields(fields) {
  return '<dl class="trip-order-fields">' + fields.map(([label, value, wide]) =>
    '<div' + (wide ? ' class="trip-order-wide"' : '') + '><dt>' + label + '</dt><dd>' +
    esc(value ?? '—') + '</dd></div>').join('') + '</dl>';
}

function tripVehicleFields(title, vehicle) {
  const [registration, model] = (vehicle || '').split(' | ');
  return '<h4>' + title + '</h4>' + tripOrderFields([
    ['Рег. номер', registration || null],
    ['Марка', model],
  ]);
}

function tripPartyDetails(title, party) {
  const details = typeof party === 'string' ? { name: party } : party;
  const signature = details?.signature;
  return '<div><h4>' + title + '</h4>' + tripOrderFields([
    ['Организация', details?.name, true],
    ['ИНН', details?.inn],
    ['КПП', details?.kpp],
  ]) + (signature ? '<div class="trip-order-signature"><span>Подписано</span><strong>' +
    esc(details.name || '') + '</strong><span>' + esc(signature.signer || '') + '</span><span>' +
    esc(signature.date || '') + '</span></div>' : '') + '</div>';
}

function renderTripOrder(panel, order, info, booking) {
  const cargos = order.route?.filter((point) => point.operation === 'load').flatMap((point) => point.cargos || []) || [];
  const uniqueCargoField = (key) => [...new Set(cargos.map((cargo) => cargo[key]).filter(Boolean))].join(', ') || null;
  const quantity = cargos.length ? cargos.map((cargo) => [cargo.title, cargo.count].filter(Boolean).join(' — ')).join('\n') :
    order.pl == null ? null : nf(order.pl) + ' плт.';
  const routeState = { only: false, map: false, closed: {} };
  const route = orderRouteHTML(order, info, listedPrice(order) * vatK(), tripCargoLines(info.pts[0])[0], routeState, true);
  const manager = { ...demoPlacementManager, ...order.manager };
  const bookedAt = booking?.bookedAt ? new Date(booking.bookedAt) : null;
  const bookedDate = bookedAt && !Number.isNaN(bookedAt.getTime())
    ? bookedAt.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })
    : null;
  const paymentTerm = !booking?.paymentTerm || booking.paymentTerm === 'Через 15 дней'
    ? 'Оплата не позднее 15 рабочих дней'
    : booking.paymentTerm;
  const sections = [
    ['Менеджер по заявке', [
      ['ФИО', manager.name],
      ['Мобильный телефон', manager.phone],
      ['Email', manager.email],
    ]],
    ['Требования к транспорту', [
      ['Тип кузова', bodyKind(order.body)],
      ['Грузоподъёмность и объём', nf(order.t) + ' т · ' + nf(order.m3) + ' м³'],
      ['Тип погрузки', order.loading || loadType(order.body)],
      ['Температурный режим', tempMode(order.body)],
    ], '<h4>Прочие условия</h4>' + tripOrderFields([
      ['Дополнительно', order.conditions, true],
      ['Дополнительное оборудование', order.equipment, true],
    ])],
    ['Груз', [
      ['Количество', quantity],
      ['Упаковка', uniqueCargoField('pack') || (order.pl ? 'Паллеты' : null)],
      ['Категория груза', uniqueCargoField('category')],
    ]],
    ['Маршрут', null, route],
    ['Оплата', [
      ['Способ оплаты', booking?.paymentMethod],
      ['Стоимость без учёта НДС', money(listedPrice(order))],
      ['Срок оплаты', paymentTerm],
    ]],
    ['Подвижной состав', null,
      tripVehicleFields('Машина', booking?.truck) + tripVehicleFields('Прицеп', booking?.trailer) +
      '<h4>Водитель</h4>' + tripOrderFields([
        ['ФИО', booking?.driver],
        ['Дата рождения', booking?.driverBirthDate],
        ['Водительское удостоверение', booking?.driverLicense],
        ['Мобильный телефон', booking?.driverPhone],
      ]) + (booking && tripTab(booking) === 'active' && (!booking.truck || !booking.trailer || !booking.driver)
        ? '<p><a href="checkout.html?id=' + encodeURIComponent(order.id) +
          '&amp;edit=fleet">Указать подвижной состав</a></p>'
        : '')],
    ['Реквизиты сторон', null, '<div class="trip-order-parties">' +
      tripPartyDetails('Экспедитор', order.forwarder || info.company) +
      tripPartyDetails('Перевозчик', booking?.carrier || order.carrier) + '</div>'],
  ];
  const contract = booking?.contract || order.contract;
  panel.innerHTML = tripOrderFields([
    ['К договору', contract?.replace(/\s+\(ООО «.*»\)$/, '')],
    ['Дата и время оформления', bookedDate],
  ]) + '<div class="trip-order-heading"><h4>Информация о заявке</h4>' +
    '<button type="button" class="xall" data-trip="order-toggle" aria-controls="trip-order-sections"></button></div>' +
    '<div id="trip-order-sections">' + sections.map(([title, fields, extra = '']) => {
      const section = '<details class="trip-order-section" open><summary>' + title + CHEV24 + '</summary>' +
        (fields ? tripOrderFields(fields) : '') + extra + '</details>';
      return extra === route ? '<div class="trip-order-route-section">' + section +
        '<div class="trip-order-route-controls">' + orderRouteCargoSwitch(routeState.only, true) +
        orderRouteToggleButton(info.pts.length > 0) + '</div></div>' : section;
    }).join('') + '</div>';

  const routeElement = panel.querySelector('#trip-order-route');
  const routeSection = routeElement.closest('.trip-order-route-section');
  routeSection.addEventListener('click', (event) => {
    const button = event.target.closest('[data-d]');
    if (button) handleOrderRouteAction(routeElement, button, routeState, routeSection);
  });

  const toggle = panel.querySelector('[data-trip="order-toggle"]');
  const details = [...panel.querySelectorAll('.trip-order-section')];
  const updateToggle = () => {
    const expanded = details.some((section) => section.open);
    const label = expanded ? 'Свернуть все разделы' : 'Раскрыть все разделы';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.innerHTML = expanded ? EXPAND_ALL : COLLAPSED_ALL;
  };
  toggle.addEventListener('click', () => {
    const open = !details.some((section) => section.open);
    details.forEach((section) => { section.open = open; });
    updateToggle();
  });
  details.forEach((section) => section.addEventListener('toggle', updateToggle));
  updateToggle();
}

function tripChatCallHTML(order) {
  const phone = order.manager?.phone || '';
  const tel = phone.replace(/[^+0-9]/g, '');
  return '<div class="trip-chat-call-panel">' +
    (tel ? '<a href="tel:' + esc(tel) + '">' + esc(phone) + '</a>' : 'Номер для звонка не указан') + '</div>';
}

function currentTripChat() {
  const id = tripDetails.order.id;
  if (!tripChats.has(id)) tripChats.set(id, { messages: [], draft: '', files: [] });
  return tripChats.get(id);
}

function syncTripChatComposer() {
  const { draft, files } = currentTripChat();
  const form = tripDrawer.querySelector('.trip-chat-form');
  const input = form.elements.message;
  input.style.height = 'auto';
  input.style.height = input.scrollHeight + 'px';
  form.querySelector('[type="submit"]').disabled = !draft.trim() && !files.length;
  form.querySelector('.trip-chat-files').innerHTML = files.map((file, index) =>
    '<span class="trip-chat-file"><span>' + esc(file.name) + '</span>' +
    '<button type="button" data-trip="remove-file" data-file="' + index +
    '" aria-label="Убрать файл ' + esc(file.name) + '">×</button></span>').join('');
}

function renderTripChat() {
  const log = tripDrawer.querySelector('.trip-chat-log');
  const { messages } = currentTripChat();
  const query = tripDrawer.querySelector('.trip-chat-search input')?.value.trim().toLocaleLowerCase('ru') || '';
  let renderedDate = '';
  const entries = messages.map(({ message, files, time }, index) => {
    if (query && ![message, ...files.map((file) => file.name)].some((value) => value.toLocaleLowerCase('ru').includes(query))) return '';
    const date = tripChatDate.format(time);
    const dateLabel = date === renderedDate ? '' : '<div class="trip-chat-date">' + esc(date) + '</div>';
    renderedDate = date;
    return dateLabel + '<div class="trip-message">' +
      (message ? '<div class="trip-message-text">' + esc(message) + '</div>' : '') +
      files.map((file, fileIndex) => '<button type="button" class="trip-chat-file" data-trip="download-file" data-message="' +
        index + '" data-file="' + fileIndex + '" aria-label="Скачать файл ' + esc(file.name) + '">' + esc(file.name) + '</button>').join('') +
      '<time datetime="' + time.toISOString() + '">' + time.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) +
      '</time></div>';
  }).join('');
  log.innerHTML = entries || '<p class="trip-chat-empty">' + (query ? 'Сообщения не найдены' : 'Сообщений пока нет') + '</p>';
  log.scrollTop = log.scrollHeight;
}

function updateTripPoint(index, point) {
  tripDetails.points[index] = point;
  store.set(tripChecksKey(tripDetails.order.id), tripDetails.points);
}

function recordTripCargo(index, cargo, check) {
  const cargos = tripDetails.points[index]?.cargos || {};
  updateTripPoint(index, { cargos: { ...cargos, [cargo]: check } });
  const action = check.comment ? 'remark' : 'clear';
  paintTripDrawer('[data-trip="' + action + '"][data-point="' + index + '"][data-cargo="' + cargo + '"]');
}

function handleTripAction(event) {
  const target = event.target.closest('[data-trip]');
  if (!target) return;
  const action = target.dataset.trip;
  const point = +target.dataset.point;
  const cargo = +target.dataset.cargo;
  switch (action) {
    case 'close':
      hideDetail(true);
      break;
    case 'section':
      showTripSection(target.dataset.section);
      break;
    case 'chat-search': {
      const search = tripDrawer.querySelector('.trip-chat-search');
      const input = search.querySelector('input');
      search.hidden = !search.hidden;
      target.setAttribute('aria-expanded', !search.hidden);
      if (search.hidden) {
        input.value = '';
        renderTripChat();
      } else {
        input.focus();
      }
      break;
    }
    case 'attach':
      tripDrawer.querySelector('.trip-chat-form input[type="file"]').click();
      break;
    case 'remove-file':
      currentTripChat().files.splice(+target.dataset.file, 1);
      syncTripChatComposer();
      tripDrawer.querySelector('[data-trip="attach"]').focus();
      break;
    case 'download-file': {
      const file = currentTripChat().messages[+target.dataset.message].files[+target.dataset.file];
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      break;
    }
    case 'reject': {
      const id = tripDetails.order.id;
      if (tripTab(S.taken[id]) !== 'active') break;
      target.closest('details').open = false;
      if (!window.confirm('Отклонить заявку №' + id + '?')) {
        tripDrawer.querySelector('.trip-options summary').focus();
        break;
      }
      const taken = store.get('taken', {});
      const booking = taken[id];
      if (!booking || tripTab(booking) !== 'active') break;
      taken[id] = { ...booking, status: 'rejected' };
      store.set('taken', taken);
      S.taken = store.get('taken', {});
      if (tripTab(S.taken[id]) !== 'rejected') {
        window.alert('Не удалось сохранить статус заявки. Попробуйте ещё раз.');
        break;
      }
      $('q').value = '';
      set({ ...emptyTripFilters, tab: 'rejected', q: '', from: '', to: '', day: '', body: '', cap: '', vol: '', wt: '', types: {} });
      hideDetail(true);
      break;
    }
    case 'delete': {
      const id = tripDetails.order.id;
      if (tripTab(S.taken[id]) !== 'rejected') break;
      target.closest('details').open = false;
      if (!window.confirm('Удалить отклонённую заявку №' + id + ' из моих перевозок?')) {
        tripDrawer.querySelector('.trip-options summary').focus();
        break;
      }
      const taken = store.get('taken', {});
      if (tripTab(taken[id]) !== 'rejected') break;
      delete taken[id];
      store.set('taken', taken);
      S.taken = store.get('taken', {});
      if (S.taken[id]) {
        window.alert('Не удалось удалить заявку. Попробуйте ещё раз.');
        break;
      }
      store.set(tripChecksKey(id), {});
      tripChats.delete(id);
      hideDetail(true);
      render();
      break;
    }
    case 'point':
      if (tripDetails.expanded.has(point)) tripDetails.expanded.delete(point);
      else tripDetails.expanded.add(point);
      paintTripDrawer('[data-trip="point"][data-point="' + point + '"]');
      break;
    case 'segment':
      tripDetails.segment = target.dataset.segment;
      paintTripDrawer('[data-trip="segment"][data-segment="' + tripDetails.segment + '"]');
      break;
    case 'toggle': {
      const later = tripLaterPoints();
      if (later.some((index) => tripDetails.expanded.has(index))) later.forEach((index) => tripDetails.expanded.delete(index));
      else later.forEach((index) => tripDetails.expanded.add(index));
      paintTripDrawer('[data-trip="toggle"]');
      break;
    }
    case 'remark': {
      const card = target.closest('.scard');
      if (!card.querySelector('form')) {
        card.insertAdjacentHTML('beforeend', '<form class="trip-remark" data-point="' + point + '" data-cargo="' + cargo +
          '"><textarea class="inp" rows="2" name="remark" aria-label="Замечание к грузу" placeholder="Опишите замечание" required>' +
          esc(tripDetails.points[point]?.cargos[cargo]?.comment || '') + '</textarea>' +
          '<button class="trip-action trip-secondary">Сохранить замечание</button></form>');
      }
      card.querySelector('textarea').focus();
      break;
    }
    case 'clear':
      recordTripCargo(point, cargo, {});
      break;
    case 'confirm-all':
    case 'confirm': {
      const cargos = tripDetails.points[point]?.cargos || {};
      if (action === 'confirm-all') tripCargoLines(tripDetails.info.pts[point]).forEach((line, index) => { cargos[index] ??= {}; });
      updateTripPoint(point, { cargos, done: true });
      tripDetails.expanded.delete(point);
      // The next point starts expanded even if it was previewed below.
      const next = currentTripPoint();
      if (next !== -1) tripDetails.expanded.add(next);
      paintTripDrawer('.trip-identity h3');
      break;
    }
  }
}
