import {sections,allFields,labelFor} from './fields.js';
import {translations} from './i18n.js';
const $=id=>document.getElementById(id);
let lang='en',record=null,requests=[],phone='';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=k=>translations[lang]?.[k]||k;
const views=['loginView','applicationView','dashboardView','adminView','setupView'];
function show(id){views.forEach(x=>$(x).hidden=x!==id);$('notice').hidden=true;}
function notice(s){$('notice').textContent=s;$('notice').hidden=false;}
function renderFields(){const previous=Object.fromEntries(new FormData($('applicationForm')).entries());$('formFields').innerHTML=sections.map(s=>`<div class="form-section"><h3>${esc(lang==='kn'?s.kn:s.en)}</h3><div class="fields-grid">${s.fields.filter(f=>f[3]!=='disabled').map(([key,en,kn,type,required])=>`<div class="field ${type==='textarea'?'full-span':''}"><label for="f_${key}">${esc(lang==='kn'?kn:en)}${required?' *':''}<small>${esc(lang==='kn'?en:kn)}</small></label>${key==='mobile'?`<input id="f_mobile" name="mobile" readonly value="${esc(phone)}">`:type==='textarea'?`<textarea id="f_${key}" name="${key}" rows="3" maxlength="1000" ${required?'required':''}></textarea>`:type==='select'?`<select id="f_${key}" name="${key}"><option value="">—</option><option value="Yes">Yes / ಹೌದು</option><option value="No">No / ಇಲ್ಲ</option></select>`:`<input id="f_${key}" name="${key}" type="${type}" ${required?'required':''} ${type==='number'?'min="0" max="130"':''}>`}</div>`).join('')}</div></div>`).join('');Object.entries(previous).forEach(([k,v])=>{const el=document.getElementsByName(k)[0];if(el&&k!=='mobile')el.value=v;});}
function renderDashboard(){if(!record)return;$('dashboardTitle').textContent=[record.data.firstName,record.data.surname].filter(Boolean).join(' ');$('dashboardSub').textContent='DEMO-001 · '+phone;$('applicationDetails').innerHTML=`<p><span class="status">DEMO ONLY</span></p><div class="detail-grid">${allFields.filter(f=>f[3]!=='disabled').map(f=>`<div class="detail"><div class="key">${esc(labelFor(f[0],lang))}</div><div class="val">${esc(record.data[f[0]]||'—')}</div></div>`).join('')}</div>`;$('correctionField').innerHTML=allFields.filter(f=>f[3]!=='disabled'&&f[0]!=='mobile').map(f=>`<option value="${esc(f[0])}">${esc(labelFor(f[0],lang))}</option>`).join('');$('myCorrections').innerHTML=requests.map(r=>`<div class="request"><b>${esc(labelFor(r.field,lang))}</b> — Pending (demo)<p>${esc(r.value)}</p><small>${esc(r.reason)}</small></div>`).join('')||'<p>No requests yet / ಇನ್ನೂ ವಿನಂತಿಗಳಿಲ್ಲ</p>';}
function translate(){document.documentElement.lang=lang;document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));$('languageButton').textContent=lang==='en'?'ಕನ್ನಡ':'English';renderFields();renderDashboard();}
$('year').textContent=new Date().getFullYear();$('setupView').hidden=true;$('adminView').hidden=true;
const banner=document.createElement('div');banner.className='demo-banner';banner.innerHTML='<strong>DEMONSTRATION ONLY / ಪ್ರಾಯೋಗಿಕ ಆವೃತ್ತಿ</strong> — No real OTP, no database, and no application is submitted. Use fictional information only. / ನೈಜ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಬೇಡಿ.';document.querySelector('main').prepend(banner);
$('loginDesc').textContent='Demo login only — enter a fictional 10-digit number. No SMS is sent.';
$('loginNote').textContent='No real identity verification. Demo data stays in this browser tab only.';
$('sendOtp').textContent='Preview portal / ಮಾದರಿ ನೋಡಿ';
$('phoneForm').onsubmit=e=>{e.preventDefault();phone=$('phone').value;show(record?'dashboardView':'applicationView');renderFields();renderDashboard();};
$('applicationForm').onsubmit=e=>{e.preventDefault();if(record){show('dashboardView');return;}const data=Object.fromEntries(new FormData(e.currentTarget).entries());record={data};show('dashboardView');renderDashboard();notice('Demo application saved in this tab only. Nothing was submitted to the temple.');};
$('requestCorrection').onclick=()=>{$('correctionPanel').hidden=!$('correctionPanel').hidden;};
$('correctionForm').onsubmit=e=>{e.preventDefault();requests.push({field:$('correctionField').value,value:$('correctionValue').value,reason:$('correctionReason').value});e.currentTarget.reset();renderDashboard();notice('Demo correction request added locally.');};
for(const id of ['logout1','logout2','logout3'])$(id).onclick=()=>{show('loginView');$('phone').value='';};
$('languageButton').onclick=()=>{lang=lang==='en'?'kn':'en';translate();};
translate();show('loginView');
