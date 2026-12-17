import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const root=resolve('custom_components/tasmota_control_center/frontend');
const output=resolve('dashboard-screenshots');mkdirSync(output,{recursive:true});
const version=JSON.parse(readFileSync(resolve(root,'../manifest.json'),'utf8')).version;
const tag='tcc-panel-v'+version.replace(/\D/g,'');
const server=createServer((req,res)=>{try{
 if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font:14px Arial;--primary-color:#039bc0;--divider-color:#ccc;--card-background-color:#fff;--primary-background-color:#f5f5f5;--primary-text-color:#222;--secondary-text-color:#555;--secondary-background-color:#eee;background:var(--primary-background-color);color:var(--primary-text-color)}</style><script type="module" src="/panel.js"></script>');return;}
 const p=resolve(root,new URL(req.url,'http://localhost').pathname.slice(1));if(!p.startsWith(root+'/'))throw Error('path');res.setHeader('Content-Type','text/javascript');res.end(readFileSync(p));
 }catch(e){res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
const translationErrors=[];
const captureSections=new Set(["overview","devices","backups","diagnostics"]);
try{
 for(const [w,h] of [[390,844],[1440,1000]])for(const dark of [false,true]){
 const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,locale:'en-GB'});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.evaluate(async ({tag,dark,n})=>{
 await customElements.whenDefined(tag);
 if(dark){for(const [k,v] of Object.entries({'--card-background-color':'#252525','--primary-background-color':'#111','--primary-text-color':'#eee','--secondary-text-color':'#bbb','--divider-color':'#444','--secondary-background-color':'#333'}))document.body.style.setProperty(k,v);}
 const panel=document.createElement(tag),now=Date.now()/1000;
 const anomalies={enabled:true,notify:false,active:{offline:2,weak_wifi:1},records:[{time:now-600,code:'configuration_unconfirmed',state:'opened',count:1}],last_check:now,error:false};
 const journal=[];
 const names=['Entrance light','Study plug','Kitchen sensor','Terrace light','Living room device','Workshop plug','Bedroom sensor','Hallway light'];
 const devices=names.map((name,i)=>({name,mac:'0200000000'+String(i).padStart(2,'0'),ip:'192.0.2.'+(i+10),brand:'Demo',model:i%2?'Shelly 1':'Sonoff Basic',area:i%2?'First floor':'Second floor',firmware:'16.0.0',online:i<6,dbm:-52-i*5,wifi_ssid:'Demo',wifi_bssid:'02:00:00:00:00:01',last_seen:now-120}));
 const zdevices=names.map((name,i)=>({ieee:'02:00:00:00:00:00:00:'+String(i).padStart(2,'0'),name,manufacturer:'Demo',model:i%2?'Motion sensor':'Smart plug',area_id:i%2?'first':'second',available:i<6,device_type:i%2?'EndDevice':'Router',power_source:i%2?'Battery':'Mains',lqi:i===6?null:210-i*21,rssi:-45-i*6,last_seen:now-120,neighbors:[],routes:[],entities:[{entity_id:'sensor.demo_'+i+'_battery'}]}));
 const states=Object.fromEntries(zdevices.map((d,i)=>['sensor.demo_'+i+'_battery',{state:String(95-i*11),attributes:{device_class:'battery',unit_of_measurement:'%'}}]));
 const backups={records:devices.slice(0,5).map((d,i)=>({id:'demo'+i,mac:d.mac,name:d.name,firmware:d.firmware,size:4096,created:now-3600,verified_at:now-60})),report:[],jobs:{},critical:[devices[0].mac],threshold:-75,retention:5,schedule:60};
 const scan={status:'completed',records:[{origin:'manual',status:'completed',elapsed:120,saved:true,started:now-120,finished:now}],auto_enabled:true,interval_minutes:60};
 const responses={'tasmota_control_center/inventory':{devices,discovery:{full_minutes:60,known_minutes:2},mqtt:{active:true,total:42},scanning:false},'tasmota_control_center/backup':backups,'tasmota_control_center/ota':{rows:[]},'zha/devices':zdevices,'config/area_registry/list':[{area_id:'first',name:'First floor'},{area_id:'second',name:'Second floor'}],'config/entity_registry/list':[],'zigbee_control_center/history/get':{history:[],meta:{legacy_import:{status:'completed'}}},'zigbee_control_center/scan/status':scan};
 panel.hass={language:'en',user:{is_admin:true},config:{version:'2026.12.2'},states,areas:{},devices:{},entities:{},callWS:async msg=>msg.type.endsWith('/anomalies')?anomalies:msg.type.endsWith('/configuration_history')?journal:responses[msg.type]??{},callService:async()=>{}};
 document.body.append(panel);
 if(n==='tasmota'){panel.data=devices;panel.backups=backups;panel.ota={rows:[]};panel.mqtt={active:true,total:42};}
 else{panel._zhaDevices=zdevices;panel._areas={first:'First floor',second:'Second floor'};panel._scanState=scan;}
 panel._anomalies=anomalies;panel.requestUpdate();await panel.updateComplete;
 },{tag,dark,n:'tasmota'});
 for(const section of ["overview","devices","configuration","backups","configuration-history","mqtt","wifi","activity","diagnostics","settings"]){
 await page.evaluate(async ({tag,section})=>{const panel=document.querySelector(tag);panel.section=section;panel.requestUpdate();await panel.updateComplete;},{tag,section});
 await page.waitForTimeout(150);
 const result=await page.evaluate(tag=>{const p=document.querySelector(tag),s=p.shadowRoot;return {heading:s.querySelector('h1')?.textContent,section:s.querySelector('main')?.dataset.section,overflow:document.documentElement.scrollWidth>innerWidth+2,body:s.querySelector('main')?.innerText||''};},tag);
 assert.ok(result.heading, 'panel heading missing');assert.equal(result.section,section);assert.equal(result.overflow,false,section+' horizontal overflow');
 if(section==='diagnostics')assert.ok(result.body.includes('Anomaly monitoring'),'maintenance panel missing');
 // Inspect visible text, including nested open shadow roots. Do not alter rendered content.
 const visibleText=await page.evaluate(()=>{const out=[];function visit(el){if(el.nodeType===3){if(el.parentElement&&el.textContent.trim())out.push(el.textContent.trim());return;}if(el.nodeType!==1&&el.nodeType!==11)return;if(el.nodeType===1){const style=getComputedStyle(el);if(el.hidden||style.display==='none'||style.visibility==='hidden'||['SCRIPT','STYLE','TEMPLATE'].includes(el.tagName))return;}if(el.shadowRoot)visit(el.shadowRoot);for(const child of el.childNodes)visit(child);}visit(document.body);return out.join(' ');});
 try{assert.doesNotMatch(visibleText,/\b(?:Dispositivi|Dispositivo|Panoramica|Impostazioni|Diagnostica|Configurazioni|Configurazione|Storico|Aggiorna|Aggiornamento|Protetti|Protetto|Protezione|Segnale debole|Segnale non rilevato|Gestione dispositivi|Tutti gli stati|Esporta|Sezione|Anomalie rilevate|Stato delle sorgenti|Nessun|Nessuna|Scansione|Batterie basse|Batteria bassa|In corso|In coda|Da verificare|Completato|Fallito|Annullato|Ultimo backup|Piano [12]|Rete elettrica|ore|giorni|campioni|nodi|collegamenti|debole|salvato|Telemetria|Riconnessione|Pausa|Salvataggio|Antirimbalzo|relè|Modalità|sottoscritti|senza BSSID|in errore|continuo|completa|interrogati|Rilevati|Archivio persistente)\b/i,section+' contains untranslated labels: '+visibleText);}catch(e){translationErrors.push(section+' '+w+' '+(dark?'dark':'light')+': '+e.message);continue;}
 if(w===1440&&!dark) console.log('English UI '+section+': '+visibleText);
 if(captureSections.has(section)) await page.screenshot({path:resolve(output,section+'-'+w+(dark?'-dark':'-light')+'.png'),fullPage:true});
 }
 await page.evaluate(async tag=>{const panel=document.querySelector(tag);panel.section='overview';panel.hass={...panel.hass,language:'it'};panel.requestUpdate();await panel.updateComplete;},tag);
 assert.match(await page.evaluate(tag=>document.querySelector(tag).shadowRoot.querySelector('main').innerText,tag),/Inventario e diagnostica/,'Italian locale was not preserved');
 assert.deepEqual(errors,[]);await page.close();
 }
 assert.deepEqual(translationErrors,[],'English localization failures');
 console.log('PASS all dashboard sections in English; Italian locale preserved; 16 screenshots');
}finally{await browser.close();server.close();}
