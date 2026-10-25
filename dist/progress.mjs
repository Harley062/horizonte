import {COUNTS} from './engine.mjs?v=1.3.2-release';
import {ALL_SCENES,photoValid,MAX_PHOTOS} from './adventure.mjs?v=1.3.2-release';
import {normalizeJournal,mergeJournal} from './journal.mjs?v=1.3.2-release';
import {normalizeTray} from './interaction.mjs?v=1.5.0';
export const MAX_BACKUP_BYTES=4_000_000;
const SCENES=ALL_SCENES;
const ACHIEVEMENTS=['first','border','hundred','fivehundred','thousand','all'];
const isObject=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const fail=()=>{throw new Error('Este arquivo de progresso está incompleto ou contém dados inválidos.');};
function integer(value,min,max){if(!Number.isSafeInteger(value)||value<min||value>max)fail();return value;}
function date(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))fail();const parsed=new Date(value+'T12:00:00Z');if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==value)fail();return value;}
function ids(value,count){if(!Array.isArray(value)||value.length>count)fail();const result=value.map(id=>integer(id,0,count-1));if(new Set(result).size!==result.length)fail();return result;}
function session(value,key,scenes){
 if(!isObject(value)||!scenes.includes(value.scene)||!COUNTS.includes(value.count))fail();
 const count=value.count,challengeDate=value.challengeDate==null?null:date(value.challengeDate);
 if(key!==`${value.scene}:${count}${value.rotating===true?':rotate':''}${challengeDate?`:daily:${challengeDate}`:''}`)fail();
 const placed=ids(value.placed,count),order=value.order===undefined?Array.from({length:count},(_,id)=>id):ids(value.order,count);
 if(order.length!==count)fail();
 const result={scene:value.scene,count,seed:integer(value.seed,0,4294967295),placed,order,elapsed:integer(value.elapsed??0,0,315360000),hints:integer(value.hints??0,0,1000000),challengeDate,updatedAt:integer(value.updatedAt??0,0,8640000000000000)};
 if(value.attemptId!==undefined){if(typeof value.attemptId!=='string'||!/^[a-zA-Z0-9:_-]{1,180}$/.test(value.attemptId))fail();result.attemptId=value.attemptId;}
 for(const field of ['createdAt','lastPlayedAt','completedAt'])if(value[field]!==undefined)result[field]=integer(value[field],0,8640000000000000);
 if(value.puzzleVersion!==undefined)result.puzzleVersion=integer(value.puzzleVersion,1,1);
 if(value.imageRatio!==undefined){if(!Number.isFinite(value.imageRatio)||value.imageRatio<=0||value.imageRatio>100)fail();result.imageRatio=value.imageRatio;}
 if(value.completionApplied===true)result.completionApplied=true;
 if(value.tray!==undefined)result.tray=normalizeTray(value.tray,count);
 if(value.rotating===true){if(!Array.isArray(value.rotations)||value.rotations.length!==count)fail();result.rotating=true;result.rotations=value.rotations.map(n=>integer(n,0,3));if(placed.some(id=>result.rotations[id]!==0))fail();}
 const seen=new Set(placed);result.loose=[];
 if(value.loose!==undefined){
  if(!Array.isArray(value.loose)||value.loose.length>count)fail();
  for(const group of value.loose){
   if(!isObject(group)||!Number.isFinite(group.dx)||!Number.isFinite(group.dy)||Math.abs(group.dx)>1e6||Math.abs(group.dy)>1e6)fail();
   const members=ids(group.ids,count);if(!members.length||members.some(id=>seen.has(id)))fail();members.forEach(id=>seen.add(id));
   if(members.length>1&&result.rotating&&members.some(id=>result.rotations[id]!==0))fail();
   result.loose.push({ids:members,dx:group.dx,dy:group.dy});
  }
 }
 if(value.camera!==undefined){const c=value.camera;if(!isObject(c)||!['compact','wide'].includes(c.view)||![c.zoom,c.x,c.y].every(Number.isFinite)||c.zoom<1||c.zoom>12||Math.abs(c.x)>1e6||Math.abs(c.y)>1e6)fail();result.camera={zoom:c.zoom,x:c.x,y:c.y,view:c.view};}
 return result;
}
export function normalizeProgress(input){
 if(!isObject(input)||!isObject(input.sessions)||!isObject(input.completed)||!isObject(input.achievements))fail();
 const result={sessions:{},completed:{},achievements:{},xp:integer(input.xp,0,1e9),daily:{},sound:input.sound===true,vibration:input.vibration!==false,traySize:input.traySize==='large'?'large':'standard',helpSeen:input.helpSeen===true};
 if(input.flowVersion!==undefined)result.flowVersion=integer(input.flowVersion,1,1);
 if(input.revision!==undefined)result.revision=integer(input.revision,0,Number.MAX_SAFE_INTEGER);
 const photos=input.photos??[];if(!Array.isArray(photos)||photos.length>MAX_PHOTOS||photos.some(p=>!photoValid(p))||new Set(photos.map(p=>p.id)).size!==photos.length)fail();
 result.photos=photos.map(p=>({id:p.id,title:p.title,src:p.src,width:p.width,height:p.height,createdAt:p.createdAt}));const scenes=[...SCENES,...photos.map(p=>p.id)];
 result.rotation=input.rotation===true;result.showTimer=input.showTimer!==false;result.tutorialDone=input.tutorialDone===true;
 result.journal=normalizeJournal(input.journal);
 result.ambient=['rain','ocean','forest'].includes(input.ambient)?input.ambient:'off';result.ambientVolume=Number.isFinite(input.ambientVolume)?Math.max(0,Math.min(1,input.ambientVolume)):.3;
 const entries=Object.entries(input.sessions);if(entries.length>1000)fail();
 for(const [key,value] of entries)result.sessions[key]=session(value,key,scenes);
 for(const [key,value] of Object.entries(input.completed)){
  if(!scenes.includes(key)||!isObject(value)||!COUNTS.includes(value.count))fail();
  result.completed[key]={count:value.count,best:integer(value.best,0,315360000)};
 }
 for(const key of ACHIEVEMENTS)if(input.achievements[key]===true)result.achievements[key]=true;
 if(input.daily?.date)result.daily={date:date(input.daily.date),pieces:integer(input.daily.pieces??0,0,1e7),rewarded:input.daily.rewarded===true};
 if(input.dailyChallengeDone)result.dailyChallengeDone=date(input.dailyChallengeDone);
 result.style={theme:['garden','sand','night'].includes(input.style?.theme)?input.style.theme:'garden',frame:['natural','gold','wood'].includes(input.style?.frame)?input.style.frame:'natural'};
 if(typeof input.last==='string'&&Object.hasOwn(result.sessions,input.last))result.last=input.last;
 return result;
}
export function serializeProgress(state,exportedAt=new Date().toISOString()){
 const text=JSON.stringify({format:'horizonte-progress',version:1,exportedAt,data:normalizeProgress(state)},null,2);
 if(new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)throw new Error('O progresso ficou grande demais para este formato de arquivo.');
 return text;
}
export function parseProgress(text){
 if(typeof text!=='string'||text.length>MAX_BACKUP_BYTES)throw new Error('Escolha um arquivo de progresso de até 4 MB.');
 let file;try{file=JSON.parse(text);}catch{throw new Error('Não foi possível ler este arquivo. Escolha um progresso exportado pelo Horizonte.');}
 if(file?.format!=='horizonte-progress')throw new Error('Este arquivo não é um progresso do Horizonte.');
 if(file.version!==1)throw new Error('Este progresso foi criado em outra versão. Atualize o Horizonte antes de importar.');
 return normalizeProgress(file.data);
}
function advanced(a,b){
 if(!a)return b;if(!b)return a;
 // A finished record must not replace a new playthrough already in progress.
 if((a.placed.length===a.count)!==(b.placed.length===b.count))return a.placed.length<a.count?a:b;
 if(a.placed.length!==b.placed.length)return a.placed.length>b.placed.length?a:b;
 if(a.updatedAt!==b.updatedAt)return a.updatedAt>b.updatedAt?a:b;
 return a.elapsed>=b.elapsed?a:b;
}
export function mergeProgress(current,incoming){
 const a=normalizeProgress(current),b=normalizeProgress(incoming),result=normalizeProgress(a);
 const photos=new Map(a.photos.map(p=>[p.id,p]));for(const p of b.photos){if(photos.has(p.id)&&photos.get(p.id).src!==p.src)throw new Error('Uma foto deste arquivo conflita com a foto salva.');photos.set(p.id,p);}if(photos.size>MAX_PHOTOS)throw new Error('Este aparelho comporta até 3 fotos próprias. Exporte seu progresso antes de liberar espaço.');result.photos=[...photos.values()];
 result.xp=Math.max(a.xp,b.xp);
 for(const key of new Set([...Object.keys(a.sessions),...Object.keys(b.sessions)]))result.sessions[key]=advanced(a.sessions[key],b.sessions[key]);
 for(const key of [...SCENES,...photos.keys()]){const x=a.completed[key],y=b.completed[key];if(x&&y)result.completed[key]={count:Math.max(x.count,y.count),best:Math.min(x.best,y.best)};else if(y)result.completed[key]=y;}
 result.achievements={...a.achievements,...b.achievements};
 if(a.daily.date===b.daily.date&&a.daily.date)result.daily={date:a.daily.date,pieces:Math.max(a.daily.pieces,b.daily.pieces),rewarded:a.daily.rewarded||b.daily.rewarded};
 else result.daily=(b.daily.date??'')>(a.daily.date??'')?b.daily:a.daily;
 const challenge=[a.dailyChallengeDone,b.dailyChallengeDone].filter(Boolean).sort().at(-1);if(challenge)result.dailyChallengeDone=challenge;
 const last=[b.last,a.last].find(key=>key&&result.sessions[key]?.placed.length<result.sessions[key]?.count);if(last)result.last=last;
 result.helpSeen=a.helpSeen||b.helpSeen;
 result.tutorialDone=a.tutorialDone||b.tutorialDone;
 result.journal=mergeJournal(a.journal,b.journal);
 return normalizeProgress(result);
}
export function progressSummary(state){return {xp:state.xp,completed:Object.keys(state.completed).length,active:Object.values(state.sessions).filter(s=>s.placed.length<s.count).length,pieces:Object.values(state.sessions).reduce((total,s)=>total+s.placed.length,0)};}
