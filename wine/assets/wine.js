/* Nagazi Wine – прототип. Без веб-хранилища браузера: город живёт только в ?city= */
(function(){
  'use strict';
  document.documentElement.classList.remove('no-js');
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
    document.querySelectorAll('a[data-city]').forEach(function(el){
      if(el.getAttribute('data-city')===city) el.setAttribute('aria-current','true'); else el.removeAttribute('aria-current');
    });
    var c=city||'tbilisi';
    document.querySelectorAll('[data-cityv]').forEach(function(el){ el.hidden = el.getAttribute('data-cityv')!==c; });
    var wh=document.getElementById('where');
    if(wh){
      var c0=city||wh.getAttribute('data-default');
      wh.querySelectorAll('.cpanel').forEach(function(p){ p.hidden=p.getAttribute('data-panel')!==c0; });
      wh.querySelectorAll('.ctab').forEach(function(t){ if(t.getAttribute('data-c')===c0) t.setAttribute('aria-current','true'); else t.removeAttribute('aria-current'); });
    }
  }
  // вкладки городов в блоке «где пробовать» меняют ?city= без перезагрузки
  document.querySelectorAll('.ctab').forEach(function(t){
    t.addEventListener('click',function(ev){ ev.preventDefault(); city=t.getAttribute('data-c'); setQS({city:city}); carry(); });
  });
  // меню
  var bg=document.querySelector('.burger'),mn=document.getElementById('mnav');
  if(bg&&mn) bg.addEventListener('click',function(){var o=mn.hasAttribute('hidden'); if(o) mn.removeAttribute('hidden'); else mn.setAttribute('hidden',''); bg.setAttribute('aria-expanded',o?'true':'false');});

  // появление блоков при прокрутке
  var rv=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } }); },{rootMargin:'0px 0px -8% 0px',threshold:.08});
    rv.forEach(function(el){ io.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });

  // фильтры (сорта, вина, винодельни)
  var fl=document.querySelector('[data-filter]');
  if(fl){
    var items=[].slice.call(document.querySelectorAll('[data-item]'));
    var state={};
    fl.querySelectorAll('[data-f]').forEach(function(g){ state[g.getAttribute('data-f')]=''; });
    Object.keys(state).forEach(function(k){ var v=qs.get(k); if(v) state[k]=v; });
    function apply(){
      var n=0, seen={};
      items.forEach(function(it){
        var ok=Object.keys(state).every(function(k){
          var v=state[k]; if(!v) return true;
          return (it.getAttribute('data-'+k)||'').split(' ').indexOf(v)>=0;
        });
        it.hidden=!ok;
        var id=it.getAttribute('data-id')||it; if(ok && !seen[id] && it.tagName!=='TR'){ seen[id]=1; n++; }
      });
      var c=document.querySelector('.fcount b'); if(c) c.textContent=n;
      var em=document.querySelector('.empty-f'); if(em) em.hidden=n>0;
      fl.querySelectorAll('[data-f]').forEach(function(g){
        var k=g.getAttribute('data-f');
        g.querySelectorAll('button[data-v]').forEach(function(b){ b.setAttribute('aria-pressed',(b.getAttribute('data-v')===state[k])?'true':'false'); });
        var s=g.querySelector('select'); if(s) s.value=state[k];
      });
      var p={}; Object.keys(state).forEach(function(k){ p[k]=state[k]; }); setQS(p);
    }
    fl.addEventListener('click',function(ev){
      var b=ev.target.closest('button[data-v]'); if(!b) return;
      var k=b.closest('[data-f]').getAttribute('data-f'); state[k]=b.getAttribute('data-v'); apply();
    });
    fl.addEventListener('change',function(ev){
      var s=ev.target.closest('select'); if(!s) return;
      state[s.closest('[data-f]').getAttribute('data-f')]=s.value; apply();
    });
    var rs=document.querySelector('[data-reset]');
    if(rs) rs.addEventListener('click',function(){ Object.keys(state).forEach(function(k){state[k]='';}); apply(); });
    apply();
  }

  // карта регионов: подсветка списка
  document.querySelectorAll('[data-rg]').forEach(function(el){
    function on(v){ document.querySelectorAll('[data-rg="'+el.getAttribute('data-rg')+'"]').forEach(function(x){ x.classList.toggle(x.tagName==='A'&&x.closest('.rlist')?'hl':'on',v); }); }
    el.addEventListener('mouseenter',function(){on(true);}); el.addEventListener('mouseleave',function(){on(false);});
    el.addEventListener('focus',function(){on(true);}); el.addEventListener('blur',function(){on(false);});
  });
  carry();
})();
