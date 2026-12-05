package org.wargrid.app;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.*;
import android.widget.Toast;

public final class MainActivity extends Activity {
    private static final String HOME = "https://girodayzzzz.github.io/TTM-Tactical/";
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private boolean trusted(Uri u) {
        return "https".equals(u.getScheme()) && "girodayzzzz.github.io".equals(u.getHost())
            && (u.getPort() == -1 || u.getPort() == 443) && u.getUserInfo() == null
            && u.getPath() != null && u.getPath().startsWith("/TTM-Tactical/");
    }
    private boolean external(Uri u) {
        if (trusted(u)) return false;
        if ("https".equals(u.getScheme()) && u.getHost() != null && u.getUserInfo() == null) {
            try { startActivity(new Intent(Intent.ACTION_VIEW, u)); }
            catch (Exception e) { Toast.makeText(this, "No browser available", Toast.LENGTH_SHORT).show(); }
        }
        return true;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xff05090d);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        try { String v=getPackageManager().getPackageInfo(getPackageName(),0).versionName; settings.setUserAgentString(settings.getUserAgentString()+" WARGRIDNative/Android/"+v); } catch(Exception ignored) {}
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setGeolocationEnabled(false);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        WebView.setWebContentsDebuggingEnabled(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest r) {
                if(r.isForMainFrame() && r.hasGesture() && "tel:112".equals(r.getUrl().toString())) { try { startActivity(new Intent(Intent.ACTION_DIAL,r.getUrl())); } catch(Exception ignored) {} return true; }
                return r.isForMainFrame() && external(r.getUrl());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) { r.deny(); }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback=callback;
                try {
                    Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json");
                    startActivityForResult(i,42); return true;
                } catch (Exception e) { fileCallback.onReceiveValue(null); fileCallback=null; return false; }
            }
        });
        web.setDownloadListener((url, agent, disposition, mime, length) -> {
            Uri u=Uri.parse(url);
            if ("https".equals(u.getScheme())) { try { startActivity(new Intent(Intent.ACTION_VIEW,u)); } catch(Exception ignored) {} }
            else Toast.makeText(this,"Local backup export requires the web version in a browser.",Toast.LENGTH_LONG).show();
        });
        setContentView(web); immersive(); web.loadUrl(HOME);
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request,result,data);
        if (request==42 && fileCallback!=null) {
            fileCallback.onReceiveValue(result==RESULT_OK && data!=null && data.getData()!=null ? new Uri[]{data.getData()} : null);
            fileCallback=null;
        }
    }
    private void immersive() {
        if(Build.VERSION.SDK_INT>=30){
            WindowInsetsController c=getWindow().getInsetsController();
            if(c!=null){c.hide(WindowInsets.Type.systemBars());c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);}
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if(focus) immersive(); }
    @Override protected void onPause(){super.onPause();web.onPause();}
    @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
    @Override public void onBackPressed() {
        if(web.canGoBack()) web.goBack();
        else new AlertDialog.Builder(this).setTitle("Exit WARGRID?").setNegativeButton("Stay",null).setPositiveButton("Exit",(d,w)->finish()).show();
    }
    @Override protected void onDestroy(){if(web!=null)web.destroy();super.onDestroy();}
}
