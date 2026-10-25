package com.horizonte.paisagens;
import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.Bundle;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
public final class JournalSuite {
 private final Instrumentation runner;private MainActivity activity;
 private static final Uri BACKUP=Uri.parse("content://com.horizonte.paisagens.test.files/backup.json");
 public JournalSuite(Instrumentation r){runner=r;}
 public void run(){Bundle report=new Bundle();try{
  launch();waitFor("document.querySelectorAll('.landscape-card').length===160&&document.fonts.status==='loaded'","160 images ready");
  js("window.__journalImages=false;(async()=>{for(const source of [...document.querySelectorAll('#gallery img')].map(e=>e.src)){await new Promise((resolve,reject)=>{const image=new Image();image.onload=resolve;image.onerror=reject;image.src=source;});}window.__journalImages=true;})().catch(()=>window.__journalImages='error')");waitFor("window.__journalImages===true","all bundled images offline");
  require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===50&&JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].placed.length===10","Upgrade lost saved game");
  js("document.getElementById('passport-btn').click()");require("document.querySelectorAll('.passport-card').length===160","Passport missing landscapes");
  js("document.querySelector('.passport-card[data-scene=alpine]').click();document.querySelector('[data-action=postcard-play]').click()");waitFor("document.getElementById('placed-label').textContent==='10 / 20'","saved game from passport");
  js("if(!document.getElementById('coach').hidden)document.getElementById('coach').querySelector('button').click()");
  for(int i=0;i<9;i++)placeOne();require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===50","Tracking missions changed XP per piece");
  require("Object.values(JSON.parse(localStorage.getItem('horizonte-v1')).journal.days)[0].pieces===9","Mission piece tracking");
  placeOne();waitFor("document.getElementById('dialog').dataset.kind==='finish'&&document.getElementById('dialog').open","postcard completion");
  require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===190","Normal completion XP changed");
  require("document.querySelector('.finish-stamp').textContent.includes('1/160')","Completion stamp missing");
  js("document.querySelector('.finish-mission [data-action=missions]').click()");
  require("document.querySelector('[data-mission=pieces] [data-action=claim-mission]')!==null","Earned reward unavailable");
  js("document.querySelector('[data-mission=pieces] [data-action=claim-mission]').click()");require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===210","Daily claim amount");
  require("!document.querySelector('[data-mission=pieces] [data-action=claim-mission]')","Daily claim can be repeated");
  js("document.getElementById('journey-missions').open=true;document.querySelector('[data-mission=first-stamp] [data-action=claim-mission]').click()");
  require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===250","Journey claim amount");
  js("document.getElementById('dialog-close').click();document.getElementById('back-btn').click();document.getElementById('settings-btn').click()");
  Instrumentation.ActivityMonitor save=picker(Intent.ACTION_CREATE_DOCUMENT);js("document.getElementById('export-progress').click()");waitFor("document.getElementById('toast').textContent.includes('Arquivo de progresso salvo')","journal export");runner.removeMonitor(save);
  Instrumentation.ActivityMonitor open=picker(Intent.ACTION_OPEN_DOCUMENT);js("document.getElementById('import-progress').click()");waitFor("document.getElementById('dialog').dataset.kind==='import-preview'","journal import preview");runner.removeMonitor(open);js("document.getElementById('confirm-import').click()");waitFor("!document.getElementById('dialog').open","journal merged");
  require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===250","Import duplicated reward XP");
  runner.runOnMainSync(()->activity.finish());launch();waitFor("document.querySelectorAll('.landscape-card').length===160","restart");
  js("document.getElementById('missions-btn').click()");require("!document.querySelector('[data-mission=pieces] [data-action=claim-mission]')&&!document.querySelector('[data-mission=first-stamp] [data-action=claim-mission]')","Claims lost after import or restart");
  js("document.getElementById('journey-missions').open=true;document.querySelector('[data-mission=hundred] [data-action=mission-play]').click()");waitFor("document.getElementById('game-subtitle').textContent.startsWith('100 peças')","mission launches suitable difficulty");
  require("JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].placed.length===20","Mission start lost previous completion");
  require("document.documentElement.scrollWidth<=innerWidth","Phone overflow");
  js("document.getElementById('back-btn').click();document.getElementById('passport-btn').click();document.querySelector('[data-action=passport-filter][data-filter=done]').click()");require("document.querySelectorAll('.passport-card').length===1&&document.querySelector('.passport-card.is-stamped')!==null","Passport stamp or filter lost");
  js("document.querySelector('[data-action=passport-filter][data-filter=todo]').click()");require("document.querySelectorAll('.passport-card').length===159","Unvisited passport filter");
  report.putString("stream","PASS: 1.2.1 update preserves 10 pieces/50 XP; 160 images/passport; batch XP unchanged; completion postcard; explicit daily and journey claims; reward export/import/restart without duplication; suitable mission difficulty; stamp filters; mobile layout.\n");runner.finish(Activity.RESULT_OK,report);
 }catch(Throwable error){String detail="";try{detail=js("({toast:document.getElementById('toast').textContent,title:document.getElementById('game-title').textContent,dialog:document.getElementById('dialog').dataset.kind})");}catch(Exception ignored){}report.putString("stream","FAIL: "+error+" "+detail+"\n");runner.finish(Activity.RESULT_CANCELED,report);}}
 private void launch(){activity=(MainActivity)runner.startActivitySync(new Intent(runner.getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}
 private String js(String source)throws Exception{CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> result=new AtomicReference<>();runner.runOnMainSync(()->activity.getGameView().evaluateJavascript(source,r->{result.set(r);latch.countDown();}));if(!latch.await(10,TimeUnit.SECONDS))throw new AssertionError("JS timeout");return result.get();}
 private void require(String condition,String message)throws Exception{if(!"true".equals(js(condition)))throw new AssertionError(message);}
 private void waitFor(String condition,String message)throws Exception{long end=System.currentTimeMillis()+30000;do{if("true".equals(js(condition)))return;Thread.sleep(200);}while(System.currentTimeMillis()<end);throw new AssertionError("Timeout: "+message);}
 private void placeOne()throws Exception{js("(()=>{const b=document.querySelector('#pieces [data-id]');const id=+b.dataset.id;if(b.getAttribute('aria-pressed')!=='true')b.click();const c=document.getElementById('board');for(let i=0;i<20;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'}));for(let i=0;i<id;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));c.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));})()");}
 private Instrumentation.ActivityMonitor picker(String action)throws Exception{IntentFilter f=new IntentFilter(action);f.addCategory(Intent.CATEGORY_OPENABLE);f.addDataType("*/*");return runner.addMonitor(f,new Instrumentation.ActivityResult(Activity.RESULT_OK,new Intent().setData(BACKUP)),true);}
}

