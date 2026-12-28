{const $=(s,r=document)=>r.querySelector(s),D=window.T,u=D.u,item=$('#item'),cart=$('#cart'),base=$('.brand img').getAttribute('src').replace('img/mark.svg','m/');
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},img=(n,a='')=>el('img',{src:base+n+'.webp',alt:a});
let c=[];try{c=JSON.parse(localStorage.mmcart||'[]').filter(x=>D.goods.some(g=>g.id===x.id))}catch{}
const G=id=>D.goods.find(g=>g.id===id),save=()=>{try{localStorage.mmcart=JSON.stringify(c)}catch{}$('.cartb b').textContent=c.reduce((a,x)=>a+x.n,0)};
const head=(t,d)=>el('div',{className:'dh'},el('h2',{textContent:t}),el('button',{type:'button',textContent:'×',ariaLabel:u.close,onclick:()=>d.close()}));
const radios=(n,l,o)=>el('fieldset',{},el('legend',{textContent:l}),el('div',{className:'chips'},...o.map((x,i)=>{const s=el('span');if(x.hex){const w=el('i');w.style.background=x.hex;s.append(w)}s.append(x.name);return el('label',{},el('input',{type:'radio',name:n,value:x.id,checked:i===x.def}),s)})));
const open=id=>{const g=G(id);if(!g)return;const main=img(g.colors[0]?.id||g.img[0],g.name),th=el('div',{className:'th'},...(g.img.length>1?g.img:[]).map(n=>{const b=el('button',{type:'button',onclick:()=>main.src=base+n+'.webp'},img(n));return b}));
 const f=el('form',{},...(g.colors.length?[radios('color',u.color,g.colors.map(x=>({...x,def:0})))]:[]),radios('size',u.size,D.sizes.map(s=>({id:s,name:s,def:2}))),el('button',{className:'btn',textContent:u.add}));
 f.onchange=e=>{if(e.target.name==='color')main.src=base+e.target.value+'.webp'};
 f.onsubmit=e=>{e.preventDefault();const d=new FormData(f),k={id,color:d.get('color')||'',size:d.get('size')},o=c.find(x=>x.id===id&&x.color===k.color&&x.size===k.size);o?o.n++:c.push({...k,n:1});save();item.close();show()};
 item.replaceChildren(head(g.name,item),el('div',{className:'big1'},main),th,el('p',{textContent:g.text}),f);item.showModal()};
const label=x=>{const g=G(x.id),co=g.colors.find(y=>y.id===x.color);return[co?.name,x.size].filter(Boolean).join(', ')};
let keep={};
const show=()=>{const rows=c.map((x,i)=>{const g=G(x.id),q=d=>{x.n+=d;if(x.n<1)c.splice(i,1);save();show()};return el('div',{className:'oline'},img(x.color||g.img[0]),el('div',{},el('b',{textContent:g.name}),el('span',{className:'mute',textContent:label(x)})),el('div',{className:'qty'},el('button',{type:'button',textContent:'−',ariaLabel:u.less,onclick:()=>q(-1)}),el('span',{textContent:x.n}),el('button',{type:'button',textContent:'+',ariaLabel:u.plus,onclick:()=>q(1)})))});
 const kids=[head(u.cart,cart)];if(!c.length)kids.push(el('p',{textContent:u.empty}));else{kids.push(...rows);
 const F=(n,l,type,ac)=>el('label',{className:'f'},el('span',{textContent:l}),el('input',{id:'o-'+n,name:n,type,autocomplete:ac,required:true,maxLength:120,value:keep[n]||'',oninput:e=>keep[n]=e.target.value}));
 const msg=el('p',{id:'omsg',role:'status'}),ok=el('input',{type:'checkbox',id:'o-ok',required:true}),btn=el('button',{className:'btn',textContent:u.send});
 const f=el('form',{noValidate:true},el('p',{className:'mute',textContent:u.note}),F('name',u.name,'text','name'),F('phone',u.phone,'tel','tel'),F('email',u.mail,'email','email'),F('addr',u.addr,'text','street-address'),el('label',{className:'ok'},ok,el('span',{textContent:u.ok})),btn,msg);
 f.onsubmit=async e=>{e.preventDefault();const bad=[...f.querySelectorAll('input')].find(x=>!x.checkValidity());if(bad){msg.textContent=bad===ok?u.consent:bad.id==='o-email'&&bad.value?D.js.email:u.need;msg.className='bad';bad.focus();return}
  const d=new FormData(f),lines=c.map(x=>`${x.n} × ${G(x.id).name} (${label(x)})`).join('\n'),url=cart.dataset.endpoint;msg.className='';
  if(!url){location.href=`mailto:metalmonkeystattoo@gmail.com?subject=${encodeURIComponent(u.subject+' – '+d.get('name'))}&body=${encodeURIComponent([lines,'',u.name+': '+d.get('name'),u.phone+': '+d.get('phone'),u.mail+': '+d.get('email'),u.addr+': '+d.get('addr')].join('\n'))}`;msg.textContent=u.mailed;return}
  const b=new FormData;for(const[k,v]of Object.entries({type:'merch',idea:lines,placement:d.get('addr'),name:d.get('name'),phone:d.get('phone'),email:d.get('email'),consent:'on',lang:document.documentElement.lang}))b.append(k,v);
  btn.disabled=true;try{const r=await fetch(url,{method:'POST',body:b});if(!r.ok)throw 0;c=[];save();cart.replaceChildren(head(u.cart,cart),el('p',{id:'omsg',textContent:u.done}))}catch{msg.textContent=u.fail;msg.className='bad';btn.disabled=false}};kids.push(f)}
 cart.replaceChildren(...kids);if(!cart.open)cart.showModal()};
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>open(b.dataset.p));$('.cartb').onclick=show;[item,cart].forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));save();if(location.hash)open(location.hash.slice(1));
}
