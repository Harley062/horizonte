import {ALL_SCENES} from './adventure.mjs?v=1.3.1-release';
export const JOURNEY_MISSIONS=[
 {id:'first-stamp',title:'Primeiro carimbo',copy:'Complete uma das imagens do passaporte.',goal:1,xp:40,metric:'stamps'},
 {id:'three-stamps',title:'Novos ares',copy:'Complete três imagens diferentes do passaporte.',goal:3,xp:80,metric:'stamps'},
 {id:'hundred',title:'Um horizonte maior',copy:'Complete uma imagem com pelo menos 100 peças.',goal:1,xp:70,metric:'hundred'},
 {id:'together',title:'Pequenos encontros',copy:'Monte um trecho com quatro peças vizinhas.',goal:4,xp:60,metric:'group'},
 {id:'turns',title:'Um novo ponto de vista',copy:'Complete uma partida com rotação ativada.',goal:1,xp:60,metric:'turns'},
 {id:'whole-passport',title:'O mundo em suas mãos',copy:`Conquiste os ${ALL_SCENES.length} carimbos do passaporte.`,goal:ALL_SCENES.length,xp:500,metric:'stamps'}
];
const DAILY={
 pieces:{id:'pieces',title:'Dez pequenos passos',copy:'Encaixe dez peças hoje, em qualquer partida.',goal:10,xp:20,metric:'pieces'},
 finish:{id:'finish',title:'Uma pausa completa',copy:'Complete uma paisagem hoje. Suas fotos também valem.',goal:1,xp:40,metric:'finishes'},
 scenes:{id:'scenes',title:'Mude de ares',copy:'Encaixe peças em duas imagens diferentes hoje.',goal:2,xp:25,metric:'scenes'},
 group:{id:'group',title:'Juntas ficam melhores',copy:'Forme um par de peças vizinhas no tabuleiro hoje.',goal:2,xp:30,metric:'group'}
};
export function dayMissions(day){let h=0;for(const c of day)h=(h*31+c.charCodeAt(0))>>>0;return [DAILY.pieces,DAILY.finish,h%2?DAILY.scenes:DAILY.group];}
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const bad=()=>{throw new Error('Os registros de missões deste progresso são inválidos.');};
function number(v,max=1e7){if(!Number.isSafeInteger(v)||v<0||v>max)bad();return v;}
function dayValid(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))bad();const d=new Date(v+'T12:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==v)bad();return v;}
function list(v,allowed,max){if(!Array.isArray(v)||v.length>max||v.some(x=>typeof x!=='string'||!allowed(x))||new Set(v).size!==v.length)bad();return [...v].sort();}
const historicalScene=id=>ALL_SCENES.includes(id)||/^photo-[a-z0-9-]{8,60}$/.test(id);
export function normalizeJournal(input){
 if(input===undefined)return {days:{},stamps:{},claims:[],maxGroup:0,rotated:false};
 if(!object(input)||!object(input.days)||!object(input.stamps))bad();
 const result={days:{},stamps:{},claims:list(input.claims??[],id=>JOURNEY_MISSIONS.some(m=>m.id===id),JOURNEY_MISSIONS.length),maxGroup:number(input.maxGroup??0,1000),rotated:input.rotated===true};
 const days=Object.entries(input.days);if(days.length>366)bad();
 for(const [day,value] of days){dayValid(day);if(!object(value))bad();const available=dayMissions(day);result.days[day]={pieces:number(value.pieces??0),finishes:number(value.finishes??0),scenes:list(value.scenes??[],historicalScene,64),group:number(value.group??0,1000),claims:list(value.claims??[],id=>available.some(m=>m.id===id),3)};}
 for(const [id,value] of Object.entries(input.stamps)){if(!ALL_SCENES.includes(id)||!object(value))bad();result.stamps[id]={day:dayValid(value.day),rotating:value.rotating===true};}
 return result;
}
function today(journal,day){
 if(!journal.days[day]){journal.days[day]={pieces:0,finishes:0,scenes:[],group:0,claims:[]};const days=Object.keys(journal.days).sort();while(days.length>366)delete journal.days[days.shift()];}
 return journal.days[day];
}
export function recordJournal(journal,day,event){
 const d=today(journal,day);
 if(event.pieces){d.pieces+=event.pieces;if(historicalScene(event.scene)&&!d.scenes.includes(event.scene)&&d.scenes.length<64)d.scenes.push(event.scene);}
 if(event.group){d.group=Math.max(d.group,event.group);journal.maxGroup=Math.max(journal.maxGroup,event.group);}
 if(event.finish){d.finishes++;if(event.rotating)journal.rotated=true;if(ALL_SCENES.includes(event.scene)){const previous=journal.stamps[event.scene];journal.stamps[event.scene]={day:previous?.day??day,rotating:!!previous?.rotating||!!event.rotating};}}
}
export function passportCount(state){return ALL_SCENES.filter(id=>state.completed[id]).length;}
export function connectedSize(puzzle,placed,starts){const seen=new Set();let best=0;for(const start of starts){if(!placed.has(start)||seen.has(start))continue;const stack=[start];seen.add(start);let total=0;while(stack.length){const id=stack.pop(),p=puzzle.pieces[id];total++;for(const next of [p.col>0?id-1:-1,p.col<puzzle.cols-1?id+1:-1,id-puzzle.cols,id+puzzle.cols])if(next>=0&&next<puzzle.count&&placed.has(next)&&!seen.has(next)){seen.add(next);stack.push(next);}}best=Math.max(best,total);}return best;}
export function stampTier(count){return count>=1000?{rank:4,title:'Mestre',color:'gold'}:count>=500?{rank:3,title:'Viajante',color:'amber'}:count>=100?{rank:2,title:'Explorador',color:'jade'}:{rank:1,title:'Descoberta',color:'mint'};}
export function missionStatus(state,mission,scope,day){
 const j=state.journal??normalizeJournal(),d=j.days[day]??{pieces:0,finishes:0,scenes:[],group:0,claims:[]};let progress=0;
 if(scope==='daily')progress=mission.metric==='scenes'?d.scenes.length:d[mission.metric]??0;
 else progress=mission.metric==='stamps'?passportCount(state):mission.metric==='hundred'?Number(Object.values(state.completed).some(c=>c.count>=100)):mission.metric==='group'?Math.max(j.maxGroup,...Object.values(state.completed).map(c=>c.count)):Number(j.rotated);
 const claimed=(scope==='daily'?d.claims:j.claims).includes(mission.id);
 return {progress:Math.min(mission.goal,progress),ready:progress>=mission.goal&&!claimed,claimed};
}
export function claimMission(state,scope,id,day){
 const mission=(scope==='daily'?dayMissions(day):scope==='journey'?JOURNEY_MISSIONS:[]).find(m=>m.id===id);
 if(!mission||!missionStatus(state,mission,scope,day).ready)return null;
 const journal=normalizeJournal(state.journal);
 if(scope==='daily')today(journal,day).claims.push(id);else journal.claims.push(id);
 return {journal,xp:mission.xp,title:mission.title};
}
export function mergeJournal(a,b){
 const x=normalizeJournal(a),y=normalizeJournal(b),result=normalizeJournal(x);result.maxGroup=Math.max(x.maxGroup,y.maxGroup);result.rotated=x.rotated||y.rotated;result.claims=[...new Set([...x.claims,...y.claims])];
 const days=[...new Set([...Object.keys(x.days),...Object.keys(y.days)])].sort().slice(-366);
 result.days={};for(const day of days){const a=x.days[day],b=y.days[day];if(!a||!b){result.days[day]=a??b;continue;}result.days[day]={pieces:Math.max(a.pieces,b.pieces),finishes:Math.max(a.finishes,b.finishes),group:Math.max(a.group,b.group),scenes:[...new Set([...a.scenes,...b.scenes])].sort().slice(0,64),claims:[...new Set([...a.claims,...b.claims])]};}
 for(const [id,s] of Object.entries(y.stamps)){const old=result.stamps[id];result.stamps[id]={day:old&&old.day<s.day?old.day:s.day,rotating:!!old?.rotating||s.rotating};}
 return normalizeJournal(result);
}
