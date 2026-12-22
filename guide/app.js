// Nagazi prototype interactions
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  // feed filters
  const grid=$('#feedGrid');
  if(grid){
    let f='all';
    const apply=()=>{ $$('.card',grid).forEach(c=>{ c.style.display=(f==='all'||c.dataset.k===f)?'':'none'; }); };
    $$('.tab[data-f]').forEach(t=>t.addEventListener('click',()=>{ $$('.tab[data-f]').forEach(x=>x.setAttribute('aria-selected','false')); t.setAttribute('aria-selected','true'); f=t.dataset.f; apply(); }));
    const os=$('#onlySelect'); if(os) os.addEventListener('change',()=>{ os.checked?grid.setAttribute('data-only-select',''):grid.removeAttribute('data-only-select'); });
  }
  // lang (prototype only)
  $$('.lang button').forEach(b=>b.addEventListener('click',()=>{ $$('.lang button').forEach(x=>x.setAttribute('aria-pressed','false')); b.setAttribute('aria-pressed','true'); }));

  const fmt=(n,d=0)=>n.toLocaleString('ru-RU',{maximumFractionDigits:d,minimumFractionDigits:d}).replace(/\u00a0/g,'\u202f');
  // yield calc
  const calc=$('#calc');
  if(calc){
    const ids=['price','rent','occ','fee'];
    const run=()=>{
      const [p,r,o,fee]=ids.map(i=>+$('#'+i).value);
      $('#o-price').textContent='$'+fmt(p); $('#o-rent').textContent='$'+fmt(r); $('#o-occ').textContent=o; $('#o-fee').textContent='$'+fmt(fee);
      const gross=r*12, inc=r*o, net=inc*0.95-fee*12;
      $('#r-gross').textContent=fmt(gross/p*100,1)+'%';
      $('#r-net').textContent=fmt(net/p*100,1)+'%';
      $('#r-year').textContent='$'+fmt(net);
      $('#r-pay').textContent=net>0?fmt(p/net,0)+' лет':'–';
    };
    ids.forEach(i=>$('#'+i).addEventListener('input',run)); run();
  }
  // price table
  const pt=$('#ptable');
  if(pt){
    const RATE=2.5846;
    const D=[
      ['Жильё','Аренда 1-комн., центр, месяц',1307.99,900,1900],
      ['Жильё','Аренда 1-комн., не центр, месяц',1046.88,810,1550.16],
      ['Жильё','Аренда 3-комн., центр, месяц',2637.40,1808.52,3617.04],
      ['Жильё','Аренда 3-комн., не центр, месяц',1811.00,1291.8,2500],
      ['Жильё','Покупка, м² в центре',4499.27,3955.05,5971.35],
      ['Жильё','Покупка, м² не в центре',3280.76,2946.9,3877.5],
      ['Жильё','Коммунальные, 85 м², месяц',176.51,113,434.44],
      ['Жильё','Ипотека на 20 лет, % годовых',12.5,10,15,'%'],
      ['Еда','Обед в недорогом кафе',28.25,17,35],
      ['Еда','Ужин на двоих, средний ресторан',95,70,125],
      ['Еда','Капучино',9.17,7,12],
      ['Еда','Пиво местное разливное, 0,5 л',5,3.5,7],
      ['Еда','Вино в магазине, средняя бутылка',17.75,10,25],
      ['Еда','Молоко, 1 л',5.69,3.84,7],
      ['Еда','Яйца, 12 шт.',7.17,6,8.4],
      ['Еда','Сыр местный, 1 кг',29.19,16,58.13],
      ['Еда','Куриное филе, 1 кг',13.98,9.31,20],
      ['Связь и транспорт','Проезд в автобусе',0.7,0.7,1],
      ['Связь и транспорт','Проездной на месяц',35,20,50],
      ['Связь и транспорт','Такси, 1 км',1.7,1,3],
      ['Связь и транспорт','Бензин, 1 л',3.92,3.61,4.16],
      ['Связь и транспорт','Мобильная связь, 10 ГБ+',30.23,17,45],
      ['Связь и транспорт','Домашний интернет 60 Мбит/с+',40.46,33,70],
      ['Дети и спорт','Частный детский сад, месяц',777.5,500,1000],
      ['Дети и спорт','Международная школа, год',7805.56,5000,14400],
      ['Дети и спорт','Фитнес-клуб, месяц',155.42,120,200],
      ['Дети и спорт','Кино',20,15,22],
    ];
    let cur='GEL', g='all';
    const money=(v,ref)=>{const x=cur==='GEL'?v:v/RATE;const rx=cur==='GEL'?(ref??v):(ref??v)/RATE;return (cur==='GEL'?'₾':'$')+fmt(x,rx<20?2:0);};
    const render=()=>{
      let html='',last='';
      D.filter(r=>g==='all'||r[0]===g).forEach(r=>{
        if(r[0]!==last){html+=`<tr class="pgroup"><td colspan="5">${r[0]}</td></tr>`;last=r[0];}
        const pc=r[5]==='%';const span=r[4]*1.15;const l=r[3]/span*100,w=(r[4]-r[3])/span*100,m=r[2]/span*100;
        const v=pc?fmt(r[2],1)+'%':money(r[2]); const rg=pc?`${fmt(r[3])}–${fmt(r[4])}%`:`${money(r[3],r[2])} – ${money(r[4],r[2])}`;
        html+=`<tr><td>${r[1]}</td><td class="r v">${v}</td><td class="hide-m"><div class="bar"><i style="left:${l}%;width:${w}%"></i><b style="left:${m}%"></b></div></td><td class="r muted hide-m">${rg}</td><td class="r muted" title="Свой замер по этой позиции не делали">–</td></tr>`;
      });
      $('tbody',pt).innerHTML=html;
      const c1=1623.9+1307.99, c4=6051.4+2637.40, cb=4499.27;
      $('#c1').textContent=money(c1); $('#c4').textContent=money(c4); $('#cb').textContent=money(cb);
      basket();
    };
    $$('.tab[data-g]').forEach(t=>t.addEventListener('click',()=>{$$('.tab[data-g]').forEach(x=>x.setAttribute('aria-selected','false'));t.setAttribute('aria-selected','true');g=t.dataset.g;render();}));
    $$('.seg button').forEach(b=>b.addEventListener('click',()=>{$$('.seg button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');cur=b.dataset.cur;render();}));
    function basket(){
      const who=$('#b-who').value, where=$('#b-where').value;
      const base=who==='1'?1623.9:6051.4;
      const rent= who==='1'?(where==='c'?1307.99:1046.88):(where==='c'?2637.40:1811.00);
      const rows=[[who==='1'?'Аренда 1-комн.':'Аренда 3-комн.',rent],['Базовые расходы (Numbeo)',base]];
      if($('#b-kg').checked) rows.push(['Детский сад',777.5]);
      if($('#b-fit').checked) rows.push(['Фитнес',155.42*(who==='1'?1:2)]);
      if($('#b-din').checked) rows.push(['Ужины, 4 раза в месяц',95*4]);
      const t=rows.reduce((s,r)=>s+r[1],0);
      $('#b-total').textContent=money(t);
      $('#b-rows').innerHTML=rows.map(r=>`<div class="row"><span>${r[0]}</span><b>${money(r[1])}</b></div>`).join('');
    }
    $$('#basket select,#basket input').forEach(e=>e.addEventListener('change',basket));
    render();
  }
})();
// Ипотечный калькулятор (условия Credo Bank для экспатов, проверено 20.12.2026)
(function(){
  const f=document.getElementById('mort'); if(!f) return;
  const $=id=>document.getElementById(id);
  const P={GEL:{r:14.65,max:15,sym:'₾',price:250000},USD:{r:8.5,max:10,sym:'$',price:90000},EUR:{r:8,max:10,sym:'€',price:80000}};
  const fmt=n=>Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g,'\u202f');
  let cur='GEL';
  const run=()=>{
    const p=+$('m-price').value, d=+$('m-down').value, y=+$('m-years').value, r=+$('m-rate').value, s=P[cur].sym;
    $('o-mprice').textContent=s+fmt(p); $('o-mdown').textContent=d+'% · '+s+fmt(p*d/100); $('o-myears').textContent=y+' '+(y%10===1&&y!==11?'год':(y%10>=2&&y%10<=4&&(y<10||y>20))?'года':'лет'); $('o-mrate').textContent=String(r).replace('.',',')+'%';
    const L=p*(1-d/100), i=r/1200, n=y*12, m=i?L*i/(1-Math.pow(1+i,-n)):L/n;
    $('r-month').textContent=s+fmt(m); $('r-loan').textContent=s+fmt(L); $('r-over').textContent=s+fmt(m*n-L); $('r-cash').textContent=s+fmt(p*d/100);
  };
  document.querySelectorAll('#mort [data-cur]').forEach(b=>b.addEventListener('click',()=>{
    document.querySelectorAll('#mort [data-cur]').forEach(x=>x.setAttribute('aria-pressed','false')); b.setAttribute('aria-pressed','true'); cur=b.dataset.cur;
    $('m-rate').value=P[cur].r; $('m-years').max=P[cur].max; if(+$('m-years').value>P[cur].max) $('m-years').value=P[cur].max; $('m-price').value=P[cur].price; run();
  }));
  ['m-price','m-down','m-years','m-rate'].forEach(i=>$(i).addEventListener('input',run)); run();
})();
// Калькулятор заселения (аренда)
(function(){
  const f=document.getElementById('movein'); if(!f) return;
  const $=id=>document.getElementById(id);
  const fmt=n=>Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g,'\u202f');
  const run=()=>{
    const r=+$('mi-rent').value, dep=+$('mi-dep').value, fee=+$('mi-fee').value, ut=+$('mi-ut').value, pre=+$('mi-pre').value;
    $('o-mirent').textContent='$'+fmt(r); $('o-midep').textContent=dep+' мес.'; $('o-mifee').textContent=fee+'%'; $('o-miut').textContent='$'+fmt(ut); $('o-mipre').textContent=pre+' мес.';
    const first=r*pre+r*dep+r*fee/100+ut; const month=r+ut;
    $('r-first').textContent='$'+fmt(first); $('r-mmonth').textContent='$'+fmt(month); $('r-year').textContent='$'+fmt(month*12+r*fee/100);
    const med=1308/2.5846; const diff=(r-med)/med*100;
    $('r-med').textContent=(diff>=0?'+':'–')+fmt(Math.abs(diff))+'% к средней по центру';
  };
  ['mi-rent','mi-dep','mi-fee','mi-ut','mi-pre'].forEach(i=>$(i).addEventListener('input',run)); run();
})();
// Калькулятор счёта в ресторане
(function(){
  const f=document.getElementById('bill'); if(!f) return;
  const $=id=>document.getElementById(id); let k=1;
  const fmt=n=>Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g,'\u202f');
  const run=()=>{ const g=+$('b-g').value, s=+$('b-s').value; $('o-bg').textContent=g; $('o-bs').textContent=s+'%';
    const b=95/2*g*k*(1+s/100); $('r-bill').textContent='₾'+fmt(b); $('r-billu').textContent='$'+fmt(b/2.5846); $('r-club').textContent='₾'+fmt(b*0.9); $('r-pp').textContent='₾'+fmt(b/g); };
  f.querySelectorAll('[data-k]').forEach(x=>x.addEventListener('click',()=>{ f.querySelectorAll('[data-k]').forEach(y=>y.setAttribute('aria-pressed','false')); x.setAttribute('aria-pressed','true'); k=+x.dataset.k; run(); }));
  ['b-g','b-s'].forEach(i=>$(i).addEventListener('input',run)); run();
})();
// ===== v0.4: город, меню, поиск, «Кто вы?», карта слоёв =====
(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const root=document.documentElement;
  const CITY={georgia:{n:'Грузия',c:'#E39A3B'},batumi:{n:'Батуми',c:'#1D4F5C'},tbilisi:{n:'Тбилиси',c:'#A8322B'},kutaisi:{n:'Кутаиси',c:'#2A6B7A'}};
  // выбор города: ?city= → город страницы → cookie nagazi_city → «Вся Грузия»
  const CK='nagazi_city';
  const ok=k=>Object.prototype.hasOwnProperty.call(CITY,k||'');
  const saved=()=>{ let v=''; try{ const m=document.cookie.match(/(?:^|;\s*)nagazi_city=([a-z]+)/); if(m) v=m[1]; }catch(e){}
    return ok(v)?v:''; };
  const save=k=>{ try{ document.cookie=CK+'='+k+'; path=/; max-age=31536000; SameSite=Lax'; }catch(e){} };
  // страницы города: для «Грузии» – обзор трёх городов
  const CP=['city.html','batumi.html','cities.html','tbilisi.html','kutaisi.html'];
  const cpage=(k,base)=>k==='georgia'?'cities.html':k==='tbilisi'?'tbilisi.html':k==='kutaisi'?'kutaisi.html':(base==='city.html'?'city.html':'batumi.html');
  const fileOf=path=>{ const m=path.match(/([^\/]*)$/); return m?m[1]:''; };
  function fixLinks(k){
    const keep=k!==(saved()||'georgia');
    $$('a[href^="./"],a[href^="../"]').forEach(a=>{ const [p,h]=a.getAttribute('href').split('#'); let base=p.split('?')[0];
      const f=fileOf(base); if(CP.includes(f)&&!/club-site\//.test(base)) base=base.slice(0,base.length-f.length)+cpage(k,f);
      a.setAttribute('href',base+(keep?'?city='+k:'')+(h!==undefined?'#'+h:'')); });
  }
  function setCity(k,user){
    if(!ok(k)) k='georgia';
    root.dataset.city=k;
    if(user) save(k);
    $$('.city-name').forEach(e=>e.textContent=CITY[k].n);
    $$('button[data-city]').forEach(b=>b.setAttribute('aria-checked',b.dataset.city===k?'true':'false'));
    $$('[data-setcity]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.setcity===k?'true':'false'));
    $$('[data-cityname]').forEach(e=>{ e.textContent=CITY[k].n; });
    const m=$('meta[name=theme-color]'); if(m) m.content=CITY[k].c;
    fixLinks(k);
    // на странице города выбор другого города ведёт на его страницу
    const here=fileOf(location.pathname)||'index.html';
    if(user&&CP.includes(here)&&cpage(k,here)!==here){ location.href='./'+cpage(k,here)+(k!==(saved()||'georgia')?'?city='+k:'')+location.hash; }
  }
  let qp=''; try{ qp=new URLSearchParams(location.search).get('city')||''; }catch(e){}
  if(ok(qp)) setCity(qp,true);
  else setCity(root.dataset.pageCity||saved()||'georgia',false);
  $$('[data-setcity]').forEach(b=>b.addEventListener('click',()=>setCity(b.dataset.setcity,true)));
  const cbtn=$('.city-btn'), cm=$('.city-m');
  if(cbtn){
    cbtn.addEventListener('click',e=>{ e.stopPropagation(); const o=cm.hidden; cm.hidden=!o; cbtn.setAttribute('aria-expanded',String(o)); });
    document.addEventListener('click',e=>{ if(!cm.hidden && !e.target.closest('.citysw')){ cm.hidden=true; cbtn.setAttribute('aria-expanded','false'); } });
  }
  $$('button[data-city]').forEach(b=>b.addEventListener('click',()=>{ setCity(b.dataset.city,true); if(cm){cm.hidden=true; cbtn.setAttribute('aria-expanded','false');} }));
  // drawer
  const bg=$('.burger'), dr=$('#drawer');
  if(bg&&dr){
    const close=()=>{dr.hidden=true;bg.setAttribute('aria-expanded','false');document.body.style.overflow='';};
    bg.addEventListener('click',()=>{ if(dr.hidden){dr.hidden=false;bg.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';} else close(); });
    dr.addEventListener('click',e=>{ if(e.target===dr) close(); });
    $$('a',dr).forEach(a=>a.addEventListener('click',close));
    document.addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });
  }
  // search
  const IDX=[
    ['Еда: рестораны Select и честный счёт','food.html','Еда'],['Калькулятор счёта в ресторане','food.html#bill','Еда'],['Хачапури и аджарская кухня','food.html','Еда'],
    ['Город: что посмотреть в Батуми','city.html#see','Город'],['Районы Батуми','city.html#districts','Город'],['Пляжи и море','city.html#beaches','Город'],['С детьми','city.html#kids','Город'],['Афиша недели','city.html#afisha','Город'],['Колонка «Батуми глазами батумцев»','city.html#column','Город'],
    ['Путешествия по Грузии','travel.html','Путешествия'],['Сванетия, Местиа','travel.html#dest','Путешествия'],['Кахетия, вино','travel.html#dest','Путешествия'],['Казбеги','travel.html#dest','Путешествия'],['Боржоми','travel.html#dest','Путешествия'],['Мартвили и каньоны','travel.html#dest','Путешествия'],['Горная Аджария, Гурия','travel.html#dest','Путешествия'],['Маршрут на 1 день','travel.html#r1','Путешествия'],['Маршрут на 3 дня','travel.html#r3','Путешествия'],['Маршрут на 7 дней','travel.html#r7','Путешествия'],['Отели и гостевые дома Select','travel.html#hotels','Путешествия'],['Водители и гиды','travel.html#drivers','Путешествия'],
    ['Первые 24 часа: сим-карта, обмен, такси','first24.html','Путешествия'],['Разговорник: 30 фраз','first24.html#phrases','Путешествия'],['Экстренные номера, 112','first24.html#sos','Путешествия'],['Чаевые','first24.html#tips','Путешествия'],
    ['Аренда квартир','rent.html','Жильё'],['Калькулятор заселения','rent.html#calc-movein','Жильё'],['Вторичка','resale.html','Жильё'],['Ипотека для иностранцев','resale.html#calc-mort','Жильё'],['Новостройки','new.html','Жильё'],['Доходность квартиры','new.html#calc-yield','Жильё'],['Проверка объекта','check.html','Жильё'],['ЖК Marina Club','zhk-marina-club.html','Жильё'],
    ['Подобрать основание для ВНЖ','vnzh.html','Устроиться'],['ИП и налог 1%: калькулятор','ip.html','Устроиться'],['Сколько стоит жить в Грузии: калькулятор','cost.html','Цены'],['Батуми или Тбилиси','batumi-tbilisi.html','Устроиться'],['Переезд в Батуми','move-batumi.html','Устроиться'],['Переезд в Тбилиси','move-tbilisi.html','Устроиться'],['Работа в Грузии, разрешение на труд','work.html','Устроиться'],['О проекте Nagazi','project.html','Проект'],['Отзывы и претензии','feedback.html','Проект'],['ВНЖ и документы','settle.html#vnzh','Устроиться'],['Банк и деньги','settle.html#bank','Устроиться'],['ИП 1%, налоги','settle.html#ip','Устроиться'],['Школы и сады','settle.html#schools','Устроиться'],['Врачи и страховка','settle.html#doctors','Устроиться'],['Каталог специалистов','settle.html#pros','Устроиться'],['Календарь дедлайнов','settle.html#deadlines','Устроиться'],
    ['Цены в Батуми','prices.html','Цены'],['Корзина месяца','prices.html','Цены'],['Клуб и карта скидок','club.html','Клуб'],['Печатная карта города','club.html','Клуб'],
    ['Редакция','about.html','О проекте'],['Как мы выбираем Select','method.html','О проекте'],['Как мы зарабатываем','money.html','О проекте'],['Для бизнеса: бесплатный кабинет','business.html','О проекте']];
  const sd=$('#srch'), sq=$('#srch-q'), sr=$('#srch-r');
  function renderS(){ const q=(sq.value||'').trim().toLowerCase(); const r=IDX.filter(x=>!q||x[0].toLowerCase().includes(q)||x[2].toLowerCase().includes(q)).slice(0,10);
    sr.innerHTML=r.length?r.map(x=>`<li><a href="./${x[1]}"><span>${x[0]}</span><small>${x[2]}</small></a></li>`).join(''):'<li class="muted small" style="padding:10px">Ничего не нашли. Попробуйте «аренда», «ВНЖ» или «Сванетия».</li>';
    fixLinks(root.dataset.city); }
  const sb=$('.srch-btn');
  if(sb&&sd){ sb.addEventListener('click',()=>{ sd.showModal(); sq.value=''; renderS(); sq.focus(); });
    sq.addEventListener('input',renderS); $('.srch-x').addEventListener('click',()=>sd.close());
    sd.addEventListener('click',e=>{ if(e.target===sd) sd.close(); });
    document.addEventListener('keydown',e=>{ if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!sd.open){e.preventDefault();sb.click();} }); }
  // ошибка
  const ed=$('#errdlg'); $$('.errbtn').forEach(b=>b.addEventListener('click',()=>ed&&ed.showModal()));
  // Кто вы?
  const tabs=$$('.who-tab');
  tabs.forEach(t=>t.addEventListener('click',()=>{ tabs.forEach(x=>x.setAttribute('aria-selected',x===t?'true':'false')); $$('.who-panel').forEach(p=>p.hidden=p.id!==t.getAttribute('aria-controls')); }));
  tabs.forEach((t,i)=>t.addEventListener('keydown',e=>{ if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ const n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length]; n.focus(); n.click(); } }));
  // формы без отправки: показываем подтверждение на месте
  $$('form[data-demo]').forEach(f=>f.addEventListener('submit',e=>{ e.preventDefault(); const o=$('.ok',f); if(o) o.hidden=false; }));
})();

