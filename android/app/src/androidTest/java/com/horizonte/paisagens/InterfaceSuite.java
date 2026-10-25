package com.horizonte.paisagens;

import android.app.Activity;
import android.app.Instrumentation;
import android.app.Instrumentation.ActivityMonitor;
import android.app.Instrumentation.ActivityResult;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONObject;

/** Exercises the new presentation inside the signed WebView after updating v1.2. */
public final class InterfaceSuite {
    private final Instrumentation runner;
    private MainActivity activity;
    public InterfaceSuite(Instrumentation runner){this.runner=runner;}
    public void run(){
        Bundle report=new Bundle();
        try{
            launch();
            waitFor("document.querySelectorAll('.landscape-card').length===160&&document.querySelector('.site-header .journey-panel')&&document.fonts.status==='loaded'","offline modules, header and fonts");
            preserved();
            require("document.documentElement.scrollWidth<=innerWidth","Home overflows phone width");
            require("document.getElementById('journey-btn').getAttribute('aria-label').includes('Nível')","Journey accessible name missing");
            capture("home");
            js("document.getElementById('journey-btn').click()");
            waitFor("document.getElementById('dialog').open","moved journey control");
            back();
            waitFor("!document.getElementById('dialog').open","native Back closes journey");
            js("document.getElementById('settings-btn').click()");
            waitFor("document.querySelectorAll('.settings-tabs [role=tab]').length===3","settings presentation module loaded under native CSP");
            require("document.getElementById('settings-tab-game').getAttribute('aria-selected')==='true'&&!document.getElementById('settings-panel-game').hidden&&document.getElementById('settings-panel-sound').hidden","Initial settings tab incorrect");
            require("document.querySelectorAll('#timer-setting').length===1&&document.querySelectorAll('#export-progress').length===1","Settings nodes duplicated");
            js("document.querySelector('[data-size=large]').click();document.getElementById('timer-setting').click()");
            require("JSON.parse(localStorage.getItem('horizonte-v1')).traySize==='large'&&JSON.parse(localStorage.getItem('horizonte-v1')).showTimer===false","Game settings lost handlers after reparenting");
            require("(()=>{const b=document.querySelector('.settings-footer .primary-button').getBoundingClientRect();return b.y>=0&&b.bottom<=innerHeight&&b.height>=44;})()","Settings footer clipped on phone");
            String initialFooter=js("Math.round(document.querySelector('.settings-footer').getBoundingClientRect().y)");
            js("document.getElementById('settings-tab-game').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))");
            waitFor("document.getElementById('settings-tab-sound').getAttribute('aria-selected')==='true'&&!document.getElementById('settings-panel-sound').hidden&&document.getElementById('settings-panel-game').hidden","keyboard tab navigation");
            js("const a=document.getElementById('ambient-setting');a.value='rain';a.dispatchEvent(new Event('change'));const v=document.getElementById('ambient-volume');v.value='42';v.dispatchEvent(new Event('input'))");
            require("JSON.parse(localStorage.getItem('horizonte-v1')).ambient==='rain'&&Math.abs(JSON.parse(localStorage.getItem('horizonte-v1')).ambientVolume-.42)<.001","Sound settings lost handlers");
            if(!initialFooter.equals(js("Math.round(document.querySelector('.settings-footer').getBoundingClientRect().y)")))throw new AssertionError("Footer jumps when switching tabs");
            js("document.getElementById('settings-tab-progress').click()");
            require("!document.getElementById('settings-panel-progress').hidden&&document.getElementById('export-progress').getBoundingClientRect().height>=44","Progress actions not available in their tab");
            capture("settings");
            Uri backup=Uri.parse("content://com.horizonte.paisagens.test.files/backup.json");
            IntentFilter filter=new IntentFilter(Intent.ACTION_CREATE_DOCUMENT);filter.addCategory(Intent.CATEGORY_OPENABLE);filter.addDataType("*/*");
            ActivityMonitor monitor=runner.addMonitor(filter,new ActivityResult(Activity.RESULT_OK,new Intent().setData(backup)),true);
            try{
                js("document.getElementById('export-progress').click()");
                waitFor("document.getElementById('toast').textContent.includes('Arquivo de progresso salvo')","export from new Progress tab");
            }finally{runner.removeMonitor(monitor);}
            try(InputStream in=runner.getTargetContext().getContentResolver().openInputStream(backup)){
                JSONObject saved=new JSONObject(new String(in.readAllBytes(),StandardCharsets.UTF_8));
                if(!"horizonte-progress".equals(saved.getString("format"))||saved.getJSONObject("data").getInt("xp")!=50)throw new AssertionError("Native export changed progress");
            }
            back();
            waitFor("!document.getElementById('dialog').open","native Back closes tabbed settings");
            js("document.getElementById('quick-start').click()");
            waitFor("document.getElementById('placed-label').textContent==='10 / 20'","saved game resumes after update");
            require("document.body.classList.contains('playing')&&getComputedStyle(document.body).backgroundColor==='rgb(21, 61, 50)'","Immersive game style not loaded");
            require("document.body.dataset.pieceSize==='large'&&document.querySelector('.piece-button').getBoundingClientRect().width>=108","Larger pieces not applied");
            require("document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1","Game overflows phone viewport");
            require("['board-stage','tools-btn','mobile-hint-btn','undo-btn','zoom-in'].every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight+1;})","Game controls clipped");
            capture("game");
            String before=js("[...document.querySelectorAll('#pieces [data-id]')].map(b=>b.dataset.id).join(',')");
            js("document.getElementById('shuffle-btn').click()");
            if(before.equals(js("[...document.querySelectorAll('#pieces [data-id]')].map(b=>b.dataset.id).join(',')")))throw new AssertionError("Shuffle unchanged");
            preserved();
            back();
            waitFor("!document.getElementById('home-view').hidden","native Back returns to landscapes");
            runner.runOnMainSync(()->activity.finish());launch();
            waitFor("document.querySelector('.site-header .journey-panel')&&document.querySelectorAll('.landscape-card').length===160","restart");
            preserved();
            require("JSON.parse(localStorage.getItem('horizonte-v1')).traySize==='large'&&JSON.parse(localStorage.getItem('horizonte-v1')).ambient==='rain'&&JSON.parse(localStorage.getItem('horizonte-v1')).showTimer===false","Preferences not saved after restart");
            report.putString("stream","PASS: signed v1.2.0 to v1.2.1 upgrade preserves ten pieces and 50 XP; offline presentation module; moved journey; three accessible settings tabs; stable footer; game and sound handlers; native progress export; native Back; phone layout; immersive board; larger pieces; shuffle; saved preferences after restart.\n");
            runner.finish(Activity.RESULT_OK,report);
        }catch(Throwable error){report.putString("stream","FAIL: "+error.toString()+"\n");runner.finish(Activity.RESULT_CANCELED,report);}
    }
    private void preserved()throws Exception{require("(()=>{const s=JSON.parse(localStorage.getItem('horizonte-v1'));return s.xp===50&&s.sessions['alpine:20'].placed.length===10;})()","Upgrade or UI interaction changed saved progress");}
    private void launch(){activity=(MainActivity)runner.startActivitySync(new Intent(runner.getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}
    @SuppressWarnings("deprecation") private void back(){runner.runOnMainSync(()->activity.onBackPressed());}
    private String js(String source)throws Exception{
        CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> value=new AtomicReference<>();
        runner.runOnMainSync(()->activity.getGameView().evaluateJavascript(source,result->{value.set(result);latch.countDown();}));
        if(!latch.await(10,TimeUnit.SECONDS))throw new AssertionError("JS callback timeout");return value.get();
    }
    private void require(String condition,String message)throws Exception{if(!"true".equals(js(condition)))throw new AssertionError(message);}
    private void waitFor(String condition,String message)throws Exception{long until=System.currentTimeMillis()+30000;do{if("true".equals(js(condition)))return;Thread.sleep(200);}while(System.currentTimeMillis()<until);throw new AssertionError("Timeout: "+message);}
    private void capture(String name)throws Exception{
        Thread.sleep(250);Bitmap bitmap=runner.getUiAutomation().takeScreenshot();
        File directory=runner.getTargetContext().getExternalFilesDir(null);
        if(directory==null)directory=runner.getTargetContext().getCacheDir();
        if(bitmap!=null){try(FileOutputStream out=new FileOutputStream(new File(directory,name+".png"))){bitmap.compress(Bitmap.CompressFormat.PNG,100,out);}finally{bitmap.recycle();}}
    }
}

