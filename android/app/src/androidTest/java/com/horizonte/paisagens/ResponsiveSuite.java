package com.horizonte.paisagens;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.os.Bundle;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Uses real WebView relayouts and device rotations against the signed update. */
public final class ResponsiveSuite {
 private final Instrumentation runner;
 private MainActivity activity;
 public ResponsiveSuite(Instrumentation runner){this.runner=runner;}
 public void run(){Bundle result=new Bundle();try{
  launch();orient(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);waitFor("innerWidth<innerHeight","initial portrait");waitFor("document.querySelectorAll('.landscape-card').length===160&&document.fonts.status==='loaded'","offline home");
  preserved();require("!document.getElementById('explore-panel').open","Secondary home options should start collapsed");
  require("getComputedStyle(document.querySelector('.setup')).display==='none'&&getComputedStyle(document.querySelector('.mobile-playbar')).display==='flex'","One mobile difficulty control");
  require("document.documentElement.scrollWidth<=innerWidth","Home width");
  js("document.getElementById('explore-panel').open=true;document.getElementById('passport-btn').click()");
  require("document.querySelectorAll('.passport-card').length===160","Passport access after grouping");
  js("document.getElementById('dialog-content').scrollTop=2000");
  require("(()=>{const r=document.getElementById('dialog-close').getBoundingClientRect();return r.y>=0&&r.bottom<=innerHeight;})()","Close remains visible in long sheets");
  js("document.getElementById('dialog-close').click();document.getElementById('quick-start').click()");
  waitFor("document.getElementById('placed-label').textContent==='10 / 20'","Resume after update");
  js("if(!document.getElementById('coach').hidden)document.querySelector('#coach button').click()");layout();
  js("document.querySelector('#pieces [data-id]').click();document.getElementById('fit-btn').click();document.getElementById('zoom-in').click()");
  waitFor("JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].camera.zoom>1","Zoom saved");
  String selected=js("document.querySelector('#pieces [aria-pressed=true]').dataset.id");
  String zoom=js("document.getElementById('zoom-label').textContent");
  orient(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);waitFor("innerWidth>innerHeight","landscape orientation");layout();
  require("getComputedStyle(document.getElementById('pieces')).gridAutoFlow==='row'","Side tray scroll direction");
  if(!selected.equals(js("document.querySelector('#pieces [aria-pressed=true]').dataset.id")))throw new AssertionError("Rotation lost selected piece");
  if(!zoom.equals(js("document.getElementById('zoom-label').textContent")))throw new AssertionError("Rotation reset zoom");
  js("document.getElementById('tools-btn').click();document.querySelector('[data-action=map]').click()");
  waitFor("document.getElementById('navigation-map')!==null","Map in Organize");sheet();
  js("document.getElementById('dialog-close').click();document.getElementById('reference-btn').click()");sheet();
  js("document.getElementById('dialog-close').click()");
  orient(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);waitFor("innerWidth<innerHeight","portrait orientation");layout();preserved();
  js("document.getElementById('back-btn').click();document.getElementById('settings-btn').click()");
  waitFor("document.getElementById('settings-tab-game')!==null","Settings tabs");
  js("document.getElementById('settings-tab-game').click();document.querySelector('[data-action=tray-size][data-size=large]').click()");
  require("(()=>{const r=document.querySelector('.settings-footer .primary-button').getBoundingClientRect();return r.y>=0&&r.bottom<=innerHeight&&r.height>=44;})()","Settings footer");
  js("document.getElementById('dialog-close').click();document.getElementById('quick-count').click();document.querySelector('[data-action=count][data-count=\"1000\"]').click();document.getElementById('quick-start').click()");
  waitFor("document.getElementById('game-subtitle').textContent.startsWith('1.000 peças')||document.getElementById('game-subtitle').textContent.startsWith('1000 peças')","1000-piece game");
  layout();orient(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);waitFor("innerWidth>innerHeight","large pieces landscape");layout();
  require("document.querySelector('#pieces .piece-button').getBoundingClientRect().height>=82","Large pieces remain touchable");
  preserved();
  runner.runOnMainSync(()->activity.finish());launch();orient(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);waitFor("innerWidth<innerHeight","initial portrait");waitFor("document.querySelectorAll('.landscape-card').length===160","restart");preserved();
  result.putString("stream","PASS: 1.3.0 upgrade retains 10 pieces and 50 XP; clean grouped home; fixed sheet close; real portrait/landscape WebView relayout; side tray; selected piece and zoom retained; map/reference; settings; 1000-piece game and large tray; restart.\n");runner.finish(Activity.RESULT_OK,result);
 }catch(Throwable error){String detail="";try{detail=js("({width:innerWidth,height:innerHeight,board:document.getElementById('board-stage').getBoundingClientRect().toJSON(),dialog:document.getElementById('dialog').dataset.kind})");}catch(Exception ignored){}result.putString("stream","FAIL: "+error+" "+detail+"\n");runner.finish(Activity.RESULT_CANCELED,result);}}
 private void launch(){activity=(MainActivity)runner.startActivitySync(new Intent(runner.getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}
 private void orient(int orientation){runner.runOnMainSync(()->activity.setRequestedOrientation(orientation));}
 private void preserved()throws Exception{require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===50&&JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].placed.length===10","Saved progress changed");}
 private void layout()throws Exception{waitFor("(()=>{const b=document.getElementById('board-stage').getBoundingClientRect(),t=document.querySelector('.piece-tray').getBoundingClientRect();return b.height>=100&&b.width>=150&&b.y>=0&&t.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1;})()","Game fits visible viewport");require("document.getElementById('board').width>0&&document.getElementById('board').height>0","Canvas size");}
 private void sheet()throws Exception{require("(()=>{const r=document.getElementById('dialog').getBoundingClientRect(),c=document.getElementById('dialog-close').getBoundingClientRect();return r.y>=0&&r.bottom<=innerHeight+1&&c.y>=0&&c.bottom<=innerHeight;})()","Sheet fits viewport");}
 private String js(String source)throws Exception{CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> value=new AtomicReference<>();runner.runOnMainSync(()->activity.getGameView().evaluateJavascript(source,r->{value.set(r);latch.countDown();}));if(!latch.await(10,TimeUnit.SECONDS))throw new AssertionError("JS callback timeout");return value.get();}
 private void require(String condition,String message)throws Exception{if(!"true".equals(js(condition)))throw new AssertionError(message);}
 private void waitFor(String condition,String message)throws Exception{long end=System.currentTimeMillis()+30000;do{if("true".equals(js(condition)))return;Thread.sleep(200);}while(System.currentTimeMillis()<end);throw new AssertionError("Timeout: "+message);}
}



