/* Trip timeline and point confirmations in the My Trips drawer. */
'use strict';

const tripDrawer = trips ? document.createElement('dialog') : null;
const tripDetails = { order: null, info: null, points: {}, expanded: new Set(), segment: 'next' };
const tripChecksKey = (id) => 'trip-checks-' + id;
const tripChats = new Map();
const tripChatIcons = {
  search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>',
  attach: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 13 6.5-6.5a2.1 2.1 0 0 1 3 3L9 18a4 4 0 0 1-5.7-5.7l9-9a5 5 0 0 1 7.1 7.1l-9 9"/></svg>',
  send: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 10 16-6-6 16-3-7-7-3Zm7 3 4-4"/></svg>',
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
    '<div class="trip-menu"><button type="button" data-trip="copy">Скопировать номер заявки</button></div></details>' +
    '<span class="trip-copy-feedback sr" role="status"></span></header><div class="fd-body trip-body"><div class="trip-identity"></div>' +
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
  tripDrawer.querySelector('.trip-options').open = false;
  tripDrawer.querySelector('.trip-body').scrollTop = 0;
  closeDD();
  dpClose();
  if (!tripDrawer.open) tripDrawer.showModal();
  requestAnimationFrame(() => { if (tripDrawer.open) tripDrawer.classList.add('fd-open'); });
}

function closeTripDrawer() {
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
  tripDrawer.querySelectorAll('[data-trip="section"]').forEach((button) => {
    button.setAttribute('aria-pressed', button.dataset.section === section);
  });
  const route = tripDrawer.querySelector('.trip-route-view');
  const panel = tripDrawer.querySelector('.trip-section-view');
  route.hidden = section !== 'route';
  panel.hidden = section === 'route';
  const isChat = section === 'messages';
  panel.classList.toggle('trip-chat', isChat);
  tripDrawer.querySelector('.trip-identity').hidden = isChat;
  tripDrawer.querySelector('.trip-body').scrollTop = 0;
  if (panel.hidden) return;

  const { order, info } = tripDetails;
  const booking = S.taken[order.id];
  if (section === 'messages') {
    panel.innerHTML = '<div class="trip-chat-header"><div class="trip-chat-contact">' +
      '<span class="ava" aria-hidden="true">' + esc(info.ini) + '</span><div><h3>' + esc(info.company) +
      '</h3><small>Грузовладелец</small></div></div>' +
      '<div class="trip-chat-header-actions"><details class="trip-chat-call"><summary class="trip-chat-icon-button" aria-label="Звонок" title="Звонок">' + tripChatIcons.call + '</summary>' +
      tripChatCallHTML(order) + '</details><button type="button" class="trip-chat-icon-button" data-trip="chat-search" aria-label="Поиск по чату" aria-controls="trip-chat-search" aria-expanded="false">' +
      tripChatIcons.search + '</button></div></div>' +
      '<div class="trip-chat-search" id="trip-chat-search" hidden><input type="search" class="inp" aria-label="Найти в чате" placeholder="Найти в чате"></div>' +
      '<div class="trip-chat-log" role="log" aria-label="История чата"></div>' +
      '<form class="trip-chat-form"><div class="trip-chat-files"></div><div class="trip-chat-controls">' +
      '<input type="file" name="attachments" multiple hidden>' +
      '<button type="button" class="trip-chat-icon-button" data-trip="attach" aria-label="Прикрепить файлы" title="Прикрепить файлы">' + tripChatIcons.attach + '</button>' +
      '<div class="trip-chat-input-shell"><label for="trip-message" class="sr">Сообщение</label><textarea id="trip-message" name="message" class="inp" rows="1" placeholder="Сообщение…">' +
      esc(currentTripChat().draft) + '</textarea>' +
      '<button type="submit" class="big2 trip-chat-send" aria-label="Отправить" aria-keyshortcuts="Control+Enter" title="Отправить (Ctrl+Enter)">' + tripChatIcons.send + '</button></div></div></form>';
    renderTripChat();
    syncTripChatComposer();
    return;
  }

  const fields = [
    ['Маршрут', order.from + ' — ' + order.to],
    ['Стоимость перевозки', money(listedPrice(order) * vatK())],
    ['Тип кузова', bodyKind(order.body)],
    ['Груз', order.cargo],
    ['Водитель', booking.driver || 'Не указан'],
    ['Машина', booking.truck || 'Не указана'],
  ];
  panel.innerHTML = '<h3>Заявка</h3><div class="kvs">' + fields.map(([name, value]) =>
    '<div class="kv"><span>' + name + '</span><b>' + esc(value) + '</b></div>').join('') + '</div>';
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
  if (!CSS.supports('field-sizing', 'content')) {
    const input = form.elements.message;
    input.style.height = 'auto';
    input.style.height = input.scrollHeight + 'px';
  }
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
    case 'copy':
      target.closest('details').open = false;
      navigator.clipboard?.writeText(tripDetails.order.id).then(
        () => { tripDrawer.querySelector('.trip-copy-feedback').textContent = 'Номер заявки скопирован'; },
        () => { tripDrawer.querySelector('.trip-copy-feedback').textContent = 'Не удалось скопировать номер заявки'; }
      );
      break;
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
