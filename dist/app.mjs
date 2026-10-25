import {ProgressStore,attemptKey,validSession,resumableSessions,migrateSession,restoreOrder,applyCompletion,escapeText} from './flow.mjs?v=1.4.0';
import {COUNTS,XP_BATCH,makePuzzle,tracePiece,shuffledPieceOrder,pieceAt,levelFromXP,earnedBatchXP,completionBonus,formatTime} from './engine.mjs?v=1.3.2-release';
import {REWARDS,xpForLevel,nextReward,unlockedBetween,restoreLoose,snapRadius,dropGroup,colorFamily,regionMatches,dailyChallenge} from './mechanics.mjs?v=1.3.2-release';
import {BONUS_SCENES,EXTRA_SCENES,ANIMAL_SCENES,FLOWER_SCENES,VARIETY_SCENES,EXPANSION_SCENES,ALL_SCENES,DESTINATIONS,BASE_SCENES,MAX_PHOTOS,MAX_PHOTO_CHARS,photoScene,initialRotations,pinchCamera} from './adventure.mjs?v=1.3.2-release';
import {normalizeJournal,recordJournal,passportCount,stampTier,dayMissions,JOURNEY_MISSIONS,missionStatus,claimMission,connectedSize} from './journal.mjs?v=1.3.2-release';
import {matchesScene,matchesCategory,interleaveScenes} from './catalog.mjs?v=1.3.2-release';
import {Ambience} from './ambience.mjs?v=1.3.2-release';
import {TableHistory} from './comfort.mjs?v=1.3.2-release';
import {MAX_BACKUP_BYTES,serializeProgress,parseProgress,mergeProgress,progressSummary} from './progress.mjs?v=1.5.0';
import {COMPACT_QUERY,SIDE_TRAY_QUERY,observeViewport,comfortZoom,cameraCenter,panAtCenter,restoreCamera} from './viewport.mjs?v=1.3.2-release';
import {VirtualTray} from './tray.mjs?v=1.5.0';
import {trayIntent,boundPan,zoomAt,edgeVelocity,normalizeTray} from './interaction.mjs?v=1.5.0';

