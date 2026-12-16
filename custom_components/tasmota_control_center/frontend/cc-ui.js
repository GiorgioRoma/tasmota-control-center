import {nothing} from './cc-lit-runtime.js';
import {html} from './cc-lit-runtime.js';
/** Shared Control Center UI 3.0.0. Includes bundled Lit; no CDN. */
export const UI_VERSION = '4.11.0';
export const uiCss = `

:host{--cc-accent:var(--primary-color,#03a9f4);--cc-bg:var(--primary-background-color,#111);--cc-card:var(--card-background-color,#222);--cc-border:var(--divider-color,#444);--cc-text:var(--primary-text-color,#eee);--cc-muted:var(--secondary-text-color,#aaa);--cc-success:var(--success-color,#43a047);--cc-error:var(--error-color,#db4437);--cc-warning:var(--warning-color,#ffa600);--cc-radius:var(--ha-card-border-radius,12px);--cc-gap:12px;--cc-padding:16px;display:block;min-width:0;color:var(--cc-text);background:var(--cc-bg);font-family:inherit;font-size:14px;line-height:1.45}
*,*::before,*::after{box-sizing:border-box}main.cc-main{max-width:1760px;width:100%;margin:auto;padding:16px;min-width:0}button,input,select{font:inherit;color:inherit;border:1px solid var(--cc-border);border-radius:8px;background:var(--cc-card);padding:7px 12px;min-height:36px}button{cursor:pointer}button:disabled{opacity:.5;cursor:not-allowed}button:focus-visible,input:focus-visible,select:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid var(--cc-accent);outline-offset:2px}button.primary{background:var(--cc-accent);color:var(--text-primary-color,#fff);border:0}button:hover:not(:disabled){filter:brightness(1.08)}h1,h2,h3,p{overflow-wrap:anywhere}h1{font-size:22px;font-weight:500;line-height:1.3;margin:0}h2{font-size:18px;font-weight:500;margin:0 0 12px}h3{font-size:15px;font-weight:600;margin:0 0 8px}small,.muted,.cc-caption{color:var(--cc-muted);font-size:12px}.ok{color:var(--cc-success)}.bad{color:var(--cc-error)}.warn{color:var(--cc-warning)}.shield{color:var(--cc-accent)}
.cc-head{display:flex;align-items:center;gap:12px;min-height:56px;flex-wrap:wrap}.cc-head .cc-title{flex:1;min-width:0}.cc-head p{margin:2px 0;color:var(--cc-muted);font-size:12px}.cc-head-actions{display:flex;align-items:center;gap:8px;flex:0 0 auto;flex-wrap:wrap}.cc-head-actions>button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:36px;padding:7px 12px;border:1px solid var(--cc-border);border-radius:8px;background:var(--cc-card);color:var(--cc-text);font:inherit;font-weight:500}.cc-head-actions>button cc-icon-v320{--cc-icon-size:18px}.cc-danger{border-color:var(--cc-error)!important;color:var(--cc-error)!important}.cc-menu{display:none;align-items:center;justify-content:center;flex:none;width:36px;height:36px;padding:0;border:0;background:transparent}.cc-menu cc-icon-v320{--cc-icon-size:24px}.cc-copy cc-icon-v320{--cc-icon-size:16px}
.cc-tabs,nav.detailtabs,main>nav{display:flex;gap:4px;align-items:center;flex-wrap:wrap;border-bottom:1px solid var(--cc-border);margin:8px 0 16px;padding:0}.cc-tabs button,nav.detailtabs button,main>nav button{border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;color:var(--cc-muted);padding:8px 12px;font-weight:500;min-height:40px}.cc-tabs button.active,nav.detailtabs button.active,main>nav button.active{border:0;border-bottom:2px solid var(--cc-accent);color:var(--cc-accent)}
.cc-stats,.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:var(--cc-gap);margin:12px 0 16px}.cc-tile,.tile{background:var(--cc-card);border:1px solid var(--cc-border);border-radius:var(--cc-radius);padding:12px;min-width:0}.cc-tile b,.tile b{display:block;font-size:26px;font-weight:500;margin:4px 0 0}.cc-tile cc-icon-v320{--cc-icon-size:18px;vertical-align:middle;margin-right:6px}.cc-card,article,ha-card,.table,.infogroup{background:var(--cc-card);border:1px solid var(--cc-border);border-radius:var(--cc-radius);padding:var(--cc-padding);min-width:0}.cc-card{display:block;margin:12px 0}.cc-tile{display:block}.cc-table-wrap,.table{overflow:auto;padding:0}.cc-table-wrap{margin-top:12px}table{width:100%;border-collapse:collapse;text-align:left}th,td{padding:9px 10px;border-bottom:1px solid var(--cc-border);text-align:left;overflow-wrap:anywhere}th{font-size:12px;color:var(--cc-muted);font-weight:500}tbody tr:last-child td{border-bottom:0}tbody tr:hover{background:var(--secondary-background-color,rgba(127,127,127,.1))}.cc-tools,.tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0}.cc-tools input,.tools input{flex:1;min-width:140px}.cc-empty{padding:24px;text-align:center;color:var(--cc-muted)}
.infogroups{gap:var(--cc-gap);align-items:stretch}.infogroup h3{font-weight:600}.infogroup dl>div{border-color:var(--cc-border)}.infogroup dd{min-width:0}.copyvalue{color:var(--cc-muted)}.copyvalue:hover,.copyvalue.copied{color:var(--cc-accent)}.iplink{color:var(--cc-accent)}#detail{border-radius:var(--cc-radius);border-color:var(--cc-border);background:var(--cc-card);max-height:92dvh}#detail .devicehead{grid-template-columns:56px minmax(0,1fr) max-content;gap:12px;align-items:center}#detail .chip{width:56px;height:56px;border-radius:var(--cc-radius)}#detail .detailfooter-left{gap:6px}#detail .detailfooter-left button{min-height:36px;white-space:nowrap}#detail .detailtabs{padding:0;background:var(--cc-card)}#detail .backuprow{border-radius:8px}#detail .backupicon{width:36px;height:36px;min-width:36px;padding:6px}#detail .diagnosticraw{border-radius:var(--cc-radius)}.cc-error{color:var(--cc-error);border:1px solid var(--cc-border);padding:12px;border-radius:8px;overflow-wrap:anywhere}.cc-legacy{min-width:0;display:block;margin-top:12px}.cc-legacy>*{width:100%;display:block}
@media(max-width:850px){.cc-head{gap:8px}.cc-menu{display:inline-flex}main.cc-main{padding:12px}#detail .devicehead{grid-template-columns:56px minmax(0,1fr)}#detail .detailfooter{grid-column:1/-1;max-width:100%;overflow-x:auto}.cc-tabs{overflow-x:auto;flex-wrap:nowrap}.cc-tabs button{white-space:nowrap;flex-shrink:0}}
@media(max-width:650px){.cc-stats,.stats{grid-template-columns:repeat(2,minmax(0,1fr))!important}.cc-tools>*{max-width:100%}.cc-card{padding:12px}h1{font-size:20px}}

/* Shared contextual bulk actions: used by both Control Center panels. */
.cc-bulk-toolbar{position:sticky;bottom:max(10px,env(safe-area-inset-bottom));z-index:30;display:grid;grid-template-columns:minmax(180px,.85fr) minmax(0,1.6fr);gap:12px;align-items:center;margin:16px 0 10px;padding:12px 14px;border:1px solid var(--cc-border);border-radius:14px;background:color-mix(in srgb,var(--cc-card) 94%,transparent);box-shadow:0 8px 26px #0005;backdrop-filter:blur(14px);}
.cc-bulk-toolbar__meta{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}.cc-bulk-toolbar__meta strong{font-size:14px}.cc-bulk-toolbar__meta small{display:block;color:var(--cc-muted);font-size:12px}.cc-bulk-toolbar__clear{border:0;background:transparent;color:var(--cc-accent);padding:6px;min-height:32px;white-space:nowrap}
.cc-bulk-toolbar__actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:stretch}.cc-bulk-toolbar__actions>button,.cc-bulk-protection>summary{display:flex;align-items:center;justify-content:center;gap:8px;min-height:42px;width:100%;padding:8px 12px;border:1px solid var(--cc-border);border-radius:9px;background:var(--cc-card);color:var(--cc-text);font:inherit;font-weight:500;cursor:pointer;list-style:none}.cc-bulk-toolbar__actions>button:hover:not(:disabled),.cc-bulk-protection>summary:hover{border-color:var(--cc-accent)}.cc-bulk-toolbar__actions button:disabled{opacity:.45;cursor:not-allowed}.cc-bulk-icon{display:inline-flex;align-items:center;justify-content:center;flex:none}.cc-bulk-icon svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.cc-bulk-protection{position:relative;min-width:0}.cc-bulk-protection>summary::-webkit-details-marker{display:none}.cc-bulk-protection[open]>summary{border-color:var(--cc-accent);color:var(--cc-accent)}.cc-bulk-protection__menu{position:absolute;right:0;bottom:calc(100% + 9px);z-index:40;display:grid;gap:4px;min-width:210px;padding:7px;border:1px solid var(--cc-border);border-radius:10px;background:var(--cc-card);box-shadow:0 8px 24px #0006}.cc-bulk-protection__menu button{width:100%;text-align:left;border:0;background:transparent;padding:10px;border-radius:7px}.cc-bulk-protection__menu button:hover{background:var(--secondary-background-color)}.cc-bulk-toolbar__status{grid-column:1/-1;display:flex;align-items:center;gap:8px;color:var(--cc-muted);font-size:12px;padding-top:4px}.cc-bulk-toolbar__status:empty{display:none}
.cc-filter-panel{margin:8px 0 12px;padding:12px;border:1px solid var(--cc-border);border-radius:12px;background:var(--cc-card)}.cc-filter-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}.cc-filter-grid label{display:grid;gap:5px;min-width:0;color:var(--cc-muted);font-size:12px}.cc-filter-grid select{width:100%;min-width:0}.cc-filter-footer{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px}.cc-filter-footer button{background:transparent;color:var(--cc-accent);border:0}.cc-filter-summary{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:6px 0;color:var(--cc-muted);font-size:12px}.cc-filter-chip{border:1px solid var(--cc-border);border-radius:20px;padding:3px 8px;background:var(--secondary-background-color)}
@media(max-width:850px){.cc-bulk-toolbar{grid-template-columns:1fr;gap:8px}.cc-bulk-toolbar__meta{justify-content:space-between}.cc-filter-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.cc-bulk-toolbar{position:sticky;bottom:max(6px,env(safe-area-inset-bottom));margin:12px 0 6px;padding:9px;border-radius:12px}.cc-bulk-toolbar__actions{gap:5px}.cc-bulk-toolbar__actions>button,.cc-bulk-protection>summary{flex-direction:column;gap:3px;min-height:54px;padding:6px 3px;font-size:12px}.cc-bulk-icon svg{width:18px;height:18px}.cc-bulk-toolbar__meta strong{font-size:13px}.cc-filter-grid{grid-template-columns:1fr 1fr}.cc-filter-footer{align-items:flex-start;flex-direction:column}}

:host([narrow]) .cc-menu{display:inline-flex}

/* Responsive suite layout, based on available panel width. */
main.cc-main{container-type:inline-size;min-width:0} .cc-head .cc-title{min-width:min(260px,100%);overflow-wrap:normal;word-break:normal} .cc-head h1{overflow-wrap:normal;word-break:normal} .cc-head-actions{max-width:100%} .cc-head-actions>*{min-width:0;max-width:100%} .cc-tools select,.tools select{min-width:0;max-width:100%} .cc-table-wrap,.table{max-width:100%} .cc-main>:is(article,ha-card){overflow-x:auto} .cc-main>:is(article,ha-card) table{min-width:max-content} .iplink{white-space:nowrap;overflow-wrap:normal} 
@container (max-width:900px){.cc-head .cc-title{flex:1 1 calc(100% - 55px);min-width:0}.cc-head-actions{flex:1 1 100%;display:flex;flex-wrap:wrap;justify-content:flex-start}.cc-head-actions>button{flex:1 1 140px;white-space:normal;min-height:44px}.cc-head h1{font-size:22px;line-height:1.2}.cc-head p{overflow-wrap:normal}.cc-tools input,.tools input{flex:1 1 100%;min-width:0;width:100%}.cc-tools select{flex:1 1 135px}.cc-tools button,.tools button,.cc-tools select,.tools select{min-height:44px}.z-head>div:first-child{min-width:0;flex:1 1 100%}.z-test-row{grid-template-columns:minmax(0,1fr) auto!important}.z-test-row small{grid-column:1/-1;grid-row:2}.cc-stats,.stats{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
/* Same device modal in both panels. */
 dialog.cc-device-dialog{box-sizing:border-box;width:min(1240px,96vw)!important;max-width:96vw!important;height:auto!important;max-height:92dvh!important;min-height:0!important;padding:20px!important;margin:auto;overflow:auto;background:var(--cc-card);color:var(--cc-text);border:1px solid var(--cc-border);border-radius:var(--cc-radius)} dialog.cc-device-dialog::backdrop{background:#0009}.cc-device-dialog .cc-detail-close{position:sticky!important;right:auto!important;top:0;float:right;z-index:5;min-width:44px;min-height:44px;margin:0 0 8px 8px;background:var(--cc-card);font-size:22px;line-height:1}.cc-device-dialog .devicehead{display:grid!important;grid-template-columns:56px minmax(0,1fr)!important;align-items:center;gap:12px;padding:0!important;margin:0 52px 12px 0}.cc-device-dialog .chip{display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:12px;background:var(--secondary-background-color);flex:none}.cc-device-dialog .deviceintro{min-width:0}.cc-device-dialog .deviceintro h2{margin:0;font-size:22px;overflow-wrap:anywhere}.cc-device-dialog .deviceintro p{margin:4px 0;color:var(--cc-muted)}.cc-device-dialog .detailfooter{grid-column:1/-1;position:static!important;padding:0!important;margin:0!important;background:transparent!important;max-width:100%;overflow:visible!important}.cc-device-dialog .detailfooter-left{display:flex;gap:8px;flex-wrap:wrap}.cc-device-dialog .detailfooter-left button{min-height:40px;white-space:normal!important}.cc-device-dialog .z-groups,.cc-device-dialog .infogroups{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:stretch}.cc-device-dialog .cc-detail-content{clear:both;min-width:0}.cc-device-dialog cc-tabs-v320{margin:8px 0 14px}.cc-device-dialog .cc-detail-shell{padding:0;border:0;margin:0;background:transparent}.cc-device-dialog pre{max-width:100%;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere}
@media(max-width:850px){ dialog.cc-device-dialog{width:100vw!important;max-width:none!important;height:100dvh!important;max-height:none!important;margin:0!important;border-radius:0!important;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom))!important;border:0}.cc-device-dialog .z-groups,.cc-device-dialog .infogroups,.cc-device-dialog .detailgrid{grid-template-columns:1fr!important}.cc-device-dialog .detailgrid>div.wide{grid-column:auto}.cc-device-dialog .detailfooter-left button{flex:1 1 135px;min-height:44px}.cc-device-dialog .deviceintro h2{font-size:20px}.cc-device-dialog .detailfooter-right{overflow-wrap:anywhere}.cc-device-dialog .inlinecontrols{flex-wrap:wrap}.cc-device-dialog input,.cc-device-dialog select{max-width:100%;min-width:0}.cc-device-dialog .backuprow{display:flex;flex-wrap:wrap;min-width:0}.cc-device-dialog .backuprow>*{min-width:0;max-width:100%}}


ha-button{min-width:0;max-width:100%;vertical-align:middle;--ha-button-height:40px}ha-button[disabled]{pointer-events:none}.cc-head-actions>ha-button{flex:0 1 auto}.cc-head-actions>ha-button cc-icon-v320{margin-inline-end:6px}.cc-head .cc-title h1{overflow-wrap:normal;word-break:normal}.cc-head .cc-title p{overflow-wrap:normal}.cc-head-actions{min-width:0;max-width:100%}ha-card.cc-card{border-radius:var(--ha-card-border-radius,var(--cc-radius));background:var(--ha-card-background,var(--card-background-color));border-color:var(--ha-card-border-color,var(--divider-color));border-width:var(--ha-card-border-width,1px);box-shadow:var(--ha-card-box-shadow,none)}@media(max-width:850px){.cc-head-actions>ha-button{flex:1 1 140px;--ha-button-height:44px}.cc-head-actions{width:100%}.cc-head .cc-title{flex:1 1 200px;min-width:0}}

@container(max-width:900px){.cc-head-actions>ha-button{flex:1 1 140px;--ha-button-height:44px}.cc-tools ha-button,.tools ha-button,.z-test-actions ha-button,.detailfooter-left ha-button{--ha-button-height:44px}}

.cc-tools ha-input,.tools ha-input{flex:1;min-width:140px;max-width:100%}@container(max-width:900px){.cc-tools ha-input,.tools ha-input{flex:1 1 100%;width:100%;min-width:0}}
`;

