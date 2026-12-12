import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
const root=resolve('custom_components',readdirSync('custom_components')[0],'frontend');
const server=createServer((req,res)=>{try{if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:8px;font:14px Arial;--primary-color:#039bc0;--divider-color:#aaa;--card-background-color:#fff;--primary-text-color:#222;--secondary-text-color:#555;--secondary-background-color:#eee}</style><script type="module" src="/cc-lit-advanced.js"></script>');return;}const p=resolve(root,req.url.slice(1));if(!p.startsWith(root+'/'))throw Error('path');res.setHeader('Content-Type','text/javascript');res.end(readFileSync(p));}catch(e){res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
try{
 for(const [w,h] of [[320,568],[390,844],[440,956],[768,1024],[1024,768],[1440,900],[1920,1080]]){
 for(const dark of [false,true]){
 const page=await browser.newPage({viewport:{width:w,height:h}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.evaluate(async dark=>{await customElements.whenDefined('cc-table-v320');if(dark){document.body.style.setProperty('--card-background-color','#222');document.body.style.setProperty('--primary-text-color','#eee');document.body.style.setProperty('--secondary-text-color','#bbb');document.body.style.background='#111';}
 const t=document.createElement('cc-table-v320');t.columns=[{key:'name',label:'Dispositivo',sortable:true},{key:'area',label:'Area',sortable:true},{key:'status',label:'Stato'}];t.rows=Array.from({length:25},(_,i)=>({id:String(i),name:'Dispositivo di prova '+i,statusText:'Online',statusTone:'ok',cells:{area:i%2?'Piano 1':'Piano 2',status:'Online'}}));t.selectable=true;document.body.append(t);await t.updateComplete;},dark);
 await page.waitForTimeout(100);
 const result=await page.evaluate(async()=>{const t=document.querySelector('cc-table-v320'),s=t.shadowRoot;const mobile=t.clientWidth<=600;let opened=null;t.addEventListener('cc-open',e=>opened=e.detail.id);s.querySelector('.device-open').click();if(mobile){t.groupArea=true;await t.updateComplete;}return {mobile,opened,count:s.querySelectorAll('tbody tr:not(.area-heading)').length,groups:s.querySelectorAll('.area-heading').length,overflow:document.documentElement.scrollWidth>innerWidth+1,visible:getComputedStyle(s.querySelector('.compact-status')).display};});
 assert.equal(result.opened,'0');assert.equal(result.count,20);assert.equal(result.overflow,false);if(result.mobile){assert.equal(result.groups,2);assert.notEqual(result.visible,'none');}if(result.mobile){const selection=await page.evaluate(async()=>{const t=document.querySelector('cc-table-v320'),s=t.shadowRoot;const cell=s.querySelector('td[data-select]');const initial=getComputedStyle(cell).display;let events=[];t.addEventListener('cc-select-visible',e=>events.push(e.detail));s.querySelector('.selection-toggle').click();await t.updateComplete;const active=getComputedStyle(cell).display;const control=s.querySelector('.page-selection input');control.click();await t.updateComplete;return {initial,active,count:events[0]?.ids?.length,checked:events[0]?.checked};});assert.equal(selection.initial,'none');assert.notEqual(selection.active,'none');assert.equal(selection.count,20);assert.equal(selection.checked,true);} const details=await page.evaluate(async()=>{
 const {detail41Css,deviceIcon,areaDisplay,technicalLabel,durationDisplay}=await import('/cc-ui.js');
 const t=document.createElement('cc-info-fields-v320');t.heading='Hardware';t.fields=[{id:'a',label:'Modello',value:'Shelly 1'},{id:'b',label:'Indirizzo MAC',value:'AA:BB:CC:DD:EE:FF',copy:true}];document.body.append(t);await t.updateComplete;
 const row=t.shadowRoot.querySelector('dl>div'),cols=getComputedStyle(row).gridTemplateColumns.split(' ').length;
 const style=document.createElement('style');style.textContent=detail41Css;document.head.append(style);
 const d=document.createElement('div');d.className='cc-device-dialog';d.innerHTML='<div class="detailfooter"><div class="detailfooter-left"><button>Backup</button><button>Aggiorna dati</button><details class="cc-more"><summary>Azioni</summary><div><button>Proteggi dispositivo</button></div></details></div></div>';document.body.append(d);
 const menu=d.querySelector('details'),bar=d.querySelector('.detailfooter-left'),before=bar.getBoundingClientRect().height;menu.open=true;const after=bar.getBoundingClientRect().height;
 return {cols,width:t.clientWidth,mobile:innerWidth<=600,before,after,position:getComputedStyle(menu.firstElementChild.nextElementSibling).position,icon:deviceIcon({},[{id:'binary_sensor.d',class:'door'},{id:'sensor.b',class:'battery'}]),area:areaDisplay({areas:{a:{name:'Primo Piano'}}},'primopiano'),power:technicalLabel('Mains'),duration:durationDisplay('0T00:01:06')};
 });if(details.width>230&&details.width<=600)assert.equal(details.cols,2);if(details.mobile){assert.equal(details.position,'absolute');assert.ok(Math.abs(details.before-details.after)<2);}assert.equal(details.icon,'mdi:door-closed');assert.equal(details.area,'Primo Piano');assert.equal(details.power,'Rete elettrica');assert.equal(details.duration,'1 min 6 s');assert.deepEqual(errors,[]);await page.close();console.log('PASS',w,h,dark?'dark':'light');
 }}
}finally{await browser.close();server.close();}