const $=id=>document.getElementById(id);
const brandStyles=getComputedStyle(document.documentElement);
const boardColors={surface:brandStyles.getPropertyValue('--hz-surface').trim()||'#FFFDF8',line:brandStyles.getPropertyValue('--hz-slate-400').trim()||'#91A59A',border:brandStyles.getPropertyValue('--hz-border').trim()||'#CFDFD5',focus:brandStyles.getPropertyValue('--hz-focus').trim()||'#1C634E',reward:brandStyles.getPropertyValue('--hz-reward').trim()||'#F6C76B',rewardInk:brandStyles.getPropertyValue('--hz-amber-900').trim()||'#795318',ink:brandStyles.getPropertyValue('--hz-text').trim()||'#153E36'};
const icon=name=>`<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const landscapes=[
 {id:'alpine',title:'Lago esmeralda',category:'Montanhas',label:'MONTANHAS & LAGOS',description:'Um refúgio entre montanhas e reflexos.',location:'Inspiração alpina',src:'assets/alpine.png',credit:'Imagem criada com IA · ferramenta de imagens OpenAI'},
 {id:'tropical',title:'Enseada dos sonhos',category:'Praias',label:'MAR & PRAIA',description:'Águas transparentes e uma brisa de liberdade.',location:'Inspiração tropical',src:'assets/tropical.png',credit:'Imagem criada com IA · ferramenta de imagens OpenAI'},
 {id:'sakura',title:'Jardim de cerejeiras',category:'Jardins',label:'JARDINS & FLORES',description:'Uma ponte, mil flores e um instante de paz.',location:'Inspiração japonesa',src:'assets/sakura.png',credit:'Imagem criada com IA · ferramenta de imagens OpenAI'},
 {id:'lavender',title:'Campos de lavanda',category:'Jardins',label:'JARDINS & FLORES',description:'O sol se despede entre flores de lavanda.',location:'Bélgica',src:'assets/lavender.jpg',credit:'Tom Swinnen · Pexels',url:'https://www.pexels.com/photo/purple-lavender-on-field-during-sunset-723880/'},
 {id:'forest',title:'Luz da floresta',category:'Florestas',label:'FLORESTAS & VERDE',description:'Siga a luz por entre as árvores.',location:'Um mergulho no verde',src:'assets/forest.jpg',credit:'Serg Alesenko · Pexels',url:'https://www.pexels.com/photo/sunlight-over-trees-in-forest-17316718/'},
 {id:'dunes',title:'Dunas douradas',category:'Desertos',label:'DESERTOS & DUNAS',description:'Ondas de areia desenhadas pelo vento.',location:'Estados Unidos',src:'assets/dunes.jpg',credit:'Stephen Leonardi · Pexels',url:'https://www.pexels.com/photo/golden-sand-dunes-at-sunset-in-desert-28639218/'},
 {id:'waterfall',title:'Queda serena',category:'Florestas',label:'ÁGUA & FLORESTA',description:'A força da água, a calma da natureza.',location:'Sri Lanka',src:'assets/waterfall.jpg',credit:'Elvi Madushanka · Pexels',url:'https://www.pexels.com/photo/landscape-with-waterfall-12343661/'},
 {id:'aurora',title:'Dança das luzes',category:'Montanhas',label:'CÉU & MONTANHAS',description:'Um espetáculo de luz sobre as montanhas.',location:'Aurora boreal',src:'assets/aurora.jpg',credit:'Adi K · Pexels',url:'https://www.pexels.com/photo/stunning-aurora-borealis-over-mountain-landscape-28909952/'},
 {id:'tuscany',title:'Colinas da Toscana',category:'Campos',label:'CAMPOS & COLINAS',description:'O horizonte se abre em suaves colinas.',location:'Itália',src:'assets/tuscany.jpg',credit:'Duc Tinh Ngo · Pexels',url:'https://www.pexels.com/photo/scenic-tuscan-landscape-with-rolling-hills-29751733/'},
 {id:'sunset',title:'Última luz do mar',category:'Praias',label:'MAR & PÔR DO SOL',description:'O céu encontra o mar em tons de despedida.',location:'Um instante à beira-mar',src:'assets/sunset.jpg',credit:'Ray Bilcliff · Pexels',url:'https://www.pexels.com/photo/sea-coast-at-sunset-20727997/'}
];
const achievementDefs=[['first','Primeiro horizonte','Complete sua primeira paisagem.'],['border','O caminho das bordas','Monte todas as bordas de um quebra-cabeça.'],['hundred','Olhar de explorador','Complete uma paisagem com 100 peças ou mais.'],['fivehundred','Grande aventura','Complete uma paisagem com 500 peças ou mais.'],['thousand','Mil pequenos passos','Complete uma paisagem de 1.000 peças.'],['all','Volta ao mundo','Complete as 10 paisagens originais.']];
let storageOK=true;
const progressStore=new ProgressStore({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)},navigator.locks,onStorageChange);
function readStore(){return progressStore.read();}
const stored=readStore();
const state={sessions:{},completed:{},xp:0,achievements:{},daily:{},sound:false,photos:[],rotation:false,ambient:'off',ambientVolume:.3,showTimer:true,tutorialDone:stored.helpSeen===true,...stored};
state.photos=Array.isArray(state.photos)?state.photos:[];
landscapes.push(...BONUS_SCENES,...EXTRA_SCENES,...ANIMAL_SCENES,...FLOWER_SCENES,...VARIETY_SCENES,...EXPANSION_SCENES,...state.photos.map(photoScene));
const ambience=new Ambience();
let tutorialStep=-1,boardLayer=null,holePath=null,layerDirty=true,appActive=true;
const thumbnailCache=new Map();
if(!state.daily||typeof state.daily!=='object')state.daily={};
if(!state.style||typeof state.style!=='object')state.style={theme:'garden',frame:'natural'};
if(!state.sessions||typeof state.sessions!=='object')state.sessions={};
if(!state.completed||typeof state.completed!=='object')state.completed={};
if(!state.achievements||typeof state.achievements!=='object')state.achievements={};
if(!Number.isFinite(state.xp)||state.xp<0)state.xp=0;
try{state.journal=normalizeJournal(state.journal);}catch{state.journal=normalizeJournal();}
let passportFilter='all',sceneQuery='';
let selected=0,count=20,filter='Todas',game=null,puzzle=null,picture=null,placed=new Set(),order=[],selection=null,edgesOnly=false,view='home',paused=false,showGhost=false,zoom=1,baseScale=1,pan={x:0,y:0},size={w:0,h:0},keyboardCell=0,hintId=null,hintUntil=0,toastTimer,drag=null,paintQueued=false;
const canvas=$('board'),ctx=canvas.getContext('2d'),imageCache=new Map(),pointerMap=new Map();
let loose=[],pieceColors=[],colorFilter='all',regionFilter='all',suppressClickUntil=0,suppressedPiece=null,rewardTimer;
let starting=false,cameraSaveTimer,movedControls=[],pendingImport=null;
let entryTicket=0,pendingEntry=null,lastLaunch=null,entryReturn='home',homeScroll=0,homeFocus=null,lastClockSave=0;
let blockTrayClick=false,cameraMotion=null,boardBounds=null,frameTime=0,lastBoardTap=null,trayReset=false;

const tableHistory=new TableHistory();
$('game-save-warning').after($('coach'));
state.traySize=state.traySize==='large'?'large':'standard';state.vibration=state.vibration!==false;
const compactMedia=matchMedia(COMPACT_QUERY),sideTrayMedia=matchMedia(SIDE_TRAY_QUERY);
const isCompact=()=>compactMedia.matches;
const tray=new VirtualTray($('pieces'),{renderItem:renderTrayPiece,side:()=>sideTrayMedia.matches,large:()=>state.traySize==='large',onRange:updateTrayRange,onSettled:()=>{if(view==='game'&&!drag)saveGame();}});
const quickEdges=document.createElement('button');quickEdges.id='quick-edges-btn';quickEdges.className='chip';quickEdges.setAttribute('aria-pressed','false');quickEdges.innerHTML=icon('puzzle')+'<span>Bordas</span>';document.querySelector('.mobile-tray-actions').prepend(quickEdges);
$('mobile-hint-btn').innerHTML=icon('spark')+'<span>Dica</span>';$('mobile-hint-btn').setAttribute('aria-label','Mostrar dica');
const traySummary=document.createElement('div');traySummary.id='tray-filter-summary';traySummary.className='tray-filter-summary';traySummary.hidden=true;traySummary.innerHTML='<span id="tray-filter-copy"></span><button type="button">Limpar</button>';traySummary.querySelector('button').onclick=clearTrayFilters;document.querySelector('.tray-row').before(traySummary);
const organizer=document.createElement('div');organizer.className='organizer-controls';organizer.id='organizer-controls';organizer.hidden=true;organizer.innerHTML='<select id="color-filter" aria-label="Filtrar peças por cor"><option value="all">Todas as cores</option><option value="blue">Azuis</option><option value="green">Verdes</option><option value="warm">Tons quentes</option><option value="light">Claras</option><option value="dark">Escuras</option></select><select id="region-filter" aria-label="Filtrar peças por região"><option value="all">Imagem inteira</option><option value="0">Parte de cima</option><option value="1">Centro</option><option value="2">Parte de baixo</option></select>';
document.querySelector('.tray-heading').after(organizer);
const organizeButton=document.createElement('button');organizeButton.className='chip';organizeButton.id='organize-btn';organizeButton.textContent='Organizar';organizeButton.setAttribute('aria-expanded','false');document.querySelector('.tray-actions').prepend(organizeButton);
organizeButton.onclick=()=>showTools();
$('tools-btn').onclick=()=>showTools();$('mobile-hint-btn').onclick=()=>$('hint-btn').click();$('map-btn').onclick=()=>showMap();
$('color-filter').onchange=e=>{colorFilter=e.target.value;refreshFilters();};$('region-filter').onchange=e=>{regionFilter=e.target.value;refreshFilters();};
const milestoneLabel=document.createElement('div');milestoneLabel.className='journey-panel';milestoneLabel.innerHTML=`<button id="journey-btn"><span class="level-circle" id="home-level">1</span><span class="journey-copy"><strong id="home-rank">Explorador</strong><span id="home-xp">0 / 100 XP</span><span class="xp-track"><span id="home-xp-bar"></span></span></span>${icon('arrow')}</button>`;
document.querySelector('.intro-note').replaceWith(milestoneLabel);
const gameLevel=document.createElement('button');gameLevel.id='game-level';gameLevel.className='game-level';gameLevel.title='Sua jornada';document.querySelector('.game-progress').prepend(gameLevel);
function commitProgress(next){const ok=progressStore.write(next);storageOK=ok;onStorageChange();return ok;}
function save(){return commitProgress(state);}
function requireSave(next){if(!commitProgress(next))throw new Error('Não foi possível salvar. Seu progresso anterior foi preservado.');}
function sessionKey(id,n,rotating=false){return `${id}:${n}${rotating?':rotate':''}`;}
const builtCompleted=()=>BASE_SCENES.filter(id=>state.completed[id]).length;
const sceneReady=l=>!l.level||levelFromXP(state.xp).level>=l.level;
function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').classList.add('visible');toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),isCompact()?2200:3200);}
function localDay(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function updateLevel(){const l=levelFromXP(state.xp);$('home-level').textContent=l.level;$('home-rank').textContent=l.title;$('home-xp').textContent=`${l.current} / ${l.needed} XP`;$('home-xp-bar').style.width=`${l.percent}%`;$('game-level').innerHTML=`${icon('spark')} Nível ${l.level} <span>${l.current}/${l.needed} XP</span><i class="game-xp-track" aria-hidden="true"><i style="width:${l.percent}%"></i></i>`;applyStyles();}
function addXP(amount,message){if(!amount)return;const before=levelFromXP(state.xp);state.xp+=amount;const after=levelFromXP(state.xp);updateLevel();if(after.level>before.level){toast(`Novo nível ${after.level}! ${after.title} · +${amount} XP`);sound(true);celebrate(15);const prizes=unlockedBetween(before.level,after.level);if(prizes.length){clearTimeout(rewardTimer);$('reward-toast').innerHTML=`<strong>Nível ${after.level} · Nova recompensa!</strong><span>${prizes.map(p=>p.title).join(' e ')}. Toque para ver.</span>`;$('reward-toast').hidden=false;rewardTimer=setTimeout(()=>$('reward-toast').hidden=true,6500);}}else toast(`${message} · +${amount} XP`);}
function unlock(id){if(state.achievements[id])return;state.achievements[id]=true;const a=achievementDefs.find(x=>x[0]===id);setTimeout(()=>toast(`Conquista: ${a[1]}`),1800);}
function updateHome(){
 $('collection-number').textContent=passportCount(state);updateLevel();
 const sessions=resumableSessions(state,landscapes.filter(sceneReady));
 $('home-title').textContent=sessions.length?'Seu horizonte espera':'Encontre sua próxima paisagem';
 $('home-copy').textContent=sessions.length?'Continue sua montagem ou descubra outro lugar.':'Escolha um lugar e monte no seu ritmo.';
 $('gallery-title').textContent=sessions.length?'Escolher outra paisagem':'Paisagens';
 const hub=$('resume-hub');hub.hidden=!sessions.length;
 if(sessions.length){
  const [key,session]=sessions[0],scene=landscapes.find(l=>l.id===session.scene),pct=Math.round(session.placed.length/session.count*100);
  hub.innerHTML='<article class="resume-card"><div class="resume-summary"><img src="'+escapeText(scene.src)+'" alt="'+escapeText(scene.title)+'"><div><h2>'+escapeText(scene.title)+'</h2><p>'+escapeText(sessionDescription(session))+'</p><div class="resume-progress"><span style="width:'+pct+'%"></span></div><small>'+session.placed.length+' de '+session.count.toLocaleString('pt-BR')+' peças · '+pct+'%</small></div></div><button class="primary-button flow-action" data-resume-key="'+escapeText(key)+'">Continuar montagem</button></article><button class="flow-link" id="all-sessions">Ver partidas em andamento</button>';
  $('all-sessions').onclick=showSessions;
 }
 $('resume-btn').hidden=true;
 renderGallery();renderDaily();updateStartLabel();renderJournalHub();onStorageChange();
}
function sessionDescription(session){
 return session.count.toLocaleString('pt-BR')+' peças'+(session.rotating?' · Com rotação':'')+(session.challengeDate?' · Desafio de '+session.challengeDate.split('-').reverse().join('/'):'');
}
function showSessions(){
 const sessions=resumableSessions(state,landscapes.filter(sceneReady));
 const rows=sessions.map(([key,session])=>{const scene=landscapes.find(l=>l.id===session.scene);return '<button class="session-row" data-resume-key="'+escapeText(key)+'"><img src="'+escapeText(scene.src)+'" alt=""><span><strong>'+escapeText(scene.title)+'</strong><small>'+escapeText(sessionDescription(session))+'</small><small>'+session.placed.length+' de '+session.count+' peças · '+formatTime(session.elapsed)+'</small></span></button>';}).join('');
 openDialog('<h2>Partidas em andamento</h2><p class="sheet-description">Escolha onde continuar. Cada montagem guarda seu próprio progresso.</p><div class="session-list">'+(rows||'<p>Nenhuma montagem em andamento.</p>')+'</div>','sessions');
}
function renderGallery(){
 $('gallery').innerHTML=interleaveScenes(landscapes.map((l,i)=>({l,i})).filter(({l})=>!l.custom&&matchesCategory(l,filter)&&matchesScene(l,sceneQuery))).map(({l,i})=>`<button class="landscape-card ${sceneReady(l)?'':'locked-card'}" ${sceneReady(l)?'':'disabled'} data-scene="${i}" aria-label="Escolher ${l.title}" aria-pressed="${selected===i}"><div class="card-image"><img loading="lazy" src="${l.src}" alt="${l.title}"><span class="card-check">${icon('check')}</span>${state.completed[l.id]?'<span class="completed-tag">✓ Concluída</span>':''}</div><div class="card-text"><strong>${l.title}</strong><span>${sceneReady(l)?l.location:`Libera no nível ${l.level}`}</span></div></button>`).join('');
 const activeSessions=resumableSessions(state,landscapes);
 for(const button of $('gallery').querySelectorAll('[data-scene]')){
  const scene=landscapes[+button.dataset.scene],matches=activeSessions.filter(([,session])=>session.scene===scene.id);
  if(!matches.length)continue;
  const badge=document.createElement('span');badge.className='active-tag';
  badge.textContent=matches.length>1?matches.length+' montagens em andamento':Math.round(matches[0][1].placed.length/matches[0][1].count*100)+'% · '+matches[0][1].count+' peças';
  button.querySelector('.card-image').append(badge);
 }
 $('theme-select').value=filter;const results=$('gallery').querySelectorAll('[data-scene]').length;document.querySelector('.gallery-total').textContent=sceneQuery||filter!=='Todas'?`${results} ${results===1?'imagem encontrada':'imagens encontradas'}`:`${ALL_SCENES.length} imagens para montar`;$('clear-search').hidden=!sceneQuery;if(!results)$('gallery').innerHTML='<p class="catalog-empty">Nenhuma imagem por aqui.<br><button data-catalog-reset>Limpar busca e filtros</button></p>';
}
function chooseScene(index){if(!landscapes[index])return;selected=index;const l=landscapes[index];$('featured-img').src=l.src;$('featured-img').alt=l.title;$('featured-title').textContent=l.title;$('featured-category').textContent=l.label;$('featured-description').textContent=l.description;$('photo-index').textContent=l.custom?'FOTO':String(index+1).padStart(2,'0');$('photo-total').textContent=l.custom?'':` / ${ALL_SCENES.length}`;renderGallery();updateStartLabel();}
function selectedSession(){
 const session=state.sessions[attemptKey(landscapes[selected].id,count,!!state.rotation)];
 return validSession(session)&&session.placed.length<session.count?session:null;
}
function updateStartLabel(){
 const active=selectedSession(),finished=state.sessions[attemptKey(landscapes[selected].id,count,!!state.rotation)];
 $('start-btn').querySelector('span').textContent=active?'Continuar montagem':validSession(finished)&&finished.placed.length===finished.count?'Jogar novamente':'Começar montagem';
 $('quick-start').textContent='Escolher paisagem';
 $('quick-scene').textContent=landscapes[selected].title;$('quick-count').textContent=count.toLocaleString('pt-BR')+' peças';
 if(view==='preparation')renderPreparation();
}
function startSelected(){return startGame(selected,count,false,null,!!state.rotation);}
function renderPreparation(){
 const scene=landscapes[selected],active=selectedSession(),box=$('prep-progress');
 $('prep-count-label').textContent=count.toLocaleString('pt-BR')+' peças';
 $('prep-mode').hidden=!state.rotation;$('prep-mode').textContent='Com rotação de peças · bônus de conclusão ampliado';
 $('restart-btn').hidden=!active;
 document.querySelector('.prep-helper').hidden=!!active;$('prep-save-note').hidden=!!active;
 $('prep-save-note').textContent=progressStore.issue||progressStore.temporary?'Vamos confirmar o salvamento antes de entrar.':'O progresso será salvo neste navegador.';
 const others=resumableSessions(state,landscapes.filter(sceneReady)).filter(([,session])=>session.scene===scene.id&&session!==active);
 if(active){
  const pct=Math.round(active.placed.length/active.count*100);
  box.hidden=false;box.innerHTML='<strong>Sua montagem em andamento</strong><div class="resume-progress"><span style="width:'+pct+'%"></span></div><p>'+active.placed.length+' de '+active.count+' peças · '+pct+'%</p><p>Tempo de jogo: '+formatTime(active.elapsed)+'</p>';
 }else if(others.length){
  const [key,session]=others[0];box.hidden=false;box.innerHTML='<p>Você tem uma montagem de '+escapeText(sessionDescription(session))+' em andamento.</p><button class="flow-link" data-resume-key="'+escapeText(key)+'">Continuar '+session.count+' peças</button>';
  $('prep-save-note').textContent='A montagem de '+session.count+' peças será preservada.';
  const current=state.sessions[attemptKey(scene.id,count,!!state.rotation)];if(!validSession(current)||current.placed.length<current.count)$('start-btn').querySelector('span').textContent='Começar com '+count.toLocaleString('pt-BR')+' peças';
 }else{box.hidden=true;box.replaceChildren();}
}
function showView(next){
 if(next!=='game')cameraMotion=null;
 view=next;
 for(const id of ['home','preparation','entry','game'])$(id+'-view').hidden=id!==next;
 document.body.classList.toggle('playing',next==='game');
}
function openPreparation(index=selected,record=true){
 if(starting)return;
 if(view==='home'){homeScroll=window.scrollY;homeFocus=document.activeElement;}
 if(view==='game')saveGame();
 chooseScene(index);showView('preparation');renderPreparation();window.scrollTo(0,0);
 if(record)history.pushState({hzView:'preparation',scene:landscapes[index].id},'','#preparar');
 $('prep-heading').focus({preventScroll:true});
}
function startByKey(key,historyMode='push'){
 const session=state.sessions[key];if(!validSession(session)){toast('Não foi possível recuperar esta montagem. Os dados foram preservados.');return;}
 const index=landscapes.findIndex(l=>l.id===session.scene);if(index<0)return;
 if($('dialog').open)closeDialog();
 return startGame(index,session.count,false,session.challengeDate??null,!!session.rotating,historyMode);
}
function chooseCount(n){count=n;$('piece-count').value=n;document.querySelectorAll('.count-option').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.count===n)));$('difficulty-label').textContent=n<=40?'Leve':n<=100?'Tranquilo':n<=300?'Desafiador':n<=600?'Avançado':'Especialista';$('count-note').textContent=n<=40?'Um pequeno desafio para desacelerar.':n<=100?'Um pouco mais de tempo para você.':n<=300?'Uma aventura para montar no seu ritmo.':'Use o zoom para explorar os pequenos detalhes.';updateStartLabel();}
$('count-options').innerHTML=[20,60,100,300,500,1000].map(n=>`<button class="count-option" data-count="${n}" aria-pressed="false">${n.toLocaleString('pt-BR')}</button>`).join('');
$('piece-count').innerHTML=COUNTS.map(n=>`<option value="${n}">${n.toLocaleString('pt-BR')} peças</option>`).join('');
$('count-options').onclick=e=>{const b=e.target.closest('[data-count]');if(b)chooseCount(+b.dataset.count);};$('piece-count').onchange=e=>chooseCount(+e.target.value);
$('gallery').onclick=e=>{if(e.target.closest('[data-catalog-reset]')){filter='Todas';sceneQuery='';$('scene-search').value='';document.querySelectorAll('.filter').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));renderGallery();return;}const b=e.target.closest('[data-scene]');if(!b)return;openPreparation(+b.dataset.scene);};
$('filters').innerHTML=['Todas','Novidades',...new Set(['Animais','Flores',...landscapes.filter(l=>!l.custom).map(l=>l.category)])].map(f=>`<button class="filter" aria-pressed="${filter===f}" data-filter="${f}">${f}</button>`).join('');
$('filters').onclick=e=>{const b=e.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;document.querySelectorAll('.filter').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderGallery();};
function loadImage(src){if(imageCache.has(src))return imageCache.get(src);const promise=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>{imageCache.delete(src);reject(new Error('Não foi possível carregar a paisagem.'));};im.src=src;});if(imageCache.size>=4)imageCache.delete(imageCache.keys().next().value);imageCache.set(src,promise);return promise;}
async function startGame(index=selected,n=count,fresh=false,challengeDate=null,rotating=!!state.rotation,historyMode='push'){
 if(starting)return;
 if(view==='game')saveGame();
 if(view==='home'){homeScroll=window.scrollY;homeFocus=document.activeElement;}
 entryReturn=view==='preparation'?'preparation':'home';
 const canRefresh=!progressStore.temporary&&!['write','conflict'].includes(progressStore.issue);
 const ticket=++entryTicket;starting=true;pendingEntry=null;lastLaunch=[index,n,fresh,challengeDate,rotating,historyMode];
 const scene=landscapes[index];
 if(!scene||!COUNTS.includes(n)||!sceneReady(scene)){starting=false;toast('Esta montagem não está disponível.');return;}
 if($('dialog').open)closeDialog();
 stopTutorial(false);cancelDrag();pointerMap.clear();gesture=null;clearTimeout(cameraSaveTimer);
 showView('entry');window.scrollTo(0,0);
 $('entry-image').src=scene.src;$('entry-scene').textContent=scene.title+' · '+n.toLocaleString('pt-BR')+' peças';
 $('entry-heading').textContent='Preparando sua montagem…';$('entry-main').dataset.phase='loading';
 for(const id of ['entry-failure','entry-load-error'])$(id).hidden=true;
 for(const id of ['entry-loader','entry-message','entry-cancel','entry-preserved'])$(id).hidden=false;
 $('entry-heading').focus({preventScroll:true});
 try{
  const [im]=await Promise.all([loadImage(scene.src),progressStore.acquire()]);
  if(ticket!==entryTicket)return;
  const key=attemptKey(scene.id,n,rotating,challengeDate),existing=state.sessions[key];
  if(existing&&(!validSession(existing)||existing.scene!==scene.id||existing.count!==n||!!existing.rotating!==rotating))throw new Error('Não foi possível recuperar esta montagem. Os dados foram preservados.');
  let session;
  if(fresh||!existing||existing.placed.length===n){
   session={scene:scene.id,count:n,seed:crypto.getRandomValues(new Uint32Array(1))[0],placed:[],elapsed:0,order:shuffledPieceOrder(n),hints:0,challengeDate,attemptId:crypto.randomUUID?.()??('run:'+Date.now()+':'+crypto.getRandomValues(new Uint32Array(2)).join(':')),createdAt:Date.now(),puzzleVersion:1};
   if(rotating){session.rotating=true;session.rotations=initialRotations(n,session.seed);}
  }else session=migrateSession(existing,key);
  if(session.puzzleVersion!==1)throw new Error('Atualize o Horizonte para abrir esta montagem. Os dados foram preservados.');
  session.imageRatio??=im.naturalWidth/im.naturalHeight;session.lastPlayedAt=Date.now();
  const nextPuzzle=makePuzzle(n,session.imageRatio,session.seed),colors=sampleColors(nextPuzzle,im);
  pendingEntry={ticket,key,session,index,n,im,nextPuzzle,colors,historyMode,canRefresh};
  commitEntry();
 }catch(error){
  if(ticket!==entryTicket)return;
  $('entry-heading').textContent='Sua montagem está preservada';
  $('entry-load-error').hidden=false;$('entry-load-error').querySelector('h2').textContent='Não foi possível abrir a montagem';
  $('entry-load-error').querySelector('p').textContent=error.message;
  for(const id of ['entry-loader','entry-message','entry-cancel','entry-preserved'])$(id).hidden=true;
 }
}
function commitEntry(temporary=false){
 temporary||=progressStore.temporary;
 const candidate=pendingEntry;if(!candidate||candidate.ticket!==entryTicket)return;
 const next={...state,sessions:{...state.sessions,[candidate.key]:candidate.session},last:candidate.key};
 if(!temporary&&!commitProgress(next)){
  $('entry-heading').textContent='Sua montagem está pronta';
  $('entry-failure').hidden=false;$('entry-main').dataset.phase='failure';
  $('entry-error-reason').textContent=storageExplanation();
  for(const id of ['entry-loader','entry-message','entry-cancel','entry-preserved'])$(id).hidden=true;
  return;
 }
 if(temporary)progressStore.temporary=true;
 const {session,index,n,im,nextPuzzle,colors,key,historyMode}=candidate;
 state.sessions[key]=session;state.last=key;state.revision=next.revision??state.revision;
 game=session;puzzle=nextPuzzle;picture=im;placed=new Set(session.placed);order=restoreOrder(n,session.order,session.seed);
 thumbnailCache.clear();tray.reset();cameraMotion=null;layerDirty=true;selection=null;showGhost=false;hintId=null;keyboardCell=0;zoom=1;pan={x:0,y:0};paused=false;selected=index;count=n;
 const savedTray=normalizeTray(session.tray,n);edgesOnly=savedTray.edges;colorFilter=savedTray.color;regionFilter=savedTray.region;
 document.body.dataset.rotating=String(!!game.rotating);
 showView('game');window.scrollTo(0,0);
 const scene=landscapes[index];$('game-title').textContent=scene.title;$('game-subtitle').textContent=sessionDescription(game);
 $('reference-img').src=scene.src;$('reference-panel').hidden=true;$('reference-btn').setAttribute('aria-pressed','false');$('reference-btn').querySelector('span').textContent='Imagem';$('edges-btn').setAttribute('aria-pressed','false');updateSoundLabel();
 $('board-tip').textContent='Selecione uma peça e toque no tabuleiro.';
 tableHistory.clear();loose=restoreLoose(puzzle,game.loose,placed);pieceColors=colors;$('color-filter').value=colorFilter;$('region-filter').value=regionFilter;organizer.hidden=true;
 resize();const camera=restoreCamera(puzzle,game.camera,baseScale,isCompact());zoom=camera.zoom;pan=camera.pan;clampPan();renderTray();if(savedTray.anchor!==null)tray.setItems(remaining(),{anchor:savedTray.anchor});updateProgress();applyStyles();
 pendingSeconds=0;lastTick=performance.now();lastClockSave=game.elapsed;starting=false;pendingEntry=null;
 if(historyMode!=='none')history[history.state?.hzView==='home'?'pushState':'replaceState']({hzView:'game',key},'','#partida');
 onStorageChange();syncAmbience();canvas.focus({preventScroll:true});
 if(!state.tutorialDone){state.helpSeen=true;if(!progressStore.temporary)save();beginTutorial();}
}
function cancelEntry(){
 ++entryTicket;starting=false;pendingEntry=null;
 if(entryReturn==='preparation'){showView('preparation');renderPreparation();$('prep-heading').focus({preventScroll:true});}
 else goHome(true);
}
$('start-btn').onclick=()=>startSelected();
$('quick-start').onclick=()=>openPreparation();
$('quick-count').onclick=()=>openPreparation();
$('resume-btn').onclick=()=>{const item=resumableSessions(state,landscapes.filter(sceneReady))[0];if(item)startByKey(item[0]);};
$('prep-back').onclick=()=>goHome();
$('all-counts-btn').onclick=showCounts;
$('entry-cancel').onclick=cancelEntry;$('entry-back').onclick=cancelEntry;$('entry-return').onclick=cancelEntry;$('entry-load-return').onclick=cancelEntry;
$('entry-retry').onclick=async()=>{
 const previous=progressStore.issue;
 await progressStore.acquire();
 if(progressStore.writable&&pendingEntry?.canRefresh&&['other-tab','read','conflict'].includes(previous)){
  const fresh=progressStore.read();
  if(!progressStore.issue){Object.assign(state,fresh);game=null;puzzle=null;picture=null;loose=[];landscapes.splice(ALL_SCENES.length,landscapes.length-ALL_SCENES.length,...(state.photos??[]).map(photoScene));goHome(true);history.replaceState({hzView:'home'},'','#inicio');toast('Progresso atualizado. Escolha a montagem para continuar.');return;}
 }
 if(previous==='conflict'&&!pendingEntry?.canRefresh){retrySave();return;}
 commitEntry();
};
$('entry-temporary').onclick=()=>commitEntry(true);
$('entry-reload').onclick=()=>{const args=lastLaunch;starting=false;startGame(...args);};
$('restart-btn').onclick=()=>openDialog('<h2>Recomeçar esta montagem?</h2><p class="flow-restart-note">As peças, os grupos e o tempo desta tentativa serão reiniciados. Suas outras montagens, conquistas e XP serão preservados.</p><button class="primary-button flow-action" data-action="close">Continuar minha montagem</button><button class="dialog-secondary" data-flow-restart>Recomeçar do início</button>','restart');
document.addEventListener('click',event=>{
 const resume=event.target.closest('[data-resume-key]');if(resume){startByKey(resume.dataset.resumeKey);return;}
 if(event.target.closest('[data-flow-restart]')){closeDialog();startGame(selected,count,true,null,!!state.rotation);return;}
 if(event.target.closest('[data-flow-reload]')){location.reload();return;}
 if(event.target.closest('[data-retry-save]'))retrySave();
});
function goHome(fromHistory=false){
 ++entryTicket;starting=false;pendingEntry=null;clearTimeout(cameraSaveTimer);
 stopTutorial(false);cancelDrag();pointerMap.clear();gesture=null;
 if(view==='game')saveGame();
 if($('dialog').open)closeDialog();
 showView('home');paused=false;chooseScene(selected);chooseCount(count);updateHome();syncAmbience();
 requestAnimationFrame(()=>{window.scrollTo(0,homeScroll);const target=homeFocus?.isConnected?homeFocus:$('home-title');target.focus?.({preventScroll:true});});
 if(!fromHistory&&history.state?.hzView!=='home')history.back();
}
$('back-btn').onclick=()=>goHome();
document.querySelector('.brand').onclick=event=>{event.preventDefault();goHome();};
function saveGame(){
 if(!game)return true;
 game.updatedAt=Date.now();game.placed=[...placed];game.order=[...order];game.loose=loose.map(g=>({ids:[...g.ids],dx:g.dx,dy:g.dy}));
 game.tray={edges:edgesOnly,color:colorFilter,region:regionFilter,anchor:tray.anchor};
 if(puzzle&&baseScale>0){const center=cameraCenter(puzzle,baseScale*zoom,pan);game.camera={zoom,x:center.x,y:center.y,view:isCompact()?'compact':'wide'};}
 if(progressStore.temporary){onStorageChange();return false;}
 return save();
}
function storageExplanation(){
 if(progressStore.issue==='other-tab')return 'Esta jornada está aberta em outra aba. Feche a outra aba e tente novamente, ou jogue temporariamente aqui.';
 if(progressStore.issue==='conflict')return 'O progresso foi alterado em outra aba. Exporte suas alterações antes de reabrir a jornada.';
 if(progressStore.issue==='future')return 'O progresso pertence a uma versão mais recente. Ele foi preservado.';
 if(progressStore.issue==='read')return 'Não foi possível ler o progresso deste navegador. Os dados anteriores foram preservados.';
 if(progressStore.issue==='unsupported')return 'Este navegador não confirmou o salvamento. Você pode jogar temporariamente nesta aba.';
 return 'Você pode tentar novamente ou jogar temporariamente nesta aba.';
}
function onStorageChange(){
 const status=$('game-save-state');if(!status)return;
 const temporary=progressStore.temporary,error=!!progressStore.issue;
 status.dataset.state=temporary?'temporary':error?'error':'saved';
 status.textContent=temporary?'Progresso apenas nesta aba':error?'Não foi possível salvar':'Salvo neste navegador';
 for(const id of ['home-save-warning','game-save-warning']){
  const warning=$(id);warning.hidden=!error&&!temporary;
  warning.querySelector('p').textContent=temporary?'Progresso apenas nesta aba. Há alterações ainda não gravadas.':progressStore.issue==='write'?'Não foi possível salvar. Há alterações apenas nesta aba.':storageExplanation();
 }
}
async function retrySave(){
 if(progressStore.issue==='conflict'){
  openDialog('<h2>O progresso mudou em outra aba</h2><p>Guarde um arquivo das alterações desta aba antes de reabrir a versão mais recente. Reabrir descarta as alterações que ainda não foram salvas aqui.</p><button class="primary-button flow-action" data-action="export-progress">Salvar progresso desta aba em arquivo</button><button class="dialog-secondary" data-flow-reload>Reabrir progresso do navegador</button><button class="dialog-secondary" data-action="close">Continuar nesta aba</button>','save-conflict');return;
 }
 await progressStore.acquire();
 progressStore.temporary=false;
 if(view==='game')saveGame();else save();
 onStorageChange();
}
history.replaceState({hzView:'home'},'','#inicio');
window.addEventListener('popstate',event=>{
 if(view==='game')saveGame();
 if(event.state?.hzView==='game'&&state.sessions[event.state.key]){starting=false;startByKey(event.state.key,'none');return;}
 if(event.state?.hzView==='preparation'){
  ++entryTicket;starting=false;pendingEntry=null;
  openPreparation(Math.max(0,landscapes.findIndex(l=>l.id===event.state.scene)),false);return;
 }
 goHome(true);
});
window.addEventListener('storage',event=>{
 if(event.key==='horizonte-v1'&&event.newValue!==progressStore.raw){
  progressStore.issue='conflict';paused=view==='game';onStorageChange();syncAmbience();
 }
});
progressStore.acquire();
function updateProgress(){const n=placed.size,pct=Math.round(n/puzzle.count*100),next=XP_BATCH-n%XP_BATCH,left=puzzle.count-n;$('placed-label').textContent=`${n} / ${puzzle.count.toLocaleString('pt-BR')}`;$('progress-percent').textContent=`${pct}%`;$('progress-bar').style.width=`${pct}%`;$('remaining-label').textContent=`${left.toLocaleString('pt-BR')} ${left===1?'restante':'restantes'}`;$('timer').textContent=formatTime(game.elapsed);$('progress-label').textContent=n===0?'Cada peça, uma descoberta.':n===puzzle.count?'Seu horizonte está completo.':`${next} ${next===1?'peça':'peças'} para o próximo bônus de XP`;$('board').setAttribute('aria-label',`Tabuleiro: ${n} de ${puzzle.count} peças. ${puzzle.cols} colunas e ${puzzle.rows} linhas. Selecione uma peça abaixo e use as setas e Enter, ou toque no local para encaixar.`);}
function remaining(){return order.filter(id=>!placed.has(id)&&(!edgesOnly||puzzle.pieces[id].border)&&(colorFilter==='all'||pieceColors[id]===colorFilter)&&regionMatches(puzzle.pieces[id],puzzle.rows,regionFilter));}
function sampleColors(targetPuzzle=puzzle,targetPicture=picture){const small=document.createElement('canvas');small.width=targetPuzzle.cols*3;small.height=targetPuzzle.rows*3;const c=small.getContext('2d',{willReadFrequently:true});c.drawImage(targetPicture,0,0,small.width,small.height);const data=c.getImageData(0,0,small.width,small.height).data;return targetPuzzle.pieces.map(p=>{let r=0,g=0,b=0;for(let y=0;y<3;y++)for(let x=0;x<3;x++){const off=((p.row*3+y)*small.width+p.col*3+x)*4;r+=data[off];g+=data[off+1];b+=data[off+2];}return colorFamily(r/9,g/9,b/9);});}
function looseFor(id){return loose.find(g=>g.ids.includes(id));}
function renderTrayPiece(button,id,index,total){
 const group=looseFor(id);
 if(!button){button=document.createElement('button');button.className='piece-button';button.dataset.id=id;const image=document.createElement('canvas');image.width=168;image.height=168;button.append(image);}
 button.classList.toggle('is-on-table',!!group);button.classList.toggle('guide-target',tutorialStep===0&&index===0);
 button.classList.toggle('is-lifted',!!drag?.active&&drag.ids.includes(id));
 button.setAttribute('aria-pressed',String(selection===id));
 button.setAttribute('aria-label','Peça disponível '+(index+1)+' de '+total+(puzzle.pieces[id].border?', borda':'')+(group?', na mesa, grupo de '+group.ids.length:''));
 const stamp=game.attemptId+':'+(game.rotations?.[id]??0);
 if(button.dataset.thumbnail!==stamp){drawThumbnail(button.querySelector('canvas'),puzzle.pieces[id]);button.dataset.thumbnail=stamp;}
 let label=button.querySelector('.piece-number');if(group?.ids.length>1){if(!label){label=document.createElement('span');label.className='piece-number';button.append(label);}label.textContent=group.ids.length+' juntas';}else label?.remove();
 return button;
}
function updateTrayRange(range){
 $('prev-page').disabled=range.offset<=1;$('next-page').disabled=range.offset>=range.max-1;
 $('page-label').textContent=range.total?(range.first+1)+'–'+range.last+' / '+range.total:'0 / 0';
 $('page-label').setAttribute('aria-label',range.total?'Peças '+(range.first+1)+' a '+range.last+' de '+range.total:'Nenhuma peça nestes filtros');
}
function refreshFilters(){
 trayReset=true;if(selection!==null&&!remaining().includes(selection))selection=null;
 $('color-filter').value=colorFilter;$('region-filter').value=regionFilter;
 renderTray();if(view==='game')saveGame();requestPaint();
}
function clearTrayFilters(){edgesOnly=false;colorFilter='all';regionFilter='all';refreshFilters();}
function renderTray(){
 $('undo-btn').disabled=!tableHistory.size;if($('tools-undo'))$('tools-undo').disabled=!tableHistory.size;if($('tools-collect'))$('tools-collect').disabled=!loose.length;
 const list=remaining();tray.setItems(list,{reset:trayReset});trayReset=false;
 $('rotate-piece').hidden=!game?.rotating;$('rotate-piece').disabled=selection===null||((looseFor(selection)?.ids.length??1)>1);
 let empty=$('pieces').querySelector('.tray-empty');
 if(!list.length){if(!empty){empty=document.createElement('p');empty.className='tray-empty';$('pieces').append(empty);}empty.replaceChildren(document.createTextNode(placed.size===puzzle.count?'Todas as peças encontraram seu lugar.':'Nenhuma peça nestes filtros.'));if(placed.size<puzzle.count){const clear=document.createElement('button');clear.className='filter-empty-clear';clear.textContent='Limpar filtros';clear.onclick=clearTrayFilters;empty.append(document.createElement('br'),clear);}}else empty?.remove();
 const group=selection===null?null:looseFor(selection);
 $('selection-status').textContent=placed.size===puzzle.count?'Paisagem concluída. Seu horizonte está pronto.':selection===null?'Deslize para explorar · levante para montar':group?.ids.length>1?'Grupo com '+group.ids.length+' peças · mova juntas':'Peça selecionada · toque no encaixe';
 const activeFilters=Number(edgesOnly)+Number(colorFilter!=='all')+Number(regionFilter!=='all');
 $('tools-btn').textContent=activeFilters?'Filtros · '+activeFilters:'Filtros';
 $('tools-btn').dataset.filtered=String(activeFilters>0);$('tools-btn').setAttribute('aria-label',activeFilters?'Organizar peças, '+activeFilters+' filtros ativos':'Organizar peças');
 for(const id of ['edges-btn','quick-edges-btn'])$(id).setAttribute('aria-pressed',String(edgesOnly));
 const names=[edgesOnly?'Bordas':null,colorFilter!=='all'?$('color-filter').selectedOptions[0]?.textContent:null,regionFilter!=='all'?$('region-filter').selectedOptions[0]?.textContent:null].filter(Boolean);
 $('tray-filter-summary').hidden=!names.length;$('tray-filter-copy').textContent=names.join(' · ')+' · '+list.length+' peças';
 if($('tools-apply'))$('tools-apply').textContent='Ver '+list.length.toLocaleString('pt-BR')+' '+(list.length===1?'peça':'peças');
}
function drawRawThumbnail(target,p){const c=target.getContext('2d'),n=target.width;c.clearRect(0,0,n,n);const s=n/Math.max(p.w,p.h)/1.65;c.save();c.translate(n/2,n/2);c.rotate((game.rotations?.[p.id]??0)*Math.PI/2);c.scale(s,s);c.translate(-p.x-p.w/2,-p.y-p.h/2);tracePiece(c,p);c.save();c.shadowColor='#132f3e35';c.shadowBlur=8/s;c.shadowOffsetY=2/s;c.fillStyle='#fff';c.fill();c.restore();c.save();c.clip();c.drawImage(picture,0,0,puzzle.width,puzzle.height);c.restore();c.lineWidth=1.3/s;c.strokeStyle='#ffffffb0';c.stroke();c.restore();}
function selectPiece(id){selection=selection===id?null:id;if(tutorialStep===0&&selection!==null){tutorialStep=1;const p=puzzle.pieces[selection];hintId=selection;hintUntil=Date.now()+3600000;zoom=Math.max(zoom,comfortZoom(puzzle,baseScale));pan=panAtCenter(puzzle,baseScale*zoom,p.x+p.w/2,p.y+p.h/2);clampPan();renderCoach();}if(tutorialStep!==1)hintId=null;renderTray();if(selection!==null)$('board-tip').textContent='Toque no encaixe certo · arraste o fundo para mover';else $('board-tip').textContent='Selecione uma peça abaixo e toque no lugar dela';requestPaint();}
$('pieces').onclick=e=>{const b=e.target.closest('[data-id]');if(b&&(e.detail===0||(!blockTrayClick&&(Date.now()>suppressClickUntil||+b.dataset.id!==suppressedPiece))))selectPiece(+b.dataset.id);};
$('prev-page').onclick=()=>tray.move(-1);$('next-page').onclick=()=>tray.move(1);
$('prev-page').setAttribute('aria-label','Peças anteriores');$('next-page').setAttribute('aria-label','Próximas peças');
$('edges-btn').onclick=$('quick-edges-btn').onclick=()=>{edgesOnly=!edgesOnly;refreshFilters();};
$('shuffle-btn').onclick=()=>{order=shuffledPieceOrder(puzzle.count,order,placed);trayReset=true;renderTray();saveGame();toast('Novas possibilidades. As peças foram embaralhadas.');};
function resize(){if(view!=='game'||!puzzle)return;const center=size.w&&baseScale?cameraCenter(puzzle,baseScale*zoom,pan):{x:puzzle.width/2,y:puzzle.height/2};const rect=$('board-stage').getBoundingClientRect();boardBounds=canvas.getBoundingClientRect();if(rect.width<1||rect.height<1)return;size={w:rect.width,h:rect.height};const dpr=Math.min(window.devicePixelRatio||1,2);const pixelW=Math.round(rect.width*dpr),pixelH=Math.round(rect.height*dpr);if(canvas.width!==pixelW||canvas.height!==pixelH){canvas.width=pixelW;canvas.height=pixelH;}baseScale=Math.max(.03,Math.min((size.w-(isCompact()?24:36))/puzzle.width,(size.h-32)/puzzle.height));pan=panAtCenter(puzzle,baseScale*zoom,center.x,center.y);clampPan();requestPaint();}
new ResizeObserver(resize).observe($('board-stage'));
observeViewport(resize);
for(const media of [compactMedia,sideTrayMedia])media.addEventListener('change',()=>{cancelDrag();cameraMotion=null;if(isCompact())$('reference-panel').hidden=true;resize();});
function transform(){const s=baseScale*zoom;return {s,x:(size.w-puzzle.width*s)/2+pan.x,y:(size.h-puzzle.height*s)/2+pan.y};}
function clampPan(){if(puzzle)pan=boundPan(puzzle,baseScale*zoom,size,pan);}
function queueCameraSave(){clearTimeout(cameraSaveTimer);cameraSaveTimer=setTimeout(()=>{if(view==='game'&&!drag&&!gesture)saveGame();},320);}
function requestPaint(){
 if(paintQueued)return;paintQueued=true;requestAnimationFrame(now=>{
  paintQueued=false;const dt=Math.min(32,Math.max(1,now-(frameTime||now)));frameTime=now;
  let keep=false;
  if(cameraMotion){const t=Math.min(1,(now-cameraMotion.start)/cameraMotion.duration),ease=1-(1-t)**3;
   zoom=cameraMotion.from.zoom+(cameraMotion.to.zoom-cameraMotion.from.zoom)*ease;
   pan={x:cameraMotion.from.pan.x+(cameraMotion.to.pan.x-cameraMotion.from.pan.x)*ease,y:cameraMotion.from.pan.y+(cameraMotion.to.pan.y-cameraMotion.from.pan.y)*ease};
   if(t===1){cameraMotion=null;queueCameraSave();}else keep=true;
  }
  if(drag?.active){updateDragPosition();if(drag.overBoard){
   const velocity=edgeVelocity(drag.last,boardBounds),before=pan;pan=boundPan(puzzle,baseScale*zoom,size,{x:pan.x+velocity.x*dt/1000,y:pan.y+velocity.y*dt/1000});
   if(pan.x!==before.x||pan.y!==before.y){updateDragPosition();keep=true;}
  }}
  paint();if(keep)requestPaint();
 });
}
function paint(){if(view!=='game'||!puzzle||!picture)return;const dpr=canvas.width/size.w;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,size.w,size.h);const t=transform();ctx.save();ctx.translate(t.x,t.y);ctx.scale(t.s,t.s);ctx.shadowColor='#25401e14';ctx.shadowBlur=20/t.s;ctx.shadowOffsetY=4/t.s;ctx.fillStyle=boardColors.surface;ctx.fillRect(0,0,puzzle.width,puzzle.height);ctx.shadowColor='transparent';
 if(layerDirty)rebuildLayer();ctx.drawImage(boardLayer,0,0,puzzle.width,puzzle.height);ctx.strokeStyle=isCompact()?boardColors.line:boardColors.border;ctx.lineWidth=(isCompact()?1:.6)/t.s;ctx.stroke(holePath);
 const frame=state.style.frame;if(frame==='gold'||frame==='wood'){ctx.strokeStyle=frame==='gold'?'#c8a363':'#96724b';ctx.lineWidth=frame==='gold'?7/t.s:10/t.s;ctx.strokeRect(-ctx.lineWidth/2,-ctx.lineWidth/2,puzzle.width+ctx.lineWidth,puzzle.height+ctx.lineWidth);}
 for(const g of loose){if(drag?.active&&g.ids.some(id=>drag.ids.includes(id)))continue;drawLoose(g,t.s);}
 if(drag?.active&&drag.overBoard)drawLoose({ids:drag.ids,dx:drag.dx,dy:drag.dy},t.s,true);
 if(hintId!==null&&Date.now()<hintUntil&&!placed.has(hintId)){tracePiece(ctx,puzzle.pieces[hintId]);ctx.fillStyle=boardColors.reward+'66';ctx.fill();ctx.strokeStyle=boardColors.rewardInk;ctx.lineWidth=3/t.s;ctx.stroke();}
 if(document.activeElement===canvas&&keyboardCell>=0&&placed.size<puzzle.count){const p=puzzle.pieces[keyboardCell];tracePiece(ctx,p);ctx.strokeStyle=boardColors.focus;ctx.lineWidth=3/t.s;ctx.stroke();}
 ctx.restore();$('zoom-label').textContent=`${Math.round(zoom*100)}%`;$('zoom-out').disabled=zoom<=1;$('zoom-in').disabled=zoom>=12;
}
function drawLoose(g,scale,moving=false){ctx.save();ctx.translate(g.dx,g.dy);for(const id of g.ids){const p=puzzle.pieces[id];ctx.save();const turn=game.rotations?.[id]??0;if(turn){const cx=p.x+p.w/2,cy=p.y+p.h/2;ctx.translate(cx,cy);ctx.rotate(turn*Math.PI/2);ctx.translate(-cx,-cy);}tracePiece(ctx,p);ctx.save();ctx.shadowColor='#193d3650';ctx.shadowBlur=5/scale;ctx.shadowOffsetY=2/scale;ctx.fillStyle=boardColors.surface;ctx.fill();ctx.restore();ctx.save();ctx.clip();ctx.drawImage(picture,0,0,puzzle.width,puzzle.height);ctx.restore();ctx.strokeStyle=moving?'#f8e5b1':'#fff8dfa0';ctx.lineWidth=(moving?1.5:.7)/scale;ctx.stroke();ctx.restore();}ctx.restore();}
function changeZoom(next,anchor,fit=false){
 if(!puzzle)return;cancelDrag();const target=zoomAt(zoom,pan,next,baseScale,size,anchor);target.pan=fit?{x:0,y:0}:boundPan(puzzle,baseScale*target.zoom,size,target.pan);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){zoom=target.zoom;pan=target.pan;cameraMotion=null;}
 else cameraMotion={from:{zoom,pan:{...pan}},to:target,start:performance.now(),duration:180};
 if(tutorialStep===2){tutorialStep=3;renderCoach();}
 requestPaint();queueCameraSave();
}
$('zoom-in').onclick=()=>changeZoom((cameraMotion?.to.zoom??zoom)*1.4);
$('zoom-out').onclick=()=>changeZoom((cameraMotion?.to.zoom??zoom)/1.4);
$('fit-btn').onclick=()=>changeZoom(1,undefined,true);
function toggleReference(){showGhost=!showGhost;layerDirty=true;$('reference-panel').hidden=isCompact()||!showGhost;$('reference-btn').setAttribute('aria-pressed',String(showGhost));requestPaint();}
$('reference-btn').onclick=()=>{if(isCompact())showReference();else toggleReference();};
function atClient(clientX,clientY){const r=canvas.getBoundingClientRect(),t=transform();return pieceAt(puzzle,(clientX-r.left-t.x)/t.s,(clientY-r.top-t.y)/t.s);}
function placeAt(id){if(selection===null||id<0)return;if(id!==selection){toast('Aproxime a peça do seu encaixe ou conecte-a a uma vizinha.');return;}if(game.rotating&&game.rotations[id]!==0){toast('Gire a peça até ficar na orientação certa.');return;}placePieces(looseFor(id)?.ids??[id]);}
function placePieces(ids){if(paused)return;ids=ids.filter(id=>!placed.has(id));if(!ids.length)return;const before=placed.size;recordJournal(state.journal,localDay(),{pieces:ids.length,scene:game.scene,group:ids.length>1?ids.length:0});layerDirty=true;tableHistory.clear();ids.forEach(id=>{placed.add(id);if(game.rotating)game.rotations[id]=0;});recordJournal(state.journal,localDay(),{group:connectedSize(puzzle,placed,ids)});if(tutorialStep===1){tutorialStep=2;renderCoach();}loose=loose.filter(g=>!g.ids.some(id=>placed.has(id)));selection=null;hintId=null;$('board-tip').textContent=ids.length>1?`${ids.length} peças encaixadas juntas!`:'Encaixou! Escolha sua próxima peça.';sound();if(state.vibration)navigator.vibrate?.(8);snapFeedback(ids);updateProgress();const xp=earnedBatchXP(before,placed.size);if(xp)addXP(xp,'Bônus de encaixes');
 const day=localDay();if(state.daily.date!==day)state.daily={date:day,pieces:0,rewarded:false};state.daily.pieces+=ids.length;if(state.daily.pieces>=20&&!state.daily.rewarded){state.daily.rewarded=true;addXP(50,'Meta diária concluída');}
 if(puzzle.pieces.filter(p=>p.border).every(p=>placed.has(p.id)))unlock('border');
 renderTray();$('selection-status').textContent=placed.size===puzzle.count?'Paisagem concluída!':ids.length>1?`${ids.length} peças encaixadas juntas!`:'Encaixou! Escolha outra peça.';requestPaint();if(placed.size===puzzle.count)finish();else saveGame();
}
function snapFeedback(ids){const p=puzzle.pieces[ids[0]],t=transform(),ring=document.createElement('span');ring.className='snap-ring';ring.style.left=`${t.x+(p.x+p.w/2)*t.s}px`;ring.style.top=`${t.y+(p.y+p.h/2)*t.s}px`;$('board-stage').append(ring);setTimeout(()=>ring.remove(),600);}
$('hint-btn').onclick=()=>{cameraMotion=null;const list=remaining();const id=selection??tray.anchor??list[0];if(id===undefined){toast('Desative o filtro de bordas para ver outras peças.');return;}selection=id;hintId=id;hintUntil=Date.now()+6000;game.hints++;const p=puzzle.pieces[id];zoom=Math.max(zoom,Math.min(8,puzzle.cols/5));pan={x:(puzzle.width/2-p.x-p.w/2)*baseScale*zoom,y:(puzzle.height/2-p.y-p.h/2)*baseScale*zoom};clampPan();renderTray();requestPaint();toast('O contorno dourado mostra onde esta peça se encaixa.');setTimeout(requestPaint,6100);saveGame();};
let gesture=null;
function worldAt(x,y){const r=boardBounds??canvas.getBoundingClientRect(),t=transform();return {x:(x-r.left-t.x)/t.s,y:(y-r.top-t.y)/t.s};}
function hitGroup(x,y){for(let i=loose.length-1;i>=0;i--){const g=loose[i];if(g.ids.some(id=>{const p=puzzle.pieces[id],odd=(game.rotations?.[id]??0)%2,w=odd?p.h:p.w,h=odd?p.w:p.h,cx=p.x+p.w/2+g.dx,cy=p.y+p.h/2+g.dy;return x>=cx-w/2&&x<=cx+w/2&&y>=cy-h/2&&y<=cy+h/2;}))return g;}return null;}
canvas.addEventListener('pointerdown',e=>{
 if(paused)return;cameraMotion=null;boardBounds=canvas.getBoundingClientRect();canvas.setPointerCapture(e.pointerId);
 if(drag){if(drag.pointerId===e.pointerId)return;const first=drag.pointerId,point=drag.last??{x:drag.x,y:drag.y};cancelDrag();pointerMap.set(first,point);try{canvas.setPointerCapture(first);}catch{}}
 const w=worldAt(e.clientX,e.clientY),group=pointerMap.size===0&&hitGroup(w.x,w.y);
 if(group){drag={kind:'group',ids:[...group.ids],pointerId:e.pointerId,pointerType:e.pointerType,x:e.clientX,y:e.clientY,origin:w,initialDX:group.dx,initialDY:group.dy,dx:group.dx,dy:group.dy,capture:canvas,selectionBefore:selection,last:{x:e.clientX,y:e.clientY},active:false};return;}
 pointerMap.set(e.pointerId,{x:e.clientX,y:e.clientY});startGesture();
});
function startGesture(){
 if(pointerMap.size>=2){const [a,b]=[...pointerMap.values()],r=boardBounds??canvas.getBoundingClientRect(),x=(a.x+b.x)/2-r.left-size.w/2,y=(a.y+b.y)/2-r.top-size.h/2;gesture={pinch:true,distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),zoom,world:{x:(x-pan.x)/(baseScale*zoom),y:(y-pan.y)/(baseScale*zoom)}};}
 else if(pointerMap.size){const a=[...pointerMap.values()][0];gesture={x:a.x,y:a.y,px:pan.x,py:pan.y,moved:false};}
 else gesture=null;
}
canvas.addEventListener('pointermove',e=>{
 if(drag||!pointerMap.has(e.pointerId))return;pointerMap.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointerMap.size>=2&&gesture?.pinch){const r=boardBounds??canvas.getBoundingClientRect(),pts=[...pointerMap.values()].slice(0,2).map(p=>({x:p.x-r.left-size.w/2,y:p.y-r.top-size.h/2})),next=pinchCamera(gesture,pts[0],pts[1],baseScale);zoom=next.zoom;pan=next.pan;clampPan();requestPaint();if(tutorialStep===2){tutorialStep=3;renderCoach();}return;}
 if(gesture&&!gesture.pinch){const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(Math.abs(dx)+Math.abs(dy)>6)gesture.moved=true;if(gesture.moved){pan.x=gesture.px+dx;pan.y=gesture.py+dy;clampPan();requestPaint();}}
});
canvas.addEventListener('pointerup',e=>{
 if(drag)return;const wasPinch=gesture?.pinch,wasMoved=gesture?.moved;pointerMap.delete(e.pointerId);
 if(!wasPinch&&!wasMoved&&gesture){
  const point={x:e.clientX-(boardBounds?.left??0),y:e.clientY-(boardBounds?.top??0)},now=performance.now();
  if(selection===null&&e.pointerType==='touch'){
   if(lastBoardTap&&now-lastBoardTap.at<300&&Math.hypot(point.x-lastBoardTap.x,point.y-lastBoardTap.y)<28){changeZoom(zoom>1.05?1:Math.max(2,comfortZoom(puzzle,baseScale)),point,zoom>1.05);lastBoardTap=null;}
   else lastBoardTap={...point,at:now};
  }else{lastBoardTap=null;placeAt(atClient(e.clientX,e.clientY));}
 }else{lastBoardTap=null;queueCameraSave();}
 startGesture();if(pointerMap.size&&gesture)gesture.moved=true;else if(!cameraMotion)queueCameraSave();
});
canvas.addEventListener('pointercancel',()=>{pointerMap.clear();gesture=null;cancelDrag();});
canvas.addEventListener('wheel',e=>{e.preventDefault();const r=canvas.getBoundingClientRect();changeZoom(zoom*(e.deltaY<0?1.12:1/1.12),{x:e.clientX-r.left,y:e.clientY-r.top});},{passive:false});
canvas.onkeydown=e=>{const moves={ArrowLeft:-1,ArrowRight:1,ArrowUp:-puzzle.cols,ArrowDown:puzzle.cols};if(e.key in moves){e.preventDefault();keyboardCell=Math.min(puzzle.count-1,Math.max(0,keyboardCell+moves[e.key]));requestPaint();}else if(e.key==='Enter'||e.key===' '){e.preventDefault();placeAt(keyboardCell);}else if(e.key==='+')changeZoom(zoom*1.4);else if(e.key==='-')changeZoom(zoom/1.4);};canvas.onfocus=requestPaint;canvas.onblur=requestPaint;
// Native tray scrolling gets first refusal; only a deliberate lift captures a piece.
$('pieces').addEventListener('pointerdown',e=>{
 const button=e.target.closest('[data-id]');if(!button||paused||drag||e.isPrimary===false)return;
 blockTrayClick=false;suppressClickUntil=0;suppressedPiece=null;cameraMotion=null;boardBounds=canvas.getBoundingClientRect();const id=+button.dataset.id,group=looseFor(id);
 drag={kind:'tray',id,ids:group?[...group.ids]:[id],pointerId:e.pointerId,pointerType:e.pointerType,x:e.clientX,y:e.clientY,last:{x:e.clientX,y:e.clientY},capture:button,selectionBefore:selection,active:false};
 button.setPointerCapture(e.pointerId);
});
function cancelDrag(finished=false){
 const moving=drag;drag=null;tray.suspended=false;if(moving?.active&&!finished)selection=moving.selectionBefore;
 if(moving?.capture?.hasPointerCapture(moving.pointerId))try{moving.capture.releasePointerCapture(moving.pointerId);}catch{}
 $('drag-preview').hidden=true;$('board-stage').dataset.dragging='false';$('board-stage').dataset.snapReady='false';
 for(const node of tray.nodes.values())node.classList.remove('is-lifted');
 if(moving?.active&&!finished)tray.render();requestPaint();
}
function resetInteractions(){cameraMotion=null;pointerMap.clear();gesture=null;lastBoardTap=null;cancelDrag();}
function updateDrag(e){
 if(!drag||e.pointerId!==drag.pointerId)return;drag.last={x:e.clientX,y:e.clientY};
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.active){
  const intent=drag.kind==='tray'?trayIntent(dx,dy,sideTrayMedia.matches,drag.pointerType):Math.hypot(dx,dy)>(drag.pointerType==='touch'?8:4)?'lift':'pending';
  if(intent==='scroll'){blockTrayClick=true;suppressClickUntil=Date.now()+350;suppressedPiece=drag.id;cancelDrag();return;}
  if(intent!=='lift')return;
  drag.active=true;tray.suspended=true;selection=drag.kind==='tray'?drag.id:drag.ids[0];lastBoardTap=null;
  tray.nodes.get(selection)?.classList.add('is-lifted');drawThumbnail($('drag-preview'),puzzle.pieces[selection]);
 }
 if(e.cancelable)e.preventDefault();requestPaint();
}
function updateDragPosition(){
 if(!drag?.active)return;const point=drag.last,r=boardBounds,w=worldAt(point.x,point.y);
 drag.overBoard=point.x>=r.left&&point.x<=r.right&&point.y>=r.top&&point.y<=r.bottom;
 const lift=drag.pointerType==='touch'&&drag.kind==='tray'?44*Math.min(1,Math.hypot(point.x-drag.x,point.y-drag.y)/56):0;
 if(drag.kind==='group'){drag.dx=drag.initialDX+w.x-drag.origin.x;drag.dy=drag.initialDY+w.y-drag.origin.y;}
 else{const p=puzzle.pieces[drag.id];drag.dx=w.x-p.x-p.w/2;drag.dy=w.y-p.y-p.h/2-lift/transform().s;}
 drag.snapReady=drag.overBoard&&!drag.ids.some(id=>game.rotations?.[id])&&Math.hypot(drag.dx,drag.dy)<=snapRadius(puzzle,transform().s);
 $('board-stage').dataset.dragging=String(drag.overBoard);$('board-stage').dataset.snapReady=String(drag.snapReady);
 const preview=$('drag-preview');preview.hidden=drag.overBoard;preview.style.transform='translate3d('+(point.x-48)+'px,'+(point.y-lift-48)+'px,0)';
}
window.addEventListener('pointermove',updateDrag,{passive:false});
window.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.pointerId)return;updateDrag(e);if(!drag)return;
 updateDragPosition();const moving=drag;cancelDrag(true);
 if(moving.active){
  blockTrayClick=true;suppressClickUntil=Date.now()+350;suppressedPiece=moving.id??null;
  const existing=looseFor(moving.ids[0]),result=moving.overBoard?dropGroup(puzzle,loose,moving.ids,moving.dx,moving.dy,snapRadius(puzzle,transform().s),{returnInvalid:!existing,rotated:game.rotating&&moving.ids.some(id=>game.rotations[id]!==0)}):{groups:loose,anchored:[],joined:false,returned:true};
  if(result.returned){selection=null;hintId=null;if(tutorialStep===1){tutorialStep=0;renderCoach();}renderTray();if(moving.overBoard)toast(existing?'A peça voltou à posição anterior.':'Essa peça não encaixa aqui. Ela voltou para a bandeja.');}
  else{if(!result.anchored.length)tableHistory.record(loose,result.groups);loose=result.groups;
   if(result.anchored.length)placePieces(result.anchored);
   else{if(result.joined){recordJournal(state.journal,localDay(),{group:result.ids.length});toast(result.ids.length+' peças conectadas!');sound();if(state.vibration)navigator.vibrate?.(6);}selection=moving.ids[0];renderTray();saveGame();}
  }
  queueCameraSave();requestPaint();
 }else if(moving.kind==='group'){selection=moving.ids[0];renderTray();requestPaint();}
});
window.addEventListener('pointercancel',e=>{if(drag?.pointerId===e.pointerId){blockTrayClick=true;suppressClickUntil=Date.now()+350;suppressedPiece=drag.id??null;cancelDrag();}});
window.addEventListener('lostpointercapture',e=>{if(drag?.pointerId===e.pointerId&&drag.capture===e.target)cancelDrag();});
function sound(win=false){if(!state.sound)return;try{const ac=globalThis.horizonAudio??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.type='sine';o.frequency.setValueAtTime(win?660:510,ac.currentTime);o.frequency.exponentialRampToValueAtTime(win?990:720,ac.currentTime+.12);g.gain.setValueAtTime(.045,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.28);o.start();o.stop(ac.currentTime+.3);}catch{}}
function updateSoundLabel(){const b=$('sound-btn');b.setAttribute('aria-pressed',String(state.sound));b.setAttribute('aria-label',state.sound?'Desativar som':'Ativar som');let label=b.querySelector('span');if(!label){label=document.createElement('span');b.append(label);}label.textContent=state.sound?'Som ligado':'Som desligado';}
$('sound-btn').onclick=()=>{state.sound=!state.sound;updateSoundLabel();save();sound();toast(state.sound?'Sons de encaixe ativados':'Sons desativados');};
function restoreControls(){for(const {el,marker,hidden} of movedControls){marker.replaceWith(el);el.hidden=hidden;}movedControls=[];}
function putControl(el,target){const marker=document.createComment('control home');el.before(marker);movedControls.push({el,marker,hidden:el.hidden});target.append(el);el.hidden=false;}
function openDialog(html,kind='general'){cancelDrag();pointerMap.clear();gesture=null;$('coach').hidden=true;restoreControls();paused=view==='game';$('dialog').dataset.kind=kind;$('dialog-content').innerHTML=html;$('dialog').scrollTop=0;const title=$('dialog-content').querySelector('h2');if(title){title.id='active-dialog-title';$('dialog').setAttribute('aria-labelledby',title.id);}if(!$('dialog').open)$('dialog').showModal();syncAmbience();}
function closeDialog(){pendingImport=null;restoreControls();$('dialog').close();paused=false;renderCoach();syncAmbience();requestPaint();}
$('dialog-close').onclick=closeDialog;$('dialog').addEventListener('close',()=>{restoreControls();paused=false;renderCoach();syncAmbience();requestPaint();});$('dialog').addEventListener('click',e=>{if(e.target===$('dialog')){const r=$('dialog').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}});
function showCounts(){openDialog(`<h2>Seu próximo desafio</h2><p class="sheet-description">Escolha a quantidade de peças. De 20 a 1.000 peças, no seu ritmo.</p><div class="count-sheet">${COUNTS.map(n=>`<button data-action="count" data-count="${n}" aria-pressed="${n===count}">${n.toLocaleString('pt-BR')}</button>`).join('')}</div>`,'counts');}
function showTools(){if(tutorialStep===3)stopTutorial(true);openDialog(`<h2>Organizar peças</h2><p class="sheet-description">Encontre uma parte de cada vez.</p><div id="tools-filters"></div><div class="sheet-section"><h3>Na bandeja</h3><div class="sheet-actions" id="tools-basics"></div></div><div class="sheet-section"><h3>Na mesa</h3><div class="sheet-actions"><button id="tools-undo" data-action="undo-loose">↶ Desfazer movimento</button><button id="tools-collect" data-action="collect-loose">Recolher peças soltas</button></div></div><div class="sheet-section"><div class="sheet-actions" id="tools-sound"><button data-action="map">Mapa do tabuleiro</button><button data-action="missions">Missões e recompensas</button><button data-action="settings">Ajustes e progresso</button></div></div><button class="primary-button" id="tools-apply" data-action="close">Ver peças ${icon('arrow')}</button>`,'tools');putControl(organizer,$('tools-filters'));putControl($('edges-btn'),$('tools-basics'));const shuffle=$('shuffle-btn');if(!shuffle.querySelector('span'))shuffle.insertAdjacentHTML('beforeend','<span>Embaralhar</span>');putControl(shuffle,$('tools-basics'));updateSoundLabel();putControl($('sound-btn'),$('tools-sound'));renderTray();}
function showReference(){const l=landscapes[selected];openDialog(`<h2>Olhe o horizonte</h2><p class="sheet-description">${l.title}</p><img class="reference-full" src="${l.src}" alt="Imagem completa de ${l.title}"><button class="primary-button" data-action="close">Voltar à montagem ${icon('arrow')}</button><button class="dialog-secondary" data-action="reference-ghost">${showGhost?'Ocultar':'Mostrar'} imagem suave no tabuleiro</button>`,'reference');}
function navigateBoard(x,y){cameraMotion=null;zoom=Math.max(zoom,comfortZoom(puzzle,baseScale),1.8);pan=panAtCenter(puzzle,baseScale*zoom,x,y);clampPan();requestPaint();saveGame();closeDialog();}
function showMap(){const labels=['Canto superior esquerdo','Parte de cima','Canto superior direito','Lado esquerdo','Centro','Lado direito','Canto inferior esquerdo','Parte de baixo','Canto inferior direito'];openDialog(`<h2>Explore o tabuleiro</h2><p class="sheet-description">Toque na imagem ou escolha uma região. A moldura mostra onde você está.</p><canvas class="navigation-map" id="navigation-map" width="600" height="${Math.round(600*puzzle.height/puzzle.width)}" role="img" aria-label="Mapa da paisagem e região visível"></canvas><div class="map-directions">${labels.map((label,i)=>`<button data-action="navigate" data-x="${(i%3+.5)/3}" data-y="${(Math.floor(i/3)+.5)/3}">${label}</button>`).join('')}</div><button class="dialog-secondary" data-action="close">Voltar à montagem</button>`,'map');const map=$('navigation-map');map.style.width=`min(100%, ${(sideTrayMedia.matches?35:40)*puzzle.width/puzzle.height}dvh)`;const c=map.getContext('2d'),t=transform(),factor=map.width/puzzle.width;c.drawImage(picture,0,0,map.width,map.height);const x=Math.max(0,-t.x/t.s),y=Math.max(0,-t.y/t.s),right=Math.min(puzzle.width,(size.w-t.x)/t.s),bottom=Math.min(puzzle.height,(size.h-t.y)/t.s);c.fillStyle='#fffdf72e';c.fillRect(x*factor,y*factor,(right-x)*factor,(bottom-y)*factor);c.strokeStyle=boardColors.ink;c.lineWidth=7;c.strokeRect(x*factor,y*factor,(right-x)*factor,(bottom-y)*factor);c.strokeStyle='#fffdf7';c.lineWidth=3;c.strokeRect(x*factor,y*factor,(right-x)*factor,(bottom-y)*factor);map.onclick=e=>{const r=map.getBoundingClientRect();navigateBoard((e.clientX-r.left)/r.width*puzzle.width,(e.clientY-r.top)/r.height*puzzle.height);};}
function showHelp(){openDialog(`<span class="dialog-art">${icon('puzzle')}</span><h2>Encontre seu ritmo.</h2><p class="dialog-intro">Sem pressa e sem limite de tempo.</p><div class="instruction"><span>1</span><div><strong>Escolha uma peça</strong><p>Toque na peça e depois no lugar dela, ou arraste até o encaixe. Peças vizinhas se juntam.</p></div></div><div class="instruction"><span>2</span><div><strong>Aproxime e explore</strong><p>Use + e − ou dois dedos para o zoom. Arraste o fundo para mover a mesa. O Mapa leva você direto a uma região.</p></div></div><div class="instruction"><span>3</span><div><strong>Monte por partes</strong><p>Em Organizar, separe bordas, cores e regiões. Em Imagem, consulte a paisagem completa.</p></div></div><details class="journey-disclosure"><summary>Como ganho XP?</summary><p>A cada 10 encaixes, você recebe 50 XP. Complete paisagens para ganhar bônus e liberar estilos. O desafio diário rende mais 100 XP na primeira conclusão do dia.</p></details><button class="primary-button" data-action="close">Vamos montar ${icon('arrow')}</button>`,'help');}
document.querySelectorAll('.help-open').forEach(b=>b.onclick=showHelp);
$('pause-btn').onclick=()=>{saveGame();openDialog(`<span class="dialog-art">${icon('leaf')}</span><h2>Uma pausa na pausa.</h2><p class="dialog-intro">Seu horizonte espera por você.<br>${placed.size} de ${puzzle.count} peças · ${formatTime(game.elapsed)}</p><button class="primary-button" data-action="close">Continuar a montar ${icon('arrow')}</button><button class="dialog-secondary" data-action="settings">Ajustes e progresso</button><button class="dialog-secondary" data-action="missions">Missões e recompensas</button><button class="dialog-secondary" data-action="home">Salvar e voltar à galeria</button>`);};
function applyStyles(){const level=levelFromXP(state.xp).level;const theme=REWARDS.find(r=>r.id===state.style.theme&&r.kind==='theme'&&r.level<=level);const frame=REWARDS.find(r=>r.id===state.style.frame&&r.kind==='frame'&&r.level<=level);state.style.theme=theme?.id??'garden';state.style.frame=frame?.id??'natural';$('board-stage').dataset.theme=state.style.theme;requestPaint();}
function rewardPreview(r){return `<span class="reward-preview" data-reward="${r.id}">${icon(r.kind==='medal'?'trophy':r.kind==='frame'?'mountain':'leaf')}</span>`;}
function showJourney(){if(isCompact()){showCompactJourney();return;}const l=levelFromXP(state.xp),today=state.daily.date===localDay()?state.daily.pieces:0,next=nextReward(l.level),top=$('dialog').open?$('dialog').scrollTop:0;
 openDialog(`<span class="dialog-art">${icon('trophy')}</span><h2>Sua pequena grande jornada</h2><p class="dialog-intro">Nível ${l.level} · ${l.title}<br>${l.current} / ${l.needed} XP para o próximo nível</p><div class="journey-progress"><div style="width:${l.percent}%"></div></div>
 ${next?`<div class="reward-next">${rewardPreview(next)}<div><small>PRÓXIMA RECOMPENSA · NÍVEL ${next.level}</small><strong>${next.title}</strong><p>Faltam ${(xpForLevel(next.level)-state.xp).toLocaleString('pt-BR')} XP para liberar.</p></div></div>`:'<div class="reward-next"><strong>Todas as recompensas liberadas. Sua jornada continua!</strong></div>'}
 <div class="level-milestones">${[2,3,4,5,10,20].map(n=>`<span class="${n<=l.level?'reached':''}"><b>${n<=l.level?'✓':n}</b>Nível ${n}</span>`).join('')}</div>
 <button class="dialog-secondary" data-action="passport">Meu passaporte · ${passportCount(state)}/${ALL_SCENES.length} carimbos →</button><button class="dialog-secondary" data-action="missions">Missões e recompensas →</button><button class="dialog-secondary" data-action="destinations">Explorar destinos da jornada →</button><h3>Deixe a mesa com a sua cara</h3><p>97 imagens estão livres. Sua jornada abre mais três e libera novos estilos para jogar.</p><div class="rewards-grid">${REWARDS.filter(r=>r.kind!=='medal').map(r=>{const ready=l.level>=r.level,equipped=state.style[r.kind]===r.id;return `<button class="reward-option" data-action="style" data-style="${r.id}" aria-pressed="${equipped}" ${ready?'':'disabled'}>${rewardPreview(r)}<strong>${r.title}</strong><small>${ready?(equipped?'✓ Em uso':'Toque para usar'):`Libera no nível ${r.level}`}</small></button>`;}).join('')}</div><button class="dialog-secondary" data-action="natural-frame">Usar moldura natural</button>
 ${REWARDS.some(r=>r.kind==='medal'&&r.level<=l.level)?`<h3>Medalhas da jornada</h3><div class="medal-list">${REWARDS.filter(r=>r.kind==='medal'&&r.level<=l.level).map(r=>`<span class="medal">${icon('trophy')}${r.title}</span>`).join('')}</div>`:''}
 <div class="stats"><div><strong>${passportCount(state)}/${ALL_SCENES.length}</strong><span>paisagens descobertas</span></div><div><strong>${state.xp.toLocaleString('pt-BR')}</strong><span>experiência acumulada</span></div></div><p><strong>Meta de hoje</strong> · Encaixe 20 peças<br>${Math.min(today,20)} / 20 peças · ${today>=20?'✓ Bônus de 50 XP recebido':'recompensa: 50 XP'}</p><p>Ganhe 50 XP a cada bloco de 10 peças. Ao completar uma paisagem, receba mais 2 XP por peça.</p><h3>Suas conquistas</h3>${achievementDefs.map(([id,title,desc])=>`<div class="achievement ${state.achievements[id]?'earned':''}"><span>${icon(state.achievements[id]?'trophy':'puzzle')}</span><div><strong>${title}</strong><small>${desc}</small></div>${state.achievements[id]?icon('check'):''}</div>`).join('')}<button class="primary-button" data-action="close">Continuar minha jornada ${icon('arrow')}</button>`);$('dialog').scrollTop=top;
}
function showCompactJourney(){const l=levelFromXP(state.xp),next=nextReward(l.level),today=state.daily.date===localDay()?state.daily.pieces:0;openDialog(`<p class="sheet-kicker">SUA JORNADA</p><h2>Nível ${l.level} · ${l.title}</h2><p class="dialog-intro">${l.current} / ${l.needed} XP para o próximo nível</p><div class="journey-progress"><div style="width:${l.percent}%"></div></div>${next?`<div class="reward-next">${rewardPreview(next)}<div><small>PRÓXIMO PRÊMIO · NÍVEL ${next.level}</small><strong>${next.title}</strong><p>Faltam ${(xpForLevel(next.level)-state.xp).toLocaleString('pt-BR')} XP.</p></div></div>`:''}<button class="dialog-secondary" data-action="passport">Meu passaporte · ${passportCount(state)}/${ALL_SCENES.length} carimbos →</button><button class="dialog-secondary" data-action="missions">Missões e recompensas →</button><button class="dialog-secondary" data-action="destinations">Explorar destinos da jornada →</button><button class="primary-button" data-action="styles">Personalizar minha mesa ${icon('arrow')}</button><div class="stats"><div><strong>${passportCount(state)}/${ALL_SCENES.length}</strong><span>paisagens concluídas</span></div><div><strong>${Math.min(today,20)}/20</strong><span>peças na meta de hoje</span></div></div><p class="sheet-description">50 XP a cada 10 peças. Complete a meta de hoje para ganhar mais 50 XP.</p><details class="journey-disclosure"><summary>Conquistas e medalhas</summary>${achievementDefs.map(([id,title,desc])=>`<div class="achievement ${state.achievements[id]?'earned':''}"><span>${icon(state.achievements[id]?'trophy':'puzzle')}</span><div><strong>${title}</strong><small>${desc}</small></div></div>`).join('')}${REWARDS.filter(r=>r.kind==='medal'&&r.level<=l.level).map(r=>`<p>${r.title}</p>`).join('')}</details><button class="dialog-secondary" data-action="close">Continuar</button>`,'journey');}
function showStyles(){const l=levelFromXP(state.xp);openDialog(`<h2>Uma mesa do seu jeito</h2><p class="sheet-description">Continue montando para liberar novos estilos.</p><div class="rewards-grid">${REWARDS.filter(r=>r.kind!=='medal').map(r=>{const ready=l.level>=r.level,equipped=state.style[r.kind]===r.id;return `<button class="reward-option" data-action="style" data-style="${r.id}" aria-pressed="${equipped}" ${ready?'':'disabled'}>${rewardPreview(r)}<strong>${r.title}</strong><small>${ready?(equipped?'✓ Em uso':'Toque para usar'):`Libera no nível ${r.level}`}</small></button>`;}).join('')}</div><button class="dialog-secondary" data-action="natural-frame">Usar moldura natural</button><button class="primary-button" data-action="journey">Voltar à jornada ${icon('arrow')}</button>`,'styles');}
$('reward-toast').onclick=()=>{$('reward-toast').hidden=true;showJourney();};
function renderDaily(){const d=dailyChallenge(localDay(),10),l=landscapes[d.scene],done=state.dailyChallengeDone===d.day;$('daily-challenge').innerHTML=`<img src="${l.src}" alt="${l.title}" loading="lazy"><div><p class="eyebrow">${done?'✓ DESAFIO DE HOJE CONCLUÍDO':'UM NOVO HORIZONTE A CADA DIA'}</p><strong>${l.title}</strong><p>${d.count} peças · ${done?'Recompensa de 100 XP recebida':'Bônus de +100 XP na primeira conclusão'}</p></div><button id="daily-start">${done?'Jogar novamente':'Desafio de hoje'} ${icon('arrow')}</button>`;$('daily-start').onclick=()=>startGame(d.scene,d.count,false,d.day,false);}
$('collection-btn').onclick=()=>showPassport();$('journey-btn').onclick=showJourney;$('game-level').onclick=showJourney;
$('credits-btn').onclick=()=>openDialog(`<h2>Paisagens que inspiram</h2><p>157 fotografias do Pexels, usadas sob a <a href="https://www.pexels.com/license/" target="_blank" rel="noopener">licença Pexels</a>, e três paisagens criadas com IA para este jogo.</p>${landscapes.filter(l=>!l.custom).map(l=>`<div class="credit-row">${l.url?`<a href="${l.url}" target="_blank" rel="noopener">${l.title} ↗</a>`:l.title}<span>${l.credit}</span></div>`).join('')}`);
function celebrate(n=45){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const colors=['#BFE4D2','#F6C76B','#FBE8E1','#2B8A68'];for(let i=0;i<n;i++){const c=document.createElement('span');c.className='confetti';c.style.left=`${Math.random()*100}%`;c.style.background=colors[i%4];c.style.animationDelay=`${Math.random()*.5}s`;$('celebration').append(c);setTimeout(()=>c.remove(),4500);}}
function finish(){
 game.placed=[...placed];
 const scene=landscapes[selected],previous=state.completed[scene.id],reward=applyCompletion(state,game,localDay());
 if(!reward)return;
 const {bonus,dailyBonus}=reward;
 updateLevel();toast('Paisagem concluída · +'+(bonus+dailyBonus)+' XP');
 recordJournal(state.journal,localDay(),{finish:true,scene:scene.id,rotating:!!game.rotating});
 unlock('first');if(puzzle.count>=100)unlock('hundred');if(puzzle.count>=500)unlock('fivehundred');if(puzzle.count===1000)unlock('thousand');if(builtCompleted()===10)unlock('all');
 saveGame();celebrate();sound(true);
 const attempt=game.attemptId;
 setTimeout(()=>{if(view==='game'&&game.attemptId===attempt&&placed.size===puzzle.count)showFinishPostcard(scene,bonus,dailyBonus,!previous);},650);
}
$('dialog-content').onclick=e=>{const b=e.target.closest('[data-action]');if(!b)return;const action=b.dataset.action;
 if(action==='passport'){showPassport();return;}
 if(action==='passport-filter'){passportFilter=b.dataset.filter==='done'?'done':b.dataset.filter==='todo'?'todo':'all';showPassport();return;}
 if(action==='postcard'){showPostcard(b.dataset.scene);return;}
 if(action==='postcard-play'){playPostcard(b.dataset.scene);return;}
 if(action==='postcard-choose'){const i=landscapes.findIndex(l=>l.id===b.dataset.scene);if(i>=0){closeDialog();openPreparation(i);}return;}
 if(action==='missions'){showMissions();return;}
 if(action==='claim-mission'){redeemMission(b.dataset.scope,b.dataset.mission);return;}
 if(action==='mission-play'){playMission(b.dataset.scope,b.dataset.mission);return;}
 if(action==='destinations'){showDestinations();return;}
 if(action==='photos'){showPhotos();return;}
 if(action==='remove-photo'){confirmRemovePhoto(b.dataset.photo);return;}
 if(action==='confirm-remove-photo'){removePhoto(b.dataset.photo);return;}
 if(action==='add-photo'){requestPhoto();return;}
 if(action==='photo-play'){const i=landscapes.findIndex(l=>l.id===b.dataset.photo);if(i>=0){closeDialog();chooseScene(i);chooseCount(count);startSelected();}return;}
 if(action==='destination-play'){const i=landscapes.findIndex(l=>l.id===b.dataset.scene);if(i>=0&&sceneReady(landscapes[i])){closeDialog();chooseScene(i);startSelected();}return;}
 if(action==='tutorial'){closeDialog();if(view==='game')beginTutorial();else startTutorialGame();return;}
 if(action==='settings'){showSettings();return;}
 if(action==='map'){showMap();return;}
 if(action==='tray-size'){setTraySize(b.dataset.size);return;}
 if(action==='undo-loose'){undoLoose();return;}
 if(action==='collect-loose'){collectLoose();return;}
 if(action==='export-progress'){exportProgress();return;}
 if(action==='import-progress'){requestImport();return;}
 if(action==='confirm-import'){confirmImport();return;}
 if(action==='restore-import'){restoreImport();return;}
 if(action==='style'){const reward=REWARDS.find(r=>r.id===b.dataset.style&&r.level<=levelFromXP(state.xp).level);if(reward){const styles=$('dialog').dataset.kind==='styles',top=$('dialog').scrollTop;state.style[reward.kind]=reward.id;applyStyles();save();styles?showStyles():showJourney();$('dialog').scrollTop=top;$('dialog-content').querySelector(`[data-style="${reward.id}"]`)?.focus({preventScroll:true});toast(`${reward.title} equipada`);}return;}
 if(action==='natural-frame'){const styles=$('dialog').dataset.kind==='styles',top=$('dialog').scrollTop;state.style.frame='natural';applyStyles();save();styles?showStyles():showJourney();$('dialog').scrollTop=top;toast('Moldura natural equipada');return;}
 if(action==='journey'){showJourney();return;}
 if(action==='styles'){showStyles();return;}
 if(action==='help'){showHelp();return;}
 if(action==='count'){chooseCount(+b.dataset.count);closeDialog();return;}
 if(action==='reference-ghost'){toggleReference();closeDialog();return;}
 if(action==='navigate'){navigateBoard(+b.dataset.x*puzzle.width,+b.dataset.y*puzzle.height);return;}
 closeDialog();if(action==='home')goHome();if(action==='next')startGame(landscapes.map((l,i)=>({l,i})).find(x=>x.i>selected&&sceneReady(x.l))?.i??0,count);
};
let lastTick=performance.now(),pendingSeconds=0;
setInterval(()=>{const now=performance.now(),delta=Math.min(2,(now-lastTick)/1000);lastTick=now;if(view==='game'&&appActive&&!paused&&!document.hidden&&placed.size<puzzle.count){pendingSeconds+=delta;const sec=Math.floor(pendingSeconds);if(sec){game.elapsed+=sec;pendingSeconds-=sec;$('timer').textContent=formatTime(game.elapsed);if(game.elapsed-lastClockSave>=5&&!drag?.active&&!gesture&&!cameraMotion&&!tray.scrolling){lastClockSave=game.elapsed;saveGame();}}}},500);
document.addEventListener('visibilitychange',()=>{lastTick=performance.now();if(document.hidden){resetInteractions();saveGame();}syncAmbience();});window.addEventListener('pagehide',()=>{resetInteractions();saveGame();progressStore.close();});window.addEventListener('pageshow',event=>{if(event.persisted)progressStore.acquire();});
const lastSession=state.last&&state.sessions[state.last],lastIndex=lastSession?landscapes.findIndex(l=>l.id===lastSession.scene):-1;
if(lastIndex>=0&&lastSession.placed.length<lastSession.count){chooseScene(lastIndex);chooseCount(lastSession.count);}else{const newest=landscapes.findIndex(l=>l.fresh);chooseScene(newest>=0?newest:0);chooseCount(20);}applyComfort();updateHome();

function applyComfort(){document.body.dataset.hideTimer=String(state.showTimer===false);document.body.dataset.pieceSize=state.traySize==='large'?'large':'standard';}
function setTraySize(value){
 state.traySize=value==='large'?'large':'standard';applyComfort();tray.refresh();save();
 document.querySelectorAll('[data-action="tray-size"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===state.traySize)));
 requestPaint();
}
function undoLoose(){
 cancelDrag();const previous=tableHistory.undo(puzzle,placed);if(previous===null)return;
 loose=previous;selection=null;hintId=null;renderTray();requestPaint();saveGame();toast('Movimento desfeito. Seus encaixes continuam no lugar.');
}
function collectLoose(){
 if(!loose.length)return;cancelDrag();const total=loose.reduce((sum,g)=>sum+g.ids.length,0);
 tableHistory.record(loose,[]);loose=[];selection=null;hintId=null;trayReset=true;renderTray();requestPaint();saveGame();
 toast(`${total} ${total===1?'peça recolhida':'peças recolhidas'}. Use Desfazer para voltar.`);
}
$('undo-btn').onclick=undoLoose;
$('settings-btn').onclick=()=>showSettings();
function hasImportBackup(){try{return !!localStorage.getItem('horizonte-before-import');}catch{return false;}}
function showSettings(error=''){
 pendingImport=null;
 openDialog(`<h2>Do seu jeito</h2><p class="sheet-description">Mais conforto para montar no seu ritmo.</p><label class="setting-label">Tamanho das peças na bandeja</label><div class="size-options"><button data-action="tray-size" data-size="standard" aria-pressed="${state.traySize!=='large'}">Padrão</button><button data-action="tray-size" data-size="large" aria-pressed="${state.traySize==='large'}">Maiores</button></div><p class="settings-note">Aumenta as peças disponíveis sem mudar a dificuldade da partida.</p><label class="toggle-setting" for="rotation-setting"><span>Rotação nas novas partidas</span><input id="rotation-setting" type="checkbox" ${state.rotation?'checked':''}></label><p class="settings-note">Opcional: gire peças de 90 em 90 graus. A conclusão rende 3 XP por peça. As partidas abertas mantêm seu modo.</p><label class="toggle-setting" for="timer-setting"><span>Mostrar tempo da partida</span><input id="timer-setting" type="checkbox" ${state.showTimer!==false?'checked':''}></label><label class="setting-label" for="ambient-setting">Sons da natureza</label><div class="ambient-controls"><select id="ambient-setting" aria-label="Som ambiente">${[['off','Silêncio'],['rain','Chuva'],['ocean','Mar'],['forest','Floresta']].map(([id,title])=>`<option value="${id}" ${state.ambient===id?'selected':''}>${title}</option>`).join('')}</select><label for="ambient-volume">Volume ambiente</label><input id="ambient-volume" type="range" min="0" max="100" value="${Math.round((state.ambientVolume??.3)*100)}" aria-label="Volume ambiente"></div><label class="toggle-setting" for="sound-setting"><span>Sons de encaixe</span><input id="sound-setting" type="checkbox" ${state.sound?'checked':''}></label><label class="toggle-setting" for="vibration-setting"><span>Vibração ao encaixar</span><input id="vibration-setting" type="checkbox" ${state.vibration?'checked':''}></label><div class="sheet-section"><h3>Leve sua jornada com você</h3><p class="settings-note">Salve um arquivo e importe no site ou no aplicativo do outro aparelho.</p><div class="transfer-actions"><button id="export-progress" data-action="export-progress">Salvar progresso em arquivo ↓</button><button id="import-progress" data-action="import-progress">Trazer progresso de outro aparelho ↑</button>${hasImportBackup()?'<button id="restore-import" data-action="restore-import">Desfazer a última importação</button>':''}</div><p id="progress-error" class="import-error" role="alert" hidden></p></div><button class="primary-button" data-action="close">${view==='game'?'Voltar à montagem':'Pronto'} ${icon('arrow')}</button><button class="dialog-secondary" data-action="tutorial">Aprender jogando</button><button class="dialog-secondary" data-action="help">Como jogar</button><p class="settings-version">Horizonte · 1.5.0</p>`,'settings');
 $('rotation-setting').onchange=e=>{state.rotation=e.target.checked;save();updateStartLabel();};
 $('timer-setting').onchange=e=>{state.showTimer=e.target.checked;applyComfort();save();};
 $('ambient-setting').onchange=e=>{state.ambient=e.target.value;save();syncAmbience(true);};
 $('ambient-volume').oninput=e=>{state.ambientVolume=+e.target.value/100;save();syncAmbience(true);};
 $('sound-setting').onchange=e=>{state.sound=e.target.checked;updateSoundLabel();save();sound();};
 $('vibration-setting').onchange=e=>{state.vibration=e.target.checked;save();if(state.vibration)navigator.vibrate?.(8);};
 if(error){$('progress-error').textContent=error;$('progress-error').hidden=false;}
}
function transferError(error){
 const message=error?.name==='QuotaExceededError'?'Não há espaço para guardar este progresso. Exporte a jornada atual antes de tentar em outro aparelho.':error?.message||'Não foi possível abrir este progresso.';
 if($('progress-error')){$('progress-error').textContent=message;$('progress-error').hidden=false;}
 else showSettings(message);
}
function exportProgress(){
 try{
  if(view==='game')saveGame();const text=serializeProgress(state);
  if(typeof window.HorizonteAndroid?.exportProgress==='function'){window.HorizonteAndroid.exportProgress(text);return;}
  const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');
  a.href=url;a.download=`horizonte-progresso-${localDay()}.json`;a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  toast('Arquivo de progresso preparado. Guarde-o para levar sua jornada.');
 }catch(error){transferError(error);}
}
function requestImport(){
 if(typeof window.HorizonteAndroid?.importProgress==='function')window.HorizonteAndroid.importProgress();
 else {$('progress-file').value='';$('progress-file').click();}
}
function previewProgress(text){
 try{
  pendingImport=parseProgress(text);const summary=progressSummary(pendingImport),level=levelFromXP(summary.xp).level;
  openDialog(`<h2>Progresso encontrado</h2><p class="sheet-description">Confira sua jornada antes de trazer para este aparelho.</p><div class="import-summary"><div><strong>${level}</strong><span>nível no arquivo</span></div><div><strong>${summary.xp.toLocaleString('pt-BR')}</strong><span>XP no arquivo</span></div><div><strong>${summary.completed}</strong><span>paisagens concluídas</span></div><div><strong>${summary.active}</strong><span>partidas em andamento</span></div></div><p class="settings-note">Vamos preservar o maior XP e a montagem mais avançada de cada partida. Seus ajustes de som e tamanho continuam como estão.</p><p class="settings-note">Uma cópia do progresso atual ficará guardada para desfazer a importação.</p><p id="progress-error" class="import-error" role="alert" hidden></p><button id="confirm-import" class="primary-button" data-action="confirm-import">Combinar progressos ${icon('arrow')}</button><button class="dialog-secondary" data-action="settings">Cancelar e voltar</button>`,'import-preview');
 }catch(error){pendingImport=null;transferError(error);}
}
$('progress-file').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{if(file.size>MAX_BACKUP_BYTES)throw new Error('Escolha um arquivo de progresso de até 4 MB.');previewProgress(await file.text());}catch(error){transferError(error);}finally{e.target.value='';}
};
window.addEventListener('horizonte-progress-file',e=>previewProgress(e.detail));
window.addEventListener('horizonte-native-export',e=>{if(e.detail?.ok)toast('Arquivo de progresso salvo. Sua jornada está pronta para levar.');else if(!e.detail?.cancelled)transferError(new Error('Não foi possível salvar o arquivo. Tente novamente.'));});
function replaceProgress(next,keepBackup=true){
 if(!progressStore.checkWritable())throw new Error('Não foi possível salvar. Feche a outra aba ou guarde seu progresso em arquivo.');
 const data=JSON.stringify(next);if(keepBackup)localStorage.setItem('horizonte-before-import',serializeProgress(state));
 requireSave(next);
 clearTimeout(cameraSaveTimer);cancelDrag();closeDialog();
 for(const key of Object.keys(state))delete state[key];Object.assign(state,next);
 landscapes.splice(ALL_SCENES.length,landscapes.length-ALL_SCENES.length,...state.photos.map(photoScene));imageCache.clear();thumbnailCache.clear();layerDirty=true;game=null;puzzle=null;picture=null;loose=[];selection=null;tableHistory.clear();view='home';$('reward-toast').hidden=true;
 const last=state.last&&state.sessions[state.last];if(last){selected=Math.max(0,landscapes.findIndex(l=>l.id===last.scene));count=last.count;}
 applyComfort();goHome();
}
function confirmImport(){
 if(!pendingImport)return;
 try{if(view==='game')saveGame();replaceProgress(mergeProgress(state,pendingImport));toast('Progressos combinados. Sua jornada pode continuar.');}
 catch(error){transferError(error);}
}
function restoreImport(){
 try{const before=parseProgress(localStorage.getItem('horizonte-before-import')||'');replaceProgress(before,false);localStorage.removeItem('horizonte-before-import');toast('Progresso anterior à importação restaurado.');}
 catch(error){transferError(error);}
}


function drawThumbnail(target,p){const key=`${p.id}:${game.rotations?.[p.id]??0}`;let cached=thumbnailCache.get(key);if(!cached){cached=document.createElement('canvas');cached.width=168;cached.height=168;drawRawThumbnail(cached,p);if(thumbnailCache.size>=96)thumbnailCache.delete(thumbnailCache.keys().next().value);thumbnailCache.set(key,cached);}const c=target.getContext('2d');c.clearRect(0,0,target.width,target.height);c.drawImage(cached,0,0,target.width,target.height);}
function rebuildLayer(){
 boardLayer??=document.createElement('canvas');const scale=Math.min(1.6,2048/Math.max(puzzle.width,puzzle.height));boardLayer.width=Math.ceil(puzzle.width*scale);boardLayer.height=Math.ceil(puzzle.height*scale);const c=boardLayer.getContext('2d');c.scale(scale,scale);c.fillStyle=boardColors.surface;c.fillRect(0,0,puzzle.width,puzzle.height);
 if(showGhost){c.globalAlpha=.2;c.drawImage(picture,0,0,puzzle.width,puzzle.height);c.globalAlpha=1;}
 holePath=new Path2D();const proxy={beginPath(){},moveTo:(...v)=>holePath.moveTo(...v),lineTo:(...v)=>holePath.lineTo(...v),bezierCurveTo:(...v)=>holePath.bezierCurveTo(...v),closePath:()=>holePath.closePath()};
 if(placed.size===puzzle.count)c.drawImage(picture,0,0,puzzle.width,puzzle.height);
 else for(const p of puzzle.pieces){if(!placed.has(p.id)){tracePiece(proxy,p);continue;}tracePiece(c,p);c.save();c.clip();c.drawImage(picture,0,0,puzzle.width,puzzle.height);c.restore();c.strokeStyle='#ffffff60';c.lineWidth=.8;c.stroke();}
 layerDirty=false;
}
const rotateButton=document.createElement('button');rotateButton.id='rotate-piece';rotateButton.className='rotate-button';rotateButton.textContent='↻ Girar';rotateButton.setAttribute('aria-label','Girar peça selecionada 90 graus');rotateButton.hidden=true;$('undo-btn').after(rotateButton);
rotateButton.onclick=()=>{if(selection===null||!game?.rotating)return;if((looseFor(selection)?.ids.length??1)>1){toast('As peças conectadas já estão na orientação certa.');return;}game.rotations[selection]=(game.rotations[selection]+1)%4;tableHistory.clear();renderTray();requestPaint();saveGame();toast('Peça girada. Toque no encaixe ou arraste.');};
function syncAmbience(preview=false){const active=appActive&&!document.hidden&&(preview||(view==='game'&&(!paused||$('dialog').dataset.kind==='settings')));ambience.set(state.ambient,state.ambientVolume??.3,active);}
window.addEventListener('horizonte-app-active',e=>{appActive=e.detail===true;lastTick=performance.now();if(appActive)progressStore.acquire();else resetInteractions();syncAmbience();});
function showDestinations(){const level=levelFromXP(state.xp).level;openDialog(`<h2>Destinos da jornada</h2><p class="sheet-description">Cada novo nível abre outro horizonte. Há 97 imagens livres na galeria. Seus níveis abrem mais três.</p>${DESTINATIONS.map(d=>{const bonus=landscapes.find(l=>l.id===d.bonus),done=d.ids.filter(id=>state.completed[id]).length,ready=level>=d.level;return `<article class="destination-card"><img src="${bonus.src}" alt="${bonus.title}"><div class="destination-copy"><h3>${d.title}</h3><p>${d.copy} · ${done}/3 paisagens concluídas</p><div class="destination-progress"><i style="width:${done/3*100}%"></i></div><p>${ready?'✓ Paisagem extra liberada':`Paisagem extra no nível ${d.level} · faltam ${Math.max(0,xpForLevel(d.level)-state.xp)} XP`}</p><button data-action="destination-play" data-scene="${ready?d.bonus:d.ids.find(id=>!state.completed[id])??d.ids[0]}">${ready?`Montar ${bonus.title}`:'Explorar este destino'} →</button></div></article>`;}).join('')}<button class="dialog-secondary" data-action="journey">Ver nível e recompensas</button>`,'destinations');}
$('destinations-btn').onclick=showDestinations;
function showPhotos(error=''){openDialog(`<h2>Suas lembranças, peça a peça</h2><p class="sheet-description">Escolha até 3 fotos. Elas ficam neste aparelho e acompanham o arquivo de progresso que você exportar.</p><button id="add-photo" class="primary-button" data-action="add-photo" ${state.photos.length>=MAX_PHOTOS?'disabled':''}>Escolher foto da galeria +</button><p class="settings-note">JPEG, PNG ou WebP de até 20 MB. A imagem será ajustada para ocupar menos espaço, sem recortar.</p><p id="photo-error" class="photo-error" role="alert"></p><label class="setting-label" for="photo-count">Quantidade de peças</label><select id="photo-count" aria-label="Quantidade de peças da foto">${COUNTS.map(n=>`<option value="${n}" ${count===n?'selected':''}>${n.toLocaleString('pt-BR')} peças</option>`).join('')}</select><div class="personal-list">${state.photos.map(p=>`<article class="personal-photo"><img src="${p.src}" alt="${p.title}"><div><strong>${p.title}</strong><button data-action="photo-play" data-photo="${p.id}">Montar com ${count} peças →</button><button class="remove-photo" data-action="remove-photo" data-photo="${p.id}" aria-label="Remover ${p.title}">Remover</button></div></article>`).join('')}</div>${state.photos.length>=MAX_PHOTOS?'<p class="settings-note">As 3 lembranças estão guardadas. Você pode continuar jogando com elas em todas as quantidades de peças.</p>':''}<button class="dialog-secondary" data-action="close">Voltar</button>`,'photos');$('photo-error').textContent=error;$('photo-count').onchange=e=>{chooseCount(+e.target.value);document.querySelectorAll('[data-action=photo-play]').forEach(b=>b.textContent=`Montar com ${count.toLocaleString('pt-BR')} peças →`);};}
$('photos-btn').onclick=()=>showPhotos();
function requestPhoto(){if(state.photos.length>=MAX_PHOTOS)return;if(typeof window.HorizonteAndroid?.importPhoto==='function')window.HorizonteAndroid.importPhoto();else{$('photo-file').value='';$('photo-file').click();}}
async function addPhoto(data){
 try{
  if(state.photos.length>=MAX_PHOTOS)throw new Error('Você já tem 3 fotos guardadas neste aparelho.');
  if(typeof data!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(data))throw new Error('Escolha uma foto JPEG, PNG ou WebP.');
  if($('add-photo')){$('add-photo').disabled=true;$('add-photo').textContent='Preparando sua foto…';}
  const im=await loadImage(data);imageCache.delete(data);if(im.naturalWidth<64||im.naturalHeight<64)throw new Error('Escolha uma foto com pelo menos 64 pixels em cada lado.');
  const c=document.createElement('canvas'),ratio=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.max(64,Math.round(im.naturalWidth*ratio));c.height=Math.max(64,Math.round(im.naturalHeight*ratio));let src;
  for(let q=.84;q>=.35;q-=.1){c.getContext('2d').drawImage(im,0,0,c.width,c.height);src=c.toDataURL('image/jpeg',q);if(src.length<=MAX_PHOTO_CHARS)break;}
  if(src.length>MAX_PHOTO_CHARS)throw new Error('Esta foto ficou grande demais. Escolha uma imagem menor.');
  const photo={id:'photo-'+crypto.randomUUID(),title:`Minha foto ${state.photos.length+1}`,src,width:c.width,height:c.height,createdAt:Date.now()};
  const next={...state,photos:[...state.photos,photo]};try{requireSave(next);}catch{throw new Error('Não há espaço para guardar esta foto. Exporte seu progresso e tente em outro aparelho.');}
  state.photos=next.photos;landscapes.push(photoScene(photo));showPhotos();toast('Sua foto está pronta para montar.');
 }catch(error){showPhotos(error.message);}
}
$('photo-file').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>20_000_000)throw new Error('Escolha uma foto de até 20 MB.');if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Escolha uma foto JPEG, PNG ou WebP.');const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Não foi possível ler esta foto.'));reader.readAsDataURL(file);});await addPhoto(data);}catch(error){showPhotos(error.message);}finally{e.target.value='';}};
window.addEventListener('horizonte-photo-file',e=>addPhoto(e.detail));window.addEventListener('horizonte-photo-error',()=>showPhotos('Não foi possível abrir esta foto. Escolha uma imagem JPEG, PNG ou WebP de até 20 MB.'));
function startTutorialGame(){state.tutorialDone=false;startGame(0,20,false,null,false);}
function beginTutorial(){if(!puzzle)return;tutorialStep=0;renderCoach();renderTray();}
function stopTutorial(done){tutorialStep=-1;$('coach').hidden=true;document.body.dataset.tutorial='false';if(done){state.tutorialDone=true;state.helpSeen=true;save();}if(puzzle)requestPaint();}
function renderCoach(){const steps=[['1/4 · Escolha uma peça','Toque em uma peça da bandeja. O contorno ajuda a começar.'],['2/4 · Encontre o encaixe',game?.rotating?'Gire a peça com ↻ Girar até a posição certa. Depois toque no contorno dourado.':'Toque no contorno dourado do tabuleiro. Você também pode arrastar a peça até ele.'],['3/4 · Veja os detalhes','Aproxime com dois dedos ou toque em +. Arraste o fundo para explorar.'],['4/4 · Organize no seu ritmo','Abra Organizar para encontrar bordas, cores e regiões. Pronto: a montagem é sua!']];const active=tutorialStep>=0&&view==='game'&&!$('dialog').open;$('coach').hidden=!active;document.body.dataset.tutorial=String(active);if(!active)return;const [title,copy]=steps[tutorialStep];$('coach').innerHTML=`<strong>${title}</strong><p>${copy}</p><button aria-label="Encerrar tutorial">×</button>`;$('coach').querySelector('button').onclick=()=>{stopTutorial(true);renderTray();};}

function confirmRemovePhoto(id){const p=state.photos.find(p=>p.id===id);if(!p)return;openDialog(`<h2>Remover esta lembrança?</h2><p class="sheet-description">A foto e as montagens dela serão removidas deste aparelho. Seu XP e as outras paisagens continuam guardados. Exporte o progresso antes, se quiser guardar uma cópia.</p><button class="primary-button" data-action="photos">Manter minha foto</button><button class="dialog-secondary" data-action="confirm-remove-photo" data-photo="${id}">Remover foto e montagens</button>`,'remove-photo');}
function removePhoto(id){const next={...state,photos:state.photos.filter(p=>p.id!==id),sessions:Object.fromEntries(Object.entries(state.sessions).filter(([,s])=>s.scene!==id)),completed:Object.fromEntries(Object.entries(state.completed).filter(([scene])=>scene!==id))};if(!next.sessions[next.last])delete next.last;try{requireSave(next);}catch{showPhotos('Não foi possível salvar a remoção. Tente novamente.');return;}Object.keys(state).forEach(k=>delete state[k]);Object.assign(state,next);const i=landscapes.findIndex(l=>l.id===id);if(i>=0)landscapes.splice(i,1);selected=0;chooseScene(0);updateHome();showPhotos();}


function journalReady(){const day=localDay();return dayMissions(day).filter(m=>missionStatus(state,m,'daily',day).ready).length+JOURNEY_MISSIONS.filter(m=>missionStatus(state,m,'journey',day).ready).length;}
function renderJournalHub(){
 const count=passportCount(state),day=localDay(),missions=dayMissions(day),claimed=missions.filter(m=>missionStatus(state,m,'daily',day).claimed).length,ready=journalReady();
 $('journal-hub').innerHTML=`<button class="passport-preview" id="passport-btn"><span class="passport-cover">${icon('mountain')}</span><span><span class="sheet-kicker">PAISAGENS QUE VIRAM MEMÓRIAS</span><strong>Seu passaporte</strong><small>${count} de ${ALL_SCENES.length} carimbos conquistados · abra sua coleção</small></span><span class="hub-arrow" aria-hidden="true">→</span></button><div class="hub-missions ${ready?'is-ready':''}"><div><strong>${ready?`${ready} ${ready===1?'recompensa pronta':'recompensas prontas'}`:'Uma pequena missão por vez'}</strong><small>${claimed}/3 missões de hoje resgatadas</small></div><button id="missions-btn">${ready?'Resgatar XP':'Ver missões'} →</button></div>`;
 $('passport-btn').onclick=()=>showPassport();$('missions-btn').onclick=()=>showMissions();
}
function showPassport(){
 const all=interleaveScenes(landscapes.filter(l=>!l.custom)),done=passportCount(state),visible=all.filter(l=>passportFilter==='done'?state.completed[l.id]:passportFilter==='todo'?!state.completed[l.id]:true);
 openDialog(`<p class="mission-day">SEU PASSAPORTE DE IMAGENS</p><h2>Cada lugar, uma conquista.</h2><div class="passport-intro"><span class="passport-cover">${icon('mountain')}</span><p class="sheet-description"><strong>${done} de ${ALL_SCENES.length} carimbos</strong><br>Monte uma imagem para carimbar. Mais peças, um carimbo mais especial.</p></div><div class="passport-filters" role="group" aria-label="Filtrar passaporte">${[['all','Todos'],['done','Carimbados'],['todo','Para explorar']].map(([id,title])=>`<button data-action="passport-filter" data-filter="${id}" aria-pressed="${passportFilter===id}">${title}</button>`).join('')}</div><div class="passport-collection">${visible.map(l=>{const c=state.completed[l.id],tier=c?stampTier(c.count):null;return `<button class="passport-card ${c?'is-stamped':'is-unvisited'}" data-action="postcard" data-scene="${l.id}" data-tier="${tier?.color??'none'}" aria-label="${l.title}, ${c?`carimbado, ${tier.title}, ${c.count} peças`:sceneReady(l)?'para explorar':`libera no nível ${l.level}`}"><img loading="lazy" src="${l.src}" alt="${l.title}">${c?`<span class="stamp-mark">${icon('check')}CARIMBADO<br>${tier.title.toUpperCase()}</span>`:`<span class="unvisited-tag">${sceneReady(l)?'PARA EXPLORAR':`NÍVEL ${l.level}`}</span>`}<span class="postcard-copy"><strong>${l.title}</strong><small>${c?`${c.count.toLocaleString('pt-BR')} peças · ${tier.title}`:l.category}</small></span></button>`;}).join('')}</div>${visible.length?'':'<p class="mission-note">Seu primeiro carimbo está esperando. Escolha uma paisagem em Para explorar.</p>'}<button class="dialog-secondary" data-action="missions">Descobrir minhas próximas missões →</button>`,'passport');
}
function showPostcard(id){
 const l=landscapes.find(l=>l.id===id&&!l.custom);if(!l)return;const c=state.completed[id],stamp=state.journal.stamps[id],tier=c?stampTier(c.count):null,ready=sceneReady(l),date=stamp?.day?.split('-').reverse().join('/');
 openDialog(`<p class="mission-day">${c?'UM LUGAR NO SEU PASSAPORTE':'SEU PRÓXIMO CARIMBO'}</p><h2>${l.title}</h2><img class="postcard-full" src="${l.src}" alt="${l.title}"><div class="postcard-caption">${icon(c?'trophy':'mountain')}<div><strong>${c?`Carimbo ${tier.title}`:l.category}</strong><small>${c?`${c.count.toLocaleString('pt-BR')} peças · melhor montagem em ${formatTime(c.best)}`:l.description}${date?`<br>Primeiro carimbo em ${date}`:''}${stamp?.rotating?'<br>✓ Também conquistado com rotação':''}</small></div></div>${c?'<p class="settings-note">100 peças: Explorador · 500: Viajante · 1.000: Mestre. Repita com mais peças para evoluir seu carimbo.</p>':''}${ready?`<button class="primary-button" data-action="postcard-play" data-scene="${id}">${c?'Revisitar com':'Montar com'} 20 peças ${icon('arrow')}</button><button class="dialog-secondary" data-action="postcard-choose" data-scene="${id}">Escolher outra quantidade de peças</button>`:`<p class="mission-note">Este horizonte abre no nível ${l.level}. Faltam ${Math.max(0,xpForLevel(l.level)-state.xp).toLocaleString('pt-BR')} XP. Continue montando para chegar lá.</p><button class="primary-button" data-action="missions">Ver missões para ganhar XP ${icon('arrow')}</button>`}<button class="dialog-secondary" data-action="passport">Voltar ao passaporte</button>`,'postcard');
}
function playPostcard(id){const i=landscapes.findIndex(l=>l.id===id);if(i<0||!sceneReady(landscapes[i]))return;closeDialog();startGame(i,20,false,null,!!state.rotation);}
function missionCard(m,scope){const status=missionStatus(state,m,scope,localDay());return `<article class="mission-card ${status.claimed?'is-claimed':status.ready?'is-ready':''}" data-mission="${m.id}"><div class="mission-top"><h3>${m.title}</h3><span class="mission-xp">+${m.xp} XP</span></div><p>${m.copy}</p><div class="mission-progress" role="progressbar" aria-label="${m.title}" aria-valuemin="0" aria-valuemax="${m.goal}" aria-valuenow="${status.progress}"><i style="width:${status.progress/m.goal*100}%"></i></div><div class="mission-foot"><span>${status.progress} / ${m.goal}</span>${status.claimed?'<span class="mission-collected">✓ Recompensa recebida</span>':`<button data-action="${status.ready?'claim-mission':'mission-play'}" data-scope="${scope}" data-mission="${m.id}">${status.ready?`Resgatar +${m.xp} XP`:'Jogar esta missão →'}</button>`}</div></article>`;}
function showMissions(expand=false){const day=localDay(),missions=dayMissions(day),claimed=missions.filter(m=>missionStatus(state,m,'daily',day).claimed).length;
 openDialog(`<p class="mission-day">HOJE · ${day.split('-').reverse().slice(0,2).join('/')}</p><h2>Pequenas missões.<br>Grandes horizontes.</h2><p class="sheet-description">Objetivos opcionais para variar sua montagem. ${claimed}/3 recompensas de hoje recebidas.</p>${missions.map(m=>missionCard(m,'daily')).join('')}<p class="mission-note">Resgate quando terminar. O XP de encaixes continua chegando em blocos de dez peças. Amanhã, três missões esperam por você.</p><details class="mission-disclosure" id="journey-missions" ${expand?'open':''}><summary>Missões da jornada</summary><p class="settings-note">Estas conquistas não expiram. Cada recompensa pode ser recebida uma vez.</p>${JOURNEY_MISSIONS.map(m=>missionCard(m,'journey')).join('')}</details><button class="dialog-secondary" data-action="passport">Abrir meu passaporte →</button><button class="primary-button" data-action="close">${view==='game'?'Continuar minha montagem':'Voltar à galeria'} ${icon('arrow')}</button>`,'missions');
}
function redeemMission(scope,id){
 const reward=claimMission(state,scope,id,localDay());if(!reward){toast('Esta recompensa já foi recebida ou ainda falta concluir a missão.');showMissions(scope==='journey');return;}
 const next={...state,journal:reward.journal,xp:state.xp+reward.xp};
 try{requireSave(next);}catch{toast('Não foi possível guardar a recompensa. Libere espaço e tente novamente.');return;}
 state.journal=reward.journal;addXP(reward.xp,'Missão concluída');state.revision=next.revision;updateHome();showMissions(scope==='journey');
}
function playMission(scope,id){
 const mission=(scope==='daily'?dayMissions(localDay()):JOURNEY_MISSIONS).find(m=>m.id===id);if(!mission)return;const day=state.journal.days[localDay()],last=state.last&&state.sessions[state.last],active=last&&last.placed.length<last.count&&landscapes.some(l=>l.id===last.scene&&sceneReady(l));let i=selected,n=20,rotating=!!state.rotation,challenge=null;
 if(scope==='journey'&&mission.metric==='hundred'){n=100;i=landscapes.findIndex(l=>sceneReady(l)&&!l.custom&&(!state.completed[l.id]||state.completed[l.id].count<100));}
 else if(scope==='journey'&&mission.metric==='turns'){rotating=true;i=0;}
 else if(mission.metric==='scenes'){i=landscapes.findIndex(l=>!l.custom&&sceneReady(l)&&!day?.scenes.includes(l.id));}
 else if(mission.metric==='stamps'){i=landscapes.findIndex(l=>!l.custom&&sceneReady(l)&&!state.completed[l.id]);}
 else if(active){i=landscapes.findIndex(l=>l.id===last.scene);n=last.count;rotating=!!last.rotating;challenge=last.challengeDate??null;}
 if(i<0)i=0;if(!sceneReady(landscapes[i]))i=0;closeDialog();startGame(i,n,false,challenge,rotating);
}
function showFinishPostcard(l,bonus,dailyBonus,first){
 const ready=journalReady(),count=passportCount(state),tier=stampTier(puzzle.count),known=!l.custom,rotating=!!game.rotating;
 openDialog(`<div class="finish-emblem">${icon('trophy')}</div><h2 class="finish-heading">${first?'Um novo horizonte<br>é seu.':'Que bom te ver<br>por aqui de novo.'}</h2><p class="finish-detail">${l.title} · ${puzzle.count.toLocaleString('pt-BR')} peças${rotating?' · Com rotação':''}</p><div class="finish-postcard"><img src="${l.src}" alt="${l.title} completa"><span class="finish-stamp"><strong>${known?`${count}/${ALL_SCENES.length}`:'✓'}</strong>${known?'NO PASSAPORTE':'LEMBRANÇA MONTADA'}</span></div><div class="finish-stats"><div><strong>+${bonus}${dailyBonus?` + ${dailyBonus}`:''}</strong><span>XP de conclusão${dailyBonus?' e desafio diário':''}</span></div><div><strong>${tier.title}</strong><span>carimbo por ${puzzle.count.toLocaleString('pt-BR')} peças</span></div></div>${ready?`<div class="finish-mission"><strong>${ready} ${ready===1?'recompensa de missão pronta':'recompensas de missões prontas'}</strong>Você avançou na sua jornada.<br><button data-action="missions">Resgatar minhas recompensas →</button></div>`:`<p class="finish-detail">Montado no seu ritmo, em ${formatTime(game.elapsed)}.<br>Nível ${levelFromXP(state.xp).level} · sua jornada continua.</p>`}<div class="finish-actions"><button class="primary-button" data-action="next">Descobrir a próxima imagem ${icon('arrow')}</button><button class="dialog-secondary" data-action="passport">Ver meu passaporte</button><button class="dialog-secondary" data-action="home">Salvar e voltar à galeria</button></div>`,'finish');
}

$('scene-search').oninput=e=>{sceneQuery=e.target.value.slice(0,80);renderGallery();};
$('clear-search').onclick=()=>{sceneQuery='';$('scene-search').value='';renderGallery();$('scene-search').focus();};

$('theme-select').innerHTML=['Todas','Novidades',...new Set(['Animais','Flores',...landscapes.filter(l=>!l.custom).map(l=>l.category)])].map(category=>`<option value="${category}">${category==='Todas'?'Todas as imagens':category} (${landscapes.filter(l=>!l.custom&&matchesCategory(l,category)).length})</option>`).join('');
$('theme-select').value=filter;
$('theme-select').onchange=e=>{filter=e.target.value;document.querySelectorAll('.filter').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));renderGallery();};
