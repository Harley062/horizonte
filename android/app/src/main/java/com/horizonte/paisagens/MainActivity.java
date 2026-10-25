package com.horizonte.paisagens;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.util.Base64;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.JavascriptInterface;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;
import java.util.HashMap;
import java.util.Map;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "appassets.androidplatform.net";
    private static final String START = "https://" + ORIGIN + "/assets/index.html";
    private FrameLayout root;
    private WebView gameView;
    private static final int IMPORT_PROGRESS=41, EXPORT_PROGRESS=42, IMPORT_PHOTO=43, MAX_PROGRESS_BYTES=4_000_000;
    private final ExecutorService fileWorker=Executors.newSingleThreadExecutor();
    private String pendingExport, queuedPageEvent;
    private boolean pageReady;

    @Override public void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(244, 246, 239));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            getWindow().getInsetsController().setSystemBarsAppearance(
                WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS |
                WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS |
                WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets safe = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return insets;
            });
            root.requestApplyInsets();
        } else {
            root.setFitsSystemWindows(true);
            int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            root.setSystemUiVisibility(flags);
        }
        createGameView();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
    }

    private void createGameView() {
        pageReady=false;
        gameView = new WebView(this);
        gameView.setBackgroundColor(Color.rgb(244, 246, 239));
        gameView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        gameView.setHorizontalScrollBarEnabled(false);
        gameView.setVerticalScrollBarEnabled(false);
        WebSettings settings = gameView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        settings.setMediaPlaybackRequiresUserGesture(true);
        gameView.addJavascriptInterface(new ProgressFiles(), "HorizonteAndroid");
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", this::assetResponse).build();
        gameView.setWebChromeClient(new WebChromeClient());
        gameView.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                pageReady=true;
                if(queuedPageEvent!=null){view.evaluateJavascript(queuedPageEvent,null);queuedPageEvent=null;}
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                WebResourceResponse response = loader.shouldInterceptRequest(request.getUrl());
                return response != null ? response : emptyResponse(403, "Forbidden");
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) && ORIGIN.equals(uri.getHost())) return false;
                if (request.hasGesture() && ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme()))) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (ActivityNotFoundException e) { Toast.makeText(MainActivity.this, "Nenhum navegador disponível", Toast.LENGTH_SHORT).show(); }
                }
                return true;
            }
            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                root.removeView(view);
                view.destroy();
                gameView = null;
                new AlertDialog.Builder(MainActivity.this).setTitle("Vamos retomar?")
                    .setMessage("O jogo precisa recarregar. Seu progresso salvo será mantido.")
                    .setPositiveButton("Reabrir", (dialog, which) -> createGameView())
                    .setNegativeButton("Sair", (dialog, which) -> finish()).show();
                return true;
            }
        });
        root.addView(gameView, new FrameLayout.LayoutParams(-1, -1));
        gameView.loadUrl(START);
    }

    private WebResourceResponse assetResponse(String path) {
        if (path.startsWith("/") || path.contains("..") || path.contains("\\")) return emptyResponse(403, "Forbidden");
        String mime = "application/octet-stream";
        if (path.endsWith(".html")) mime = "text/html";
        else if (path.endsWith(".mjs") || path.endsWith(".js")) mime = "application/javascript";
        else if (path.endsWith(".css")) mime = "text/css";
        else if (path.endsWith(".json")) mime = "application/json";
        else if (path.endsWith(".png")) mime = "image/png";
        else if (path.endsWith(".jpg") || path.endsWith(".jpeg")) mime = "image/jpeg";
        else if (path.endsWith(".svg")) mime = "image/svg+xml";
        else if (path.endsWith(".ttf")) mime = "font/ttf";
        else if (path.endsWith(".txt") || path.endsWith(".md")) mime = "text/plain";
        try {
            Map<String, String> headers = new HashMap<>();
            headers.put("X-Content-Type-Options", "nosniff");
            headers.put("Content-Security-Policy", "default-src 'self' data:; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'; frame-src 'none'");
            return new WebResourceResponse(mime, "UTF-8", 200, "OK", headers, getAssets().open(path));
        } catch (IOException e) { return emptyResponse(404, "Not Found"); }
    }

    private WebResourceResponse emptyResponse(int status, String reason) {
        return new WebResourceResponse("text/plain", "UTF-8", status, reason, null, new ByteArrayInputStream(new byte[0]));
    }

    private boolean trustedPage(){
        if(gameView==null)return false;
        Uri uri=Uri.parse(gameView.getUrl()==null?"":gameView.getUrl());
        return "https".equals(uri.getScheme())&&ORIGIN.equals(uri.getHost())&&"/assets/index.html".equals(uri.getPath());
    }

    public final class ProgressFiles {
        @JavascriptInterface public void importPhoto(){
            runOnUiThread(()->{
                if(!trustedPage())return;
                Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("image/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"image/jpeg","image/png","image/webp"});
                try{startActivityForResult(intent,IMPORT_PHOTO);}
                catch(ActivityNotFoundException error){Toast.makeText(MainActivity.this,"Nenhuma galeria disponível",Toast.LENGTH_LONG).show();}
            });
        }
        @JavascriptInterface public void exportProgress(String json){
            if(json==null||json.length()>MAX_PROGRESS_BYTES)return;
            try{JSONObject file=new JSONObject(json);if(!"horizonte-progress".equals(file.optString("format"))||file.optInt("version")!=1||file.optJSONObject("data")==null)return;}
            catch(Exception error){return;}
            runOnUiThread(()->{
                if(!trustedPage())return;
                pendingExport=json;
                String day=new SimpleDateFormat("yyyy-MM-dd",Locale.ROOT).format(new Date());
                Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,"horizonte-progresso-"+day+".json");
                try{startActivityForResult(intent,EXPORT_PROGRESS);}
                catch(ActivityNotFoundException error){pendingExport=null;Toast.makeText(MainActivity.this,"Nenhum seletor de arquivos disponível",Toast.LENGTH_LONG).show();}
            });
        }
        @JavascriptInterface public void importProgress(){
            runOnUiThread(()->{
                if(!trustedPage())return;
                Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/plain","application/octet-stream"});
                try{startActivityForResult(intent,IMPORT_PROGRESS);}
                catch(ActivityNotFoundException error){Toast.makeText(MainActivity.this,"Nenhum seletor de arquivos disponível",Toast.LENGTH_LONG).show();}
            });
        }
    }

    private void pageEvent(String javascript){
        runOnUiThread(()->{if(gameView!=null&&pageReady)gameView.evaluateJavascript(javascript,null);else queuedPageEvent=javascript;});
    }

    @Override @SuppressWarnings("deprecation") public void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request!=IMPORT_PROGRESS&&request!=EXPORT_PROGRESS&&request!=IMPORT_PHOTO)return;
        String export=pendingExport;if(request==EXPORT_PROGRESS)pendingExport=null;
        if(result!=RESULT_OK||data==null||data.getData()==null)return;
        Uri uri=data.getData();if(!"content".equals(uri.getScheme()))return;
        fileWorker.execute(()->{
            try{
                if(request==IMPORT_PHOTO){
                    importPhotoFile(uri);
                }else if(request==EXPORT_PROGRESS){
                    if(export==null)throw new IOException("Export interrupted");
                    byte[] bytes=export.getBytes(StandardCharsets.UTF_8);if(bytes.length>MAX_PROGRESS_BYTES)throw new IOException("File too large");
                    try(OutputStream stream=getContentResolver().openOutputStream(uri,"wt")){if(stream==null)throw new IOException("Cannot save file");stream.write(bytes);}
                    pageEvent("window.dispatchEvent(new CustomEvent('horizonte-native-export',{detail:{ok:true}}))");
                }else{
                    ByteArrayOutputStream buffer=new ByteArrayOutputStream();
                    try(InputStream stream=getContentResolver().openInputStream(uri)){
                        if(stream==null)throw new IOException("Cannot read file");
                        byte[] chunk=new byte[8192];int read;
                        while((read=stream.read(chunk))!=-1){if(buffer.size()+read>MAX_PROGRESS_BYTES)throw new IOException("File too large");buffer.write(chunk,0,read);}
                    }
                    String text=buffer.toString(StandardCharsets.UTF_8.name());
                    pageEvent("window.dispatchEvent(new CustomEvent('horizonte-progress-file',{detail:"+JSONObject.quote(text)+"}))");
                }
            }catch(Exception error){
                if(request==IMPORT_PHOTO)pageEvent("window.dispatchEvent(new CustomEvent('horizonte-photo-error'))");
                else if(request==EXPORT_PROGRESS)pageEvent("window.dispatchEvent(new CustomEvent('horizonte-native-export',{detail:{ok:false}}))");
                else runOnUiThread(()->Toast.makeText(MainActivity.this,"Não foi possível ler o arquivo. Escolha um progresso do Horizonte de até 4 MB.",Toast.LENGTH_LONG).show());
            }
        });
    }

    private void importPhotoFile(Uri uri)throws IOException{
        ByteArrayOutputStream input=new ByteArrayOutputStream();
        try(InputStream stream=getContentResolver().openInputStream(uri)){
            if(stream==null)throw new IOException("Cannot read photo");
            byte[] chunk=new byte[8192];int read;
            while((read=stream.read(chunk))!=-1){if(input.size()+read>20_000_000)throw new IOException("Photo too large");input.write(chunk,0,read);}
        }
        byte[] bytes=input.toByteArray();BitmapFactory.Options options=new BitmapFactory.Options();options.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(bytes,0,bytes.length,options);
        if(options.outWidth<64||options.outHeight<64||(long)options.outWidth*options.outHeight>100_000_000L)throw new IOException("Invalid photo dimensions");
        options.inJustDecodeBounds=false;options.inSampleSize=1;
        while(Math.max(options.outWidth,options.outHeight)/options.inSampleSize>2000)options.inSampleSize*=2;
        options.inPreferredConfig=Bitmap.Config.ARGB_8888;
        Bitmap bitmap=BitmapFactory.decodeByteArray(bytes,0,bytes.length,options);if(bitmap==null)throw new IOException("Unsupported photo");
        try{
            int orientation=ExifInterface.ORIENTATION_NORMAL;
            try{orientation=new ExifInterface(new ByteArrayInputStream(bytes)).getAttributeInt(ExifInterface.TAG_ORIENTATION,ExifInterface.ORIENTATION_NORMAL);}catch(IOException ignored){}
            Matrix matrix=new Matrix();
            switch(orientation){
                case ExifInterface.ORIENTATION_FLIP_HORIZONTAL:matrix.setScale(-1,1);break;
                case ExifInterface.ORIENTATION_ROTATE_180:matrix.setRotate(180);break;
                case ExifInterface.ORIENTATION_FLIP_VERTICAL:matrix.setScale(1,-1);break;
                case ExifInterface.ORIENTATION_TRANSPOSE:matrix.setRotate(90);matrix.postScale(-1,1);break;
                case ExifInterface.ORIENTATION_ROTATE_90:matrix.setRotate(90);break;
                case ExifInterface.ORIENTATION_TRANSVERSE:matrix.setRotate(-90);matrix.postScale(-1,1);break;
                case ExifInterface.ORIENTATION_ROTATE_270:matrix.setRotate(-90);break;
                default:break;
            }
            if(!matrix.isIdentity()){Bitmap oriented=Bitmap.createBitmap(bitmap,0,0,bitmap.getWidth(),bitmap.getHeight(),matrix,true);if(oriented!=bitmap){bitmap.recycle();bitmap=oriented;}}
            ByteArrayOutputStream output=new ByteArrayOutputStream();bitmap.compress(Bitmap.CompressFormat.JPEG,85,output);
            String data="data:image/jpeg;base64,"+Base64.encodeToString(output.toByteArray(),Base64.NO_WRAP);
            pageEvent("window.dispatchEvent(new CustomEvent('horizonte-photo-file',{detail:"+JSONObject.quote(data)+"}))");
        }finally{bitmap.recycle();}
    }

    private void handleBack() {
        if (gameView == null) { finish(); return; }
        gameView.evaluateJavascript("(()=>{const d=document.getElementById('dialog');if(d&&d.open){document.getElementById('dialog-close').click();return true;}for(const [view,button] of [['entry-view','entry-back'],['preparation-view','prep-back'],['game-view','back-btn']]){const page=document.getElementById(view),back=document.getElementById(button);if(page&&!page.hidden&&back){back.click();return true;}}return false;})()",
            handled -> { if (!"true".equals(handled)) finish(); });
    }

    @Override @SuppressWarnings("deprecation") public void onBackPressed() { handleBack(); }
    @Override protected void onPause() {
        if (gameView != null) {
            gameView.evaluateJavascript("window.dispatchEvent(new Event('pagehide'));window.dispatchEvent(new CustomEvent('horizonte-app-active',{detail:false}))", null);
            gameView.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() { super.onResume(); if (gameView != null) {gameView.onResume();gameView.evaluateJavascript("window.dispatchEvent(new CustomEvent('horizonte-app-active',{detail:true}))",null);} }
    @Override protected void onDestroy() {
        fileWorker.shutdown();
        if (gameView != null) { root.removeView(gameView); gameView.destroy(); gameView = null; }
        super.onDestroy();
    }
    public WebView getGameView() { return gameView; }
}
