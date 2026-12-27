/* Shared navigation and theme controls. */
'use strict';

function renderMenuShell(theme, navOpen) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = theme;
  $('themeSw').classList.toggle('on', dark);
  $('themeBtn').setAttribute('aria-checked', dark);
  $('themeBtnM').setAttribute('aria-checked', dark);
  $('side').classList.toggle('open', navOpen);
  document.body.classList.toggle('menu-open', navOpen);
  $('navBtn').setAttribute('aria-expanded', navOpen);
  $('navBtn').setAttribute('aria-label', navOpen ? 'Свернуть меню' : 'Развернуть меню');
}

function initStandaloneMenuShell() {
  let theme = store.get('theme', 'light');
  let navOpen = store.get('nav-open', window.matchMedia('(min-width:1024px)').matches);
  const toggleTheme = () => {
    theme = store.get('theme', 'light') === 'dark' ? 'light' : 'dark';
    store.set('theme', theme);
    renderMenuShell(theme, navOpen);
  };
  $('themeBtn').addEventListener('click', toggleTheme);
  $('themeBtnM').addEventListener('click', toggleTheme);
  $('navBtn').addEventListener('click', () => {
    navOpen = !navOpen;
    store.set('nav-open', navOpen);
    renderMenuShell(store.get('theme', theme), navOpen);
  });
  renderMenuShell(theme, navOpen);
}
(function () {
  const side = document.getElementById('side');
  if (!side) return;

  const navBtn = document.getElementById('navBtn');
  if (navBtn) {
    navBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M13.7529 1.50684C16.3948 1.64068 18.4961 3.82482 18.4961 6.5V13.5L18.4893 13.7568C18.3599 16.3137 16.3098 18.3636 13.7529 18.4932L13.4961 18.5H6.5C3.73858 18.5 1.5 16.2614 1.5 13.5V6.5C1.5 3.73858 3.73858 1.5 6.5 1.5H13.4961L13.7529 1.50684ZM8.39844 16.5H13.4961C15.1528 16.4998 16.4961 15.1568 16.4961 13.5V6.5C16.4961 4.84325 15.1528 3.50016 13.4961 3.5H8.39844V16.5ZM6.39844 3.50195C4.78861 3.55551 3.5 4.87714 3.5 6.5V13.5C3.5 15.1229 4.78862 16.4435 6.39844 16.4971V3.50195ZM12.3164 7.61523C12.7068 7.22496 13.3399 7.2252 13.7305 7.61523C14.121 8.00573 14.1209 8.63876 13.7305 9.0293L12.7607 9.99902L13.7305 10.9697C14.1209 11.3601 14.1206 11.9932 13.7305 12.3838C13.3399 12.7741 12.7069 12.7742 12.3164 12.3838L10.6396 10.7061C10.2496 10.3155 10.2493 9.68236 10.6396 9.29199L12.3164 7.61523Z" fill="#C1CDD6"/></svg>';
  }

  const label = (text) => Array.from(side.querySelectorAll('.nv .lb')).find((el) => el.textContent.trim() === text);
  const otherServices = label('Претензии');
  if (otherServices) otherServices.textContent = 'Другие сервисы';

  const finances = label('Финансы');
  if (finances) {
    const item = finances.closest('.nv');
    finances.textContent = 'Все сервисы';
    item.setAttribute('aria-label', 'Все сервисы');
    item.querySelector('svg').outerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M7.16699 10.833C8.2713 10.8332 9.16682 11.7287 9.16699 12.833V16.333C9.16699 17.4375 8.27141 18.3328 7.16699 18.333H3.66699L3.46289 18.3223C2.45421 18.22 1.66699 17.3687 1.66699 16.333V12.833C1.66717 11.7286 2.56253 10.833 3.66699 10.833H7.16699ZM16.333 10.833C17.4375 10.833 18.3328 11.7286 18.333 12.833V16.333C18.333 17.4376 17.4376 18.333 16.333 18.333H12.833L12.6289 18.3223C11.6204 18.2198 10.833 17.3685 10.833 16.333V12.833C10.8332 11.7287 11.7287 10.8332 12.833 10.833H16.333ZM12.833 16.333H16.333V12.833H12.833V16.333ZM3.66699 16.333H7.16699V12.833H3.66699V16.333ZM7.16699 1.66699C8.27141 1.66717 9.16699 2.56253 9.16699 3.66699V7.16699C9.16682 8.2713 8.2713 9.16682 7.16699 9.16699H3.66699L3.46289 9.15625C2.45432 9.054 1.66716 8.2025 1.66699 7.16699V3.66699C1.66699 2.56242 2.56242 1.66699 3.66699 1.66699H7.16699ZM16.333 1.66699C17.4376 1.66699 18.333 2.56242 18.333 3.66699V7.16699C18.3328 8.27141 17.4375 9.16699 16.333 9.16699H12.833L12.6289 9.15625C11.6205 9.05386 10.8332 8.2024 10.833 7.16699V3.66699C10.833 2.56253 11.7286 1.66717 12.833 1.66699H16.333ZM3.66699 7.16699H7.16699V3.66699H3.66699V7.16699ZM12.833 7.16699H16.333V3.66699H12.833V7.16699Z" fill="#607889"/></svg>';
  }
  const legacyOtherServices = label('Другие сервисы');
  if (legacyOtherServices) legacyOtherServices.closest('.nv').classList.add('nav-legacy');

  ['Пользователи', 'Настройки'].forEach((text) => {
    const item = label(text);
    if (item) item.closest('.nv').classList.add('nav-legacy');
  });
  const theme = document.getElementById('themeBtn');
  if (theme) theme.classList.remove('nav-legacy');

  const spacer = side.querySelector('span[style*="flex"]');
  if (!spacer || side.querySelector('.nav-bottom')) return;
  const bottom = document.createElement('div');
  bottom.className = 'nav-bottom';
  const bottomIcons = {
    bell: '<svg viewBox="1176 20 24 24" fill="none" aria-hidden="true"><path d="M1188 22C1188.71 22 1189.3 22.4922 1189.46 23.1533C1192.62 23.8242 1195 26.6341 1195 30V35.5859L1196.5 37.0859C1196.82 37.4061 1197 37.8403 1197 38.293C1197 39.2357 1196.24 40 1195.29 40H1190C1190 40.5302 1189.79 41.0391 1189.42 41.4141C1189.04 41.7892 1188.53 41.9999 1188 42C1187.47 42 1186.96 41.7894 1186.58 41.4141C1186.21 41.0391 1186 40.5302 1186 40H1180.71C1179.82 40 1179.1 39.3284 1179.01 38.4678L1179 38.293L1179.01 38.124C1179.05 37.7333 1179.22 37.366 1179.5 37.0859L1181 35.5859V30C1181 26.6344 1183.38 23.8246 1186.54 23.1533C1186.7 22.4921 1187.29 22 1188 22ZM1188 25C1185.24 25 1183 27.2386 1183 30V36C1183 36.2652 1182.89 36.5195 1182.71 36.707L1181.41 38H1194.59L1193.29 36.707C1193.11 36.5195 1193 36.2652 1193 36V30C1193 27.2386 1190.76 25 1188 25Z" fill="currentColor"/></svg>',
    chat: '<svg viewBox="1128 20 24 24" fill="none" aria-hidden="true"><path d="M1140.51 22.0127C1145.78 22.282 1150 26.672 1150 32L1149.99 32.5127C1149.72 37.7768 1145.33 41.9999 1140 42L1139.7 41.9951C1138.17 41.9507 1136.66 41.5702 1135.25 40.75L1131.29 41.9551L1131.15 41.9883C1130.44 42.0984 1129.83 41.4244 1130.04 40.707L1131.25 36.75C1130.55 35.3438 1130.06 33.8276 1130.01 32.3047L1130 32C1130 26.5001 1134.5 22.0001 1140 22L1140.51 22.0127ZM1140 24C1135.6 24.0001 1132 27.6046 1132 32C1132 33.2232 1132.38 34.538 1133.04 35.8555C1133.27 36.3137 1133.31 36.8429 1133.16 37.333L1132.5 39.4951L1134.67 38.8369L1134.87 38.7871C1135.34 38.6952 1135.84 38.777 1136.26 39.0225C1137.42 39.6993 1138.69 40 1140 40C1144.4 39.9999 1148 36.3954 1148 32C1148 27.6046 1144.4 24.0001 1140 24ZM1143 33C1143.55 33 1144 33.4477 1144 34C1144 34.5523 1143.55 35 1143 35H1137C1136.45 35 1136 34.5523 1136 34C1136 33.4477 1136.45 33 1137 33H1143ZM1143 29C1143.55 29 1144 29.4477 1144 30C1144 30.5523 1143.55 31 1143 31H1137C1136.45 31 1136 30.5523 1136 30C1136 29.4477 1136.45 29 1137 29H1143Z" fill="currentColor"/></svg>'
  };
  bottom.innerHTML = [
    ['bell', 'Уведомления'],
    ['chat', 'Сообщения'],
    ['avatar', 'info@test.ru']
  ].map(([icon, text]) => '<a class="nv" href="#" aria-label="' + text + '">' + (icon === 'avatar' ? '<span class="nav-avatar" aria-hidden="true">AC</span>' : bottomIcons[icon]) + '<span class="lb">' + text + '</span></a>').join('');
  if (theme) bottom.prepend(theme);
  side.insertBefore(bottom, spacer.nextSibling);
}());
