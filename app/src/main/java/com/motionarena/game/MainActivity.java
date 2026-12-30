package com.motionarena.game;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import androidx.webkit.WebViewAssetLoader;
public class MainActivity extends Activity {
  protected void onCreate(Bundle b){super.onCreate(b);getWindow().addFlags(128);
    if(checkSelfPermission("android.permission.CAMERA")!=0)requestPermissions(new String[]{"android.permission.CAMERA"},1);else load();}
  public void onRequestPermissionsResult(int c,String[] p,int[] r){load();}
  void load(){WebView w=new WebView(this);setContentView(w);
    WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);
    final WebViewAssetLoader l=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
    w.setWebViewClient(new WebViewClient(){public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest q){return l.shouldInterceptRequest(q.getUrl());}});
    w.setWebChromeClient(new WebChromeClient(){public void onPermissionRequest(PermissionRequest q){q.grant(q.getResources());}});
    w.loadUrl("https://appassets.androidplatform.net/assets/index.html");}
}
