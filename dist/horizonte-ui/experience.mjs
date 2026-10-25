// Presentation only: keep the game's existing elements, listeners and saved data.
const header=document.querySelector('.site-header');
const journey=document.querySelector('.journey-panel');
if(header&&journey){
 header.insertBefore(journey,header.querySelector('nav'));
 const label=()=>document.getElementById('journey-btn').setAttribute('aria-label',`Nível ${document.getElementById('home-level').textContent}. ${document.getElementById('home-xp').textContent}. Ver minha jornada.`);
 new MutationObserver(label).observe(journey,{childList:true,characterData:true,subtree:true});label();
}

const dialog=document.getElementById('dialog');
const content=document.getElementById('dialog-content');
let lastSettingsTab='game';
function organizeSettings(){
 if(dialog.dataset.kind!=='settings'||content.querySelector('.settings-tabs'))return;
 const size=content.querySelector('.size-options');
 const rotation=content.querySelector('#rotation-setting')?.closest('label');
 const close=content.querySelector('.primary-button[data-action="close"]');
 if(!size||!rotation||!close)return;
 const gameNodes=[size.previousElementSibling,size,size.nextElementSibling,rotation,rotation.nextElementSibling,content.querySelector('#timer-setting')?.closest('label'),content.querySelector('#vibration-setting')?.closest('label')];
 const soundNodes=[content.querySelector('label[for="ambient-setting"]'),content.querySelector('.ambient-controls'),content.querySelector('#sound-setting')?.closest('label')];
 const progressNodes=[content.querySelector('.sheet-section'),content.querySelector('.settings-version')];
 const tabs=document.createElement('div');tabs.className='settings-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Categorias de ajustes');
 const body=document.createElement('div');body.className='settings-panels';
 const groups=[{id:'game',title:'Jogar',nodes:gameNodes},{id:'sound',title:'Som',nodes:soundNodes},{id:'progress',title:'Progresso',nodes:progressNodes}];
 const buttons=[],panels=[];
 function select(id,focus=false){
  lastSettingsTab=id;dialog.dataset.settingsTab=id;
  for(let i=0;i<groups.length;i++){const active=groups[i].id===id;buttons[i].setAttribute('aria-selected',String(active));buttons[i].tabIndex=active?0:-1;panels[i].hidden=!active;if(active&&focus)buttons[i].focus();}
  dialog.scrollTop=0;body.scrollTop=0;
 }
 for(const group of groups){
  const button=document.createElement('button');button.type='button';button.id=`settings-tab-${group.id}`;button.textContent=group.title;button.setAttribute('role','tab');button.setAttribute('aria-controls',`settings-panel-${group.id}`);button.onclick=()=>select(group.id);
  button.onkeydown=e=>{const index=groups.findIndex(g=>g.id===group.id);let next;if(e.key==='ArrowRight')next=(index+1)%groups.length;if(e.key==='ArrowLeft')next=(index+groups.length-1)%groups.length;if(e.key==='Home')next=0;if(e.key==='End')next=groups.length-1;if(next!==undefined){e.preventDefault();select(groups[next].id,true);}};
  const panel=document.createElement('section');panel.id=`settings-panel-${group.id}`;panel.className='settings-panel';panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);panel.tabIndex=0;
  group.nodes.filter(Boolean).forEach(node=>panel.append(node));tabs.append(button);body.append(panel);buttons.push(button);panels.push(panel);
 }
 content.insertBefore(tabs,close);content.insertBefore(body,close);
 const footer=document.createElement('div');footer.className='settings-footer';footer.append(close);
 const help=document.createElement('div');help.className='settings-help';for(const node of [...content.querySelectorAll('[data-action="tutorial"],[data-action="help"]')])help.append(node);panels[0].append(help);content.append(footer);
 const error=content.querySelector('#progress-error');select(error&&!error.hidden?'progress':lastSettingsTab);
}
if(content)new MutationObserver(organizeSettings).observe(content,{childList:true});
organizeSettings();

const daily=document.getElementById('daily-challenge');
function decorateDaily(){
 const button=daily?.querySelector('#daily-start');if(!button||button.dataset.presented)return;
 const again=button.textContent.includes('novamente');button.dataset.presented='true';button.setAttribute('aria-label',again?'Jogar novamente o desafio de hoje':'Jogar o desafio de hoje');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS('http://www.w3.org/2000/svg','use');svg.setAttribute('aria-hidden','true');use.setAttribute('href','#arrow');svg.append(use);button.replaceChildren(document.createTextNode(again?'Jogar de novo':'Jogar agora'),svg);
}
if(daily){new MutationObserver(decorateDaily).observe(daily,{childList:true});decorateDaily();}
