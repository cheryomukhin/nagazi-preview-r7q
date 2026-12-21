// Лента Nagazi: агрегатор с источниками. Объекты: Korter, 23.11.2026.
(function(){
const TODAY=new Date('2026-12-19');
const SRC={korter:'Korter',ss:'ss.ge',myhome:'myhome.ge',tg:'Telegram'};
const SRCURL={korter:'https://korter.ge',ss:'https://home.ss.ge',myhome:'https://www.myhome.ge',tg:'https://t.me'};
// k: rent|sale|new; goal: live|invest; sel: причина Select или null
const D=[
{id:1,k:'rent',img:'rent-1-1',t:'Студия у моря в BI Residence',d:'Новый бульвар',a:34,fl:'10/18',p:350,cur:'mo',src:[['korter','https://korter.ge/en/apartments-for-rent-batumi/bi-residence/1061795','2026-12-15'],['ss',null,'2026-12-14'],['tg',null,'2026-12-16']],sel:'На год · можно с питомцем · хозяин отвечает в течение дня',seld:'17.12.2026',goal:'live'},
{id:2,k:'rent',img:'rent-2-1',t:'Отдельная спальня и закаты в Dream View',d:'Новый бульвар',a:52,fl:'4/8',p:600,cur:'mo',src:[['korter','https://korter.ge/en/apartments-for-rent-batumi/dream-view/1068917','2026-12-10'],['myhome',null,'2026-12-11']],sel:'Фиксированная цена на год, фото совпадают с квартирой',seld:'12.12.2026',goal:'live'},
{id:3,k:'rent',img:'rent-4-1',t:'Просторная студия в Marina Club',d:'Новый бульвар',a:40,fl:'3/16',p:400,cur:'mo',src:[['korter','https://korter.ge/en/apartments-for-rent-batumi/marina-club/913434','2026-11-02']],goal:'live'},
{id:4,k:'rent',img:'rent-6-1',t:'Две спальни и домашний кинотеатр, BlueSky Tower',d:'Новый бульвар',a:70,fl:'18/36',p:1400,cur:'mo',src:[['korter','https://korter.ge/en/apartments-for-rent-batumi/bluesky-tower/1037087','2026-12-08'],['ss',null,'2026-12-09'],['myhome',null,'2026-12-09']],sel:'Долгосрочно, питомцы разрешены, цена ниже медианы дома',seld:'10.12.2026',goal:'live'},
{id:5,k:'rent',img:'walk-oldtown',t:'Две спальни и веранда в Старом Батуми',d:'Старый город',a:82,fl:'3/3',p:800,cur:'mo',src:[['korter','https://korter.ge/en/apartments-for-rent-batumi/1070880','2026-12-01']],goal:'live'},
{id:6,k:'sale',img:'resale-4-1',t:'Три комнаты на 23 этаже, Aisi',d:'Химшиашвили',a:75,fl:'23/24',p:160000,src:[['korter','https://korter.ge/en/apartments-for-sale-batumi/aisi/1068072','2026-12-05'],['ss',null,'2026-12-06']],sel:'Новый ремонт, без жильцов, выписка из реестра чистая',seld:'09.12.2026',goal:'live'},
{id:7,k:'sale',img:'resale-5-1',t:'Три комнаты с видом на море и горы, Batumi Palace',d:'Новый бульвар',a:68,fl:'18/25',p:150000,src:[['korter','https://korter.ge/en/apartments-for-sale-batumi/batumi-palace/1020582','2026-12-12']],goal:'invest'},
{id:8,k:'sale',img:'resale-1-1',t:'Дуплекс у исторического центра',d:'Старый город',a:78.3,fl:'6/6',p:118000,src:[['korter','https://korter.ge/en/apartments-for-sale-batumi/813314','2026-10-28'],['myhome',null,'2026-10-30']],goal:'live'},
{id:9,k:'new',img:'new-4-1',t:'ЖК Marina Club · Elt Building',d:'Новый бульвар',a:'35,6–74',fl:'сдан',p:85450,from:1,src:[['korter','https://korter.ge/en/marina-club-batumi','2026-11-23']],sel:'Сдан, доходность посуточной аренды подтверждена отчётом УК',seld:'23.11.2026',goal:'invest',href:'./zhk-marina-club.html'},
{id:10,k:'new',img:'new-1-1',t:'Alliance Centropolis',d:'Центр',a:'31,9–113,3',fl:'сдача 2028–2029',p:null,src:[['korter','https://korter.ge/en/alliance-centropolis-batumi','2026-11-23'],['tg',null,'2026-12-02']],sel:'Крупный застройщик, 50 м до моря, рассрочка без банка',seld:'02.12.2026',goal:'invest'},
{id:11,k:'new',img:'new-2-1',t:'OXY Residence',d:'Химшиашвили',a:'30,4–86,5',fl:'сдача II кв. 2028',p:44080,from:1,src:[['korter','https://korter.ge/en/oxy-residence-batumi','2026-11-23']],goal:'invest'},
{id:12,k:'new',img:'new-3-1',t:'Rogantini Swiss Village',d:'Чакви',a:'от 30',fl:'сдача IV кв. 2027',p:null,src:[['korter','https://korter.ge/en/rogantini-swiss-village-chakvi','2026-11-10']],goal:'invest'},
];
const fmt=n=>n.toLocaleString('ru-RU').replace(/\u00a0/g,'\u202f');
const age=s=>Math.round((TODAY-new Date(s))/864e5);
const ago=n=>n===0?'сегодня':n===1?'вчера':n<5?n+' дня назад':n+' дн. назад';
const PAW=document.querySelector('#pawtpl').innerHTML;
const saved=new Set(); // в рабочей версии – в аккаунте
const SEC=document.getElementById('lenta').dataset.k;
const st={k:SEC,goal:'all',d:'all',src:'all',max:0,only:false,stale:false,sort:'fresh'};
const grid=document.getElementById('lenta'), cnt=document.getElementById('cnt'), empty=document.getElementById('empty');
const MED=4499/2.5851; // средняя цена м² в центре, Numbeo 16.12.2026, в $
function ppm(x){ if(x.k!=='sale'||!x.p||typeof x.a!=='number') return ''; const m=x.p/x.a, d=Math.round((m-MED)/MED*100);
  return `<div class="ppm"><span>$${fmt(Math.round(m))} за м²</span><b class="${d>10?'hi':d<-5?'lo':'mid'}">${d>0?'+':d<0?'–':''}${Math.abs(d)}% к средней по центру</b></div>`; }
function card(x){
  const fresh=Math.min(...x.src.map(s=>age(s[2]))), stale=fresh>30;
  const main=x.src[0], n=x.src.length;
  const price=x.p==null?'Цена по запросу':(x.from?'от ':'')+'$'+fmt(x.p)+(x.cur==='mo'?' <small>/ мес</small>':'');
  const kind={rent:'Аренда',sale:'Вторичка',new:'Новостройка'}[x.k];
  const others=x.src.slice(1).map(s=>`<a href="${s[1]||SRCURL[s[0]]}" target="_blank" rel="noopener nofollow">${SRC[s[0]]}</a>`).join(', ');
  return `<article class="lc${x.sel?' is-select':''}${stale?' is-stale':''}">
<div class="ph"><img src="./img/${x.img}.webp" alt="${x.t}" loading="lazy">${x.sel?`<span class="sel">${PAW}Select</span>`:''}<span class="kind">${kind}</span>
<button class="save${saved.has(x.id)?' on':''}" data-id="${x.id}" aria-pressed="${saved.has(x.id)}" aria-label="Сохранить"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button></div>
<div class="bd"><div class="price num">${price}</div>
<div class="t">${x.href?`<a href="${x.href}">${x.t}</a>`:x.t}</div>
<div class="meta">${x.d} · ${x.a} м² · ${x.fl}</div>${ppm(x)}
${x.sel?`<div class="why">${PAW}<span>${x.sel}<br><small>Проверено на месте ${x.seld} · ${x.k==='rent'?'хозяин, цена, фото':x.k==='sale'?'реестр, цена, состояние':'разрешение, стадия, застройщик'}</small></span></div>`:''}
<div class="srcrow"><span class="fresh${stale?' old':''}">${stale?'Не обновлялось '+fresh+' дн.':'Обновлено '+ago(fresh)}</span>${n>1?`<span class="dup" title="Склеено из ${n} объявлений">на ${n} площадках</span>`:''}</div>
<div class="acts"><a class="btn btn-line sm" href="${main[1]||SRCURL[main[0]]}" target="_blank" rel="noopener nofollow">Открыть на ${SRC[main[0]]} ↗</a>
<button class="rep" data-id="${x.id}" aria-label="Пожаловаться на объявление" title="Пожаловаться"><svg viewBox="0 0 24 24"><path d="M5 21V4m0 0h11l-2 4 2 4H5"/></svg></button></div>
${n>1?`<p class="also xs muted">Также: ${others}</p>`:''}
</div></article>`;
}
function render(){
  let L=D.filter(x=>x.k===st.k&&(st.goal==='all'||x.goal===st.goal)&&(st.d==='all'||x.d===st.d)&&(st.src==='all'||x.src.some(s=>s[0]===st.src))&&(!st.only||x.sel)&&(!st.max||(x.p&&x.p<=st.max))&&(st.stale||Math.min(...x.src.map(s=>age(s[2])))<=30));
  L.sort((a,b)=>st.sort==='cheap'?((a.p??1e9)-(b.p??1e9)):st.sort==='select'?((b.sel?1:0)-(a.sel?1:0)):(Math.min(...a.src.map(s=>age(s[2])))-Math.min(...b.src.map(s=>age(s[2])))));
  grid.innerHTML=L.map(card).join('');
  const s=L.filter(x=>x.sel).length;
  cnt.innerHTML=`<b>${L.length}</b> ${L.length%10===1&&L.length!==11?'объявление':(L.length%10>=2&&L.length%10<=4&&(L.length<10||L.length>20))?'объявления':'объявлений'} · из них Select: <b>${s}</b>`;
  empty.hidden=L.length>0;
}
document.querySelectorAll('[data-st]').forEach(el=>el.addEventListener(el.type==='checkbox'?'change':el.tagName==='SELECT'?'change':'click',()=>{
  const key=el.dataset.st;
  if(el.type==='checkbox') st[key]=el.checked;
  else if(el.tagName==='SELECT') st[key]=key==='max'?+el.value:el.value;
  else { document.querySelectorAll(`[data-st="${key}"]`).forEach(b=>b.setAttribute('aria-selected','false')); el.setAttribute('aria-selected','true'); st[key]=el.dataset.v; }
  render();
}));
const rs=document.getElementById('reset'); if(rs) rs.addEventListener('click',()=>{location.reload()});
grid.addEventListener('click',e=>{
  const sv=e.target.closest('.save'); if(sv){const id=+sv.dataset.id; saved.has(id)?saved.delete(id):saved.add(id); sv.classList.toggle('on'); sv.setAttribute('aria-pressed',saved.has(id)); document.getElementById('savedN').textContent=saved.size; return;}
  const r=e.target.closest('.rep'); if(r){document.getElementById('repdlg').showModal();}
});
document.getElementById('savedN').textContent=saved.size;
render();
})();
