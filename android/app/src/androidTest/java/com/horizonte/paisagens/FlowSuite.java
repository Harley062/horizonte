package com.horizonte.paisagens;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.view.accessibility.AccessibilityNodeInfo;
import java.io.File;
import java.io.FileOutputStream;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.atomic.AtomicBoolean;

/** Verifies the signed update using synthetic progress in a dedicated emulator. */
public final class FlowSuite {
    private final Instrumentation runner;
    private final boolean seedOnly;
    private MainActivity activity;
    public FlowSuite(Instrumentation runner, boolean seedOnly) { this.runner=runner; this.seedOnly=seedOnly; }
    public void run() {
        Bundle result=new Bundle();
        try {
            launch();
            readyWindow();
            waitFor("document.querySelectorAll('.landscape-card').length===160&&document.fonts.status==='loaded'", "offline catalogue and fonts");
            if(seedOnly) {
                js("localStorage.setItem('horizonte-v1',JSON.stringify({sessions:{'alpine:100':{scene:'alpine',count:100,seed:42,placed:Array.from({length:32},(_,i)=>i),order:Array.from({length:100},(_,i)=>99-i),elapsed:760,hints:2,loose:[{ids:[40,41],dx:140,dy:80}]}},completed:{},achievements:{},xp:150,daily:{},photos:[],last:'alpine:100',tutorialDone:true,helpSeen:true,rotation:false}))");
                preserved();
                runner.runOnMainSync(()->activity.finish());
                result.putString("stream","PASS: synthetic 1.3.2 progress seeded before the signed update.\n");
                runner.finish(Activity.RESULT_OK,result);return;
            }
            require("!!navigator.locks", "Web Locks supported by the Android WebView");
            preserved();
            require("document.getElementById('resume-hub').textContent.includes('32 de 100')", "legacy resume card");
            capture("flow-home.png");
            js("document.querySelector('#resume-hub [data-resume-key]').click()");
            waitFor("!document.getElementById('game-view').hidden&&document.getElementById('placed-label').textContent==='32 / 100'", "legacy resume");
            require("document.getElementById('game-save-state').textContent==='Salvo neste navegador'", "confirmed durable Android save");
            require("(()=>{const s=JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:100'];return s.order.every((id,i)=>id===99-i)&&s.loose[0].ids.join(',')==='40,41'&&s.elapsed>=760&&s.hints===2&&typeof s.attemptId==='string';})()", "saved order, groups, clock and attempt identity");
            String attempt=js("JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:100'].attemptId");
            layout();
            js("document.getElementById('fit-btn').click()");
            capture("flow-game.png");
            js("document.getElementById('back-btn').click()");
            waitFor("!document.getElementById('home-view').hidden", "home after resume");
            js("document.getElementById('quick-start').click()");
            waitFor("!document.getElementById('preparation-view').hidden", "separate preparation view");
            require("document.getElementById('start-btn').textContent.includes('Continuar')", "contextual resume action");
            capture("flow-preparation.png");
            runner.runOnMainSync(()->activity.onBackPressed());
            waitFor("!document.getElementById('home-view').hidden", "native Back from preparation");
            js("document.getElementById('quick-start').click()");
            waitFor("!document.getElementById('preparation-view').hidden", "prepare again after native Back");
            js("document.getElementById('all-counts-btn').click()");
            waitFor("document.getElementById('dialog').open", "full difficulty selector");
            require("document.querySelectorAll('#dialog-content [data-action=count]').length===14", "all 14 difficulties retained");
            js("document.getElementById('dialog-close').click();document.querySelector('#count-options [data-count=\"300\"]').click();document.getElementById('start-btn').click()");
            waitFor("!document.getElementById('game-view').hidden&&document.getElementById('game-subtitle').textContent.includes('300')", "independent 300-piece game");
            preserved();
            require("JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:300'].placed.length===0", "new slot saved independently");
            runner.runOnMainSync(()->activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));
            waitFor("innerWidth>innerHeight", "landscape rotation");
            layout();
            runner.runOnMainSync(()->activity.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
            waitFor("innerWidth<innerHeight", "portrait rotation");
            layout();
            js("document.getElementById('back-btn').click()");
            waitFor("!document.getElementById('home-view').hidden", "home before failure");
            js("window.__rawBeforeFailure=localStorage.getItem('horizonte-v1');window.__normalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='horizonte-v1')throw new DOMException('Test quota','QuotaExceededError');return window.__normalSetItem.call(this,key,value);};document.getElementById('quick-start').click();document.querySelector('#count-options [data-count=\"20\"]').click();document.getElementById('start-btn').click()");
            waitFor("!document.getElementById('entry-failure').hidden", "write-failure entry choices");
            require("localStorage.getItem('horizonte-v1')===window.__rawBeforeFailure", "failed entry preserves durable snapshot");
            capture("flow-save-failure.png");
            runner.runOnMainSync(()->activity.onBackPressed());
            waitFor("!document.getElementById('preparation-view').hidden", "native Back cancels failed entry");
            js("document.getElementById('start-btn').click()");
            waitFor("!document.getElementById('entry-failure').hidden", "retry entry with storage still unavailable");
            js("document.getElementById('entry-temporary').click()");
            waitFor("!document.getElementById('game-view').hidden", "explicit temporary entry");
            require("document.getElementById('game-save-state').textContent==='Progresso apenas nesta aba'", "persistent temporary status");
            js("Storage.prototype.setItem=window.__normalSetItem;document.getElementById('back-btn').click()");
            waitFor("!document.getElementById('home-view').hidden", "temporary home");
            js("document.getElementById('quick-start').click();document.querySelector('#count-options [data-count=\"300\"]').click();document.getElementById('start-btn').click()");
            waitFor("!document.getElementById('game-view').hidden", "next temporary game");
            require("localStorage.getItem('horizonte-v1')===window.__rawBeforeFailure&&document.getElementById('game-save-state').textContent==='Progresso apenas nesta aba'", "temporary mode does not write implicitly after storage recovers");
            js("document.querySelector('#game-save-warning [data-retry-save]').click()");
            waitFor("document.getElementById('game-save-state').textContent==='Salvo neste navegador'", "explicit save recovery");
            preserved();
            js("document.getElementById('back-btn').click()");
            waitFor("!document.getElementById('home-view').hidden", "home after recovery");
            js("document.getElementById('all-sessions').click();document.querySelector('.session-list [data-resume-key=\"alpine:100\"]').click()");
            waitFor("document.getElementById('placed-label').textContent==='32 / 100'", "choose exact saved attempt");
            if(!attempt.equals(js("JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:100'].attemptId")))throw new AssertionError("Resume changed the attempt identity");
            js("document.getElementById('back-btn').click()");
            waitFor("!document.getElementById('home-view').hidden", "home before activity restart");
            runner.runOnMainSync(()->activity.finish());
            launch();
            waitFor("document.querySelectorAll('.landscape-card').length===160", "restart offline");
            preserved();
            require("document.getElementById('resume-hub').textContent.includes('32 de 100')", "resume card after process activity restart");
            result.putString("stream","PASS: signed 1.3.2 to 1.4.0 update; 160 offline images; local fonts; legacy 32/100, XP, groups, order, time and attempt identity; 14 counts; independent difficulty; portrait/landscape; write failure and explicit temporary play; no implicit write after recovery; retry save; exact resume and activity restart.\n");
            runner.finish(Activity.RESULT_OK,result);
        } catch(Throwable error) {
            String detail="";
            try { detail=js("({url:location.href,view:[...document.querySelectorAll('#home-view,#preparation-view,#entry-view,#game-view')].find(e=>!e.hidden)?.id,save:document.getElementById('game-save-state')?.textContent,heading:document.getElementById('entry-heading')?.textContent,reason:document.getElementById('entry-error-reason')?.textContent})");capture("flow-failed.png"); } catch(Exception ignored) {}
            result.putString("stream","FAIL: "+error+" "+detail+"\n");
            runner.finish(Activity.RESULT_CANCELED,result);
        }
    }
    private void launch() { activity=(MainActivity)runner.startActivitySync(new Intent(runner.getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
    private void preserved() throws Exception { require("(()=>{const p=JSON.parse(localStorage.getItem('horizonte-v1'));return p.xp===150&&p.sessions['alpine:100'].placed.length===32;})()", "legacy XP and placed pieces preserved"); }
    private void layout() throws Exception { waitFor("(()=>{const b=document.getElementById('board-stage').getBoundingClientRect(),t=document.querySelector('.piece-tray').getBoundingClientRect();return b.height>=100&&b.width>=150&&b.y>=0&&t.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1;})()", "game controls fit visible WebView"); }
    private String js(String source) throws Exception { CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> value=new AtomicReference<>();runner.runOnMainSync(()->activity.getGameView().evaluateJavascript(source,r->{value.set(r);latch.countDown();}));if(!latch.await(10,TimeUnit.SECONDS))throw new AssertionError("JS callback timeout");return value.get(); }
    private void require(String condition,String message) throws Exception { if(!"true".equals(js(condition)))throw new AssertionError(message); }
    private void waitFor(String condition,String message) throws Exception { long end=System.currentTimeMillis()+30000;do { if("true".equals(js(condition)))return;Thread.sleep(200); } while(System.currentTimeMillis()<end);throw new AssertionError("Timeout: "+message); }
    private void readyWindow() throws Exception {
        AccessibilityNodeInfo root=runner.getUiAutomation().getRootInActiveWindow();
        if(root!=null&&!root.findAccessibilityNodeInfosByText("System UI").isEmpty()) {
            for(AccessibilityNodeInfo node:root.findAccessibilityNodeInfosByText("Wait")) if(node.isClickable()) { node.performAction(AccessibilityNodeInfo.ACTION_CLICK);break; }
        }
        AtomicBoolean focused=new AtomicBoolean();long end=System.currentTimeMillis()+15000;
        do { runner.runOnMainSync(()->focused.set(activity.hasWindowFocus()));if(focused.get())return;Thread.sleep(200); } while(System.currentTimeMillis()<end);
        throw new AssertionError("Emulator system UI obscures the app; screenshots would not verify the flow");
    }
    private void capture(String name) throws Exception { readyWindow();runner.waitForIdleSync();Thread.sleep(400);Bitmap bitmap=runner.getUiAutomation().takeScreenshot();if(bitmap==null)throw new AssertionError("Native screenshot unavailable");File directory=new File(runner.getTargetContext().getExternalFilesDir(null),"qa-1.4.0");directory.mkdirs();try(FileOutputStream stream=new FileOutputStream(new File(directory,name))) { bitmap.compress(Bitmap.CompressFormat.PNG,100,stream); } finally { bitmap.recycle(); } }
}
