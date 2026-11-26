'use strict';

(() => {
  const params = new URLSearchParams(location.search);
  const view = params.get('view');
  if (view !== 'create' && view !== 'created') return;
  const main = document.querySelector('main');
  main.classList.add('create-main');
  main.replaceChildren();
  const title = view === 'create' ? 'Создание заказа на перевозку' : 'Просмотр заявки';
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
  const radios = (name, label, choices, className) => '<fieldset class="create-row"><legend class="sr">' + label + '</legend><span aria-hidden="true">' + label + '</span><div class="' + className + '">' + choices.map(([value, text]) => '<label><input type="radio" required name="' + name + '" value="' + esc(value) + '"><span>' + esc(text) + '</span>' + (className === 'create-loading' ? '<img src="assets/icons/truck.svg" alt="">' : '') + '</label>').join('') + '</div></fieldset>';
  const box = (heading, content) => '<section class="dcard dsec create-box"><h2>' + heading + '</h2>' + content + '</section>';
  const city = (name, label) => field(name, label, 'required maxlength="80" list="create-cities" placeholder="Укажите город"');
  const positive = 'type="number" required min="0.01" step="0.01" max="100000000"';
  const summary = (data) => [
    box('Условия перевозки', [
      ['Ваш номер заявки', data.reference], ['Договор', data.contract], ['Тип кузова', bodyTypes.find(([key]) => key === data.body)?.[1]],
      ['Грузоподъёмность', data.t + ' т'], ['Объём кузова', data.m3 + ' м³'], ['Тип погрузки', data.loading],
      ['Дополнительно', data.extras?.join(', ')], ['Доп. оборудование', data.equipment], ['Доп. информация', data.notes],
    ].filter(([, value]) => value).map(([label, value]) => row(label, esc(value))).join('')),
    box('Маршрут и груз', [
      ['Погрузка', data.from + ' · ' + placementDate(data.pickup)], ['Выгрузка', data.to + ' · ' + placementDate(data.delivery)],
      ['Груз', data.cargo], ['Вес груза', nf(data.kg) + ' кг'], ['Паллеты', data.pl],
    ].filter(([, value]) => value !== '').map(([label, value]) => row(label, esc(value))).join('')),
    box('Условия размещения', row('Тип заказа', esc(data.type)) + row('Цена без НДС', money(Number(data.price))) + row('Время на ответ', esc(data.hours) + ' ч')),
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
    '<div data-step hidden>' + box('2. Маршрут и груз', city('from', 'Город погрузки') + field('pickup', 'Дата погрузки', 'type="date" required') + city('to', 'Город выгрузки') + field('delivery', 'Дата выгрузки', 'type="date" required') + '<datalist id="create-cities">' + cities.map(([name]) => '<option value="' + esc(name) + '"></option>').join('') + '</datalist>' + field('cargo', 'Наименование груза', 'required maxlength="100"') + field('kg', 'Вес груза, кг', positive) + field('pl', 'Количество паллет', 'type="number" min="0" max="9999" step="1"')) + '</div>' +
    '<div data-step hidden>' + box('3. Условия размещения', select('type', 'Тип заказа', types) + field('price', 'Цена без НДС, ₽', 'type="number" required min="1" max="100000000" step="1"') + field('hours', 'Время на ответ, ч', 'type="number" required min="1" max="168" value="24"')) + '</div>' +
    '<div data-step hidden></div></div>' +
    '<aside class="dcard create-progress"><div class="create-quality"><span class="create-quality-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 1H4a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8M5 5v6m3-4v4m3-2v2m1.5-10v5M10 3.5h5"/></svg></span><strong id="create-quality-title">Качество заказа</strong><output aria-labelledby="create-quality-title">100%</output></div><ol>' + steps.map((name) => '<li>' + name + '</li>').join('') + '</ol><p class="create-error" role="alert" hidden></p><button class="create-next" type="submit">Продолжить</button><button class="create-back" type="button" hidden>Назад</button></aside>';
  main.append(form);
  registerDropdowns([...form.querySelectorAll('[data-dd]')]);
  const panels = [...form.querySelectorAll('[data-step]')];
  const next = form.querySelector('.create-next');
  const back = form.querySelector('.create-back');
  const error = form.querySelector('.create-error');

  const getData = () => {
    const fields = new FormData(form);
    return { ...Object.fromEntries([...fields].map(([key, value]) => [key, value.trim()])), extras: fields.getAll('extras') };
  };
  function updateConstraints() {
    const { pickup, delivery, from, to, cargo, kg, t } = form.elements;
    delivery.min = pickup.value;
    for (const control of [from, to, cargo]) {
      control.setCustomValidity(control.value && !control.value.trim() ? 'Введите значение.' : '');
    }
    kg.setCustomValidity(Number(kg.value) > Number(t.value) * 1000 ? 'Вес груза превышает грузоподъёмность.' : '');
  }
  function showStep() {
    closeDD();
    panels.forEach((panel, index) => { panel.hidden = index !== step; });
    form.querySelectorAll('li').forEach((item, index) => {
      if (index === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    next.textContent = step === 3 ? 'Разместить заявку' : step === 2 ? 'Просмотреть заявку' : 'Продолжить';
    back.hidden = step === 0;
    error.hidden = true;
    updateConstraints();
    main.scrollTop = 0;
    window.scrollTo(0, 0);
    const heading = panels[step].querySelector('h2');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
  }
  form.addEventListener('input', updateConstraints);
  form.querySelectorAll('.create-select select').forEach((control) => {
    control.addEventListener('change', () => {
      syncDD();
      control.nextElementSibling.removeAttribute('aria-invalid');
      error.hidden = true;
      updateConstraints();
    });
  });
  back.addEventListener('click', () => { step--; showStep(); });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (published) return;
    updateConstraints();
    const invalid = panels[step].querySelector('input:invalid, select:invalid, textarea:invalid');
    if (invalid) {
      if (invalid.matches('.create-select select')) {
        const button = invalid.nextElementSibling;
        button.setAttribute('aria-invalid', 'true');
        error.textContent = 'Заполните поле «' + button.labels[0].textContent + '».';
        error.hidden = false;
        button.focus();
      } else {
        invalid.reportValidity();
      }
      return;
    }
    const data = getData();
    if (step < 3) {
      step++;
      if (step === 3) panels[3].innerHTML = box('4. Просмотр заявки', 'Проверьте данные перед размещением.') + summary(data);
      showStep();
      return;
    }
    const id = 'МО-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    const region = (name) => cities.find(([cityName]) => cityName === name)?.[1] || '';
    const order = { ...data, id, fromReg: region(data.from), toReg: region(data.to), fromDay: dateNumber(data.pickup), toDay: dateNumber(data.delivery), deadline: Date.now() + Number(data.hours) * 3600000, tags: [data.type], t: Number(data.t), m3: Number(data.m3), kg: Number(data.kg), price: Number(data.price), pl: Number(data.pl || 0), stops: 0, rating: '—', dist: 0 };
    store.set('placements', [order, ...store.get('placements', [])]);
    if (!store.get('placements', []).some((item) => item.id === id)) {
      error.textContent = 'Не удалось сохранить заявку. Попробуйте ещё раз.';
      error.hidden = false;
      return;
    }
    published = true;
    location.replace('?view=placement');
  });
  showStep();
})();
