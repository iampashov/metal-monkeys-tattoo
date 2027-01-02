{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],T=window.T;
// menu
const nav=$('#nav'),menu=$('#menu'),setNav=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
menu.onclick=()=>setNav(!nav.classList.contains('open'));nav.onclick=()=>setNav(false);
// keep the section when switching language
$$('.lang a').forEach(a=>a.addEventListener('click',()=>{if(location.hash)a.href=a.href.split('#')[0]+location.hash}));
if($('.track')){
// gallery
const track=$('.track'),slides=$$('button',track),shown=()=>slides.filter(s=>!s.hidden),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const light=()=>{const w=innerWidth,m=w/2,a=shown().map(s=>[s,s.getBoundingClientRect()]);let best,bd=1e9;for(const[s,r]of a){const d=Math.abs(r.left+r.width/2-m);if(d<bd){bd=d;best=s}}for(const[s,r]of a)s.classList.toggle('on',s===best||(r.left<m+w*.22&&r.right>m-w*.22))};
let tick;track.addEventListener('scroll',()=>{cancelAnimationFrame(tick);tick=requestAnimationFrame(light)},{passive:true});addEventListener('resize',light);
$$('.arrows button').forEach(b=>b.onclick=()=>track.scrollBy({left:b.dataset.d*innerWidth*.6,behavior:calm?'auto':'smooth'}));
const filter=k=>{$$('.filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));slides.forEach(s=>s.hidden=k!=='all'&&!s.dataset.t.split(' ').includes(k));track.scrollLeft=0;light()};
$$('.filters button').forEach(b=>b.onclick=()=>filter(b.dataset.k));$$('[data-go]').forEach(a=>a.addEventListener('click',()=>filter(a.dataset.go)));
let down=null,moved=false;
track.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&e.button===0)down={x:e.clientX,l:track.scrollLeft}});
addEventListener('pointermove',e=>{if(!down)return;const d=e.clientX-down.x;if(Math.abs(d)>6){moved=true;track.classList.add('drag')}if(moved)track.scrollLeft=down.l-d});
addEventListener('pointerup',()=>{down=null;track.classList.remove('drag')});track.addEventListener('dragstart',e=>e.preventDefault());
// lightbox
const lb=$('.lb'),li=$('img',lb);let cur;
let set=shown;const show=s=>{cur=s;const i=$('img',s);li.src=s.dataset.full||i.getAttribute('src').replace('.webp','-l.webp');li.alt=i.alt;$('p',lb).textContent=i.alt;if(!lb.open)lb.showModal()};
const step=d=>{const a=set();show(a[(a.indexOf(cur)+d+a.length)%a.length])};
slides.forEach(s=>s.onclick=()=>{if(!moved){set=shown;show(s)}});const dn=$$('.done button');dn.forEach(s=>s.onclick=()=>{set=()=>dn;show(s)});$('.x',lb).onclick=()=>lb.close();$('.p',lb).onclick=()=>step(-1);$('.n',lb).onclick=()=>step(1);
lb.onclick=e=>{if(e.target===lb)lb.close()};lb.onkeydown=e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)};
lb.onclose=()=>{if(set===shown)cur?.scrollIntoView({block:'nearest',inline:'center'})};light();
if($(".loupe")){
// loupe: a mouse just hovers; on touch the lens is always visible and can be dragged
const lo=$('.loupe'),lens=$('.lens'),zi=new Image,Z=2.4;zi.alt='';zi.src=lo.dataset.full;lens.append(zi);
let bx,cx,cy,grab=null,raf=0;const touch=matchMedia('(hover:none)').matches;
const paint=()=>{raf=0;const h=lens.offsetWidth/2,b=lens.clientWidth/2;lens.style.transform=`translate3d(${cx-h}px,${cy-h}px,0)`;zi.style.transform=`translate3d(${b-cx*Z}px,${b-cy*Z}px,0)`};
const put=(x,y)=>{cx=Math.max(0,Math.min(bx.width,x));cy=Math.max(0,Math.min(bx.height,y));raf||=requestAnimationFrame(paint)};
const fit=()=>{const ox=bx?.width?cx/bx.width:.5,oy=bx?.height?cy/bx.height:.36;bx=lo.getBoundingClientRect();zi.style.width=bx.width*Z+'px';zi.style.height=bx.height*Z+'px';put(ox*bx.width,oy*bx.height)};
new ResizeObserver(fit).observe(lo);if(touch)lens.style.opacity=1;
lo.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;bx=lo.getBoundingClientRect();put(e.clientX-bx.left,e.clientY-bx.top);lens.style.opacity=1});
lo.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&!touch)lens.style.opacity=0});
// finger on the lens: always drags it. Elsewhere on the photo: tap, hold or sideways move brings the lens; a quick vertical swipe scrolls the page
const LIFT=56;
lo.addEventListener('touchstart',e=>{if(e.touches.length>1){grab=null;return}bx=lo.getBoundingClientRect();lens.style.opacity=1;const t=e.touches[0],x=t.clientX-bx.left,y=t.clientY-bx.top,on=Math.hypot(x-cx,y-cy)<lens.offsetWidth/2+12;grab={x:t.clientX,y:t.clientY,at:e.timeStamp,on,dx:on?cx-x:0,dy:on?cy-y:-LIFT}},{passive:true});
lo.addEventListener('touchmove',e=>{if(!grab||e.touches.length>1)return;const t=e.touches[0];
 if(!grab.on){const mx=Math.abs(t.clientX-grab.x),my=Math.abs(t.clientY-grab.y);if(my>mx&&e.timeStamp-grab.at<140){grab=null;return}grab.on=true}
 if(!e.cancelable){grab=null;return}e.preventDefault();put(t.clientX-bx.left+grab.dx,t.clientY-bx.top+grab.dy)},{passive:false});
