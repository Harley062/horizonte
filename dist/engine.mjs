export const COUNTS = [20,30,40,60,80,100,150,200,300,400,500,600,750,1000];
export const XP_BATCH = 10;
export function gridFor(count, ratio = 1.5) {
  if (!COUNTS.includes(count)) throw new RangeError('Quantidade de peças não disponível.');
  let best = {cols:count,rows:1}, cost = Infinity;
  for(let rows=1;rows<=Math.sqrt(count);rows++) if(count%rows===0) {
    const cols=count/rows, score=Math.abs(Math.log(cols/rows/ratio));
    if(score<cost){best={cols,rows};cost=score;}
  }
  return best;
}
export function seeded(seed) {
  let state=seed>>>0;
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
}
export function shuffled(list, random=Math.random) {
  const result=[...list];
  for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
export function shuffledPieceOrder(count,previous,placed=new Set(),random=Math.random) {
  const valid=Array.isArray(previous)&&previous.length===count&&new Set(previous).size===count&&previous.every(id=>Number.isInteger(id)&&id>=0&&id<count);
  const source=valid?previous:Array.from({length:count},(_,id)=>id);
  const available=source.filter(id=>!placed.has(id)),mixed=shuffled(available,random);
  // Move every available piece out of its previous slot, including small trays.
  if(mixed.length>1){
    const fixed=mixed.flatMap((id,i)=>id===available[i]?[i]:[]);
    if(fixed.length===1){const i=fixed[0],j=(i+1)%mixed.length;[mixed[i],mixed[j]]=[mixed[j],mixed[i]];}
    else if(fixed.length>1){const first=mixed[fixed[0]];for(let i=0;i<fixed.length-1;i++)mixed[fixed[i]]=mixed[fixed[i+1]];mixed[fixed.at(-1)]=first;}
  }
  let index=0;
  return source.map(id=>placed.has(id)?id:mixed[index++]);
}
export function makePuzzle(count,ratio,seed=1) {
  const {cols,rows}=gridFor(count,ratio), width=1200,height=width/ratio,cw=width/cols,ch=height/rows;
  const random=seeded(seed),pieces=[];
  for(let id=0;id<count;id++){
    const row=Math.floor(id/cols),col=id%cols;
    pieces.push({id,row,col,x:col*cw,y:row*ch,w:cw,h:ch,
      top:row?-pieces[id-cols].bottom:0,
      left:col?-pieces[id-1].right:0,
      right:col===cols-1?0:(random()>.5?1:-1),
      bottom:row===rows-1?0:(random()>.5?1:-1),
      border:row===0||col===0||row===rows-1||col===cols-1});
  }
  return {width,height,cols,rows,cw,ch,pieces,count};
}
export function tracePiece(ctx,p) {
  const tab=Math.min(p.w,p.h)*.23;
  ctx.beginPath();ctx.moveTo(p.x,p.y);
  edge(ctx,p.x,p.y,p.x+p.w,p.y,0,-1,p.top,tab);
  edge(ctx,p.x+p.w,p.y,p.x+p.w,p.y+p.h,1,0,p.right,tab);
  edge(ctx,p.x+p.w,p.y+p.h,p.x,p.y+p.h,0,1,p.bottom,tab);
  edge(ctx,p.x,p.y+p.h,p.x,p.y,-1,0,p.left,tab);
  ctx.closePath();
}
function edge(ctx,x,y,ex,ey,nx,ny,sign,tab){
  const dx=ex-x,dy=ey-y;
  const pt=(t,n)=>[x+dx*t+nx*n*tab*sign,y+dy*t+ny*n*tab*sign];
  const line=(t,n)=>ctx.lineTo(...pt(t,n));
  const curve=(a,b,c,d,e,f)=>ctx.bezierCurveTo(...pt(a,b),...pt(c,d),...pt(e,f));
  if(!sign){ctx.lineTo(ex,ey);return;}
  line(.35,0);curve(.43,0,.44,.12,.40,.36);curve(.30,1.15,.70,1.15,.60,.36);curve(.56,.12,.57,0,.65,0);line(1,0);
}
export function pieceAt(puzzle,x,y){
  if(x<0||y<0||x>=puzzle.width||y>=puzzle.height)return -1;
  return Math.floor(y/puzzle.ch)*puzzle.cols+Math.floor(x/puzzle.cw);
}
export function levelFromXP(xp=0){
  let level=1,remaining=Math.max(0,xp),needed=100;
  while(remaining>=needed){remaining-=needed;level++;needed=100+(level-1)*50;}
  const title=level>=20?'Mestre das paisagens':level>=10?'Aventureiro':level>=5?'Viajante':'Explorador';
  return {level,current:remaining,needed,title,percent:Math.floor(remaining/needed*100)};
}
export function earnedBatchXP(before,after){return Math.max(0,Math.floor(after/XP_BATCH)-Math.floor(before/XP_BATCH))*50;}
export function completionBonus(count){return Math.round(count*2);}
export function formatTime(seconds){const n=Math.max(0,Math.floor(seconds));return n>=3600?`${Math.floor(n/3600)}:${String(Math.floor(n%3600/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`:`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;}
