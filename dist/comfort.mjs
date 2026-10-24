import {restoreLoose} from './mechanics.mjs?v=1.3.0-release';
export class TableHistory {
 constructor(limit=20){this.limit=limit;this.moves=[];}
 get size(){return this.moves.length;}
 clear(){this.moves=[];}
 record(before,after){
  if(JSON.stringify(before)===JSON.stringify(after))return false;
  this.moves.push(before.map(g=>({ids:[...g.ids],dx:g.dx,dy:g.dy})));
  if(this.moves.length>this.limit)this.moves.shift();
  return true;
 }
 undo(puzzle,placed){return this.moves.length?restoreLoose(puzzle,this.moves.pop(),placed):null;}
}
