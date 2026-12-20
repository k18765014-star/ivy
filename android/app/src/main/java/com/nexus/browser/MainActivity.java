package com.nexus.browser;

import android.app.*;
import android.os.*;
import android.content.*;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.*;
import android.view.inputmethod.*;
import android.webkit.*;
import android.widget.*;
import android.text.*;
import java.util.*;

public class MainActivity extends Activity {
    LinearLayout root, top, controls, bottom;
    EditText address;
    FrameLayout webHost;
    TextView title, tabCount;
    final ArrayList<WebView> tabs = new ArrayList<>();
    final ArrayList<String> history = new ArrayList<>();
    final ArrayList<String> bookmarks = new ArrayList<>();
    int active = 0;
    boolean lightGlass = false;
    int bg = Color.rgb(9,12,19), fg = Color.rgb(239,244,251);
    android.content.SharedPreferences prefs;

    int dp(float v){ return (int)(v*getResources().getDisplayMetrics().density+.5f); }
    GradientDrawable shape(int color,int stroke,int radius){
        GradientDrawable d=new GradientDrawable(); d.setColor(color); d.setCornerRadius(dp(radius));
        if(stroke!=0)d.setStroke(dp(1),stroke); return d;
    }
    TextView button(String text){
        TextView v=new TextView(this);v.setText(text);v.setTextColor(fg);v.setTextSize(17);
        v.setGravity(Gravity.CENTER);v.setBackground(shape(0x332a3444,0x446b7b91,13));
        v.setPadding(dp(10),dp(8),dp(10),dp(8));return v;
    }
    LinearLayout row(){LinearLayout l=new LinearLayout(this);l.setOrientation(LinearLayout.HORIZONTAL);l.setGravity(Gravity.CENTER_VERTICAL);return l;}
    void click(TextView v,Runnable r){v.setOnClickListener(w->r.run());}
    @Override public void onCreate(Bundle b){
        super.onCreate(b); getWindow().setStatusBarColor(Color.rgb(8,11,17));getWindow().setNavigationBarColor(Color.rgb(8,11,17));
        prefs=getSharedPreferences("sakura",MODE_PRIVATE);
        for(String x:prefs.getStringSet("bookmarks",new HashSet<String>()))bookmarks.add(x);
        for(String x:prefs.getStringSet("history",new HashSet<String>()))history.add(x);
        build(); newTab("https://duckduckgo.com");
    }
    void build(){
        root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(10),dp(8),dp(10),dp(6));
        root.setBackground(new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{0xff111a28,0xff080b12,0xff151321}));
        setContentView(root);
        top=row(); top.setPadding(dp(5),dp(4),dp(5),dp(4));top.setBackground(shape(0x552a3444,0x55ffffff,18));
        TextView brand=new TextView(this);brand.setText("✦ SAKURA");brand.setTextColor(fg);brand.setTypeface(null,Typeface.BOLD);brand.setTextSize(15);
        top.addView(brand,new LinearLayout.LayoutParams(0,dp(42),1));
        tabCount=button("1");top.addView(tabCount,new LinearLayout.LayoutParams(dp(42),dp(38)));
        click(tabCount,()->showTabs());
        TextView plus=button("+");LinearLayout.LayoutParams pp=new LinearLayout.LayoutParams(dp(42),dp(38));pp.leftMargin=dp(6);top.addView(plus,pp);click(plus,()->newTab("about:blank"));
        root.addView(top,new LinearLayout.LayoutParams(-1,dp(52)));
        LinearLayout bar=row();bar.setPadding(dp(5),dp(6),dp(5),dp(6));
        TextView back=button("‹");bar.addView(back,new LinearLayout.LayoutParams(dp(40),dp(42)));click(back,()->{if(current().canGoBack())current().goBack();});
        TextView forward=button("›");LinearLayout.LayoutParams fp=new LinearLayout.LayoutParams(dp(40),dp(42));fp.leftMargin=dp(5);bar.addView(forward,fp);click(forward,()->{if(current().canGoForward())current().goForward();});
        TextView reload=button("↻");LinearLayout.LayoutParams rp=new LinearLayout.LayoutParams(dp(40),dp(42));rp.leftMargin=dp(5);bar.addView(reload,rp);click(reload,()->current().reload());
        address=new EditText(this);address.setSingleLine(true);address.setTextColor(fg);address.setHintTextColor(0xff9aa8bb);address.setHint("Поиск или адрес сайта");address.setTextSize(14);
        address.setPadding(dp(13),0,dp(10),0);address.setSelectAllOnFocus(true);address.setBackground(shape(0x77313b4c,0x667f91a8,15));
        LinearLayout.LayoutParams ap=new LinearLayout.LayoutParams(0,dp(42),1);ap.leftMargin=dp(7);bar.addView(address,ap);
        address.setImeOptions(EditorInfo.IME_ACTION_GO);address.setOnEditorActionListener((v,a,e)->{if(a==EditorInfo.IME_ACTION_GO||e!=null&&e.getKeyCode()==KeyEvent.KEYCODE_ENTER){navigate(address.getText().toString());((InputMethodManager)getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(address.getWindowToken(),0);return true;}return false;});
        TextView menu=button("⋯");LinearLayout.LayoutParams mp=new LinearLayout.LayoutParams(dp(40),dp(42));mp.leftMargin=dp(5);bar.addView(menu,mp);click(menu,()->showMenu(menu));
        root.addView(bar);
        webHost=new FrameLayout(this);LinearLayout.LayoutParams wp=new LinearLayout.LayoutParams(-1,0,1);wp.topMargin=dp(4);wp.bottomMargin=dp(7);root.addView(webHost,wp);
        bottom=row();bottom.setGravity(Gravity.CENTER);bottom.setPadding(dp(8),dp(6),dp(8),dp(6));bottom.setBackground(shape(0x55232d3d,0x44ffffff,20));
        String[] labels={"⌂","☆","◷","▣"};String[] actions={"home","bookmark","history","tabs"};
        for(int i=0;i<labels.length;i++){final String action=actions[i];TextView v=button(labels[i]);LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,dp(42),1);lp.setMargins(dp(4),0,dp(4),0);bottom.addView(v,lp);click(v,()->{if(action.equals("home"))showHome();else if(action.equals("bookmark"))addBookmark();else if(action.equals("history"))showList("История",history);else showTabs();});}
        root.addView(bottom,new LinearLayout.LayoutParams(-1,dp(54)));
    }
    WebView current(){return tabs.get(active);}
    void newTab(String url){
        WebView w=new WebView(this);w.setBackgroundColor(Color.TRANSPARENT);
        WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setDatabaseEnabled(true);
        s.setSupportZoom(true);s.setBuiltInZoomControls(true);s.setDisplayZoomControls(false);s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportMultipleWindows(false);
        w.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return false;}
            @Override public void onPageStarted(WebView v,String u,android.graphics.Bitmap f){if(v==current())address.setText(u);}
            @Override public void onPageFinished(WebView v,String u){if(v==current()){address.setText(u);title.setText(v.getTitle()==null?"SAKURA":v.getTitle());}addHistory(u);}
        });
        w.setWebChromeClient(new WebChromeClient(){@Override public void onReceivedTitle(WebView v,String t){if(v==current())title.setText(t);}});
        tabs.add(w);active=tabs.size()-1;webHost.addView(w,new FrameLayout.LayoutParams(-1,-1));
        title=new TextView(this);title.setVisibility(View.GONE);
        tabCount.setText(""+tabs.size());if(url.equals("about:blank"))showHome();else w.loadUrl(url);
    }
    void navigate(String raw){
        String q=raw.trim();if(q.isEmpty())return;
        if(!q.matches("(?i)^[a-z][a-z0-9+.-]*://.*$")&&!q.startsWith("about:")){
            if(q.contains(".")&&!q.contains(" "))q="https://"+q;else q="https://duckduckgo.com/?q="+android.net.Uri.encode(q);
        }
        current().loadUrl(q);
    }
    void showHome(){
        String page="<html><meta name='viewport' content='width=device-width, initial-scale=1'><body style='margin:0;background:radial-gradient(ellipse at 70% 15%,#52647a88,transparent 35%),linear-gradient(145deg,#080b12,#1b2432 55%,#090b12);color:#f2f5fb;font-family:Arial;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center'><div style='padding:30px;border:1px solid #ffffff33;background:#ffffff12;border-radius:28px;backdrop-filter:blur(24px)'><div style='font-size:48px'>✦</div><h1 style='letter-spacing:8px'>SAKURA</h1><p style='color:#aab8ca'>Your world. Your way.</p><form action='https://duckduckgo.com/'><input name='q' placeholder='Поиск в интернете' style='padding:15px;border-radius:16px;border:1px solid #ffffff44;background:#ffffff20;color:white;width:80%'></form></div></body></html>";
        current().loadDataWithBaseURL("https://duckduckgo.com",page,"text/html","UTF-8",null);
        address.setText("");
    }
    void addHistory(String u){if(u==null||!u.startsWith("http"))return;history.remove(u);history.add(0,u);while(history.size()>300)history.remove(history.size()-1);saveSets();}
    void addBookmark(){String u=current().getUrl();if(u==null||!u.startsWith("http"))return;if(!bookmarks.contains(u))bookmarks.add(0,u);saveSets();Toast.makeText(this,"Добавлено в закладки",Toast.LENGTH_SHORT).show();}
    void saveSets(){prefs.edit().putStringSet("bookmarks",new HashSet<>(bookmarks)).putStringSet("history",new HashSet<>(history)).apply();}
    void showTabs(){
        String[] names=new String[tabs.size()+1];for(int i=0;i<tabs.size();i++){String t=tabs.get(i).getTitle();names[i]=(i==active?"● ":"")+((t==null||t.isEmpty())?"Новая вкладка":t);}
        names[tabs.size()]="+ Новая вкладка";
        new AlertDialog.Builder(this).setTitle("Вкладки SAKURA").setItems(names,(d,n)->{if(n==tabs.size())newTab("about:blank");else switchTab(n);}).setNeutralButton("Закрыть текущую",(d,w)->closeTab()).show();
    }
    void switchTab(int n){if(n<0||n>=tabs.size())return;for(WebView w:tabs)w.setVisibility(View.GONE);active=n;current().setVisibility(View.VISIBLE);tabCount.setText(""+tabs.size());address.setText(current().getUrl());}
    void closeTab(){if(tabs.size()==1){current().loadUrl("about:blank");showHome();return;}WebView w=tabs.remove(active);webHost.removeView(w);w.destroy();active=Math.max(0,active-1);switchTab(active);}
    void showList(String name,ArrayList<String> items){
        if(items.isEmpty()){new AlertDialog.Builder(this).setTitle(name).setMessage("Пока пусто").setPositiveButton("OK",null).show();return;}
        String[] a=items.toArray(new String[0]);new AlertDialog.Builder(this).setTitle(name).setItems(a,(d,n)->{newTab(a[n]);});
    }
    void showMenu(View anchor){
        PopupMenu p=new PopupMenu(this,anchor);p.getMenu().add("Закладки");p.getMenu().add("История");p.getMenu().add("Новая вкладка");p.getMenu().add("Настройки оформления");p.getMenu().add("Домашняя страница");p.getMenu().add("Закрыть вкладку");
        p.setOnMenuItemClickListener(i->{String x=i.getTitle().toString();if(x.equals("Закладки"))showList(x,bookmarks);else if(x.equals("История"))showList(x,history);else if(x.equals("Новая вкладка"))newTab("about:blank");else if(x.equals("Домашняя страница"))showHome();else if(x.equals("Закрыть вкладку"))closeTab();else showSettings();return true;});p.show();
    }
    void showSettings(){
        String[] options={"Liquid Glass — тёмное стекло","Liquid Glass — светлое стекло"};
        new AlertDialog.Builder(this).setTitle("Оформление SAKURA").setItems(options,(d,n)->{
            lightGlass=n==1;int panel=lightGlass?0x66ffffff:0x552a3444;int stroke=lightGlass?0x99ffffff:0x55ffffff;
            top.setBackground(shape(panel,stroke,18));bottom.setBackground(shape(panel,stroke,20));
            Toast.makeText(this,lightGlass?"Светлое стекло":"Тёмное стекло",Toast.LENGTH_SHORT).show();
        }).show();
    }
    @Override public void onBackPressed(){if(current().canGoBack())current().goBack();else if(tabs.size()>1)closeTab();else super.onBackPressed();}
    @Override protected void onDestroy(){for(WebView w:tabs)w.destroy();super.onDestroy();}
}
