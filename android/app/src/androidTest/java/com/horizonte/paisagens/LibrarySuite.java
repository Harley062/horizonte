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

/** Exercises catalog expansion in the signed offline update with legacy progress. */
public final class LibrarySuite {
 private final Instrumentation runner; private MainActivity activity;
 private static final Uri BACKUP=Uri.parse("content://com.horizonte.paisagens.test.files/backup.json");
 public LibrarySuite(Instrumentation runner){this.runner=runner;}
 public void run(){Bundle report=new Bundle();try{
  launch();waitFor("document.querySelectorAll('.landscape-card').length===160&&document.fonts.status==='loaded'","160 images and fonts");legacy();
  require("document.documentElement.scrollWidth<=innerWidth","Home width");
  js("window.__offlineCatalog=false;(async()=>{for(const src of [...document.querySelectorAll('#gallery img')].map(e=>e.src)){await new Promise((resolve,reject)=>{const i=new Image();i.onload=resolve;i.onerror=reject;i.src=src;});}window.__offlineCatalog=true;})().catch(()=>window.__offlineCatalog='error')");
  waitFor("window.__offlineCatalog===true","All 160 bundled images decode offline");
  js("const t=document.getElementById('theme-select');t.value='Novidades';t.dispatchEvent(new Event('change'))");
  require("document.querySelectorAll('.landscape-card').length===60&&!document.querySelector('.landscape-card:disabled')","60 additions available without level gates");
  require("[...document.querySelectorAll('.landscape-card')].every(e=>+e.dataset.scene>=100)","Novelty filter contains old pictures");
  js("window.__newTitle=document.querySelector('.landscape-card strong').textContent;document.querySelector('.landscape-card').click();document.getElementById('quick-count').click();document.querySelector('[data-action=count][data-count=\"1000\"]').click();document.getElementById('quick-start').click()");
  waitFor("!document.getElementById('game-view').hidden&&document.getElementById('game-subtitle').textContent.includes('000 peças')","1000 pieces on a new picture");
  require("document.getElementById('game-title').textContent===window.__newTitle","Gallery order selected wrong saved scene index");
  legacy();require("document.documentElement.scrollHeight<=innerHeight+1&&document.querySelector('.piece-tray').getBoundingClientRect().bottom<=innerHeight+1","1000-piece mobile layout");
  js("document.getElementById('back-btn').click();document.getElementById('quick-count').click();document.querySelector('[data-action=count][data-count=\"20\"]').click();document.getElementById('quick-start').click()");
  waitFor("document.getElementById('placed-label').textContent==='0 / 20'","20 pieces on same new image");
  js("if(!document.getElementById('coach').hidden)document.querySelector('#coach button').click()");
  for(int i=0;i<20;i++)placeOne();waitFor("document.getElementById('dialog').open&&document.getElementById('dialog').dataset.kind==='finish'","New-image completion postcard");
  require("document.querySelector('.finish-stamp').textContent.includes('1/160')","New image did not join passport");
  require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===240","Batch and completion XP changed");
  require("JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].placed.length===10","Legacy game overwritten by new image");
  js("document.querySelector('[data-action=passport]').click()");require("document.querySelectorAll('.passport-card').length===160&&document.querySelectorAll('.passport-card.is-stamped').length===1","Passport expansion");
  js("document.getElementById('dialog-close').click();document.getElementById('back-btn').click();document.getElementById('settings-btn').click()");
  waitFor("document.getElementById('settings-tab-progress')!==null","Progress tab");js("document.getElementById('settings-tab-progress').click()");
  Instrumentation.ActivityMonitor save=picker(Intent.ACTION_CREATE_DOCUMENT);js("document.getElementById('export-progress').click()");waitFor("document.getElementById('toast').textContent.includes('Arquivo de progresso salvo')","Expanded catalog export");runner.removeMonitor(save);
  Instrumentation.ActivityMonitor open=picker(Intent.ACTION_OPEN_DOCUMENT);js("document.getElementById('import-progress').click()");waitFor("document.getElementById('dialog').dataset.kind==='import-preview'","Expanded catalog import");runner.removeMonitor(open);js("document.getElementById('confirm-import').click()");
  waitFor("!document.getElementById('dialog').open","Backup merge");require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===240&&Object.keys(JSON.parse(localStorage.getItem('horizonte-v1')).completed).some(id=>id.startsWith('add-'))","Backup lost new-image completion");
  runner.runOnMainSync(()->activity.finish());launch();waitFor("document.querySelectorAll('.landscape-card').length===160","Restart");
  require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===240&&JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].placed.length===10","Restart lost legacy progress");
  report.putString("stream","PASS: 1.3.1 update preserves 10 pieces/50 XP; all 160 images decode offline; 60 unlocked additions and Novidades filter; correct mixed gallery selection; new 1000/20-piece games; completion/stamp; 160-card passport; native export/import/restart without progress loss or duplicate XP; mobile layout.\n");runner.finish(Activity.RESULT_OK,report);
 }catch(Throwable error){String detail="";try{detail=js("({toast:document.getElementById('toast').textContent,title:document.getElementById('game-title').textContent,dialog:document.getElementById('dialog').dataset.kind})");}catch(Exception ignored){}report.putString("stream","FAIL: "+error+" "+detail+"\n");runner.finish(Activity.RESULT_CANCELED,report);}}
 private void legacy()throws Exception{require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===50&&JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].placed.length===10","Legacy progress changed");}
 private void launch(){activity=(MainActivity)runner.startActivitySync(new Intent(runner.getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}
 private String js(String source)throws Exception{CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> result=new AtomicReference<>();runner.runOnMainSync(()->activity.getGameView().evaluateJavascript(source,r->{result.set(r);latch.countDown();}));if(!latch.await(10,TimeUnit.SECONDS))throw new AssertionError("JS timeout");return result.get();}
 private void require(String condition,String message)throws Exception{if(!"true".equals(js(condition)))throw new AssertionError(message);}
 private void waitFor(String condition,String message)throws Exception{long end=System.currentTimeMillis()+45000;do{if("true".equals(js(condition)))return;Thread.sleep(200);}while(System.currentTimeMillis()<end);throw new AssertionError("Timeout: "+message);}
 private void placeOne()throws Exception{js("(()=>{const b=document.querySelector('#pieces [data-id]');const id=+b.dataset.id;if(b.getAttribute('aria-pressed')!=='true')b.click();const c=document.getElementById('board');for(let i=0;i<20;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'}));for(let i=0;i<id;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));c.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));})()");}
 private Instrumentation.ActivityMonitor picker(String action)throws Exception{IntentFilter f=new IntentFilter(action);f.addCategory(Intent.CATEGORY_OPENABLE);f.addDataType("*/*");return runner.addMonitor(f,new Instrumentation.ActivityResult(Activity.RESULT_OK,new Intent().setData(BACKUP)),true);}
}