// ===== v0.7: маршруты выходного дня – фильтры и тизер (без хранилищ браузера) =====
(function(){
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const root=document.documentElement;
  const cityNow=()=>{ const c=root.dataset.city; return (c==='tbilisi'||c==='kutaisi'||c==='batumi')?c:''; };
  // тизер: первые N карточек для текущего города, при «Вся Грузия» – по одной от каждого города
  $$('.wk-teaser').forEach(box=>{
    const N=+box.dataset.limit||3, cards=$$('.wk',box);
    function show(){
      const c=root.dataset.city==='georgia'?'':(root.dataset.city||'');
      let pick=c?cards.filter(a=>a.dataset.from.split(' ')[0]===c).concat(cards.filter(a=>a.dataset.from.split(' ').indexOf(c)>0)):[];
      if(!c||pick.length<N){ const seen=new Set(pick); const firsts={}; cards.forEach(a=>{const f=a.dataset.from.split(' ')[0]; if(!firsts[f]) firsts[f]=a;});
        Object.values(firsts).concat(cards).forEach(a=>{ if(pick.length<N&&!seen.has(a)){ pick.push(a); seen.add(a);} }); }
      pick=pick.slice(0,N); cards.forEach(a=>a.hidden=!pick.includes(a));
      pick.forEach(a=>box.appendChild(a));
    }
    show(); new MutationObserver(show).observe(root,{attributes:true,attributeFilter:['data-city']});
  });
  // фильтры на travel.html
  const sec=document.getElementById('weekend'); if(!sec||!sec.querySelector('.wkf')) return;
  const cards=$$('.wkg .wk',sec), cnt=sec.querySelector('.wk-count'), empty=sec.querySelector('.wk-empty');
  const st={city:'all',days:'all',tags:new Set()};
  function paint(){
    $$('.chip[data-f]',sec).forEach(b=>{ const f=b.dataset.f,v=b.dataset.v;
      b.setAttribute('aria-pressed', String(f==='tag'?st.tags.has(v):st[f]===v)); });
    let n=0;
    cards.forEach(a=>{
      const ok=(st.city==='all'||a.dataset.from.split(' ').includes(st.city))
        &&(st.days==='all'||a.dataset.days===st.days)
        &&[...st.tags].every(t=>a.dataset.tags.split('|').includes(t));
      a.hidden=!ok; if(ok) n++;
    });
    cnt.textContent='Маршрутов: '+n+(n!==cards.length?' из '+cards.length:'');
    empty.hidden=n>0;
  }
  sec.addEventListener('click',ev=>{
    const b=ev.target.closest('.chip[data-f]');
    if(b){ const f=b.dataset.f,v=b.dataset.v;
      if(f==='tag'){ st.tags.has(v)?st.tags.delete(v):st.tags.add(v); } else st[f]=v;
      paint(); return; }
    if(ev.target.closest('.wk-reset')){ st.city='all'; st.days='all'; st.tags.clear(); paint(); }
  });
  const fromCity=c=>{ st.city=(c&&sec.querySelector('.chip[data-f=city][data-v='+c+']'))?c:'all'; paint(); };
  fromCity(cityNow()); new MutationObserver(()=>fromCity(root.dataset.city)).observe(root,{attributes:true,attributeFilter:['data-city']});
})();