lo.addEventListener('touchend',e=>{if(grab&&!grab.on){const t=e.changedTouches[0];put(t.clientX-bx.left,t.clientY-bx.top)}grab=null});
lo.addEventListener('touchcancel',()=>grab=null);lo.addEventListener('contextmenu',e=>{if(touch)e.preventDefault()});
}
// video: nothing is loaded from YouTube/Facebook until play
$$('.vid').forEach(v=>v.onclick=()=>{const f=document.createElement('iframe');f.src=v.dataset.src;f.title=v.getAttribute('aria-label');f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.referrerPolicy='strict-origin-when-cross-origin';const d=document.createElement('div');d.className='vid';d.append(f);v.replaceWith(d)});
// booking
const form=$('#form'),msg=$('#msg'),th=$('.thumbs'),drop=$('.drop'),fi=$('#files');let files=[];
$('[data-cover]').addEventListener('click',()=>{$('[name=type][value=coverup]').checked=true});
const say=(t,c='')=>{msg.textContent=t;msg.className='w '+c};
const shrink=async f=>{const b=await createImageBitmap(f),k=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise((y,n)=>c.toBlob(x=>x?y(x):n(),'image/jpeg',.82))};
const draw=()=>{th.replaceChildren(...files.map((f,i)=>{const b=document.createElement('button'),m=new Image;b.type='button';b.setAttribute('aria-label',T.remove);m.src=f.url;m.alt='';b.append(m);b.onclick=()=>{URL.revokeObjectURL(f.url);files.splice(i,1);draw()};return b}))};
const add=async l=>{say('');for(const f of l){if(files.length>=4){say(T.max,'bad');break}try{const b=await shrink(f);files.push({b,url:URL.createObjectURL(b)})}catch{say(T.badimg,'bad')}}draw()};
fi.onchange=()=>{add([...fi.files]);fi.value=''};
['dragover','dragleave','drop'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.toggle('over',n==='dragover');if(n==='drop')add([...e.dataTransfer.files])}));
form.onsubmit=async e=>{e.preventDefault();const bad=$$('input,textarea',form).find(x=>!x.checkValidity());if(bad){say(bad.id==='consent'?T.consent:bad.id==='email'?T.email:T.need,'bad');bad.focus();return}
 const d=new FormData(form);d.append('lang',document.documentElement.lang);const url=form.dataset.endpoint;
 if(!url){const lab=n=>$(`[name=${n}]:checked`,form)?.nextElementSibling.textContent||'';
  const lines=[[T.l.type,lab('type')],[T.l.idea,d.get('idea')],[T.l.place,d.get('placement')],[T.l.size,$('#size').selectedOptions[0].text],[T.l.color,lab('color')],[T.l.when,lab('when')],[T.l.name,d.get('name')],[T.l.phone,d.get('phone')],[T.l.mail,d.get('email')]].map(x=>x.join(': ')).join('\n');
  location.href=`mailto:metalmonkeystattoo@gmail.com?subject=${encodeURIComponent(T.subject+' – '+d.get('name'))}&body=${encodeURIComponent(lines)}`;say(files.length?T.mailimg:T.mail,'good');return}
 const b=$('[type=submit]',form);b.disabled=true;say(T.sending);files.forEach((f,i)=>d.append('photo',f.b,`ref-${i+1}.jpg`));
 try{const r=await fetch(url,{method:'POST',body:d});if(!r.ok)throw 0;form.reset();files=[];draw();say(T.done,'good')}catch{say(T.fail,'bad')}b.disabled=false};
}
}
