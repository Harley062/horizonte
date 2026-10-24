export const COMPACT_QUERY='(max-width: 1024px), (max-height: 650px)';
export const SIDE_TRAY_QUERY='(min-width: 480px) and (max-height: 650px) and (orientation: landscape)';
// The visible viewport also changes when browser chrome or a keyboard opens.
export function observeViewport(onChange){
 let frame;
 const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
  const height=Math.round(window.visualViewport?.height||window.innerHeight);
  document.documentElement.style.setProperty('--app-height',`${height}px`);
  onChange();
 });};
 window.addEventListener('resize',update,{passive:true});
 window.visualViewport?.addEventListener('resize',update,{passive:true});
 update();
}
export function comfortZoom(puzzle,baseScale){return Math.max(1,Math.min(12,44/(Math.min(puzzle.cw,puzzle.ch)*baseScale)));}
export function cameraCenter(puzzle,scale,pan){return {x:puzzle.width/2-pan.x/scale,y:puzzle.height/2-pan.y/scale};}
export function panAtCenter(puzzle,scale,x,y){return {x:(puzzle.width/2-x)*scale,y:(puzzle.height/2-y)*scale};}
export function restoreCamera(puzzle,camera,baseScale,compact){
 const valid=camera&&camera.view===(compact?'compact':'wide')&&Number.isFinite(camera.zoom)&&Number.isFinite(camera.x)&&Number.isFinite(camera.y);
 const zoom=valid?Math.max(1,Math.min(12,camera.zoom)):compact?comfortZoom(puzzle,baseScale):1;
 const x=valid?Math.max(0,Math.min(puzzle.width,camera.x)):puzzle.width/2,y=valid?Math.max(0,Math.min(puzzle.height,camera.y)):puzzle.height/2;
 return {zoom,pan:panAtCenter(puzzle,baseScale*zoom,x,y)};
}
