document.querySelectorAll('.bg').forEach(b=>b.addEventListener('click',()=>{const m=document.querySelector('.mnv');m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));}));
const ab=new URLSearchParams(location.search).get('about');document.querySelectorAll('select[name=about]').forEach(x=>{if(ab&&x.querySelector('option[value="'+ab+'"]'))x.value=ab;});
document.querySelectorAll('form[data-demo]').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const o=f.querySelector('.ok');if(o)o.hidden=false;}));
