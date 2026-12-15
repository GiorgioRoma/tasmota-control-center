import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../custom_components/tasmota_control_center/frontend/cc-lit-runtime.js',import.meta.url),'utf8');
const registry=new Set();
const context=vm.createContext({customElements:{get:name=>registry.has(name)?class{}:undefined},b2:(strings,...values)=>({strings,values})});
vm.runInContext(src.slice(src.indexOf('const nativeTemplateCache =')).replace('export const nativeUiStatus','const nativeUiStatus')+ '\nthis.render=(value)=>nativeHtml`<cc-ha-card class="cc-card"><cc-ha-action id="go" ?disabled=${false}>${value}</cc-ha-action></cc-ha-card><cc-ha-article data-row=${value}>Test</cc-ha-article>`;',context);
let a=context.render('one'), b=context.render('two');
assert.match(a.strings.join(''),/<section data-cc-fallback="ha-card" class="cc-card"><button data-cc-fallback="ha-button" id="go"/);
assert.match(a.strings.join(''),/<article data-cc-fallback="ha-card" data-row=/);
assert.equal(a.strings,b.strings);assert.equal(a.values[1],'one');assert.equal(b.values[1],'two');
registry.add('ha-card');let c=context.render('three');assert.match(c.strings.join(''),/<ha-card class="cc-card"><button data-cc-fallback="ha-button"/);assert.notEqual(c.strings,a.strings);
registry.add('ha-button');let d=context.render('four');assert.match(d.strings.join(''),/<ha-button appearance="plain" variant="neutral" id="go"/);assert.match(d.strings.join(''),/<\/ha-button><\/ha-card>/);assert.equal(d.values[0],false);assert.equal(d.values[1],'four');assert.equal(d.strings.raw.length,d.strings.length);
registry.clear();assert.equal(context.render('five').strings,a.strings);
console.log('PASS: native/fallback tag selection, partial availability, preserved bindings, stable template cache');
vm.runInContext('this.dialog=()=>nativeHtml`<cc-ha-dialog id="detail">Test</cc-ha-dialog>`',context);
assert.match(context.dialog().strings.join(''),/<dialog data-cc-fallback="ha-dialog" id="detail">/);
registry.add('ha-dialog');assert.match(context.dialog().strings.join(''),/<ha-dialog id="detail">/);
console.log('PASS: native detail dialog and fallback');

const frontendDir=new URL('../custom_components/tasmota_control_center/frontend/',import.meta.url);
for(const name of readdirSync(frontendDir)){
 if(!name.endsWith('.js'))continue;
 const code=readFileSync(new URL(name,frontendDir),'utf8');
 assert.doesNotMatch(code,/(?<![\w$.])(?:window\.)?(?:alert|confirm|prompt)\s*\(/,`Native browser popup API found in ${name}`);
}
console.log('PASS: no native alert/confirm/prompt APIs in frontend');

const panel=readFileSync(new URL('../custom_components/tasmota_control_center/frontend/panel.js',import.meta.url),'utf8');
assert.match(panel,/mainTabs\(t\)[\s\S]*?\['backups','Backup dispositivi'\]/);
assert.match(panel,/backupOverview\(\)/);
assert.match(panel,/id="backupAll"/);
assert.match(panel,/data-backup-run=/);
assert.match(panel,/data-backup-verify=/);
assert.doesNotMatch(panel,/<th>Seleziona<\/th><th>Dispositivo<\/th><th>Area<\/th>/);
console.log('PASS: dedicated backup overview, per-device actions, and area-free configuration table');

