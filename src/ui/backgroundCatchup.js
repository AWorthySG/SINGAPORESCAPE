function remainingTime(ms) {
  const seconds = Math.ceil(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [hours && `${hours} h`, minutes && `${minutes} min`, `${seconds % 60} s`]
    .filter(Boolean).join(' ');
}

/** Keep new commands out of the time being replayed for the previous job. */
export function createBackgroundCatchup(skip, setFast) {
  const dialog = document.createElement('dialog');
  dialog.id = 'background-catchup';
  dialog.setAttribute('aria-labelledby', 'catchup-title');
  dialog.setAttribute('aria-describedby', 'catchup-time catchup-speed-info catchup-hint');
  dialog.innerHTML = `
    <style>
      #background-catchup {
        box-sizing: border-box; margin: auto; width: min(396px, 94vw); max-height: 94dvh;
        padding: clamp(12px, 4vw, 20px); text-align: center; overflow-y: auto;
        background: #fbf0de; color: #14202b; border: 2px solid; border-radius: 16px;
        font: 700 16px/1.35 var(--font); box-shadow: 0 4px 0 rgb(20 32 43 / 24%);
      }
      #background-catchup::backdrop { background: rgb(20 32 43 / 42%); }
      #background-catchup:not(.ready), #background-catchup:not(.ready)::backdrop { opacity: 0; }
      #catchup-title { margin: 0; font-size: 22px; font-weight: 900; }
      #catchup-time, #catchup-speed-info { margin: 6px 0; font-variant-numeric: tabular-nums; }
      #catchup-speed-info { color: #205751; }
      #background-catchup progress {
        display: block; width: 100%; height: 14px; border: 2px solid; border-radius: 12px;
        background: #fffaf1; overflow: hidden; accent-color: #208469;
      }
      #background-catchup progress::-webkit-progress-bar { background: #fffaf1; }
      #background-catchup progress::-webkit-progress-value { background: #42b68f; }
      #background-catchup progress::-moz-progress-bar { background: #42b68f; }
      #background-catchup button {
        min-height: 44px; padding: 6px 12px; border: 2px solid; border-radius: 22px;
        font: inherit; font-weight: 900; color: inherit; background: #8fdcac; box-shadow: var(--shadow-btn);
      }
      #background-catchup #catchup-speed { width: 100%; margin: 6px 0; }
      #background-catchup #catchup-skip { color: #79321f; background: #fffaf1; }
      #catchup-hint { margin: 8px 0; font-size: 15px; }
    </style>
    <h2 id="catchup-title" tabindex="-1" autofocus>Catching up…</h2>
    <p id="catchup-time" role="timer"></p>
    <progress aria-label="Game time processed" value="0"></progress>
    <p id="catchup-speed-info"></p>
    <button id="catchup-speed" type="button" disabled>Speed up</button>
    <p id="catchup-hint">Skipping gives up the remaining time. You keep rewards already earned.</p>
    <button id="catchup-skip" type="button" aria-describedby="catchup-hint" disabled>Skip remaining time</button>`;
  const time = dialog.querySelector('#catchup-time');
  const bar = dialog.querySelector('progress');
  const info = dialog.querySelector('#catchup-speed-info');
  const speed = dialog.querySelector('#catchup-speed');
  const button = dialog.querySelector('#catchup-skip');
  let reveal, lastSecond, lastSample, previousMs, rate, fast;

  // The large number is game time. Estimate the player's wait from actual
  // progress, restarting the estimate whenever the processing speed changes.
  function resetEstimate(remainingMs) {
    lastSample = performance.now();
    previousMs = remainingMs;
    rate = 0;
    info.textContent = fast ? 'Fast catch-up is on' : 'Calculating wait time…';
  }

  speed.addEventListener('click', () => {
    fast = setFast(!fast);
    speed.textContent = fast ? 'Use normal speed' : 'Speed up';
    resetEstimate(bar.max - bar.value);
  });
  button.addEventListener('click', () => skip());
  dialog.addEventListener('cancel', event => event.preventDefault());
  document.body.appendChild(dialog);

  // Capture before the document's game shortcuts. A deliberate Tab goes to
  // speed first. Held action keys must never trigger either button.
  function blockKeys(event) {
    event.stopImmediatePropagation();
    if (event.key === 'Tab' && event.type === 'keydown') {
      event.preventDefault();
      const fromFirst = event.target === speed;
      const fromLast = event.target === button;
      (fromFirst || (!fromLast && event.shiftKey) ? button : speed).focus();
    }
    if (event.key === 'Escape' || ((event.key === 'Enter' || event.key === ' ') &&
        ((event.target !== button && event.target !== speed) || event.repeat))) event.preventDefault();
  }

  function show(remainingMs) {
    const second = Math.ceil(remainingMs / 1000);
    if (dialog.open && second === lastSecond) return;
    lastSecond = second;
    const label = `${remainingTime(remainingMs)} of game time remaining`;
    if (time.textContent !== label) time.textContent = label;
    if (dialog.open) {
      bar.value = bar.max - remainingMs;
      const now = performance.now(), elapsed = now - lastSample;
      if (elapsed >= 750 && previousMs > remainingMs) {
        const current = (previousMs - remainingMs) / elapsed;
        rate = rate ? rate * 0.6 + current * 0.4 : current;
        info.textContent = `${fast ? 'Fast · ' : ''}About ${remainingTime(remainingMs / rate)} to wait`;
        lastSample = now;
        previousMs = remainingMs;
      }
      return;
    }
    bar.max = remainingMs;
    bar.value = 0;
    fast = false;
    speed.textContent = 'Speed up';
    resetEstimate(remainingMs);
    window.addEventListener('keydown', blockKeys, true);
    window.addEventListener('keyup', blockKeys, true);
    dialog.showModal();
    // Block input immediately, but avoid flashing the card on short returns.
    reveal = setTimeout(() => {
      dialog.classList.add('ready');
      speed.disabled = button.disabled = false;
    }, 150);
  }

  function hide() {
    if (!dialog.open) return;
    clearTimeout(reveal);
    window.removeEventListener('keydown', blockKeys, true);
    window.removeEventListener('keyup', blockKeys, true);
    dialog.close();
    dialog.classList.remove('ready');
    speed.disabled = button.disabled = true;
  }

  return { show, hide };
}
