'use strict';
const $ = selector => document.querySelector(selector);
const {brand,groups,products}=shop;
const prefix=shop.id+':';
const current = products.find(p => p.slug === document.body.dataset.page);
const drawer = $('dialog');
const finder = $('#finder');
const query = new URLSearchParams(location.search);
function read(key) {
  try { return localStorage.getItem(prefix + key); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(prefix + key, value); } catch { /* private browsing */ }
}
let arabic = (query.get('lang') || read('lang')) === 'ar';
if(query.has('lang')) write('lang',arabic?'ar':'en');
const tr = (en, ar) => arabic ? ar : en;
const label = pair => pair[Number(arabic)];
let category = 0;
const local = location.protocol === 'file:';
function savedItems(value){
  const ids = new Set((value || '').split(','));
  return new Set(products.filter(p=>ids.has(p.slug)).map(p=>p.slug));
}
let saved = savedItems(local && query.has('saved') ? query.get('saved') : read('saved'));
function quantities(value) {
  let saved;
  try { saved = JSON.parse(value); } catch { saved = null; }
  return products.map(p=>{
    const n=saved?.[p.slug];
    return Number.isInteger(n) && n>=0 && n<=99 ? n : 0;
  });
}
function encodedCart(){
  return JSON.stringify(Object.fromEntries(products.flatMap((p,i)=>cart[i]?[[p.slug,cart[i]]]:[])));
}
let cart=quantities((local && query.get('bag')) || read('cart'));
const count = () => cart.reduce((sum,n)=>sum+n,0);
const total = () => products.reduce((sum,p,i)=>sum+p.cents*cart[i],0);
const usd = cents => '$' + (cents/100).toFixed(2);
const money = cents => '<bdi dir="ltr">'+usd(cents)+' USD</bdi>';
const paths = {
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>',
  bag:'<path d="M4 7h16l1 13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1L4 7Z M8 9V6a4 4 0 0 1 8 0v3"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.6"/><path d="m16 16 5 5"/>',
  heart:'<path d="M20.8 4.9a5.7 5.7 0 0 0-8.1 0l-.7.8-.7-.8a5.7 5.7 0 0 0-8.1 8.1l.8.8 8 7.8 8-7.8.8-.8a5.7 5.7 0 0 0 0-8.1Z"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  arrow:'<path d="M3 12h18m-6-6 6 6-6 6"/>',
  diagonal:'<path d="M5 19 19 5M5 5h14v14"/>',
  prev:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  sort:'<path d="M3 5h18M3 12h13M3 19h8"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  minus:'<path d="M5 12h14"/>', plus:'<path d="M5 12h14M12 5v14"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'
};
const icon = key => '<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[key]+'</svg>';
function url(file, hash='') {
  const params = new URLSearchParams();
  if(local){
    params.set('bag',encodedCart());
    params.set('saved',[...saved].join(','));
  }
  if(local || (arabic && !read("lang"))) params.set('lang',arabic?'ar':'en');
  return file + (params.size?'?'+params:'') + hash;
}
const link = p => url(p.slug+'.html');
function photo(p) {
  return `<img class="photo" src="${p.slug}.webp" alt="${label(p.name)}" width="621" height="621">`;
}
function saveButton(p) {
  const active=saved.has(p.slug);
  const name=active?tr('Remove from wishlist','إزالة من المفضلة'):tr('Save to wishlist','إضافة إلى المفضلة');
  return `<button class="save" data-save="${p.slug}" aria-pressed="${active}" title="${name}" aria-label="${name}: ${label(p.name)}">${icon('heart')}</button>`;
}
const card = p => `<div class="tile"><a class="card" href="${link(p)}">${photo(p)}<h3>${label(p.name)}</h3>${money(p.cents)}</a>${saveButton(p)}</div>`;
const rooms=[
  {image:'hero',name:['Living room','غرفة المعيشة'],title:[['The living','room edit'],['مختارات','غرفة المعيشة']],items:[0,1,2,3]},
  {image:'dining',name:['Dining table','طاولة الطعام'],title:[['The dining','table edit'],['مختارات','طاولة الطعام']],items:[4,5]},
  {image:'reading',name:['Reading nook','ركن القراءة'],title:[['The reading','nook edit'],['مختارات','ركن القراءة']],items:[6,7]}
];
let slide=0, sort='default';
const roomFor=p=>rooms.find(r=>r.items.includes(products.indexOf(p)));
const logo=`<img src="${shop.logo}" alt="${brand}" width="214" height="38">`;
const namedBrand=()=>arabic?shop.kicker[1]:brand;
const groupUrl=i=>url('index.html',i?'#shop-'+i:'#shop');
const roomUrl=i=>url('index.html','#room-'+(i+1));
function roomImage(r){return `<img alt="${label(r.name)}" width="1962" height="801" src="${r.image}.webp">`;}
function tool(key,action,title,extra=''){
  return `<button data-action="${action}" title="${title}" aria-label="${title}">${icon(key)}${extra}</button>`;
}
function navigation(){
  const home=url('index.html');
  const all=tr('Shop all','كل المنتجات');
  $('header').innerHTML=`<div class="bar wrap">
    <nav>
      <details><summary>${tr('Shop','تسوّق')} ${icon('down')}</summary>
        <div class="submenu">${groups.map((g,i)=>`<a href="${groupUrl(i)}">${i?label(g):all}${icon('diagonal')}</a>`).join('')}</div>
      </details>
      <details><summary>${tr('Room edits','حسب الغرفة')} ${icon('down')}</summary>
        <div class="submenu rooms">${rooms.map((r,i)=>`<a href="${roomUrl(i)}">${roomImage(r)}${label(r.name)}</a>`).join('')}</div>
      </details>
      <a href="${home}#about">${tr('Our story','قصّتنا')}</a>
    </nav>
    <a class="brand" href="${home}">${logo}</a>
    <div class="tools">
      <button id="language" lang="${arabic?'en':'ar'}">${icon('globe')}${tr('العربية','English')}</button>
      ${tool('search','find',tr('Search','بحث'))}
      ${tool('heart','favorites',tr('Wishlist','المفضلة'),saved.size?'<i></i>':'')}
      ${tool('bag','open',tr('Shopping bag','حقيبة التسوّق')+' ('+count()+')',`<span>${count()}</span>`)}
    </div>
  </div>`;
  $('footer').innerHTML=`<section class="wrap story">
    <div><img src="icon.svg" width="106" height="106" alt=""><h2>${tr('Our story','قصّتنا')}</h2></div>
    <p>${label(shop.story)}</p></section>
    <div class="wrap credits"><a href="${home}">${logo}</a><small>${label(shop.note)}</small>
    <a href="${groupUrl(0)}">${all} ${icon('diagonal')}</a></div>`;
}
function scene(){
  const r=rooms[slide];
  const heading=label(r.title);
  const el=$('.hero');
  el.dataset.slide=slide;
  el.style.backgroundImage=`url(${r.image}.webp)`;
  el.querySelector('.scene').innerHTML=`<h1>${heading[0]}<br><span>${heading[1]}<svg class="flourish" viewBox="0 0 55 52" aria-hidden="true"><path d="M5 30 16 4M17 36 43 16M24 46 51 43"/></svg></span></h1>
    <button class="primary" data-action="room">${tr('Shop this room','تسوّق قطع الغرفة')} ${icon('diagonal')}</button>`;
  el.querySelector('.position').innerHTML=`<b>0${slide+1}</b><span><i style="width:${(slide+1)*100/rooms.length}%"></i></span>0${rooms.length}`;
}
function homePage(){
  $('main').innerHTML=`<section class="hero" id="rooms" aria-label="${tr('Room edits','مختارات الغرف')}">
    <div class="wrap album">
      <div class="scene" aria-live="polite"></div>
      <div class="controls">
        ${tool('prev','prev',tr('Previous room','الغرفة السابقة'))}
        ${tool('next','next',tr('Next room','الغرفة التالية'))}
        <div class="position" dir="ltr"></div>
      </div>
    </div></section>
    <section class="wrap categories"><div class="row">
      <h2>${tr('Shop by category','تسوّق حسب الفئة')}</h2>
      <a href="#shop" class="all">${tr('View all products','عرض الكل')}${icon('arrow')}</a></div>
      <div class="categoryGrid">${groups.slice(1).map((g,i)=>`<a href="#shop-${i+1}"><div><img src="category-${i+1}.webp" alt="" width="762" height="506"></div><span>${label(g)} ${icon('diagonal')}</span></a>`).join('')}</div>
    </section>
    <section class="wrap catalog" id="shop">
      <div class="row"><h2>${tr('All pieces','كل القطع')}</h2>
      <label class="sort">${icon('sort')}<select aria-label="${tr('Sort by','ترتيب حسب')}">
        ${[['default',tr('Featured','مختاراتنا')],['low',tr('Price: low to high','السعر: من الأقل')],['high',tr('Price: high to low','السعر: من الأعلى')]].map(([key,title])=>`<option value="${key}" ${sort===key?'selected':''}>${title}</option>`).join('')}</select>${icon('down')}</label>
      </div>
      <div class="browse"><div class="filters">${groups.map((g,i)=>`<button data-filter="${i}">${label(g)} <span>${products.filter(p=>!i||p.group===i).length}</span></button>`).join('')}</div>
      <div class="grid" id="catalog"></div></div>
    </section>`;
  scene();
  filter();
}
function filter(){
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed', Number(b.dataset.filter)===category));
  const visible=products.filter(p=>!category || p.group===category);
  if(sort!=='default')visible.sort((a,b)=>sort==='low'?a.cents-b.cents:b.cents-a.cents);
  $('#catalog').innerHTML=visible.map(card).join('');
}
function detailPage(p){
  const room=roomFor(p);
  const others=room.items.map(i=>products[i]).filter(item=>item!==p);
  $('main').innerHTML=`<div class="wrap"><div class="crumb"><a href="${groupUrl(0)}">${tr('All products','كل المنتجات')}</a>
    <span>/</span><a href="${groupUrl(p.group)}">${label(groups[p.group])}</a><span>/</span> ${label(p.name)}</div>
    <section class="product"><div class="gallery">
      <div class="frame">${photo(p)}</div>
      <div class="previews"><button data-view="single" aria-pressed="true" title="${label(p.name)}">${photo(p)}</button>
      <button data-view="room" aria-pressed="false" title="${label(room.name)}">${roomImage(room)}</button></div>
    </div>
    <div class="copy"><div class="row"><div class="kicker">${label(groups[p.group])}</div>${saveButton(p)}</div>
      <h1>${label(p.name)}</h1><p>${label(p.text)}</p><div class="price">${money(p.cents)}</div>
      <button class="primary" data-action="add">${tr('ADD TO CART','أضف إلى السلة')} ${icon('bag')}</button>
      <dl><dt>${tr('Colour','اللون')}</dt><dd>${label(p.color)}</dd>
        <dt>${tr('Design','التصميم')}</dt><dd>${label(p.detail)}</dd></dl>
    </div></section>
    <section class="pair"><a class="interior" href="${roomUrl(rooms.indexOf(room))}">${roomImage(room)}<span>${label(room.name)} ${icon('diagonal')}</span></a>
      <div><h2>${tr('In this room','في هذه الغرفة')}</h2>
      ${others.map(item=>`<a class="match" href="${link(item)}">${photo(item)}<span>${label(item.name)}<br>${money(item.cents)}</span>${icon('diagonal')}</a>`).join('')}</div></section></div>`;
}
function render() {
  document.documentElement.lang = arabic?'ar':'en';
  document.documentElement.dir = arabic?'rtl':'ltr';
  document.title = (current?label(current.name):label(shop.heading))+' | '+namedBrand();
  navigation();
  if (current) detailPage(current); else homePage();
}
function control(action,i,title) {
  return `<button data-action="${action}" data-i="${i}" title="${title}" aria-label="${title}: ${label(products[i].name)}" ${action==='plus'&&cart[i]>=99?'disabled':''}>${icon(action)}</button>`;
}
function showCart(focusAction,idx) {
  const lines = products.map((p,i)=>!cart[i]?'':`<article>
    <a href="${link(p)}">${photo(p)}</a><div><a href="${link(p)}">${label(p.name)}</a><div class="unit">${money(p.cents)}</div>
    <div class="quantity">${control('minus',i,tr('Decrease quantity','تقليل الكمية'))}<span>${cart[i]}</span>${control('plus',i,tr('Increase quantity','زيادة الكمية'))}</div></div>
    <div class="line">${control('close',i,tr('Remove','إزالة'))}${money(p.cents*cart[i])}</div></article>`).join('');
  drawer.innerHTML = `<div class="row"><h2 id="cartTitle">${tr('Your cart','سلّة التسوّق')} (${count()})</h2>
    <button data-action="dismiss" aria-label="${tr('Close','إغلاق')}" title="${tr('Close','إغلاق')}">${icon('close')}</button></div>
    ${count()?`<div class="items">${lines}</div><div class="summary"><div class="row" aria-live="polite">${tr('Total','المجموع')}${money(total())}</div>
      <button class="primary" data-action="download">${icon('download')}${tr('Download shopping list','تنزيل قائمة التسوّق')}</button>
      <p>${tr('Save your list for later. No orders or payments are processed here.','احفظ قائمتك لوقت لاحق. لا يتم تقديم طلبات أو تحصيل مدفوعات هنا.')}</p></div>`:
      `<p>${tr('Your cart is empty.','سلّة التسوّق فارغة.')}</p>`}
      <a class="continue" href="${url('index.html','#shop')}">${tr('Continue shopping','متابعة التسوّق')}</a>`;
  if(!drawer.open) drawer.showModal();
  const next = drawer.querySelector(`[data-action="${focusAction}"][data-i="${idx}"]:enabled`);
  (next || drawer.querySelector('[data-action=dismiss]')).focus({preventScroll:true});
}
function downloadList() {
  const lines = [namedBrand(),tr('Shopping list','قائمة التسوّق'),''];
  products.forEach((p,i)=>{
    if(cart[i]) lines.push(label(p.name),cart[i]+' x '+usd(p.cents)+' = '+usd(cart[i]*p.cents)+' USD','');
  });
  lines.push(tr('Total','المجموع')+': '+usd(total())+' USD');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  a.download=shop.id+'-shopping-list.txt';
  drawer.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function showFinder(mode){
  const searching=mode==='find';
  finder.dataset.mode=mode;
  const title=mode==='room'?label(rooms[slide].name):searching?tr('Search','بحث'):tr('Wishlist','المفضلة');
  finder.innerHTML=`<div class="row"><h2 id="findTitle">${title}</h2>
    ${tool('close','dismiss',tr('Close','إغلاق'))}</div>
    ${searching?`<label class="searchBox">${icon('search')}<input type="search" aria-label="${tr('Search products','ابحث عن منتج')}" placeholder="${tr('Search products','ابحث عن منتج')}"></label>`:''}
    <div class="items" aria-live="polite"></div>`;
  finder.querySelector('input')?.addEventListener('input',showMatches);
  showMatches();
  finder.showModal();
  finder.querySelector('input')?.focus();
}
function showMatches(){
  const normalize=s=>s.toLowerCase().replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا');
  const q=normalize(finder.querySelector('input')?.value.trim()||'');
  const wishlist=finder.dataset.mode==='favorites';
  const results=finder.dataset.mode==='room'?rooms[slide].items.map(i=>products[i]):products.filter(p=>wishlist?saved.has(p.slug):
    normalize([brand,shop.kicker[1],...p.name,...groups[p.group],...p.color].join(' ')).includes(q));
  finder.querySelector('.items').innerHTML=results.length?results.map(p=>`<div class="result">
    <a href="${link(p)}">${photo(p)}<span>${label(p.name)}<br>${money(p.cents)}</span></a>
    ${saveButton(p)}</div>`).join(''):`<p>${wishlist?tr('Your wishlist is empty.','قائمة المفضلة فارغة.'):tr('No matching products.','لا توجد منتجات مطابقة.')}</p>`;
}
function toggleSave(slug){
  if(saved.has(slug))saved.delete(slug);else saved.add(slug);
  write('saved',[...saved].join(','));
  if(local)remember();
  const inRoom=$('[data-view=room]')?.getAttribute('aria-pressed')==='true';
  render();
  if(inRoom)setView('room');
  if(finder.open)showMatches();
  const area=finder.open?finder:document;
  (area.querySelector(`[data-save="${slug}"]`)||area.querySelector('[data-action=dismiss]'))?.focus({preventScroll:true});
}
function remember(){
  write('cart',encodedCart());
  write('lang',arabic?'ar':'en');
  if((local && location.search) || (!local && query.has('lang'))){
    try { history.replaceState(null,'',url(document.body.dataset.page+'.html',location.hash)); } catch { /* restricted file URL */ }
  }
}
function setView(view){
  document.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.view===view));
  $('.frame').innerHTML=view==='room'?roomImage(roomFor(current)):photo(current);
}
function turn(delta){
  slide=(slide+delta+rooms.length)%rooms.length;
  scene();
  history.replaceState(null,'','#room-'+(slide+1));
}
function closeMenu(except){
  document.querySelectorAll('nav details[open]').forEach(d=>{if(d!==except)d.open=false;});
}
document.addEventListener('change',event=>{
  if(event.target.matches('.sort select')){sort=event.target.value;filter();}
});
document.addEventListener('click',event=>{
  const b=event.target.closest('button');
  closeMenu(event.target.closest('summary')?.parentElement);
  const anchor=event.target.closest('a');
  if(anchor?.hash && anchor.href===location.href)restore();
  if(event.target.matches('dialog')){
    const r=event.target.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right)event.target.close();
  }
  if(event.target.closest('.continue')) drawer.close();
  if(!b) return;
  if(b.id==='language'){
    const inRoom=$('[data-view=room]')?.getAttribute('aria-pressed')==='true';
    arabic=!arabic;remember();render();if(inRoom)setView('room');
    $('#language').focus({preventScroll:true});return;
  }
  if(b.dataset.view)return setView(b.dataset.view);
  if(b.dataset.save)return toggleSave(b.dataset.save);
  if(b.dataset.filter!==undefined){
    category=Number(b.dataset.filter);filter();
    history.replaceState(null,'',category?'#shop-'+category:'#shop');
    return;
  }
  const action=b.dataset.action;
  if(action==='next'||action==='prev')return turn(action==='next'?1:-1);
  if(['room','find','favorites'].includes(action))return showFinder(action);
  if(action==='open') return showCart();
  if(action==='dismiss') return b.closest('dialog').close();
  if(action==='download') return downloadList();
  const i=action==='add'?products.indexOf(current):Number(b.dataset.i);
  if(!products[i]) return;
  const top=drawer.querySelector('.items')?.scrollTop || 0;
  if(action==='add' && cart[i]>=99) return showCart();
  cart[i]=action==='close'?0:Math.min(99,Math.max(0,cart[i]+(action==='minus'?-1:1)));
  remember();
  navigation();
  if(local){if(current)detailPage(current);else homePage();}
  showCart(action,i);
  if(drawer.querySelector('.items')) drawer.querySelector('.items').scrollTop=top;
});
function restore(){
  const legacy=location.hash.match(/^#item([0-9]+)$/);
  if(legacy && products[Number(legacy[1])]){location.replace(link(products[Number(legacy[1])]));return;}
  const room=location.hash.match(/^#room-([1-3])$/);
  if(room&&!current){slide=Number(room[1])-1;scene();window.scrollTo(0,0);return;}
  const selected=location.hash.match(/^#shop(?:-(\d+))?$/);
  if(!current && selected){
    category=Number(selected[1])||0;
    if(!groups[category])category=0;
    filter();
    $('#shop').scrollIntoView();
  }else if(location.hash==='#about')$('#about').scrollIntoView();
}
function sync(){
  if(local) return;
  cart=quantities(read('cart'));
  saved=savedItems(read('saved'));
  arabic=read("lang")==="ar";
  render();
  if(drawer.open)showCart();
  if(finder.open)showMatches();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
window.addEventListener('storage',e=>{if([prefix+'cart',prefix+'saved'].includes(e.key))sync();});
window.addEventListener('pageshow',e=>{if(e.persisted){drawer.close();finder.close();sync();}});
window.addEventListener('hashchange',restore);
render();
restore();
