import {trayWindow} from './interaction.mjs?v=1.5.0';

export class VirtualTray {
 constructor(element,{renderItem,side,large,onRange,onSettled}){
  Object.assign(this,{element,renderItem,side,large,onRange,onSettled});
  this.items=[];this.nodes=new Map();this.metrics=null;this.suspended=false;this.scrolling=false;this.frame=0;this.timer=0;
  this.track=document.createElement('div');this.track.className='tray-track';element.classList.add('virtual-tray');element.append(this.track);
  element.addEventListener('scroll',()=>{this.scrolling=true;if(!this.frame)this.frame=requestAnimationFrame(()=>{this.frame=0;this.render();});clearTimeout(this.timer);this.timer=setTimeout(()=>{this.scrolling=false;this.onSettled?.();},450);},{passive:true});
  new ResizeObserver(()=>this.refresh()).observe(element);
  element.addEventListener('keydown',event=>this.keydown(event));
 }
 measure(){
  const vertical=this.side(),large=this.large(),gap=8,columns=vertical?2:1;
  const width=Math.max(1,this.element.clientWidth-8),height=this.element.clientHeight-8;
  const short=!vertical&&matchMedia('(max-height:600px)').matches;
  const cellHeight=vertical?(large?96:80):short?(large?82:64):(large?104:84),cellWidth=vertical?(width-gap)/2:cellHeight;
  const pitch=(vertical?cellHeight:cellWidth)+gap,viewport=vertical?Math.max(1,Math.min(height,window.visualViewport?.height||innerHeight)):Math.min(width,innerWidth);
  return {vertical,columns,cellHeight,cellWidth,pitch,viewport,gap,width};
 }
 get offset(){return this.metrics?.vertical?this.element.scrollTop:this.element.scrollLeft;}
 set offset(value){if(this.metrics?.vertical)this.element.scrollTop=value;else this.element.scrollLeft=value;}
 get anchor(){return this.metrics?this.items[Math.min(this.items.length-1,Math.floor(this.offset/this.metrics.pitch)*this.metrics.columns)]??null:null;}
 reset(){clearTimeout(this.timer);cancelAnimationFrame(this.frame);this.frame=0;this.items=[];this.lastAnchor=null;this.scrolling=false;this.nodes.clear();this.track.replaceChildren();this.element.scrollLeft=0;this.element.scrollTop=0;this.metrics=null;}
 refresh(){if(!this.element.clientWidth||!this.items.length)return;const anchor=this.lastAnchor??this.anchor;this.metrics=this.measure();this.applySize();if(anchor!==null)this.offset=this.indexOffset(this.items.indexOf(anchor));this.render();}
 setItems(items,{reset=false,anchor=null}={}){
  if(!reset&&anchor===null&&this.metrics&&items.length===this.items.length&&items.every((id,i)=>id===this.items[i])){this.render();return;}
  const current=anchor??(reset?null:this.anchor),previousIndex=this.metrics?Math.floor(this.offset/this.metrics.pitch)*this.metrics.columns:0;
  this.items=items;this.metrics=this.measure();this.applySize();
  let index=current===null?0:items.indexOf(current);if(index<0)index=Math.min(previousIndex,Math.max(0,items.length-1));
  this.offset=this.indexOffset(index);this.render();
 }
 indexOffset(index){return Math.floor(Math.max(0,index)/this.metrics.columns)*this.metrics.pitch;}
 applySize(){
  const m=this.metrics,extent=Math.max(0,Math.ceil(this.items.length/m.columns)*m.pitch-m.gap);
  this.element.dataset.axis=m.vertical?'vertical':'horizontal';
  this.element.style.setProperty('--tray-cell',m.cellHeight+'px');
  this.track.style.width=(m.vertical?m.width:Math.max(extent,m.viewport))+'px';
  this.track.style.height=(m.vertical?extent:m.cellHeight)+'px';
 }
 render(){
  if(!this.metrics||this.suspended)return;
  const m=this.metrics,range=trayWindow(this.items.length,this.offset,m.viewport,m.pitch,m.columns);
  this.lastAnchor=this.items[range.first]??null;
  const keep=new Set(this.items.slice(range.start,range.end)),focused=document.activeElement?.closest?.('#pieces [data-id]');
  if(focused&&this.items.includes(+focused.dataset.id))keep.add(+focused.dataset.id);
  for(const [id,node] of this.nodes)if(!keep.has(id)){node.remove();this.nodes.delete(id);}
  const entries=[...keep].map(id=>({id,index:this.items.indexOf(id)})).sort((a,b)=>a.index-b.index);
  for(let i=0;i<entries.length;i++){
   const {id,index}=entries[i];let node=this.nodes.get(id);node=this.renderItem(node,id,index,this.items.length);this.nodes.set(id,node);
   const row=Math.floor(index/m.columns),col=index%m.columns;
   node.style.width=m.cellWidth+'px';node.style.height=m.cellHeight+'px';node.style.left=(m.vertical?col*(m.cellWidth+m.gap):row*m.pitch)+'px';node.style.top=(m.vertical?row*m.pitch:0)+'px';
   if(this.track.children[i]!==node)this.track.insertBefore(node,this.track.children[i]??null);
  }
  this.onRange?.({...range,total:this.items.length,viewport:m.viewport,max:Math.max(0,range.extent-m.viewport)});
 }
 move(direction){if(!this.metrics)return;const step=Math.max(this.metrics.pitch,Math.floor(this.metrics.viewport/this.metrics.pitch)*this.metrics.pitch);const options={behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'};options[this.metrics.vertical?'top':'left']=direction*step;this.element.scrollBy(options);}
 reveal(id,{focus=false}={}){
  const index=this.items.indexOf(id);if(index<0)return;
  const offset=this.indexOffset(index),m=this.metrics;
  if(offset<this.offset)this.offset=offset;else if(offset+m.cellHeight>this.offset+m.viewport)this.offset=offset+m.cellHeight-m.viewport;
  this.render();if(focus)this.nodes.get(id)?.focus({preventScroll:true});
 }
 keydown(event){
  const node=event.target.closest('[data-id]');if(!node||!this.metrics)return;
  const index=this.items.indexOf(+node.dataset.id),steps={ArrowRight:1,ArrowLeft:-1,ArrowDown:this.metrics.columns,ArrowUp:-this.metrics.columns};
  let next;if(event.key in steps)next=Math.max(0,Math.min(this.items.length-1,index+steps[event.key]));if(event.key==='Home')next=0;if(event.key==='End')next=this.items.length-1;
  if(next!==undefined){event.preventDefault();this.reveal(this.items[next],{focus:true});}
 }
}
