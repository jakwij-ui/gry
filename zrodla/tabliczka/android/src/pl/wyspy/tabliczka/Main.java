package pl.wyspy.tabliczka;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Jedno okno ze stroną gry. Strona sama zapisuje się na tablecie, więc po pierwszym otwarciu działa bez internetu. */
public class Main extends Activity {
    private static final String HOST = "jakwij-ui.github.io", GAME = "https://" + HOST + "/gry/tabliczka/", RETRY = "wyspy:ponow";
    private static final int OPEN = 1, SAVE = 2;
    private static final String NO_NET = "<!DOCTYPE html><html lang='pl'><meta name='viewport' content='width=device-width'>"
        + "<body style='margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:24px;padding:24px;box-sizing:border-box;"
        + "text-align:center;background:#8fe0ea;color:#17324d;font:600 22px/1.4 sans-serif'>"
        + "<div>Przy pierwszym uruchomieniu gra potrzebuje internetu.<br>Włącz Wi-Fi i spróbuj ponownie.</div>"
        + "<a href='" + RETRY + "' style='padding:18px 36px;border-radius:24px;background:#fff;color:inherit;text-decoration:none'>Spróbuj ponownie</a></body></html>";
    private WebView web;
    private ValueCallback<Uri[]> chosen;
    private String copy;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFF16A5B8);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        s.setUserAgentString(s.getUserAgentString() + " WyspyApka/2");
        web.addJavascriptInterface(new Bridge(), "Tablet");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (RETRY.equals(u.toString())) { v.loadUrl(GAME); return true; }
                return !("https".equals(u.getScheme()) && HOST.equals(u.getHost()));
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(null, NO_NET, "text/html", "utf-8", null);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> result, FileChooserParams params) {
                if (chosen != null) chosen.onReceiveValue(null);
                chosen = result;
                if (!launch(document(Intent.ACTION_OPEN_DOCUMENT, "*/*"), OPEN)) { chosen = null; return false; }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl(GAME);
    }

    /** Kopia postępów: strona podaje treść, a rodzic wybiera miejsce zapisu, na przykład Dysk Google. */
    private class Bridge {
        @JavascriptInterface public void save(final String name, final String json) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    copy = json;
                    if (!launch(document(Intent.ACTION_CREATE_DOCUMENT, "application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE)) saved(false);
                }
            });
        }
    }

    private static Intent document(String action, String type) {
        return new Intent(action).addCategory(Intent.CATEGORY_OPENABLE).setType(type);
    }

    private boolean launch(Intent i, int code) {
        try { startActivityForResult(i, code); return true; } catch (ActivityNotFoundException e) { return false; }
    }

    private void saved(boolean ok) {
        copy = null;
        web.evaluateJavascript("window.onTabletSaved && onTabletSaved(" + ok + ")", null);
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == OPEN && chosen != null) {
            chosen.onReceiveValue(u == null ? null : new Uri[]{ u });
            chosen = null;
        } else if (code == SAVE) {
            boolean ok = false;
            if (u != null && copy != null) try (OutputStream o = getContentResolver().openOutputStream(u)) {
                o.write(copy.getBytes(StandardCharsets.UTF_8));
                ok = true;
            } catch (Exception e) { ok = false; }
            saved(ok);
        }
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); web.pauseTimers(); }
    @Override protected void onResume() { super.onResume(); web.resumeTimers(); web.onResume(); }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.onTabletBack ? onTabletBack() : false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String handled) { if (!"true".equals(handled)) finish(); }
        });
    }
}
