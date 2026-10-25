import {COUNTS,shuffledPieceOrder,seeded} from './engine.mjs?v=1.3.2-release';

export const PROGRESS_KEY='horizonte-v1';
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
export const escapeText=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function attemptKey(scene,count,rotating=false,day=null){
 return scene+':'+count+(rotating?':rotate':'')+(day?':daily:'+day:'');
}
export function validSession(session){
 if(!object(session)||typeof session.scene!=='string'||!COUNTS.includes(session.count))return false;
 if(!Number.isSafeInteger(session.seed)||session.seed<0||session.seed>4294967295)return false;
 if(!Array.isArray(session.placed)||new Set(session.placed).size!==session.placed.length)return false;
 if(session.placed.some(id=>!Number.isInteger(id)||id<0||id>=session.count))return false;
 if(!Number.isSafeInteger(session.elapsed??0)||(session.elapsed??0)<0)return false;
 if(session.imageRatio!==undefined&&(!Number.isFinite(session.imageRatio)||session.imageRatio<=0||session.imageRatio>100))return false;
 if(session.rotating&&(!Array.isArray(session.rotations)||session.rotations.length!==session.count||session.rotations.some(n=>!Number.isInteger(n)||n<0||n>3)))return false;
 if(session.rotating&&session.placed.some(id=>session.rotations[id]!==0))return false;
 const seen=new Set(session.placed);
 if(session.loose!==undefined){
  if(!Array.isArray(session.loose))return false;
  for(const group of session.loose){
   if(!object(group)||!Number.isFinite(group.dx)||!Number.isFinite(group.dy)||!Array.isArray(group.ids)||!group.ids.length)return false;
   for(const id of group.ids){if(!Number.isInteger(id)||id<0||id>=session.count||seen.has(id))return false;seen.add(id);}
  }
 }
 return true;
}
export function resumableSessions(profile,scenes){
 const available=new Set(scenes.map(scene=>scene.id));
 return Object.entries(profile.sessions??{}).filter(([key,s])=>validSession(s)&&key===attemptKey(s.scene,s.count,!!s.rotating,s.challengeDate??null)&&s.placed.length<s.count&&available.has(s.scene))
  .sort(([ka,a],[kb,b])=>(ka===profile.last?-1:kb===profile.last?1:0)||(b.lastPlayedAt??b.updatedAt??0)-(a.lastPlayedAt??a.updatedAt??0)||ka.localeCompare(kb));
}
export function restoreOrder(count,order,seed=0){
 if(Array.isArray(order)&&order.length===count&&new Set(order).size===count&&order.every(id=>Number.isInteger(id)&&id>=0&&id<count))return [...order];
 return shuffledPieceOrder(count,null,new Set(),seeded(seed));
}
export function migrateSession(session,key){
 if(!validSession(session))throw new Error('Não foi possível recuperar esta montagem. Seu progresso foi preservado.');
 const result=structuredClone(session);
 result.order=restoreOrder(result.count,result.order,result.seed);
 result.attemptId??='legacy:'+key+':'+result.seed;
 result.puzzleVersion??=1;
 // Old completed sessions have no individual bonus receipts. Never repay them.
 if(result.placed.length===result.count)result.completionApplied=true;
 return result;
}
export function applyCompletion(profile,session,day,now=Date.now()){
 if(session.completionApplied||session.placed.length!==session.count)return null;
 session.completionApplied=true;session.completedAt=now;
 const bonus=session.count*(session.rotating?3:2);
 const dailyBonus=session.challengeDate===day&&profile.dailyChallengeDone!==day?100:0;
 if(dailyBonus)profile.dailyChallengeDone=day;
 profile.xp+=bonus+dailyBonus;
 const previous=profile.completed[session.scene];
 profile.completed[session.scene]={count:Math.max(previous?.count??0,session.count),best:previous?Math.min(previous.best,session.elapsed):session.elapsed};
 return {bonus,dailyBonus};
}

// One writer owns the browser lock for its lifetime. Other tabs remain readable.
// Without Web Locks we prefer explicit temporary play to a false durability claim.
export class ProgressStore {
 constructor(storage,locks=null,onChange=()=>{}){
  this.storage=storage;this.locks=locks;this.onChange=onChange;
  this.raw=null;this.issue=null;this.writable=false;this.temporary=false;this.revision=0;
  this.ready=Promise.resolve(false);this.releaseLock=null;this.lockPending=false;
 }
 read(){
  try{
   this.raw=this.storage.getItem(PROGRESS_KEY);
   if(this.raw===null){this.issue=null;return {};}
   const data=JSON.parse(this.raw);
   if(!object(data)||!object(data.sessions)||!object(data.completed)||!object(data.achievements)||!Number.isFinite(data.xp)||data.xp<0)throw new Error('invalid');
   if((data.flowVersion??0)>1){this.issue='future';return {};}
   this.revision=data.revision??0;this.issue=null;
   return data;
  }catch{this.issue='read';return {};}
 }
 acquire(){
  if(this.writable)return Promise.resolve(true);
  if(this.lockPending)return this.ready;
  if(!this.locks){this.issue??='unsupported';this.onChange();return this.ready=Promise.resolve(false);}
  this.lockPending=true;
  this.ready=new Promise(resolve=>{
   this.locks.request('horizonte-progress-writer',{ifAvailable:true},lock=>{
    this.lockPending=false;
    if(!lock){this.issue='other-tab';this.onChange();resolve(false);return;}
    this.writable=true;if(this.issue==='other-tab')this.issue=null;
    this.onChange();resolve(true);
    return new Promise(release=>{this.releaseLock=release;});
   }).catch(()=>{this.lockPending=false;this.issue='unsupported';this.onChange();resolve(false);});
  });
  return this.ready;
 }
 checkWritable(){
  if(this.temporary||!this.writable||['read','future','conflict'].includes(this.issue)){this.onChange();return false;}
  try{if(this.storage.getItem(PROGRESS_KEY)!==this.raw){this.issue='conflict';this.onChange();return false;}}
  catch{this.issue='read';this.onChange();return false;}
  return true;
 }
 write(profile){
  if(!this.checkWritable())return false;
  try{
   const revision=this.revision+1;
   const raw=JSON.stringify({...profile,flowVersion:1,revision});
   this.storage.setItem(PROGRESS_KEY,raw);
   this.raw=raw;this.revision=revision;this.issue=null;this.temporary=false;
   profile.flowVersion=1;profile.revision=revision;
   this.onChange();return true;
  }catch{this.issue='write';this.onChange();return false;}
 }
 close(){this.writable=false;this.releaseLock?.();this.releaseLock=null;}
}
