/* Nagazi Life – меню, город из ?city= и cookie nagazi_city, подборки по дате Тбилиси, фильтры календаря, .ics. Без хранилищ браузера. */
(function () {
  var CITIES = ['tbilisi', 'batumi', 'kutaisi', 'other'];
  var CITY_IN = { tbilisi: 'в Тбилиси', batumi: 'в Батуми', kutaisi: 'в Кутаиси', other: 'в регионах' };
  var qs = new URLSearchParams(location.search);
  // город: ?city= в адресе, иначе cookie nagazi_city (без хранилищ браузера)
  var city = qs.get('city');
  var CK = '; path=/; max-age=31536000; SameSite=Lax';
  if (city) {
    if (CITIES.indexOf(city) >= 0) document.cookie = 'nagazi_city=' + city + CK;
    else if (city === 'all') document.cookie = 'nagazi_city=; path=/; max-age=0; SameSite=Lax';
  } else {
    var ck = document.cookie.match(/(?:^|; )nagazi_city=([^;]*)/);
    city = ck ? decodeURIComponent(ck[1]) : null;
  }
  if (CITIES.indexOf(city) < 0) city = null;

  // дата посетителя по времени Тбилиси
  function tbDate(d) {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tbilisi', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d || new Date()); }
    catch (e) { var x = new Date(Date.now() + 4 * 3600e3); return x.toISOString().slice(0, 10); }
  }
  var TD = tbDate();

  // страница события: «Событие прошло» по дате посетителя
  document.querySelectorAll('.past[data-end]').forEach(function (p) { if (p.getAttribute('data-end') < TD) p.hidden = false; });

  // меню
  var bg = document.querySelector('.burger'), mn = document.getElementById('mnav');
  if (bg && mn) bg.addEventListener('click', function () {
    var open = mn.hasAttribute('hidden');
    if (open) mn.removeAttribute('hidden'); else mn.setAttribute('hidden', '');
    bg.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // переключатель города
  document.querySelectorAll('.citysw a').forEach(function (a) {
    var c = a.getAttribute('data-city');
    if ((city && c === city) || (!city && c === 'all')) a.setAttribute('aria-current', 'true');
  });

  // подсказка Цуго под выбранный город
  if (city) {
    var tp = document.querySelector('[data-tip-' + city + ']');
    if (tp) tp.querySelector('.tip-t').innerHTML = tp.getAttribute('data-tip-' + city);
  }

  // перенос ?city= во внутренние ссылки
  if (city) {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (/^(https?:|mailto:|tel:|#|\?)/.test(h) || !/\.html/.test(h)) return;
      var parts = h.split('#'), base = parts[0], hash = parts[1] ? '#' + parts[1] : '';
      if (/[?&]city=/.test(base)) return;
      a.setAttribute('href', base + (base.indexOf('?') < 0 ? '?' : '&') + 'city=' + city + hash);
    });
  }

  // главная: фильтр блоков по городу
  if (city && document.body.classList.contains('cityfilter')) {
    document.body.classList.add('city-on');
    var ps = document.querySelector('.pset[data-pset="' + city + '"]');
    if (ps) document.querySelectorAll('.pset').forEach(function (s) { s.classList.toggle('on', s === ps); });
    var hc = document.querySelector('[data-cityname]');
    if (hc) hc.textContent = CITY_IN[city];
    document.querySelectorAll('.cf').forEach(function (box) {
      var items = box.querySelectorAll('[data-city]:not(a)'), vis = 0;
      items.forEach(function (el) { var ok = el.getAttribute('data-city') === city || el.hasAttribute('data-all'); el.hidden = !ok; if (ok) vis++; });
      var em = box.querySelector('.cf-empty');
      if (em && items.length) em.hidden = vis > 0;
      if (em && !items.length) em.hidden = true;
    });
    document.querySelectorAll('.hol-c').forEach(function (c) { c.hidden = c.getAttribute('data-city') !== city; });
    var hol = document.querySelector('.hol'); if (hol) hol.style.gridTemplateColumns = '1fr';
    document.querySelectorAll('.ym').forEach(function (m) {
      var li = m.querySelectorAll('li[data-city]');
      if (!li.length) return;
      var any = Array.prototype.some.call(li, function (x) { return !x.hidden; });
      m.classList.toggle('ym-empty', !any);
    });
  }

  // подборки «Сегодня», «Выходные», «С детьми», «Бесплатно»: пересчёт по дате посетителя и городу
  var LF = document.getElementById('lf-data');
  if (LF) (function () {
    var D = JSON.parse(LF.textContent), tpl = document.getElementById('lf-tpl');
    if (D.built === TD && !city) return;            // статический список уже верный
    var MG = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
    var MS = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
    var WD = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
    function dd(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
    function iso(d) { return d.toISOString().slice(0, 10); }
    function add(s, n) { var d = dd(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
    var T = dd(TD), wd = T.getUTCDay(), sat, sun;
    if (wd === 6) sat = TD; else if (wd === 0) sat = add(TD, -1); else sat = add(TD, 6 - wd);
    sun = add(sat, 1);
    var items = D.items.filter(function (x) { return x.e >= TD && (!city || x.c === city || x.a); });
    var exact = items.filter(function (x) { return x.s; });
    var main, near = [], more = [];
    var key = function (x) { return (x.l ? '1' : '0') + (x.s > TD ? x.s : TD) + x.t; };
    if (D.kind === 'today') main = exact.filter(function (x) { return x.s <= TD && x.e >= TD; });
    else if (D.kind === 'weekend') main = exact.filter(function (x) { return x.s <= sun && x.e >= sat; });
    else { main = exact.slice(); more = items.filter(function (x) { return !x.s; }); }
    main.sort(function (a, b) { return key(a) < key(b) ? -1 : 1; });
    if ((D.kind === 'today' || D.kind === 'weekend') && main.length < 6)
      near = exact.filter(function (x) { return x.s > TD && main.indexOf(x) < 0; }).sort(function (a, b) { return a.s < b.s ? -1 : 1; }).slice(0, 8 - main.length);
    function fill(id, list) {
      var box = document.getElementById(id); if (!box) return;
      box.innerHTML = '';
      list.forEach(function (x) { var n = tpl.content.querySelector('[data-id="' + x.i + '"]'); if (n) box.appendChild(n.cloneNode(true)); });
      var s = document.getElementById(id + '-s'); if (s) s.hidden = !list.length;
    }
    fill('lf-main', main); fill('lf-near', near); fill('lf-more', more);
    var ms = document.getElementById('lf-main-s'); if (ms) ms.hidden = false;
    var em = document.getElementById('lf-empty'); if (em) em.hidden = main.length > 0;
    var n = main.length + more.length, nn = n % 100, n1 = n % 10;
    document.getElementById('lf-n').textContent = n;
    document.getElementById('lf-nw').textContent = (nn > 10 && nn < 20) ? 'событий' : n1 === 1 ? 'событие' : (n1 > 1 && n1 < 5) ? 'события' : 'событий';
    var w = null;
    if (D.kind === 'today') w = WD[wd] + ', ' + T.getUTCDate() + ' ' + MG[T.getUTCMonth()] + ' ' + T.getUTCFullYear();
    if (D.kind === 'weekend') { var a = dd(sat), b = dd(sun); w = a.getUTCMonth() === b.getUTCMonth() ? a.getUTCDate() + '–' + b.getUTCDate() + ' ' + MG[b.getUTCMonth()] : a.getUTCDate() + ' ' + MS[a.getUTCMonth()] + ' – ' + b.getUTCDate() + ' ' + MS[b.getUTCMonth()]; }
    if (w) { document.getElementById('lf-when').textContent = w; document.getElementById('lf-h').textContent = w.charAt(0).toUpperCase() + w.slice(1); }
    if (city) { var hc = document.querySelector('[data-cityname]'); if (hc) hc.textContent = CITY_IN[city]; }
  })();

  // календарь
  if (document.body.classList.contains('calpage')) {
    var F = { city: city || 'all', cat: qs.get('cat') || 'all', status: qs.get('status') || 'all' };
    var view = qs.get('view') === 'list' ? 'list' : 'months';
    var setPressed = function (grp, v) {
      grp.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === v || b.getAttribute('data-view') === v ? 'true' : 'false'); });
    };
    var match = function (el) {
      return (F.city === 'all' || el.getAttribute('data-city') === F.city || el.hasAttribute('data-all')) && (F.cat === 'all' || el.getAttribute('data-cat') === F.cat) && (F.status === 'all' || el.getAttribute('data-status') === F.status);
    };
    var apply = function () {
      document.querySelectorAll('.fl').forEach(function (g) { setPressed(g, F[g.getAttribute('data-f')]); });
      setPressed(document.querySelector('.vt'), view);
      document.querySelectorAll('.view').forEach(function (v) { v.hidden = v.getAttribute('data-view') !== view; });
      var n = 0;
      document.querySelectorAll('.view[data-view=list] .lr').forEach(function (el) { var ok = match(el); el.hidden = !ok; if (ok) n++; });
      document.querySelectorAll('.view[data-view=months] .tk, .mg-dots i').forEach(function (el) { el.hidden = !match(el); });
      document.querySelectorAll('.mo').forEach(function (m) {
        var vis = m.querySelectorAll('.tk:not([hidden])').length;
        m.querySelector('.mo-empty').hidden = vis > 0;
        m.querySelectorAll('.mo-sub').forEach(function (s) { var nx = s.nextElementSibling; s.hidden = !nx || !nx.querySelector('.tk:not([hidden])'); });
      });
      document.querySelector('.fcount b').textContent = n;
      document.querySelector('.none').hidden = n > 0;
    };
    document.querySelectorAll('.fl button').forEach(function (b) {
      b.addEventListener('click', function () { F[b.parentNode.getAttribute('data-f')] = b.getAttribute('data-v'); apply(); });
    });
    document.querySelectorAll('.vt button').forEach(function (b) {
      b.addEventListener('click', function () { view = b.getAttribute('data-view'); apply(); });
    });
    var rs = document.querySelector('.freset');
    if (rs) rs.addEventListener('click', function () { F = { city: 'all', cat: 'all', status: 'all' }; apply(); });
    apply();
    if (location.hash) { var t = document.querySelector(location.hash); if (t) t.scrollIntoView(); }
  }

  // .ics – только для событий с подтверждённой датой (кнопка есть только у них)
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var esc = function (s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); };
  var fold = function (line) { var out = [], i = 0; while (line.length - i > 73) { out.push((i ? ' ' : '') + line.slice(i, i + 73)); i += 73; } out.push((i ? ' ' : '') + line.slice(i)); return out.join('\r\n'); };
  document.querySelectorAll('.ics').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = b.dataset, s = d.start.replace(/-/g, ''), e = d.end, now = new Date();
      var stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
      var tm = (d.time || '').match(/(\d{1,2})[:.](\d{2})(?:\s*[–-]\s*(\d{1,2})[:.](\d{2}))?/);
      var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nagazi Life//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
      var ev = ['BEGIN:VEVENT', 'UID:' + d.id + '@nagazi.life', 'DTSTAMP:' + stamp, 'SUMMARY:' + esc(d.title)];
      if (tm && d.start === d.end) {
        L.push('BEGIN:VTIMEZONE', 'TZID:Asia/Tbilisi', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0400', 'TZOFFSETTO:+0400', 'TZNAME:+04', 'END:STANDARD', 'END:VTIMEZONE');
        var h = +tm[1], m = +tm[2], eh = tm[3] ? +tm[3] : h + 2, em = tm[3] ? +tm[4] : m, nextDay = eh >= 24 || (tm[3] && eh < h);
        var endDate = s;
        if (nextDay) { var dd = new Date(d.start + 'T12:00:00Z'); dd.setUTCDate(dd.getUTCDate() + 1); endDate = dd.toISOString().slice(0, 10).replace(/-/g, ''); eh = eh % 24; }
        ev.push('DTSTART;TZID=Asia/Tbilisi:' + s + 'T' + pad(h) + pad(m) + '00', 'DTEND;TZID=Asia/Tbilisi:' + endDate + 'T' + pad(eh) + pad(em) + '00');
      } else {
        var x = new Date(e + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1);
        ev.push('DTSTART;VALUE=DATE:' + s, 'DTEND;VALUE=DATE:' + x.toISOString().slice(0, 10).replace(/-/g, ''));
      }
      if (d.loc) ev.push('LOCATION:' + esc(d.loc));
      ev.push('DESCRIPTION:' + esc((d.desc ? d.desc + '\n' : '') + (d.time ? 'Время: ' + d.time + '\n' : '') + 'Nagazi Life: ' + location.href.split('?')[0]));
      ev.push('END:VEVENT');
      var txt = L.concat(ev, ['END:VCALENDAR']).map(fold).join('\r\n') + '\r\n';
      var blob = new Blob([txt], { type: 'text/calendar;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'nagazi-life-' + d.id + '.ics';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    });
  });

  // форма (на сайте сейчас не используется)
  var f = document.getElementById('addform');
  if (f) f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var bad = 0;
    f.querySelectorAll('[required]').forEach(function (i) { var ok = i.value.trim() && i.checkValidity(); i.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok) bad++; });
    var ok = f.querySelector('.form-ok');
    if (bad) { ok.hidden = true; var first = f.querySelector('[aria-invalid=true]'); if (first) first.focus(); return; }
    ok.hidden = false; ok.focus && ok.setAttribute('tabindex', '-1'); ok.focus();
  });

  // было/стало: ползунок без хранилищ
  document.querySelectorAll('[data-ba]').forEach(function (f) {
    var w = f.querySelector('.ba-w'), r = f.querySelector('.ba-in');
    if (!w || !r) return;
    var set = function () { w.style.setProperty('--p', r.value + '%'); };
    r.addEventListener('input', set); set();
  });

  // лупа на «Одной детали»
  document.querySelectorAll('[data-lens]').forEach(function (f) {
    var img = f.querySelector('img'); if (!img) return;
    var lens = document.createElement('span'); lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true');
    lens.style.backgroundImage = 'url("' + f.getAttribute('data-lens') + '")';
    f.appendChild(lens);
    var Z = 2.5;
    var move = function (x, y) {
      var b = img.getBoundingClientRect(), fx = x - b.left, fy = y - b.top;
      if (fx < 0 || fy < 0 || fx > b.width || fy > b.height) { f.classList.remove('lens-on'); return; }
      f.classList.add('lens-on');
      lens.style.left = (fx - 75 + img.offsetLeft) + 'px'; lens.style.top = (fy - 75 + img.offsetTop) + 'px';
      lens.style.backgroundSize = (b.width * Z) + 'px ' + (b.height * Z) + 'px';
      lens.style.backgroundPosition = (75 - fx * Z) + 'px ' + (75 - fy * Z) + 'px';
    };
    f.addEventListener('mousemove', function (e) { move(e.clientX, e.clientY); });
    f.addEventListener('mouseleave', function () { f.classList.remove('lens-on'); });
    f.addEventListener('touchmove', function (e) { var t = e.touches[0]; move(t.clientX, t.clientY); }, { passive: true });
    f.addEventListener('touchend', function () { f.classList.remove('lens-on'); });
  });

  // журнал: фильтр по формату и городу (?fmt=, ?city=)
  var feed = document.querySelector('[data-jfeed]');
  if (feed) {
    var q = new URLSearchParams(location.search), st = { fmt: q.get('fmt') || 'all', city: q.get('city') || 'all' };
    var apply = function () {
      var n = 0;
      feed.querySelectorAll('.jc').forEach(function (c) {
        var ok = (st.fmt === 'all' || c.dataset.fmt === st.fmt) && (st.city === 'all' || c.dataset.city === st.city);
        c.hidden = !ok; if (ok) n++;
      });
      document.querySelectorAll('[data-jf]').forEach(function (b) { b.setAttribute('aria-pressed', st[b.dataset.jf] === b.dataset.v ? 'true' : 'false'); });
      var em = document.querySelector('.jf-empty'); if (em) em.hidden = n > 0;
    };
    document.querySelectorAll('[data-jf]').forEach(function (b) {
      b.addEventListener('click', function () {
        st[b.dataset.jf] = b.dataset.v; apply();
        var u = new URLSearchParams(); if (st.fmt !== 'all') u.set('fmt', st.fmt); if (st.city !== 'all') u.set('city', st.city);
        history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
      });
    });
    apply();
  }

  // места: «сегодня что-то идёт»
  var pf = document.querySelectorAll('[data-pf]');
  if (pf.length) pf.forEach(function (b) {
    b.addEventListener('click', function () {
      var today = b.dataset.pf === 'today', any = 0;
      pf.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      document.querySelectorAll('.pl-g').forEach(function (g) {
        var n = 0;
        g.querySelectorAll('.vc').forEach(function (c) { var ok = !today || c.hasAttribute('data-today'); c.hidden = !ok; if (ok) n++; });
        g.hidden = !n; any += n;
      });
      var em = document.querySelector('.pl-empty'); if (em) em.hidden = any > 0;
    });
  });
})();