const bulkIcons = {
 backup: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h13l3 3v13H4z"/><path d="M8 4v6h8V4M8 20v-6h8v6"/></svg>`,
 firmware: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 17v4h16v-4"/></svg>`,
 protection: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5v6c0 5 4 8.5 8 11 4-2.5 8-6 8-11V5z"/><path d="m8.5 12 2.3 2.3 4.8-5"/></svg>`
};
/** Contextual action bar. Actions are emitted as data-cc-bulk-action for the host panel. */
export function bulkToolbar({count=0,disabled=false,status='',onProtection}={}) {
 if (!count) return '';
 const n=Number(count);
 return html`<aside class="cc-bulk-toolbar" role="region" aria-label="Azioni sui dispositivi" aria-live="polite">
  <div class="cc-bulk-toolbar__meta"><div><strong>${n} ${n===1?'dispositivo selezionato':'dispositivi selezionati'}</strong><small>Operazioni sui dispositivi selezionati</small></div><button type="button" class="cc-bulk-toolbar__clear" data-cc-bulk-action="clear" ?disabled=${disabled}>Deseleziona</button></div>
  <div class="cc-bulk-toolbar__actions">
   <button type="button" data-cc-bulk-action="backup" ?disabled=${disabled}><span class="cc-bulk-icon">${bulkIcons.backup}</span><span>Backup</span></button>
   <button type="button" data-cc-bulk-action="firmware" ?disabled=${disabled}><span class="cc-bulk-icon">${bulkIcons.firmware}</span><span>Firmware</span></button>
   ${customElements.get("ha-dropdown")&&customElements.get("ha-dropdown-item")&&onProtection?html`<ha-dropdown @wa-select=${ev=>{const action=ev.detail?.item?.value;if(!disabled&&["protect","unprotect"].includes(action))onProtection(action)}}><cc-ha-action slot="trigger" ?disabled=${disabled}>Protezione</cc-ha-action><ha-dropdown-item value="protect" ?disabled=${disabled}>Proteggi selezionati</ha-dropdown-item><ha-dropdown-item value="unprotect" ?disabled=${disabled}>Rimuovi protezione</ha-dropdown-item></ha-dropdown>`:html`<details data-cc-fallback="ha-dropdown" class="cc-bulk-protection"><summary><span class="cc-bulk-icon">${bulkIcons.protection}</span><span>Protezione</span></summary><div class="cc-bulk-protection__menu"><button type="button" data-cc-bulk-action="protect" ?disabled=${disabled}>Proteggi selezionati</button><button type="button" data-cc-bulk-action="unprotect" ?disabled=${disabled}>Rimuovi protezione</button></div></details>`}
  </div>
  <div class="cc-bulk-toolbar__status">${status}</div>
 </aside>`;
}

