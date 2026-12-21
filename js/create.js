'use strict';

(() => {
  const params = new URLSearchParams(location.search);
  const view = params.get('view');
  if (view !== 'create' && view !== 'created') return;
  const main = document.querySelector('main');
  main.classList.add('create-main');
  main.replaceChildren();
  const editId = view === 'create' && params.get('edit');
  const sourceId = view === 'create' && (editId || params.get('copy'));
  const sourceOrder = sourceId && (localPlacements.find((item) => item.id === sourceId) || ALL.find((item) => item.id === sourceId && placementOrders.has(item.id)));
  const draft = sourceOrder && placementDraft(sourceOrder);
  const editing = Boolean(editId && draft);
  const title = editing ? 'Редактирование заказа' : view === 'create' ? 'Создание заказа на перевозку' : 'Просмотр заявки';
  document.title = title + ' — Монополия';
  const mobileHead = document.querySelector('.mhead');
  mobileHead.classList.add('det', 'create-mobile-title');
  mobileHead.querySelector('h2').textContent = title;
  $('mSub').hidden = true;
  document.querySelector('.mbk').setAttribute('aria-label', 'К размещению грузов');
  document.querySelector('.mbk').addEventListener('click', (event) => {
    event.stopImmediatePropagation();
    location.assign('?view=placement');
  }, true);
  main.innerHTML = '<div class="create-title phead"><h1><a class="dback" href="?view=placement" aria-label="К размещению грузов">' + DI.back + '<span>' + title + '</span></a></h1></div>';

  initPageHead(() => main.querySelector('.create-title'), () => true)();

  const steps = ['Условия перевозки', 'Маршрут и груз', 'Условия размещения', 'Просмотр заявки'];
  const bodyTypes = [['Тент', 'Тентованный'], ['Рефрижератор', 'Рефрижератор'], ['Изотерм', 'Термос']];
  const extras = ['Медицинская книжка', 'Санитарная обработка', 'Отслеживание машины', 'Смартфон'];
  const field = (name, label, attributes, hint = '') => row(label, '<input class="inp" id="' + name + '" name="' + name + '" ' + attributes + '>' + (hint ? '<small>' + hint + '</small>' : ''), name);
  const row = (label, content, id) => '<div class="create-row">' + (id ? '<label for="' + id + '">' + label + '</label>' : '<span>' + label + '</span>') + '<div>' + content + '</div></div>';
  const dropdown = (name, label, items, required) => {
    const menuId = name + '-options';
    return '<div class="create-select" data-dd data-empty-label="' + (required ? 'Выберите' : 'Не выбрано') + '">' +
      '<select hidden name="' + name + '"' + (required ? ' required' : '') + '><option value="">Выберите</option>' + items.map((choice) => '<option>' + esc(choice) + '</option>').join('') + '</select>' +
      '<button class="inp fv-btn" type="button" id="' + name + '" aria-haspopup="listbox" aria-expanded="false" aria-controls="' + menuId + '"><span class="fv"></span>' + CHEV16 + '</button>' +
      '<div class="menu" id="' + menuId + '" role="listbox" aria-label="' + label + '"></div></div>';
  };
  const select = (name, label, items, required = true) => row(label, dropdown(name, label, items, required), name);
  const bodyParameters = [
    ['t', 'Грузоподъёмность, т', ['1.5', '5', '10', '20']],
    ['m3', 'Объём кузова, м³', ['20', '36', '45', '70', '82', '86', '100']],
  ];
  const radios = (name, label, choices, className) => '<fieldset class="create-row"><legend class="sr">' + label + '</legend><span aria-hidden="true">' + label + '</span><div class="' + className + '">' + choices.map(([value, text]) => '<label><input type="radio" required name="' + name + '" value="' + esc(value) + '"><span>' + esc(text) + '</span>' + '</label>').join('') + '</div></fieldset>';
  const box = (heading, content) => '<section class="dcard dsec create-box"><h2>' + heading + '</h2>' + content + '</section>';
  const quantity = 'type="text" inputmode="numeric"';
  const measurement = 'type="text" inputmode="decimal"';
  const normalizeMeasurement = (value) => value.trim().replace(',', '.');
  function measurementError(value) {
    if (!value) return '';
    return /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(value) && Number(value) >= 0.01 && Number(value) <= 100000000 ?
      '' : 'Введите число от 0,01 до 100 000 000, до двух знаков после запятой.';
  }
  const decimal = 'type="number" min="0.01" max="100000000" step="0.01"';
  const dateModes = [['exact', 'Ко времени'], ['interval', 'Интервал'], ['all-day', '24 часа']];
  const operations = [['load', 'Погрузка'], ['unload', 'Разгрузка']];
  const cargoCategories = ['Обычный', 'Хрупкий', 'Скоропортящийся', 'Опасный'];
  const packages = ['Паллеты', 'Коробки', 'Мешки', 'Ящики', 'Биг-бэги', 'Без упаковки'];
  const plus = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 8h10M8 3v10"/></svg>';
  const calendar = dpBtn.querySelector('svg').outerHTML;
  const pin = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 10c0 5-8 10-8 10s-8-5-8-10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
  const input = (id, attrs) => '<input class="inp" id="' + id + '" name="' + id + '" ' + attrs + '>';
  const clock = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C12.6959 3 13.2788 3.4745 13.4482 4.11719C17.7303 4.80985 21 8.52243 21 13C21 17.9706 16.9706 22 12 22C7.02955 21.9999 3 17.9705 3 13C3 8.52293 6.26946 4.81044 10.5508 4.11719C10.7201 3.47438 11.304 3 12 3ZM12 6C8.13412 6.00013 5 9.13409 5 13C5 16.8659 8.13412 19.9999 12 20C15.866 20 19 16.866 19 13C19 9.13401 15.866 6 12 6ZM12 8C12.5523 8 13 8.44772 13 9V12H16C16.5523 12 17 12.4477 17 13C17 13.5523 16.5523 14 16 14H12C11.4477 14 11 13.5523 11 13V9C11 8.44772 11.4477 8 12 8ZM5.29297 2.29297C5.68349 1.90244 6.31651 1.90244 6.70703 2.29297C7.09756 2.68349 7.09756 3.31651 6.70703 3.70703L3.70703 6.70703C3.31651 7.09756 2.68349 7.09756 2.29297 6.70703C1.90244 6.31651 1.90244 5.68349 2.29297 5.29297L5.29297 2.29297ZM17.293 2.29297C17.6835 1.90244 18.3165 1.90244 18.707 2.29297L21.707 5.29297C22.0976 5.68349 22.0976 6.31651 21.707 6.70703C21.3165 7.09756 20.6835 7.09756 20.293 6.70703L17.293 3.70703C16.9024 3.31651 16.9024 2.68349 17.293 2.29297Z"/></svg>';
  const timeField = (id, label) => '<div class="create-route-time">' +
    input(id, 'type="text" inputmode="numeric" placeholder="ЧЧ:ММ" autocomplete="off" required data-route-time aria-label="' + label + '"') +
    clock + '</div>';
  const validTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  const labeled = (id, label, control) => '<div><label for="' + id + '">' + label + '</label>' + control + '</div>';
  const action = (name, label, icon = '') => '<button type="button" class="create-route-action" data-route-action="' + name + '">' + icon + label + '</button>';
  const segment = (name, label, choices, selected) => '<div class="seg create-route-segment" role="group" aria-label="' + label + '">' +
    choices.map(([value, caption]) => '<label><input class="sr" type="radio" name="' + name + '" value="' + value + '"' +
      (value === selected ? ' checked' : '') + '><span>' + caption + '</span></label>').join('') + '</div>';
  const cargoFields = (id) => {
    const control = (key, label, attrs) => labeled(id + key, label, input(id + key, attrs));
    const menu = (key, label, choices) => labeled(id + key, label, dropdown(id + key, label, choices, false));
    return '<div class="create-route-cargo" data-cargo="' + id + '"><div class="create-route-heading"><h3></h3>' +
      action('remove-cargo', 'Удалить груз') + '</div>' +
      '<div data-loading-cargo>' +
      row('Груз', '<div class="create-body-parameters create-cargo-kind">' + control('title', 'Тип груза', 'required maxlength="100"') +
        menu('category', 'Категория', cargoCategories) + '</div>') +
      row('Упаковка', '<div class="create-body-parameters create-cargo-package">' + menu('pack', 'Тип упаковки', packages) +
        control('count', 'Кол-во, шт', quantity) + control('length', 'Длина, м', measurement) +
        control('width', 'Ширина, м', measurement) + control('height', 'Высота, м', measurement) + '</div>') +
      row('Вес груза, кг', '<div class="create-body-parameters">' + control('gross', 'Брутто', measurement + ' required') +
        control('net', 'Нетто', measurement) + '</div>') +
      row('Стоимость груза, ₽', '<div class="create-route-half">' + input(id + 'value', decimal) + '</div>', id + 'value') + '</div>' +
      '<div data-unloading-cargo hidden>' + select(id + 'source', 'Выберите груз', []) +
      row('Упаковка', '<div class="create-unload-quantity">' + control('unload-count', 'Кол-во, шт', quantity + ' required') + '</div>') +
      '</div></div>';
  };
  const pointFields = (id, unloading) => '<div class="create-route-point" data-point="' + id + '"><div data-point-view hidden></div><div data-point-editor><div class="create-route-heading"><h3></h3>' +
    action('remove-point', 'Удалить точку') + '</div>' +
    row('Тип операции', segment(id + 'operation', 'Тип операции', operations, unloading ? 'unload' : 'load')) +
    field(id + 'company', unloading ? 'Грузополучатель' : 'Грузоотправитель', 'maxlength="160"', 'Введите ИНН или наименование') +
    row('Адрес', '<div class="create-route-address">' + '<div class="create-route-city">' + input(id + 'address', 'required maxlength="200" autocomplete="off" placeholder="Укажите адрес"') +
      '<div class="menu" aria-label="Города" hidden></div></div>' +
      '<button type="button" class="create-route-action" data-route-action="map" aria-label="Посмотреть адрес на карте">' + pin + '</button></div>', id + 'address') +
    row('<span data-point-date>Дата погрузки</span>', segment(id + 'mode', 'Режим даты', dateModes, 'exact')) +
    row('<span data-point-date>Дата погрузки</span>', '<div class="create-route-dates">' +
      input(id + 'date', 'type="date" required hidden') +
      '<button class="inp" type="button" id="' + id + 'calendar" data-route-action="calendar" aria-haspopup="dialog" aria-expanded="false" aria-controls="dp"><span class="ph">Выберите дату</span>' + calendar + '</button>' +
      timeField(id + 'time', 'Время') + timeField(id + 'end', 'Время окончания') + '</div>' +
      '<div class="create-route-quick">' + action('tomorrow', 'Завтра') + action('after-tomorrow', 'Послезавтра') + '</div>') +
    row('Комментарий', '<button type="button" class="create-route-action" data-route-action="comment" aria-expanded="false" aria-controls="' + id + 'comment">' +
      plus + 'Добавить комментарий</button><textarea class="inp" name="' + id + 'comment" id="' + id +
      'comment" aria-label="Комментарий" maxlength="1024" rows="3" hidden></textarea>') +
    '<div class="create-route-cargo-section"><div data-cargo-list></div>' +
    row('Груз', action('add-cargo', 'Добавить груз', plus)) + '</div></div></div>';
  const summaryRows = (items) => items.filter(([, value]) => value !== '').map(([label, value]) => row(label, esc(value))).join('');
  const routeSummary = (points) => points.map((point, index) => {
    const operation = operations.find(([key]) => key === point.operation)[1];
    const time = [point.time, point.end].filter(Boolean).join(' — ') || '24 часа';
    return '<h3>Точка ' + (index + 1) + ' · ' + operation + '</h3>' + summaryRows([
      ['Адрес', point.address], [point.operation === 'load' ? 'Грузоотправитель' : 'Грузополучатель', point.company],
      ['Дата и время', placementDate(point.date) + ', ' + time], ['Комментарий', point.comment],
    ]) + point.cargos.map((cargo, cargoIndex) => '<h4>Груз ' + (cargoIndex + 1) + '</h4>' + summaryRows([
      ['Тип груза', cargo.title], ['Категория', cargo.category], ['Тип упаковки', cargo.pack], ['Кол-во, шт', cargo.count],
      ['Длина, м', cargo.length], ['Ширина, м', cargo.width], ['Высота, м', cargo.height],
      ['Вес брутто, кг', cargo.gross], ['Вес нетто, кг', cargo.net], ['Стоимость груза, ₽', cargo.value],
    ])).join('');
  }).join('');
  const vatFactor = 1.22;
  const netPrice = (gross) => Math.round(Number(gross) / vatFactor * 100) / 100;
  const cityFromAddress = (address) => cities.find(([name]) =>
    address.toLowerCase().startsWith(name.toLowerCase() + ','))?.[0] || address.split(',')[0].trim() || address;
  const region = (name) => cities.find(([cityName]) => cityName === name)?.[1] || '';
  const placementChoice = (attrs, name, description) => '<label><input ' + attrs + '><span><strong>' + name +
    '</strong><small>' + description + '</small></span></label>';
  const priceAttributes = 'type="number" required min="1" max="122000000" step="0.01" placeholder="Укажите цену"';
  const tariff = row('<span id="placement-price-label">Стоимость заказа</span>', '<div class="create-body-parameters create-placement-prices" role="group" aria-labelledby="placement-price-label">' +
    labeled('price-gross', 'С учётом НДС, ₽', input('price-gross', priceAttributes)) +
    labeled('price-net', 'Без учёта НДС, ₽', input('price-net', 'readonly tabindex="-1"')) + '</div>') +
    '<div data-auction-minimum hidden>' + field('auction-minimum', 'Минимальная<br>цена с НДС,&nbsp;₽', priceAttributes + ' disabled') + '</div>' +
    row('Рекомендуемая стоимость', '<div class="create-recommendation"><div class="create-recommendation-route" data-recommendation-route></div>' +
      '<div class="create-recommendation-price"><div><span>Рекомендуемая стоимость</span><strong data-recommendation-price></strong></div>' +
      '<button type="button" class="create-route-action" data-reject-price hidden>Не согласен с ценой</button></div></div>');
  const summary = (data) => [
    box('Условия перевозки', [
      ['Ваш номер заявки', data.reference], ['Договор', data.contract], ['Тип кузова', bodyTypes.find(([key]) => key === data.body)?.[1]],
      ['Грузоподъёмность', data.t + ' т'], ['Объём кузова', data.m3 + ' м³'], ['Тип погрузки', data.loading],
      ['Дополнительно', data.extras?.join(', ')], ['Доп. оборудование', data.equipment], ['Доп. информация', data.notes],
    ].filter(([, value]) => value).map(([label, value]) => row(label, esc(value))).join('')),
    box('Маршрут и груз', Array.isArray(data.route) ? routeSummary(data.route) : [
      ['Погрузка', data.from + ' · ' + placementDate(data.pickup)], ['Выгрузка', data.to + ' · ' + placementDate(data.delivery)],
      ['Груз', data.cargo], ['Вес груза', nf(data.kg) + ' кг'], ['Паллеты', data.pl],
    ].filter(([, value]) => value !== '').map(([label, value]) => row(label, esc(value))).join('')),
    box('Условия размещения', summaryRows([
      ['Тип размещения', data.type === 'Фикс' ? 'Фиксированная стоимость' : data.type],
      ['Встречное предложение', data.counteroffer ? 'Разрешено' : ''],
      ['Цена с НДС', data.priceGross ? money(Number(data.priceGross)) : ''],
      ['Цена без НДС', money(Number(data.price))],
      ['Минимальная цена с НДС', data.auctionMinimum ? money(Number(data.auctionMinimum)) : ''],
      ['Время на ответ', data.hours + ' ч'],
    ])),
  ].join('');

  if (view === 'created') {
    const order = localPlacements.find((item) => item.id === params.get('id'));
    main.insertAdjacentHTML('beforeend', order ? box('Заявка ' + esc(order.id), '') + summary(order) : box('Заявка не найдена', ''));
    return;
  }

  const dateNumber = (date) => (Date.parse(date) - Date.UTC(2026, 10, 1)) / 86400000 + 1;
  let step = 0;
  let published = false;
  const form = document.createElement('form');
  form.className = 'create-layout';
  form.noValidate = true;
  form.innerHTML = '<div class="create-stages">' +
    '<div data-step>' +
    box('1. Условия перевозки', field('reference', 'Ваш номер заявки', 'maxlength="60" placeholder="Можно оставить пустым"', 'Укажите номер заявки в вашей учётной системе') + select('contract', 'Договор', ['01/21 №Д-1224.2021', '07/23 №Д-3381.2023'])) +
    box('Требования к транспорту', radios('body', 'Тип кузова', bodyTypes, 'create-body-options') + row('Параметры кузова', '<div class="create-body-parameters">' + bodyParameters.map(([name, label, items]) =>
      '<div><label for="' + name + '">' + label + '</label>' + dropdown(name, label, items, true) + '</div>').join('') + '</div>') + radios('loading', 'Тип погрузки', ['Задняя', 'Верхняя', 'Боковая', 'На две стороны'].map((item) => [item, item]), 'create-loading')) +
    box('Прочие условия', row('Дополнительно', '<div class="create-extras">' + extras.map((item) => '<label><input class="sr" type="checkbox" name="extras" value="' + esc(item) + '">' +
      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M8 3v10"/><path d="m3 8 3 3 7-7"/></svg>' +
      '<span>' + esc(item) + '</span></label>').join('') + '</div>') + select('equipment', 'Доп. оборудование', ['Крепёжные ремни', 'Гидроборт', 'Сдвижные стойки'], false) + row('Доп. информация к условиям перевозки', '<textarea class="inp" id="notes" name="notes" maxlength="1024" rows="4"></textarea><small>Не более 1024 символов</small>', 'notes')) + '</div>' +
    '<section data-step hidden aria-labelledby="create-route-title">' +
      '<div class="dcard dsec"><h2 id="create-route-title">2. Маршрут</h2><div data-route></div></div>' +
      '<div class="dcard dsec create-route-footer">' +
      action('add-point', 'Добавить точку маршрута') + '</div></section>' +
    '<div data-step hidden class="create-placement-step">' +
    box('3. Условия размещения', '<fieldset class="create-placement-types"><legend>Тип размещения</legend>' +
      row('Выберите тип', '<div class="create-body-options create-placement-options">' +
        placementChoice('type="radio" name="type" value="Фикс" checked required', 'Фиксированная стоимость', 'Вы указываете цену, перевозчик забирает груз по данной цене.') +
        placementChoice('type="radio" name="type" value="Аукцион" required', 'Аукцион', 'Вы устанавливаете начальную и минимальную цену, а перевозчики участвуют в торгах.') +
      '</div>') + row('Дополнительно', '<div class="create-placement-options">' +
        placementChoice('type="checkbox" name="counteroffer" value="yes"', 'Встречное предложение', 'Разрешить экспедитору предложить свою стоимость по этому заказу. Вы сможете увидеть предложения и принять подходящее.') + '</div>') +
      '</fieldset>') + box('Тариф', tariff) + '</div>' +
    '<div data-step hidden></div><p class="create-error" role="alert" tabindex="-1" hidden></p></div>' +
    '<aside class="dcard create-progress"><div class="create-quality"><span class="create-quality-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 1H4a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8M5 5v6m3-4v4m3-2v2m1.5-10v5M10 3.5h5"/></svg></span><strong id="create-quality-title">Качество заказа</strong><output aria-labelledby="create-quality-title">100%</output></div><ol>' + steps.map((name) => '<li>' + name + '</li>').join('') + '</ol><div class="create-progress-actions"><button class="create-back" type="button" aria-label="Назад" hidden>' + DI.back + '</button><button class="create-next" type="submit">Продолжить</button></div></aside>';
  main.append(form);
  registerDropdowns([...form.querySelectorAll('[data-dd]')]);
  const panels = [...form.querySelectorAll('[data-step]')];
  const next = form.querySelector('.create-next');
  const back = form.querySelector('.create-back');
  const error = form.querySelector('.create-error');

  const route = form.querySelector('[data-route]');
  const findControl = (block, key) => block.querySelector('[name="' + (block.dataset.point || block.dataset.cargo) + key + '"]');
  const read = (block, key) => (block.querySelector('[name="' + (block.dataset.point || block.dataset.cargo) + key + '"]:checked') ||
    findControl(block, key)).value.trim();
  let routeId = 0;

  const viewedPoints = () => [...route.children].filter((point) => !point.querySelector('[data-point-view]').hidden);

  function numberRoute() {
    const viewed = viewedPoints();
    [...route.children].forEach((point, index) => {
      const editor = point.querySelector('[data-point-editor]');
      editor.querySelector('h3').textContent = 'Точка ' + (index + 1);
      editor.querySelector('[data-route-action="remove-point"]').hidden = route.children.length === 1;
      const view = point.querySelector('[data-point-view]');
      if (!view.hidden) {
        view.querySelector('.create-point-number').textContent = index + 1;
        const move = view.querySelector('[data-route-action="move-point"]');
        const moveUp = point === viewed.at(-1);
        move.hidden = viewed.length < 2;
        move.toggleAttribute('data-move-up', moveUp);
        move.querySelector('.sr').textContent = moveUp ? 'Переместить выше' : 'Переместить ниже';
        view.querySelector('[data-route-action="remove-point"]').hidden = route.children.length === 1;
      }
      const cargos = [...point.querySelectorAll('[data-cargo]')];
      cargos.forEach((cargo, cargoIndex) => {
        cargo.querySelector('h3').textContent = 'Груз ' + (cargoIndex + 1);
        cargo.querySelector('[data-route-action="remove-cargo"]').hidden = cargos.length === 1;
      });
    });
  }

  function addCargo(point) {
    const list = point.querySelector('[data-cargo-list]');
    list.insertAdjacentHTML('beforeend', cargoFields('cargo-' + ++routeId + '-'));
    const cargo = list.lastElementChild;
    registerDropdowns([...cargo.querySelectorAll('[data-dd]')]);
    syncCargo(cargo, read(point, 'operation') === 'unload');
    numberRoute();
    return cargo;
  }

  function syncCargo(cargo, unload) {
    const loading = cargo.querySelector('[data-loading-cargo]');
    const unloading = cargo.querySelector('[data-unloading-cargo]');
    loading.hidden = unload;
    unloading.hidden = !unload;
    for (const group of [loading, unloading]) {
      group.querySelectorAll('input, select, button').forEach((control) => { control.disabled = group.hidden; });
    }
  }

  function syncPoint(point) {
    const unload = read(point, 'operation') === 'unload';
    const mode = read(point, 'mode');
    const company = findControl(point, 'company');
    company.labels[0].textContent = unload ? 'Грузополучатель' : 'Грузоотправитель';
    point.querySelectorAll('[data-point-date]').forEach((label) => {
      label.textContent = unload ? 'Дата разгрузки' : 'Дата погрузки';
    });
    const time = findControl(point, 'time');
    const end = findControl(point, 'end');
    time.parentElement.hidden = time.disabled = mode === 'all-day';
    const timeLabel = mode === 'interval' ? 'Время начала' : 'Время';
    time.setAttribute('aria-label', timeLabel);
    end.parentElement.hidden = end.disabled = mode !== 'interval';
    point.querySelector('[data-route-action="calendar"]').setAttribute('aria-label', unload ? 'Дата разгрузки' : 'Дата погрузки');
    end.required = !end.disabled;
    point.querySelectorAll('[data-cargo]').forEach((cargo) => syncCargo(cargo, unload));
  }

  function bindAddress(field) {
    const input = field.querySelector('input');
    const menu = field.querySelector('.menu');
    const close = () => { menu.hidden = true; menu.classList.remove('open'); };
    input.addEventListener('input', () => {
      const query = input.value.trim().toLocaleLowerCase('ru');
      const matches = query && !query.includes(',') ? cities.filter(([city]) => city.toLocaleLowerCase('ru').startsWith(query)).slice(0, 8) : [];
      menu.innerHTML = matches.map(([city]) => '<button type="button" class="mi">' + esc(city) + '</button>').join('');
      menu.hidden = !matches.length;
      menu.classList.toggle('open', !!matches.length);
    });
    field.addEventListener('focusout', (event) => { if (!field.contains(event.relatedTarget)) close(); });
    menu.addEventListener('click', (event) => {
      const option = event.target.closest('.mi');
      if (!option) return;
      input.value = option.textContent;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      close();
      input.focus();
    });
    field.addEventListener('keydown', (event) => {
      if (menu.hidden) return;
      if (event.key === 'Escape') {
        close();
        input.focus();
        event.preventDefault();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const controls = [input, ...menu.children];
        const index = controls.indexOf(event.target);
        controls[(index + (event.key === 'ArrowDown' ? 1 : controls.length - 1)) % controls.length].focus();
        event.preventDefault();
      }
    });
  }

  const isoDate = (date) => date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  const dayIndex = (value) => value ? dpIdx(new Date(value + 'T12:00:00')) : null;
  function setPointDate(point, value) {
    const control = findControl(point, 'date');
    const button = point.querySelector('[data-route-action="calendar"]');
    control.value = value;
    button.querySelector('span').textContent = value ? value.split('-').reverse().join('.') : 'Выберите дату';
    button.querySelector('span').classList.toggle('ph', !value);
    button.removeAttribute('aria-invalid');
    error.hidden = true;
    updateConstraints();
  }

  function addPoint() {
    const unloading = route.children.length > 0;
    route.insertAdjacentHTML('beforeend', pointFields('point-' + ++routeId + '-', unloading));
    const point = route.lastElementChild;
    addCargo(point);
    bindAddress(point.querySelector('.create-route-city'));
    syncPoint(point);
    return point;
  }

  function removeRouteBlock(block) {
    closeDD();
    block.querySelectorAll('[data-dd]').forEach((item) => {
      dds.splice(dds.indexOf(item), 1);
      item._menu.remove();
    });
    block.remove();
    numberRoute();
  }

  function readCargo(cargo) {
    const keys = ['title', 'category', 'pack', 'count', 'length', 'width', 'height', 'gross', 'net', 'value'];
    return { id: cargo.dataset.cargo, ...Object.fromEntries(keys.map((key) => {
      const value = read(cargo, key);
      return [key, findControl(cargo, key).inputMode === 'decimal' ? normalizeMeasurement(value) : value];
    })) };
  }

  function readPoint(point) {
    const operation = read(point, 'operation');
    const mode = read(point, 'mode');
    const cargos = [...point.querySelectorAll('[data-cargo]')].map((cargo) => {
      if (operation === 'load') return readCargo(cargo);
      const source = read(cargo, 'source');
      const loaded = route.querySelector('[data-cargo="' + source + '"]');
      const { title = '', category = '', pack = '' } = loaded ? readCargo(loaded) : {};
      return { source, title, category, pack, count: read(cargo, 'unload-count'), length: '', width: '', height: '', gross: '', net: '', value: '' };
    });
    return { operation, mode, address: read(point, 'address'), company: read(point, 'company'), date: read(point, 'date'),
      time: mode === 'all-day' ? '' : read(point, 'time'), end: mode === 'interval' ? read(point, 'end') : '',
      comment: read(point, 'comment'), cargos };
  }

  const pointNumber = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
  const pointIcons = {
    'move-point': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14m-5-5 5 5 5-5"/></svg>',
    'edit-point': '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M9.88379 1.05859C11.2758 -0.347258 13.5486 -0.35342 14.9492 1.04395C16.3443 2.43616 16.3449 4.69429 14.9492 6.08594L5.00098 16.0049L0 16.0039V11.043L9.88379 1.05859ZM2.00195 11.8623V14.0059H4.17285L10.7705 7.42676L8.56836 5.22949L2.00195 11.8623ZM13.5342 2.45605C12.9188 1.84233 11.9202 1.84549 11.3086 2.46289L9.97559 3.80859L12.1865 6.01465L13.5342 4.67188C14.1473 4.06037 14.1471 3.06774 13.5342 2.45605Z" fill="#607889"/></svg>',
    'remove-point': '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M9.5 0C10.8807 0 12 1.11929 12 2.5V3H15C15.5523 3 16 3.44772 16 4C16 4.55228 15.5523 5 15 5H14V13.5C14 14.8807 12.8807 16 11.5 16H4.5C3.11929 16 2 14.8807 2 13.5V5H1C0.447715 5 0 4.55228 0 4C0 3.44772 0.447715 3 1 3H4V2.5C4 1.11929 5.11929 0 6.5 0H9.5ZM4 13.5C4 13.7761 4.22386 14 4.5 14H11.5C11.7761 14 12 13.7761 12 13.5V5H4V13.5ZM6 7C6.55228 7 7 7.44772 7 8V11C7 11.5523 6.55228 12 6 12C5.44772 12 5 11.5523 5 11V8C5 7.44772 5.44772 7 6 7ZM10 7C10.5523 7 11 7.44772 11 8V11C11 11.5523 10.5523 12 10 12C9.44772 12 9 11.5523 9 11V8C9 7.44772 9.44772 7 10 7ZM6.5 2C6.22386 2 6 2.22386 6 2.5V3H10V2.5C10 2.22386 9.77614 2 9.5 2H6.5Z" fill="#607889"/></svg>',
  };
  const pointAction = (key, label) => action(key, '<span class="sr">' + label + '</span>', pointIcons[key]);

  function pointView(point, show) {
    const view = point.querySelector('[data-point-view]');
    const editor = point.querySelector('[data-point-editor]');
    const expanded = view.hidden || view.querySelector('details').open;
    view.hidden = !show;
    editor.hidden = show;
    if (!show) return;
    const data = readPoint(point);
    const loading = data.operation === 'load';
    const operation = loading ? 'Погрузка' : 'Разгрузка';
    const city = cityFromAddress(data.address).toLocaleLowerCase('ru');
    const geoCity = Object.keys(GEO).find((name) => name.toLocaleLowerCase('ru') === city);
    const coordinates = geoCity ? GEO[geoCity].join(', ') : '';
    const dateAndTime = [data.date ? placementDate(data.date) : '', data.mode === 'all-day' ? '24 часа' :
      [data.time, data.end].filter(Boolean).join('–')].filter(Boolean).join(', ');
    const cargoCards = data.cargos.map((cargo, index) => {
      const packaging = [cargo.pack, cargo.count && cargo.count + ' шт.'].filter(Boolean).join(', ');
      const weight = [cargo.gross && 'Брутто ' + pointNumber.format(cargo.gross) + ' кг',
        cargo.net && 'Нетто ' + pointNumber.format(cargo.net) + ' кг'].filter(Boolean).join(' / ');
      const dimensions = [cargo.length, cargo.width, cargo.height];
      const specs = [packaging, weight, dimensions.some(Boolean) && dimensions.map((v) => v ? pointNumber.format(v) : '—').join(' × ') + ' м',
        cargo.value && pointNumber.format(cargo.value) + ' ₽'].filter(Boolean).join(' · ');
      return '<div class="create-point-card"><small>Груз ' + (index + 1) + '</small><div>' +
        esc(cargo.title || 'Тип груза не указан') + (cargo.category ? ' · ' + esc(cargo.category) : '') + '</div>' +
        (specs ? '<div>' + esc(specs) + '</div>' : '') + '</div>';
    }).join('');
    view.innerHTML = '<details class="create-point-preview" data-operation="' + data.operation + '"' + (expanded ? ' open' : '') + '>' +
      '<summary><span class="create-point-number"></span><strong>' + esc(data.address.split(',')[0] || 'Адрес не указан') + '</strong>' + CHEV16 + '</summary>' +
      '<div class="create-point-details"><div class="create-point-card create-point-info"><div class="create-point-meta"><span>' + operation + '</span>' +
      (dateAndTime ? '<span>' + esc(dateAndTime) + '</span>' : '') + '</div>' +
      (data.address ? '<div>' + esc(data.address) + '</div>' : '') +
      (coordinates ? '<div class="create-point-coordinates" title="Координаты центра города">' + esc(coordinates) + '</div>' : '') +
      (data.company ? '<div>' + esc(data.company) +
        (loading ? ' <span class="create-point-phone" title="Демонстрационный номер">| +7 (000) 000-00-00</span>' : '') + '</div>' : '') +
      '</div>' + cargoCards +
      (data.comment ? '<div class="create-point-card"><small>Комментарий</small><div class="create-point-comment">' + esc(data.comment) + '</div></div>' : '') +
      '</div></details><div class="create-point-actions">' +
      pointAction('move-point', 'Переместить ниже') + pointAction('edit-point', 'Редактировать') + pointAction('remove-point', 'Удалить точку') + '</div>';
  }

  route.addEventListener('change', (event) => {
    if (event.target.type === 'radio') syncPoint(event.target.closest('[data-point]'));
    updateConstraints();
  });
  panels[1].addEventListener('click', (event) => {
    const button = event.target.closest('[data-route-action]');
    if (!button) return;
    const point = button.closest('[data-point]');
    const actionName = button.dataset.routeAction;
    if (actionName === 'add-point') {
      if (!validateFields(route)) return;
      [...route.children].forEach((item) => pointView(item, true));
      findControl(addPoint(), 'address').focus();
    } else if (actionName === 'edit-point') {
      pointView(point, false);
      numberRoute();
      findControl(point, 'address').focus();
    } else if (actionName === 'move-point') {
      const viewed = viewedPoints();
      const index = viewed.indexOf(point);
      const following = viewed[index + 1];
      const preceding = viewed[index - 1];
      if (following) following.after(point);
      else if (preceding) preceding.before(point);
      numberRoute();
      updateConstraints();
      point.querySelector('summary').focus();
    } else if (actionName === 'add-cargo') {
      const cargo = addCargo(point);
      cargo.querySelector('[data-loading-cargo]:not([hidden]) input, [data-unloading-cargo]:not([hidden]) button').focus();
    } else if (actionName === 'remove-point') {
      removeRouteBlock(point);
      panels[1].querySelector('[data-route-action="add-point"]').focus();
    } else if (actionName === 'remove-cargo') {
      removeRouteBlock(button.closest('[data-cargo]'));
      point.querySelector('[data-route-action="add-cargo"]').focus();
    } else if (actionName === 'comment') {
      const comment = findControl(point, 'comment');
      comment.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      button.hidden = true;
      comment.focus();
    } else if (actionName === 'map') {
      const address = findControl(point, 'address');
      if (!address.value.trim()) {
        address.focus();
        return;
      }
      window.open('https://yandex.ru/maps/?text=' + encodeURIComponent(address.value.trim()), '_blank', 'noopener,noreferrer');
    } else if (actionName === 'calendar') {
      if (button.getAttribute('aria-expanded') === 'true') {
        dpClose();
      } else {
        const control = findControl(point, 'date');
        dpOpen(button, { day: dayIndex(control.value), min: dayIndex(control.min) ?? -Infinity,
          commit: (day) => setPointDate(point, day === null ? '' : isoDate(dpDate(day))) });
      }
    } else {
      const date = new Date();
      date.setDate(date.getDate() + (actionName === 'tomorrow' ? 1 : 2));
      setPointDate(point, isoDate(date));
      point.querySelector('[data-route-action="calendar"]').focus();
    }
    updateConstraints();
  });
  addPoint();

  function validateUnload(cargo, available) {
    const source = findControl(cargo, 'source');
    const selected = source.value;
    const options = [...available].map(([id, item]) => [id, item.label]);
    if (selected && !available.has(selected)) options.push([selected, source.selectedOptions[0].textContent]);
    const optionsKey = JSON.stringify(options);
    if (source.dataset.options !== optionsKey) {
      source.replaceChildren(new Option('Выберите груз', ''), ...options.map(([id, label]) => new Option(label, id)));
      source.value = selected;
      source.dataset.options = optionsKey;
      buildMenus([source.parentElement]);
      syncDD();
    }
    const item = available.get(selected);
    source.setCustomValidity(selected && !item ? 'Выберите груз из предыдущих точек погрузки.' :
      !options.length ? 'Сначала добавьте груз в точке погрузки выше.' : '');
    const quantity = findControl(cargo, 'unload-count');
    const value = quantity.value.trim();
    const count = Number(value);
    const error = value && (!/^\d+$/.test(value) || count < 1 || count > 9999) ?
      'Введите целое число от 1 до 9999.' :
      item && count > item.remaining ? 'Доступно к разгрузке: ' + item.remaining + ' шт.' : '';
    quantity.setCustomValidity(error);
    if (item && value && !error) item.remaining -= count;
  }

  function validateRoute() {
    const points = [...route.children];
    const capacity = Number(form.querySelector('select[name=t]').value) * 1000;
    let previousDate = '';
    const available = new Map();
    for (const point of points) {
      const address = findControl(point, 'address');
      address.setCustomValidity(address.value && !address.value.trim() ? 'Укажите адрес.' : '');
      const date = findControl(point, 'date');
      date.min = previousDate;
      previousDate = date.value || previousDate;
      const time = findControl(point, 'time');
      const end = findControl(point, 'end');
      const timeError = (control) => !control.disabled && control.value && !validTime.test(control.value) ?
        'Введите время от 00:00 до 23:59.' : '';
      time.setCustomValidity(timeError(time));
      end.setCustomValidity(timeError(end) ||
        (!end.disabled && validTime.test(time.value) && validTime.test(end.value) && end.value <= time.value ?
          'Укажите время позже начала интервала.' : ''));
      const unload = read(point, 'operation') === 'unload';
      point.querySelectorAll('[data-cargo]').forEach((cargo, index) => {
        if (unload) {
          validateUnload(cargo, available);
          return;
        }
        const title = findControl(cargo, 'title');
        title.setCustomValidity(title.value && !title.value.trim() ? 'Укажите тип груза.' : '');
        const count = findControl(cargo, 'count');
        const countValue = count.value.trim();
        count.setCustomValidity(countValue && (!/^\d+$/.test(countValue) || Number(countValue) < 1 || Number(countValue) > 9999) ?
          'Введите целое число от 1 до 9999.' : '');
        for (const key of ['length', 'width', 'height']) {
          const control = findControl(cargo, key);
          control.setCustomValidity(measurementError(normalizeMeasurement(control.value)));
        }
        const gross = findControl(cargo, 'gross');
        const net = findControl(cargo, 'net');
        const grossValue = normalizeMeasurement(gross.value);
        const netValue = normalizeMeasurement(net.value);
        const grossError = measurementError(grossValue);
        gross.setCustomValidity(grossError || (!grossValue ? 'Укажите вес брутто.' :
          capacity > 0 && Number(grossValue) > capacity ? 'Вес груза превышает грузоподъёмность.' : ''));
        net.setCustomValidity(measurementError(netValue) ||
          (!grossError && grossValue && Number(netValue) > Number(grossValue) ? 'Вес нетто не может превышать вес брутто.' : ''));
        if (!title.validity.valid || !gross.validity.valid || !count.validity.valid) return;
        const { pack, length, width, height } = readCargo(cargo);
        const dimensions = [length, width, height];
        const label = ['Груз ' + (index + 1), title.value.trim(), pack, countValue && countValue + ' шт.',
          dimensions.some(Boolean) && 'Габариты (Д×Ш×В), ' + dimensions.map((value) => value || '—').join(' × ') + ' м']
          .filter(Boolean).join(', ');
        available.set(cargo.dataset.cargo, { label, remaining: countValue ? Number(countValue) : Infinity });
      });
    }
  }

  const getData = () => {
    const fields = new FormData(form);
    const values = [...fields].filter(([key]) => !/^(point|cargo)-/.test(key));
    return { ...Object.fromEntries(values.map(([key, value]) => [key, value.trim()])), extras: fields.getAll('extras') };
  };
  const placement = panels[2];
  const price = placement.querySelector('#price-gross');
  const minimum = placement.querySelector('#auction-minimum');
  const rejectPrice = placement.querySelector('[data-reject-price]');

  function syncTariff() {
    const auction = form.elements.type.value === 'Аукцион';
    minimum.disabled = !auction;
    minimum.closest('[data-auction-minimum]').hidden = !auction;
    minimum.setCustomValidity(auction && Number(minimum.value) > Number(price.value) && price.value ?
      'Минимальная цена не может быть выше начальной.' : '');
    placement.querySelector('#placement-price-label').textContent = auction ? 'Начальная цена' : 'Стоимость заказа';
    placement.querySelector('#price-net').value = price.value ? pointNumber.format(netPrice(price.value)) : '';
  }

  function renderRecommendation() {
    const points = [...route.children];
    const from = cityFromAddress(read(points[0], 'address'));
    const to = cityFromAddress(read(points.at(-1), 'address'));
    const example = ALL.find((order) => order.from === from && order.to === to && order.stops === points.length - 2);
    const routeEnd = (city) => '<div><strong>' + esc(city) + '</strong><small>' + esc(region(city)) + '</small></div>';
    const stops = points.length - 2;
    placement.querySelector('[data-recommendation-route]').innerHTML = routeEnd(from) +
      '<div class="create-recommendation-middle"><span aria-hidden="true">→</span>' +
      (stops ? '<span class="create-route-stops" aria-label="Промежуточных точек: ' + stops + '">+' + stops + '</span><span aria-hidden="true">→</span>' : '') +
      (example ? '<small>' + pointNumber.format(example.dist) + ' км</small>' : '') + '</div>' + routeEnd(to);
    const recommended = example ? Math.round(example.price * vatFactor * 100) / 100 : null;
    placement.querySelector('[data-recommendation-price]').textContent = recommended === null ?
      'Нет данных' : money(recommended) + ' (с НДС)';
    rejectPrice.hidden = recommended === null;
    if (recommended !== null && !price.value) price.value = recommended;
  }

  placement.addEventListener('input', syncTariff);
  rejectPrice.addEventListener('click', () => {
    focusField(price);
    price.select();
  });

  function updateConstraints() {
    validateRoute();
  }
  function showStep() {
    closeDD();
    dpClose();
    panels.forEach((panel, index) => { panel.hidden = index !== step; });
    form.querySelectorAll('li').forEach((item, index) => {
      if (index === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    next.textContent = step === 3 ? (editing ? 'Сохранить изменения' : 'Разместить заявку') : step === 2 ? 'Просмотреть заявку' : 'Продолжить';
    back.hidden = step === 0;
    error.hidden = true;
    updateConstraints();
    if (step === 2) {
      renderRecommendation();
      syncTariff();
    }
    main.scrollTop = 0;
    window.scrollTo(0, 0);
    if (step === 0) return;
    const heading = panels[step].querySelector('h2');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
  }
  form.addEventListener('input', (event) => {
    const control = event.target;
    if (control.matches('[data-route-time]')) {
      const digits = control.value.replace(/\D/g, '').slice(0, 4);
      const formatted = digits.length > 2 ? digits.slice(0, 2) + ':' + digits.slice(2) : digits;
      if (control.value !== formatted) {
        const beforeCaret = control.value.slice(0, control.selectionStart).replace(/\D/g, '').length;
        const caret = beforeCaret + (beforeCaret > 2 ? 1 : 0);
        control.value = formatted;
        control.setSelectionRange(caret, caret);
      }
    }
    updateConstraints();
  });
  form.addEventListener('change', ({ target }) => {
    if (!target.matches('.create-select select')) return;
    syncDD();
    target.nextElementSibling.removeAttribute('aria-invalid');
    error.hidden = true;
    updateConstraints();
  });
  back.addEventListener('click', () => { step--; showStep(); });
  function focusField(control, scrollTarget = control) {
    scrollTarget.scrollIntoView({ block: 'center', inline: 'nearest' });
    control.focus({ preventScroll: true });
  }

  function validateFields(container) {
    updateConstraints();
    error.hidden = true;
    const firstPoint = route.firstElementChild;
    const invalid = container.contains(route) && read(firstPoint, 'operation') !== 'load' ?
      firstPoint.querySelector('input[name$="-operation"][value="load"]') :
      container.querySelector('input:invalid, select:invalid, textarea:invalid');
    if (!invalid) return true;

    const point = invalid.closest('[data-point]');
    if (point) {
      pointView(point, false);
      numberRoute();
    }
    const usesButton = invalid.matches('.create-select select, input[type="date"][hidden]');
    const control = usesButton ? invalid.nextElementSibling : invalid;
    if (usesButton) control.setAttribute('aria-invalid', 'true');
    const scrollTarget = invalid.type === 'radio' ? invalid.closest('.create-row') : control;
    focusField(control, scrollTarget);
    if (!usesButton && !invalid.validity.valid && !invalid.validity.valueMissing) invalid.reportValidity();
    return false;
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (published) return;
    if (!validateFields(panels[step])) return;
    const points = [...route.children].map(readPoint);
    if (step === 1 && points.at(-1).operation !== 'unload') {
      focusField(panels[1].querySelector('[data-route-action="add-point"]'));
      return;
    }
    const data = getData();
    if (step === 0) {
      step++;
      showStep();
      return;
    }
    const first = points[0];
    const last = points.at(-1);
    const cargos = points.filter((point) => point.operation === 'load').flatMap((point) => point.cargos);
    data.priceGross = Number(price.value);
    data.price = netPrice(price.value);
    data.counteroffer = form.elements.counteroffer.checked;
    data.auctionMinimum = minimum.disabled ? null : Number(minimum.value);
    data.hours = 24;
    delete data['price-gross'];
    delete data['price-net'];
    delete data['auction-minimum'];
    Object.assign(data, { route: points, from: cityFromAddress(first.address), to: cityFromAddress(last.address),
      pickup: first.date, delivery: last.date, cargo: cargos.map((cargo) => cargo.title).join(', '),
      kg: cargos.reduce((total, cargo) => total + Number(cargo.gross), 0),
      pl: cargos.reduce((total, cargo) => total + (cargo.pack === 'Паллеты' ? Number(cargo.count) : 0), 0) });
    if (step < 3) {
      step++;
      if (step === 3) panels[3].innerHTML = box('4. Просмотр заявки', 'Проверьте данные перед размещением.') + summary(data);
      showStep();
      return;
    }
    const id = editing ? sourceOrder.id : 'МО-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    const hasSameRoute = sourceOrder && points.length === draft.route.length &&
      points.every((point, index) => point.address === draft.route[index].address);
    const order = { ...(editing ? draft : {}), ...data, id, fromReg: region(data.from), toReg: region(data.to), fromDay: dateNumber(data.pickup), toDay: dateNumber(data.delivery), deadline: (editing && (sourceOrder.deadline || placementDeadline)) || Date.now() + Number(data.hours) * 3600000, tags: data.counteroffer ? [data.type, 'Встречное'] : [data.type], t: Number(data.t), m3: Number(data.m3), kg: Number(data.kg), price: Number(data.price), pl: Number(data.pl || 0), stops: points.length - 2, rating: editing ? sourceOrder.rating : '—', dist: hasSameRoute ? sourceOrder.dist : 0 };
    store.set('placements', [order, ...store.get('placements', []).filter((item) => item.id !== id)]);
    if (!store.get('placements', []).some((item) => item.id === id)) {
      error.textContent = 'Не удалось сохранить заявку. Попробуйте ещё раз.';
      error.hidden = false;
      focusField(error);
      return;
    }
    published = true;
    location.replace('?view=placement' + (editing ? '#' + encodeURIComponent(id) : ''));
  });
  if (draft) {
    for (const name of ['contract', 'reference', 'body', 't', 'm3', 'loading', 'equipment', 'notes', 'type']) {
      const controls = [...form.querySelectorAll('[name="' + name + '"]')];
      if (controls[0]?.type === 'radio') controls.find((control) => control.value === draft[name])?.click();
      else if (draft[name] != null) controls[0].value = draft[name];
    }
    form.querySelectorAll('[name=extras]').forEach((control) => { control.checked = draft.extras?.includes(control.value) || false; });
    form.elements.counteroffer.checked = draft.counteroffer ?? draft.tags?.includes('Встречное') ?? false;
    price.value = draft.priceGross ?? Math.round(draft.price * 122) / 100;
    minimum.value = draft.auctionMinimum || '';

    const loaded = [];
    draft.route.forEach((data, index) => {
      const point = index === 0 ? route.firstElementChild : addPoint();
      for (const name of ['operation', 'mode']) {
        point.querySelector('[name="' + point.dataset.point + name + '"][value="' + data[name] + '"]').checked = true;
      }
      for (const name of ['address', 'company', 'time', 'end', 'comment']) findControl(point, name).value = data[name] || '';
      if (data.comment) {
        findControl(point, 'comment').hidden = false;
        point.querySelector('[data-route-action=comment]').hidden = true;
      }
      syncPoint(point);
      setPointDate(point, data.date);
      data.cargos.forEach((item, cargoIndex) => {
        const cargo = cargoIndex ? addCargo(point) : point.querySelector('[data-cargo]');
        if (data.operation === 'load') {
          for (const name of ['title', 'category', 'pack', 'count', 'length', 'width', 'height', 'gross', 'net', 'value']) {
            findControl(cargo, name).value = item[name] ?? '';
          }
          loaded.push({ item, id: cargo.dataset.cargo });
          return;
        }
        updateConstraints();
        const source = loaded.find((entry) => entry.item.id === item.source || (!entry.item.id && entry.id === item.source)) ||
          loaded.find((entry) => entry.item.title === item.title && entry.item.pack === item.pack && entry.item.category === item.category);
        findControl(cargo, 'source').value = source?.id || '';
        findControl(cargo, 'unload-count').value = item.count ?? '';
      });
    });
    syncDD();
    syncTariff();
  }
  showStep();
})();
