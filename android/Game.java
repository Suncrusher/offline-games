package de.spielbucht.puzzle;
import android.webkit.*;
public class Game extends android.app.Activity {
 public void onCreate(android.os.Bundle b){
  super.onCreate(b);
  WebView w=new WebView(this);
  w.setBackgroundColor(0xff072638);
  w.getSettings().setJavaScriptEnabled(true);
  w.getSettings().setAllowFileAccess(false);
  w.getSettings().setAllowContentAccess(false);
  w.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,String url){return true;}
  });
  w.setWebChromeClient(new WebChromeClient(){
   public boolean onJsPrompt(WebView v,String url,String msg,String value,JsPromptResult r){
    if(!"file:///android_asset/index.html".equals(url))return false;
    android.content.SharedPreferences p=getSharedPreferences("levels",0);
    if(value!=null&&value.matches("[a-z0-9_]{1,32}[.]state")){
     if(msg.equals("get")) r.confirm(p.getString(value,"null"));
     else if(msg.length()<50000) r.confirm(""+p.edit().putString(value,msg).commit());
     else r.cancel();
     return true;
    }
    if(value==null||!value.matches("[a-z0-9_]{1,32}[.]done")){r.cancel();return true;}
    if(msg.equals("get"))r.confirm(""+p.getInt(value,0));
    else if(msg.matches("[0-9]{1,3}"))r.confirm(""+p.edit().putInt(value,Integer.parseInt(msg)).commit());
    else r.cancel();
    return true;
   }
  });
  w.getSettings().setUserAgentString(w.getSettings().getUserAgentString()+" SpielbuchtApp");
  setContentView(w);
  w.loadUrl("file:///android_asset/index.html");
 }
}
