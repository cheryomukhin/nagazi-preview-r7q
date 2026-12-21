/* Nagazi Food – прототип. Без веб-хранилища браузера: город живёт только в ?city= */
(function(){
  'use strict';
  var CITIES=['tbilisi','batumi','kutaisi'];
  var qs=new URLSearchParams(location.search);
  var city=qs.get('city'); if(CITIES.indexOf(city)<0) city=null;
  function setQS(params){
    try{
      var u=new URL(location.href);
      Object.keys(params).forEach(function(k){ if(params[k]) u.searchParams.set(k,params[k]); else u.searchParams.delete(k); });
      history.replaceState(null,'',u.pathname+u.search+u.hash);
    }catch(e){}
  }
  // перенос ?city= во внутренние ссылки
  function carry(){
    document.querySelectorAll('a[href]').forEach(function(a){
      var h=a.getAttribute('href');
      if(!h||/^(https?:|mailto:|tel:|#)/.test(h)||a.hasAttribute('data-city')) return;
      if(!/\.html(\?|#|$)/.test(h)) return;
      var base=a.getAttribute('data-href0')||h; a.setAttribute('data-href0',base);
      if(!city){ a.setAttribute('href',base); return; }
      var hash='',i=base.indexOf('#'); if(i>=0){hash=base.slice(i);base=base.slice(0,i);}
      var q='',j=base.indexOf('?'); if(j>=0){q=base.slice(j+1);base=base.slice(0,j);}
      var p=new URLSearchParams(q); p.set('city',city);
      a.setAttribute('href',base+'?'+p.toString()+hash);
    });
    document.querySelectorAll('[data-city]').forEach(function(el){
      if(el.tagName==='A'){ if(el.getAttribute('data-city')===city) el.setAttribute('aria-current','true'); else el.removeAttribute('aria-current'); }
    });
    cityTips();
  }
  // меню
  var bg=document.querySelector('.burger'),mn=document.getElementById('mnav');
  if(bg&&mn) bg.addEventListener('click',function(){var o=mn.hasAttribute('hidden'); if(o) mn.removeAttribute('hidden'); else mn.setAttribute('hidden',''); bg.setAttribute('aria-expanded',o?'true':'false');});

  // главная: где поесть сейчас
  var now=document.getElementById('now');
  if(now){
    var c0=city||now.getAttribute('data-default');
    now.querySelectorAll('.cpanel').forEach(function(p){ if(p.getAttribute('data-panel')===c0) p.removeAttribute('hidden'); else p.setAttribute('hidden',''); });
    now.querySelectorAll('.ctab').forEach(function(t){ if(t.getAttribute('data-city')===c0) t.setAttribute('aria-current','true'); else t.removeAttribute('aria-current'); });
    var cn=now.querySelector('.cname'); if(cn){ var t=now.querySelector('.ctab[data-city="'+c0+'"]'); if(t) cn.textContent=t.getAttribute('data-in'); }
  }

  // фильтры (блюда и места)
  var fl=document.querySelector('[data-filter]');
  if(fl){
    var items=[].slice.call(document.querySelectorAll('[data-item]'));
    var state={};
    fl.querySelectorAll('[data-f]').forEach(function(g){ state[g.getAttribute('data-f')]=''; });
    // из URL
    Object.keys(state).forEach(function(k){ var v=qs.get(k); if(v) state[k]=v; });
    if(city && 'city' in state && !qs.get('city')) state.city=city;
    function apply(){
      var n=0;
      items.forEach(function(it){
        var ok=Object.keys(state).every(function(k){
          var v=state[k]; if(!v) return true;
          var have=(it.getAttribute('data-'+k)||'').split(' ');
          return have.indexOf(v)>=0;
        });
        it.hidden=!ok; if(ok) n++;
      });
      var c=document.querySelector('.fcount b'); if(c) c.textContent=n;
      var em=document.querySelector('.empty-f'); if(em) em.hidden=n>0;
      fl.querySelectorAll('[data-f]').forEach(function(g){
        var k=g.getAttribute('data-f');
        g.querySelectorAll('button[data-v]').forEach(function(b){ b.setAttribute('aria-pressed',(b.getAttribute('data-v')===state[k])?'true':'false'); });
        var s=g.querySelector('select'); if(s) s.value=state[k];
      });
      var p={}; Object.keys(state).forEach(function(k){ p[k]=state[k]; });
      setQS(p);
      if('city' in state){ city=CITIES.indexOf(state.city)>=0?state.city:null; carry(); }
    }
    fl.addEventListener('click',function(ev){
      var b=ev.target.closest('button[data-v]'); if(!b) return;
      var k=b.closest('[data-f]').getAttribute('data-f'); var v=b.getAttribute('data-v');
      state[k]=(state[k]===v && b.hasAttribute('data-toggle'))?'':v; apply();
    });
    fl.addEventListener('change',function(ev){
      var s=ev.target.closest('select'); if(!s) return;
      state[s.closest('[data-f]').getAttribute('data-f')]=s.value; apply();
    });
    var rs=document.querySelector('[data-reset]');
    if(rs) rs.addEventListener('click',function(){ Object.keys(state).forEach(function(k){state[k]='';}); apply(); });
    apply();
  }

  // рецепт: пересчёт порций
  var rc=document.getElementById('recipe');
  if(rc){
    var base=+rc.getAttribute('data-servings')||1, cur=base;
    var out=rc.querySelector('.serv output');
    var FR={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3};
    function parse(s){
      s=s.trim(); var m;
      if((m=s.match(/^(\d+)\s*\/\s*(\d+)/))) return {v:+m[1]/+m[2],len:m[0].length};
      if((m=s.match(/^(\d+)?\s*([½¼¾⅓⅔])/))) return {v:(+(m[1]||0))+FR[m[2]],len:m[0].length};
      if((m=s.match(/^\d+(?:[.,]\d+)?/))) return {v:parseFloat(m[0].replace(',','.')),len:m[0].length};
      return null;
    }
    function fmt(v){
      if(v>=10) return String(Math.round(v));
      var r=Math.round(v*4)/4, w=Math.floor(r), f=r-w, fs={0.25:'¼',0.5:'½',0.75:'¾'}[f]||'';
      if(!fs) return String(Math.round(v*10)/10).replace('.',',');
      return (w?w:'')+fs;
    }
    function scaleQ(q,k){
      // диапазон 2–3 и одиночное число в начале строки
      var m=q.match(/^\s*(\d+(?:[.,]\d+)?)\s*[–-]\s*(\d+(?:[.,]\d+)?)(.*)$/);
      if(m) return fmt(parseFloat(m[1].replace(',','.'))*k)+'–'+fmt(parseFloat(m[2].replace(',','.'))*k)+m[3];
      var p=parse(q); if(!p) return q;
      return fmt(p.v*k)+q.slice(p.len);
    }
    function render(){
      var k=cur/base; out.textContent=cur;
      rc.querySelectorAll('[data-q]').forEach(function(el){ el.textContent=scaleQ(el.getAttribute('data-q'),k); });
      var st=rc.querySelector('.serv-note'); if(st) st.hidden=(cur===base);
    }
    rc.querySelector('.serv').addEventListener('click',function(ev){
      var b=ev.target.closest('button'); if(!b) return;
      cur=Math.max(1,Math.min(40,cur+(+b.getAttribute('data-d')))); render();
    });
    render();

    // режим готовки
    var ck=document.getElementById('cook'), open=document.querySelector('[data-cook]');
    var steps=[].slice.call(rc.querySelectorAll('.steps li')).map(function(li){return li.querySelector('p').textContent;});
    var i=0, lock=null;
    function show(){
      ck.querySelector('.cn').textContent='Шаг '+(i+1)+' из '+steps.length;
      ck.querySelector('.cook-step p').textContent=steps[i];
      ck.querySelector('.pv-b').disabled=i===0;
      ck.querySelector('.nx-b').textContent=i===steps.length-1?'Готово':'Дальше →';
      var ul=ck.querySelector('.cook-ing ul'); ul.innerHTML='';
      rc.querySelectorAll('.ing li').forEach(function(li){
        var x=document.createElement('li'); var a=document.createElement('span'); a.textContent=li.querySelector('.it').textContent;
        var b=document.createElement('b'); b.textContent=li.querySelector('.q').textContent; x.appendChild(a); x.appendChild(b); ul.appendChild(x);
      });
    }
    function wl(){
      var n=ck.querySelector('.wl');
      if('wakeLock' in navigator){
        navigator.wakeLock.request('screen').then(function(l){ lock=l; n.textContent='Экран не погаснет, пока открыт режим готовки'; l.addEventListener('release',function(){ lock=null; }); })
        .catch(function(){ n.textContent='Браузер не разрешил держать экран включённым'; });
      } else n.textContent='Браузер не умеет держать экран включённым: коснитесь экрана, если он гаснет';
    }
    function openCook(){ i=0; show(); ck.hidden=false; document.body.style.overflow='hidden'; wl(); ck.querySelector('.cook-x').focus(); }
    function closeCook(){ ck.hidden=true; document.body.style.overflow=''; if(lock){ try{lock.release();}catch(e){} lock=null; } open.focus(); }
    if(open&&ck){
      open.addEventListener('click',openCook);
      ck.querySelector('.cook-x').addEventListener('click',closeCook);
      ck.querySelector('.pv-b').addEventListener('click',function(){ if(i>0){i--;show();} });
      ck.querySelector('.nx-b').addEventListener('click',function(){ if(i<steps.length-1){i++;show();} else closeCook(); });
      document.addEventListener('keydown',function(ev){ if(ck.hidden) return; if(ev.key==='Escape') closeCook(); if(ev.key==='ArrowRight') ck.querySelector('.nx-b').click(); if(ev.key==='ArrowLeft') ck.querySelector('.pv-b').click(); });
      document.addEventListener('visibilitychange',function(){ if(!ck.hidden && document.visibilityState==='visible' && !lock) wl(); });
    }
  }

  // карта регионов: подсветка списка
  document.querySelectorAll('[data-rg]').forEach(function(el){
    function on(v){ document.querySelectorAll('[data-rg="'+el.getAttribute('data-rg')+'"]').forEach(function(x){ x.classList.toggle('on',v); }); }
    el.addEventListener('mouseenter',function(){on(true);}); el.addEventListener('mouseleave',function(){on(false);});
    el.addEventListener('focus',function(){on(true);}); el.addEventListener('blur',function(){on(false);});
  });

  // подсказки, зависящие от города
  function cityTips(){
    var c=city||'tbilisi';
    document.querySelectorAll('[data-cityv]').forEach(function(el){ el.hidden = el.getAttribute('data-cityv')!==c; });
  }
  carry();
})();

/* Цуго: не больше одного на экране (без знака в шапке). Лишний скрываем: у подсказки – аватар, у подвала – картинку. */
(function(){
  function absTop(el){var r=el.getBoundingClientRect();return r.top+window.scrollY}
  function run(){
    var H=window.innerHeight;
    var all=[].slice.call(document.querySelectorAll('img')).filter(function(i){return /tsugo/.test(i.getAttribute('src')||'')&&!i.closest('.hdr')});
    all.forEach(function(i){i.classList.remove('ts-off');var o=i.closest('[data-ts-opt]');if(o)o.classList.remove('ts-off')});
    var items=all.map(function(i){
      if(!i.offsetParent)return null;
      var t=absTop(i),bt=t+i.getBoundingClientRect().height,side=i.closest('.side');
      if(side&&getComputedStyle(side).position==='sticky'&&side.parentElement){var pb=absTop(side.parentElement)+side.parentElement.offsetHeight;bt=Math.max(bt,pb);}
      return {i:i,t:t,b:bt,opt:!!i.closest('[data-ts-opt]')};
    }).filter(Boolean).sort(function(a,b){return a.t-b.t});
    var kept=[];
    items.forEach(function(x){
      var clash=kept.some(function(k){return x.t-k.b<H&&k.t-x.b<H});
      if(clash){var o=x.i.closest('[data-ts-opt]');(o||x.i).classList.add('ts-off')}else kept.push(x);
    });
  }
  var tm;function later(){clearTimeout(tm);tm=setTimeout(run,120)}
  if(document.readyState==='complete')run();else window.addEventListener('load',run);
  window.addEventListener('resize',later);
})();
