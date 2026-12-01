import { keepDepth } from '../render/depthview.js';

// The quiet note when the depth view steps aside on a slow moment
// (render/depthview.js DepthGuard): it used to go flat with only a line in the
// chat log, so the player never knew why the 2.5D view had gone, or that it
// could come back. The note says so once a visit, with a button to turn it
// back on (which keeps it on for the rest of the visit). The lane shows one
// line on a phone, so the bold part is the short version.

export function installDepthNote(ui) {
  const game = ui.game;
  game.bus?.on?.('depthPaused', () => {
    ui.lane?.push({ kind: 'note', key: 'depth-paused', tag: 'depth-paused', priority: 1, ttl: 12000,
      html: `<b>Depth view paused</b> to keep things smooth <button type="button" class="nl-act" data-act="depth-on">Turn back on</button>` });
  });
  const previous = ui.noticeAct;
  ui.noticeAct = (action) => {
    if (action !== 'depth-on') return previous?.call(ui, action);
    keepDepth(game);
    ui.lane?.dismissTag('depth-paused');
    game.msg?.('Depth view is back on.', 'system');
  };
}
