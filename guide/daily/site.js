function NDpub(n,p){n=+n;var a=n%10,b=n%100;if(p)return n+' '+(a==1&&b!=11?'публикации':'публикациях');return n+' '+(a==1&&b!=11?'публикация':(a>=2&&a<=4&&(b<12||b>14))?'публикации':'публикаций');}
// Nagazi Daily v0.6
(function(){
  var root=document.documentElement;
  function setTheme(t){
    root.setAttribute('data-theme',t);
    
    document.querySelectorAll('.tbtn').forEach(function(b){
      b.setAttribute('aria-pressed',String(t==='dark'));
      var l=b.querySelector('.tl'); if(l) l.textContent=t==='dark'?'Светлая':'Тёмная';
    });
  }
  var cur=root.getAttribute('data-theme')||'light';
  setTheme(cur);
  document.querySelectorAll('.tbtn').forEach(function(b){b.addEventListener('click',function(){setTheme(root.getAttribute('data-theme')==='dark'?'light':'dark');});});
  document.querySelectorAll('.burger').forEach(function(b){b.addEventListener('click',function(){
    var m=document.getElementById('mnav'); m.hidden=!m.hidden; b.setAttribute('aria-expanded',String(!m.hidden));
  });});
  // выбор города: ?city=tbilisi|batumi|kutaisi|all, переносится во все внутренние ссылки; без хранилищ браузера
  var CN={tbilisi:['Тбилиси','./city-tbilisi.html'],batumi:['Батуми','./batumi.html'],kutaisi:['Кутаиси','./city-kutaisi.html']};
  var CITY=(location.search.match(/[?&]city=(tbilisi|batumi|kutaisi|all)\b/)||[])[1]||'';
  window.NDcity=CITY;
  function inner(h){ return h&&!/^(?:[a-z]+:|\/\/|#|\.\.\/|\/)/i.test(h)&&/\.html(?:[?#]|$)/.test(h); }
  function withCity(h){ if(!CITY||!inner(h)||/[?&]city=/.test(h)) return h;
    var i=h.indexOf('#'), hs=i>-1?h.slice(i):'', b=i>-1?h.slice(0,i):h; return b+(b.indexOf('?')>-1?'&':'?')+'city='+CITY+hs; }
  function propagate(){ document.querySelectorAll('a[href]').forEach(function(a){ var h=a.getAttribute('href'), n=withCity(h); if(n!==h) a.setAttribute('href',n); }); }
  document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('a[href]'); if(a){ var h=a.getAttribute('href'), n=withCity(h); if(n!==h) a.setAttribute('href',n); } },true);
  document.querySelectorAll('.citysw a').forEach(function(a){ var on=a.dataset.city===(CITY||'all'); a.setAttribute('aria-current',on?'true':'false'); if(on) a.classList.add('on'); });
  document.querySelectorAll('a[href^="./city.html"]').forEach(function(a){ if(CN[CITY]&&a.closest('nav')){ a.setAttribute('href',CN[CITY][1]);
    if(a.classList.contains('story')){ var lb=a.querySelector(':scope>span:not(.ring)'); if(lb) lb.textContent=CN[CITY][0]; var SI={batumi:'batumi-europe-square',tbilisi:'tbilisi-panorama',kutaisi:'kutaisi-colchis-fountain'}[CITY], im=a.querySelector('.ring img'); if(SI&&im){ im.src='./img/pl-'+SI+'-960.webp'; im.srcset='./img/pl-'+SI+'-480.webp 480w, ./img/pl-'+SI+'-960.webp 960w'; } }
    else a.textContent=CN[CITY][0]; } });
  var ask=document.querySelector('.cityask');
  if(ask&&!CITY){ ask.hidden=false; var nb=ask.querySelector('.cnot'); if(nb) nb.addEventListener('click',function(){ ask.hidden=true; CITY='all'; window.NDcity=CITY;
    var u=new URL(location.href); u.searchParams.set('city','all'); history.replaceState(null,'',u.pathname+u.search+u.hash);
    document.querySelectorAll('.citysw a').forEach(function(a){ a.classList.toggle('on',a.dataset.city==='all'); }); propagate(); }); }
  var LOC=CN[CITY]?CITY:'';
  function isLoc(el){ var c=el&&(el.matches('[data-c]')?el:el.querySelector('[data-c]')); return !!(LOC&&c&&(' '+c.dataset.c+' ').indexOf(' '+LOC+' ')>-1); }
  if(LOC){
    document.querySelectorAll('[data-city-block="'+LOC+'"]').forEach(function(x){x.hidden=false;});
    document.querySelectorAll('[data-city-none]').forEach(function(x){x.hidden=true;});
    var cl=document.querySelector('[data-city-lead="'+LOC+'"]'), dl=document.querySelector('[data-lead-default]');
    if(cl&&dl){ cl.hidden=false; dl.hidden=true;
      var lh=(cl.querySelector('a.lx')||{}).getAttribute&&cl.querySelector('a.lx').getAttribute('href');
      document.querySelectorAll('.feedx > .mc').forEach(function(m){ var a=m.querySelector('h3 a'); if(a&&lh&&a.getAttribute('href').split('?')[0]===lh.split('?')[0]) m.hidden=true; }); }
    document.querySelectorAll('[data-citychip]').forEach(function(x){ x.hidden=false; x.textContent='сначала '+CN[LOC][0]; });
    // лента главной: материалы города выше
    document.querySelectorAll('.feedx').forEach(function(f){ var first=f.firstElementChild; Array.prototype.slice.call(f.children).filter(isLoc).forEach(function(el){ if(el!==first) f.insertBefore(el,first); }); });
    // ленты новостей: строки города выше, фильтр «только мой город»
    var rows=Array.prototype.slice.call(document.querySelectorAll('.nrow'));
    if(rows.length){ var par=rows[0].parentNode, anchor=rows[0]; rows.filter(isLoc).forEach(function(r){ if(r!==anchor&&r.parentNode===par) par.insertBefore(r,anchor); });
      var ob=document.querySelector('[data-onlycity]');
      if(ob){ ob.closest('.mycf').hidden=false; ob.textContent='Только '+CN[LOC][0];
        var only0=/[?&]only=1\b/.test(location.search);
        var apply=function(on){ ob.setAttribute('aria-pressed',String(on)); rows.forEach(function(r){ if(on&&!isLoc(r)) r.dataset.cityHide='1'; else delete r.dataset.cityHide; }); };
        ob.addEventListener('click',function(){ apply(ob.getAttribute('aria-pressed')!=='true'); }); if(only0) apply(true); } }
    document.querySelectorAll('.mycityb').forEach(function(b){ if((' '+b.dataset.c+' ').indexOf(' '+LOC+' ')>-1) b.hidden=false; });
    // «Куда на выходные»: 6 карточек (5 маршрутов + курорт) из выбранного города (если есть), иначе остаётся по одному из каждого города
    document.querySelectorAll('[data-wkend]').forEach(function(w){ var cs=Array.prototype.slice.call(w.querySelectorAll('.rcard:not(.rski)')), my=cs.filter(function(c){return (' '+c.dataset.from+' ').indexOf(' '+LOC+' ')>-1;});
      // порядок: свои маршруты, затем «также из города»; зимой маршруты «Лучше весной» последними
      var rk=function(c){ return (c.dataset.lim==='1'?4:0)+(c.dataset.w==='0'?2:0)+(c.dataset.from.split(' ')[0]===LOC?0:1); };
      my=my.map(function(c,i){return [rk(c),i,c];}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1];}).map(function(x){return x[2];});
      // декабрь–март: курорт, ближайший к городу, шестой карточкой
      var sk=w.querySelector('.rski[data-ski~="'+LOC+'"]');
      if(my.length||sk){ var gr=(cs[0]||sk).parentNode; cs.forEach(function(c){c.hidden=true;}); w.querySelectorAll('.rski').forEach(function(c){c.hidden=true;});
        my.slice(0,sk?5:6).forEach(function(c){c.hidden=false; gr.appendChild(c);}); if(sk){ sk.hidden=false; gr.appendChild(sk); sk.querySelectorAll('[data-skd]').forEach(function(d){ d.hidden=d.dataset.skd!==LOC; }); } } });
    // «Афиша Nagazi Life»: 6 событий выбранного города, иначе общий список
    document.querySelectorAll('[data-life]').forEach(function(w){ var my=w.querySelectorAll('[data-lcity="'+LOC+'"]');
      if(my.length){ w.querySelectorAll('[data-lall]').forEach(function(li){li.hidden=true;}); my.forEach(function(li){li.hidden=false;}); } });
    var mg=document.querySelector('.mycg'); if(mg){ mg.hidden=false; var mb=mg.querySelector('button'); mb.textContent='Показать политиков: '+CN[LOC][0]; }
  }
  propagate(); window.NDprop=propagate;
  // фильтры: data-f="группа" на кнопках, data-tags на строках
  document.querySelectorAll('[data-filter]').forEach(function(box){
    var target=document.querySelectorAll(box.dataset.filter), state={};
    box.querySelectorAll('.filters').forEach(function(g){
      var key=g.dataset.key; state[key]='all';
      g.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){
        g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false');});
        b.setAttribute('aria-pressed','true'); state[key]=b.dataset.v; apply();
      });});
    });
    // v1.6: постраничный показ (data-page) и кнопка «Показать ещё»; ?r=рубрика&t=тип в адресе выбирают фильтр
    var per=parseInt(box.dataset.page||'0',10)||0, lim=per, more=box.querySelector('[data-more]');
    try{ var q=new URLSearchParams(location.search); box.querySelectorAll('.filters').forEach(function(g){ var v=q.get(g.dataset.key); var b=v&&g.querySelector('button[data-v="'+v+'"]');
      if(b){ g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false');}); b.setAttribute('aria-pressed','true'); state[g.dataset.key]=v; } }); }catch(e){}
    box.querySelectorAll('.filters button').forEach(function(b){ b.addEventListener('click',function(){ lim=per; apply(); },true); });
    function apply(){
      var shown=0;
      target.forEach(function(r){
        var ok=Object.keys(state).every(function(k){return state[k]==='all'||(' '+(r.dataset[k]||'')+' ').indexOf(' '+state[k]+' ')>-1;});
        if(ok) shown++;
        r.hidden=!ok||(per>0&&shown>lim);
      });
      var c=box.querySelector('.count'); if(c) c.textContent=per&&shown>lim?Math.min(shown,lim)+' из '+shown:shown;
      if(more){ more.hidden=!(per>0&&shown>lim); var rest=shown-lim; more.textContent='Показать ещё'+(rest>0?' '+Math.min(per,rest)+(rest>per?' (осталось '+rest+')':''):''); }
    }
    if(more) more.addEventListener('click',function(){ lim+=per; apply(); });
    apply();
  });
})();
// ===== v0.7 =====
(function(){
  var G=null,GP=null;
  function graph(){ if(!GP) GP=fetch('./data/graph.json').then(function(r){return r.json();}).then(function(d){G=d;G.by={};d.nodes.forEach(function(n){G.by[n.id]=n;});return d;}); return GP; }
  window.NDgraph=graph;
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function ini(n){return String(n||'').replace(/[«»()]/g,' ').split(/\s+/).filter(Boolean).slice(0,2).map(function(w){return w[0];}).join('').toUpperCase();}
  function av(n,cls){return n.img?'<img class="'+(cls||'')+'" src="'+n.img+'" alt="" width="64" height="80">':'<span class="av0 '+(cls||'')+'">'+esc(ini(n.label))+'</span>';}

  // прогресс чтения
  var art=document.querySelector('[data-read]'), bar=document.querySelector('.rprog');
  if(art&&bar){ var f=function(){var r=art.getBoundingClientRect(),h=r.height-innerHeight;var p=h>0?Math.min(1,Math.max(0,-r.top/h)):1;bar.style.width=(p*100)+'%';}; addEventListener('scroll',f,{passive:true}); f(); }

  // поповер карточки персоны
  function mlabel(x){ var l=String(x.label||''); if(x.t==='person') return l.split(' ').slice(-1)[0];
    l=l.replace(/ Грузии$/,'').replace(/^Правительство /,'Прав-во ').replace(/^Национальный банк/,'НБГ'); return l.length>14?l.slice(0,13)+"…":l; }
  function mini(n){
    var co={}; G.materials.forEach(function(m){ if(m.e.indexOf(n.id)<0) return; m.e.forEach(function(e){ if(e!==n.id&&G.by[e]) co[e]=(co[e]||0)+1; }); });
    var ids=Object.keys(co).sort(function(a,b){return co[b]-co[a];}).slice(0,6); if(!ids.length) return '';
    var W=300,H=130,cx=W/2,cy=H/2, s='<svg class="minig" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Мини-граф связей">';
    ids.forEach(function(e,i){ var a=Math.PI*2*i/ids.length-Math.PI/2, x=cx+Math.cos(a)*40, y=cy+Math.sin(a)*44, c=Math.cos(a);
      var an=c>.3?'start':(c<-.3?'end':'middle'), tx=x+(c>.3?8:(c<-.3?-8:0)), ty=y+(an==='middle'?(y<cy?-8:15):4);
      s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke-width="'+(1+co[e])+'"></line><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="4.5"></circle><text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'" text-anchor="'+an+'">'+esc(mlabel(G.by[e]))+'</text>'; });
    return s+'<circle cx="'+cx+'" cy="'+cy+'" r="7" style="fill:var(--ink)"></circle></svg><p class="xs muted" style="margin:0 0 6px">Совместные упоминания в материалах, не отношения</p>';
  }
  function plm(k){var a=k%10,b=k%100;return k+' '+(a===1&&b!==11?'материал':(a>=2&&a<=4&&(b<12||b>14)?'материала':'материалов'));}
  var pop=null;
  function closePop(){ if(pop){pop.remove();pop=null;} }
  var PRX=/(?:^|\/)p-([A-Za-z0-9_-]+)\.html(?:#.*)?$/;
  function pid(a){ if(a.dataset.id) return a.dataset.id; var m=(a.getAttribute('href')||'').match(PRX); return m?m[1]:''; }
  function bsrc(n){ if(!n.bs||!n.bs.length) return ''; return '<p class="xs pbs">Источник: '+n.bs.map(function(x){return x[1]?'<a href="'+esc(x[1])+'" target="_blank" rel="noopener">'+esc(x[0])+'</a>':esc(x[0]);}).join(' · ')+'</p>'; }
  function openPop(id,anchor,fallback){
    graph().then(function(){
      var n=G.by[id]; if(!n||n.t!=='person') { if(fallback) location.href=fallback; return; }
      closePop(); pop=document.createElement('div'); pop.className='pop'; pop.setAttribute('role','dialog'); pop.setAttribute('aria-label',n.label);
      pop.innerHTML='<button class="x" type="button" aria-label="Закрыть">×</button><div class="pt">'+av(n)+'<div><b>'+esc(n.label)+'</b><small>'+esc(n.pos||'')+'</small><small>'+plm(n.n)+(n.ver?'':' · требует проверки')+'</small></div></div>'
        +(n.bio?'<p class="pbio">'+esc(n.bio)+(n.bv===false?' <span class="st rv">требует проверки</span>':'')+'</p>'+bsrc(n):'')
        +mini(n)
        +'<div class="pa"><a class="pfull" href="'+n.href+'">Полная карточка</a><a href="./tag.html?id='+encodeURIComponent(n.id)+'">Все материалы</a><a href="./network.html#'+encodeURIComponent(n.id)+'">В сети</a></div>';
      document.body.appendChild(pop);
      var r=anchor.getBoundingClientRect(), W=document.documentElement.clientWidth, pw=pop.offsetWidth, x=Math.min(scrollX+r.left, scrollX+W-pw-6);
      pop.style.left=Math.max(scrollX+6,x)+'px'; pop.style.top=(scrollY+r.bottom+8)+'px';
      pop.querySelector('.x').addEventListener('click',closePop); pop.querySelector('.pfull').focus({preventScroll:true});
    });
  }
  window.NDpop=openPop;
  document.addEventListener('click',function(e){
    var a=e.target.closest('a.ht,a.mn,a[href]');
    if(a&&!a.closest('.pop')&&!a.classList.contains('ht')&&!a.classList.contains('mn')&&!PRX.test(a.getAttribute('href')||'')) a=null;
    if(a&&a.closest('.pop')) a=null;
    if(!a){ if(pop&&!e.target.closest('.pop')) closePop(); return; }
    if(e.metaKey||e.ctrlKey||e.shiftKey) return;
    var id=pid(a); if(!id) return;
    e.preventDefault(); openPop(id,a,a.href);
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') closePop(); });


  // кто есть кто: фильтр + поиск
  var ww=document.querySelector('[data-ww]');
  if(ww){
    var q=ww.querySelector('#q'), cur='all';
    var run=function(){ var s=(q.value||'').trim().toLowerCase(), k=0;
      document.querySelectorAll('.pcard').forEach(function(c){ var ok=(cur==='all'||c.dataset.b===cur)&&(!s||c.dataset.name.indexOf(s)>-1); c.hidden=!ok; if(ok)k++; });
      document.querySelectorAll('.pgrp').forEach(function(g){ g.hidden=!g.querySelector('.pcard:not([hidden])'); });
      document.getElementById('qn').textContent=k; };
    ww.querySelectorAll('.filters button').forEach(function(b){ b.addEventListener('click',function(){ ww.querySelectorAll('.filters button').forEach(function(x){x.setAttribute('aria-pressed','false');}); b.setAttribute('aria-pressed','true'); cur=b.dataset.v; run(); }); });
    q.addEventListener('input',run);
    if(location.hash){ var h=location.hash.slice(1), bt=ww.querySelector('[data-v="'+h+'"]'); if(bt) bt.click(); }
  }

  // дни рождения: дата по времени Тбилиси (или ?bd=MM-DD для проверки)
  var MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  function tbilisi(){ var m=location.search.match(/[?&]bd=(\d\d)-(\d\d)/); if(m) return {m:m[1],d:m[2],y:2026};
    var p={}; new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tbilisi',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value;}); return {m:p.month,d:p.day,y:+p.year}; }
  var bdd=document.getElementById('bd-data'), box=document.getElementById('bd-box');
  if(bdd&&box){
    var L=JSON.parse(bdd.textContent), t=tbilisi(), md=t.m+'-'+t.d;
    var img=function(b,w,h){return b.img?'<img src="'+b.img+'" alt="'+esc(b.n)+'" width="'+w+'" height="'+h+'" loading="lazy">':'<span class="av0" style="width:'+w+'px;height:'+h+'px;border-radius:0">'+esc(b.ini)+'</span>';};
    var LOC=window.NDcity&&window.NDcity!=="all"?window.NDcity:"", loc=function(b){return LOC&&(b.c||[]).indexOf(LOC)>-1?0:1;};
    var today=L.filter(function(b){return b.d===md;}).sort(function(a,b){return loc(a)-loc(b)||(a.r==null?50:a.r)-(b.r==null?50:b.r);});
    if(today.length){ var b=today[0], age=b.y?t.y-b.y:0;
      function lc(t){t=t||'';var w=t.split(/[\s;,]/)[0];return (w.length>1&&w===w.toUpperCase())?t:t.charAt(0).toLowerCase()+t.slice(1);}
      box.innerHTML='<div class="bdc"><a class="bdp" href="'+b.h+'">'+img(b,120,150)+'</a><div><span class="kick">Сегодня, '+(+t.d)+' '+MON[+t.m-1]+'</span><p class="bdt">Сегодня день рождения: <a href="'+b.h+'">'+esc(b.n)+'</a>, '+esc(lc(b.p))+'.'+(age?' Исполняется '+age+' '+(age%10===1&&age%100!==11?'год':(age%10>=2&&age%10<=4&&(age%100<12||age%100>14)?'года':'лет'))+'.':'')+'</p>'+(today.length>1?'<ul class="small bdmore">'+today.slice(1).map(function(x){return '<li><a href="'+x.h+'">'+esc(x.n)+'</a> – '+esc(lc(x.p))+'</li>';}).join('')+'</ul>':'')+'</div></div>';
    } else {
      var key=function(b){var mm=+b.d.slice(0,2),dd=+b.d.slice(3);var v=(mm-+t.m)*31+(dd-+t.d);return v<=0?v+372:v;};
      var nx=L.slice().sort(function(a,b){return key(a)-key(b);}).slice(0,5);
      if(LOC){ var nl=L.filter(function(b){return loc(b)===0&&key(b)<=60;}).sort(function(a,b){return key(a)-key(b);}).slice(0,2); nx=nl.concat(nx.filter(function(b){return nl.indexOf(b)<0;})).slice(0,5); }
      box.innerHTML='<span class="kick">Сегодня, '+(+t.d)+' '+MON[+t.m-1]+', дней рождения нет</span><h3 style="margin:6px 0 12px">Ближайшие дни рождения</h3><ul class="bdup">'+nx.map(function(b){return '<li>'+img(b,48,60)+'<span><span class="dt">'+(+b.d.slice(3))+' '+MON[+b.d.slice(0,2)-1]+'</span><a href="'+b.h+'">'+esc(b.n)+'</a><small>'+esc(b.p)+'</small></span></li>';}).join('')+'</ul>';
    }
    document.querySelectorAll('.bdl li[data-md="'+md+'"]').forEach(function(li){li.classList.add('today');});
    var bm=document.getElementById('bdm');
    if(bm){ var show=function(v){ document.querySelectorAll('.bm').forEach(function(s){s.hidden=s.dataset.m!==v;}); bm.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset.v===v));}); };
      bm.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){show(b.dataset.v);});}); show(t.m); }
  }

  // страница тега
  var tp=document.getElementById('tagpage');
  if(tp){ var id=(location.search.match(/[?&]id=([^&]+)/)||[])[1]; id=id?decodeURIComponent(id):'';
    graph().then(function(){ var n=G.by[id];
      if(!n){ tp.innerHTML='<h1>Тег не найден</h1><p><a href="./people.html">Кто есть кто</a> · <a href="./network.html">Сеть</a></p>'; return; }
      var ms=G.materials.filter(function(m){return m.e.indexOf(id)>-1;});
      var co={}; ms.forEach(function(m){m.e.forEach(function(e){if(e!==id&&G.by[e]&&G.by[e].t==='person')co[e]=(co[e]||0)+1;});});
      var top=Object.keys(co).sort(function(a,b){return co[b]-co[a];}).slice(0,8);
      document.title=(n.tag||n.label)+' · Nagazi Daily';
      tp.innerHTML='<div class="pt" style="display:flex;gap:16px;align-items:center">'+av(n,'av')+'<div style="min-width:0"><span class="kick">Тег</span><h1 style="margin:4px 0">'+esc(n.tag||n.label)+'</h1><p class="muted" style="margin:0">'+esc(n.pos||'')+' · '+plm(ms.length)+' · <a href="'+n.href+'">карточка</a></p></div></div>'+
       '<div class="grid" style="margin-top:20px"><div class="main">'+ms.map(function(m){return '<article class="mc mc-s"><a class="th" href="'+m.href+'"><img src="'+m.img+'" alt="" width="480" height="360" loading="lazy"></a><div class="mb"><span class="rub">'+esc(m.rub)+'</span> <span class="tp">'+esc(m.typ)+'</span><h3><a href="'+m.href+'">'+esc(m.title)+'</a></h3><div class="mm"><time datetime="'+m.date+'">'+esc(m.dl||m.date.split('-').reverse().join('.'))+'</time></div></div></article>';}).join('')+'</div>'+
       '<aside class="side">'+(top.length?'<h3>Фигурирует вместе с</h3>':'')+'<ul class="plist">'+top.map(function(e){var x=G.by[e];return '<li>'+av(x,'av')+'<span><a href="./tag.html?id='+encodeURIComponent(e)+'">'+esc(x.label)+'</a><small>вместе в '+NDpub(co[e],1)+'</small></span></li>';}).join('')+'</ul><p class="gnote">'+esc(G.note)+'</p></aside></div>';
      tp.querySelectorAll('.plist img').forEach(function(i){i.width=40;i.height=40;});
    });
  }
})();

