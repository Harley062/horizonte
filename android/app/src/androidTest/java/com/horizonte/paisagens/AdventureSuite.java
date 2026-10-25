package com.horizonte.paisagens;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.MotionEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.json.JSONArray;
import org.json.JSONObject;

/** Feature integration against the signed release, isolated emulator and test document provider. */
public final class AdventureSuite {
    private final Instrumentation runner;private MainActivity activity;
    private static final Uri PHOTO=Uri.parse("content://com.horizonte.paisagens.test.files/photo.jpg");
    private static final Uri BACKUP=Uri.parse("content://com.horizonte.paisagens.test.files/backup.json");
    public AdventureSuite(Instrumentation r){runner=r;}
    public void run(){Bundle report=new Bundle();try{
        launch();waitFor("document.querySelectorAll('.landscape-card').length===160&&document.fonts.status==='loaded'","ready");
        require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===50&&JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].placed.length===10","1.1 upgrade lost data");
        js("document.getElementById('resume-btn').click()");waitFor("document.getElementById('placed-label').textContent==='10 / 20'","legacy game");
        for(int i=0;i<10;i++)placeOne(20,false);
        waitFor("document.getElementById('dialog').open","completion");
        require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===190","Legacy completion XP changed");
        js("document.getElementById('dialog-close').click();document.getElementById('back-btn').click()");
        require("!document.querySelector('[data-scene=\"10\"]').disabled&&document.querySelector('[data-scene=\"11\"]').disabled","Destination unlock threshold");
        js("document.getElementById('destinations-btn').click();document.querySelector('[data-scene=snow]').click()");waitFor("document.getElementById('game-title').textContent==='Silêncio dos fiordes'","bonus playable offline");
        js("document.getElementById('back-btn').click();document.getElementById('settings-btn').click();document.getElementById('rotation-setting').click();document.getElementById('timer-setting').click();document.getElementById('dialog-close').click();document.getElementById('photos-btn').click()");
        try(InputStream in=runner.getTargetContext().getAssets().open("assets/forest.jpg");OutputStream out=runner.getTargetContext().getContentResolver().openOutputStream(PHOTO,"wt")){byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1)out.write(b,0,n);}
        Instrumentation.ActivityMonitor photoMonitor=picker("image/*",PHOTO);js("document.getElementById('add-photo').click()");
        waitFor("document.querySelectorAll('[data-action=photo-play]').length===1","native photo processed");runner.removeMonitor(photoMonitor);
        require("JSON.parse(localStorage.getItem('horizonte-v1')).photos[0].src.startsWith('data:image/jpeg;base64,')","Photo not saved locally");
        js("document.querySelector('[data-action=photo-play]').click()");waitFor("document.getElementById('game-title').textContent==='Minha foto 1'","custom rotation game");
        require("!document.getElementById('rotate-piece').hidden&&document.body.dataset.hideTimer==='true'","Rotation and relax settings");
        js("(()=>{const b=[...document.querySelectorAll('#pieces [data-id]')].find(b=>JSON.parse(localStorage.getItem('horizonte-v1')).sessions[JSON.parse(localStorage.getItem('horizonte-v1')).last].rotations[+b.dataset.id]!==0);b.click();window.__wrongID=+b.dataset.id;const c=document.getElementById('board');for(let i=0;i<20;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'}));for(let i=0;i<window.__wrongID;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));c.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));})()");
        require("document.getElementById('placed-label').textContent==='0 / 20'","Wrong orientation was anchored");
        for(int i=0;i<20;i++)placeOne(20,true);
        waitFor("document.getElementById('dialog').open","rotated completion");
        require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===350","Rotated completion should add 100 batch XP and 60 finish XP");
        js("document.getElementById('dialog-close').click();document.getElementById('back-btn').click();document.getElementById('photos-btn').click();const n=document.getElementById('photo-count');n.value='1000';n.dispatchEvent(new Event('change'));document.querySelector('[data-action=photo-play]').click()");
        waitFor("document.getElementById('game-subtitle').textContent.includes('1.000')&&document.querySelectorAll('#pieces [data-id]').length===24","1000 photo game");
        String cameraBefore=js("document.getElementById('zoom-label').textContent");pinch();
        require("document.getElementById('zoom-label').textContent!=="+cameraBefore,"Two-finger zoom did not change");
        require("document.getElementById('placed-label').textContent==='0 / 1.000'","Pinch accidentally placed a piece");
        js("document.getElementById('pause-btn').click();document.querySelector('[data-action=settings]').click();const a=document.getElementById('ambient-setting');a.value='forest';a.dispatchEvent(new Event('change'));document.getElementById('ambient-volume').value='20';document.getElementById('ambient-volume').dispatchEvent(new Event('input'))");
        require("JSON.parse(localStorage.getItem('horizonte-v1')).ambient==='forest'","Ambient preference not saved");
        Instrumentation.ActivityMonitor exportMonitor=pickerCreate(BACKUP);js("document.getElementById('export-progress').click()");waitFor("document.getElementById('toast').textContent.includes('Arquivo de progresso salvo')","full backup");runner.removeMonitor(exportMonitor);
        JSONObject backup;try(InputStream in=runner.getTargetContext().getContentResolver().openInputStream(BACKUP)){backup=new JSONObject(new String(in.readAllBytes(),StandardCharsets.UTF_8));}
        if(backup.getJSONObject("data").getJSONArray("photos").length()!=1)throw new AssertionError("Backup missed photo");
        Instrumentation.ActivityMonitor importMonitor=picker("*/*",BACKUP);js("document.getElementById('import-progress').click()");waitFor("document.getElementById('dialog').dataset.kind==='import-preview'","backup preview");runner.removeMonitor(importMonitor);js("document.getElementById('confirm-import').click()");
        waitFor("!document.getElementById('dialog').open","backup merged");
        require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===350&&JSON.parse(localStorage.getItem('horizonte-v1')).photos.length===1","Photo import duplicated data");
        runner.runOnMainSync(()->activity.finish());launch();waitFor("document.querySelectorAll('.landscape-card').length===160","restart");js("document.getElementById('resume-btn').click()");waitFor("document.getElementById('game-title').textContent==='Minha foto 1'","photo restored after restart");
        require("!document.getElementById('rotate-piece').hidden&&document.getElementById('game-subtitle').textContent.includes('1.000')","Rotation mode lost on restart");
        js("document.getElementById('pause-btn').click();document.querySelector('[data-action=settings]').click();document.querySelector('[data-action=tutorial]').click()");waitFor("!document.getElementById('coach').hidden","tutorial replay");
        js("document.getElementById('coach').querySelector('button').click()");require("JSON.parse(localStorage.getItem('horizonte-v1')).tutorialDone===true","Tutorial skip not persisted");
        require("document.documentElement.scrollWidth<=innerWidth","Mobile horizontal overflow");
        report.putString("stream","PASS: 1.1 upgrade preserves 10 pieces/50 XP; original and rotation completion XP; level-based bonus landscape; Android photo picker and compression; 1000-piece custom puzzle; real two-pointer pinch without accidental placement; ambient/timer settings; photo and rotations export/import/restart; tutorial replay.\n");runner.finish(Activity.RESULT_OK,report);
    }catch(Throwable e){String detail="";try{detail=js("({toast:document.getElementById('toast').textContent,photo:document.getElementById('photo-error')?.textContent,title:document.getElementById('game-title').textContent,dialog:document.getElementById('dialog').dataset.kind})");}catch(Exception ignored){}report.putString("stream","FAIL: "+e+" "+detail+"\n");runner.finish(Activity.RESULT_CANCELED,report);}}
    private void launch(){activity=(MainActivity)runner.startActivitySync(new Intent(runner.getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}
    private String js(String source)throws Exception{CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> result=new AtomicReference<>();runner.runOnMainSync(()->activity.getGameView().evaluateJavascript(source,r->{result.set(r);latch.countDown();}));if(!latch.await(10,TimeUnit.SECONDS))throw new AssertionError("JS timeout");return result.get();}
    private void require(String condition,String message)throws Exception{if(!"true".equals(js(condition)))throw new AssertionError(message);}
    private void waitFor(String condition,String label)throws Exception{long end=System.currentTimeMillis()+30000;do{if("true".equals(js(condition)))return;Thread.sleep(200);}while(System.currentTimeMillis()<end);throw new AssertionError("Timeout: "+label);}
    private Instrumentation.ActivityMonitor picker(String type,Uri uri)throws Exception{IntentFilter f=new IntentFilter(Intent.ACTION_OPEN_DOCUMENT);f.addCategory(Intent.CATEGORY_OPENABLE);f.addDataType(type);return runner.addMonitor(f,new Instrumentation.ActivityResult(Activity.RESULT_OK,new Intent().setData(uri)),true);}
    private Instrumentation.ActivityMonitor pickerCreate(Uri uri)throws Exception{IntentFilter f=new IntentFilter(Intent.ACTION_CREATE_DOCUMENT);f.addCategory(Intent.CATEGORY_OPENABLE);f.addDataType("application/json");return runner.addMonitor(f,new Instrumentation.ActivityResult(Activity.RESULT_OK,new Intent().setData(uri)),true);}
    private void placeOne(int count,boolean rotate)throws Exception{js("(()=>{const b=document.querySelector('#pieces [data-id]');const id=+b.dataset.id;if(b.getAttribute('aria-pressed')!=='true')b.click();"+(rotate?"let s=JSON.parse(localStorage.getItem('horizonte-v1'));const turn=s.sessions[s.last].rotations[id];for(let i=0;i<(4-turn)%4;i++)document.getElementById('rotate-piece').click();":"")+"const c=document.getElementById('board');for(let i=0;i<"+count+";i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'}));for(let i=0;i<id;i++)c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));c.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));})()");}
    private void pinch()throws Exception{
        long end=System.currentTimeMillis()+15000;while(!activity.hasWindowFocus()&&System.currentTimeMillis()<end){AccessibilityNodeInfo root=runner.getUiAutomation().getRootInActiveWindow();if(root!=null&&!root.findAccessibilityNodeInfosByText("System UI").isEmpty())for(AccessibilityNodeInfo n:root.findAccessibilityNodeInfosByText("Wait"))n.performAction(AccessibilityNodeInfo.ACTION_CLICK);SystemClock.sleep(250);}if(!activity.hasWindowFocus())throw new AssertionError("Emulator window obscured");
        JSONArray r=new JSONArray(js("(()=>{const r=document.getElementById('board').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,innerWidth];})()"));int[] pos=new int[2],width=new int[1];runner.runOnMainSync(()->{activity.getGameView().getLocationOnScreen(pos);width[0]=activity.getGameView().getWidth();});float scale=(float)(width[0]/r.getDouble(2)),cx=(float)r.getDouble(0)*scale+pos[0],cy=(float)r.getDouble(1)*scale+pos[1];long down=SystemClock.uptimeMillis();
        touch(down,MotionEvent.ACTION_DOWN,1,cx,cy,35*scale);touch(down,MotionEvent.ACTION_POINTER_DOWN|(1<<MotionEvent.ACTION_POINTER_INDEX_SHIFT),2,cx,cy,35*scale);
        for(int i=1;i<=18;i++){SystemClock.sleep(20);touch(down,MotionEvent.ACTION_MOVE,2,cx,cy,(35+i*2)*scale);}
        touch(down,MotionEvent.ACTION_POINTER_UP|(1<<MotionEvent.ACTION_POINTER_INDEX_SHIFT),2,cx,cy,71*scale);touch(down,MotionEvent.ACTION_UP,1,cx,cy,71*scale);
        SystemClock.sleep(350);
    }
    private void touch(long down,int action,int count,float x,float y,float span){MotionEvent.PointerProperties[] props=new MotionEvent.PointerProperties[count];MotionEvent.PointerCoords[] coords=new MotionEvent.PointerCoords[count];for(int i=0;i<count;i++){props[i]=new MotionEvent.PointerProperties();props[i].id=i;props[i].toolType=MotionEvent.TOOL_TYPE_FINGER;coords[i]=new MotionEvent.PointerCoords();coords[i].x=x+(i==0?-span:span);coords[i].y=y;coords[i].pressure=1;coords[i].size=.1f;}MotionEvent e=MotionEvent.obtain(down,SystemClock.uptimeMillis(),action,count,props,coords,0,0,1,1,0,0,InputDevice.SOURCE_TOUCHSCREEN,0);runner.sendPointerSync(e);e.recycle();}
}

