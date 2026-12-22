/* Калькуляторы раздела «Устроиться»: стоимость жизни, ИП 1%, подбор ВНЖ. Работают без сети, данные – в #sg-data и в разметке. */
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var fmt = function(x, c){ return (c || '₾') + Math.round(x).toLocaleString('ru-RU').replace(/\u202f|\s/g, '\u00a0'); };
  var n2 = function(x){ return x.toLocaleString('ru-RU', {maximumFractionDigits: 2}); };
  var dEl = $('sg-data'); var D = dEl ? JSON.parse(dEl.textContent) : null;

  // ---------- стоимость жизни ----------
  if ($('costcalc') && D){
    var els = ['city','who','house','season','style','care'].map(function(k){ return $('cc-' + k); });
    function calc(){
      var city = els[0].value, who = els[1].value, house = els[2].value, season = els[3].value, st = D.style[els[4].value], care = els[5].value;
      var C = D.nb[city], it = C.it, ad = who === '1' ? 1 : 2, kid = who === '2+1' ? 1 : 0;
      els[5].disabled = !kid;
      var rows = [];
      function tri(f){ return [0,1,2].map(f); }
      if (house !== 'own'){
        var r = it[house].slice(), f = 'средняя Numbeo, ' + D.house[house];
        if (season === 'summer' && city === 'batumi'){ r = [(r[0] + r[2]) / 2, r[0], r[2]]; f = 'летом: середина между средней ' + fmt(it[house][0]) + ' и максимумом ' + fmt(it[house][2]); }
        rows.push(['Аренда', r, f]);
      }
      var uf = (house === 'rent1c' || house === 'rent1o' || (house === 'own' && !kid)) ? 0.6 : 1, u = it.util.slice(), uf2 = '';
      if (season === 'winter'){ u = [(u[0] + u[2]) / 2, u[0], u[2]]; uf2 = ', зимой – середина между средней и максимумом'; }
      rows.push(['Коммунальные', u.map(function(x){ return x * uf; }), (uf < 1 ? '0,6 × ' : '') + fmt(it.util[0]) + ' за 85 м²' + uf2]);
      rows.push(['Связь и интернет', tri(function(i){ return it.mobile[i] * ad + it.net[i]; }), ad + ' × ' + fmt(it.mobile[0]) + ' мобильный + ' + fmt(it.net[0]) + ' интернет']);
      var k = ad + 0.6 * kid, bs = function(i){ return D.basket.reduce(function(s, b){ return s + it[b[0]][i] * b[1]; }, 0); };
      rows.push(['Продукты', tri(function(i){ return bs(i) * k; }), 'корзина ' + fmt(bs(0)) + ' × ' + n2(k)]);
      rows.push(['Кафе и рестораны', tri(function(i){ return it.meal[i] * st.meal * (ad + 0.5 * kid) + it.din2[i] / 2 * st.eve * ad + it.capp[i] * st.capp * ad; }),
        st.meal + ' обедов по ' + fmt(it.meal[0]) + ', ' + st.eve + ' ужинов по ' + fmt(it.din2[0] / 2) + ', ' + st.capp + ' капучино на взрослого']);
      rows.push(['Транспорт', tri(function(i){ return it.pass[i] * ad + it.taxikm[i] * st.taxi; }), ad + ' × проездной ' + fmt(it.pass[0]) + (st.taxi ? ' + ' + st.taxi + ' км такси' : '')]);
      if (st.fit) rows.push(['Фитнес', tri(function(i){ return it.fit[i] * ad; }), ad + ' × ' + fmt(it.fit[0])]);
      if (kid && care === 'kg') rows.push(['Частный детский сад', it.kg, 'средняя Numbeo']);
      if (kid && care === 'intl') rows.push(['Международная школа', it.school.map(function(x){ return x / 12; }), fmt(it.school[0]) + ' в год / 12']);
      if (kid && care === 'school') rows.push(['Государственная школа', [0,0,0], 'бесплатно']);
      var t = tri(function(i){ return rows.reduce(function(s, r){ return s + r[1][i]; }, 0); });
      $('cc-total').textContent = fmt(t[0]);
      $('cc-usd').textContent = fmt(t[0] / D.rate, '$') + ' по курсу НБГ на ' + D.rateDate;
      $('cc-range').textContent = 'Разброс по ценам Numbeo: ' + fmt(t[1]) + ' – ' + fmt(t[2]);
      $('cc-rows').innerHTML = rows.map(function(r){ return '<div class="row"><span>' + r[0] + '<small>' + r[2] + '</small></span><b>' + fmt(r[1][0]) + '</b></div>'; }).join('');
      $('cc-hint').textContent = kid ? 'Ребёнок: продукты 0,6 взрослой корзины, половина обедов в кафе.' : 'Ребёнок учитывается, если выбрать «Пара с ребёнком».';
      $('cc-note').textContent = 'Цены Numbeo на ' + C.date + (city === 'kutaisi' ? '. По Кутаиси данных мало, часть цифр Numbeo оценивает сам.' : '.') + ' Не входят: одежда, лекарства и врачи, поездки, машина, бытовая химия, депозит и комиссия агента.';
    }
    els.forEach(function(el){ el.addEventListener('change', calc); });
    calc();
  }

  // ---------- ИП 1% ----------
  if ($('ipcalc')){
    var rate = D ? D.rate : 2.5846, rd = D ? D.rateDate : '';
    var M0 = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
    var M = ['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
    function ip(){
      var T = Math.max(0, parseFloat($('ip-t').value) || 0), lim = +$('ip-lim').value, m = T / 12, cum = 0, k = -1;
      for (var i = 0; i < 12; i++){ if (cum + m > lim){ k = i; break; } cum += m; }
      var a, b, rows = [];
      if (k < 0){
        a = b = T * 0.01;
        rows.push(['1% с оборота', T * 0.01, fmt(T) + ' × 1%']);
        $('ip-note').textContent = 'Лимит не превышен. Каждый месяц: декларация до 15 числа, налог около ' + fmt(m * 0.01) + ' с ' + fmt(m) + ' оборота.' + (T > 100000 ? ' Оборот больше ₾100 000 за 12 месяцев – нужна регистрация плательщиком НДС.' : '');
      } else {
        a = cum * 0.01 + (T - cum) * 0.03; b = lim * 0.01 + (T - lim) * 0.03;
        rows.push(['1% до месяца превышения', cum * 0.01, fmt(cum) + ' × 1%' + (k ? ', январь – ' + M0[k - 1] : '')]);
        rows.push(['3% с месяца превышения', (T - cum) * 0.03, fmt(T - cum) + ' × 3%, лимит пройден в ' + M[k]]);
        rows.push(['Другое прочтение: 3% только сверх лимита', b, fmt(lim) + ' × 1% + ' + fmt(T - lim) + ' × 3%']);
        $('ip-note').textContent = 'Лимит ' + fmt(lim) + ' пройден в ' + M[k] + '. Если превысить его два года подряд, статус снимут с 1 января. Оборот больше ₾100 000 за 12 месяцев – нужна регистрация плательщиком НДС.';
      }
      $('ip-total').textContent = fmt(a);
      $('ip-usd').textContent = fmt(a / rate, '$') + (rd ? ' по курсу НБГ на ' + rd : '') + (k >= 0 ? ' · другой вариант ' + fmt(b) : '');
      $('ip-rows').innerHTML = rows.map(function(r){ return '<div class="row"><span>' + r[0] + '<small>' + r[2] + '</small></span><b>' + fmt(r[1]) + '</b></div>'; }).join('');
    }
    $('ip-t').addEventListener('input', ip); $('ip-lim').addEventListener('change', ip); ip();
  }

  // ---------- подбор ВНЖ ----------
  var vq = $('vq');
  if (vq){
    var cards = [].slice.call(document.querySelectorAll('#vq-cards .sg-gr'));
    var NAMES = {work:'рабочий', it:'IT', study:'учебный', family:'воссоединение семьи', spouse:'супруг гражданина', property:'краткосрочный за недвижимость', invest:'инвестиционный', perm:'постоянный'};
    function v(n){ var x = vq.querySelector('input[name=' + n + ']:checked'); return x ? x.value : ''; }
    function pick(){
      var g = [], d = v('do'), c = v('cit'), p = v('prop');
      if (d === 'job' || d === 'biz') g.push('work');
      if (d === 'it') g.push('it', 'work');
      if (d === 'study') g.push('study');
      if (v('fam') === 'yes') g.push('family');
      if (c === 'spouse') g.push('spouse');
      if (c === 'kin' || v('yrs') === '10') g.push('perm');
      if (p === 'p150' || p === 'p300') g.push('property');
      if (p === 'p300' || p === 'inv') g.push('invest');
      cards.forEach(function(el){ var on = g.indexOf(el.dataset.g) >= 0; el.hidden = g.length > 0 && !on; el.classList.toggle('on', on); });
      var msg;
      if (!g.length) msg = d === 'remote' ? 'Удалённая работа на иностранного заказчика сама по себе не основание для ВНЖ, но и разрешение на труд для неё не нужно. Остаются безвизовое пребывание или другие основания ниже.'
                                          : 'По вашим ответам прямого основания нет. Ниже – все виды ВНЖ: проверьте, не подходит ли какой-то по другой причине.';
      else msg = 'Подходит: ' + g.filter(function(x, i){ return g.indexOf(x) === i; }).map(function(x){ return NAMES[x]; }).join(', ') + '.' + ((d === 'job' || d === 'biz' || d === 'it') ? ' Для работы и своего дела сначала нужно разрешение на труд.' : '');
      $('vq-res').textContent = msg;
    }
    vq.addEventListener('change', pick); pick();
  }
})();
