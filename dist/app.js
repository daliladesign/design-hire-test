
'use strict';

const $ = (s, base=document) => base.querySelector(s);
const $$ = (s, base=document) => [...base.querySelectorAll(s)];
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}
for(const target of $$('[data-icon]')) target.innerHTML=icon(target.dataset.icon);
const stages = ['Applied','Screening','Interview','Offer','Hired'];
const roles = ['Product designer','Brand designer','UX researcher','UI designer','Motion designer'];
const locations = ['San Francisco, CA','New York, NY','Austin, TX','Seattle, WA','Los Angeles, CA','Portland, OR'];
const day=86400000;
const seed = [
  ['Olivia Bennett',0,0,0,4.8,2,'Led checkout and subscription design for a consumer app.'],
  ['Noah Patel',1,1,0,4.5,3,'Built brand guidelines across digital and print campaigns.'],
  ['Emily Carter',2,3,0,4.7,4,'Led usability studies with small business owners.'],
  ['Marcus Reed',3,1,1,4.6,3,'Built a component library with the front-end team.'],
  ['Sophia Chen',0,2,1,4.9,5,'Designed collaborative tools for remote teams.'],
  ['Lucas Martin',4,4,1,4.4,6,'Portfolio includes prototypes for mobile onboarding flows.'],
  ['Amelia Davis',2,3,2,4.9,5,'Led interviews and diary studies for a travel product.'],
  ['Ethan Brooks',0,0,2,4.7,7,'Designed business analytics tools for an enterprise platform.'],
  ['Zoe Morgan',1,5,2,4.8,8,'Created visual identities for two consumer brands.'],
  ['James Wilson',0,2,3,4.9,9,'Led a redesign of a scheduling app for clinics.'],
  ['Lily Harper',3,4,3,4.8,11,'Created accessible components for a financial services app.'],
  ['Maya Ellis',1,1,4,5,14,'Designed a new brand identity for an education platform.']
];
function sampleData() {
  const candidates=seed.map(([name,r,l,stage,rating,days,notes],idx)=>({
    id:idx+1, photo:idx+1, name, role:roles[r], location:locations[l], stage, rating,
    email:name.toLowerCase().replaceAll(' ','.')+'@example.com', notes, applied:Date.now()-days*day
  }));
  return {candidates,unread:true,events:[
    {id:12,text:'Maya Ellis moved to Hired',at:Date.now()-2*3600000},
    {id:10,text:'James Wilson moved to Offer',at:Date.now()-8*3600000},
    {id:7,text:'Amelia Davis moved to Interview',at:Date.now()-day}
  ]};
}
const storageKey = 'design-hire-candidates-v1';
let db;
try { db = JSON.parse(localStorage.getItem(storageKey)); } catch {}
if(!db?.candidates) db = sampleData();
function persist() {
  try { localStorage.setItem(storageKey,JSON.stringify(db)); }
  catch { $('#live').textContent='Browser storage is unavailable. Changes will last until you reload.'; }
  $('.notices').classList.toggle('unread',db.unread);
  $('.notices').setAttribute('aria-label',db.unread?'Notifications, unread updates':'Notifications');
}
persist();

