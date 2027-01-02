'use strict';

(() => {
  const root = document.documentElement;
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches ||
    (!document.fullscreenElement && matchMedia('(display-mode: fullscreen)').matches);
  if (standalone) {
    document.getElementById('setup').hidden = true;
    root.classList.add('installed');
    if (root.dataset.mode === 'online') {
      document.getElementById('opening').hidden = false;
      location.replace(new URL('../', location.href).href);
    } else {
      document.getElementById('manager').hidden = false;
      document.title = 'A-Worthy Solo';
    }
    return;
  }
  const ua = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const context = document.getElementById('context');
  const copy = document.getElementById('copy');
  if (!apple) document.getElementById('scan').hidden = false;
  const embedded = /FBAN|FBAV|Instagram|MicroMessenger|GSA\/|Line\/|TikTok|ChatGPT|Telegram/i.test(ua)
    || (apple && !/Safari\/|CriOS\/|FxiOS\/|EdgiOS\//i.test(ua));
  if (!apple || embedded) {
    context.hidden = false;
    context.textContent = apple
      ? 'Open this page in your iPhone browser first. Use the app menu or copy the link below.'
      : 'Open this link on your iPhone or iPad to follow these steps.';
  }
  const link = document.getElementById('link');
  link.value = new URL('./', location.href).href;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const message = document.getElementById('copied');
    try {
      await navigator.clipboard.writeText(link.value);
      message.textContent = 'Link copied';
    } catch {
      link.hidden = false;
      link.focus();
      link.select();
      message.textContent = 'Select and copy the link above.';
    }
  });
})();
