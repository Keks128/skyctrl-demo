(function () {
  'use strict';
  var RU = document.documentElement.lang === 'ru', L = function (u, r) { return RU ? r : u; };
  var BASE = RU ? '../' : '', $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, cfg = window.GS || {};
  var esc = function (s) { var d = document.createElement('i'); d.textContent = s; return d.innerHTML; };
  document.documentElement.classList.add('js');

  /* ---------- analytics ---------- */
  window.dataLayer = window.dataLayer || [];
  function track(ev, o) { window.dataLayer.push(Object.assign({ event: ev, page_lang: RU ? 'ru' : 'uk' }, o || {})); }
  if (/^GTM-[A-Z0-9]+$/.test(cfg.gtm || '')) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtm.js?id=' + cfg.gtm; document.head.appendChild(g);
  }
  var q = new URLSearchParams(location.search), src = {}, KEYS = ['gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  try { src = JSON.parse(localStorage.getItem('gs_src') || '{}'); } catch (e) { }
  if (KEYS.some(function (k) { return q.get(k); })) { src = {}; KEYS.forEach(function (k) { if (q.get(k)) src[k] = q.get(k).slice(0, 200); }); try { localStorage.setItem('gs_src', JSON.stringify(src)); } catch (e) { } }
  $$('.lang a').forEach(function (a) { a.href += location.search; });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="tel:"],a[href^="mailto:"]');
    if (a) track(a.href.indexOf('tel:') === 0 ? 'phone_click' : 'email_click');
  });

  /* ---------- headline matches the ad: ?v=... ---------- */
  var V = {
    price: L('Ціна радара для виявлення дронів під ваш об\'єкт', 'Цена радара для обнаружения дронов под ваш объект'),
    system: L('Система виявлення дронів для вашого підприємства', 'Система обнаружения дронов для вашего предприятия'),
    shahed: L('Радар для раннього виявлення БПЛА на підльоті до об\'єкта', 'Радар для раннего обнаружения БПЛА на подлёте к объекту'),
    fiber: L('Радар бачить дрон, який летить без радіосигналу', 'Радар видит дрон, который летит без радиосигнала'),
    infra: L('Радарний контроль неба для критичної інфраструктури', 'Радарный контроль неба для критической инфраструктуры'),
    ppo: L('Радар для підприємств, які захищають свої об\'єкти', 'Радар для предприятий, которые защищают свои объекты'),
    brand: L('Радари SKYctrl від офіційного імпортера в Україні', 'Радары SKYctrl от официального импортёра в Украине')
  };
  if (Object.prototype.hasOwnProperty.call(V, q.get('v'))) $('#h1').textContent = V[q.get('v')];

  /* ---------- radar scope ---------- */
  (function () {
    var c = $('#scope'), x = c.getContext('2d'), W, R, fov = 90, shown = 90, aim = -Math.PI / 4, dir = 1, hold = 0, last = 0, on = true, raf = 0, clock = 0, D = Math.PI / 180;
    var kinds = [L('Коптер', 'Коптер'), L('FPV', 'FPV'), L('БПЛА', 'БПЛА')];
    var T = [[-60, .92, 1], [-18, .66, 0], [58, .84, 2], [128, .74, 1], [205, .9, 2], [262, .58, 0]].map(function (a) { return { a: a[0] * D, r: a[1], k: a[2], s: 0, t: 0, trail: [], w: Math.random() * 6 }; });
    function size() { var d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth; c.width = c.height = w * d; x.setTransform(d, 0, 0, d, 0, 0); W = w; R = w / 2 - 32; }
    function sees(t) { if (fov === 360) return true; var d = Math.atan2(Math.sin(t.a - aim), Math.cos(t.a - aim)); return Math.abs(d) < fov * D / 2; }
    function step(dt) {
      clock += dt;
      shown += (fov - shown) * Math.min(1, dt * 6);
      if (fov !== 360) { if (hold > 0) hold -= dt; else aim += dir * dt * .2; }
      T.forEach(function (t) {
        t.w += dt;
        if (t.k === 0) { t.a += Math.sin(t.w * .5) * .0009; }              // hovering copter
        else { t.r -= dt * (t.k === 1 ? .034 : .026); t.a += Math.sin(t.w * .7) * .0012; }
        if (t.r < .2) { t.r = 1; t.a = Math.random() * 6.283; t.trail = []; t.s = t.t = 0; }
        var v = sees(t); t.s += ((v ? 1 : 0) - t.s) * Math.min(1, dt * 5); t.t = v ? t.t + dt : 0;
        if (v && (!t.trail.length || clock - t.trail[t.trail.length - 1][2] > .35)) { t.trail.push([t.a, t.r, clock]); if (t.trail.length > 16) t.trail.shift(); }
        if (!v && t.trail.length && t.s < .05) t.trail = [];
      });
    }
    function sector(r0, r1) { x.beginPath(); var h = shown * D / 2; if (shown > 355) { x.arc(0, 0, r1, 0, 6.2832); } else { x.moveTo(0, 0); x.arc(0, 0, r1, aim - h, aim + h); x.closePath(); } }
    function draw() {
      x.clearRect(0, 0, W, W); x.save(); x.translate(W / 2, W / 2);
      // sector light
      var gr = x.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, 'rgba(120,170,240,.50)'); gr.addColorStop(1, 'rgba(120,170,240,.12)');
      sector(0, R); x.fillStyle = gr; x.fill(); x.strokeStyle = 'rgba(190,215,250,.65)'; x.lineWidth = 1.5; x.stroke();
      // outgoing waves
      x.save(); sector(0, R); x.clip();
      for (var i = 0; i < 4; i++) { var p = (clock * .22 + i / 4) % 1; x.beginPath(); x.arc(0, 0, p * R, 0, 6.2832); x.strokeStyle = 'rgba(214,230,255,' + (.5 * (1 - p)) + ')'; x.lineWidth = 2; x.stroke(); }
      x.restore();
      // grid
      x.strokeStyle = 'rgba(140,175,225,.30)'; x.lineWidth = 1;
      [.25, .5, .75, 1].forEach(function (k) { x.beginPath(); x.arc(0, 0, R * k, 0, 6.2832); x.stroke(); });
      x.font = '600 12px "Fira Sans",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#A9C1E4';
      for (var d = 0; d < 360; d += 10) { var a = (d - 90) * D, m = d % 30 === 0; x.beginPath(); x.moveTo(Math.cos(a) * R, Math.sin(a) * R); x.lineTo(Math.cos(a) * (R - (m ? 9 : 5)), Math.sin(a) * (R - (m ? 9 : 5))); x.stroke(); if (m) x.fillText(d + '°', Math.cos(a) * (R + 14), Math.sin(a) * (R + 12)); }
      plant();
      var seen = 0;
      T.forEach(function (t) {
        var X = Math.cos(t.a) * t.r * R, Y = Math.sin(t.a) * t.r * R; if (sees(t)) seen++;
        if (t.s < .98) { x.globalAlpha = (1 - t.s) * .75; x.setLineDash([3, 3]); x.strokeStyle = '#8FA9CF'; x.lineWidth = 1.5; x.beginPath(); x.arc(X, Y, 7, 0, 6.2832); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
        if (t.s > .02) {
          x.globalAlpha = t.s;
          t.trail.forEach(function (p, i) { if (t.k === 0) return; x.fillStyle = 'rgba(255,132,80,' + (i / t.trail.length * .7) + ')'; x.beginPath(); x.arc(Math.cos(p[0]) * p[1] * R, Math.sin(p[0]) * p[1] * R, 2.2, 0, 6.2832); x.fill(); });
          x.fillStyle = '#FF6A2B'; x.beginPath(); x.arc(X, Y, 5, 0, 6.2832); x.fill();
          var b = 11 + Math.max(0, 1 - t.t * 2) * 14; x.strokeStyle = '#fff'; x.lineWidth = 1.8;
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s) { x.beginPath(); x.moveTo(X + s[0] * b, Y + s[1] * (b - 6)); x.lineTo(X + s[0] * b, Y + s[1] * b); x.lineTo(X + s[0] * (b - 6), Y + s[1] * b); x.stroke(); });
          if (t.t > .7) { x.globalAlpha = t.s * Math.min(1, (t.t - .7) * 3); var s = kinds[t.k] + (t.k === 0 ? L(', завис', ', завис') : ''); x.font = '700 14px "Fira Sans",sans-serif'; var w = x.measureText(s).width + 14, lx = X > R * .35 ? X - w - 16 : X + 16; x.fillStyle = 'rgba(9,20,40,.88)'; x.fillRect(lx, Y - 12, w, 24); x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText(s, lx + 7, Y + 1); x.textAlign = 'center'; }
          x.globalAlpha = 1;
        }
      });
      x.restore();
      var txt = L('Радар бачить ', 'Радар видит ') + seen + L(' з ', ' из ') + T.length + L(' цілей', ' целей'); if ($('#seen').textContent !== txt) $('#seen').textContent = txt;
    }
    function plant() { // schematic site plan in the centre
      var u = R / 100; x.save(); x.rotate(-.18); x.fillStyle = '#0B1A33'; x.strokeStyle = '#D5E1F2'; x.lineWidth = 1.4;
      [[-15, -11, 17, 10], [4, -11, 11, 22], [-15, 1, 9, 10]].forEach(function (b) { x.fillRect(b[0] * u, b[1] * u, b[2] * u, b[3] * u); x.strokeRect(b[0] * u, b[1] * u, b[2] * u, b[3] * u); });
      [[-2.2, 4], [-2.2, 9]].forEach(function (p) { x.beginPath(); x.arc(p[0] * u, p[1] * u, 2.1 * u, 0, 6.2832); x.fill(); x.stroke(); });
      x.restore(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 3.4, 0, 6.2832); x.fill();
    }
    function loop(n) { raf = 0; var dt = Math.max(0, Math.min(.05, (n - last) / 1000 || 0)); last = n; step(dt); draw(); if (on && !calm) raf = requestAnimationFrame(loop); }
    function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    function still() { shown = fov; for (var i = 0; i < 40; i++) { T.forEach(function (t) { t.s = sees(t) ? 1 : 0; t.t = sees(t) ? 2 : 0; }); } draw(); }
    function hint() { $('#hint').textContent = fov === 360 ? L('Чотири панелі бачать увесь обрій одночасно. Схема умовна.', 'Четыре панели видят весь горизонт одновременно. Схема условная.') : L('Потягніть сектор, щоб повернути радар. Схема умовна.', 'Потяните сектор, чтобы повернуть радар. Схема условная.'); }
    $$('.seg button').forEach(function (b) { b.onclick = function () { fov = +b.dataset.fov; $$('.seg button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); hint(); track('scope_mode', { mode: fov }); if (calm) still(); }; });
    function point(e) { var r = c.getBoundingClientRect(); aim = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); hold = 5; if (calm) still(); }
    var drag = false; c.addEventListener('pointerdown', function (e) { if (fov === 360) return; drag = true; try { c.setPointerCapture(e.pointerId); } catch (_) { } point(e); });
    c.addEventListener('pointermove', function (e) { if (drag) point(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { c.addEventListener(n, function () { drag = false; }); });
    var rs; addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { size(); calm ? still() : draw(); }, 80); });
    size(); hint();
    if (calm) still(); else new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) go(); }).observe(c);
  })();

  /* ---------- reveal ---------- */
  var RV = $$('.model,.gain,.mob__pic,.law,.serv,.cycle');
  if (!calm && 'IntersectionObserver' in window) {
    $$('.cycle li').forEach(function (l, i) { l.style.setProperty('--i', i); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    RV.forEach(function (n) { if (!n.classList.contains('cycle')) n.classList.add('rv'); io.observe(n); });
  } else $$('.cycle').forEach(function (n) { n.classList.add('in'); });

  $('#diff').onchange = function () { $('#spec').classList.toggle('diff', this.checked); };

  /* ---------- sectors ---------- */
  var WHO = [
    [L('Енергетика', 'Энергетика'), L('Підстанції, електростанції, газова інфраструктура', 'Подстанции, электростанции, газовая инфраструктура'), L('Великий майданчик із дорогим обладнанням просто неба. Персонал працює цілодобово.', 'Большая площадка с дорогим оборудованием под открытым небом. Персонал работает круглосуточно.'), L('SKYctrl 360°, бо загроза може прийти з будь-якого боку.', 'SKYctrl 360°, потому что угроза может прийти с любой стороны.')],
    [L('Промисловість', 'Промышленность'), L('Заводи та виробничі майданчики', 'Заводы и производственные площадки'), L('У зміні сотні людей, а зупинка лінії має бути безпечною. Кожна хвилина попередження важлива.', 'В смене сотни людей, а остановка линии должна быть безопасной. Каждая минута предупреждения важна.'), L('SKYctrl 360° для окремого майданчика або SKYctrl 90°, якщо напрямок відомий.', 'SKYctrl 360° для отдельной площадки или SKYctrl 90°, если направление известно.')],
    [L('Склади та логістика', 'Склады и логистика'), L('Розподільчі центри, термінали, великі склади', 'Распределительные центры, терминалы, крупные склады'), L('Товар зібрано під одним дахом, поруч постійно працюють водії та вантажники.', 'Товар собран под одной крышей, рядом постоянно работают водители и грузчики.'), L('SKYctrl 360° на щоглі або даху.', 'SKYctrl 360° на мачте или крыше.')],
    [L('Паливо та хімія', 'Топливо и химия'), L('Нафтобази, резервуарні парки, хімічні виробництва', 'Нефтебазы, резервуарные парки, химические производства'), L('Влучання загрожує пожежею та викидом. Важливо вчасно вивести людей і перекрити процеси.', 'Попадание грозит пожаром и выбросом. Важно вовремя вывести людей и перекрыть процессы.'), L('SKYctrl 360°. Місце погоджуємо з вимогами безпеки об\'єкта.', 'SKYctrl 360°. Место согласуем с требованиями безопасности объекта.')],
    [L('Агробізнес', 'Агробизнес'), L('Елеватори, переробка, зерносховища', 'Элеваторы, переработка, зернохранилища'), L('Високі споруди добре помітні здалеку й самі створюють радіолокаційну тінь.', 'Высокие сооружения хорошо заметны издалека и сами создают радиолокационную тень.'), L('SKYctrl 90° на відкритий напрямок або 360° на найвищій точці.', 'SKYctrl 90° на открытое направление или 360° на самой высокой точке.')],
    [L('Порти та аеродроми', 'Порты и аэродромы'), L('Причали, термінали, судна, аеродроми', 'Причалы, терминалы, суда, аэродромы'), L('Відкритий простір і низькі цілі над водою чи полем.', 'Открытое пространство и низкие цели над водой или полем.'), L('SKYctrl 90° уздовж акваторії або SKYctrl 360°. Можливе морське розміщення.', 'SKYctrl 90° вдоль акватории или SKYctrl 360°. Возможно морское размещение.')]
  ];
  (function () {
    var box = $('.who__tabs'), pane = $('#whopane');
    function show(i, f) {
      $$('button', box).forEach(function (b, j) { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; if (i === j && f) b.focus(); });
      var w = WHO[i]; pane.setAttribute('aria-labelledby', 'who' + i);
      pane.innerHTML = '<h3>' + w[1] + '</h3><dl><div><dt>' + L('Чому це важливо', 'Почему это важно') + '</dt><dd>' + w[2] + '</dd></div><div><dt>' + L('З чого почати', 'С чего начать') + '</dt><dd>' + w[3] + '</dd></div></dl><button class="btn" type="button" data-open="' + w[0] + '">' + L('Рішення для мого об\'єкта', 'Решение для моего объекта') + '</button>';
    }
    WHO.forEach(function (w, i) {
      var b = document.createElement('button'); b.type = 'button'; b.id = 'who' + i; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'whopane'); b.textContent = w[0];
      b.onclick = function () { show(i); }; b.onkeydown = function (e) { var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show((i + d + WHO.length) % WHO.length, true); } };
      box.appendChild(b);
    });
    show(0);
  })();

  /* ---------- dialog ---------- */
  var dlg = $('#dlg');
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]'); if (!b) return;
    $('#dlgs').textContent = b.dataset.open; dlg.querySelector('[name=topic]').value = b.dataset.open; dlg.showModal(); track('form_open', { topic: b.dataset.open });
  });
  $('.x', dlg).onclick = function () { dlg.close(); };
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  /* ---------- quiz ---------- */
  var Q = [
    [L('Що потрібно захистити?', 'Что нужно защитить?'), [L('Енергетичний об\'єкт', 'Энергетический объект'), L('Завод або виробництво', 'Завод или производство'), L('Склад або логістика', 'Склад или логистика'), L('Нафтобаза чи хімія', 'Нефтебаза или химия'), L('Елеватор або агро', 'Элеватор или агро'), L('Порт, аеродром, інше', 'Порт, аэродром, другое')]],
    [L('Звідки може прийти загроза?', 'Откуда может прийти угроза?'), [L('З одного відомого напрямку', 'С одного известного направления'), L('З одного-двох напрямків', 'С одного-двух направлений'), L('З будь-якого боку', 'С любой стороны'), L('Не знаю, треба оцінити', 'Не знаю, нужно оценить')]],
    [L('Де стоятиме радар?', 'Где будет стоять радар?'), [L('На даху або щоглі', 'На крыше или мачте'), L('На автомобілі чи причепі', 'На автомобиле или прицепе'), L('На судні чи причалі', 'На судне или причале'), L('Ще не вирішили', 'Ещё не решили')]],
    [L('Що вже є на об\'єкті?', 'Что уже есть на объекте?'), [L('Лише охорона та камери', 'Только охрана и камеры'), L('Детектор або акустичні датчики', 'Детектор или акустические датчики'), L('Власна група захисту', 'Собственная группа защиты'), L('Поки нічого', 'Пока ничего')]],
    [L('Коли потрібне рішення?', 'Когда нужно решение?'), [L('Якнайшвидше', 'Как можно скорее'), L('За 1–3 місяці', 'За 1–3 месяца'), L('Готуємо бюджет', 'Готовим бюджет'), L('Вивчаємо варіанти', 'Изучаем варианты')]]
  ], A = [], box = $('#qbox');
  function head(focus) { var h = $('h3', box); h.tabIndex = -1; if (focus) h.focus({ preventScroll: true }); }
  function ask(n, focus) {
    $('#qbar').style.width = n / Q.length * 100 + '%';
    box.innerHTML = '<p>' + L('Запитання ', 'Вопрос ') + (n + 1) + L(' з ', ' из ') + Q.length + '</p><h3>' + Q[n][0] + '</h3><div class="opts"></div>';
    Q[n][1].forEach(function (o, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.onclick = function () { A[n] = i; if (!n) track('quiz_start'); n + 1 < Q.length ? ask(n + 1, true) : result(); }; $('.opts', box).appendChild(b); });
    if (n) back(n - 1); head(focus);
  }
  function back(n) { var b = document.createElement('button'); b.type = 'button'; b.className = 'link back'; b.textContent = L('Назад', 'Назад'); b.onclick = function () { ask(n, true); }; box.appendChild(b); }
  function result() {
    $('#qbar').style.width = '100%';
    var m, why, mob = A[2] === 1;
    if (A[1] === 0) { m = '45'; why = L('Напрямок відомий, тож вузький сектор 45° дасть найвищу деталізацію саме там, де вона потрібна.', 'Направление известно, поэтому узкий сектор 45° даст самую высокую детализацию именно там, где она нужна.'); }
    else if (A[1] === 1 || mob) { m = '90'; why = mob && A[1] !== 1 ? L('Для мобільної позиції найкраще підходить 90°: система найлегша і швидко змінює сектор. Одночасно вона бачить лише свій сектор, тому для кругового контролю обговоримо кілька радарів або стаціонарний 360°.', 'Для мобильной позиции лучше всего подходит 90°: система самая лёгкая и быстро меняет сектор. Одновременно она видит только свой сектор, поэтому для кругового контроля обсудим несколько радаров или стационарный 360°.') : L('Один-два напрямки закриває сектор 90°. За потреби радар швидко повертається на інший бік.', 'Одно-два направления закрывает сектор 90°. При необходимости радар быстро поворачивается в другую сторону.'); }
    else { m = '360'; why = L('Напрямок непередбачуваний, тому потрібен одночасний круговий огляд. Його забезпечують чотири панелі.', 'Направление непредсказуемо, поэтому нужен одновременный круговой обзор. Его обеспечивают четыре панели.'); }
    var name = 'SKYctrl ' + m + '°';
    box.innerHTML = '<div class="res"><img src="' + BASE + 'assets/img/skyctrl-' + m + '.webp" alt=""><div><p>' + L('Вам варто почати з', 'Вам стоит начать с') + '</p><h3>' + name + '</h3><p>' + why + '</p></div></div><form class="lead-form" data-form="quiz" novalidate><input type="hidden" name="topic"><input type="hidden" name="note"><label class="fld"><span>' + L('Ім\'я', 'Имя') + '</span><input name="name" autocomplete="name" maxlength="80"></label><label class="fld"><span>Телефон</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___ __ __" required></label><button class="btn" type="submit">' + L('Отримати розрахунок і ціну', 'Получить расчёт и цену') + '</button><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="msg" role="status"></p><p class="fine">' + L('Надсилаючи форму, ви погоджуєтеся з', 'Отправляя форму, вы соглашаетесь с') + ' <a href="' + BASE + 'privacy.html">' + L('політикою конфіденційності', 'политикой конфиденциальности') + '</a>.</p></form>';
    $('[name=topic]', box).value = name; $('[name=note]', box).value = Q.map(function (x, i) { return x[0] + ' ' + x[1][A[i]]; }).join(' | ');
    back(Q.length - 1); head(true); track('quiz_complete', { model: name });
  }
  ask(0);

  /* ---------- phone mask + submit ---------- */
  function digits(v) { var d = v.replace(/\D/g, ''); if (d.indexOf('380') === 0) d = d.slice(2); else if (d.indexOf('38') === 0) d = d.slice(2); if (d && d[0] !== '0') d = '0' + d; return d.slice(0, 10); }
  document.addEventListener('input', function (e) {
    var i = e.target; if (i.name !== 'phone') return; i.removeAttribute('aria-invalid');
    if (i.selectionStart !== i.value.length || (e.inputType || '').indexOf('delete') === 0) return;
    if (/^\+?3?8?$/.test(i.value)) return;
    var d = digits(i.value); i.value = d ? '+38 (' + d.slice(0, 3) + (d.length > 3 ? ') ' + d.slice(3, 6) : '') + (d.length > 6 ? ' ' + d.slice(6, 8) : '') + (d.length > 8 ? ' ' + d.slice(8) : '') : '';
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.classList.contains('lead-form')) return; e.preventDefault();
    var m = $('.msg', f), p = f.elements.phone, b = $('button[type=submit]', f), d = digits(p.value);
    function say(t, ok) { m.className = 'msg ' + (ok ? 'ok' : 'err'); m.textContent = t; }
    if (d.length !== 10) { p.setAttribute('aria-invalid', 'true'); p.focus(); return say(L('Введіть номер повністю, наприклад 067 123 45 67', 'Введите номер полностью, например 067 123 45 67')); }
    var data = new FormData(f); data.set('phone', '+38' + d); data.set('form', f.dataset.form); data.set('lang', RU ? 'ru' : 'uk'); data.set('page', location.pathname + location.search);
    Object.keys(src).forEach(function (k) { data.set(k, src[k]); });
    return say('Це демонстраційна версія сайту: форма працює, але заявка нікуди не надсилається.', true);
    b.disabled = true;
    fetch(BASE + (cfg.endpoint || 'send.php'), { method: 'POST', body: data }).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (j) {
      if (!j.ok) throw 0; track('generate_lead', { form: f.dataset.form, topic: data.get('topic') || '', user_data: { phone_number: '+38' + d } });
      f.reset(); say(L('Дякуємо! Заявку отримано, інженер зателефонує вам.', 'Спасибо! Заявка получена, инженер позвонит вам.'), true);
    }).catch(function () { say(L('Не вдалося надіслати. Зателефонуйте: +38 (067) 240 46 68', 'Не удалось отправить. Позвоните: +38 (067) 240 46 68')); }).then(function () { b.disabled = false; });
  });
})();
