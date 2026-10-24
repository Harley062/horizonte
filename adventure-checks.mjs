import assert from 'node:assert/strict';
import {initialRotations,pinchCamera,photoValid,ALL_SCENES,MAX_PHOTOS} from './dist/adventure.mjs';
import {serializeProgress,parseProgress,mergeProgress} from './dist/progress.mjs';
import {makePuzzle,shuffledPieceOrder,seeded} from './dist/engine.mjs';
const base=()=>({sessions:{},completed:{},achievements:{},xp:50,daily:{},photos:[],rotation:false});
for(const count of [20,100,1000]){const turns=initialRotations(count,123,[0,1]);assert.equal(turns.length,count);assert.equal(turns[0],0);assert.equal(turns[1],0);assert.ok(turns.every(n=>Number.isInteger(n)&&n>=0&&n<=3));assert.deepEqual(turns,initialRotations(count,123,[0,1]));}
const photo={id:'photo-12345678-90ab-cdef',title:'Minha foto 1',src:'data:image/jpeg;base64,/9j/AA==',width:800,height:600,createdAt:1};
assert.ok(photoValid(photo));assert.ok(!photoValid({...photo,src:'javascript:alert(1)'}));assert.ok(!photoValid({...photo,id:'__proto__'}));
const a=base();a.photos=[photo];a.rotation=true;a.ambient='ocean';a.ambientVolume=.6;a.showTimer=false;a.tutorialDone=true;
a.sessions['photo-12345678-90ab-cdef:1000:rotate']={scene:photo.id,count:1000,seed:123,placed:[0,1],order:Array.from({length:1000},(_,id)=>id),rotating:true,rotations:initialRotations(1000,123,[0,1]),elapsed:10,hints:0,loose:[{ids:[4],dx:100,dy:200}]};a.last=Object.keys(a.sessions)[0];
const parsed=parseProgress(serializeProgress(a));assert.equal(parsed.photos[0].src,photo.src);assert.deepEqual(parsed.sessions[a.last].rotations,a.sessions[a.last].rotations);assert.equal(parsed.ambient,'ocean');assert.equal(parsed.showTimer,false);
const imported=mergeProgress(base(),a);assert.equal(imported.photos.length,1);assert.deepEqual(mergeProgress(imported,a),imported);assert.equal(imported.ambient,'off','Sound preferences remain local.');
assert.throws(()=>mergeProgress(a,{...a,photos:[{...photo,src:'data:image/jpeg;base64,AA=='}]}));
assert.throws(()=>mergeProgress({...base(),photos:Array.from({length:MAX_PHOTOS},(_,i)=>({...photo,id:photo.id+i}))},a));
for(const change of [d=>d.photos[0].src='https://external.example/photo.jpg',d=>d.sessions[a.last].rotations[0]=1,d=>d.sessions[a.last].rotations[5]=4,d=>d.sessions[a.last].loose=[{ids:[3,4],dx:10,dy:20}],d=>d.sessions[a.last].scene='missing-photo']){const broken=structuredClone(a);change(broken);assert.throws(()=>parseProgress(JSON.stringify({format:'horizonte-progress',version:1,data:broken})));}
assert.equal(ALL_SCENES.length,160);for(const scene of ALL_SCENES){const data=base();data.completed[scene]={count:20,best:40};assert.equal(parseProgress(serializeProgress(data)).completed[scene].count,20);}
const start={zoom:2,distance:100,world:{x:50,y:30}},next=pinchCamera(start,{x:-50,y:-25},{x:150,y:25},.5);assert.ok(next.zoom>4);assert.ok(Math.abs(next.pan.x+50*.5*next.zoom-50)<1e-9);assert.ok(Math.abs(next.pan.y+30*.5*next.zoom)<1e-9);
const p=makePuzzle(1000,1.5,1);assert.equal(p.pieces.length,1000);
for(const count of [2,20,100,1000])for(let seed=0;seed<100;seed++){
 const previous=Array.from({length:count},(_,id)=>id),placed=new Set(count>2?[1,3]:[]),available=previous.filter(id=>!placed.has(id));
 const next=shuffledPieceOrder(count,previous,placed,seeded(seed)),remaining=next.filter(id=>!placed.has(id));
 assert.equal(new Set(next).size,count);assert.ok(remaining.every((id,i)=>id!==available[i]),'Every available piece moves out of its last tray position.');for(const id of placed)assert.equal(next[id],id);
}
console.log('PASS: all available tray pieces move on every shuffle, preserving placed slots and valid permutations.');
console.log('PASS: 1000-piece rotation persistence, photo transfer and conflict rejection, local audio preferences, bonus landscapes and anchored pinch camera.');
