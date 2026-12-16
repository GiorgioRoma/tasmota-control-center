// Privacy-preserving diagnostic export: explicit aggregate allowlist, no free text.
const count=(rows,predicate)=>rows.filter(predicate).length;
const list=v=>Array.isArray(v)?v:[];
const number=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
const histogram=(rows,key,allowed)=>Object.fromEntries(allowed.map(k=>[k,count(rows,r=>r?.[key]===k)]));
export function supportReport(input){
 const devices=list(input.devices),journal=list(input.journal),scans=list(input.scans),backups=list(input.backups),ota=list(input.ota);
 const integration=input.integration==='zigbee'?'zigbee':'tasmota';
 return {schema:1,integration,version:typeof input.version==='string'&&/^\d+\.\d+\.\d+(?:-rc\.\d+)?$/.test(input.version)?input.version:null,
 core:typeof input.core==='string'&&/^\d{4}\.\d+\.\d+(?:b\d+)?$/.test(input.core)?input.core:null,
 devices:{total:devices.length,online:count(devices,d=>integration==='zigbee'?d.status==='online':d.online===true),offline:count(devices,d=>integration==='zigbee'?d.status==='offline':d.online===false),signal_missing:count(devices,d=>typeof (integration==='zigbee'?d.displayLqi:d.dbm)!=='number'),battery_low:integration==='zigbee'?count(devices,d=>typeof d.battery==='number'&&d.battery<=20):null},
 configuration:{available:input.journalAvailable===true,operations:journal.length,results:histogram(journal,'status',['verified','state_verified','radio_verified','reporting_verified','acknowledged','pending','unconfirmed'])},
 errors:{inventory:!!input.inventoryError,backup:!!input.backupError,firmware:!!input.otaError,configuration:!!input.journalError,scan:!!input.scanError},
 ...(integration==='zigbee'?{scans:{records:scans.length,results:histogram(scans,'status',['completed','failed','cancelled']),history_samples:number(input.historySamples),scheduled:input.scheduled===true}}:{backup:{archives:backups.length,devices_with_backup:number(input.backedUp),failed:number(input.failedBackups)},firmware:{results:histogram(ota,'state',['ready','current','ahead','blocked','error','unverified'])},mqtt:{active:input.mqtt?.active===true,received:number(input.mqtt?.total),unmatched:number(input.mqtt?.unmatched)}})};
}
export function downloadReport(report,name){
 const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
