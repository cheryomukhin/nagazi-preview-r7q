function NDpub(n,p){n=+n;var a=n%10,b=n%100;if(p)return n+' '+(a==1&&b!=11?'публикации':'публикациях');return n+' '+(a==1&&b!=11?'публикация':(a>=2&&a<=4&&(b<12||b>14))?'публикации':'публикаций');}
// Nagazi Daily v0.8: эго-граф и сеть связей (d3-force).
// Сплошная линия – совместное упоминание в материалах, пунктир – членство в партии или органе.
(function(){
  if(!window.d3||!window.NDgraph) return;
  var SYM={org:'О',law:'§',party:'П'}, TN={org:'Орган',law:'Закон',party:'Партия'};
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function ini(n){return String(n||'').replace(/[«»()]/g,' ').split(/\s+/).filter(Boolean).slice(0,2).map(function(w){return w[0];}).join('').toUpperCase();}
  function short(s,n){ s=String(s); return s.length>n? s.slice(0,n-1)+'…' : s; }
  function dd(s){return s.split('-').reverse().join('.');}
  function mats(G,days){ if(!days) return G.materials; var t=new Date(G.generated).getTime()-days*864e5; return G.materials.filter(function(m){return new Date(m.date).getTime()>=t;}); }
  function key(a,b){return a<b?a+'|'+b:b+'|'+a;}
  function av(n){return n.img?'<img class="av" src="'+n.img+'" alt="" width="36" height="36" loading="lazy">':'<span class="av0 av">'+esc(n.t==='person'?ini(n.label):SYM[n.t]||'')+'</span>';}
  var mob=function(){return innerWidth<560;};

  // связи по фильтрам: co – совместные материалы (с id), mem – членство
  function pairs(G,ms,ok){
    var P={};
    ms.forEach(function(m){ var e=m.e.filter(function(x){return G.by[x]&&ok(G.by[x]);});
      for(var a=0;a<e.length;a++)for(var b=a+1;b<e.length;b++){var k=key(e[a],e[b]);(P[k]=P[k]||{s:e[a]<e[b]?e[a]:e[b],t:e[a]<e[b]?e[b]:e[a],m:[],mem:false}).m.push(m.id);} });
    G.links.forEach(function(l){ if(l.k!=='member') return; var A=G.by[l.s],B=G.by[l.t]; if(!A||!B||!ok(A)||!ok(B)) return;
      var k=key(l.s,l.t); var e=(P[k]=P[k]||{s:l.s<l.t?l.s:l.t,t:l.s<l.t?l.t:l.s,m:[],mem:false}); e.mem=true; if(l.r) e.role=l.r; });
    return P;
  }
  function edgeText(G,l){
    var a=G.by[l.s||l.source.id],b=G.by[l.t||l.target.id], ms=(l.m||[]).map(function(i){return G.mat[i];}).filter(Boolean);
    var h='<b>'+esc(a.label)+' – '+esc(b.label)+'</b>';
    if(l.mem&&l.role) h+='<p class="small" style="margin:4px 0">Инициатор или ответственный: '+esc(l.role)+'. <a href="'+(a.t==='law'?a.href:b.href)+'">Страница закона</a></p>'; else if(l.mem) h+='<p class="small" style="margin:4px 0">Членство: '+esc(a.t==='person'?a.label:b.label)+' входит в '+esc(a.t==='person'?b.label:a.label)+'.</p>';
    h+=ms.length?'<p class="small muted" style="margin:4px 0 0">Общие материалы: '+ms.length+'</p><ul class="small">'+ms.map(function(m){return '<li><a href="'+m.href+'">'+esc(m.title)+'</a> · '+dd(m.date)+' · <span class="ex">пример</span></li>';}).join('')+'</ul>':'<p class="small muted" style="margin:4px 0 0">Совместных материалов нет.</p>';
    return h;
  }

  function draw(el,G,nodes,links,opt){
    var W=el.clientWidth||600,H=el.clientHeight||440, sm=W<520;
    el.innerHTML='';
    if(!nodes.length||(opt.center&&nodes.length<2)){ el.innerHTML='<div class="empty">Нет связей за выбранный период</div>'; el.classList.add('is-empty'); return null; }
    el.classList.remove('is-empty');
    var svg=d3.select(el).append('svg').attr('viewBox',[0,0,W,H]).attr('role','img').attr('aria-label','Граф связей');
    var defs=svg.append('defs'), g=svg.append('g');
    if(opt.zoom) svg.call(d3.zoom().scaleExtent([.4,3]).on('zoom',function(e){g.attr('transform',e.transform);}));
    var maxw=d3.max(links,function(l){return l.w;})||1;
    var lk=g.append('g').selectAll('line').data(links).join('line')
      .attr('class',function(l){var a=l.source.id||l.source,b=l.target.id||l.target;return 'lk'+(l.m.length?'':' mem')+(opt.center&&a!==opt.center&&b!==opt.center?' lk2':'');})
      .attr('stroke-width',function(l){return l.m.length?1+4*l.w/maxw:1.5;});
    lk.append('title').text(function(l){return (l.m.length?'вместе в '+NDpub(l.m.length,1):'')+(l.mem?(l.m.length?' · ':'')+(l.role?'инициатор или ответственный':'членство'):'');});
    // широкая невидимая зона нажатия для рёбер
    var hit=g.append('g').selectAll('line').data(links).join('line').attr('stroke','transparent').attr('stroke-width',12).style('cursor','pointer');
    var top={}; if(opt.labels) opt.labels.forEach(function(i){top[i]=1;});
    var nd=g.append('g').selectAll('g').data(nodes).join('g').attr('class',function(n){return 'nd'+(n.id===opt.center?' c':'')+(n.id===opt.hl?' hl':'');}).attr('tabindex',0).attr('role','button').attr('aria-label',function(n){return n.label;});
    nd.each(function(n){
      var s=d3.select(this), r=n.r, cid='c'+Math.random().toString(36).slice(2);
      s.append('circle').attr('class','ring').attr('r',r+2);
      if(n.img){ defs.append('clipPath').attr('id',cid).append('circle').attr('r',r);
        s.append('image').attr('href',n.img).attr('x',-r).attr('y',-r*1.12).attr('width',r*2).attr('height',r*2.5).attr('preserveAspectRatio','xMidYMin slice').attr('clip-path','url(#'+cid+')'); }
      else s.append('text').attr('text-anchor','middle').attr('dy','.35em').attr('style','font:600 '+Math.round(r*.8)+'px Literata,serif;fill:var(--link)').text(n.t==='person'?ini(n.label):SYM[n.t]||'•');
      var shw=opt.labels?(n.id===opt.center||top[n.id]||(!opt.center&&n.t==='party')):(r>=(sm?20:15.4)||n.id===opt.hl);
      s.append('text').attr('class','lbl'+(shw?'':' hid')).attr('text-anchor','middle').attr('y',r+14).text(short(n.label,sm?16:24));
    });
    nd.append('title').text(function(n){return n.label+(n.pos?' – '+n.pos:'')+(n.w?' · вместе в '+NDpub(n.w,1):(n.mem?' · членство':''));});
    var sim=d3.forceSimulation(nodes)
      .force('link',d3.forceLink(links).id(function(n){return n.id;}).distance(function(l){return (opt.center?(sm?90:130):70)-Math.min(30,l.w*6);}).strength(function(l){var c=opt.center; if(!c) return .5; var a=l.source.id||l.source,b=l.target.id||l.target; return (a===c||b===c)?.15:.02;}))
      .force('charge',d3.forceManyBody().strength(opt.center?-420:-260))
      .force('collide',d3.forceCollide().radius(function(n){return n.r+(sm?10:16);}))
      .force('x',d3.forceX(W/2).strength(opt.center?.01:.06)).force('y',d3.forceY(H/2).strength(opt.center?.015:.08));
    if(opt.center){ sim.force('radial',d3.forceRadial(function(n){return n.id===opt.center?0:Math.min(W,H)*(sm?.36:.38);},W/2,H/2).strength(.9));
      nodes.forEach(function(n){ if(n.id===opt.center){n.fx=W/2;n.fy=H/2;} }); }
    var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    sim.on('tick',function(){
      var px=opt.pad||4; nodes.forEach(function(n){ n.x=Math.max(n.r+px,Math.min(W-n.r-px,n.x)); n.y=Math.max(n.r+4,Math.min(H-n.r-18,n.y)); });
      [lk,hit].forEach(function(s){s.attr('x1',function(l){return l.source.x;}).attr('y1',function(l){return l.source.y;}).attr('x2',function(l){return l.target.x;}).attr('y2',function(l){return l.target.y;});});
      nd.attr('transform',function(n){return 'translate('+n.x+','+n.y+')';});
    });
    if(still){ sim.stop(); for(var it=0;it<300;it++) sim.tick(); sim.on('tick')(); }
    nd.call(d3.drag().on('start',function(e,n){if(!e.active)sim.alphaTarget(.2).restart();n.fx=n.x;n.fy=n.y;}).on('drag',function(e,n){n.fx=e.x;n.fy=e.y;}).on('end',function(e,n){if(!e.active)sim.alphaTarget(0);if(n.id!==opt.center){n.fx=null;n.fy=null;}}));
    nd.on('click',function(e,n){opt.onclick&&opt.onclick(n);if(n.t==='person'&&window.NDpop&&!(opt.center&&n.id===opt.center))window.NDpop(n.id,this);}).on('keydown',function(e,n){if(e.key==='Enter')opt.onclick&&opt.onclick(n);});
    hit.on('click',function(e,l){ lk.classed('sel',function(x){return x===l;}); opt.onedge&&opt.onedge(l); });
    return {nd:nd,lk:lk,sim:sim};
  }

  function ego(G,center,days,types,K){
    var ms=mats(G,days), P=pairs(G,ms,function(n){return n.id===center||types[n.t];}), nb={};
    Object.keys(P).forEach(function(k){var l=P[k]; if(l.s===center) nb[l.t]=l; else if(l.t===center) nb[l.s]=l;});
    var ids=Object.keys(nb).sort(function(a,b){return (nb[b].m.length-nb[a].m.length)||((nb[b].mem?1:0)-(nb[a].mem?1:0));}).slice(0,K);
    var set={}; ids.forEach(function(i){set[i]=1;});
    var nodes=[Object.assign({},G.by[center],{r:32})].concat(ids.map(function(i){var w=nb[i].m.length;return Object.assign({},G.by[i],{w:w,mem:nb[i].mem,r:14+Math.min(5,w)*2.4});}));
    var links=ids.map(function(i){var l=nb[i];return {source:center,target:i,s:center,t:i,w:Math.max(1,l.m.length),m:l.m,mem:l.mem};});
    Object.keys(P).forEach(function(k){var l=P[k]; if(set[l.s]&&set[l.t]&&l.m.length) links.push({source:l.s,target:l.t,s:l.s,t:l.t,w:l.m.length*.6,m:l.m,mem:l.mem});});
    return {nodes:nodes,links:links,ids:ids,labels:ids.filter(function(i){return nb[i].m.length;}).slice(0,6)};
  }
  function ctl(root){ var st={days:0,types:{}}; root.querySelectorAll('[data-typ] button').forEach(function(b){st.types[b.dataset.v]=b.getAttribute('aria-pressed')==='true';}); return st; }
  function wire(root,st,cb){
    root.querySelectorAll('[data-per] button').forEach(function(b){b.addEventListener('click',function(){root.querySelectorAll('[data-per] button').forEach(function(x){x.setAttribute('aria-pressed','false');});b.setAttribute('aria-pressed','true');st.days=+b.dataset.v;cb();});});
    root.querySelectorAll('[data-typ] button').forEach(function(b){b.addEventListener('click',function(){var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));st.types[b.dataset.v]=on;cb();});});
  }
  function mobToggle(el,btn,onshow){
    // на узком экране по умолчанию – список, граф по кнопке
    if(!mob()){ return true; }
    btn.hidden=false; el.hidden=true;
    btn.addEventListener('click',function(){ var show=el.hidden; el.hidden=!show; btn.textContent=show?'Скрыть граф':'Показать граф'; if(show) onshow(); });
    return false;
  }

  NDgraph().then(function(G){
    G.mat={}; G.materials.forEach(function(m){G.mat[m.id]=m;});
    // эго-граф на карточке
    document.querySelectorAll('[data-ego]').forEach(function(el){
      var wrap=el.closest('.ego-wrap'), st=ctl(wrap), center=el.dataset.ego, home=center, info=wrap.querySelector('.edgeinfo');
      var cap=document.createElement('p'); cap.className='xs muted'; wrap.appendChild(cap);
      function render(){ if(info) info.innerHTML=''; if(el.hidden) return; var E=ego(G,center,st.days,st.types,el.clientWidth<520?7:14);
        draw(el,G,E.nodes,E.links,{center:center,labels:E.labels,onclick:function(n){ if(n.id===center){ location.href=n.href; } else { center=n.id; if(info) info.innerHTML=''; render(); } },onedge:function(l){ if(info) info.innerHTML=edgeText(G,l); }});
        var c=G.by[center];
        cap.innerHTML='В центре: <b>'+esc(c.label)+'</b> · связей: '+E.ids.length+' · нажмите на линию, чтобы увидеть общие материалы, на узел – чтобы перестроить граф'+(center!==home?' · <a href="#" data-back>вернуться</a>':'');
        var bk=cap.querySelector('[data-back]'); if(bk) bk.addEventListener('click',function(e){e.preventDefault();center=home;render();});
      }
      wire(wrap,st,render);
      var btn=wrap.querySelector('.egobtn');
      if(btn) { if(mobToggle(el,btn,render)) render(); else cap.textContent='Список связей – ниже. Граф открывается по кнопке.'; } else render();
      var rt,lw=innerWidth; addEventListener('resize',function(){ if(innerWidth===lw) return; lw=innerWidth; clearTimeout(rt);rt=setTimeout(render,250);});
    });

    // общая сеть
    var net=document.querySelector('[data-net]');
    if(net){
      var root=document.querySelector('.net'), st=ctl(root), body='all', hl=location.hash?decodeURIComponent(location.hash.slice(1)):'', hash0=hl, info=document.getElementById('netinfo'), D=null, cur=null;
      var tools=document.createElement('div'); tools.className='nettools';
      tools.innerHTML='<button class="btn o egobtn" type="button" hidden>Показать граф</button><div class="glegend"><span><i class="lg co"></i>совместное упоминание</span><span><i class="lg mem"></i>членство в партии или органе; инициатор или ответственный по закону</span></div>';
      var ng=net.closest('.netg')||net; ng.parentNode.insertBefore(tools,ng);
      var list=document.createElement('ol'); list.className='netlist'; list.hidden=true; ng.parentNode.insertBefore(list,ng.nextSibling);
      var lh=document.createElement('h3'); lh.className='netlh'; lh.hidden=true; lh.textContent='Самые частые связи'; list.parentNode.insertBefore(lh,list);
      var btn=tools.querySelector('.egobtn'), only='';
      // «Показать политиков моего города»: кнопку открывает site.js при ?city=
      var myc='', mcb=document.querySelector('[data-mycity-btn]');
      if(mcb) mcb.addEventListener('click',function(){ var on=mcb.getAttribute('aria-pressed')!=='true'; mcb.setAttribute('aria-pressed',String(on)); myc=on?(window.NDcity||''):''; hl=''; render(); });
      root.querySelectorAll('[data-bodyf] button').forEach(function(b){b.addEventListener('click',function(){root.querySelectorAll('[data-bodyf] button').forEach(function(x){x.setAttribute('aria-pressed','false');});b.setAttribute('aria-pressed','true');body=b.dataset.v;render();});});
      function show(n){
        var ms=mats(G,st.days).filter(function(m){return m.e.indexOf(n.id)>-1;}), co={};
        ms.forEach(function(m){m.e.forEach(function(e){if(e!==n.id&&G.by[e])co[e]=(co[e]||0)+1;});});
        var top=Object.keys(co).sort(function(a,b){return co[b]-co[a];}).slice(0,6);
        var per=st.days?'за '+st.days+' дней':'за всё время';
        info.innerHTML='<div class="pt" style="display:flex;gap:10px;align-items:center">'+av(n)+'<div><b style="font:600 18px/1.25 Literata,serif">'+esc(n.label)+'</b><p class="small muted" style="margin:2px 0 0">'+esc(n.pos||TN[n.t]||'')+'</p></div></div><p class="small" style="margin:8px 0"><a href="'+n.href+'">'+(n.t==='person'?'Карточка':'Страница')+'</a>'+(n.t==='person'?' · <a href="./tag.html?id='+encodeURIComponent(n.id)+'">все материалы</a>':'')+'</p>'+
          '<h4 class="kick" style="margin:10px 0 4px">Ключевые материалы '+per+'</h4>'+(ms.length?'<ul class="small">'+ms.slice(0,5).map(function(m){return '<li><a href="'+m.href+'">'+esc(m.title)+'</a> · '+dd(m.date)+'</li>';}).join('')+'</ul>':'<p class="small muted">Нет материалов '+per+'.</p>')+
          (top.length?'<h4 class="kick" style="margin:10px 0 4px">Вместе с</h4><ul class="small">'+top.map(function(e){return '<li>'+esc(G.by[e].label)+' – '+NDpub(co[e])+'</li>';}).join('')+'</ul>':'');
      }
      function select(n,src){ hl=n.id; show(n); if(cur) cur.nd.classed('hl',function(x){return x.id===hl;}); if(mob()&&D){ only=n.id; renderList(); if(src==='find') info.scrollIntoView({block:'start'}); } }
      function build(){
        var ok=function(n){return st.types[n.t]&&(n.t!=='person'||body==='all'||n.body===body)&&(!myc||n.t!=='person'||(n.city||[]).indexOf(myc)>-1);};
        var P=pairs(G,mats(G,st.days),ok), cnt={};
        var links=Object.keys(P).map(function(k){var l=P[k]; cnt[l.s]=(cnt[l.s]||0)+l.m.length; cnt[l.t]=(cnt[l.t]||0)+l.m.length; return {source:l.s,target:l.t,s:l.s,t:l.t,w:Math.max(1,l.m.length),m:l.m,mem:l.mem};});
        var nodes=Object.keys(cnt).map(function(i){return Object.assign({},G.by[i],{c:cnt[i],r:9+Math.min(10,cnt[i])*1.6});});
        var top=nodes.slice().sort(function(a,b){return b.c-a.c;});
        return {nodes:nodes,links:links,top:top.slice(0,innerWidth<900?6:10).map(function(n){return n.id;}),first:top[0]};
      }
      function renderList(){
        lh.hidden=false; lh.textContent=only?'Связи: '+G.by[only].label:'Самые частые связи';
        var L=D.links.filter(function(l){return l.m.length&&(!only||l.s===only||l.t===only);}).sort(function(a,b){return b.m.length-a.m.length;}).slice(0,25);
        list.innerHTML=L.map(function(l){var a=G.by[l.s],b=G.by[l.t];return '<li>'+av(a)+av(b)+'<span><b>'+esc(a.label)+' – '+esc(b.label)+'</b><small>вместе в '+NDpub(l.m.length,1)+(l.mem?' · членство':'')+' · <a href="#" data-e="'+esc(l.s+'|'+l.t)+'">общие материалы</a></small></span></li>';}).join('')||'<li class="muted">Нет связей за выбранный период.</li>';
        list.querySelectorAll('[data-e]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var p=a.dataset.e.split('|'),l=D.links.find(function(x){return x.s===p[0]&&x.t===p[1];});info.innerHTML=edgeText(G,l);info.scrollIntoView({block:'nearest'});});});
      }
      function render(){
        D=build(); if(!hl&&D.first) hl=D.first.id;
        if(mob()) { list.hidden=false; renderList(); }
        if(!net.hidden) cur=draw(net,G,D.nodes,D.links,{zoom:true,hl:hl,pad:56,labels:D.top.concat(hl?[hl]:[]),onclick:select,onedge:function(l){info.innerHTML=edgeText(G,l);}});
        if(hl&&G.by[hl]) show(G.by[hl]); else info.innerHTML='<p class="small muted">Выберите узел или линию в графе.</p>';
      }
      if(mob()){ net.hidden=true; btn.hidden=false; btn.addEventListener('click',function(){ net.hidden=!net.hidden; btn.textContent=net.hidden?'Показать граф':'Скрыть граф'; if(!net.hidden) cur=draw(net,G,D.nodes,D.links,{zoom:true,hl:hl,pad:56,labels:D.top.concat(hl?[hl]:[]),onclick:select,onedge:function(l){info.innerHTML=edgeText(G,l);}}); }); }
      var q=document.getElementById('nq');
      q.addEventListener('change',find); q.addEventListener('keydown',function(e){if(e.key==='Enter')find();});
      function find(){ var s=q.value.trim().toLowerCase(); if(!s) return; var n=G.nodes.find(function(x){return x.label.toLowerCase().indexOf(s)>-1;}); if(n){ select(n,'find'); } }
      // переход со страницы органа, партии или закона: включить нужный тип узлов
      if(hl&&G.by[hl]&&!st.types[G.by[hl].t]){ var tb=root.querySelector('[data-typ] button[data-v="'+G.by[hl].t+'"]'); if(tb){ tb.setAttribute('aria-pressed','true'); st.types[G.by[hl].t]=true; } }
      wire(root,st,render); render();
      if(hash0&&G.by[hash0]&&mob()){ only=hash0; renderList(); }
    }
  });
})();