// Native cards own their surface styling; layout remains shared.
export const nativeSurfaceCss = `ha-card.cc-card,ha-card:not(.cc-tile){border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--divider-color));border-radius:var(--ha-card-border-radius,12px);box-shadow:var(--ha-card-box-shadow,none);background:var(--ha-card-background,var(--card-background-color));} ha-button{max-width:100%;} @media(max-width:850px){ha-button{min-height:44px}}`;
export const fragments = items => items.length ? items : '';
export const menuMarkup = html`<button type="button" class="cc-menu" aria-label="Apri menu Home Assistant" title="Apri menu Home Assistant"><cc-icon-v320 icon="mdi:menu" size="24"></cc-icon-v320></button>`;
export function toggleMenu(host) {host.dispatchEvent(new CustomEvent('hass-toggle-menu',{bubbles:true,composed:true}));}
export function applyNarrow(host,narrow){host.toggleAttribute('narrow',Boolean(narrow));}
export function metric(label,value,tone='',icon='',stat){return html`<cc-metric-lit-v320 .label=${String(label)} .value=${String(value)} .tone=${['ok','bad','warn','shield'].includes(tone)?tone:''} .icon=${icon} data-stat=${stat??''} role="button" tabindex="0"></cc-metric-lit-v320>`;}
export const displayText = value => String(value ?? '—');



/** Search uses HA's current input component when loaded; plain HTML remains usable otherwise. */
export function searchField(value,placeholder){
 return customElements.get('ha-input')
  ? html`<ha-input id="search" type="search" .value=${value} .placeholder=${placeholder} .accessibleLabel=${'Cerca dispositivo'} with-clear></ha-input>`
  : html`<input data-cc-fallback="ha-input" id="search" type="search" .value=${value} .placeholder=${placeholder} aria-label="Cerca dispositivo">`;
}

// Native detail dialog when registered; HTML modal remains the compatibility path.
export function syncDetailDialog(el,show,connected){
 if(!el||!connected)return;
 if(el.localName==='ha-dialog'){if(el.open!==show)el.open=show;return;}
 if(show&&!el.open)el.showModal();else if(!show&&el.open)el.close();
}
export function detailClosed(ev,close){if(ev.target===ev.currentTarget&&ev.target.localName==='ha-dialog')close();}

export const finalResponsiveCss = `.cc-device-heading{display:flex;align-items:center;gap:12px;min-width:0;margin:0 0 12px}.cc-device-heading>div{min-width:0}.cc-device-heading h2,.cc-device-heading p{margin:0 0 4px;overflow-wrap:anywhere}.cc-device-heading p{font-size:var(--ha-font-size-s,14px)}.cc-device-heading+ .detailfooter{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.cc-spinner{display:inline-block} ha-dialog.cc-device-dialog{--ha-dialog-max-width:min(96vw,1100px);--ha-dialog-min-width:min(96vw,1100px);--dialog-content-padding:16px;--mdc-dialog-min-width:min(96vw,1100px);--mdc-dialog-max-width:96vw;--dialog-surface-background:var(--card-background-color)} @media(max-width:850px){ha-dialog.cc-device-dialog{--ha-dialog-max-width:100vw;--ha-dialog-min-width:100vw;--mdc-dialog-min-width:100vw;--mdc-dialog-max-width:100vw;--dialog-content-padding:12px} .cc-head-actions{width:100%;flex-wrap:wrap} .cc-detail-content{min-width:0} }`;

