/** Turn an existing modal Back action into a return link after travel. */
export function modalReturnTask(back, title) {
  if (!back) return;
  return {
    label: title ? `Return to ${title}` : 'Return to previous menu',
    resume(done) { back(); done(); },
  };
}

/** Return to the quest and link the player left, even if the quest has advanced. */
export function questReturnTask(ui, card, trigger) {
  if (!card) return;
  const quest = card.dataset.quest;
  const panel = card.closest('#panel-body');
  const scroll = panel?.scrollTop || 0;
  const viewForQuest = () => ui.game.quests?.[quest]?.state || 'notStarted';
  const view = ui._journalView || viewForQuest();
  const { journalFocus, ency } = trigger.dataset;
  return {
    label: 'Return to quest',
    detail: card.querySelector('.q-top > b')?.firstChild?.textContent?.trim(),
    resume(done) {
      const current = viewForQuest();
      if (ui.modal) ui.closeModal?.();
      ui._journalView = current;
      ui.showPanelView('quests');
      ui.renderQuestPanel();
      const row = [...(panel?.querySelectorAll('.journal-card') || [])].find((el) => el.dataset.quest === quest);
      if (panel && current === view) panel.scrollTop = scroll;
      const controls = row ? [...row.querySelectorAll('[data-journal-focus], [data-ency]')] : [];
      const focus = controls.find((el) => journalFocus ? el.dataset.journalFocus === journalFocus : el.dataset.ency === ency)
        || controls[0];
      if (current !== view) row?.scrollIntoView({ block: 'nearest' });
      focus?.focus({ preventScroll: true });
      done();
    },
  };
}
