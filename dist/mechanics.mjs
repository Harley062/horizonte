export const REWARDS = [
  {id:'garden',kind:'theme',level:1,title:'Mesa Jardim',description:'Tons suaves de verde.'},
  {id:'sand',kind:'theme',level:2,title:'Mesa Areia',description:'Uma mesa em tons de areia.'},
  {id:'gold',kind:'frame',level:3,title:'Moldura Dourada',description:'Uma borda dourada para suas paisagens.'},
  {id:'night',kind:'theme',level:4,title:'Mesa Noturna',description:'Azul profundo para uma pausa à noite.'},
  {id:'wood',kind:'frame',level:5,title:'Moldura Madeira',description:'Um acabamento acolhedor para o tabuleiro.'},
  {id:'traveler',kind:'medal',level:5,title:'Medalha Viajante',description:'Sua primeira grande etapa.'},
  {id:'adventurer',kind:'medal',level:10,title:'Medalha Aventureiro',description:'Uma jornada de muitas descobertas.'},
  {id:'master',kind:'medal',level:20,title:'Medalha Mestre',description:'Mil pequenos passos, grandes horizontes.'}
];
export function xpForLevel(level){return (level-1)*100+25*(level-1)*(level-2);}
export function nextReward(level){return REWARDS.find(r=>r.level>level)??null;}
export function unlockedBetween(before,after){return REWARDS.filter(r=>r.level>before&&r.level<=after);}
export function neighbors(puzzle,a,b){const p=puzzle.pieces[a],q=puzzle.pieces[b];return !!p&&!!q&&Math.abs(p.row-q.row)+Math.abs(p.col-q.col)===1;}
export function restoreLoose(puzzle,groups,placed){
  const seen=new Set(placed),result=[];
  for(const g of Array.isArray(groups)?groups:[]){
    if(!Number.isFinite(g.dx)||!Number.isFinite(g.dy)||!Array.isArray(g.ids))continue;
    const ids=g.ids.filter(id=>{if(!Number.isInteger(id)||id<0||id>=puzzle.count||seen.has(id))return false;seen.add(id);return true;});
    if(ids.length)result.push({ids,dx:Math.max(-puzzle.width,Math.min(puzzle.width,g.dx)),dy:Math.max(-puzzle.height,Math.min(puzzle.height,g.dy))});
  }
  return result;
}
export function snapRadius(puzzle,scale){return Math.min(Math.min(puzzle.cw,puzzle.ch)*.55,22/scale);}
export function dropGroup(puzzle,groups,ids,dx,dy,tolerance,options={}){
  if(options.rotated)return {groups,anchored:[],joined:false,returned:true};
  const moving=new Set(ids),remaining=groups.filter(g=>!g.ids.some(id=>moving.has(id)));
  let merged=[...moving],joined=false;
  if(Math.hypot(dx,dy)<=tolerance)return {groups:remaining,anchored:merged,joined};
  let changed=true;
  while(changed){changed=false;
    for(let i=remaining.length-1;i>=0;i--){const g=remaining[i];
      if(Math.hypot(dx-g.dx,dy-g.dy)>tolerance||!merged.some(a=>g.ids.some(b=>neighbors(puzzle,a,b))))continue;
      merged.push(...g.ids);dx=g.dx;dy=g.dy;remaining.splice(i,1);joined=true;changed=true;
    }
  }
  if(Math.hypot(dx,dy)<=tolerance)return {groups:remaining,anchored:merged,joined};
  if(options.returnInvalid&&!joined)return {groups,anchored:[],joined:false,returned:true};
  return {groups:[...remaining,{ids:merged,dx,dy}],anchored:[],joined,ids:merged};
}
export function colorFamily(r,g,b){
  const max=Math.max(r,g,b),min=Math.min(r,g,b),light=(max+min)/2;
  if(light>192&&max-min<70)return 'light';
  if(light<62)return 'dark';
  if(b>r*1.06&&b>g*.94)return 'blue';
  if(g>r*1.03&&g>b*1.08)return 'green';
  return 'warm';
}
export function regionMatches(piece,rows,region){const part=Math.min(2,Math.floor(piece.row/rows*3));return region==='all'||part===Number(region);}
export function dailyChallenge(day,sceneCount){
  let hash=2166136261;for(const c of day){hash^=c.charCodeAt(0);hash=Math.imul(hash,16777619)>>>0;}
  return {scene:hash%sceneCount,count:[20,40,60,80,100][Math.floor(hash/sceneCount)%5],day,reward:100};
}
