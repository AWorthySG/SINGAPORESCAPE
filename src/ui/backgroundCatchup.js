function remainingTime(ms) {
  const seconds = Math.ceil(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [hours && `${hours} h`, minutes && `${minutes} min`, `${seconds % 60} s`]
    .filter(Boolean).join(' ');
}

/** Keep new commands out of the time being replayed for the previous job. */
export function createBackgroundCatchup(skip) {
  const dialog = document.createElement('dialog');
  dialog.id = 'background-catchup';
  dialog.setAttribute('aria-labelledby', 'catchup-title');
  dialog.setAttribute('aria-describedby', 'catchup-time');
  dialog.innerHTML = `
    <style>
      #background-catchup {
        margin: auto; width: min(320px, 92vw); padding: 20px; text-align: center;
        background: #fbf0de; color: #14202b; border: 2px solid; border-radius: 16px;
        font: 700 16px/1.4 var(--font); box-shadow: 0 4px 0 rgb(20 32 43 / 24%);
      }
      #background-catchup::backdrop { background: rgb(20 32 43 / 42%); }
      #background-catchup:not(.ready), #background-catchup:not(.ready)::backdrop { opacity: 0; }
      #catchup-title { font-size: 22px; font-weight: 900; }
      #catchup-time { margin: 6px 0 16px; font-variant-numeric: tabular-nums; }
      #background-catchup button {
        min-height: 44px; padding: 6px 16px; border: 2px solid; border-radius: 22px;
        font: inherit; font-weight: 900; color: inherit; background: #8fdcac; box-shadow: var(--shadow-btn);
      }
    </style>
    <h2 id="catchup-title" tabindex="-1" autofocus>Catching up…</h2>
    <p id="catchup-time" role="timer"></p>
    <button type="button" disabled>Skip remaining time</button>`;
  const time = dialog.querySelector('p');
  const button = dialog.querySelector('button');
  button.addEventListener('click', () => skip());
  dialog.addEventListener('cancel', event => event.preventDefault());
  document.body.appendChild(dialog);

  // Capture before the document's game shortcuts. Only a deliberate move
  // to the button should let Enter or Space skip the remaining simulation.
  function blockKeys(event) {
    event.stopImmediatePropagation();
    if (event.key === 'Tab' && event.type === 'keydown') {
      event.preventDefault();
      button.focus();
    }
    if (event.key === 'Escape' || ((event.key === 'Enter' || event.key === ' ') &&
        (event.target !== button || event.repeat))) event.preventDefault();
  }

  let reveal, lastSecond;
  function show(remainingMs) {
    const second = Math.ceil(remainingMs / 1000);
    if (dialog.open && second === lastSecond) return;
    lastSecond = second;
    const label = `${remainingTime(remainingMs)} of game time remaining`;
    if (time.textContent !== label) time.textContent = label;
    if (dialog.open) return;
    window.addEventListener('keydown', blockKeys, true);
    window.addEventListener('keyup', blockKeys, true);
    dialog.showModal();
    // Block input immediately, but avoid flashing the card on short returns.
    reveal = setTimeout(() => {
      dialog.classList.add('ready');
      button.disabled = false;
    }, 150);
  }

  function hide() {
    if (!dialog.open) return;
    clearTimeout(reveal);
    window.removeEventListener('keydown', blockKeys, true);
    window.removeEventListener('keyup', blockKeys, true);
    dialog.close();
    dialog.classList.remove('ready');
    button.disabled = true;
  }

  return { show, hide };
}
