package com.aworthy.adventure;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.Bitmap;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.util.Collections;

/** The production game owns authentication, updates, progress and networking. */
public final class AdventureActivity extends Activity {
    private static final int NAVY = 0xff101d28;
    private FrameLayout root;
    private WebView world;
    private ProgressBar loading;
    private View errorPanel;
    private String destination = Launch.HOME;
    private String pending;
    private boolean ready;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        root = new FrameLayout(this);
        root.setBackgroundColor(NAVY);
        setContentView(root);
        // Preserve the live page on rotation. Reserve the cutout and keyboard
        // here even on WebView versions that lack CSS safe-area support.
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            DisplayCutout cut = insets.getDisplayCutout();
            int keyboard = Build.VERSION.SDK_INT >= 30
                ? insets.getInsets(WindowInsets.Type.ime()).bottom : 0;
            view.setPadding(cut == null ? 0 : cut.getSafeInsetLeft(),
                cut == null ? 0 : cut.getSafeInsetTop(),
                cut == null ? 0 : cut.getSafeInsetRight(),
                Math.max(keyboard, cut == null ? 0 : cut.getSafeInsetBottom()));
            return insets;
        });
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        immersive();
        String start = requested(getIntent());
        if (start != null) destination = start;
        installShortcut();
        open();
    }

    // An explicit dynamic shortcut reuses singleTask. A static shortcut's
    // CLEAR_TASK flag would discard a running game when opening the Arena.
    private void installShortcut() {
        try {
            ShortcutManager manager = getSystemService(ShortcutManager.class);
            if (manager == null || !manager.getDynamicShortcuts().isEmpty()) return;
            Intent arena = new Intent(Intent.ACTION_VIEW, Uri.parse(Launch.ARENA), this, AdventureActivity.class);
            arena.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            ShortcutInfo shortcut = new ShortcutInfo.Builder(this, "arena")
                .setShortLabel(getString(R.string.arena))
                .setIcon(Icon.createWithResource(this, R.mipmap.launcher))
                .setIntent(arena).build();
            manager.setDynamicShortcuts(Collections.singletonList(shortcut));
        } catch (IllegalStateException | SecurityException ignored) {
            // Managed profiles may disable launcher shortcuts.
        }
    }

    private String requested(Intent intent) {
        if (intent == null) return null;
        if (Intent.ACTION_VIEW.equals(intent.getAction())) return Launch.fromLink(intent.getDataString());
        if (Intent.ACTION_SEND.equals(intent.getAction()) && "text/plain".equals(intent.getType())) {
            CharSequence shared = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            String link = shared == null ? null : Launch.fromShare(shared.toString());
            if (link == null) Toast.makeText(this, "Share an A-Worthy duel invitation link.", Toast.LENGTH_SHORT).show();
            return link;
        }
        return null;
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String fragment = Launch.fragment(requested(intent));
        if (fragment == null) return;
        pending = fragment;
        deliver();
    }

    // Launch.fragment returns only #arena or #duel= followed by 8 validated
    // room characters. The game defers the invitation during a match and
    // requires the player to confirm joining. Never reload to deliver it.
    private void deliver() {
        if (!ready || pending == null || world == null || !Launch.gamePage(world.getUrl())) return;
        String fragment = pending;
        pending = null;
        world.evaluateJavascript("location.hash='" + fragment + "'", null);
    }

    private void open() {
        ready = false;
        root.removeAllViews();
        errorPanel = null;
        world = new WebView(this);
        world.setBackgroundColor(NAVY);
        WebSettings settings = world.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportMultipleWindows(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUserAgentString(settings.getUserAgentString() + " AWorthyApp/1 Android");
        CookieManager.getInstance().setAcceptThirdPartyCookies(world, false);
        // The platform handles confirmation dialogs, including forfeits.
        // There are no native JS bindings, file pickers or popup windows.
        world.setWebChromeClient(new WebChromeClient());
        world.setWebViewClient(new GameClient());
        root.addView(world, new FrameLayout.LayoutParams(-1, -1));
        loading = new ProgressBar(this);
        root.addView(loading, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));
        world.loadUrl(destination);
    }

    private final class GameClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !Launch.gamePage(request.getUrl().toString());
        }

        @Override public void onPageStarted(WebView view, String url, Bitmap icon) {
            if (view != world) return;
            ready = false;
            if (!Launch.gamePage(url)) {
                view.stopLoading();
                unavailable(false);
                return;
            }
            loading.setVisibility(View.VISIBLE);
        }

        @Override public void onPageFinished(WebView view, String url) {
            if (view != world || errorPanel != null || !Launch.gamePage(url)) return;
            loading.setVisibility(View.GONE);
            ready = true;
            destination = Launch.HOME;
            deliver();
        }

        @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (view == world && request.isForMainFrame()) unavailable(false);
        }

        @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse error) {
            if (view == world && request.isForMainFrame()) unavailable(false);
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            if (view == world) {
                dispose();
                unavailable(true);
            }
            return true;
        }
    }

    private void unavailable(boolean interrupted) {
        if (errorPanel != null) return;
        ready = false;
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setBackgroundColor(NAVY);
        panel.setGravity(Gravity.CENTER);
        panel.setClickable(true);
        TextView message = new TextView(this);
        message.setGravity(Gravity.CENTER);
        message.setTextSize(18);
        message.setPadding(40, 24, 40, 24);
        message.setText(interrupted ? "Android interrupted the game. Reopen to recover your last save."
            : "Couldn’t load A-Worthy Adventure. Check your connection and try again.");
        Button retry = new Button(this);
        retry.setText(interrupted ? "Reopen game" : "Try again");
        retry.setOnClickListener(v -> { dispose(); open(); });
        panel.addView(message);
        panel.addView(retry);
        root.addView(panel, new FrameLayout.LayoutParams(-1, -1));
        errorPanel = panel;
    }

    @SuppressWarnings("deprecation")
    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars != null) {
                bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bars.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }

    @Override public void onBackPressed() {
        back();
    }

    private void back() {
        if (!ready || world == null || !Launch.gamePage(world.getUrl())) {
            moveTaskToBack(true);
            return;
        }
        // Never forfeit or reload on Back. Offer the match menu in combat.
        // Let the normal Escape handler close inventory, chat and dialogs.
        world.evaluateJavascript("(() => {"
            + "const menu=document.querySelector('#pvp-scene .pvp-menu-btn');"
            + "if(menu){menu.click();return false;}"
            + "const target=document.activeElement || document.body;"
            + "return target.dispatchEvent(new KeyboardEvent('keydown',"
            + "{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));})()",
            result -> { if ("true".equals(result) && hasWindowFocus()) moveTaskToBack(true); });
    }

    @Override protected void onPause() {
        if (world != null) world.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (world != null) world.onResume();
    }

    private void dispose() {
        if (world == null) return;
        WebView retired = world;
        world = null;
        root.removeView(retired);
        retired.destroy();
    }

    @Override protected void onDestroy() {
        dispose();
        super.onDestroy();
    }
}