const selection={role:[],location:[]};
let page='pipeline', view='board';
const results=$('#results'), search=$('#search'), popup=$('#popover'), panel=$('#panel');
const person=id=>db.candidates.find(x=>x.id===Number(id));
const plural=(count,noun)=>`${count} ${noun}${count===1?'':'s'}`;
const describeDate=at=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).format(at);
function age(at) {
  const diff=Date.now()-at;
  if(diff<60000) return 'Just now';
  if(diff<3600000) return plural(Math.floor(diff/60000),'min')+' ago';
  if(diff<day) return plural(Math.floor(diff/3600000),'hour')+' ago';
  return plural(Math.floor(diff/day),'day')+' ago';
}
function avatar(c,size=48) {
  const initials=c.name.split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase();
  return c.photo?`<img class="avatar" width="${size}" height="${size}" draggable="false" alt="" src="assets/person-${Number(c.photo)}.jpg">`:
     `<span class="avatar" aria-hidden="true" style="width:${size}px;height:${size}px">${esc(initials)}</span>`;
}
function progress(s) {
  const sectors=['','M10 4 A6 6 0 0 1 16 10 H10 Z','M10 4 A6 6 0 0 1 10 16Z','M10 4 A6 6 0 1 1 4 10 H10Z'];
  return `<svg class="progress s${s}" viewBox="0 0 20 20" fill="none" aria-hidden="true">${s===4?
    '<circle cx="10" cy="10" r="9" fill="currentColor"/><path d="m6 10 2.6 2.6L14 7.3" stroke="var(--background-raised)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>':
    `<circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="2" ${s===0?'stroke-dasharray="3.2 3.08" stroke-linecap="round"':''}/>${s?`<path d="${sectors[s]}" fill="currentColor"/>`:''}`}</svg>`;
}
function score(c) {
  return c.rating?`<span class="inline score" title="Portfolio rating"><span class="sr">Portfolio rating </span>${icon('star')}${Number(c.rating).toFixed(1)}<span class="sr"> out of 5</span></span>`:`<span class="inline metadata">Unrated</span>`;
}
function more(c) {
  return `<button class="square small more" data-id="${c.id}" data-action="more" aria-label="More actions for ${esc(c.name)}" aria-expanded="false">${icon('more-horizontal')}</button>`;
}
function profileButton(c) {
  return `<button class="open-profile" data-id="${c.id}" data-action="profile" aria-label="View ${esc(c.name)}">${esc(c.name)}</button>`;
}
function card(c) {
  return `<li class="card" draggable="true" data-card="${c.id}">
    <div class="card-top">${avatar(c)}${more(c)}</div>
    <h3 class="card-title">${profileButton(c)}</h3>
    <p class="role-text">${esc(c.role)}</p>
    <p class="place inline metadata">${icon('map-pin')}${esc(c.location)}</p>
    <div class="card-footer metadata">${score(c)}
      <span class="inline age" title="Applied ${describeDate(c.applied)}">${icon('clock')}<span><span class="sr">Applied </span>${age(c.applied)}</span></span>
    </div>
  </li>`;
}
function board(list) {
  const groups = stages.map((_,s)=>list.filter(c=>c.stage===s));
  return `<div class="stage-nav" role="group" aria-label="Jump to stage">${stages.map((name,s)=>
    `<button data-action="jump" data-stage="${s}" aria-pressed="${s===0}">${name} <span>${groups[s].length}</span></button>`).join('')}</div>
    <div class="board">${stages.map((name,s)=>`<section class="stage" data-stage="${s}" aria-labelledby="stage-${s}">
      <div class="stage-head">${progress(s)}<h2 id="stage-${s}">${name}</h2><span class="stage-count">${groups[s].length}</span>
        <button data-action="add" data-stage="${s}" class="square small" title="Add candidate to ${name}" aria-label="Add candidate to ${name}">${icon('plus')}</button>
      </div>
      <ul class="stack">${groups[s].map(card).join('')}</ul>
      ${groups[s].length?'':`<div class="stage-empty">${hasFilters()?'No matches':'No candidates'}<br><button class="link-button" data-action="add" data-stage="${s}">Add candidate</button></div>`}
    </section>`).join('')}</div>`;
}
function table(list) {
  const directory=page==='candidates';
  const sorted=directory ? [...list].sort((a,b)=>a.name.localeCompare(b.name)) : [...list].sort((a,b)=>a.stage-b.stage);
  return `<div class="table-wrap"><table><thead><tr><th>Candidate</th><th>Role</th><th>Location</th><th>Stage</th><th>${directory?'Email':'Rating'}</th><th>Applied</th><th><span class="sr">Actions</span></th></tr></thead>
  <tbody>${sorted.map(c=>`<tr>
  <td class="identity">${avatar(c,40)}<strong>${profileButton(c)}</strong></td>
  <td class="r-role">${esc(c.role)}</td><td class="r-location">${esc(c.location)}</td>
  <td class="r-stage"><span class="inline">${progress(c.stage)}${stages[c.stage]}</span></td>
  <td class="r-score">${directory?esc(c.email||'No email'):score(c)}</td>
  <td class="r-date">${describeDate(c.applied)}</td>
  <td class="r-more">${more(c)}</td></tr>`).join('')}</tbody></table></div>`;
}
function jobs(filtered) {
  return `<div class="jobs">${filtered.map((r)=>{
    const people=db.candidates.filter(c=>c.role===r);
    return `<button class="job" data-action="job" data-role="${esc(r)}">
      <span class="job-title">${esc(r)}${icon('chevron-right')}</span>
      <span class="role-text">${plural(people.length,'candidate')}</span>
      <span class="job-stages">${stages.map((label,s)=>`<span class="row">${progress(s)}${label}<b>${people.filter(c=>c.stage===s).length}</b></span>`).join('')}</span>
    </button>`;
  }).join('')}</div>`;
}
function optionsFor(key) {
  const base=key==='role'?roles:locations;
  return [...new Set([...base,...db.candidates.map(c=>c[key]),...selection[key]])].sort((a,b)=>a.localeCompare(b));
}
const hasFilters=()=>!!(search.value.trim()||selection.role.length||selection.location.length);
function render() {
  const isJobs=page==='jobs';
  const query=search.value.trim().toLowerCase();
  const list=isJobs? optionsFor('role').filter(r=>r.toLowerCase().includes(query)):
    db.candidates.filter(c=>['role','location'].every(k=>!selection[k].length||selection[k].includes(c[k]))&&
      [c.name,c.role,c.location,c.email].join(' ').toLowerCase().includes(query));
  $('.total').textContent=plural(list.length,isJobs?'role':'candidate');
  for(const key of ['role','location']) {
    const a=selection[key];
    const control=$('[data-action="'+key+'"]');
    $('.selection',control).textContent=a.length===1?a[0]:a.length?plural(a.length,key):'All '+key+'s';
    control.classList.toggle('selected',!!a.length);
    control.setAttribute('aria-label',`Filter by ${key}, ${a.length?a.join(', '):'all '+key+'s'}`);
  }
  $('.clear-filters').hidden=!selection.role.length&&!selection.location.length;
  $('#clear-search').hidden=!search.value;
  $$('.view-toggle button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.action===view));
  const scroll=$('.board')?.scrollLeft||0;
  if (!list.length && (hasFilters()||page==='candidates')) {
    const nothing=isJobs?'roles':'candidates';
    results.innerHTML=`<div class="empty">${icon(query?'search':'users')}<h2>No ${nothing} found</h2>
      <p>${hasFilters()?'Try another search or clear the filters.':'Add a candidate to start your pipeline.'}</p>
      <button class="button secondary" data-action="${hasFilters()?'reset':'add'}">${hasFilters()?'Clear filters':'Add candidate'}</button></div>`;
  } else if(isJobs) results.innerHTML=jobs(list);
  else if(page==='candidates'||view==='list') results.innerHTML=table(list);
  else {
    results.innerHTML=board(list);
    const el=$('.board');
    el.addEventListener('scroll',()=>updateStageNav(el),{passive:true});
    el.scrollLeft=scroll;
    updateStageNav(el);
  }
}
function updateStageNav(el) {
  if(!el||el.scrollWidth===el.clientWidth)return;
  const active=el.scrollLeft>=el.scrollWidth-el.clientWidth-2?4:Math.round(el.scrollLeft/($('.stage',el).offsetWidth+16));
  $$('.stage-nav button').forEach((item,i)=>item.setAttribute('aria-pressed',i===active));
  const current=$('.stage-nav [aria-pressed=true]');
  if(current) current.parentNode.scrollLeft=current.offsetLeft-current.parentNode.offsetLeft-24;
}
function clearAll() {
  search.value=''; selection.role=[];selection.location=[];
}
function navigate(keep=false) {
  closeMenu(false);
  if(panel.open) panel.close();
  if(!keep) clearAll();
  const name=location.hash.slice(1);
  page=['jobs','candidates'].includes(name)?name:'pipeline';
  const title={pipeline:'Hiring pipeline',candidates:'Candidates',jobs:'Jobs'}[page];
  document.title=title+' · Design Hire';
  $('h1').textContent=title;
  $$('.navigation a').forEach(a=>a.hash==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $('.view-toggle').hidden=page!=='pipeline';
  $('.filters').hidden=page==='jobs';
  search.placeholder=page==='jobs'?'Search roles':'Search candidates';
  search.setAttribute('aria-label',search.placeholder);
  results.setAttribute('aria-label',title);
  render();
}


let anchor, anchorId;
function closeMenu(restore=true) {
  if(!anchor)return;
  popup.hidden=true;
  anchor.setAttribute('aria-expanded','false');
  if(restore&&anchor.isConnected)anchor.focus({preventScroll:true});
  anchor=null;
}
function positionMenu() {
  if(!anchor)return;
  const rect=anchor.getBoundingClientRect();
  popup.style.maxHeight='';
  const alignLeft=['role','location'].includes(anchor.dataset.action);
  const left=alignLeft?rect.left:rect.right-popup.offsetWidth;
  popup.style.left=Math.max(12,Math.min(left,innerWidth-popup.offsetWidth-12))+'px';
  const below=innerHeight-rect.bottom-20, above=rect.top-20;
  const placeBelow=below>=popup.offsetHeight||below>=above;
  popup.style.maxHeight=Math.max(96,placeBelow?below:above)+'px';
  popup.style.top=Math.max(12,placeBelow?rect.bottom+8:rect.top-8-popup.offsetHeight)+'px';
}
function showMenu(b,html,kind='menu') {
  closeMenu(false);
  anchor=b;
  anchorId=Number(b.dataset.id);
  popup.innerHTML=html;
  popup.className=kind;
  popup.hidden=false;
  b.setAttribute('aria-expanded','true');
  positionMenu();
  $('input:checked,button,input',popup)?.focus({preventScroll:true});
}
function filterMenu(key,b) {
  const options=optionsFor(key);
  const content=`<fieldset><legend class="popup-title">Filter by ${key}</legend>
   ${options.map((v,i)=>`<label class="option"><input type="checkbox" data-filter="${key}" value="${esc(v)}" ${selection[key].includes(v)?'checked':''}><span>${esc(v)}</span></label>`).join('')}
   </fieldset>
   <div class="popup-actions"><button class="link-button" data-action="clear-one" data-key="${key}">Clear</button>
   <button class="button secondary compact" data-action="done">Done</button></div>`;
  showMenu(b,content,'filters-menu');
}
function menuItem(action,ico,label,id='') {
  return `<button class="menu-item" data-action="${action}" data-id="${id}">${icon(ico)}${label}</button>`;
}
function cardMenu(c,b) {
  showMenu(b,menuItem('profile','user','View profile',c.id)+menuItem('edit','edit-2','Edit candidate',c.id)+menuItem('move','columns','Move to stage',c.id)+
    '<hr>'+menuItem('remove','trash-2','Remove candidate',c.id));
}
function moveMenu(c,b) {
  showMenu(b,`<div class="popup-title">Move to stage</div>`+stages.map((s,i)=>
    `<button class="menu-item" data-action="change-stage" data-id="${c.id}" data-stage="${i}">${progress(i)}${s}${c.stage===i?icon('check'):''}</button>`).join(''));
}
function showNotices(b) {
  db.unread=false; persist();
  showMenu(b,`<div class="popup-title">Recent activity</div>${db.events.map(e=>`<button class="activity" data-action="profile" data-id="${e.id}">${avatar(person(e.id),40)}<span>${esc(e.text)}<span class="metadata">${age(e.at)}</span></span></button>`).join('')||'<p class="empty-notices">No recent activity</p>'}`,'notifications');
}
function showAccount(b) {
  const night=document.documentElement.dataset.theme==='dark';
  showMenu(b,`<div class="identity popup-title">${avatar({photo:13,name:'Alex Morgan'},40)}<div>Alex Morgan<p class="metadata">Recruiter</p></div></div><hr>
    ${menuItem('toggle',night?'sun':'moon',night?'Use light mode':'Use dark mode')}${menuItem('help','help-circle','Pipeline help')}`);
}
let timer;
function notify(text,undo) {
  const t=$('.toast');
  clearTimeout(timer);
  t.innerHTML=`<span>${esc(text)}</span>${undo?'<button class="link-button">Undo</button>':''}<button class="square small" aria-label="Dismiss message">${icon('x')}</button>`;
  t.hidden=false;
  if(undo) $('.link-button',t).onclick=()=>{t.hidden=true;undo();};
  $('.square',t).onclick=()=>{t.hidden=true;};
  timer=setTimeout(()=>{t.hidden=true;},undo?9000:4000);
}
function update(c,text,previous) {
  db.events=[{id:c.id,text,at:Date.now()},...db.events].slice(0,6);
  db.unread=true;
  persist();render();
  notify(text,previous?()=>{db=previous;persist();render();notify('Change undone');}:null);
}
function moveTo(c,s) {
  if(c.stage===s) return;
  const previous=structuredClone(db);
  c.stage=s;
  update(c,`${c.name} moved to ${stages[s]}`,previous);
  focusOnCard(c);
}
function focusOnCard(c) {
  const target=$(`.open-profile[data-id="${c.id}"]`);
  if(!target)return;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest',inline:'nearest'});
}
function showPanel(title,content,small=false) {
  panel.className=small?'modal':'drawer';
  panel.innerHTML=`<div class="panel-head"><h2 id="panel-title">${title}</h2><button class="square" data-action="close" aria-label="Close">${icon('x')}</button></div>${content}`;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  $('.panel-head button',panel).focus({preventScroll:true});
}
function showProfile(c) {
  showPanel('Candidate profile',`
   <div class="panel-body">
    <div class="identity">${avatar(c,64)}<div><h3>${esc(c.name)}</h3><p class="role-text">${esc(c.role)}</p></div></div>
    <dl>
      <div><dt>Location</dt><dd>${esc(c.location)}</dd></div>
      ${c.email?`<div><dt>Email</dt><dd><a class="link-button" href="mailto:${esc(c.email)}">${esc(c.email)}</a></dd></div>`:''}
      <div><dt>Applied</dt><dd>${describeDate(c.applied)}</dd></div>
      <div><dt>Portfolio rating</dt><dd>${score(c)}</dd></div>
    </dl>
    <fieldset class="stage-options"><legend>Hiring stage</legend>
     ${stages.map((s,i)=>`<label class="option">${progress(i)}${s}<input name="stage-change" data-id="${c.id}" value="${i}" type="radio" ${i===c.stage?'checked':''}></label>`).join('')}
    </fieldset>
    <div class="detail-notes"><h3>Notes</h3><p>${esc(c.notes)||'No notes yet.'}</p></div>
   </div>
   <div class="panel-actions"><button class="button primary" data-action="edit" data-id="${c.id}">${icon('edit-2')}Edit candidate</button>
   <button class="link-button" data-action="close">Close</button></div>`);
}
function showForm(c,stage=0) {
  const action=c?'Save changes':'Add candidate';
  const datalist=key=>`<datalist id="${key}-options">${optionsFor(key).map(v=>`<option value="${esc(v)}"></option>`).join('')}</datalist>`;
  const field=(key,label,value,attrs='',required=true)=>`<div class="field"><label for="f-${key}">${label} ${required?'<span aria-hidden="true">*</span>':'<span>(optional)</span>'}</label>
    <input id="f-${key}" name="${key}" value="${esc(value)}" ${attrs} ${required?'required':''} maxlength="100"></div>`;
  showPanel(c?'Edit candidate':action,`<form id="candidate-form" novalidate data-id="${c?.id||''}">
    <div class="panel-body">
      <p class="metadata">Fields marked * are required.</p>
      <div id="form-alert" tabindex="-1" hidden></div>
      ${field('name','Full name',c?.name,'autocomplete="off"')}
      ${field('role','Role',c?.role||selection.role[0],'list="role-options" autocomplete="off"')}${datalist('role')}
      ${field('location','Location',c?.location||selection.location[0],'list="location-options" autocomplete="off"')}${datalist('location')}
      <div class="field"><label for="f-stage">Stage <span aria-hidden="true">*</span></label>
        <div class="select-wrap"><select name="stage" id="f-stage" required>${stages.map((s,i)=>`<option value="${i}" ${i===(c?.stage??stage)?'selected':''}>${s}</option>`).join('')}</select>${icon('chevron-down')}</div>
      </div>
      ${field('email','Email',c?.email,'type="email" autocomplete="off"',false)}
      ${field('rating','Portfolio rating out of 5',c?.rating,'type="number" step="0.1" min="1" max="5" inputmode="decimal"',false)}
      <div class="field"><label for="f-notes">Notes <span>(optional)</span></label>
        <textarea id="f-notes" name="notes" rows="3" maxlength="3000">${esc(c?.notes)}</textarea></div>
      <p class="metadata">Changes are saved in this browser.</p>
    </div>
    <div class="panel-actions"><button class="button primary" type="submit">${action}</button>
    <button class="button secondary" type="button" data-action="close">Cancel</button></div>
  </form>`);
  $('#f-name').focus({preventScroll:true});
}
function saveForm(form) {
  const data=Object.fromEntries(new FormData(form));
  const errors=[];
  const messages={name:'Enter a full name.',role:'Enter a role.',location:'Enter a location.',email:'Enter an email address like name@example.com.',rating:'Enter a rating from 1 to 5 with up to 1 decimal place.'};
  $$('.error',form).forEach(el=>el.remove());
  for(const k of Object.keys(data)){
    data[k]=data[k].trim();
    const input=form.elements[k];
    input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby');
    if(!input.validity.valid || (input.required&&!data[k])) {
      errors.push(k);
      input.setAttribute('aria-invalid','true');
      input.setAttribute('aria-describedby','error-'+k);
      input.insertAdjacentHTML('beforebegin',`<div class="error" id="error-${k}">${icon('alert-circle')}${messages[k]}</div>`);
    }
  }
  const alert=$('#form-alert');alert.hidden=errors.length<=1;
  if(errors.length>1) {
    alert.innerHTML=`<strong>Check ${errors.length} fields</strong>${errors.map(k=>`<a class="link-button" href="#f-${k}" data-action="invalid" data-field="${k}">${messages[k]}</a>`).join('')}`;
    alert.focus();return;
  }
  if(errors.length){form.elements[errors[0]].focus();return;}
  for(const key of ['role','location'])data[key]=optionsFor(key).find(opt=>opt.toLowerCase()===data[key].toLowerCase())||data[key];
  data.rating=data.rating?Number(data.rating):null;
  data.stage=Number(data.stage);
  const previous=structuredClone(db);
  const old=person(form.dataset.id);
  const c=old||{id:Date.now(),applied:Date.now()};
  Object.assign(c,data);
  if(!old)db.candidates.unshift(c);
  panel.close();
  if(page==='jobs') {history.pushState({},'','#pipeline');navigate();}
  if(search.value||['role','location'].some(k=>selection[k].length&&!selection[k].includes(c[k]))) clearAll();
  update(c,old?`Updated ${c.name}`:`Added ${c.name} to ${stages[c.stage]}`,previous);
  focusOnCard(c);
}
function confirmRemove(c) {
  showPanel('Remove candidate?',`<div class="panel-body"><p>This removes ${esc(c.name)} and their notes from the pipeline.</p></div>
    <div class="panel-actions"><button class="button danger" data-action="delete" data-id="${c.id}">Remove candidate</button>
    <button class="button secondary" data-action="close">Cancel</button></div>`,true);
}
function removeCandidate(c) {
  const previous=structuredClone(db);
  db.candidates=db.candidates.filter(p=>p.id!==c.id);
  db.events=db.events.filter(e=>e.id!==c.id);
  if(!db.events.length)db.unread=false;
  persist();panel.close();render();
  notify(`Removed ${c.name}`,()=>{db=previous;persist();render();notify('Candidate restored');});
}
function showHelp() {
  showPanel('Pipeline help',`<div class="panel-body help-body">
    <section><h3>Find candidates</h3><p>Search by name, role, email or location. Choose multiple roles or locations in each filter.</p></section>
    <section><h3>Move a candidate</h3><p>Drag a card to another column, or open the card and select a hiring stage.</p></section>
    <section><h3>Read a card</h3><p>The star shows a portfolio rating out of 5. The clock shows how long ago the candidate applied.</p></section>
    <section><h3>Save changes</h3><p>This sample pipeline uses fictional profiles. Changes stay in this browser on this device.</p></section>
    </div><div class="panel-actions"><button class="button primary" data-action="close">Close help</button></div>`,true);
}


document.addEventListener('click',event=>{
  const b=event.target.closest('[data-action]');
  if(b && b===anchor) {closeMenu();return;}
  if(!popup.contains(event.target))closeMenu(false);
  if(!b)return;
  const {action,id,key,stage}=b.dataset;
  const c=person(id);
  if(popup.contains(b)&&!['clear-one','move'].includes(action))closeMenu();
  switch(action) {
    case 'board':case 'list':view=action;render();break;
    case 'jump': {
      const lane=$$('.stage')[Number(stage)];
      $('.board').scrollTo({left:lane.offsetLeft-$('.stage').offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      b.scrollIntoView({inline:'nearest',block:'nearest'});break;
    }
    case 'role':case 'location':filterMenu(action,b);break;
    case 'clear-one':selection[key]=[];$$('input',popup).forEach(i=>i.checked=false);render();positionMenu();break;
    case 'clear-search':search.value='';search.focus();render();break;
    case 'reset':clearAll();render();search.focus();break;
    case 'more':cardMenu(c,b);break;
    case 'move':moveMenu(c,anchor);break;
    case 'change-stage':moveTo(c,Number(stage));break;
    case 'add':showForm(null,Number(stage)||0);break;
    case 'edit':showForm(c);break;
    case 'profile':showProfile(c);break;
    case 'invalid':event.preventDefault();$('#f-'+b.dataset.field).focus();break;
    case 'close':panel.close();break;
    case 'remove':confirmRemove(c);break;
    case 'delete':removeCandidate(c);break;
    case 'notices':showNotices(b);break;
    case 'account':showAccount(b);break;
    case 'toggle':{
      const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
      document.documentElement.dataset.theme=theme;
      try{localStorage.setItem('dh-theme',theme);}catch{}
      break;
    }
    case 'help':showHelp();break;
    case 'job':clearAll();selection.role=[b.dataset.role];history.pushState({},'','#pipeline');navigate(true);break;
  }
});
document.addEventListener('keydown',e=>{
  if(anchor&&e.key==='Escape'){e.preventDefault();closeMenu();}
  if(!anchor)return;
  const options=$$('button,input',popup);
  const idx=options.indexOf(document.activeElement);
  if(e.key==='Tab'&&((e.shiftKey&&idx===0)||(!e.shiftKey&&idx===options.length-1))){
    e.preventDefault();closeMenu();
  } else if(e.key==='ArrowDown'||e.key==='ArrowUp') {
    e.preventDefault();options[(idx+(e.key==='ArrowUp'?-1:1)+options.length)%options.length]?.focus();
  }
});
search.addEventListener('input',render);
popup.addEventListener('change',e=>{
  const key=e.target.dataset.filter;
  if(!key)return;
  selection[key]=$$('input:checked',popup).map(i=>i.value);
  render();positionMenu();
  $('#live').textContent=$('.total').textContent+' shown';
});
panel.addEventListener('change',e=>{
  if(e.target.name==='stage-change'){
    const c=person(e.target.dataset.id);
    const prev=structuredClone(db);
    c.stage=Number(e.target.value);
    panel.close();update(c,`${c.name} moved to ${stages[c.stage]}`,prev);focusOnCard(c);
  }
});
panel.addEventListener('submit',e=>{e.preventDefault();saveForm(e.target);});
panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
});
window.addEventListener('hashchange',()=>navigate());
window.addEventListener('resize',()=>{positionMenu();updateStageNav($('.board'));});
window.addEventListener('scroll',e=>{
  if(anchor&&!popup.contains(e.target))closeMenu(false);
},true);

let dragging;
function dragEnd(){
  dragging=null;
  $$('.dragging,.drag-over').forEach(el=>el.classList.remove('dragging','drag-over'));
}
results.addEventListener('dragstart',e=>{
  const card=e.target.closest('[data-card]');
  if(!card)return;
  closeMenu(false);
  dragging=person(card.dataset.card);
  e.dataTransfer.effectAllowed='move';
  e.dataTransfer.setData('text/plain',String(dragging.id));
  requestAnimationFrame(()=>card.classList.add('dragging'));
});
results.addEventListener('dragover',e=>{
  const stage=e.target.closest('.stage');
  if(!stage||!dragging)return;
  e.preventDefault();
  e.dataTransfer.dropEffect='move';
  $$('.stage').forEach(el=>el.classList.toggle('drag-over',el===stage&&Number(stage.dataset.stage)!==dragging.stage));
});
results.addEventListener('dragleave',e=>{
  const stage=e.target.closest('.stage');
  if(stage&&!stage.contains(e.relatedTarget))stage.classList.remove('drag-over');
});
results.addEventListener('drop',e=>{
  const stage=e.target.closest('.stage');
  if(!stage||!dragging)return;
  e.preventDefault();
  const target=dragging;
  dragEnd();moveTo(target,Number(stage.dataset.stage));
});
document.addEventListener('dragend',dragEnd);
navigate();

