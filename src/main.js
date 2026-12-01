import { commonQuestions, fictionalCases } from './data/content.js';
import { defaultState, adjustCategory, createDraft, buildExport, steps, nextScreen, previousScreen } from './lib/summary.js';
import { safeDownload } from './lib/dom.js';
import { shell } from './components/layout.js';
import { welcome, concern, details, questions, summary, post, privacy } from './components/screens.js';
import { evaluationGuide } from './components/evaluation.js';

let state=defaultState();
let returnTo='welcome';
const root=document.querySelector('#app');
const views={welcome,concern,details,questions,summary,post,privacy,evaluation:evaluationGuide};

function showNotice(message) { state.notice=message; render(); }
function go(screen) {
  if (screen==='summary' && !state.summary) state.summary=createDraft(state);
  state.screen=screen;state.notice='';render();window.scrollTo(0,0);
}
function render() { root.innerHTML=shell(state,views[state.screen](state)); }
function update(name,value) {
  if(name.startsWith('followup_')) {state.followups[name.slice(9)]=value;}
  else if(name==='category') {state=adjustCategory(state,value);render();return;}
  else if(Object.hasOwn(state,name)) state[name]=value;
  if(name!=='postNotes') state.summary=null;
}
function fileName(name) {return `before-the-visit-${name}.txt`;}
function toCsvValue(value) {return `"${String(value??'').replaceAll('"','""')}"`;}
function downloadEvaluation() {
  const get=id=>document.getElementById(`eval-${id}`)?.value||'';
  const code=get('code').trim();
  if(!/^[a-z\d_-]{1,20}$/i.test(code)) {window.alert('Enter a participant code using letters, numbers, hyphens, or underscores.');return;}
  for(const c of ['notes','app']) {if(get(`${c}-time`)==='' || Number(get(`${c}-time`))<0) {window.alert(`Enter the time for ${c==='app'?'Before the Visit':'ordinary notes'}.`);return;}}
  const header=['participant_code','order','notes_seconds','notes_completeness','notes_ease','notes_preparedness','app_seconds','app_completeness','app_ease','app_preparedness','observations'];
  const values=[code,get('order'),...['notes','app'].flatMap(k=>[get(`${k}-time`),get(`${k}-completeness`),get(`${k}-ease`),get(`${k}-ready`)]),get('observations')];
  safeDownload(`evaluation-${code}.csv`,header.join(',')+'\n'+values.map(toCsvValue).join(',')+'\n','text/csv');
}
function reset() {state=defaultState();returnTo='welcome';go('welcome');}
function action(name) {
 switch(name){
  case 'begin': go('concern');break;
  case 'next': go(nextScreen(state.screen,state.mode));break;
  case 'back': go(previousScreen(state.screen,state.mode));break;
  case 'add-question': state.questions.push('');render();break;
  case 'demo': {
    const c=fictionalCases[0]; state=defaultState();
    Object.assign(state,{mode:'guided',category:c.category,concern:c.concern,freeNotes:c.note,onset:c.onset,frequency:c.frequency,impact:c.impact,questions:[...c.questions],demo:true});
    go('concern');break;
  }
  case 'copy-summary': {
    navigator.clipboard?.writeText(buildExport(state)).then(()=>showNotice('Selected summary copied.'),()=>showNotice('Copy unavailable here. Try Download instead.'));
    break;
  }
  case 'download-summary':safeDownload(fileName('summary'),buildExport(state));showNotice('Your selected summary was downloaded to your device.');break;
  case 'print-summary': {
    const text=buildExport(state);const frame=document.createElement('iframe');frame.style.display='none';document.body.append(frame);
    const doc=frame.contentDocument;const pre=doc.createElement('pre');pre.textContent=text;pre.style.cssText='white-space:pre-wrap;font:15px/1.55 system-ui;padding:24px';doc.body.append(pre);
    frame.contentWindow.focus();frame.contentWindow.print();setTimeout(()=>frame.remove(),1000);break;
  }
  case 'save-post':safeDownload(fileName('post-visit-notes'),state.postNotes||'No follow-up notes entered.');showNotice('Post-visit notes downloaded.');break;
  case 'finish':if(window.confirm('Clear all entered information from this tab? Any downloaded files will remain on your device.'))reset();break;
  case 'privacy':returnTo=state.screen;go('privacy');break;
  case 'evaluation':returnTo=state.screen;go('evaluation');break;
  case 'return':go(returnTo==='privacy'||returnTo==='evaluation'?'welcome':returnTo);break;
  case 'download-evaluation':downloadEvaluation();break;
  default:break;
 }
}
root.addEventListener('click',event=>{
 const target=event.target.closest('button');if(!target)return;
 if(target.dataset.mode){state.mode=target.dataset.mode;render();return;}
 if(target.dataset.nav){if(target.dataset.nav==='welcome'&&state.screen!=='welcome'){if(!window.confirm('Return to the welcome screen? Your current entries will remain in this tab.'))return;}go(target.dataset.nav);return;}
 if(target.dataset.action){action(target.dataset.action);return;}
 if(target.dataset.remove!==undefined){state.questions.splice(Number(target.dataset.remove),1);if(!state.questions.length)state.questions=[''];state.summary=null;render();return;}
 if(target.dataset.suggestion!==undefined){const q=commonQuestions[Number(target.dataset.suggestion)];if(!state.questions.includes(q)){const empty=state.questions.findIndex(x=>!x.trim());if(empty>=0)state.questions[empty]=q;else state.questions.push(q);state.summary=null;}render();}
});
root.addEventListener('input',event=>{
 const t=event.target;
 if(t.dataset.question!==undefined){state.questions[Number(t.dataset.question)]=t.value;state.summary=null;return;}
 if(t.dataset.summary!==undefined){state.summary[t.dataset.summary]=t.value;return;}
 if(t.dataset.summaryQuestion!==undefined){state.summary.questions[Number(t.dataset.summaryQuestion)]=t.value;return;}
 if(t.name)update(t.name,t.value);
});
root.addEventListener('change',event=>{
 const t=event.target;if(t.dataset.include!==undefined){state.included[t.dataset.include]=t.checked;return;}
 if(t.name==='category')update('category',t.value);
});
render();
