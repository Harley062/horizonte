const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// Decide direction before lifting, leaving native scrolling and its momentum alone.
export function trayIntent(dx,dy,vertical=false,pointerType='touch'){
 const distance=Math.hypot(dx,dy),threshold=pointerType==='touch'?12:4;
 if(distance<threshold)return 'pending';
 if(pointerType!=='touch')return 'lift';
 const along=vertical?Math.abs(dy):Math.abs(dx),toward=vertical?-dx:-dy;
 if(along>Math.abs(toward)*1.2)return 'scroll';
 if(toward>threshold&&toward>along*1.15)return 'lift';
 if(toward< -threshold)return 'scroll';
 return 'pending';
}

export function boundPan(puzzle,scale,viewport,pan,margin=20){
 const x=puzzle.width*scale>viewport.w?Math.max(0,(puzzle.width*scale-viewport.w)/2+margin):0;
 const y=puzzle.height*scale>viewport.h?Math.max(0,(puzzle.height*scale-viewport.h)/2+margin):0;
 return {x:x?clamp(pan.x,-x,x):0,y:y?clamp(pan.y,-y,y):0};
}

export function zoomAt(zoom,pan,next,baseScale,viewport,anchor={x:viewport.w/2,y:viewport.h/2}){
 next=clamp(next,1,12);
 const x=anchor.x-viewport.w/2,y=anchor.y-viewport.h/2,ratio=next/zoom;
 return {zoom:next,pan:{x:x-(x-pan.x)*ratio,y:y-(y-pan.y)*ratio}};
}

export function edgeVelocity(point,bounds,zone=36,speed=240){
 const axis=(value,start,end)=>value<start+zone?speed*clamp((start+zone-value)/zone,0,1):value>end-zone?-speed*clamp((value-end+zone)/zone,0,1):0;
 if(point.x<bounds.left||point.x>bounds.right||point.y<bounds.top||point.y>bounds.bottom)return {x:0,y:0};
 return {x:axis(point.x,bounds.left,bounds.right),y:axis(point.y,bounds.top,bounds.bottom)};
}

// Align windows to rows so the two-column landscape tray never skips a piece.
export function trayWindow(length,offset,viewport,pitch,columns=1,overscan=3){
 const rows=Math.ceil(length/columns),extent=Math.max(0,rows*pitch-8);
 offset=clamp(offset,0,Math.max(0,extent-viewport));
 const firstRow=Math.floor(offset/pitch),visibleRows=Math.max(1,Math.floor(32/columns)-overscan*2);
 const lastRow=Math.min(Math.ceil((offset+viewport)/pitch),firstRow+visibleRows);
 return {start:Math.max(0,firstRow-overscan)*columns,end:Math.min(length,(lastRow+overscan)*columns),
  first:Math.min(length,firstRow*columns),last:Math.min(length,lastRow*columns),extent,offset};
}

export function normalizeTray(value,count){
 const valid=value&&typeof value==='object'&&!Array.isArray(value);
 return {edges:valid&&value.edges===true,color:valid&&['all','blue','green','warm','light','dark'].includes(value.color)?value.color:'all',
  region:valid&&['all','0','1','2'].includes(value.region)?value.region:'all',
  anchor:valid&&Number.isInteger(value.anchor)&&value.anchor>=0&&value.anchor<count?value.anchor:null};
}
