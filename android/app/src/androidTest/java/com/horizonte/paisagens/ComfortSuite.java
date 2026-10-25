package com.horizonte.paisagens;

import android.app.Activity;
import android.app.Instrumentation;
import android.app.Instrumentation.ActivityMonitor;
import android.app.Instrumentation.ActivityResult;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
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

public final class ComfortSuite {
    private final Instrumentation runner;
    public ComfortSuite(Instrumentation runner){this.runner=runner;}
    private MainActivity activity;
    private static final Uri BACKUP=Uri.parse("content://com.horizonte.paisagens.test.files/backup.json");
    private static final Uri INVALID=Uri.parse("content://com.horizonte.paisagens.test.files/invalid.json");
    public void run(){
        Bundle report=new Bundle();
        try{
            launch();waitFor("document.querySelectorAll('.landscape-card').length===160","new version ready");
            waitFor("document.fonts.status==='loaded'","fonts ready");
            require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===50&&JSON.parse(localStorage.getItem('horizonte-v1')).sessions['alpine:20'].placed.length===10","Upgrade lost the v1.0 saved game");
            js("document.getElementById('settings-btn').click();document.querySelector('[data-size=large]').click()");
            ActivityMonitor saveMonitor=picker(Intent.ACTION_CREATE_DOCUMENT,BACKUP);
            js("document.getElementById('export-progress').click()");
            waitFor("document.getElementById('toast').textContent.includes('Arquivo de progresso salvo')","native file export");
            runner.removeMonitor(saveMonitor);
            String file;
            try(InputStream in=runner.getTargetContext().getContentResolver().openInputStream(BACKUP)){file=new String(in.readAllBytes(),StandardCharsets.UTF_8);}
            JSONObject saved=new JSONObject(file);
            if(!"horizonte-progress".equals(saved.getString("format"))||saved.getJSONObject("data").getInt("xp")!=50)throw new AssertionError("Exported file does not contain the saved game");
            try(OutputStream out=runner.getTargetContext().getContentResolver().openOutputStream(INVALID,"wt")){out.write("not a progress file".getBytes(StandardCharsets.UTF_8));}
            ActivityMonitor badMonitor=picker(Intent.ACTION_OPEN_DOCUMENT,INVALID);
            js("document.getElementById('import-progress').click()");
            waitFor("!document.getElementById('progress-error').hidden","invalid import rejected");runner.removeMonitor(badMonitor);
            require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===50","Invalid import changed XP");
            ActivityMonitor openMonitor=picker(Intent.ACTION_OPEN_DOCUMENT,BACKUP);
            js("document.getElementById('import-progress').click()");
            waitFor("document.getElementById('dialog').dataset.kind==='import-preview'","native import preview");runner.removeMonitor(openMonitor);
            js("document.getElementById('confirm-import').click()");
            waitFor("!document.getElementById('home-view').hidden&&!document.getElementById('dialog').open","merge complete");
            require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===50","Import duplicated XP");
            require("!!localStorage.getItem('horizonte-before-import')","Import rollback copy missing");
            js("document.getElementById('settings-btn').click();document.getElementById('restore-import').click()");
            runner.runOnMainSync(()->activity.finish());launch();
            waitFor("document.querySelectorAll('.landscape-card').length===160&&document.fonts.status==='loaded'","restart after document monitors");
            js("document.getElementById('quick-start').click()");
            waitFor("!document.getElementById('game-view').hidden&&document.querySelectorAll('#pieces [data-id]').length===10","restored game");
            require("document.body.dataset.pieceSize==='large'&&document.querySelector('.piece-button').getBoundingClientRect().width>=108","Large pieces did not persist");
            dragLoose();
            waitFor("document.querySelectorAll('#pieces .is-on-table').length===1&&!document.getElementById('undo-btn').disabled","real touch drop");
            js("document.getElementById('undo-btn').click()");
            waitFor("document.querySelectorAll('#pieces .is-on-table').length===0","undo drop");
            dragLoose();
            waitFor("document.querySelectorAll('#pieces .is-on-table').length===1","second touch drop");
            js("document.getElementById('tools-btn').click();document.getElementById('tools-collect').click()");
            require("document.querySelectorAll('#pieces .is-on-table').length===0","Collect did not clear loose pieces");
            js("document.getElementById('tools-undo').click()");
            require("document.querySelectorAll('#pieces .is-on-table').length===1","Undo collect did not restore piece");
            js("document.getElementById('tools-apply').click();document.getElementById('undo-btn').click()");
            require("JSON.parse(localStorage.getItem('horizonte-v1')).xp===50&&document.getElementById('placed-label').textContent==='10 / 20'","Undo changed anchored pieces or XP");
            require("document.documentElement.scrollWidth<=innerWidth","Large-piece layout overflow");
            report.putString("stream","PASS: v1.0 to v1.1 upgrade preserves progress; Android document export/import; invalid-file rejection; preview, idempotent merge and rollback; large pieces; real touch loose drops, undo and recollect; anchored XP preserved.\n");
            runner.finish(Activity.RESULT_OK,report);
        }catch(Throwable error){
            String details="";try{details=js("({toast:document.getElementById('toast')?.textContent,error:document.getElementById('progress-error')?.textContent,bridge:typeof window.HorizonteAndroid?.exportProgress,url:location.href})");}catch(Exception ignored){}
            report.putString("stream","FAIL: "+error.toString()+" "+details+"\n");runner.finish(Activity.RESULT_CANCELED,report);
        }
    }
    private ActivityMonitor picker(String action,Uri result)throws Exception{
        IntentFilter filter=new IntentFilter(action);filter.addCategory(Intent.CATEGORY_OPENABLE);filter.addDataType("*/*");
        return runner.addMonitor(filter,new ActivityResult(Activity.RESULT_OK,new Intent().setData(result)),true);
    }
    private void launch(){activity=(MainActivity)runner.startActivitySync(new Intent(runner.getTargetContext(),MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}
    private String js(String source)throws Exception{
        CountDownLatch latch=new CountDownLatch(1);AtomicReference<String> value=new AtomicReference<>();
        runner.runOnMainSync(()->activity.getGameView().evaluateJavascript(source,result->{value.set(result);latch.countDown();}));
        if(!latch.await(10,TimeUnit.SECONDS))throw new AssertionError("JS callback timeout");return value.get();
    }
    private void require(String condition,String message)throws Exception{if(!"true".equals(js(condition)))throw new AssertionError(message);}
    private void waitFor(String condition,String message)throws Exception{long until=System.currentTimeMillis()+30000;do{if("true".equals(js(condition)))return;Thread.sleep(200);}while(System.currentTimeMillis()<until);throw new AssertionError("Timeout: "+message);}
    private void dragLoose()throws Exception{
        long focusDeadline=System.currentTimeMillis()+15000;
        while(!activity.hasWindowFocus()&&System.currentTimeMillis()<focusDeadline){
            AccessibilityNodeInfo root=runner.getUiAutomation().getRootInActiveWindow();
            if(root!=null&&!root.findAccessibilityNodeInfosByText("System UI").isEmpty()){
                for(AccessibilityNodeInfo node:root.findAccessibilityNodeInfosByText("Wait"))node.performAction(AccessibilityNodeInfo.ACTION_CLICK);
            }
            SystemClock.sleep(250);
        }
        if(!activity.hasWindowFocus())throw new AssertionError("Emulator window is obscured by another app");
        JSONArray points=new JSONArray(js("(()=>{const b=document.querySelector('#pieces [data-id]').getBoundingClientRect(),s=document.getElementById('board-stage').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,s.x+s.width/2,s.y+81,innerWidth];})()"));
        int[] location=new int[2];int[] width=new int[1];runner.runOnMainSync(()->{activity.getGameView().getLocationOnScreen(location);width[0]=activity.getGameView().getWidth();});
        float scale=(float)(width[0]/points.getDouble(4));
        float x1=(float)points.getDouble(0)*scale+location[0],y1=(float)points.getDouble(1)*scale+location[1];
        float x2=(float)points.getDouble(2)*scale+location[0],y2=(float)points.getDouble(3)*scale+location[1];
        long down=SystemClock.uptimeMillis();runner.sendPointerSync(MotionEvent.obtain(down,down,MotionEvent.ACTION_DOWN,x1,y1,0));
        for(int i=1;i<=18;i++){SystemClock.sleep(22);runner.sendPointerSync(MotionEvent.obtain(down,SystemClock.uptimeMillis(),MotionEvent.ACTION_MOVE,x1+(x2-x1)*i/18,y1+(y2-y1)*i/18,0));}
        runner.sendPointerSync(MotionEvent.obtain(down,SystemClock.uptimeMillis(),MotionEvent.ACTION_UP,x2,y2,0));
    }
}

