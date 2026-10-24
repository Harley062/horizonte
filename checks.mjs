import assert from 'node:assert/strict';
import {COUNTS,makePuzzle,pieceAt,levelFromXP,earnedBatchXP,completionBonus,shuffledPieceOrder,seeded} from './dist/engine.mjs';
import {dropGroup,neighbors,restoreLoose,snapRadius,xpForLevel,nextReward,unlockedBetween,dailyChallenge,colorFamily,regionMatches} from './dist/mechanics.mjs';
import {comfortZoom,cameraCenter,panAtCenter,restoreCamera} from './dist/viewport.mjs';
for(const count of COUNTS){
 const original=Array.from({length:count},(_,id)=>id),placedIds=new Set([0,3]);
 const first=shuffledPieceOrder(count,null,new Set(),seeded(81));
 const savedOrder=[...first];
 const resumed=shuffledPieceOrder(count,first,placedIds,seeded(82));
 assert.deepEqual([...first].sort((a,b)=>a-b),original,'Shuffle keeps every piece exactly once.');
 assert.deepEqual([...resumed].sort((a,b)=>a-b),original);
 assert.notDeepEqual(first,original,'New games do not start in image order.');
 assert.notDeepEqual(resumed.filter(id=>!placedIds.has(id)),first.filter(id=>!placedIds.has(id)),'Resume changes the available tray order.');
 for(const id of placedIds)assert.equal(resumed.indexOf(id),first.indexOf(id),'Placed pieces are unaffected.');
 assert.deepEqual(shuffledPieceOrder(count,Array(count).fill(0),new Set(),seeded(81)),first,'Malformed saved orders recover without losing pieces.');
 assert.deepEqual(first,savedOrder,'Shuffling does not mutate the saved input array.');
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
assert.deepEqual(shuffledPieceOrder(3,[0,1,2],new Set([0]),()=>.999),[0,2,1],'An unchanged random shuffle still changes the last two pieces.');
assert.deepEqual(shuffledPieceOrder(3,[0,1,2],new Set([0,1,2])),[0,1,2]);
assert.deepEqual(shuffledPieceOrder(3,[0,1,2],new Set([0,1])),[0,1,2]);
for(let before=0;before<1000;before++){
 assert.equal(earnedBatchXP(before,before+1),(before+1)%10===0?50:0,'XP must change only on each tenth piece.');
}
assert.equal(earnedBatchXP(0,1000),5000);
assert.equal(earnedBatchXP(10,10),0);
assert.equal(completionBonus(1000),2000);
assert.equal(levelFromXP(99).level,1);assert.equal(levelFromXP(100).level,2);
assert.equal(levelFromXP(249).level,2);assert.equal(levelFromXP(250).level,3);
const puzzle=makePuzzle(20,1.5,42),tolerance=snapRadius(puzzle,1);
let drop=dropGroup(puzzle,[],[0],150,100,tolerance);
assert.deepEqual(drop.anchored,[],'Dropping away from the target must keep the piece loose.');
drop=dropGroup(puzzle,drop.groups,[1],156,98,tolerance);
assert.equal(drop.joined,true,'Adjacent pieces with matching offsets must connect.');
assert.deepEqual(new Set(drop.groups[0].ids),new Set([0,1]));
drop=dropGroup(puzzle,drop.groups,[0,1],tolerance*.5,0,tolerance);
assert.deepEqual(new Set(drop.anchored),new Set([0,1]),'A connected group must snap as one.');
assert.equal(drop.groups.length,0);
assert.equal(neighbors(puzzle,4,5),false,'The end of one row cannot join the start of the next.');
drop=dropGroup(puzzle,[{ids:[0],dx:150,dy:100}],[2],151,101,tolerance);
assert.equal(drop.joined,false,'Nonadjacent pieces must not join even at the same offset.');
assert.equal(drop.groups.length,2);
const restored=restoreLoose(puzzle,[{ids:[0,1,2],dx:150,dy:100}],new Set([2]));
const cleanDrop={returnInvalid:true},previousGroups=[{ids:[0,1],dx:150,dy:100}],previousSnapshot=JSON.stringify(previousGroups);
const wrongTrayDrop=dropGroup(puzzle,[],[2],puzzle.cw,0,tolerance,cleanDrop);
assert.equal(wrongTrayDrop.returned,true,'A piece released at the wrong target must return to its tray slot.');
assert.deepEqual(wrongTrayDrop.groups,[]);assert.deepEqual(wrongTrayDrop.anchored,[]);
const wrongGroupDrop=dropGroup(puzzle,previousGroups,[0,1],300,250,tolerance,cleanDrop);
assert.equal(wrongGroupDrop.returned,true);assert.deepEqual(wrongGroupDrop.groups,previousGroups,'An invalid group move preserves its previous position.');
assert.equal(JSON.stringify(previousGroups),previousSnapshot,'Rejecting a drop does not mutate saved groups.');
assert.equal(dropGroup(puzzle,previousGroups,[2],155,101,tolerance,cleanDrop).joined,true,'A valid neighboring connection remains available.');
assert.deepEqual(dropGroup(puzzle,[],[2],tolerance*.5,0,tolerance,cleanDrop).anchored,[2],'Correct targets still snap.');
const wrongRotation=dropGroup(puzzle,[],[2],0,0,tolerance,{...cleanDrop,rotated:true});
assert.equal(wrongRotation.returned,true);assert.deepEqual(wrongRotation.groups,[]);assert.deepEqual(wrongRotation.anchored,[],'A rotated piece must return even over the right target.');
assert.deepEqual(restored[0].ids,[0,1]);
assert.deepEqual(restoreLoose(puzzle,JSON.parse(JSON.stringify(restored)),new Set()),restored,'Loose groups survive save and resume.');
assert.equal(earnedBatchXP(8,12),50,'A snapped group that crosses 10 must award one batch.');
assert.equal(earnedBatchXP(19,41),150,'A large group must award exactly the crossed batches.');
for(let level=1;level<=30;level++){assert.equal(levelFromXP(xpForLevel(level)).level,level);if(level>1)assert.equal(levelFromXP(xpForLevel(level)-1).level,level-1);}
assert.equal(nextReward(1).id,'sand');assert.equal(nextReward(2).id,'gold');assert.equal(nextReward(20),null);
assert.deepEqual(unlockedBetween(1,3).map(r=>r.id),['sand','gold']);
assert.deepEqual(dailyChallenge('2026-10-23',10),dailyChallenge('2026-10-23',10));
assert.notDeepEqual(dailyChallenge('2026-10-23',10),dailyChallenge('2026-10-24',10));
assert.equal(colorFamily(25,60,180),'blue');assert.equal(colorFamily(40,130,25),'green');assert.equal(colorFamily(220,100,40),'warm');assert.equal(colorFamily(245,245,240),'light');assert.equal(colorFamily(20,20,20),'dark');
assert.equal(regionMatches(puzzle.pieces[0],puzzle.rows,'0'),true);
assert.equal(regionMatches(puzzle.pieces[19],puzzle.rows,'2'),true);
const large=makePuzzle(1000,1.5,42);
for(const scale of [.18,.28,.42]){
 const zoom=comfortZoom(large,scale),x=large.width*.2,y=large.height*.8;
 assert.ok(Math.min(large.cw,large.ch)*scale*zoom>=43.99,'Large mobile puzzles start with touch-sized cells.');
 const pan=panAtCenter(large,scale*zoom,x,y),center=cameraCenter(large,scale*zoom,pan);
 assert.ok(Math.abs(center.x-x)<1e-8&&Math.abs(center.y-y)<1e-8);
 const resized=panAtCenter(large,scale*zoom*1.3,center.x,center.y);
 assert.ok(Math.abs(cameraCenter(large,scale*zoom*1.3,resized).x-x)<1e-8,'Rotation preserves the region being viewed.');
 assert.deepEqual(restoreCamera(large,{zoom,x,y,view:'compact'},scale,true),{zoom,pan},'Saved mobile camera restores zoom and region.');
 assert.equal(restoreCamera(large,{zoom:7,x,y,view:'wide'},scale,true).zoom,zoom,'Desktop zoom does not override mobile comfort zoom.');
}
console.log('PASS: exact piece counts and shapes; 1000 XP transitions; magnetic snapping and groups; save migration; reward thresholds; daily challenge; color and region filters.');
console.log('PASS: mobile comfort zoom, saved camera and orientation geometry.');
console.log('PASS: shuffled tray on start and resume, full permutations, unchanged input, saved-order recovery and last-two-piece reshuffle.');