// Read-only secondary tables: actual HA widget where available, semantic HTML fallback.
export function diagnosticTable(labels, rows){return html`<cc-diagnostic-v320 .labels=${labels} .rows=${Array.isArray(rows)?rows.filter(r=>Array.isArray(r)&&r.length===labels.length):[]}></cc-diagnostic-v320>`;}
export function confirmPrompt(host,message){if(host._uiPrompt||!host.isConnected)return Promise.resolve(false);return new Promise(resolve=>{host._uiPrompt={message,resolve};});}
export function intervalPrompt(host,value){if(host._uiPrompt||!host.isConnected)return Promise.resolve(null);return new Promise(resolve=>{host._uiPrompt={message:"Intervallo in minuti (15–1440), 0 per disattivare",resolve,numeric:true,value:String(value)};});}
export function finishPrompt(host,ok){const p=host._uiPrompt;if(!p)return;host._uiPrompt=null;p.resolve(p.numeric?(ok?p.value:null):ok);}
export function promptMarkup(host){return html`<cc-ha-dialog id="ccPrompt" aria-label="Conferma operazione" @closed=${e=>detailClosed(e,()=>finishPrompt(host,false))} @cancel=${e=>{e.preventDefault();finishPrompt(host,false)}}><h2>${host._uiPrompt?.numeric?'Scansione automatica':'Conferma operazione'}</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">${host._uiPrompt?.message||''}</p>${host._uiPrompt?.numeric?(customElements.get('ha-input')?html`<ha-input type="number" min="0" max="1440" .value=${host._uiPrompt.value} label="Minuti" @input=${ev=>{host._uiPrompt.value=String(ev.target.value)}}></ha-input>`:html`<input data-cc-fallback="ha-input" type="number" min="0" max="1440" .value=${host._uiPrompt.value} aria-label="Minuti" @input=${ev=>{host._uiPrompt.value=String(ev.target.value)}}>`):''}<cc-ha-action @click=${()=>finishPrompt(host,false)}>Annulla</cc-ha-action> <cc-ha-action @click=${()=>{const p=host._uiPrompt;if(p?.numeric&&(!/^\d+$/.test(p.value)||!(Number(p.value)===0||(Number(p.value)>=15&&Number(p.value)<=1440)))){host._uiPrompt={...p,message:'Inserire 0 oppure un intervallo compreso tra 15 e 1440 minuti.'};return;}finishPrompt(host,true)}}>Conferma</cc-ha-action></cc-ha-dialog>`;}

export function loadingIndicator(){return customElements.get('ha-progress-ring')?html`<ha-progress-ring indeterminate style="--track-width:2px;--size:18px;vertical-align:middle" aria-label="Operazione in corso"></ha-progress-ring>`:customElements.get('ha-circular-progress')?html`<ha-circular-progress indeterminate size="small"></ha-circular-progress>`:html`<span data-cc-fallback="ha-progress-ring" class="cc-spinner" role="status" aria-label="Operazione in corso">…</span>`;}
export function statusNotice(message,type='info'){return customElements.get('ha-alert')?html`<ha-alert alert-type=${type}>${message}</ha-alert>`:html`<div data-cc-fallback="ha-alert" class=${type==='error'?'cc-error':'z-notice'} role=${type==='error'?'alert':'status'}>${message}</div>`;}
export function detailHeader({name}){return html`<header class="cc-device-heading"><div><h2>${name}</h2></div></header>`;}

// UI 3.0: layout overrides are intentionally last in both panels.
export const ux3Css = `
.cc-head{min-height:48px;align-items:center}.cc-head-actions{justify-content:flex-end}.cc-head-actions ha-button{--ha-button-height:36px;--ha-button-border-radius:var(--ha-border-radius-md,8px)}.cc-device-dialog .detailfooter-left ha-button{--ha-button-height:36px;--ha-button-border-radius:var(--ha-border-radius-md,8px)}.cc-title h1{font-size:21px}.cc-stats,.stats{gap:8px;margin:12px 0}.cc-tools,.tools{gap:8px;align-items:center;max-width:100%;flex-wrap:wrap}.cc-tools ha-input,.tools ha-input,.cc-tools input,.tools input{flex:1 1 260px;min-width:0;max-width:100%;width:auto}.cc-tools cc-select-v320{flex:1 1 135px;max-width:220px}.cc-device-toolbar>ha-button,.cc-device-toolbar>button,.cc-device-toolbar>details{flex:0 0 auto;max-width:100%}.cc-table-wrap,.table{overflow-x:auto;max-width:100%;min-width:0}.cc-device-dialog .cc-detail-close{position:static!important;float:none!important;margin:0!important;min-width:44px;min-height:44px;padding:0;flex:none;background:transparent;border:0;color:var(--secondary-text-color)}.cc-device-dialog .cc-detail-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:12px}.cc-device-dialog .cc-detail-top>div{flex:1;min-width:0}.cc-device-dialog .cc-detail-content{container-type:inline-size;min-width:0;max-width:100%;clear:none}.cc-device-dialog .cc-device-heading{margin:0;gap:10px}.cc-device-dialog .cc-device-heading h2{font-size:20px;line-height:1.3}.cc-device-dialog .cc-device-heading p{margin:2px 0;font-size:13px}.cc-device-dialog .detailfooter{padding:0!important;margin:0 0 8px!important;display:flex!important;position:static!important;background:transparent!important;overflow:visible!important}.cc-device-dialog .detailfooter-left{display:flex!important;flex-wrap:wrap!important;flex-direction:row!important;justify-content:flex-start!important;gap:6px!important;min-width:0;max-width:100%}.cc-device-dialog .detailfooter-left>*{flex:0 1 auto;max-width:100%;min-width:0}.cc-device-dialog .z-groups,.cc-device-dialog .infogroups{grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:start!important;gap:10px}.cc-device-dialog .cc-detail-shell{padding:0!important;margin:0!important;border:0!important;background:transparent!important}.cc-device-dialog .detailbody{padding:0!important;min-width:0}.cc-device-dialog cc-tabs-v320{margin:8px 0 14px}.cc-device-dialog details.cc-more{position:relative;align-self:center;max-width:100%}.cc-more summary,.cc-advanced summary{cursor:pointer;color:var(--primary-color);padding:10px 8px;min-height:36px}.cc-more[open]{border:1px solid var(--divider-color);border-radius:8px;padding:4px}.cc-more>div{display:flex;flex-wrap:wrap;gap:4px}.cc-advanced{margin:12px 0;padding:8px 12px;border:1px solid var(--divider-color);border-radius:var(--ha-card-border-radius,12px)}.cc-advanced>p{color:var(--secondary-text-color)}ha-dialog.cc-device-dialog{--ha-dialog-width-lg:1024px;--dialog-content-padding:16px;--ha-dialog-max-height:92dvh;--ha-dialog-min-height:0;--ha-dialog-max-width:96vw;--ha-dialog-min-width:0;--mdc-dialog-min-width:min(96vw,1024px);--ha-dialog-surface-background:var(--card-background-color)}
@container(max-width:700px){.cc-device-dialog .z-groups,.cc-device-dialog .infogroups{grid-template-columns:1fr!important}.cc-device-dialog .detailfooter-left>*{max-width:100%}.cc-tools cc-select-v320{max-width:none;flex:1 1 120px}.cc-head-actions{justify-content:flex-start}.cc-device-toolbar ha-input,.cc-device-toolbar input{flex:1 1 100%;width:100%}}
@media(max-width:700px){.cc-device-dialog .z-groups,.cc-device-dialog .infogroups{grid-template-columns:1fr!important}ha-dialog.cc-device-dialog{--dialog-content-padding:12px;--ha-dialog-max-width:100vw;--ha-dialog-max-height:100dvh}.cc-head-actions{justify-content:flex-start}.cc-device-dialog .cc-detail-top{gap:4px}}

/* UI 3.1 — consistent inventory controls, keyboard focus and compact details. */
.cc-tools,.cc-device-toolbar{display:grid!important;grid-template-columns:minmax(200px,2fr) repeat(3,minmax(120px,1fr));align-items:center;gap:8px;min-width:0}.cc-tools>*,.cc-device-toolbar>*{min-width:0;max-width:100%;width:100%}.cc-tools cc-select-v320{max-width:none}.cc-filter-reset{justify-self:end;grid-column:1/-1;width:auto!important}.cc-inventory-actions{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}.cc-inventory-actions>*{flex:0 1 auto}.cc-device-dialog .cc-device-heading{align-items:flex-start}.cc-device-dialog .cc-device-heading>div{min-width:0}.cc-device-dialog .cc-detail-close:focus-visible{outline:2px solid var(--primary-color);outline-offset:-2px;border-radius:6px}.cc-device-dialog .cc-detail-content{overflow-wrap:break-word}.cc-device-dialog .cc-detail-content a{overflow-wrap:anywhere}.cc-stats,.stats{grid-auto-rows:1fr}.cc-table-wrap,.table{overflow:visible!important}.cc-inventory-count{font-size:12px;color:var(--secondary-text-color);margin:8px 0}.cc-device-toolbar+ .cc-filter-panel{margin-top:8px}
@container(max-width:900px){.cc-tools,.cc-device-toolbar{grid-template-columns:repeat(2,minmax(0,1fr))}.cc-tools>:first-child,.cc-device-toolbar>:first-child{grid-column:1/-1}.cc-inventory-actions{justify-content:flex-start}}@container(max-width:420px){.cc-tools,.cc-device-toolbar{grid-template-columns:1fr}.cc-inventory-actions>*{min-width:0}}@media(max-width:500px){.cc-tools,.cc-device-toolbar{grid-template-columns:1fr}.cc-inventory-actions{gap:4px}}
`;