// ===== v0.8: сезон лыж (декабрь – март) и сортировка курортов по близости к ?city= =====
(function(){
  const $$=(s,r=document)=>[...r.querySelectorAll(s)], root=document.documentElement;
  const CN={tbilisi:'Тбилиси',kutaisi:'Кутаиси',batumi:'Батуми'};
  const m=new Date().getMonth()+1;
  $$('[data-season]').forEach(s=>{ if(!s.dataset.season.split(',').map(Number).includes(m)) s.hidden=true; });
  function sort(){
    let c=root.dataset.city; if(!CN[c]) c='';            // «Вся Грузия» – порядок редакции
    $$('.sk-sort').forEach(box=>{
      const kids=[...box.children];
      const key=el=>{ if(el.dataset.c) return el.dataset.c===c?0:1; const v=c&&el.getAttribute('data-km-'+c); return (el.dataset.closed?1e7:0)+(v===null||v===''||v===undefined||v===false?1e6:+v); };
      kids.slice().sort((a,b)=>key(a)-key(b)).forEach(k=>box.appendChild(k));
      $$('[data-kmtext]',box).forEach(t=>{ const v=c&&t.parentNode.getAttribute('data-km-'+c); t.textContent=v?v+' км от '+CN[c]:''; });
      $$('.sk-d',box).forEach(d=>d.classList.toggle('near',d.dataset.c===c));
    });
  }
  const note=()=>{ let c=root.dataset.city; $$('[data-sortnote]').forEach(n=>n.textContent=CN[c]?'Курорты отсортированы по расстоянию от '+CN[c]+'.':'Курорты – в порядке редакции.'); };
  sort(); note(); new MutationObserver(()=>{sort();note();}).observe(root,{attributes:true,attributeFilter:['data-city']});
})();

