/* Success page («Заявка успешно сформирована»): opened from checkout as success.html?id=<order id>. */
'use strict';

const okEl = $('ok');
const toList = () => { location.href = 'index.html'; };

okEl.innerHTML =
  '<div class="ok-head phead"><button type="button" class="dback" data-o="back">' + DI.back + 'К грузам</button></div>' +
  '<section class="ok-card" aria-labelledby="okTitle">' +
    '<div class="ok-txt"><h1 id="okTitle">Заявка успешно сформирована</h1>' +
    '<p>Найти заявку можно в разделе «Мои перевозки». Дождитесь, пока экспедитор подтвердит перевозку.</p>' +
    '<a class="ok-btn" href="index.html?view=trips">Мои перевозки</a></div>' +
    '<div class="ok-ill" aria-hidden="true"><img src="assets/img/order-success.png" alt=""></div>' +
  '</section>';

okEl.addEventListener('click', (e) => {
  const b = e.target.closest('[data-o]'); if (!b) return;
  if (b.dataset.o === 'back') toList();
});

document.querySelector('.mbk').addEventListener('click', toList);
{ const s = $('mSub'); if (s) s.hidden = true; }
initStandaloneMenuShell();
document.title = 'Заявка сформирована — Монополия';
initPageHead(() => okEl.querySelector('.phead'), () => true)();
