/* Nagazi Estate – калькуляторы. Только JS, без отправки данных и без хранилища браузера.
   Формулы описаны на странице calc.html в блоках «Как считаем». */
(function(){
  function $(id){ return document.getElementById(id); }
  function v(id){ var el = $(id); if(!el) return 0; var x = parseFloat(String(el.value).replace(/\s/g,'').replace(',', '.')); return isFinite(x) ? x : 0; }
  function fmt(x, cur, dig){
    if(!isFinite(x)) return '–';
    var neg = x < 0; x = Math.abs(x);
    var s = x.toFixed(dig || 0).replace('.', ',');
    var p = s.split(','); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    s = p.join(',');
    return (neg ? '−' : '') + (cur === '₾' ? s + '\u00a0₾' : cur ? cur + s : s);
  }
  function pct(x, d){ return isFinite(x) ? (x < 0 ? '−' : '') + Math.abs(x).toFixed(d == null ? 1 : d).replace('.', ',') + '%' : '–'; }
  function set(id, t){ var el = $(id); if(el) el.textContent = t; }

  /* 1. Ипотека и рассрочка
     Аннуитет: P = S·r / (1 − (1 + r)^−n), r = ставка/12, n = лет·12; S = цена − взнос.
     Рассрочка: (цена·(1 + наценка) − взнос) / месяцы. */
  function mort(){
    var price = v('m-price'), down = v('m-down') / 100, rate = v('m-rate') / 100, years = v('m-years');
    var S = price * (1 - down), n = Math.round(years * 12), r = rate / 12;
    var P = n > 0 ? (r > 0 ? S * r / (1 - Math.pow(1 + r, -n)) : S / n) : 0;
    var over = P * n - S;
    set('m-pay', fmt(P, '$'));
    set('m-loan', fmt(S, '$')); set('m-over', fmt(over, '$')); set('m-total', fmt(P * n + price * down, '$'));
    set('m-downv', fmt(price * down, '$'));
    var idown = v('i-down') / 100, im = v('i-months'), mk = v('i-markup') / 100;
    var iTotal = price * (1 + mk), iDown = iTotal * idown;
    var iPay = im > 0 ? (iTotal - iDown) / im : 0;
    set('i-pay', fmt(iPay, '$')); set('i-total', fmt(iTotal, '$'));
    set('c-m', fmt(P * n + price * down, '$')); set('c-i', fmt(iTotal, '$'));
    var w = $('m-warn');
    if(w){ w.hidden = !(P > 0 && iPay > 0); w.textContent = iTotal < P * n + price * down ? 'Рассрочка дешевле в сумме, но платёж выше и срок короче. Проверьте, что будет при просрочке.' : 'Ипотека дешевле в сумме. Учтите комиссии банка, страховку и оценку.'; }
  }

  /* 2. Доходность аренды
     Д: долгосрочно = аренда·месяцы; посуточно = цена ночи·365·загрузка.
     Площадка = Д·%площадки (посуточно). УК = Д·%УК. Расходы = в месяц·12. Резерв = цена·%резерва.
     Налог: 5% = Д·0,05 (ст. 81(2)); фикс = площадь·10 ₾·12 / курс (ст. 309, посуточно); 20% = (Д − площадка − УК − расходы − резерв)·0,2 (ст. 81(1)).
     Чистый = Д − площадка − УК − расходы − резерв − налог. Вложения = цена·(1 + %агента) + ремонт + сборы.
     Сценарии: Д·0,8 и резерв·1,5; Д·1; Д·1,1. */
  var MODE = 'long';
  function yCalc(k, repK){
    var price = v('y-price'), fx = v('y-fx') || 2.5851;
    var gross = (MODE === 'long' ? v('y-rent') * v('y-months') : v('y-adr') * 365 * v('y-occ') / 100) * k;
    var plat = MODE === 'daily' ? gross * v('y-plat') / 100 : 0;
    var uk = gross * v('y-uk') / 100, opex = v('y-opex') * 12, rep = price * v('y-rep') / 100 * repK;
    var regime = $('y-tax') ? $('y-tax').value : '5';
    if(regime === 'fix' && MODE !== 'daily') regime = '5';
    var tax = regime === '5' ? gross * 0.05 : regime === 'fix' ? v('y-area') * 10 * 12 / fx : Math.max(0, gross - plat - uk - opex - rep) * 0.20;
    var net = gross - plat - uk - opex - rep - tax;
    var inv = price * (1 + v('y-agent') / 100) + v('y-capex') + v('y-fees');
    return {gross: gross, plat: plat, uk: uk, opex: opex + rep, tax: tax, net: net, inv: inv, regime: regime, fx: fx, price: price};
  }
  function payback(r){ return r.net > 0 ? (r.inv / r.net).toFixed(1).replace('.', ',') + ' лет' : 'не окупается'; }
  function yld(){
    var r = yCalc(1, 1);
    set('y-net', pct(r.inv > 0 ? r.net / r.inv * 100 : NaN));
    set('y-gross', pct(r.price > 0 ? r.gross / r.price * 100 : NaN));
    set('y-grossv', fmt(r.gross, '$')); set('y-platv', fmt(r.plat, '$')); set('y-ukv', fmt(r.uk, '$')); set('y-taxv', fmt(r.tax, '$'));
    set('y-opexv', fmt(r.opex, '$')); set('y-netv', fmt(r.net, '$')); set('y-invv', fmt(r.inv, '$')); set('y-pay', payback(r));
    var sc = [yCalc(0.8, 1.5), r, yCalc(1.1, 1)];
    sc.forEach(function(x, i){
      set('s' + i + '-g', fmt(x.gross, '$')); set('s' + i + '-c', fmt(x.gross - x.net, '$')); set('s' + i + '-n', fmt(x.net, '$'));
      set('s' + i + '-y', pct(x.inv > 0 ? x.net / x.inv * 100 : NaN)); set('s' + i + '-p', payback(x));
    });
    var w = $('y-warn'), msg = [];
    var sel = $('y-tax') ? $('y-tax').value : '5';
    if(sel === 'fix' && MODE !== 'daily') msg.push('Фиксированный налог 10 ₾ за м² – только для посуточной сдачи. Посчитали по ставке 5%.');
    if(r.gross * r.fx > 100000) msg.push('Доход больше ₾100 000 за год: фиксированный налог недоступен, нужна регистрация плательщиком НДС.');
    if(w){ w.hidden = !msg.length; w.textContent = msg.join(' '); }
    document.querySelectorAll('[data-mode]').forEach(function(el){ el.hidden = el.getAttribute('data-mode') !== MODE; });
  }

  /* 3. Налоги и сборы при покупке
     Разово: регистрация NAPR (150 / 270 / 350 ₾) + выписка онлайн 13 ₾ + заверение подписей 7 ₾ × число подписей
             + нотариус, перевод, оценщик (ввод) + агент % от цены.
     Ежегодно: налог на имущество = стоимость в ₾ × ставка, если годовой доход семьи выше ₾100 000; иначе 0.
     При перепродаже раньше 2 лет: 5% × (цена продажи − цена покупки). */
  function tax(){
    var fx = v('t-fx') || 2.5851;
    var price = v('t-price'), priceGel = price * fx;
    var reg = $('t-speed') ? parseFloat($('t-speed').value) : 150;
    var one = reg + 13 + 7 * v('t-sign') + v('t-notary') + v('t-trans') + v('t-appr') + priceGel * v('t-agent') / 100;
    set('t-once', fmt(one, '₾')); set('t-onceusd', '≈ ' + fmt(one / fx, '$'));
    set('t-regv', fmt(reg, '₾')); set('t-agentv', fmt(priceGel * v('t-agent') / 100, '₾'));
    var rich = $('t-rich') && $('t-rich').checked;
    var annual = rich ? priceGel * v('t-rate') / 100 : 0;
    set('t-annual', rich ? fmt(annual, '₾') : '0 ₾ – доход семьи до ₾100 000');
    var sale = v('t-sale'), gain = Math.max(0, sale - price);
    var short = $('t-short') && $('t-short').checked;
    set('t-gain', sale > 0 ? (short ? fmt(gain * 0.05, '$') + ' (5% от ' + fmt(gain, '$') + ')' : '0 – владение больше 2 лет') : '–');
    var vz = $('t-vnzh');
    if(vz){
      vz.textContent = price >= 300000 ? 'Цена выше $300 000: можно рассматривать инвестиционный ВНЖ. Нужны отчёт оценщика и рекомендация.'
        : price > 150000 ? 'Цена выше $150 000: можно рассматривать краткосрочный ВНЖ, если оценщик подтвердит рыночную стоимость.'
        : 'Цена до $150 000: ВНЖ через недвижимость по правилам SDA не положен.';
    }
  }

  function bind(ids, fn){
    ids.forEach(function(id){ var el = $(id); if(el){ el.addEventListener('input', fn); el.addEventListener('change', fn); } });
  }

  window.EstateCalc = { init: function(){
    if($('m-price')){ bind(['m-price','m-down','m-rate','m-years','i-down','i-months','i-markup'], mort); mort(); }
    if($('y-price')){
      bind(['y-price','y-area','y-capex','y-fees','y-agent','y-rent','y-months','y-adr','y-occ','y-plat','y-uk','y-opex','y-rep','y-tax','y-fx'], yld);
      document.querySelectorAll('.seg2 [data-set]').forEach(function(b){
        b.addEventListener('click', function(){
          MODE = b.getAttribute('data-set');
          document.querySelectorAll('.seg2 [data-set]').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
          $('y-uk').value = MODE === 'long' ? 15 : 30;
          yld();
        });
      });
      yld();
    }
    if($('t-price')){ bind(['t-price','t-fx','t-speed','t-sign','t-notary','t-trans','t-appr','t-agent','t-rich','t-rate','t-sale','t-short'], tax); tax(); }
  }};
})();