// ===== v0.9: афиша Nagazi Life – 4 события текущего города =====
(function(){
  const root=document.documentElement, NAMES={batumi:'Батуми',tbilisi:'Тбилиси',kutaisi:'Кутаиси'}, PREP={batumi:'Батуми',tbilisi:'Тбилиси',kutaisi:'Кутаиси'};
  document.querySelectorAll('.lf').forEach(sec=>{
    const box=sec.querySelector('.lf-list'), N=+box.dataset.limit||4, rows=[...box.querySelectorAll('.lf-e')], ttl=sec.querySelector('.lf-city');
    function show(){
      const c=NAMES[root.dataset.city]?root.dataset.city:'';
      let pick=c?rows.filter(a=>a.dataset.lc===c):rows.filter(a=>a.dataset.lc==='all');
      if(!c&&!pick.length){ // «Вся Грузия»: по кругу из каждого города
        const mx=Math.max(0,...rows.map(a=>+a.dataset.i));
        for(let i=0;i<=mx&&pick.length<N;i++) rows.filter(a=>+a.dataset.i===i).forEach(a=>{ if(pick.length<N) pick.push(a); });
      }
      pick=pick.slice(0,N); rows.forEach(a=>a.hidden=!pick.includes(a)); pick.forEach(a=>box.appendChild(a));
      sec.querySelectorAll('.lf-d small').forEach(s=>s.hidden=!!c);
      sec.querySelectorAll('.lf-cityl').forEach(l=>l.hidden=l.dataset.lc!==c);
      if(ttl) ttl.textContent=c?PREP[c]:'Грузии';
      sec.hidden=!pick.length;
    }
    show(); new MutationObserver(show).observe(root,{attributes:true,attributeFilter:['data-city']});
  });
  // кнопка «Бренды» в шапке: открытие по клику для тача
  document.querySelectorAll('.dd-br .dd-t').forEach(b=>b.addEventListener('click',()=>{ const m=b.nextElementSibling, o=m.style.display==='grid'; m.style.display=o?'':'grid'; b.setAttribute('aria-expanded',String(!o)); }));
})();

