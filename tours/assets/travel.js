/* Nagazi Tours – без хранилищ браузера: состояние живёт только в адресе (?city=, ?tag= и т. д.). */
(function () {
  var d = document;
  d.documentElement.classList.add('js');
  var qs = new URLSearchParams(location.search);
  function setQuery(params) {
    try {
      var u = new URL(location.href);
      u.search = params.toString();
      history.replaceState(null, '', u.toString());
    } catch (e) { /* превью может запрещать History API – фильтры работают и без адреса */ }
  }

  // меню
  var bur = d.querySelector('.burger'), mnav = d.getElementById('mnav');
  if (bur && mnav) bur.addEventListener('click', function () {
    var open = bur.getAttribute('aria-expanded') === 'true';
    bur.setAttribute('aria-expanded', open ? 'false' : 'true');
    mnav.hidden = open;
  });

  // «Куда на выходные из…»
  var tabs = d.querySelectorAll('.ctab');
  if (tabs.length) {
    var cities = Array.prototype.map.call(tabs, function (t) { return t.dataset.city; });
    var showCity = function (c, push) {
      if (cities.indexOf(c) < 0) c = cities[0];
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.city === c ? 'true' : 'false'); });
      d.querySelectorAll('.cpanel,.pset[data-city],.tsg-set').forEach(function (p) { p.classList.toggle('on', p.dataset.city === c); });
      if (push) { var p = new URLSearchParams(location.search); p.set('city', c); setQuery(p); }
    };
    showCity(qs.get('city') || 'tbilisi', false);
    tabs.forEach(function (t) {
      t.addEventListener('click', function (ev) { ev.preventDefault(); showCity(t.dataset.city, true); });
    });
  }

  // карта: подсветка по городу
  var map = d.querySelector('.gmap-all');
  if (map) {
    var legs = d.querySelectorAll('.mleg');
    var hi = function (c) {
      legs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.city === c ? 'true' : 'false'); });
      map.classList.toggle('dim', c !== 'all');
      map.querySelectorAll('.m-ln,.m-pt').forEach(function (el) { el.classList.toggle('on', el.dataset.city === c); });
      d.querySelectorAll('.map-list a').forEach(function (a) { a.classList.toggle('off', c !== 'all' && a.dataset.city !== c); });
    };
    legs.forEach(function (b) { b.addEventListener('click', function () { hi(b.dataset.city); }); });
  }

  // каталог
  var grid = d.querySelector('.sec-cat .rgrid');
  if (grid) {
    var cards = grid.querySelectorAll('.rc');
    var st = { city: 'all', days: 'all', tag: [], nocar: false, winter: false };
    if (qs.get('city')) st.city = qs.get('city');
    if (qs.get('days')) st.days = qs.get('days');
    if (qs.get('tag')) st.tag = qs.get('tag').split(',').filter(Boolean);
    st.nocar = qs.get('nocar') === '1';
    st.winter = qs.get('winter') === '1';
    var count = d.querySelector('.cat-count'), empty = d.querySelector('.cat-empty'), resets = d.querySelectorAll('.cat-reset');
    var apply = function (write) {
      var n = 0;
      cards.forEach(function (c) {
        var ok = (st.city === 'all' || c.dataset.from.split(' ').indexOf(st.city) >= 0) &&
          (st.days === 'all' || c.dataset.days === st.days) &&
          st.tag.every(function (t) { return c.dataset.tags.split('|').indexOf(t) >= 0; }) &&
          (!st.nocar || c.dataset.nocar === '1') && (!st.winter || c.dataset.winter === '1');
        c.classList.toggle('hide', !ok); if (ok) n++;
      });
      d.querySelectorAll('.filters .chip').forEach(function (b) {
        var f = b.dataset.f, v = b.dataset.v, on;
        if (f === 'tag') on = st.tag.indexOf(v) >= 0;
        else if (f === 'nocar' || f === 'winter') on = st[f];
        else on = st[f] === v;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      count.textContent = 'Маршрутов: ' + n + ' из ' + cards.length;
      empty.hidden = n > 0;
      var dirty = st.city !== 'all' || st.days !== 'all' || st.tag.length || st.nocar || st.winter;
      resets[0].hidden = !dirty;
      if (write) {
        var p = new URLSearchParams();
        if (st.city !== 'all') p.set('city', st.city);
        if (st.days !== 'all') p.set('days', st.days);
        if (st.tag.length) p.set('tag', st.tag.join(','));
        if (st.nocar) p.set('nocar', '1');
        if (st.winter) p.set('winter', '1');
        setQuery(p);
      }
    };
    d.querySelectorAll('.filters .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.f, v = b.dataset.v;
        if (f === 'tag') { var i = st.tag.indexOf(v); if (i >= 0) st.tag.splice(i, 1); else st.tag.push(v); }
        else if (f === 'nocar' || f === 'winter') st[f] = !st[f];
        else st[f] = v;
        apply(true);
      });
    });
    resets.forEach(function (r) { r.addEventListener('click', function () { st = { city: 'all', days: 'all', tag: [], nocar: false, winter: false }; apply(true); }); });
    apply(false);
  }
})();
