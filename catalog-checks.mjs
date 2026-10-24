import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ALL_SCENES,EXTRA_SCENES,ANIMAL_SCENES,FLOWER_SCENES,VARIETY_SCENES,EXPANSION_SCENES} from './dist/adventure.mjs';
import {matchesScene,matchesCategory,searchText,interleaveScenes} from './dist/catalog.mjs';
import {JOURNEY_MISSIONS,passportCount,missionStatus,claimMission} from './dist/journal.mjs';
import {normalizeProgress,serializeProgress,parseProgress} from './dist/progress.mjs';
assert.equal(ALL_SCENES.length,160);assert.equal(new Set(ALL_SCENES).size,160);
assert.equal(EXPANSION_SCENES.length,60);
assert.equal(EXPANSION_SCENES.filter(s=>s.category==='Animais').length,20);
assert.equal(EXPANSION_SCENES.filter(s=>s.category==='Flores').length,10);
assert.equal(EXTRA_SCENES.length,17);assert.equal(ANIMAL_SCENES.length,30);assert.equal(FLOWER_SCENES.length,20);assert.equal(VARIETY_SCENES.length,20);
for(const category of ['Cidades','Espaço','Fundo do mar','Cores e formas'])assert.equal(VARIETY_SCENES.filter(s=>s.category===category).length,5);
const hashes=new Set();for(const s of [...EXTRA_SCENES,...ANIMAL_SCENES,...FLOWER_SCENES,...VARIETY_SCENES,...EXPANSION_SCENES]){
 assert.ok(ALL_SCENES.includes(s.id));assert.match(s.id,/^[a-z0-9-]+$/);assert.ok(!s.level,'New pictures are immediately available.');
 assert.ok(s.credit&&s.title&&s.category);assert.equal(new URL(s.url).hostname,'www.pexels.com');assert.ok(existsSync(new URL('./dist/'+s.src,import.meta.url)));
 const bytes=readFileSync(new URL('./dist/'+s.src,import.meta.url));assert.ok(bytes.length<510_000);const h=createHash('sha256').update(bytes).digest('hex');assert.ok(!hashes.has(h));hashes.add(h);
 const data={sessions:{},completed:{[s.id]:{count:20,best:100}},achievements:{},xp:0,daily:{}};assert.equal(parseProgress(serializeProgress(data)).completed[s.id].count,20);
}
assert.deepEqual(ALL_SCENES.slice(100),EXPANSION_SCENES.map(s=>s.id),'Expansion appends IDs without shifting existing saved scene indices.');
for(const s of EXPANSION_SCENES){assert.equal(s.fresh,true);assert.ok(matchesCategory(s,'Novidades'));assert.ok(matchesCategory(s,s.category));assert.ok(matchesCategory(s,'Todas'));assert.ok(!matchesCategory(s,'Minhas fotos'));assert.ok(Array.isArray(s.tags)&&s.tags.length>0);}
assert.ok(!matchesCategory(ANIMAL_SCENES[0],'Novidades'));
const expanded=[...EXTRA_SCENES,...ANIMAL_SCENES,...FLOWER_SCENES,...VARIETY_SCENES,...EXPANSION_SCENES],mixedNew=interleaveScenes(expanded.map((l,i)=>({l,i}))),firstFour=mixedNew.slice(0,4);
assert.equal(mixedNew.length,expanded.length);assert.equal(new Set(mixedNew.map(e=>e.l.id)).size,expanded.length);
assert.ok(firstFour.every(e=>e.l.fresh),'New images are visible at the beginning of each mixed theme.');
assert.equal(firstFour[1].l.category,'Animais');assert.equal(firstFour[2].l.category,'Flores');for(const e of mixedNew)assert.equal(expanded[e.i],e.l,'Gallery order retains the source scene reference.');
const legacy=normalizeProgress({sessions:{},completed:Object.fromEntries(ALL_SCENES.slice(0,100).map(id=>[id,{count:20,best:80}])),achievements:{},xp:500,daily:{},journal:{days:{},stamps:{},claims:['whole-passport'],maxGroup:0,rotated:false}});
assert.equal(passportCount(legacy),100);assert.equal(parseProgress(serializeProgress(legacy)).xp,500);
assert.ok(missionStatus(legacy,JOURNEY_MISSIONS.find(m=>m.id==='whole-passport'),'journey','2026-10-24').claimed);
assert.equal(claimMission(legacy,'journey','whole-passport','2026-10-24'),null,'A previously claimed passport reward cannot be claimed again after the catalog grows.');
assert.equal(searchText('  ORQUÍDEA '),'orquidea');assert.ok(matchesScene(FLOWER_SCENES.find(s=>s.id==='flower-orchid'),'orquidea')||FLOWER_SCENES.some(s=>matchesScene(s,'orquidea')));
assert.ok(ANIMAL_SCENES.some(s=>matchesScene(s,'cachorro')));assert.ok(ANIMAL_SCENES.some(s=>matchesScene(s,'GATO')));assert.equal(FLOWER_SCENES.filter(s=>matchesScene(s,'zz-sem-resultado')).length,0);
assert.equal(normalizeProgress({sessions:{},completed:{},achievements:{},xp:0,daily:{}}).journal.claims.length,0);
const mixed=interleaveScenes([...EXTRA_SCENES,...ANIMAL_SCENES,...FLOWER_SCENES,...VARIETY_SCENES]);assert.equal(mixed.length,87);assert.equal(new Set(mixed.map(s=>s.id)).size,87);assert.equal(mixed[1].category,'Animais');assert.equal(mixed[2].category,'Flores');assert.equal(mixed[3].category,'Cidades');
console.log('PASS: 160 unique IDs; 147 local photo files and credits; 60 additions; Novidades filter; mixed new-first display; stable scene references; backup compatibility and legacy passport rewards.');