// ===== v1.4: журнальная сетка семьи сайтов – случайный или свежий набор по городу (без хранилищ браузера) =====
(function(){
  const root=document.documentElement, C=['batumi','tbilisi','kutaisi'];
  const grids=[...document.querySelectorAll('.mg-grid')]; if(!grids.length) return;
  const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  const tz=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tbilisi',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
  const now=new Date(), today=tz(now), yday=tz(new Date(now.getTime()-864e5));
  const shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const human=iso=>{ const [y,m,d]=iso.split('-'); return [new RegExp('\\b'+(+d)+' '+MON[+m-1]+'(?: '+y+')?'), d+'.'+m+'.'+y]; };
  const when=li=>{ const el=li.querySelector('[data-when]'); if(!el) return; if(el.dataset.orig==null) el.dataset.orig=el.textContent;
    let t=el.dataset.orig; const d=li.dataset.d||'';
    const w=d===today?'сегодня':d===yday?'вчера':''; if(w&&d){ const [re,dot]=human(d); t=t.replace(re,w).replace(dot,w); t=t.charAt(0).toUpperCase()+t.slice(1); }
    el.textContent=t; };
  // порядок выбора: сначала свежие (Today, Estate), потом случайные секции, «Выбор недели» – последним
  const rank=ul=>ul.dataset.mode==='fresh'?0:ul.classList.contains('mg-sel')?2:1;
  const order=grids.slice().sort((a,b)=>rank(a)-rank(b));
  const run=()=>{ const c=C.includes(root.dataset.city)?root.dataset.city:'';
    const usedK=new Set(), usedP=new Set([...document.querySelectorAll('.hm-hero [data-pk]')].map(x=>x.dataset.pk)); // каждая запись и каждое фото – не больше одного раза на странице
    order.forEach(ul=>{
      const li=[...ul.children], fresh=ul.dataset.mode==='fresh', per=+ul.dataset.per||0;
      const slots=(ul.dataset.slots||'').split(',').map(s=>s.split(':')).filter(s=>s[1]);
      const rk=t=>t==='xl'?0:t==='q'?1:2;
      slots.sort((a,b)=>rk(a[1])-rk(b[1])||a[0].localeCompare(b[0]));
      const own=li.filter(x=>!c||x.dataset.lc===c||x.dataset.lc==='all'), rest=li.filter(x=>!own.includes(x));
      const byDate=a=>a.sort((x,y)=>(y.dataset.d||'').localeCompare(x.dataset.d||''));
      const rr=a=>{ const by={}; shuffle(a.slice()).forEach(x=>(by[x.dataset.lc]=by[x.dataset.lc]||[]).push(x)); const ks=shuffle(Object.keys(by)), o=[]; let i=0;
        while(ks.some(k=>by[k].length)){ const k=ks[i%ks.length]; if(by[k].length) o.push(by[k].shift()); i++; } return o; };
      const lists=fresh?[byDate(own),byDate(rest)]:[rr(own),rr(rest)];
      const cnt={}, pick=[];
      slots.forEach(([L,t])=>{
        const free=y=>!usedK.has(y.dataset.key)&&!usedP.has(y.dataset.pk)&&(!per||(cnt[y.dataset.site]||0)<per), qn=y=>t!=='q'||y.dataset.qn==='1';
        let x; for(const L2 of lists){ x=L2.find(y=>free(y)&&qn(y))||L2.find(free); if(x) break; }
        if(x){ pick.push([x,L,t]); cnt[x.dataset.site]=(cnt[x.dataset.site]||0)+1; usedK.add(x.dataset.key); usedP.add(x.dataset.pk); } });
      const flow=pick.length<slots.length; ul.toggleAttribute('data-flow',flow);
      li.forEach(x=>{ x.hidden=true; x.classList.remove('mc-w'); });
      pick.sort((a,b)=>(a[2]==='xl'?0:1)-(b[2]==='xl'?0:1)||a[1].localeCompare(b[1]));
      pick.forEach(([x,L,t])=>{ x.hidden=false; x.className='mc s-'+t; x.style.gridArea=flow?'':L; ul.appendChild(x); when(x); });
      // на телефоне: одиночная карточка в последнем ряду растягивается на две колонки
      const half=pick.filter(p=>!['xl','h','t'].includes(p[2])); if(half.length%2) half[half.length-1][0].classList.add('mc-w');
      li.filter(x=>x.hidden).forEach(x=>ul.appendChild(x));
    }); };
  run(); new MutationObserver(run).observe(root,{attributes:true,attributeFilter:['data-city']});
})();
