import { activityXpPercent } from '../../game/lifePlay.js';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function track({ order, marks, index }) {
  return `<ol class="exam-track" aria-label="Question progress">${order.map((subject, i) => {
    const result = marks[i];
    const state = result == null ? i === index ? 'current' : 'waiting' :
      result === 20 ? 'right' : result === 10 ? 'retry' : 'missed';
    const symbol = result == null ? i + 1 : result === 20 ? '✓' : result === 10 ? '½' : '×';
    const label = 'Question ' + (i + 1) + ' · ' + subject.name + (result == null ? '' : ' · ' + result + ' of 20');
    return `<li class="exam-${state}" aria-label="${esc(label)}" ${i === index ? 'aria-current="step"' : ''}>
      <b>${symbol}</b><span>${esc(subject.short)}</span></li>`;
  }).join('')}</ol>`;
}

function answers({ question: q, firstMiss }, assisted) {
  const retry = firstMiss >= 0;
  const long = q.passage || q.options.some(a => a.length > 32);
  return `${retry ? '<p class="exam-again" role="status">Try once more for 10 points.</p>' : ''}
    ${assisted || retry ? `<p class="exam-hint"><b>Hint</b> · ${esc(q.hint)}</p>` : ''}
    <div class="lp-picks exam-answers" style="--lp-cols:${long ? 1 : 2}">${q.options.map((answer, i) =>
      `<button type="button" class="lp-pick ${i === firstMiss ? 'lp-bad' : ''}" data-answer="${i}"
         aria-keyshortcuts="${i + 1}" ${i === firstMiss ? 'disabled' : ''}>
         <b aria-hidden="true">${i + 1}</b><span>${esc(answer)}</span></button>`).join('')}</div>`;
}

function solution(view, mode) {
  const { question: q, index, marks, order, score } = view;
  const pts = marks[index], next = order[index + 1];
  const pct = activityXpPercent(mode, score);
  const action = next ? 'Next question' : pct ? 'Finish · +' + pct + '% XP' : 'See results';
  return `<div class="exam-review ${pts ? 'exam-pass' : ''}" role="status">
    <b>${pts === 20 ? 'Correct · +20' : pts === 10 ? 'Correct on retry · +10' : 'Review this one · 0'}</b>
    <p>${esc(q.correct)}</p><div>${esc(q.explain)}</div></div>
    <button type="button" class="lp-action lp-good exam-next" data-next>${esc(action)} ›</button>`;
}

function readingHTML(q, solved) {
  if (!q.passage) return q.context ? `<div class="exam-context">${esc(q.context)}</div>` : '';
  const passage = (letter, text) => `<details class="exam-passage" data-passage="${letter}"${solved ? '' : ' open'}>
      <summary>Passage ${letter}</summary><div>${esc(text)}</div></details>`;
  return `<div class="exam-reading"><strong>${esc(q.title)}</strong>
    ${passage(q.passage, q.context)}${q.comparison ? passage('B', q.comparison) : ''}</div>`;
}

export function questionHTML(view, mode) {
  const { index, order, subject, question: q, solved, score } = view;
  return `${track(view)}
    <div class="lp-row"><b>Question ${index + 1} of ${order.length}</b><span class="lp-tag">${score} / 100</span></div>
    <div class="lp-instructions" aria-live="polite">
      <h3>${esc(subject.name)}</h3><span class="exam-topic">${esc(q.topic)}</span>
      ${readingHTML(q, solved)}
      ${q.figure ? `<div class="lp-scene">${q.figure}</div>` : ''}
      <p class="exam-prompt">${esc(q.prompt)}</p></div>
    ${solved ? solution(view, mode) : answers(view, mode === 'assisted')}`;
}

// A paper is static between answers. It can stay open over a window switch
// without ticking, scheduling work or consuming any gameplay items.
export function runSession(ui, root, skill, quiz, complete) {
  const { game, modal } = ui, model = game.lifePlay, doc = root.ownerDocument;
  const mode = model.mode(skill), controller = new AbortController(), { signal } = controller;
  const leave = () => controller.abort();
  modal.leaveLifePlay = leave;
  const current = () => !signal.aborted && ui.modal === modal && !doc.hidden;

  function paint() {
    const view = quiz.view;
    const retry = !view.solved && view.firstMiss >= 0;
    const closed = retry ? [...root.querySelectorAll('[data-passage]:not([open])')].map(el => el.dataset.passage) : [];
    root.innerHTML = questionHTML(view, mode);
    for (const letter of closed) root.querySelector(`[data-passage="${letter}"]`).open = false;
    const body = root.closest('#modal-body');
    if (body) {
      body.scrollTop = 0;
      // Keep the prompt and hint together on a retry, even on a short phone.
      if (view.question.passage && (retry || view.solved)) {
        const prompt = root.querySelector('.exam-prompt');
        const top = body.getBoundingClientRect().top;
        const feedback = root.querySelector(retry ? '.exam-hint' : '.exam-next');
        if (feedback.getBoundingClientRect().bottom > top + body.clientHeight) {
          body.scrollTop = Math.max(0, prompt.getBoundingClientRect().top - top - 12);
        }
      }
    }
    const focus = view.solved ? root.querySelector('[data-next]') : root.querySelector('[data-answer]:enabled');
    if (current()) focus?.focus({ preventScroll: true });
  }

  function choose(index) {
    if (!current() || quiz.view.solved) return;
    quiz.answer(index);
    paint();
  }
  function advance() {
    if (!current() || !quiz.view.solved) return;
    quiz.next();
    const { done, score, marks, order } = quiz.view;
    if (!done) return paint();
    leave();
    const perfect = marks.filter(n => n === 20).length;
    const subject = order.every(s => s === order[0]) ? order[0].name : 'Mixed quiz';
    const record = subject + ' · ' + (perfect === marks.length ? 'Perfect paper' : `${perfect}/${marks.length} on the first try`);
    const result = model.finish(skill, mode, score / 100, record);
    if (!result) return;
    const breakdown = marks.map((n, i) => `Q${i + 1} ${order[i].short} ${n}/20`).join(' · ');
    complete(result, breakdown, record);
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled || !root.contains(button)) return;
    if (button.hasAttribute('data-next')) advance();
    else if (button.hasAttribute('data-answer')) choose(Number(button.dataset.answer));
  }, { signal });
  doc.addEventListener('keydown', event => {
    if (!current() || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey ||
      event.target.closest?.('textarea,input,select,[contenteditable]') || !/^[1-4]$/.test(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const i = Number(event.key) - 1;
    const button = root.querySelector('[data-answer="' + i + '"]');
    if (button && !button.disabled) choose(i);
  }, { capture: true, signal });
  paint();
}
