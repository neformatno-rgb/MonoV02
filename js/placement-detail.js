'use strict';

const demoPlacementManager = { name: 'Иванов Иван Иванович', phone: '+7 (000) 000-00-00', email: 'manager@example.com', hours: 'с 09:00 до 22:00' };
const placementContract = '01/21 №Д-1224.2021';
const placementSections = [
  ['manager', 'Менеджер'], ['cond', 'Требования'], ['route', 'Маршрут'],
  ['tariff', 'Тариф и реквизиты'], ['docs', 'Документы'],
];

function placementOrderInfo(order) {
  if (!order.route?.length) return orderInfo(order);
  return {
    views: order.views,
    oRating: order.rating,
    pts: order.route.map((point) => {
      const city = point.address.split(',')[0].trim();
      const geo = GEO[city];
      const time = point.mode === 'all-day' ? '00:00 – 23:59' :
        [point.time, point.end].filter(Boolean).join(' — ');
      return {
        kind: point.operation === 'load' ? 'ld' : 'ul',
        city, addr: point.address, geo: point.geo || geo?.join(', '),
        site: [point.company, point.phone].filter(Boolean).join(' | '),
        note: point.comment, cargos: point.cargos || [],
        window: [point.date && placementDate(point.date), time].filter(Boolean).join(', '),
      };
    }),
  };
}

function placementCargoLine(cargo) {
  const dimensions = [cargo.length, cargo.width, cargo.height];
  return esc([
    [cargo.category, cargo.title].filter(Boolean).join(': '),
    [cargo.pack, cargo.count && cargo.count + ' шт.'].filter(Boolean).join(', '),
    dimensions.every(Boolean) && dimensions.join(' × ') + ' м',
    cargo.gross && 'Брутто ' + nf(cargo.gross) + ' кг',
    cargo.net && 'Нетто ' + nf(cargo.net) + ' кг',
    cargo.value && 'Стоимость: ' + money(cargo.value),
  ].filter(Boolean).join(' · '));
}

