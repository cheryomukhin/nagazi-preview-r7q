/* Nagazi Estate – прототип. Город: ?city= → cookie nagazi_city → «Вся Грузия». ?city= имеет приоритет и пишется в cookie.
   Перенос параметра в ссылки, чек-лист, калькуляторы. Браузерное хранилище не используем, только cookie. */
(function(){
  var CK = 'nagazi_city', RE = /^(georgia|tbilisi|batumi|kutaisi)$/;
  function readCk(){ try{ var m = document.cookie.match(/(?:^|;\s*)nagazi_city=([a-z]+)/); return m && RE.test(m[1]) ? m[1] : null; }catch(e){ return null; } }
  function saveCk(c){ try{ document.cookie = CK + '=' + c + '; path=/; max-age=31536000; SameSite=Lax'; }catch(e){} }
  var m = location.search.match(/[?&]city=(georgia|tbilisi|batumi|kutaisi)\b/);
  var FROM_URL = m ? m[1] : null;
  if(FROM_URL) saveCk(FROM_URL);
  var SAVED = readCk();
  var CUR = FROM_URL || SAVED || 'georgia';
  var CITY = FROM_URL || SAVED;   // выбор пользователя – переносим в ссылки
  var NAMES = {georgia:'Вся Грузия', tbilisi:'Тбилиси', batumi:'Батуми', kutaisi:'Кутаиси'};
  var NAMES_IN = {georgia:'в Грузии', tbilisi:'в Тбилиси', batumi:'в Батуми', kutaisi:'в Кутаиси'};
  var NAMES_GEN = {georgia:'трёх городов', tbilisi:'Тбилиси', batumi:'Батуми', kutaisi:'Кутаиси'};
  var NAMES_HERO = {georgia:'Батуми, Тбилиси, Кутаиси', tbilisi:'Тбилиси', batumi:'Батуми', kutaisi:'Кутаиси'};
  document.documentElement.setAttribute('data-city', CUR);

  function withCity(href, c){
    c = c || CITY;
    if(!c || !href) return href;
    if(/^(https?:|mailto:|tel:|#|javascript:)/.test(href)) return href;
    var hash = '', i = href.indexOf('#');
    if(i > -1){ hash = href.slice(i); href = href.slice(0, i); }
    href = href.replace(/([?&])city=[a-z]+&?/, '$1').replace(/[?&]$/, '');
    return href + (href.indexOf('?') > -1 ? '&' : '?') + 'city=' + c + hash;
  }
  function pageUrl(c){
    var p = location.pathname.split('/').pop() || 'index.html';
    return withCity(p + location.hash, c);
  }

  document.addEventListener('DOMContentLoaded', function(){
    // ссылки
    if(CITY){
      document.querySelectorAll('a[href]').forEach(function(a){
        if(a.hasAttribute('data-nocity')) return;
        a.setAttribute('href', withCity(a.getAttribute('href')));
      });
    }
    // переключатель города
    document.querySelectorAll('.citysw a[data-city]').forEach(function(a){
      var c = a.getAttribute('data-city');
      a.setAttribute('href', pageUrl(c));
      if(c === CUR){ a.classList.add('on'); a.setAttribute('aria-current','true'); }
    });
    // подписи с названием города
    document.querySelectorAll('[data-cityname]').forEach(function(el){
      var k = el.getAttribute('data-cityname');
      el.textContent = (k === 'in' ? NAMES_IN : k === 'gen' ? NAMES_GEN : k === 'hero' ? NAMES_HERO : NAMES)[CUR];
    });
    // блоки по городу
    document.querySelectorAll('[data-c]').forEach(function(el){
      var list = el.getAttribute('data-c').split(' ');
      el.hidden = list.indexOf(CUR) < 0;
    });
    // «Ваш город?» – показываем, пока город не выбран
    var ask = document.querySelector('.cityask');
    if(ask){
      if(CITY){ ask.remove(); }
      else{
        ask.hidden = false;
        ask.querySelectorAll('a[data-city]').forEach(function(a){ a.setAttribute('href', pageUrl(a.getAttribute('data-city'))); });
        var x = ask.querySelector('button'); if(x) x.addEventListener('click', function(){ saveCk('georgia'); ask.remove(); });
      }
    }
    // бургер
    var b = document.querySelector('.burger'), mn = document.getElementById('mnav');
    if(b && mn){
      b.addEventListener('click', function(){
        var open = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', String(!open)); mn.hidden = open;
      });
    }
    initTabs(); initFeed(); initChecklist(); initForms();
    if(window.EstateCalc) window.EstateCalc.init();
  });

  /* вкладки: data-tabs на контейнере, кнопки [data-tab], панели [data-panel] */
  function initTabs(){
    document.querySelectorAll('[data-tabs]').forEach(function(box){
      var btns = box.querySelectorAll('[data-tab]');
      function show(id){
        btns.forEach(function(x){ x.setAttribute('aria-selected', String(x.getAttribute('data-tab') === id)); });
        box.querySelectorAll('[data-panel]').forEach(function(p){ p.hidden = p.getAttribute('data-panel') !== id; });
        box.dispatchEvent(new CustomEvent('tabchange', {detail:id, bubbles:true}));
      }
      btns.forEach(function(x){ x.addEventListener('click', function(){ show(x.getAttribute('data-tab')); }); });
      var h = location.hash.replace('#','');
      var start = Array.prototype.some.call(btns, function(x){ return x.getAttribute('data-tab') === h; }) ? h : btns[0] && btns[0].getAttribute('data-tab');
      if(start) show(start);
    });
  }

  /* лента: фильтры по району, комнатам, цене, «только Select» */
  function initFeed(){
    document.querySelectorAll('[data-feed]').forEach(function(feed){
      var form = feed.querySelector('.filters');
      var cards = Array.prototype.slice.call(feed.querySelectorAll('.lc'));
      var cnt = feed.querySelector('[data-count]');
      var empty = feed.querySelector('.empty');
      var distSel = form && form.querySelector('[name=district]');
      if(distSel){
        Array.prototype.slice.call(distSel.options).forEach(function(o){
          var c = o.getAttribute('data-city'); if(c && CUR !== 'georgia' && c !== CUR) o.remove();
        });
      }
      function apply(){
        var d = distSel ? distSel.value : '';
        var r = form.querySelector('[name=rooms]'); r = r ? r.value : '';
        var mx = form.querySelector('[name=max]'); mx = mx && mx.value ? +mx.value : 0;
        var so = form.querySelector('[name=sel]'); so = so ? so.checked : false;
        var term = feed.querySelector('[data-tabs] [aria-selected=true]');
        term = term ? term.getAttribute('data-tab') : '';
        var n = 0, ns = 0;
        cards.forEach(function(c){
          var ok = CUR === 'georgia' || c.getAttribute('data-city') === CUR;
          if(ok && d) ok = c.getAttribute('data-district') === d;
          if(ok && r) ok = r === '3' ? +c.getAttribute('data-rooms') >= 3 : c.getAttribute('data-rooms') === r;
          if(ok && mx) ok = +c.getAttribute('data-price') <= mx;
          if(ok && so) ok = c.classList.contains('is-sel');
          if(ok && term && c.getAttribute('data-term')) ok = c.getAttribute('data-term') === term;
          c.hidden = !ok;
          if(ok){ n++; if(c.classList.contains('is-sel')) ns++; }
        });
        if(cnt) cnt.textContent = 'Показано: ' + n + ' · из них Select: ' + ns;
        if(empty) empty.hidden = n > 0;
      }
      if(form){ form.addEventListener('input', apply); form.addEventListener('change', apply); }
      feed.addEventListener('tabchange', apply);
      apply();
    });
  }

  /* чек-лист проверки: прогресс в памяти страницы */
  function initChecklist(){
    var list = document.querySelectorAll('.chk-list input[type=checkbox]');
    if(!list.length) return;
    var bar = document.querySelector('.prog .t i'), lbl = document.querySelector('[data-prog]');
    function upd(){
      var done = 0;
      list.forEach(function(i){ var li = i.closest('li'); if(i.checked){ done++; li.classList.add('done'); } else li.classList.remove('done'); });
      if(bar) bar.style.width = Math.round(done / list.length * 100) + '%';
      if(lbl) lbl.textContent = done + ' из ' + list.length;
    }
    list.forEach(function(i){ i.addEventListener('change', upd); });
    var rs = document.querySelector('[data-reset]');
    if(rs) rs.addEventListener('click', function(){ list.forEach(function(i){ i.checked = false; }); upd(); });
    upd();
  }

  /* формы прототипа: ничего не отправляем */
  function initForms(){
    document.querySelectorAll('form[data-demo]').forEach(function(f){
      f.addEventListener('submit', function(e){
        e.preventDefault();
        var msg = f.querySelector('.ok-msg');
        if(msg){ msg.hidden = false; }
      });
    });
  }
})();
