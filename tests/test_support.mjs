import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../custom_components/tasmota_control_center/frontend/cc-support.js',import.meta.url),'utf8');
const {supportReport}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const secret='PRIVATE_SECRET_192.168.1.23_AA:BB:CC:DD:EE:FF';
for(const integration of ['tasmota','zigbee']){
 const r=supportReport({integration,version:'1.0.0-rc.17',core:'2026.12.2',devices:[{name:secret,mac:secret,ieee:secret,online:true,status:'online',battery:15,displayLqi:100,dbm:-60},{name:secret,online:false,status:'offline'}],journal:[{status:'unconfirmed',before:secret,after:secret,error:secret}],journalAvailable:true,scans:[{status:'failed',error:secret}],backups:[{data:secret,mac:secret}],ota:[{state:'error',url:secret}],mqtt:{active:true,total:4,subscriptions:[secret]},inventoryError:secret});
 assert.equal(r.devices.total,2);assert.equal(r.devices.offline,1);assert.equal(r.devices.signal_missing,1);assert.equal(r.configuration.results.unconfirmed,1);assert.equal(r.errors.inventory,true);
 assert.ok(!JSON.stringify(r).includes(secret));
 assert.ok(!JSON.stringify(r).includes('192.168.1.23'));
}
assert.equal(supportReport({version:secret,core:secret}).version,null);
console.log('PASS support export privacy and counts');
