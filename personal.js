'use strict';
(()=>{
const P=window.WARGRID_PERSONAL,C=window.WARGRID_CORE,W=window.WARGRID_workspace,$=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.addEventListener('click',fn);return b;};
const id=()=>crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const deviceZone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const zone=()=>W.read().timezone||deviceZone();
const save=(status,message)=>{$(status).textContent=W.save()?message:'Could not persist changes. Keep the app open and export a backup.';};
let noteEdit=null,eventEdit=null,selected=P.dateInZone(new Date(),zone()),month=selected.slice(0,7);
function resetNote(){noteEdit=null;$('journal-form').reset();$('journal-save').textContent='Save note';$('journal-cancel').hidden=true;}
function renderNotes(){
 const query=$('journal-search').value.trim().toLowerCase(),list=$('journal-list');list.replaceChildren();
 const notes=W.read().journal.filter(n=>(n.title+' '+n.body).toLowerCase().includes(query)).slice().sort((a,b)=>b.updated-a.updated);
 for(const n of notes){const card=el('article',undefined,'mini'),body=el('p',n.body,'note-body'),actions=el('div',undefined,'actions');actions.append(btn('Edit',()=>{noteEdit=n.id;$('journal-title').value=n.title;$('journal-body').value=n.body;$('journal-save').textContent='Save changes';$('journal-cancel').hidden=false;$('journal-title').focus();}),btn('Delete',()=>{if(!confirm('Delete this note from this device?'))return;W.read().journal=W.read().journal.filter(x=>x.id!==n.id);if(noteEdit===n.id)resetNote();save('journal-status','Note deleted.');renderNotes();}));card.append(el('h3',n.title),el('small',new Date(n.updated).toLocaleString()),body,actions);list.append(card);}
 if(!notes.length)list.append(el('p',query?'No matching notes.':'No saved notes yet.','muted'));
}
$('journal-form').addEventListener('submit',e=>{e.preventDefault();const title=$('journal-title').value.trim(),body=$('journal-body').value.trim(),notes=W.read().journal;if(!title||!body)return;if(!noteEdit&&notes.length>=60){$('journal-status').textContent='Limit: 60 notes.';return;}const entry={id:noteEdit||id(),title,body,updated:Date.now()};const i=notes.findIndex(n=>n.id===noteEdit);if(i>=0)notes[i]=entry;else notes.push(entry);resetNote();save('journal-status','Note saved.');renderNotes();});
$('journal-search').addEventListener('input',renderNotes);$('journal-cancel').addEventListener('click',resetNote);
function resetEvent(){eventEdit=null;$('event-form').reset();$('event-save').textContent='Add event';$('event-cancel').hidden=true;}
function renderCalendar(){
 const [y,m]=month.split('-').map(Number),grid=$('cal-grid'),today=P.dateInZone(new Date(),zone());grid.replaceChildren();$('cal-month').textContent=new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,1)));
 for(const d of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])grid.append(el('span',d,'calendar-weekday'));
 for(const d of P.monthDays(y,m)){if(!d){grid.append(el('span','','calendar-empty'));continue;}const count=W.read().events.filter(x=>x.date===d).length,b=btn(d.slice(-2),()=>{selected=d;resetEvent();renderCalendar();});b.className='calendar-day';b.setAttribute('aria-label',d+(count?' · '+count+' events':''));b.setAttribute('aria-pressed',String(d===selected));if(d===today)b.classList.add('today');if(count)b.append(el('small',String(count),'event-count'));grid.append(b);}
 $('cal-selected').textContent='Events — '+selected;
 const list=$('event-list');list.replaceChildren();const events=W.read().events.filter(e=>e.date===selected).slice().sort((a,b)=>(a.time||'00:00').localeCompare(b.time||'00:00')||a.title.localeCompare(b.title));
 for(const event of events){const card=el('article',undefined,'mini'),actions=el('div',undefined,'actions');actions.append(btn('Edit',()=>{eventEdit=event.id;$('event-title').value=event.title;$('event-time').value=event.time;$('event-details').value=event.details;$('event-save').textContent='Save changes';$('event-cancel').hidden=false;$('event-title').focus();}),btn('Delete',()=>{if(!confirm('Delete this calendar event?'))return;W.read().events=W.read().events.filter(x=>x.id!==event.id);if(eventEdit===event.id)resetEvent();save('calendar-status','Event deleted.');renderCalendar();}));card.append(el('small',event.time||'All day'),el('h3',event.title),el('p',event.details,'note-body'),actions);list.append(card);}
 if(!events.length)list.append(el('p','No events for this date.','muted'));
 $('cal-prev').disabled=month==='1900-01';$('cal-next').disabled=month==='2100-12';
}
function moveMonth(offset){const [y,m]=month.split('-').map(Number),d=new Date(Date.UTC(y,m-1+offset,1));if(d.getUTCFullYear()<1900||d.getUTCFullYear()>2100)return;month=d.toISOString().slice(0,7);selected=month+'-01';resetEvent();renderCalendar();}
$('cal-prev').addEventListener('click',()=>moveMonth(-1));$('cal-next').addEventListener('click',()=>moveMonth(1));$('cal-today').addEventListener('click',()=>{selected=P.dateInZone(new Date(),zone());month=selected.slice(0,7);resetEvent();renderCalendar();});$('event-cancel').addEventListener('click',resetEvent);
$('event-form').addEventListener('submit',e=>{e.preventDefault();const title=$('event-title').value.trim(),time=$('event-time').value,details=$('event-details').value.trim(),events=W.read().events;if(!title||!C.validDay(selected))return;if(!eventEdit&&events.length>=120){$('calendar-status').textContent='Limit: 120 events.';return;}const event={id:eventEdit||id(),date:selected,title,time,details},i=events.findIndex(x=>x.id===eventEdit);if(i>=0)events[i]=event;else events.push(event);resetEvent();save('calendar-status','Event saved.');renderCalendar();});
const fallbackZones=['UTC','Europe/Ljubljana','Europe/Berlin','Europe/London','Europe/Paris','Europe/Vienna','America/New_York','America/Los_Angeles','Asia/Tokyo','Asia/Singapore','Australia/Sydney','Africa/Johannesburg'];
const zones=[...new Set([...fallbackZones,...(Intl.supportedValuesOf?.('timeZone')||[]),deviceZone(),W.read().timezone].filter(Boolean))].sort();
function addZone(value,label){const option=el('option',label);option.value=value;$('clock-zone').append(option);}
addZone('','Device time zone ('+deviceZone()+')');for(const z of zones)addZone(z,z.replaceAll('_',' '));
const clockCards=[['UTC','UTC'],['Ljubljana','Europe/Ljubljana'],['Berlin','Europe/Berlin'],['New York','America/New_York'],['Tokyo','Asia/Tokyo'],['Sydney','Australia/Sydney']].map(([label,z])=>{const card=el('article',undefined,'mini'),time=el('strong'),date=el('small');card.append(el('h3',label),time,date);$('clock-cards').append(card);return{z,time,date};});
function renderClocks(){const now=new Date(),z=zone(),parts=P.clockParts(now,z);$('clock-label').textContent=z.replaceAll('_',' ');$('clock-time').textContent=parts.time;$('clock-date').textContent=parts.date;for(const c of clockCards){const out=P.clockParts(now,c.z);c.time.textContent=out.time;c.date.textContent=out.date;}}
$('clock-zone').addEventListener('change',()=>{W.read().timezone=$('clock-zone').value;W.save();renderClocks();renderCalendar();});
function syncWorkspace(){resetNote();resetEvent();const saved=W.read().timezone;if(saved&&![...$('clock-zone').options].some(x=>x.value===saved))addZone(saved,saved);$('clock-zone').value=saved;renderNotes();renderCalendar();renderClocks();}
window.addEventListener('wargrid-workspace-change',syncWorkspace);syncWorkspace();setInterval(()=>{if(!document.hidden&&!$('clock').hidden&&(!window.WARGRID_lowPower?.()||Math.floor(Date.now()/1000)%15===0))renderClocks();},1000);window.addEventListener('wargrid-route-change',e=>{if(e.detail==='clock')renderClocks();if(e.detail==='calendar')renderCalendar();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderClocks();});
const dlf='https://www.deutschlandradio.de/streamingdienste-100.html',wnyc='https://wnyc.org/audio-other-formats';
const stations=[
 ['Deutschlandfunk · Germany','https://st01.sslstream.dlf.de/dlf/01/128/mp3/stream.mp3?aggregator=web',dlf],
 ['Deutschlandfunk Kultur · Germany','https://st02.sslstream.dlf.de/dlf/02/128/mp3/stream.mp3?aggregator=web',dlf],
 ['Deutschlandfunk Nova · Germany','https://st03.sslstream.dlf.de/dlf/03/128/mp3/stream.mp3?aggregator=web',dlf],
 ['WNYC 93.9 FM · New York','https://fm939.wnyc.org/wnycfm',wnyc],
 ['WNYC 820 AM · New York','https://am820.wnyc.org/wnycam',wnyc]
];
const audio=$('radio-audio');let generation=0;
stations.forEach(([name],i)=>{const option=el('option',name);option.value=String(i);$('radio-station').append(option);});
function stopAudio(){generation++;audio.pause();audio.removeAttribute('src');audio.load();$('radio-status').textContent='Stopped. Press Play to connect.';}
function radioChoice(){return stations[Number($('radio-station').value)]||stations[0];}
function selectRadio(){stopAudio();const [name,,source]=radioChoice();$('radio-name').textContent=name;$('radio-source').href=source;}
$('radio-station').addEventListener('change',selectRadio);
$('radio-play').addEventListener('click',async()=>{const [name,url]=radioChoice();if(audio.getAttribute('src')!==url){stopAudio();audio.src=url;}const token=++generation;$('radio-status').textContent='Connecting to '+name+'…';try{await audio.play();if(token===generation)$('radio-status').textContent='Playing live public internet audio.';}catch{if(token===generation)$('radio-status').textContent='Stream could not play. Try again or open the official source.';}});
$('radio-stop').addEventListener('click',stopAudio);
audio.addEventListener('playing',()=>{$('radio-status').textContent='Playing live public internet audio.';});
audio.addEventListener('waiting',()=>{if(audio.getAttribute('src'))$('radio-status').textContent='Buffering…';});
audio.addEventListener('pause',()=>{if(audio.getAttribute('src'))$('radio-status').textContent='Paused.';});
audio.addEventListener('error',()=>{if(audio.getAttribute('src'))$('radio-status').textContent='Stream unavailable. Open official source or choose another station.';});
window.addEventListener('wargrid-power-change',e=>{if(e.detail)stopAudio();});selectRadio();$('radio-status').textContent='Press Play to connect to the selected station.';
})();
