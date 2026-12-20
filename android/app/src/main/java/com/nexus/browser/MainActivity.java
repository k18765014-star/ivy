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
        v.setGravity(Gravity.CENTER);v.setBackground(shape(0x44fff0f6,0x88fff0f6,13));
        v.setPadding(dp(10),dp(8),dp(10),dp(8));return v;
    }
    LinearLayout row(){LinearLayout l=new LinearLayout(this);l.setOrientation(LinearLayout.HORIZONTAL);l.setGravity(Gravity.CENTER_VERTICAL);return l;}
    void click(TextView v,Runnable r){v.setOnClickListener(w->r.run());}
    @Override public void onCreate(Bundle b){
        super.onCreate(b); getWindow().setStatusBarColor(Color.rgb(91,48,70));getWindow().setNavigationBarColor(Color.rgb(48,29,46));
        prefs=getSharedPreferences("sakura",MODE_PRIVATE);
        for(String x:prefs.getStringSet("bookmarks",new HashSet<String>()))bookmarks.add(x);
        for(String x:prefs.getStringSet("history",new HashSet<String>()))history.add(x);
        build(); newTab("https://duckduckgo.com");
    }
    void build(){
        root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(10),dp(8),dp(10),dp(6));
        root.setBackground(new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{0xfff1c5d6,0xffd88fac,0xff39263b}));
        setContentView(root);
        top=row(); top.setPadding(dp(5),dp(4),dp(5),dp(4));top.setBackground(shape(0x44fff0f6,0x99fff0f6,18));
        TextView brand=new TextView(this);brand.setText("🌸 SAKURA");brand.setTextColor(fg);brand.setTypeface(null,Typeface.BOLD);brand.setTextSize(15);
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
        bottom=row();bottom.setGravity(Gravity.CENTER);bottom.setPadding(dp(8),dp(6),dp(8),dp(6));bottom.setBackground(shape(0x44f9dce8,0x88fff0f6,20));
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
        String page="<html><meta name='viewport' content='width=device-width, initial-scale=1'><body style='margin:0;overflow:hidden;background:linear-gradient(180deg,#f8dce8 0%,#e9b5cb 43%,#8d5b78 76%,#302234 100%);color:#fff8fb;font-family:Arial;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;position:relative'><div style='position:absolute;inset:0;background:radial-gradient(ellipse at 75% 16%,#fff9,transparent 35%),linear-gradient(180deg,transparent 62%,#33223899)'></div><svg viewBox='0 0 420 760' preserveAspectRatio='xMidYMid slice' style='position:absolute;inset:0;width:100%;height:100%;opacity:.9'><path d='M320 760Q300 560 340 350Q360 220 310 90M340 400Q245 300 180 230M330 300Q390 220 420 180M320 520Q220 450 130 410' fill='none' stroke='#463044' stroke-width='24' stroke-linecap='round'/><g fill='#f8c3d8'><circle cx='310' cy='100' r='42'/><circle cx='350' cy='135' r='38'/><circle cx='270' cy='160' r='48'/><circle cx='190' cy='230' r='43'/><circle cx='150' cy='190' r='36'/><circle cx='395' cy='180' r='42'/><circle cx='370' cy='250' r='35'/><circle cx='235' cy='330' r='38'/><circle cx='120' cy='410' r='32'/></g><g fill='#fff0f6'><circle cx='290' cy='90' r='13'/><circle cx='350' cy='125' r='12'/><circle cx='270' cy='145' r='14'/><circle cx='185' cy='215' r='12'/><circle cx='400' cy='165' r='12'/></g><g fill='#fff5fa' opacity='.9'><circle cx='55' cy='140' r='4'/><circle cx='100' cy='270' r='5'/><circle cx='45' cy='370' r='3'/><circle cx='210' cy='90' r='4'/><circle cx='380' cy='350' r='4'/></g></svg><div style='position:relative;z-index:2;width:84%;padding:28px 20px;border:1px solid #fff9;background:#ffffff25;border-radius:30px;backdrop-filter:blur(24px);box-shadow:0 20px 70px #48273d55'><div style='font-size:44px;text-shadow:0 6px 25px #8d466a'>🌸</div><h1 style='letter-spacing:9px;font-size:30px;margin:12px 0'>SAKURA</h1><p style='color:#fff0f6;letter-spacing:2px;font-size:11px'>BROWSER · BLOSSOM EDITION</p><form action='https://duckduckgo.com/'><input name='q' placeholder='Поиск или адрес сайта' style='box-sizing:border-box;padding:16px;border-radius:18px;border:1px solid #fff9;background:#ffffff35;color:#542c43;width:100%;outline:none;font-size:15px'></form></div></body></html>";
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
            lightGlass=n==1;int panel=lightGlass?0x77ffffff:0x44fff0f6;int stroke=lightGlass?0xccffffff:0x88fff0f6;
            top.setBackground(shape(panel,stroke,18));bottom.setBackground(shape(panel,stroke,20));
            Toast.makeText(this,lightGlass?"Светлое стекло":"Тёмное стекло",Toast.LENGTH_SHORT).show();
        }).show();
    }
    @Override public void onBackPressed(){if(current().canGoBack())current().goBack();else if(tabs.size()>1)closeTab();else super.onBackPressed();}
    @Override protected void onDestroy(){for(WebView w:tabs)w.destroy();super.onDestroy();}
}