// ===== v0.8 =====
(function(){
  function grp(root,sel,cb){ root.querySelectorAll(sel).forEach(function(b){ b.addEventListener('click',function(){ root.querySelectorAll(sel).forEach(function(x){x.setAttribute('aria-pressed','false');}); b.setAttribute('aria-pressed','true'); cb(b.dataset.v||b.dataset.view); }); }); }
  // «Новости короткой строкой»: 7 / 30 дней
  document.querySelectorAll('[data-away]').forEach(function(s){
    var f=function(v){ s.querySelectorAll('.awl li').forEach(function(li){ li.hidden=+li.dataset.d>+v; }); };
    grp(s,'.filters button',f); f(7);
  });
  // «Кто есть кто»: список / колода
  var vt=document.querySelector('.vtog');
  if(vt){ grp(vt,'button',function(v){ document.querySelectorAll('.pgrid').forEach(function(g){ g.classList.toggle('deckv',v==='deck'); }); }); }
  // колода: фильтр по органу
  var df=document.querySelector('[data-deckf]');
  if(df){ grp(df,'button',function(v){ document.querySelectorAll('.dcard').forEach(function(c){ c.hidden=v!=='all'&&c.dataset.b!==v; }); }); }
  if(window.NDprop) window.NDprop();
})();
// v1.7: колонки без пустот. [data-fit] – сетка, [data-fc] – колонки, [data-fi] – скрытые кандидаты на добор высоты
(function(){
  var LOC=window.NDcity&&window.NDcity!=='all'?window.NDcity:'';
  var TOL=40, shown={};
  function mob(){ return window.matchMedia('(max-width:900px)').matches; }
  // кружок «Мой город» – снимок выбранного города без повтора на странице
  var st=document.querySelector('a.story[data-si-'+LOC+']');
  if(st){ var k=st.getAttribute('data-si-'+LOC), im=st.querySelector('.ring img'); if(im&&k){ im.src='./img/'+k+'-960.webp'; im.srcset='./img/'+k+'-480.webp 480w, ./img/'+k+'-960.webp 960w'; } }
  // баннер у рассылки: случайный проект семьи
  var bn=[].slice.call(document.querySelectorAll('.sbanw [data-ban]'));
  if(bn.length){ var b=bn[Math.floor(Math.random()*bn.length)]; b.hidden=false; shown[b.getAttribute('data-ban')]='ban'; }
  // промо в колонках – в случайном порядке
  document.querySelectorAll('[data-fc]').forEach(function(c){
    var ps=[].slice.call(c.querySelectorAll('[data-promo]')); if(!ps.length) return;
    for(var i=ps.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=ps[i]; ps[i]=ps[j]; ps[j]=t; }
    var par=ps[0].parentNode; ps.forEach(function(p){ par.appendChild(p); });
  });
  // календарь: события выбранного города
  document.querySelectorAll('[data-fc] li[data-city]').forEach(function(li){ if(LOC&&li.getAttribute('data-city')!==LOC) li.setAttribute('data-off',''); });
  function vis(el){ return !!(el.offsetWidth||el.offsetHeight||el.getClientRects().length); }
  function bottom(c){ return c.getBoundingClientRect().bottom; }
  function imgOn(k,self){ var r=false; document.querySelectorAll('img[src*="/'+k+'-"]').forEach(function(i){ if(!self.contains(i)&&vis(i)) r=true; }); return r; }
  function show(x,on){ x.hidden=!on; var kb=x.closest('[data-kor]'); if(kb){ kb.hidden=!kb.querySelector('li[data-fi]:not([hidden])'); } }
  function okPromo(x,g){ var id=x.getAttribute('data-promo'); if(!id) return true; if(shown[id]&&shown[id]!==g) return false; return !imgOn(x.getAttribute('data-k'),x); }
  function cands(c){ var a=[].slice.call(c.querySelectorAll('[data-fi]:not([data-off])')).map(function(x,i){return [x,+(x.getAttribute('data-p')||0),i];});
    a.sort(function(p,q){ return p[1]-q[1]||p[2]-q[2]; }); return a.map(function(p){return p[0];}); }
  function fit(g,gi){
    var cols=[].slice.call(g.querySelectorAll('[data-fc]')).filter(function(c){ return c.closest('[data-fit]')===g&&!c.hidden; });
    cols.forEach(function(c){ c.querySelectorAll('[data-fi]').forEach(function(x){ show(x,false); }); });
    Object.keys(shown).forEach(function(k){ if(shown[k]===gi) delete shown[k]; });
    cols=cols.filter(vis); if(!cols.length) return;
    if(mob()){ cols.forEach(function(c){ var n=+(c.getAttribute('data-m')||0); cands(c).forEach(function(x){ if(n>0&&okPromo(x,gi)){ show(x,true); n--; if(x.hasAttribute('data-promo')) shown[x.getAttribute('data-promo')]=gi; } }); }); return; }
    if(cols.length<2) return;
    var q=cols.map(cands), stk=cols.map(function(){return [];});
    function on(x){ show(x,true); if(x.hasAttribute('data-promo')) shown[x.getAttribute('data-promo')]=gi; }
    function off(x){ show(x,false); if(x.hasAttribute('data-promo')) delete shown[x.getAttribute('data-promo')]; }
    function spread(){ var bs=cols.map(bottom); return Math.max.apply(null,bs)-Math.min.apply(null,bs); }
    function fill(){
      var dead={};
      for(var n=0;n<300;n++){
        var bs=cols.map(bottom), mx=Math.max.apply(null,bs), i=-1;
        for(var j=0;j<cols.length;j++) if(!dead[j]&&(i<0||bs[j]<bs[i])) i=j;
        if(i<0||mx-bs[i]<=TOL) return;
        var oth=q.some(function(r,j){ return j!==i&&r.some(function(x){return x.hidden;}); }), ok=false;
        for(var k=0;k<q[i].length;k++){ var x=q[i][k]; if(!x.hidden||!okPromo(x,gi)) continue;
          on(x); var nb=bottom(cols[i]);
          if(nb<=mx+TOL||(oth&&nb-mx<mx-bs[i])){ stk[i].push(x); ok=true; break; }
          off(x); }
        if(!ok) dead[i]=1;
      }
    }
    fill();
    for(var r=0;r<8&&spread()>TOL;r++){
      var bs=cols.map(bottom), L=bs.indexOf(Math.max.apply(null,bs)), d=spread();
      if(!stk[L].length) break;
      var x=stk[L].pop(); off(x); fill();
      if(spread()>=d){ on(x); stk[L].push(x); break; }
    }
    // перебор: если колонки всё ещё расходятся, пробуем добавить в короткую колонку один кандидат и добрать соседнюю
    if(spread()>TOL){
      var all=[].concat.apply([],q);
      function snap(){ return all.map(function(x){return !x.hidden;}); }
      function rest(s){ all.forEach(function(x,j){ if(s[j]&&x.hidden) on(x); else if(!s[j]&&!x.hidden) off(x); }); }
      var best=snap(), bd=spread(), base=best;
      var bs2=cols.map(bottom), S=bs2.indexOf(Math.min.apply(null,bs2));
      q[S].forEach(function(x){ if(bd<=TOL) return; rest(base); if(!x.hidden||!okPromo(x,gi)) return; on(x); fill(); var d2=spread(); if(d2<bd){ bd=d2; best=snap(); } });
      rest(best);
    }
  }
  function run(){ document.querySelectorAll('[data-fit]').forEach(function(g,i){ fit(g,'g'+i); }); }
  window.NDfit=run;
  run();
  var t; function later(){ clearTimeout(t); t=setTimeout(run,120); }
  window.addEventListener('load',run);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(run);
  var w0=window.innerWidth; window.addEventListener('resize',function(){ if(window.innerWidth!==w0){ w0=window.innerWidth; later(); } });
  document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('[data-more],.citysw a,.cnot,.tf button,[data-t]')) setTimeout(run,60); });
})();
