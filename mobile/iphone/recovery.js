// Installed in each downloaded HTML page before the game entry point.
// This still runs if iOS has evicted a lazy module or its artwork.
(() => {
  let shown = false;
  navigator.serviceWorker?.addEventListener('message', event => {
    if (shown || event.source !== navigator.serviceWorker.controller || event.data?.type !== 'aw-phone-repair') return;
    shown = true;
    const show = () => {
      const link = document.createElement('a');
      link.textContent = 'Some game files are missing · Repair download';
      link.href = '/iphone/?repair=1';
      link.setAttribute('role', 'alert');
      link.style.cssText = 'position:fixed;top:max(12px, env(safe-area-inset-top));left:8%;right:8%;z-index:2147483647;padding:14px;border-radius:14px;color:#122731;background:#ffdf91;text-align:center;font:bold 16px/1.35 system-ui';
      document.body.append(link);
    };
    if (document.body) show();
    else document.addEventListener('DOMContentLoaded', show, { once: true });
  });
})();
