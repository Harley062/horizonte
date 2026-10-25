import assert from 'node:assert/strict';
import {trayIntent,boundPan,zoomAt,edgeVelocity,trayWindow,normalizeTray} from './dist/interaction.mjs';
import {serializeProgress,parseProgress} from './dist/progress.mjs';
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' differs from '+expected);
assert.equal(trayIntent(4,-5),'pending');
assert.equal(trayIntent(60,-5),'scroll');
assert.equal(trayIntent(5,-50),'lift');
assert.equal(trayIntent(10,40),'scroll');
assert.equal(trayIntent(-50,6,true),'lift');
assert.equal(trayIntent(8,55,true),'scroll');
assert.equal(trayIntent(5,1,false,'mouse'),'lift');
const viewport={w:390,h:450},pan={x:-90,y:30},anchor={x:123,y:209};
for(const from of [1,2.3,7])for(const target of [1,2,5,12]){
 const next=zoomAt(from,pan,target,.25,viewport,anchor);
 near((anchor.x-viewport.w/2-pan.x)/from,(anchor.x-viewport.w/2-next.pan.x)/next.zoom);
 near((anchor.y-viewport.h/2-pan.y)/from,(anchor.y-viewport.h/2-next.pan.y)/next.zoom);
}
assert.deepEqual(boundPan({width:1200,height:800},.2,viewport,{x:999,y:-999}),{x:0,y:0});
assert.deepEqual(boundPan({width:1200,height:800},1,viewport,{x:999,y:-999}),{x:425,y:-195});
assert.deepEqual(edgeVelocity({x:-1,y:100},{left:0,right:390,top:0,bottom:450}),{x:0,y:0});
assert.equal(edgeVelocity({x:195,y:225},{left:0,right:390,top:0,bottom:450}).x,0);
assert.ok(edgeVelocity({x:389,y:225},{left:0,right:390,top:0,bottom:450}).x<0);
for(const columns of [1,2])for(const length of [0,1,20,100,1000]){
 const seen=new Set();
 for(let offset=0;offset<=length*100+300;offset+=40){
  const window=trayWindow(length,offset,300,92,columns);
  assert.ok(window.start>=0&&window.end<=length&&window.start<=window.end);
  assert.equal(window.start%columns,0);
  assert.ok(window.end-window.start<=24,'Window must remain bounded at 1000 pieces');
  for(let i=window.start;i<window.end;i++)seen.add(i);
 }
 assert.equal(seen.size,length,'Every available piece must be reachable by native scrolling');
}
assert.deepEqual(normalizeTray({edges:true,color:'bad',region:'999',anchor:999},20),{edges:true,color:'all',region:'all',anchor:null});
const saved={sessions:{'alpine:20':{scene:'alpine',count:20,seed:1,placed:[0],order:Array.from({length:20},(_,i)=>19-i),elapsed:123,hints:0,tray:{edges:true,color:'blue',region:'1',anchor:12}}},completed:{},achievements:{},xp:150,daily:{}};
const copy=parseProgress(serializeProgress(saved));
assert.deepEqual(copy.sessions['alpine:20'].tray,saved.sessions['alpine:20'].tray);
assert.deepEqual(copy.sessions['alpine:20'].order,saved.sessions['alpine:20'].order);
assert.equal(copy.xp,150);
for(const columns of [1,2]){const transient=trayWindow(1000,5000,1e6,92,columns);assert.ok(transient.end-transient.start<=32,'A transient oversized viewport must not allocate all pieces');}
console.log('PASS: touch intent on both tray axes, anchored zoom, bounded camera, edge auto-pan, every piece reachable in a bounded 1000-piece window, tray filters/anchor transfer without changing order or XP.');
