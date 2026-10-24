import assert from 'node:assert/strict';
import {COUNTS,makePuzzle,pieceAt,levelFromXP,earnedBatchXP,completionBonus} from './dist/engine.mjs';
for(const count of COUNTS){
 for(const ratio of [1.5,.8,4/3]){
  const p=makePuzzle(count,ratio,4581);
  assert.equal(p.pieces.length,count);
  assert.equal(p.rows*p.cols,count);
  for(const piece of p.pieces){
   assert.equal(pieceAt(p,piece.x+piece.w/2,piece.y+piece.h/2),piece.id);
   if(piece.col<p.cols-1)assert.equal(piece.right,-p.pieces[piece.id+1].left);
   else assert.equal(piece.right,0);
   if(piece.row<p.rows-1)assert.equal(piece.bottom,-p.pieces[piece.id+p.cols].top);
   else assert.equal(piece.bottom,0);
   if(piece.row===0)assert.equal(piece.top,0);
   if(piece.col===0)assert.equal(piece.left,0);
  }
  assert.equal(pieceAt(p,-1,0),-1);assert.equal(pieceAt(p,p.width,0),-1);
  assert.deepEqual(p,makePuzzle(count,ratio,4581),'Persisted seed must reproduce every shape.');
 }
}
for(let before=0;before<1000;before++){
 assert.equal(earnedBatchXP(before,before+1),(before+1)%10===0?50:0,'XP must change only on each tenth piece.');
}
assert.equal(earnedBatchXP(0,1000),5000);
assert.equal(earnedBatchXP(10,10),0);
assert.equal(completionBonus(1000),2000);
assert.equal(levelFromXP(99).level,1);assert.equal(levelFromXP(100).level,2);
assert.equal(levelFromXP(249).level,2);assert.equal(levelFromXP(250).level,3);
console.log('PASS: all 14 piece counts across 3 image ratios; matching shapes; exact hit targets; deterministic resume; all 1000 XP batch boundaries; level progression.');
