package com.horizonte.paisagens;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.os.Bundle;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Runs against the signed offline APK, using an isolated Android emulator. */
public final class SmokeInstrumentation extends Instrumentation {
    private MainActivity activity;
    private boolean comfortSuite;
    private boolean adventureSuite;
    private boolean interfaceSuite;
    private boolean journalSuite;
    private boolean responsiveSuite;
    private boolean librarySuite;
    private boolean flowSuite;
    private boolean seedFlow;
    private boolean mobileSuite;
    private boolean mobileVisual;
    @Override public void onCreate(Bundle arguments) { super.onCreate(arguments);mobileVisual=arguments!=null&&"mobile-visual".equals(arguments.getString("suite"));mobileSuite=mobileVisual||(arguments!=null&&"mobile".equals(arguments.getString("suite")));flowSuite=arguments!=null&&("flow".equals(arguments.getString("suite"))||"flow-seed".equals(arguments.getString("suite")));seedFlow=arguments!=null&&"flow-seed".equals(arguments.getString("suite"));comfortSuite=arguments!=null&&"comfort".equals(arguments.getString("suite"));adventureSuite=arguments!=null&&"adventure".equals(arguments.getString("suite"));interfaceSuite=arguments!=null&&"interface".equals(arguments.getString("suite"));librarySuite=arguments!=null&&"library".equals(arguments.getString("suite"));responsiveSuite=arguments!=null&&"responsive".equals(arguments.getString("suite"));journalSuite=arguments!=null&&"journal".equals(arguments.getString("suite"));start(); }
    @Override public void onStart() {
        if(mobileSuite){new MobileSuite(this,mobileVisual).run();return;}
        if(flowSuite){new FlowSuite(this,seedFlow).run();return;}
        if(librarySuite){new LibrarySuite(this).run();return;}
        if(responsiveSuite){new ResponsiveSuite(this).run();return;}
        if(journalSuite){new JournalSuite(this).run();return;}
        if(interfaceSuite){new InterfaceSuite(this).run();return;}
        if(adventureSuite){new AdventureSuite(this).run();return;}
        if(comfortSuite){new ComfortSuite(this).run();return;}
        Bundle report = new Bundle();
        try {
            launch();
            waitFor("document.querySelectorAll('.landscape-card').length>=13", "game modules and catalogue");
            waitFor("document.fonts.status==='loaded'", "local fonts");
            js("window.__imagesReady=false;Promise.all([...document.querySelectorAll('#gallery img')].map(e=>new Promise((resolve,reject)=>{const image=new Image();image.onload=resolve;image.onerror=reject;image.src=e.src;}))).then(()=>window.__imagesReady=true).catch(()=>window.__imagesReady='error')");
            waitFor("window.__imagesReady===true", "all offline landscape files");
            js("document.getElementById('piece-count').value='20';document.getElementById('piece-count').dispatchEvent(new Event('change'));document.getElementById('quick-start').click()");
            waitFor("!document.getElementById('game-view').hidden&&document.querySelectorAll('#pieces [data-id]').length===20", "20-piece game");
            js("if(document.getElementById('dialog').open)document.getElementById('dialog-close').click()");
            String firstOrder = js("[...document.querySelectorAll('#pieces [data-id]')].map(e=>e.dataset.id).join(',')");
            js("document.getElementById('back-btn').click();document.getElementById('quick-start').click()");
            waitFor("!document.getElementById('game-view').hidden", "resume");
            String nextOrder = js("[...document.querySelectorAll('#pieces [data-id]')].map(e=>e.dataset.id).join(',')");
            if (firstOrder.equals(nextOrder)) throw new AssertionError("Tray did not shuffle on resume");
            for (int i=0;i<9;i++) placeOne();
            require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===0", "XP changed before tenth piece");
            placeOne();
            require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===50", "Tenth piece did not award 50 XP");
            js("document.getElementById('back-btn').click()");
            runOnMainSync(() -> activity.finish());
            launch();
            waitFor("document.querySelectorAll('.landscape-card').length>=13", "relaunch");
            js("document.getElementById('quick-start').click()");
            waitFor("document.getElementById('placed-label').textContent==='10 / 20'", "saved progress after activity restart");
            require("getComputedStyle(document.querySelector('.pieces')).scrollbarWidth==='none'||getComputedStyle(document.querySelector('.pieces'),'::-webkit-scrollbar').display==='none'", "scrollbar visibility");
            require("document.documentElement.scrollWidth<=innerWidth", "phone layout overflow");
            require("getComputedStyle(document.querySelector('h1')).fontFamily.includes('Outfit')", "visual identity");
            js("document.getElementById('reference-btn').click()");
            waitFor("document.getElementById('dialog').open", "reference panel");
            js("document.getElementById('dialog-close').click()");
            report.putString("stream", "PASS: signed offline APK; JS modules; offline images; local fonts; resume shuffle; XP at 10; saved progress; phone layout and reference panel.\n");
            finish(Activity.RESULT_OK, report);
        } catch (Throwable error) {
            report.putString("stream", "FAIL: " + error.toString() + "\n");
            finish(Activity.RESULT_CANCELED, report);
        }
    }
    private void launch() {
        Intent intent = new Intent(getTargetContext(), MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        activity = (MainActivity) startActivitySync(intent);
    }
    private String js(String source) throws Exception {
        CountDownLatch latch = new CountDownLatch(1);
        AtomicReference<String> value = new AtomicReference<>();
        runOnMainSync(() -> activity.getGameView().evaluateJavascript(source, result -> { value.set(result); latch.countDown(); }));
        if (!latch.await(10,TimeUnit.SECONDS)) throw new AssertionError("JavaScript callback timed out");
        return value.get();
    }
    private void require(String condition,String message) throws Exception {
        if (!"true".equals(js(condition))) throw new AssertionError(message);
    }
    private void waitFor(String condition,String message) throws Exception {
        long deadline=System.currentTimeMillis()+30000;
        do { if ("true".equals(js(condition))) return; Thread.sleep(200); } while(System.currentTimeMillis()<deadline);
        throw new AssertionError("Timeout: " + message);
    }
    private void placeOne() throws Exception {
        js("(()=>{const b=document.querySelector('#pieces [data-id]');const id=+b.dataset.id;b.click();const c=document.getElementById('board');c.focus();for(let i=0;i<20;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'}));for(let i=0;i<id;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));c.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));})()");
    }
}


