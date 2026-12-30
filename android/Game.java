package de.spielbucht.puzzle;
import android.webkit.*;
public class Game extends android.app.Activity {
 private WebView w;
 private boolean about;
 @Override public void onBackPressed(){
  if(about)w.loadUrl("javascript:document.getElementById('about').close()");
  else super.onBackPressed();
 }
 public void onCreate(android.os.Bundle b){
  super.onCreate(b);
  w=new WebView(this);
  w.setBackgroundColor(0xff072638);
  w.getSettings().setJavaScriptEnabled(true);
  w.getSettings().setAllowFileAccess(false);
  w.getSettings().setAllowContentAccess(false);
  w.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,String url){
    if(!about || !"file:///android_asset/index.html".equals(v.getUrl()))return true;
    String repo="https://github.com/Suncrusher/offline-games";
    try{
     String version=getPackageManager().getPackageInfo(getPackageName(),0).versionName;
     if(repo.equals(url)||(repo+"/releases/tag/v"+version).equals(url)){
      android.content.Intent link=new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse(url));
      link.addCategory(android.content.Intent.CATEGORY_BROWSABLE);
      startActivity(link);
     }
    }catch(android.content.pm.PackageManager.NameNotFoundException | android.content.ActivityNotFoundException e){
     android.widget.Toast.makeText(Game.this,"Link konnte nicht geöffnet werden",android.widget.Toast.LENGTH_SHORT).show();
    }
    return true;
   }
  });
  w.setWebChromeClient(new WebChromeClient(){
   public boolean onJsPrompt(WebView v,String url,String msg,String value,JsPromptResult r){
    if(!"file:///android_asset/index.html".equals(url))return false;
    if("about".equals(value)){
     about="open".equals(msg);
     r.confirm("ok");
     return true;
    }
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
