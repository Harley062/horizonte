import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ALL_SCENES,EXTRA_SCENES,ANIMAL_SCENES,FLOWER_SCENES,VARIETY_SCENES} from './dist/adventure.mjs';
import {matchesScene,searchText,interleaveScenes} from './dist/catalog.mjs';
import {normalizeProgress,serializeProgress,parseProgress} from './dist/progress.mjs';
assert.equal(ALL_SCENES.length,100);assert.equal(new Set(ALL_SCENES).size,100);
assert.equal(EXTRA_SCENES.length,17);assert.equal(ANIMAL_SCENES.length,30);assert.equal(FLOWER_SCENES.length,20);assert.equal(VARIETY_SCENES.length,20);
for(const category of ['Cidades','Espaço','Fundo do mar','Cores e formas'])assert.equal(VARIETY_SCENES.filter(s=>s.category===category).length,5);
const hashes=new Set();for(const s of [...EXTRA_SCENES,...ANIMAL_SCENES,...FLOWER_SCENES,...VARIETY_SCENES]){
 assert.ok(ALL_SCENES.includes(s.id));assert.match(s.id,/^[a-z0-9-]+$/);assert.ok(!s.level,'New pictures are immediately available.');
 assert.ok(s.credit&&s.title&&s.category);assert.equal(new URL(s.url).hostname,'www.pexels.com');assert.ok(existsSync(new URL('./dist/'+s.src,import.meta.url)));
 const bytes=readFileSync(new URL('./dist/'+s.src,import.meta.url));assert.ok(bytes.length<510_000);const h=createHash('sha256').update(bytes).digest('hex');assert.ok(!hashes.has(h));hashes.add(h);
 const data={sessions:{},completed:{[s.id]:{count:20,best:100}},achievements:{},xp:0,daily:{}};assert.equal(parseProgress(serializeProgress(data)).completed[s.id].count,20);
}
assert.equal(searchText('  ORQUÍDEA '),'orquidea');assert.ok(matchesScene(FLOWER_SCENES.find(s=>s.id==='flower-orchid'),'orquidea')||FLOWER_SCENES.some(s=>matchesScene(s,'orquidea')));
assert.ok(ANIMAL_SCENES.some(s=>matchesScene(s,'cachorro')));assert.ok(ANIMAL_SCENES.some(s=>matchesScene(s,'GATO')));assert.equal(FLOWER_SCENES.filter(s=>matchesScene(s,'zz-sem-resultado')).length,0);
assert.equal(normalizeProgress({sessions:{},completed:{},achievements:{},xp:0,daily:{}}).journal.claims.length,0);
const mixed=interleaveScenes([...EXTRA_SCENES,...ANIMAL_SCENES,...FLOWER_SCENES,...VARIETY_SCENES]);assert.equal(mixed.length,87);assert.equal(new Set(mixed.map(s=>s.id)).size,87);assert.equal(mixed[1].category,'Animais');assert.equal(mixed[2].category,'Flores');assert.equal(mixed[3].category,'Cidades');
console.log('PASS: 100 unique picture IDs; 87 new local files and credits; animal/flower/topic counts; immediate unlocks; accent-insensitive search; backup compatibility for every new picture.');
