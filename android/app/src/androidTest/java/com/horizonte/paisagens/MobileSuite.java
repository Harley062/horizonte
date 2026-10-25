package com.horizonte.paisagens;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.MotionEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import java.io.File;
import java.io.FileOutputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONArray;

/** Touch input is sent through Android, exercising the actual WebView gesture arbitration. */
public final class MobileSuite {
 private final Instrumentation runner;private final boolean visualOnly;private MainActivity activity;
 public MobileSuite(Instrumentation runner){this(runner,false);}
 public MobileSuite(Instrumentation runner,boolean visualOnly){this.runner=runner;this.visualOnly=visualOnly;}
 public void run(){Bundle report=new Bundle();try{
  launch();waitFor("document.querySelectorAll('.landscape-card').length===160&&document.fonts.status==='loaded'","offline modules");readyWindow();preserved();
  js("document.querySelector('#resume-hub [data-resume-key]').click()");game(100);layout();
  if(visualOnly){startCount(1000);runner.runOnMainSync(()->activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));waitFor("innerWidth>600&&document.getElementById('pieces').dataset.axis==='vertical'","settled landscape viewport");SystemClock.sleep(1800);layout();capture("mobile-landscape.png");report.putString("stream","PASS: settled landscape surface "+js("({width:innerWidth,height:innerHeight,board:document.getElementById('board-stage').getBoundingClientRect().toJSON(),tray:document.getElementById('pieces').getBoundingClientRect().toJSON()})")+"\n");runner.finish(Activity.RESULT_OK,report);return;}
  js("window.__legacyOrder=JSON.stringify(JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:100'].order)");
  js("window.__inputLog=[];for(const type of ['pointerdown','pointercancel','pointerup','click'])document.getElementById('pieces').addEventListener(type,e=>window.__inputLog.push({type,pointerType:e.pointerType,detail:e.detail,x:e.clientX,y:e.clientY}),true)");double before=number("document.getElementById('pieces').scrollLeft");swipeTray();
  waitFor("document.getElementById('pieces').scrollLeft>40","real horizontal touch scroll");
  require("document.querySelectorAll('#pieces [aria-pressed=true]').length===0&&document.getElementById('placed-label').textContent==='32 / 100'","Scroll must not select or place a piece");
  js("window.__keptNode=document.querySelector('#pieces [data-id]');window.__keptScroll=document.getElementById('pieces').scrollLeft;window.__keptNode.click()");
  require("document.querySelector('#pieces [data-id=\"'+window.__keptNode.dataset.id+'\"]')===window.__keptNode&&Math.abs(document.getElementById('pieces').scrollLeft-window.__keptScroll)<1","Selection reuses its node and retains scroll position");
  js("document.getElementById('quick-edges-btn').click()");
  require("document.getElementById('quick-edges-btn').getAttribute('aria-pressed')==='true'&&[...document.querySelectorAll('#pieces [data-id]')].every(b=>b.getAttribute('aria-label').includes('borda'))","Quick edge filter");
  js("document.querySelector('#tray-filter-summary button').click()");
  require("document.getElementById('tray-filter-summary').hidden&&document.getElementById('quick-edges-btn').getAttribute('aria-pressed')==='false'","One-step clear filters");
  js("document.getElementById('tools-btn').click();const color=document.getElementById('color-filter');color.value='blue';color.dispatchEvent(new Event('change'));const region=document.getElementById('region-filter');region.value='0';region.dispatchEvent(new Event('change'))");
  require("document.getElementById('dialog').open&&document.getElementById('tools-apply').textContent.startsWith('Ver ')","Filters remain editable without reopening the sheet");
  js("document.getElementById('dialog-close').click();document.querySelector('#tray-filter-summary button').click()");capture("mobile-100.png");
  startCount(1000);require("document.querySelectorAll('#pieces [data-id]').length<25","1000 pieces must not allocate 1000 canvas elements");
  js("document.getElementById('pieces').scrollLeft=52000");
  waitFor("+document.getElementById('page-label').textContent.split('–')[0]>500","continuous access beyond old 24-piece pages");
  require("document.querySelectorAll('#pieces [data-id]').length<25","Far-scroll render stays bounded");
  js("window.__farNode=document.querySelector('#pieces [data-id]');window.__farScroll=document.getElementById('pieces').scrollLeft;window.__farNode.click()");
  require("window.__farNode.isConnected&&Math.abs(document.getElementById('pieces').scrollLeft-window.__farScroll)<1","Far selection does not rebuild or reset the tray");
  SystemClock.sleep(550);js("window.__savedAnchor=JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:1000'].tray.anchor;document.getElementById('back-btn').click()");
  waitFor("!document.getElementById('home-view').hidden","home");js("document.querySelector('#resume-hub [data-resume-key]').click()");game(1000);
  waitFor("+document.getElementById('page-label').textContent.split('–')[0]>500","saved tray location restored");
  runner.runOnMainSync(()->activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));waitFor("innerWidth>innerHeight","landscape");
  waitFor("document.getElementById('pieces').dataset.axis==='vertical'","two-column vertical tray");layout();
  require("document.querySelectorAll('#pieces [data-id]').length<30","Landscape still virtualized");capture("mobile-landscape.png");
  runner.runOnMainSync(()->activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));waitFor("innerWidth<innerHeight","portrait");layout();
  startCount(20);js("document.getElementById('fit-btn').click()");waitFor("document.getElementById('zoom-label').textContent==='100%'","fit camera");SystemClock.sleep(350);
  js("window.__dragID=JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].order.find(id=>id<10);const order=JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].order;document.getElementById('pieces').scrollLeft=Math.max(0,order.indexOf(window.__dragID)*92-50)");
  waitFor("document.querySelector('#pieces [data-id=\"'+window.__dragID+'\"]')!==null","target piece in tray");SystemClock.sleep(250);
  dragCorrectPiece();waitFor("document.getElementById('placed-label').textContent==='1 / 20'","real touch drag magnetically anchors the piece");
  require("JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].placed.includes(window.__dragID)","Real drag persisted the correct piece");
  js("document.getElementById('pieces').scrollLeft=0");SystemClock.sleep(250);cancelLift();
  require("document.getElementById('placed-label').textContent==='1 / 20'&&document.getElementById('drag-preview').hidden&&document.getElementById('board-stage').dataset.dragging==='false'","Cancelled lift neither loses nor places a piece");
  js("document.querySelector('#pieces [data-id]').click()");pinch();
  waitFor("parseInt(document.getElementById('zoom-label').textContent)>120","real two-finger anchored zoom");
  require("document.getElementById('placed-label').textContent==='1 / 20'","Pinch ending with one finger never places the selected piece");
  js("const selected=document.querySelector('#pieces [aria-pressed=true]');if(selected)selected.click();document.getElementById('fit-btn').click()");waitFor("document.getElementById('zoom-label').textContent==='100%'","fit before double tap");
  doubleTap();waitFor("parseInt(document.getElementById('zoom-label').textContent)>150","double tap zoom");
  require("document.getElementById('placed-label').textContent==='1 / 20'","Double tap does not place a piece");
  js("document.getElementById('quick-edges-btn').click()");capture("mobile-filters.png");js("document.querySelector('#tray-filter-summary button').click()");capture("mobile-game.png");
  js("window.__beforeBackgroundZoom=JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].camera.zoom");
  runner.runOnMainSync(()->runner.callActivityOnPause(activity));SystemClock.sleep(300);
  runner.runOnMainSync(()->runner.callActivityOnResume(activity));SystemClock.sleep(300);
  js("document.getElementById('zoom-in').click()");
  waitFor("JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].camera.zoom>window.__beforeBackgroundZoom+.2","camera saves after native pause/resume");
  preserved();require("JSON.stringify(JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:100'].order)===window.__legacyOrder","Original saved tray order remains unchanged");
  report.putString("stream","PASS: signed 1.4 to 1.5 update retains legacy pieces, groups, order and XP; real native tray swipe; stable node/scroll selection; quick edges and combined filters; bounded 1000-piece virtualization beyond item 500; saved tray resume; landscape; real touch drag and persistence; pointer cancellation; real two-finger pinch without accidental placement or storage writes; double tap; save ownership restored after Activity pause/resume; native screenshots.\n");runner.finish(Activity.RESULT_OK,report);
 }catch(Throwable error){String detail="";try{detail=js("({view:[...document.querySelectorAll('#home-view,#preparation-view,#entry-view,#game-view')].find(e=>!e.hidden)?.id,placed:document.getElementById('placed-label').textContent,zoom:document.getElementById('zoom-label').textContent,page:document.getElementById('page-label').textContent,save:document.getElementById('game-save-state').textContent,input:window.__inputLog,selected:[...document.querySelectorAll('#pieces [aria-pressed=true]')].map(b=>b.dataset.id)})");capture("mobile-failed.png");}catch(Exception ignored){}report.putString("stream","FAIL: "+error+" "+detail+"\n");runner.finish(Activity.RESULT_CANCELED,report);}}
 private void launch(){activity=(MainActivity)runner.startActivitySync(new Intent(runner.getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}
 private void game(int count)throws Exception{waitFor("!document.getElementById('game-view').hidden&&document.getElementById('game-subtitle').textContent.includes('"+(count==1000?"1.000":count)+"')","game "+count);}
 private void startCount(int count)throws Exception{js("document.getElementById('back-btn').click()");waitFor("!document.getElementById('home-view').hidden","choose home");js("document.getElementById('quick-start').click();document.querySelector('#count-options [data-count=\""+count+"\"]').click();document.getElementById('start-btn').click()");game(count);}
 private void preserved()throws Exception{require("(()=>{const p=JSON.parse(localStorage.getItem('horizonte-v1'));return p.xp===150&&p.sessions['alpine:100'].placed.length===32&&p.sessions['alpine:100'].loose[0].ids.join(',')==='40,41';})()","Legacy progress preserved");}
 private void layout()throws Exception{waitFor("(()=>{const b=document.getElementById('board-stage').getBoundingClientRect(),t=document.querySelector('.piece-tray').getBoundingClientRect();return b.height>=100&&b.width>=150&&t.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1;})()","visible game layout");}
 private String js(String source)throws Exception{CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> value=new AtomicReference<>();runner.runOnMainSync(()->activity.getGameView().evaluateJavascript(source,r->{value.set(r);latch.countDown();}));if(!latch.await(10,TimeUnit.SECONDS))throw new AssertionError("JS callback timeout");return value.get();}
 private double number(String source)throws Exception{return Double.parseDouble(js(source));}
 private void require(String condition,String label)throws Exception{if(!"true".equals(js(condition)))throw new AssertionError(label);}
 private void waitFor(String condition,String label)throws Exception{long end=System.currentTimeMillis()+25000;do{if("true".equals(js(condition)))return;SystemClock.sleep(150);}while(System.currentTimeMillis()<end);throw new AssertionError("Timeout: "+label);}
 private void readyWindow()throws Exception{long end=System.currentTimeMillis()+15000;AtomicBoolean focus=new AtomicBoolean();do{runner.runOnMainSync(()->focus.set(activity.hasWindowFocus()));if(focus.get())return;AccessibilityNodeInfo root=runner.getUiAutomation().getRootInActiveWindow();if(root!=null&&!root.findAccessibilityNodeInfosByText("System UI").isEmpty())for(AccessibilityNodeInfo node:root.findAccessibilityNodeInfosByText("Wait"))if(node.isClickable())node.performAction(AccessibilityNodeInfo.ACTION_CLICK);SystemClock.sleep(250);}while(System.currentTimeMillis()<end);throw new AssertionError("Android system dialog obscures the test app");}
 private void capture(String name)throws Exception{readyWindow();runner.waitForIdleSync();SystemClock.sleep(350);Bitmap image=runner.getUiAutomation().takeScreenshot();if(image==null)throw new AssertionError("No native screenshot");File folder=new File(runner.getTargetContext().getExternalFilesDir(null),"qa-1.5.0");folder.mkdirs();try(FileOutputStream out=new FileOutputStream(new File(folder,name))){image.compress(Bitmap.CompressFormat.PNG,100,out);}finally{image.recycle();}}
 private float[] screenPoint(double x,double y)throws Exception{int[] location=new int[2],width=new int[1];runner.runOnMainSync(()->{activity.getGameView().getLocationOnScreen(location);width[0]=activity.getGameView().getWidth();});float scale=(float)(width[0]/number("innerWidth"));return new float[]{location[0]+(float)x*scale,location[1]+(float)y*scale,scale};}
 private void single(long down,int action,float x,float y){MotionEvent.PointerProperties property=new MotionEvent.PointerProperties();property.id=0;property.toolType=MotionEvent.TOOL_TYPE_FINGER;MotionEvent.PointerCoords point=new MotionEvent.PointerCoords();point.x=x;point.y=y;point.pressure=1;point.size=.1f;MotionEvent event=MotionEvent.obtain(down,SystemClock.uptimeMillis(),action,1,new MotionEvent.PointerProperties[]{property},new MotionEvent.PointerCoords[]{point},0,0,1,1,0,0,InputDevice.SOURCE_TOUCHSCREEN,0);runner.sendPointerSync(event);event.recycle();}
 private void path(float[] from,float[] to,boolean cancel)throws Exception{readyWindow();long down=SystemClock.uptimeMillis();single(down,MotionEvent.ACTION_DOWN,from[0],from[1]);for(int i=1;i<=18;i++){SystemClock.sleep(20);single(down,MotionEvent.ACTION_MOVE,from[0]+(to[0]-from[0])*i/18,from[1]+(to[1]-from[1])*i/18);}single(down,cancel?MotionEvent.ACTION_CANCEL:MotionEvent.ACTION_UP,to[0],to[1]);SystemClock.sleep(300);}
 private void swipeTray()throws Exception{JSONArray r=new JSONArray(js("(()=>{const r=document.getElementById('pieces').getBoundingClientRect();return [r.x+r.width*.8,r.y+r.height/2,r.x+r.width*.2];})()"));path(screenPoint(r.getDouble(0),r.getDouble(1)),screenPoint(r.getDouble(2),r.getDouble(1)),false);}
 private void dragCorrectPiece()throws Exception{
  JSONArray data=new JSONArray(js("(()=>{const b=document.querySelector('#pieces [data-id=\"'+window.__dragID+'\"]'),r=b.getBoundingClientRect(),c=document.getElementById('board').getBoundingClientRect(),s=document.getElementById('board-stage').getBoundingClientRect(),p=JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'],h=1200/p.imageRatio,k=Math.min((s.width-24)/1200,(s.height-32)/h),id=window.__dragID;return [r.x+r.width/2,r.y+r.height/2,c.x+(s.width-1200*k)/2+(id%5+.5)*240*k,c.y+(s.height-h*k)/2+(Math.floor(id/5)+.5)*(h/4)*k+44];})()"));
  float[] from=screenPoint(data.getDouble(0),data.getDouble(1)),to=screenPoint(data.getDouble(2),data.getDouble(3));readyWindow();long down=SystemClock.uptimeMillis();single(down,MotionEvent.ACTION_DOWN,from[0],from[1]);for(int i=1;i<=5;i++){SystemClock.sleep(20);single(down,MotionEvent.ACTION_MOVE,from[0],from[1]-i*7*from[2]);}float liftY=from[1]-35*from[2];for(int i=1;i<=20;i++){SystemClock.sleep(20);single(down,MotionEvent.ACTION_MOVE,from[0]+(to[0]-from[0])*i/20,liftY+(to[1]-liftY)*i/20);}single(down,MotionEvent.ACTION_UP,to[0],to[1]);
 }
 private void cancelLift()throws Exception{JSONArray r=new JSONArray(js("(()=>{const r=document.querySelector('#pieces [data-id]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];})()"));float[] a=screenPoint(r.getDouble(0),r.getDouble(1)),b=screenPoint(r.getDouble(0),r.getDouble(1)-45);path(a,b,true);}
 private void pinch()throws Exception{JSONArray r=new JSONArray(js("(()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.x+r.width/2+25,r.y+r.height/2];})()"));float[] p=screenPoint(r.getDouble(0),r.getDouble(1));readyWindow();long down=SystemClock.uptimeMillis();touch(down,MotionEvent.ACTION_DOWN,1,p,28);touch(down,MotionEvent.ACTION_POINTER_DOWN|(1<<MotionEvent.ACTION_POINTER_INDEX_SHIFT),2,p,28);SystemClock.sleep(30);double revision=number("JSON.parse(localStorage.getItem('horizonte-v1')).revision");for(int i=1;i<=18;i++){SystemClock.sleep(20);touch(down,MotionEvent.ACTION_MOVE,2,p,28+i*2);}if(number("JSON.parse(localStorage.getItem('horizonte-v1')).revision")!=revision)throw new AssertionError("Storage checkpoint blocked an active pinch");touch(down,MotionEvent.ACTION_POINTER_UP|(1<<MotionEvent.ACTION_POINTER_INDEX_SHIFT),2,p,64);touch(down,MotionEvent.ACTION_UP,1,p,64);SystemClock.sleep(400);}
 private void touch(long down,int action,int count,float[] p,float span){MotionEvent.PointerProperties[] props=new MotionEvent.PointerProperties[count];MotionEvent.PointerCoords[] coords=new MotionEvent.PointerCoords[count];for(int i=0;i<count;i++){props[i]=new MotionEvent.PointerProperties();props[i].id=i;props[i].toolType=MotionEvent.TOOL_TYPE_FINGER;coords[i]=new MotionEvent.PointerCoords();coords[i].x=p[0]+(i==0?-span:span)*p[2];coords[i].y=p[1];coords[i].pressure=1;coords[i].size=.1f;}MotionEvent event=MotionEvent.obtain(down,SystemClock.uptimeMillis(),action,count,props,coords,0,0,1,1,0,0,InputDevice.SOURCE_TOUCHSCREEN,0);runner.sendPointerSync(event);event.recycle();}
 private void doubleTap()throws Exception{JSONArray r=new JSONArray(js("(()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];})()"));float[] p=screenPoint(r.getDouble(0),r.getDouble(1));for(int i=0;i<2;i++){long down=SystemClock.uptimeMillis();single(down,MotionEvent.ACTION_DOWN,p[0],p[1]);SystemClock.sleep(45);single(down,MotionEvent.ACTION_UP,p[0],p[1]);SystemClock.sleep(80);}}
}
