'use strict';

const placementView = new URLSearchParams(location.search).get('view');
const placement = placementView === 'placement';
const trips = placementView === 'trips';
const tripTabs = {
  active: { label: 'Активные', status: 'Ожидает подтверждения', empty: 'Нет активных перевозок', description: 'Оформленные заявки появятся здесь.' },
  completed: { label: 'Завершенные', status: 'Завершена', empty: 'Нет завершенных перевозок', description: 'Здесь появятся завершенные перевозки.' },
  rejected: { label: 'Отклоненные', status: 'Отклонено', empty: 'Нет отклоненных заявок', description: 'Здесь появятся отклоненные заявки.' },
};
const tripTab = (booking) => Object.hasOwn(tripTabs, booking?.status) ? booking.status : 'active';
const tripStatus = (booking) => tripTabs[tripTab(booking)].status;

const tripFilters = {
  status: 'Статус',
  driver: 'Водитель',
  truck: 'Машина',
  manager: 'Менеджер',
};
const emptyTripFilters = Object.fromEntries(Object.keys(tripFilters).map((key) => [key, '']));
const tripFilterValues = (order, booking) => ({
  status: tripStatus(booking),
  driver: booking.driver || 'Не указан',
  truck: booking.truck || 'Не указана',
  manager: order.manager?.name || 'Не указан',
});

function listTab(value, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tab';
  button.dataset.tab = value;
  button.setAttribute('role', 'tab');
  button.textContent = label;
  return button;
}
const placementTabs = {
  published: 'Размещённые',
  active: 'Исполняются',
  completed: 'Выполненные',
  cancelled: 'Отменённые',
};
const placementStatuses = [
  { tab: 'published', label: 'Опубликована' },
  { tab: 'published', label: 'Приём предложений' },
  { tab: 'active', label: 'Перевозчик назначен' },
  { tab: 'active', label: 'В пути' },
  { tab: 'completed', label: 'Доставлена' },
  { tab: 'completed', label: 'Документы получены' },
  { tab: 'cancelled', label: 'Отменена заказчиком' },
  { tab: 'cancelled', label: 'Отменена перевозчиком' },
];
// shortcut: assign statuses to demo records until placement has its own data.
const publishedStatuses = placementStatuses.filter((status) => status.tab === 'published');
const placementOrders = new Map(ALL.slice(0, publishedStatuses.length).map((order, index) => [order.id, publishedStatuses[index]]));

const localPlacements = store.get('placements', []);
if (placement) {
  const localIds = new Set(localPlacements.map((order) => order.id));
  const remaining = ALL.filter((order) => !localIds.has(order.id));
  ALL.splice(0, ALL.length, ...localPlacements, ...remaining);
  localPlacements.forEach((order) => { if (!placementOrders.has(order.id)) placementOrders.set(order.id, publishedStatuses[0]); });
}
const placementDate = (date) => new Date(date + 'T00:00:00Z').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' });

if (trips || placement || placementView === 'create' || placementView === 'created') {
  const current = document.querySelector('#side [aria-current="page"]');
  current.classList.remove('on');
  current.removeAttribute('aria-current');
  const nav = $(trips ? 'tripsNav' : 'placementNav');
  nav.classList.add('on');
  nav.setAttribute('aria-current', trips || placement ? 'page' : 'location');
}

if (trips) {
  const title = 'Мои перевозки';
  document.title = title + ' — Монополия';
  document.querySelector('.main > h1').textContent = title;
  $('mSub').hidden = true;
  document.querySelectorAll('.tabs [data-tab]').forEach((tab) => tab.remove());
  $('srch').before(...Object.entries(tripTabs).map(([value, { label }]) => listTab(value, label)));
  $('sort').closest('[data-dd]').remove();
  $('mSort').remove();
  $('chips').querySelectorAll('.chip, .filter-group-spacer').forEach((chip) => chip.remove());

  const rangeField = $('fCap').closest('[data-dd]');
  for (const [key, label] of Object.entries(tripFilters)) {
    const field = rangeField.cloneNode(true);
    field.dataset.dd = 'trip-' + key;
    field.dataset.emptyLabel = 'Сбросить выбор';
    const select = field.querySelector('select');
    select.id = field.dataset.dd;
    select.replaceChildren(new Option(label, ''));
    field.querySelector('.fv-btn').setAttribute('aria-label', label);
    field.querySelector('.menu').setAttribute('aria-label', label);
    field.querySelector('.dd-clear')?.setAttribute('aria-label', 'Сбросить фильтр «' + label + '»');
    rangeField.before(field);
  }
}

if (placement) {
  document.title = 'Размещение грузов — Монополия';
  document.querySelector('.main > h1').textContent = 'Размещение грузов';
  $('mSub').hidden = true;

  const search = $('srch');
  const tabs = search.parentElement;
  const toolbar = document.createElement('div');
  toolbar.className = 'placement-toolbar';
  toolbar.innerHTML = '<button type="button" id="createFreight">Создать заявку</button>';
  toolbar.append(search);
  const controls = document.createElement('div');
  controls.className = 'placement-controls';
  tabs.before(controls);
  controls.append(tabs, toolbar);
  tabs.replaceChildren(...Object.entries(placementTabs).map(([value, label]) => listTab(value, label)));

  const statusField = $('fCap').closest('[data-dd]');
  statusField.dataset.dd = 'fStatus';
  const statusSelect = $('fCap');
  statusSelect.id = 'fStatus';
  statusSelect.replaceChildren(new Option('Статус', ''), ...placementStatuses.map(({ label }) => new Option(label, label)));
  statusField.querySelector('.fv-btn').setAttribute('aria-label', 'Статус');
  statusField.querySelector('.menu').setAttribute('aria-label', 'Статус');
  statusField.querySelector('.dd-clear')?.setAttribute('aria-label', 'Сбросить статус');
  for (const id of ['fVol', 'fWt', 'sort']) $(id).closest('[data-dd]').remove();
  $('mSort').remove();
}

// shortcut: the demo has no server deadline, so start a sample countdown on page load.
const placementDeadline = Date.now() + (8 * 3600 + 14 * 60 + 32) * 1000;
const placementTime = (deadline) => hms(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));

function placementCardPanel(order, price) {
  const timer = placementOrders.get(order.id)?.tab === 'published'
    ? '<div class="prow"><span class="placement-time-label">Время на ответ</span><time class="placement-time" data-deadline="' + (order.deadline || placementDeadline) + '">' + placementTime(order.deadline || placementDeadline) + '</time></div>'
    : '';
  return '<div class="oright placement-panel">' + timer +
    '<div class="prow"><span class="perkm">Текущая цена</span><span class="price">' + money(price) + '</span></div>' +
    '<div class="acts"><button type="button" class="cta" data-act="details" data-id="' + order.id + '">Подробнее</button>' +
    '<details class="placement-actions"><summary class="book" aria-label="Действия с заявкой">' +
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="3.33" r="2"/><circle cx="8" cy="8" r="2"/><circle cx="8" cy="12.67" r="2"/></svg></summary>' +
    '<button type="button" data-act="share" data-id="' + order.id + '">Скопировать ссылку</button></details></div></div>';
}

if (placement) {
  setInterval(() => {
    document.querySelectorAll('.placement-time').forEach((timer) => { timer.textContent = placementTime(Number(timer.dataset.deadline)); });
  }, 1000);
}
