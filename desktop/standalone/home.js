'use strict';
const actions = Array.from(document.querySelectorAll('[data-mode]'));
const cancel = document.getElementById('cancel');
const statusLine = document.getElementById('status');
const app = window.adventure;
document.getElementById('back').textContent = app.mac ? '⌘ Shift H' : 'Ctrl Shift H';
document.getElementById('screen').textContent = app.mac ? '⌃ ⌘ F' : 'F11';
let selected = actions[0];
for (const action of actions) {
  action.addEventListener('click', () => {
    selected = action;
    app.choose(action.dataset.mode);
  });
}
cancel.addEventListener('click', () => app.cancel());
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !cancel.hidden) app.cancel();
  if (cancel.hidden && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
    event.preventDefault();
    actions[event.key === 'ArrowUp' ? 0 : 1].focus();
  }
});
app.onState(({ busy, message }) => {
  statusLine.textContent = message;
  cancel.hidden = !busy;
  for (const action of actions) action.disabled = busy;
  (busy ? cancel : selected).focus();
});
