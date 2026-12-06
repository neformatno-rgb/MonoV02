'use strict';

const placementView = new URLSearchParams(location.search).get('view');
const placement = placementView === 'placement';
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

if (placement || placementView === 'create' || placementView === 'created') {
  const current = document.querySelector('#side [aria-current="page"]');
  current.classList.remove('on');
  current.removeAttribute('aria-current');
  $('placementNav').classList.add('on');
  $('placementNav').setAttribute('aria-current', placement ? 'page' : 'location');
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
  tabs.replaceChildren(...Object.entries(placementTabs).map(([value, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tab';
    button.dataset.tab = value;
    button.setAttribute('role', 'tab');
    button.textContent = label;
    return button;
  }));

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