// Poll only while visible; no overlapping ticks, bounded retry after a failed read.
export class VisiblePoll {
 constructor(run, interval){this.run=run;this.interval=interval;this.failures=0;this.active=false;this.running=false;this.onVisibility=()=>{clearTimeout(this.timer);if(!document.hidden)this.wake();};}
 start(){if(this.active)return;this.active=true;document.addEventListener('visibilitychange',this.onVisibility);this.wake();}
 stop(){this.active=false;clearTimeout(this.timer);document.removeEventListener('visibilitychange',this.onVisibility);}
 wake(){clearTimeout(this.timer);if(this.active&&!this.running&&!document.hidden)void this.tick();}
 async tick(){if(!this.active||this.running||document.hidden)return;this.running=true;try{const ok=await this.run();this.failures=ok===false?Math.min(5,this.failures+1):0;}catch(_){this.failures=Math.min(5,this.failures+1);}finally{this.running=false;if(this.active&&!document.hidden){const ms=this.failures?Math.min(60000,3000*2**this.failures):this.interval();this.timer=setTimeout(()=>this.tick(),ms);}}}
}
// Read-only timeout. Never retry a write or a destructive command automatically.
export async function boundedRead(promise,ms=12000){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Home Assistant: tempo di risposta esaurito')),ms);})]);}finally{clearTimeout(timer);}}

export const mobile4Css = `
@media(max-width:600px){
main.cc-main{padding:10px 12px;max-width:100%;overflow-x:clip}
.cc-head{gap:6px}.cc-title h1{font-size:20px}.cc-title p{font-size:11px}
.cc-head-actions{gap:4px;justify-content:space-between}
.cc-main[data-section]:not([data-section="overview"])>.cc-stats,.cc-main[data-section]:not([data-section="overview"])>.stats{display:none!important}
.cc-stats,.stats{gap:6px;margin:8px 0}
.cc-tools,.cc-device-toolbar{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px}
.cc-tools>:first-child,.cc-device-toolbar>:first-child{grid-column:1/-1}
.cc-primary-filter{display:flex!important;flex-direction:column;align-items:stretch;gap:2px;font-size:12px}
.cc-primary-filter cc-select-v320{width:100%;min-width:0}
.cc-inventory-actions{gap:4px;align-items:center}
.cc-inventory-actions cc-ha-action{font-size:12px}
.cc-card{padding:12px!important}.cc-card h2{font-size:18px}
.z-alerts{gap:6px!important}.z-alerts .cc-card{padding:8px 12px!important}
.z-alerts p{margin:4px 0!important}.z-alerts small{font-size:12px}
.cc-caption{font-size:12px}
.cc-device-dialog .cc-detail-content{max-width:100%;min-width:0}
}
`;

export const mobileNavCss = `.cc-mobile-nav{display:none}@media(max-width:600px){.cc-main-tabs{display:none!important}.cc-mobile-nav{display:flex;align-items:center;gap:10px;margin:8px 0;font-size:13px;color:var(--secondary-text-color)}.cc-mobile-nav select{flex:1;min-width:0;min-height:44px;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:12px}}`;

// Mobile filter disclosure: native HTML, keyboard accessible, no overlay or focus trap.
export const mobileFilterCss = `
.cc-mobile-filter-toggle,.cc-mobile-filter-done{display:none}
@media(max-width:600px){
.cc-tools.cc-inventory-search,.cc-device-toolbar{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center;gap:8px}
.cc-tools.cc-inventory-search>:first-child,.cc-device-toolbar>:first-child{grid-column:1!important;min-width:0;width:100%!important}
.cc-mobile-filter-toggle{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px 12px!important;width:auto!important;white-space:nowrap;color:var(--primary-text-color);border:1px solid var(--divider-color);border-radius:12px;background:var(--card-background-color)}
.cc-mobile-filter-toggle[aria-expanded=true]{color:var(--primary-color);border-color:var(--primary-color)}
.cc-filter-mobile-field{display:none!important}
.cc-filter-open .cc-filter-mobile-field{display:block!important;grid-column:1/-1;width:100%!important;max-width:none!important}
.cc-tools.cc-inventory-search .cc-filter-reset{display:none}
.cc-tools.cc-inventory-search.cc-filter-open .cc-filter-reset{display:block;grid-column:1/-1}
.cc-mobile-filter-done{display:block!important;grid-column:1/-1;min-height:44px;color:var(--primary-color)}
.cc-filter-panel:not([hidden]){padding:10px!important;margin:6px 0!important}
.cc-filter-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px}
.cc-filter-grid label{min-width:0;display:flex;flex-direction:column;gap:4px}
.cc-filter-grid cc-select-v320{width:100%;min-width:0}
.cc-filter-summary{display:flex;flex-wrap:wrap;gap:4px;font-size:12px}
.cc-inventory-actions{margin:4px 0;gap:4px}
.cc-desktop-view-toggle{display:none!important}
}
`;

export const mobileDetailCss = `
.cc-detail-mobile-nav,.cc-detail-back-label{display:none}
@media(max-width:600px){
ha-dialog.cc-device-dialog{--ha-dialog-min-width:100vw;--ha-dialog-max-width:100vw;--ha-dialog-max-height:100dvh;--ha-dialog-min-height:100dvh;--mdc-dialog-min-width:100vw;--mdc-dialog-max-width:100vw;--dialog-content-padding:0px;--ha-dialog-border-radius:0px}
dialog.cc-device-dialog{position:fixed;inset:0;width:100vw!important;height:100dvh!important;max-height:100dvh!important;max-width:100vw!important;border-radius:0!important;padding:0!important}
.cc-device-dialog .cc-detail-content{box-sizing:border-box;min-height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));padding: max(12px,env(safe-area-inset-top)) 12px max(16px,env(safe-area-inset-bottom));min-width:0}
.cc-device-dialog .cc-detail-top{display:flex!important;align-items:center!important;gap:8px!important;margin-bottom:12px!important}
.cc-device-dialog .cc-detail-close{order:-1;flex:0 0 44px!important;display:flex;align-items:center;justify-content:center}
.cc-device-dialog .cc-detail-close .cc-detail-x{display:none}
.cc-device-dialog .cc-detail-back-label{display:inline-flex}
.cc-device-dialog .cc-device-heading{gap:8px;align-items:center!important}
.cc-device-dialog .cc-device-heading h2{font-size:18px!important;line-height:1.3}
.cc-device-dialog .cc-device-heading p{font-size:12px!important}
.cc-device-dialog .cc-detail-tabs{display:none!important}
.cc-device-dialog .cc-detail-mobile-nav{display:flex;align-items:center;gap:8px;margin:12px 0}
.cc-detail-mobile-nav select{flex:1;min-width:0;min-height:44px;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:10px;padding:8px}
.cc-device-dialog .detailfooter-left{gap:4px!important;flex-wrap:wrap!important}
.cc-device-dialog .detailfooter-left>*{min-height:44px}
.cc-device-dialog .z-groups,.cc-device-dialog .infogroups,.cc-device-dialog .detailgrid{grid-template-columns:minmax(0,1fr)!important;gap:8px!important}
.cc-device-dialog .detailbody,.cc-device-dialog .cc-detail-shell{min-width:0;max-width:100%}
.cc-device-dialog .detailbody a,.cc-device-dialog dd{overflow-wrap:anywhere}
}
`;

// Shared HA theme layer. Keep semantic status colors and native controls.
export const haTheme4Css = `
:host{--cc-card:var(--ha-card-background,var(--card-background-color,#fff));--cc-border:var(--ha-card-border-color,var(--divider-color));--cc-radius:var(--ha-card-border-radius,12px);--cc-gap:8px;--cc-padding:12px;font-family:var(--ha-font-family,inherit);font-size:var(--ha-font-size-m,14px);line-height:1.45;color:var(--primary-text-color);background:var(--primary-background-color)}
main.cc-main{box-sizing:border-box}
.cc-title h1{font-size:var(--ha-font-size-xl,22px);font-weight:500;line-height:1.3}
.cc-title p,.cc-caption{color:var(--secondary-text-color);font-size:var(--ha-font-size-s,12px)}
.cc-card h2,.overview h2{font-size:var(--ha-font-size-l,18px);font-weight:500;line-height:1.35;margin:0 0 8px}
.cc-card h3,.infogroup h3{font-size:var(--ha-font-size-m,14px);font-weight:600;line-height:1.4}
ha-card,.cc-card,article,.infogroup{border-color:var(--cc-border);border-radius:var(--cc-radius);background:var(--cc-card);box-shadow:var(--ha-card-box-shadow,none)}
.cc-card{margin:8px 0}
.cc-card .cc-card{box-shadow:none}
.cc-table-wrap{border:0;background:transparent;box-shadow:none;margin-top:8px}
.cc-inventory-actions,.cc-head-actions,.detailfooter-left{gap:8px}
button,input,select{font-family:inherit;line-height:1.35}
button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
button:disabled{opacity:.5;cursor:not-allowed}
.ok{color:var(--success-color,#43a047)}.bad{color:var(--error-color,#db4437)}.warn{color:var(--warning-color,#ffa600)}.muted{color:var(--secondary-text-color)}
.cc-danger{color:var(--error-color,#db4437)!important}
.cc-filter-chip{background:var(--secondary-background-color);border:0;border-radius:8px;padding:4px 8px;color:var(--primary-text-color)}
@media(max-width:600px){
main.cc-main{padding:8px 12px}
.cc-title h1{font-size:20px}
.cc-title p{font-size:12px}
.cc-head-actions{gap:6px;justify-content:flex-start}
.cc-menu{min-width:44px;min-height:44px}
.cc-stats,.stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.cc-card{margin:8px 0}
.cc-card h2{font-size:17px}
.cc-mobile-nav,.cc-detail-mobile-nav{margin:8px 0}
.cc-inventory-actions>*{min-height:44px}
.cc-device-dialog .detailfooter-left>*{min-height:44px}
}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
`;

// iOS acceptance refinements: one internal scroll surface and an independent action menu.
export const detail41Css = `
@media(max-width:600px){
.cc-device-dialog .cc-detail-content{min-height:0!important;padding:8px 12px max(12px,env(safe-area-inset-bottom,0px))!important}
.cc-device-dialog .cc-detail-top{position:sticky;top:0;z-index:4;background:var(--cc-card);padding:6px 0;margin:0 0 6px!important;border-bottom:1px solid var(--divider-color)}
.cc-device-dialog .cc-detail-close{align-self:center}
.cc-device-dialog .cc-detail-shell{overflow:visible}
.cc-device-dialog .detailfooter{display:block!important;min-width:0}
.cc-device-dialog .detailfooter-left{display:flex!important;align-items:center!important;flex-wrap:nowrap!important;gap:4px!important;position:relative}
.cc-device-dialog .detailfooter-left>cc-ha-action,.cc-device-dialog .detailfooter-left>ha-button,.cc-device-dialog .detailfooter-left>button{flex:1 1 0!important;min-width:0;white-space:normal;overflow-wrap:normal;word-break:normal;font-size:13px}
.cc-device-dialog details.cc-more{position:static!important;flex:0 0 44px!important;padding:0!important;border:0!important;margin:0!important}
.cc-device-dialog details.cc-more summary{display:flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0!important;list-style:none;margin:0!important}
.cc-device-dialog details.cc-more summary::-webkit-details-marker{display:none}
.cc-device-dialog details.cc-more summary .cc-more-text{display:none}
.cc-device-dialog details.cc-more[open]>div{position:absolute;right:0;top:100%;z-index:8;display:flex;flex-direction:column;align-items:stretch;width:min(260px,100%);padding:8px;background:var(--cc-card);border:1px solid var(--divider-color);border-radius:12px;box-shadow:0 4px 16px #0003}
.cc-device-dialog details.cc-more[open]>div>*{min-height:44px;white-space:normal;overflow-wrap:normal}
.cc-device-dialog .cc-detail-mobile-nav{margin:6px 0!important}
.cc-device-dialog .detailfooter-right{margin:0;font-size:12px}
.cc-device-dialog cc-info-fields-v320{height:auto;min-width:0}
}
.cc-more-icon{display:none}
@media(max-width:600px){.cc-more-icon{display:inline-flex}}
`;

// Prefer explicit HA entity metadata; never infer an appliance from its name.
// Protection and connectivity remain separate from the functional icon.
export function deviceIcon(device, entities = [], fallback = 'mdi:devices') {
  if (device?.role === 'Coordinator') return 'mdi:access-point';
  const classes = {
    door:'door-closed',window:'window-closed',garage_door:'garage',opening:'door-open',
    motion:'motion-sensor',occupancy:'motion-sensor',presence:'account',
    moisture:'water-alert',smoke:'smoke-detector',gas:'gas-cylinder',
    carbon_monoxide:'molecule-co',tamper:'shield-alert',vibration:'vibrate',
    temperature:'thermometer',humidity:'water-percent',illuminance:'brightness-5',
    plug:'power-socket-eu',outlet:'power-socket-eu',switch:'toggle-switch',
    shutter:'window-shutter',blind:'blinds',curtain:'curtains',shade:'roller-shade',
    gate:'gate',awning:'awning',damper:'valve',lock:'lock',
    refrigerator:'fridge',washing_machine:'washing-machine',dryer:'tumble-dryer',
    dishwasher:'dishwasher',oven:'stove'
  };
  const domains={alarm_control_panel:'shield-home',lock:'lock',light:'lightbulb',
    climate:'thermostat',fan:'fan',cover:'window-shutter',water_heater:'water-boiler',
    vacuum:'robot-vacuum',valve:'valve',camera:'cctv',humidifier:'air-humidifier',
    media_player:'speaker',switch:'toggle-switch'};
  const ranked=[];
  for(const entity of entities||[]){
    const id=String(entity?.id||entity?.entity_id||'');
    const domain=id.split('.')[0];
    const attrs=entity?.s?.attributes||entity?.attributes||{};
    const category=entity?.category||entity?.entity_category||attrs.entity_category;
    if(category==='diagnostic'||category==='config')continue;
    const cls=entity?.class||entity?.device_class||attrs.device_class;
    if(['battery','signal_strength','power','energy','voltage','current','timestamp','connectivity','duration'].includes(cls))continue;
    const functional=domain==='binary_sensor'||domain==='sensor'||domain==='switch'||domain==='cover'||domain==='lock';
    const mapped= functional?classes[cls]:null;
    const semantic=mapped||domains[domain];
    if(!semantic)continue;
    const explicit=entity?.icon||attrs.icon;
    const icon=typeof explicit==='string'&&/^mdi:[a-z0-9-]+$/.test(explicit)?explicit:'mdi:'+semantic;
    const score=mapped?(domain==='sensor'?30:90):domain==='switch'?50:80;
    ranked.push({icon,score,id});
  }
  ranked.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
  return ranked[0]?.icon || (device?.role==='Router'?'mdi:router-wireless':fallback);
}
export function registeredDeviceEntities(hass, deviceId){
  if(!deviceId||!hass?.entities)return [];
  const registry=Array.isArray(hass.entities)?hass.entities:Object.entries(hass.entities).map(([id,e])=>({...e,entity_id:e?.entity_id||id}));
  return registry.filter(e=>e&&e.device_id===deviceId&&!e.disabled_by&&!e.hidden_by).map(e=>({...e,s:hass.states?.[e.entity_id]}));
}

export const inventory41Css = `
@media(max-width:600px){
.cc-main[data-section=devices] .cc-inventory-intro{display:none}
.cc-main[data-section=devices] .cc-inventory-actions{display:flex;justify-content:flex-end;align-items:center;gap:6px;margin:4px 0}
.cc-main[data-section=devices] .cc-inventory-actions #all{font-size:12px;min-height:44px}
.cc-main[data-section=devices] .table,.cc-main[data-section=devices] .cc-table-wrap{border:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;margin:4px 0!important}
.cc-main[data-section=devices] .cc-inventory-shell{border:0!important;background:transparent!important;box-shadow:none!important;padding:0!important;margin:4px 0!important}
.cc-inventory-count{margin:4px 0;font-size:13px}
.cc-bulk-toolbar{bottom:max(4px,env(safe-area-inset-bottom,0px));padding:8px;gap:4px;margin:8px 0 4px}
.cc-bulk-toolbar__meta small{display:none}
.cc-bulk-toolbar__meta{gap:4px}
.cc-bulk-toolbar__clear{min-height:44px}
.cc-bulk-toolbar__actions>button,.cc-bulk-protection>summary{min-height:48px;padding:4px;gap:2px}
.cc-bulk-toolbar__actions>*{min-width:0}
.cc-bulk-protection__menu{min-width:0;width:min(220px,75vw)}
}
`;

export function areaDisplay(hass,value){
 if(value==null||value==='')return '—';
 const raw=String(value),areas=hass?.areas;
 if(!areas)return raw;
 const entries=Array.isArray(areas)?areas:Object.entries(areas).map(([id,a])=>({...a,area_id:a?.area_id||id}));
 const exact=entries.find(a=>a?.area_id===raw||a?.name===raw);
 if(exact?.name)return exact.name;
 const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const key=norm(raw);if(!key)return raw;
 const matches=entries.filter(a=>a?.name&&(norm(a.name)===key||norm(a.area_id)===key));
 return matches.length===1?matches[0].name:raw;
}
export function technicalLabel(value,language='it'){
 if(value==null||value==='')return '—';
 if(!String(language).startsWith('it'))return String(value);
 const labels={mains:'Rete elettrica',battery:'Batteria',unknown:'Sconosciuto',sibling:'Pari livello',parent:'Genitore',child:'Figlio',none:'Nessuna relazione',previous_child:'Ex figlio',previouschild:'Ex figlio'};
 return labels[String(value).toLowerCase().trim()]??String(value);
}
export function durationDisplay(value){
 if(value==null||value==='')return '—';
 const raw=String(value);const m=raw.match(/^(\d+)T(\d{2}):(\d{2}):(\d{2})$/);
 if(!m)return raw;
 const [,d,h,min,s]=m.map(Number);
 if(h>23||min>59||s>59)return raw;
 return [d?d+' g':'',h?h+' h':'',min?min+' min':'',s||(!d&&!h&&!min)?s+' s':''].filter(Boolean).join(' ');
}

export const polish41Css = `
@media(max-width:600px){
.z-alerts .cc-card{padding:10px!important;display:grid;grid-template-columns:30px minmax(0,1fr);gap:3px 8px;align-items:start}
.z-alert-icon{grid-row:1/5;align-self:start;margin-top:3px;color:var(--error-color)}
.z-alerts .cc-card>button,.z-alerts .cc-card>ha-button{justify-self:start;min-height:44px;text-align:left;padding:0}
.z-alerts .cc-card>p,.z-alerts .cc-card>small,.z-alerts .cc-card>span{grid-column:2;margin:0!important;font-size:12px;overflow-wrap:anywhere}
.z-alerts .cc-card>p.warn{color:var(--secondary-text-color)}
.z-alerts .cc-card>small{color:var(--secondary-text-color)}
.z-head h2{flex:1;min-width:0}
}
.z-alert-icon{display:inline-flex}
`;

export const polish42Css = `
.cc-device-dialog .detailfooter-left{align-items:center!important;gap:8px!important}.cc-device-dialog .detailfooter-left>cc-ha-action{display:inline-flex!important;align-items:center;justify-content:center;border:1px solid var(--divider-color);border-radius:8px;min-height:44px;color:var(--primary-text-color);flex:0 1 auto!important}.cc-action-label{display:inline-flex;align-items:center;justify-content:center;gap:6px;text-align:center;line-height:1.2}.cc-action-label cc-icon-v320{flex:none}.cc-device-dialog details.cc-more{position:relative!important;flex:0 0 44px!important;width:44px;padding:0!important;border:0!important}.cc-device-dialog .cc-more>summary{display:flex!important;align-items:center;justify-content:center;list-style:none;width:44px;height:44px;padding:0!important}.cc-more summary::-webkit-details-marker{display:none}.cc-more .cc-more-text{display:none!important}.cc-more .cc-more-icon{display:inline-flex!important}.cc-device-dialog .cc-more[open]>div{position:absolute!important;top:calc(100% + 6px);right:0;left:auto!important;display:flex!important;flex-direction:column;align-items:stretch;width:max-content;max-width:min(280px,80vw);padding:6px;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:10px;box-shadow:0 6px 20px #0005;z-index:20}.cc-device-dialog .cc-more>div>cc-ha-action{justify-content:flex-start;min-height:44px}.cc-device-dialog .cc-more>summary:focus:not(:focus-visible){outline:none!important}@media(max-width:600px){.cc-device-dialog .detailfooter-left>cc-ha-action{flex:1 1 0!important;min-width:0}.cc-action-label{font-size:13px}}

.cc-device-dialog .detailfooter-left>cc-ha-action,.cc-device-dialog .cc-more>summary{border:1px solid var(--divider-color);border-radius:8px;color:var(--primary-text-color);padding:4px 8px;min-height:44px;box-sizing:border-box}.cc-device-dialog .detailfooter-left>cc-ha-action[disabled]{opacity:.5}.cc-device-dialog .z-group dl>div,.cc-device-dialog .infogroups dl>div{padding:7px 0!important;min-height:0!important}.cc-device-dialog .detailfooter-left{align-items:center!important}

@media(max-width:600px){
.cc-title h1{font-size:18px!important;font-weight:600}
.cc-title p{font-size:11px!important;line-height:1.35}
.cc-head-actions{margin:4px 0!important}
.cc-mobile-nav{gap:6px!important;margin:6px 0!important}
.cc-inventory-actions{flex-wrap:wrap;justify-content:flex-end!important}
.cc-inventory-actions cc-ha-action{color:var(--primary-text-color)}
.cc-inventory-count{font-size:12px!important}
.cc-main[data-section=settings] .cc-settings-group{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:12px;border:1px solid var(--divider-color);border-radius:12px;margin:10px 0}
.cc-settings-group h3,.cc-settings-group p,.cc-settings-group cc-ha-action{grid-column:1/-1;margin:0}
.cc-settings-group label{display:flex;flex-direction:column;gap:4px;font-size:13px;min-width:0}
.cc-settings-group input{box-sizing:border-box;width:100%!important;min-height:44px;font-size:16px}
.cc-settings-group cc-ha-action{justify-self:end;color:var(--primary-color)}
.z-alerts .cc-card>cc-ha-action{grid-column:2;justify-self:start;color:var(--primary-text-color);min-width:0}
.z-alerts .cc-card{gap:2px 6px!important}
}
`;

export const maintenanceCss = `
.cc-maintenance{display:block;min-width:0;margin:12px 0}
.cc-maintenance h2{margin:0 0 8px;font-size:18px;line-height:1.35}
.cc-maintenance h3{margin:18px 0 8px;font-size:15px}
.cc-maintenance p{line-height:1.5;overflow-wrap:anywhere}
.cc-maintenance .cc-maint-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0}
.cc-maintenance .cc-maint-actions button{min-height:44px;font:inherit;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:8px 12px;cursor:pointer}
.cc-maintenance button:disabled{opacity:.5;cursor:default}
.cc-maintenance .cc-maint-actions button:focus-visible,.cc-maintenance input:focus-visible{outline:2px solid var(--primary-color);outline-offset:3px}
.cc-maintenance .cc-maint-setting{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:48px;padding:8px 0;border-bottom:1px solid var(--divider-color)}
.cc-maintenance .cc-maint-setting label{display:flex;align-items:center;gap:10px;min-width:0;cursor:pointer}
.cc-maintenance input[type=checkbox]{width:20px;height:20px;flex:none;accent-color:var(--primary-color)}
.cc-maintenance .cc-maint-list{display:grid;gap:6px;max-height:420px;overflow:auto;overscroll-behavior:contain}
.cc-maintenance .cc-maint-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px;border:1px solid var(--divider-color);border-radius:8px;min-width:0}
.cc-maintenance .cc-maint-row>span{min-width:0;overflow-wrap:anywhere}
.cc-maintenance .cc-maint-row>strong,.cc-maintenance .cc-maint-status{font-variant-numeric:tabular-nums;flex:none}
.cc-maintenance .cc-maint-status{font-size:12px;color:var(--secondary-text-color)}
.cc-maintenance .cc-maint-row small{display:block;color:var(--secondary-text-color);margin-top:4px}
.cc-maintenance .cc-maint-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}
.cc-maintenance .cc-maint-metric{display:flex;flex-direction:column;justify-content:space-between;gap:8px;padding:12px;border:1px solid var(--divider-color);border-radius:10px;min-width:0}
.cc-maintenance .cc-maint-metric strong{font-size:24px;font-variant-numeric:tabular-nums}
.cc-maintenance .cc-maint-metric span{font-size:13px;color:var(--secondary-text-color);overflow-wrap:anywhere}
@media(max-width:600px){
.cc-maintenance .cc-maint-metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.cc-maintenance .cc-maint-actions>*{flex:1 1 130px}
.cc-maintenance .cc-maint-row{gap:8px;padding:8px}
.cc-maintenance .cc-maint-list{max-height:360px}
}
`;

const maintenanceLabels={
 it:{title:'Monitoraggio anomalie',description:'Controlli ogni 5 minuti, con conferma dopo due rilevazioni consecutive. Le notifiche restano in Home Assistant.',refresh:'Aggiorna',enabled:'Monitoraggio automatico',notify:'Notifiche Home Assistant',last:'Ultimo controllo',never:'Non ancora eseguito',error:'Errore acquisizione',active:'Anomalie attive',empty:'Nessuna anomalia registrata.',history:'Registro anomalie',opened:'Rilevata',resolved:'Risolta',load:'Acquisizione dello stato…',disabled:'Monitoraggio disattivato. I dati precedenti sono conservati.',offline:'Dispositivi offline',weak_wifi:'Segnale Wi-Fi debole',backup_failed:'Backup falliti',firmware_error:'Errori firmware',zha_unavailable_entities:'Dispositivi con entità ZHA non disponibili',battery_low:'Batterie basse',scan_failed:'Scansione fallita',configuration_unconfirmed:'Configurazioni non confermate'},
 en:{title:'Anomaly monitoring',description:'Checks every 5 minutes, confirmed after two consecutive observations. Notifications remain in Home Assistant.',refresh:'Refresh',enabled:'Automatic monitoring',notify:'Home Assistant notifications',last:'Last check',never:'Not checked yet',error:'Collection error',active:'Active anomalies',empty:'No recorded anomalies.',history:'Anomaly history',opened:'Detected',resolved:'Resolved',load:'Loading status…',disabled:'Monitoring is disabled. Previous data is retained.',offline:'Offline devices',weak_wifi:'Weak Wi-Fi signal',backup_failed:'Failed backups',firmware_error:'Firmware errors',zha_unavailable_entities:'Devices with unavailable ZHA entities',battery_low:'Low batteries',scan_failed:'Failed scan',configuration_unconfirmed:'Unconfirmed configurations'}
};
export function maintenanceText(language){return maintenanceLabels[language==='it'?'it':'en'];}
export function maintenanceAnomalies({state:a,error,busy=false,language,refresh,configure}){
 const t=maintenanceText(language);
 const rows=(a?.records||[]).slice().reverse();
 const format=v=>v?new Date(v*1000).toLocaleString(language||undefined):t.never;
 return html`<section class="cc-maintenance"><h2>${t.title}</h2><p>${t.description}</p><div class="cc-maint-actions"><button ?disabled=${busy} @click=${refresh}>${t.refresh}</button></div>
 ${error?html`<p role="alert" class="bad">${error}</p>`:nothing}
 ${a?html`<div class="cc-maint-setting"><label><input type="checkbox" .checked=${a.enabled} ?disabled=${busy} @change=${ev=>configure({enabled:ev.target.checked})}> ${t.enabled}</label></div>
 <div class="cc-maint-setting"><label><input type="checkbox" .checked=${a.notify} ?disabled=${busy||!a.enabled} @change=${ev=>configure({notify:ev.target.checked})}> ${t.notify}</label></div>
 <p role="status">${t.last}: ${format(a.last_check)} ${a.error?'· '+t.error:''}</p>${!a.enabled?html`<p>${t.disabled}</p>`:nothing}
 <h3>${t.active}</h3><div class="cc-maint-list">${Object.entries(a.active||{}).length?Object.entries(a.active).map(([k,v])=>html`<div class="cc-maint-row"><span>${t[k]||k}</span><strong>${v}</strong></div>`):html`<p>${t.empty}</p>`}</div>
 <h3>${t.history}</h3><div class="cc-maint-list">${rows.map(r=>html`<div class="cc-maint-row"><span>${t[r.code]||r.code}<small>${format(r.time)}</small></span><span class="cc-maint-status">${t[r.state]||r.state} · ${r.count}</span></div>`)}</div>`:html`<p role="status">${t.load}</p>`}</section>`;
}
