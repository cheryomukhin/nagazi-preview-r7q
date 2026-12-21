(function(){
  if(!window.L||!document.getElementById('map'))return;
  const D=[
    {n:'Старый город',c:[41.6505,41.6375]},
    {n:'Новый бульвар',c:[41.6235,41.6005]},
    {n:'Химшиашвили',c:[41.6290,41.6100]},
    {n:'Махинджаури',c:[41.6730,41.6990]},
    {n:'Чакви',c:[41.7230,41.7330]}];
  const P=[{n:'Абашидзе, 56 · $165 000',c:[41.6475,41.6328],s:1},{n:'Aisi · $160 000',c:[41.6212,41.5947],s:1},{n:'Batumi Palace · $150 000',c:[41.6297,41.6094],s:0},{n:'Kobaladze 8a · $75 000',c:[41.6288,41.6073],s:0},{n:'Modern Residence · $95 000',c:[41.643,41.639],s:0}];
  const map=L.map('map',{scrollWheelZoom:false}).setView([41.645,41.63],13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:19}).addTo(map);
  const paw='<svg viewBox="0 0 24 24" width="14" height="14" fill="#fff"><ellipse cx="12" cy="16.2" rx="5.2" ry="4.4"/><ellipse cx="5.6" cy="10.4" rx="2.1" ry="2.7"/><ellipse cx="9.7" cy="6.4" rx="2.1" ry="2.8"/><ellipse cx="14.3" cy="6.4" rx="2.1" ry="2.8"/><ellipse cx="18.4" cy="10.4" rx="2.1" ry="2.7"/></svg>';
  P.forEach(p=>{const ic=L.divIcon({className:'',html:`<div style="width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:${p.s?'#A8322B':'#1D4F5C'};border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)">${p.s?paw:''}</div>`,iconSize:[28,28],iconAnchor:[14,14]});L.marker(p.c,{icon:ic}).addTo(map).bindPopup(p.n+(p.s?' · Select':''));});
  const circles=D.map(d=>L.circle(d.c,{radius:700,color:'#1E1B18',weight:1,fillColor:'#E39A3B',fillOpacity:.12}).addTo(map).bindTooltip(d.n));
  map.fitBounds(L.latLngBounds(D.map(d=>d.c)).pad(.15));
  document.querySelectorAll('.dist').forEach(el=>el.addEventListener('click',()=>{
    map.fitBounds(L.latLngBounds(D.map(d=>d.c)).pad(.15));
  document.querySelectorAll('.dist').forEach(x=>x.classList.remove('on'));el.classList.add('on');
    const d=D[+el.dataset.i];map.flyTo(d.c,14,{duration:.6});circles[+el.dataset.i].openTooltip();
  }));
})();
