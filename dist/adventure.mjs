import {seeded} from './engine.mjs?v=1.3.2-release';
import {EXTRA_SCENES} from './new-scenes.mjs?v=1.3.2-release';
import {ANIMAL_SCENES} from './animal-scenes.mjs?v=1.3.2-release';
import {FLOWER_SCENES} from './flower-scenes.mjs?v=1.3.2-release';
import {VARIETY_SCENES} from './variety-scenes.mjs?v=1.3.2-release';
import {EXPANSION_SCENES} from './expansion-scenes.mjs?v=1.3.2-release';
export {EXTRA_SCENES,ANIMAL_SCENES,FLOWER_SCENES,VARIETY_SCENES,EXPANSION_SCENES};
export const BONUS_SCENES=[
 {id:'snow',title:'Silêncio dos fiordes',category:'Montanhas',label:'DESTINO MONTANHAS',description:'Picos brancos refletidos na quietude da água.',location:'Noruega · Nível 2',src:'assets/bonus-snow.jpg',credit:'Ömer Gülen · Pexels',url:'https://www.pexels.com/photo/a-snowy-mountain-range-with-a-lake-in-the-background-20219263/',level:2},
 {id:'island',title:'Ilha escondida',category:'Praias',label:'DESTINO PRAIAS',description:'Um pedaço de verde abraçado pelo azul.',location:'Horizonte tropical · Nível 3',src:'assets/bonus-island.jpg',credit:'Andres Campos · Pexels',url:'https://www.pexels.com/photo/aerial-view-of-tropical-island-with-vibrant-foliage-36160064/',level:3},
 {id:'rainforest',title:'Refúgio das águas',category:'Florestas',label:'DESTINO FLORESTAS',description:'A água encontra seu caminho entre rochas e folhas.',location:'Entre o verde · Nível 4',src:'assets/bonus-rainforest.jpg',credit:'alleksana · Pexels',url:'https://www.pexels.com/photo/amazing-waterfall-in-green-tropical-rainforest-4407569/',level:4}
];
export const DESTINATIONS=[{title:'Montanhas',copy:'Entre lagos e picos',ids:['alpine','aurora','snow'],bonus:'snow',level:2},{title:'Praias',copy:'Siga a brisa do mar',ids:['tropical','sunset','island'],bonus:'island',level:3},{title:'Florestas',copy:'Uma pausa entre folhas',ids:['forest','waterfall','rainforest'],bonus:'rainforest',level:4}];
export const BASE_SCENES=['alpine','tropical','sakura','lavender','forest','dunes','waterfall','aurora','tuscany','sunset'];
export const ALL_SCENES=[...BASE_SCENES,...BONUS_SCENES.map(s=>s.id),...EXTRA_SCENES.map(s=>s.id),...ANIMAL_SCENES.map(s=>s.id),...FLOWER_SCENES.map(s=>s.id),...VARIETY_SCENES.map(s=>s.id),...EXPANSION_SCENES.map(s=>s.id)];
export const MAX_PHOTOS=3,MAX_PHOTO_CHARS=550_000;
export function photoValid(p){return p&&/^photo-[a-z0-9-]{8,60}$/.test(p.id)&&typeof p.title==='string'&&p.title.length>=1&&p.title.length<=40&&!/[<>&"'\u0000-\u001f]/.test(p.title)&&typeof p.src==='string'&&p.src.length<=MAX_PHOTO_CHARS&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(p.src)&&Number.isInteger(p.width)&&Number.isInteger(p.height)&&p.width>=64&&p.height>=64&&p.width<=1600&&p.height<=1600&&Number.isSafeInteger(p.createdAt)&&p.createdAt>=0;}
export function photoScene(p){return {...p,category:'Minhas fotos',label:'SEU PRÓPRIO HORIZONTE',description:'Uma lembrança para montar no seu ritmo.',location:'Salva neste aparelho',credit:'Foto escolhida por você',custom:true};}
export function initialRotations(count,seed,placed=[]){const random=seeded(seed^0x83a41),done=new Set(placed);return Array.from({length:count},(_,id)=>done.has(id)?0:Math.floor(random()*4));}
export function rotatedPoint(x,y,cx,cy,turns){const angle=turns*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);return {x:cx+(x-cx)*c-(y-cy)*s,y:cy+(x-cx)*s+(y-cy)*c};}
export function pinchCamera(start,a,b,base){const next=Math.max(1,Math.min(12,start.zoom*Math.hypot(a.x-b.x,a.y-b.y)/start.distance));return {zoom:next,pan:{x:(a.x+b.x)/2-start.world.x*base*next,y:(a.y+b.y)/2-start.world.y*base*next}};}