function placementDetailHTML(order) {
  const info = placementOrderInfo(order);
  const demo = !order.route?.length;
  const price = S.vat ? order.priceGross ?? order.price * vatK() : order.price;
  const status = placementOrders.get(order.id);
  const deadline = order.deadline || placementDeadline;
  const manager = order.manager || (demo ? demoPlacementManager : {});
  const first = info.pts[0];
  const last = info.pts.at(-1);
  const cargo = order.route?.filter((point) => point.operation === 'load').flatMap((point) => point.cargos || []) || [];
  const cargoCount = demo ? 1 : cargo.length;
  const cargoValue = demo ? info.cargoValue : cargo.reduce((total, item) => total + Number(item.value || 0), 0);
  const priceWithVat = order.priceGross ?? order.price * 1.22;
  const contract = order.contract || (demo ? placementContract : '');
  const kv = (pairs) => '<div class="kvs">' + pairs.map(([label, value]) =>
    '<div class="kv"><span>' + label + '</span><b>' + esc(value || '—') + '</b></div>').join('') + '</div>';
  const section = (id, heading, content) => '<section class="dcard dsec"' + (id ? ' id="d-' + id + '"' : '') + '><h2>' + heading + '</h2>' + content + '</section>';
  const endpoint = (point, end = '') => '<div class="' + end + '"><div class="c" title="' + esc(point.city) + '">' + esc(point.city) +
    '</div><div class="w">' + (point.window ? esc(point.window) : winHTML(point.day, point.key)) + '</div></div>';
  const icon = (path) => '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="' + path + '" fill="#607889"/></svg>';
  const action = (name, label, image) => '<button type="button" class="sq" data-d="' + name + '" aria-label="' + label + '" title="' + label + '">' + image + '</button>';
  const cargoLine = demo ? placementCargoLine({ title: order.cargo, pack: 'Паллеты', count: order.pl, gross: Math.round(order.kg * 1.05), net: order.kg, value: cargoValue }) : '';
  const badge = (title, image, value) => value && value !== '—' ? '<span class="mini" title="' + title + '">' + image + esc(value) + '</span>' : '';

  return '<div class="dhead phead placement-detail-head"><button type="button" class="dback" data-d="back" aria-label="К размещению грузов">' + DI.back + '</button>' +
    '<h1>Заказ №' + esc(order.id) + '</h1><span class="placement-detail-status">' + esc(status.label) + '</span><span class="phead-sp"></span>' +
    action('placement-edit', 'Редактировать заказ', icon('M10.9971 2C11.2622 2.00007 11.5166 2.10553 11.7041 2.29297L13.8809 4.46973L15.1807 3.17383C16.7413 1.61752 19.2676 1.61932 20.8262 3.17773C22.3831 4.73467 22.3874 7.25798 20.835 8.81934L9.23438 20.4834C8.2759 21.447 6.9734 21.9909 5.61426 21.9941L3.00293 22L2.89941 21.9951C2.39362 21.9446 1.99877 21.5164 2 20.9971L2.00586 18.4268C2.00891 17.1543 2.48549 15.9317 3.33691 14.9941L3.51172 14.8105L12.4639 5.88184L10.9961 4.41406L5.73828 9.67285C5.3478 10.0633 4.71475 10.0633 4.32422 9.67285C3.93375 9.28232 3.93371 8.64929 4.32422 8.25879L10.29 2.29297C10.4775 2.10553 10.732 2.00003 10.9971 2ZM4.43848 16.8594C4.16097 17.3326 4.00817 17.8736 4.00684 18.4316L4.00293 19.9971L5.60938 19.9941C6.15798 19.9928 6.68979 19.8441 7.15723 19.5752L4.43848 16.8594ZM5.78027 15.3721L8.64746 18.2363L16.7109 10.1289L13.8779 7.2959L5.78027 15.3721ZM19.4121 4.5918C18.6338 3.81365 17.3721 3.81268 16.5928 4.58984L15.2939 5.88379L18.1211 8.71094L19.417 7.40918C20.1921 6.6295 20.1895 5.36922 19.4121 4.5918Z')) +
    action('placement-copy', 'Копировать заказ', icon('M21 5C21.5523 5 22 5.44772 22 6V19C22 20.6569 20.6569 22 19 22H6C5.44772 22 5 21.5523 5 21C5 20.4477 5.44772 20 6 20H19C19.5523 20 20 19.5523 20 19V6C20 5.44772 20.4477 5 21 5ZM16 2C17.1046 2 18 2.89543 18 4V16C18 17.1046 17.1046 18 16 18H4C2.89543 18 2 17.1046 2 16V4C2 2.89543 2.89543 2 4 2H16ZM4 16H16V4H4V16Z')) +
    '<details class="placement-actions placement-detail-menu"><summary class="sq" aria-label="Ещё действия"><span aria-hidden="true">•••</span> Ещё</summary>' +
    '<button type="button" data-d="share">Скопировать ссылку</button></details></div>' +
    '<div class="dl placement-detail-body"><section class="dcard dsum"><div class="rbox">' + endpoint(first) +
    '<div class="mid2"><div class="arr2">' + DI.arrS + (order.stops ? '<span class="plus2" title="Промежуточные точки">+' + order.stops + '</span>' + DI.arrS : '') +
    '</div>' + (order.dist ? '<span class="km2">' + nf(order.dist) + ' км</span>' : '') + '</div>' + endpoint(last, 'end') + '</div>' +
    '<div class="placement-detail-contract"><span class="ava">' + icon('M17 2C17.2652 2 17.5195 2.10543 17.707 2.29297L20.707 5.29297C20.8946 5.48051 21 5.73478 21 6V18C21 20.2091 19.2091 22 17 22H7C4.79086 22 3 20.2091 3 18V6C3 3.79086 4.79086 2 7 2H17ZM7 4C5.89543 4 5 4.89543 5 6V18C5 19.1046 5.89543 20 7 20H17C18.1046 20 19 19.1046 19 18V7H17.5C16.6716 7 16 6.32843 16 5.5V4H7ZM16 16C16.5523 16 17 16.4477 17 17C17 17.5523 16.5523 18 16 18H8C7.44771 18 7 17.5523 7 17C7 16.4477 7.44771 16 8 16H16ZM16 12C16.5523 12 17 12.4477 17 13C17 13.5523 16.5523 14 16 14H8C7.44771 14 7 13.5523 7 13C7 12.4477 7.44771 12 8 12H16ZM11 8C11.5523 8 12 8.44772 12 9C12 9.55228 11.5523 10 11 10H8C7.44772 10 7 9.55228 7 9C7 8.44772 7.44772 8 8 8H11Z') +
    '</span><div><small>К договору</small><span>' + esc(contract || '—') + '</span></div><div class="minis">' +
    badge('Заявку просматривали', EYE16, info.views) + badge('Рейтинг заявки', I.star, info.oRating) + '</div></div></section>' +
    '<nav class="dtabs" aria-label="Разделы заказа">' + placementSections.map(([id, label]) => '<button type="button" class="tab' + (V.section === id ? ' on' : '') +
    '" aria-current="' + (V.section === id ? 'location' : 'false') + '" data-d="jump" data-to="' + id + '">' + label + '</button>').join('') + '</nav>' +
    section('manager', 'Менеджер по заявке', kv([['ФИО', manager.name], ['Мобильный телефон', manager.phone], ['Email', manager.email], ['Часы работы', manager.hours]])) +
    '<div id="d-cond" class="cond dsec">' +
    section('', 'Требования к транспорту', kv([['Тип кузова', bodyKind(order.body)], ['Параметры кузова', order.t + ' т | ' + order.m3 + ' м³'],
      ['Тип погрузки', order.loading || loadType(order.body)], ['Температурный режим', tempMode(order.body)]])) +
    section('', 'Груз', kv([['Количество', cargoCount + ' ' + plural(cargoCount)], ['Упаковка', demo ? order.pl + ' Плт.' : [...new Set(cargo.map((item) => item.pack).filter(Boolean))].join(', ')],
      ['Категория груза', demo ? order.cargo : [...new Set(cargo.map((item) => item.category).filter(Boolean))].join(', ')],
      ['Стоимость груза', cargoValue ? money(cargoValue) : '']])) + '</div>' +
    orderRouteHTML(order, info, price, cargoLine) +
    section('tariff', 'Общий тариф', kv([['Тип размещения', order.type === 'Фикс' ? 'Фиксированная стоимость' : order.type],
      ['Маржа', order.margin], ['Стоимость с учётом НДС', money(priceWithVat)],
      ['Тариф перевозчика с учётом НДС', order.carrierPriceGross ? money(order.carrierPriceGross) : '']]) +
      '<h3>Реквизиты сторон</h3>' + kv([['Экспедитор', order.forwarder || (demo ? info.company : '')], ['Перевозчик', order.carrier]])) +
    orderDocsHTML(demo || order.demoDocuments ? DOCS : []) + '</div>' +
    '<aside class="dr"><div class="dcard panel placement-detail-price"><div class="placement-detail-costs">' +
    '<div class="cost"><small>Стоимость перевозки</small><b>' + money(price) + '</b></div>' +
    (status.tab === 'published' ? '<div class="cost"><small>До снятия заказа</small><time class="placement-time" data-deadline="' + deadline + '">' + placementTime(deadline) + '</time></div>' : '') +
    '</div><div class="pnote">Цены указаны <button type="button" data-d="vat" aria-label="Переключить НДС">' +
    (S.vat ? 'с учётом НДС 22%' : 'без НДС') + CHEV16 + '</button></div></div></aside>';
}

function placementDraft(order) {
  if (order.route?.length) return order;
  const info = orderInfo(order);
  const title = order.cargo;
  const cargo = { id: 'demo-cargo', title, category: 'Обычный', pack: 'Паллеты',
    count: order.pl, gross: Math.min(order.t * 1000, Math.round(order.kg * 1.05)), net: order.kg, value: info.cargoValue };
  return {
    ...order, manager: demoPlacementManager, forwarder: info.company, views: info.views, demoDocuments: true, body: bodyKind(order.body), loading: loadType(order.body), contract: placementContract,
    priceGross: Math.round(order.price * 122) / 100,
    route: info.pts.map((point, index) => ({
      operation: index ? 'unload' : 'load', mode: 'all-day',
      address: [point.city, point.reg, point.addr.split('), ')[1]].filter(Boolean).join(', '),
      company: point.site.split(' | ')[0], date: new Date(Date.UTC(2026, 10, point.day)).toISOString().slice(0, 10),
      comment: point.note,
      cargos: [index ? { source: cargo.id, title, category: cargo.category, pack: cargo.pack,
        count: point.part ? Math.floor(order.pl / 2) : Math.ceil(order.pl / (order.stops ? 2 : 1)) } : cargo],
    })),
  };
}
