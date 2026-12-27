import { speakerModel } from './speakerModel.js';
import { speakerArt } from './storyui.js';
import { easeHeight } from './motion.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const QUEST_DIALOGUES = new Set(['guide', 'tutor', 'priestess', 'tempter']);
const CLOSE = { label: 'Close' };

/** Keep the farewell separate when it follows other replies. */
export function farewellSplit(options = []) {
  const last = options.at(-1);
  const bye = options.length > 1 && last && !last.action && (!last.next || last.next === 'end') ? last : null;
  return { main: bye ? options.slice(0, -1) : options, bye };
}

/** Present the NPC's existing dialogue tree through native reply buttons. */
export function openConversation(ui, npc, tree) {
  const portrait = speakerArt(npc.artId || npc.npcId);
  let recordConversation = QUEST_DIALOGUES.has(npc.def?.dialogue) || !!npc.def?.moral || !!npc.homecoming;
  const log = (speaker, text) => { if (recordConversation && text) ui.game?.msg?.(`${speaker}: ${text}`, 'system'); };
  const show = (id, reply) => {
    const node = tree[id];
    if (!node || id === 'end') { ui.closeModal(); return; }
    recordConversation ||= node.questConversation || node.options?.some(({ action }) => action?.startsWith('qc:'));
    if (!node.postedToLog) log(node.speaker || npc.name, node.text);
    // The modal title already identifies the NPC. A different voice gets
    // its own credit beside the line, without borrowing the host's face.
    const guest = node.speaker && node.speaker !== npc.name && !node.speaker.startsWith(npc.name+' · ');
    const art = guest ? null : portrait;
    const render = (body) => {
      const pic = art ? `<span class="dlg-portrait" aria-hidden="true"><img alt="" width="72" height="72" src="${esc(art.src)}"></span>` : '';
      body.innerHTML = `<section class="talk">
        ${reply ? `<p class="talk-echo"><b>You</b> <span>${esc(reply)}</span></p>` : ''}
        <div class="dialogue talk-line${art ? ' has-portrait' : ''}">
          ${pic}<div class="dlg-words" tabindex="-1">${guest ? `<p class="talk-speaker">${esc(node.speaker)}</p>` : ''}<p class="talk-copy">${esc(node.text)}</p></div>
        </div>
        <div class="dialogue-options talk-options" role="group" aria-label="Replies"></div>
      </section>`;
      const talk = body.querySelector('.talk'), options = talk.querySelector('.talk-options');
      if (art) {
        const img = talk.querySelector('img');
        img.style.filter = art.filter || '';
        img.style.objectPosition = art.pos || '';
        // The painted speaker stays fixed in the dialogue, even in the 3D world.
        img.onerror=()=>{
          if(img.isConnected)speakerModel(img.parentElement,ui.game,npc.npcId,{artId:npc.artId,def:npc.def,text:node.text});
        };
      }
      const { main, bye } = farewellSplit(node.options);
      let picked = false;
      const button = (option, isBye = false) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = isBye ? 'dlg-bye' : 'dialogue-option';
        b.textContent = option.label;
        if (option.action) b.classList.add('talk-action');
        b.addEventListener('click', () => {
          const current = ui.modal;
          if (picked || current?.kind !== 'dialogue' || current.render !== render) return;
          picked = true;
          if (option !== CLOSE) log('You', option.label);
          if (option.action) ui.game.handleDialogueAction(option.action);
          // A reply can open another window, such as the skilling contracts.
          if (ui.modal === current) show(option.next || 'end', option.label);
        });
        return b;
      };
      const choices = (main.length ? main : [CLOSE]).map((o) => button(o));
      options.append(...choices);
      if (main.length >= 8) {
        const search = document.createElement('label');
        search.className = 'talk-search';
        search.innerHTML = '<span>Find a reply</span><input type="search" autocomplete="off" enterkeyhint="search">';
        const input = search.querySelector('input'), empty = document.createElement('p');
        empty.className = 'talk-no-replies';
        empty.textContent = 'No matching replies.';
        empty.setAttribute('role', 'status');
        empty.hidden = true;
        input.addEventListener('input', () => {
          const query = input.value.trim().toLocaleLowerCase();
          for (const b of choices) b.hidden = !b.textContent.toLocaleLowerCase().includes(query);
          empty.hidden = choices.some((b) => !b.hidden);
        });
        options.before(search);
        options.after(empty);
      }
      if (bye) {
        const foot = document.createElement('div');
        foot.className = 'dlg-foot';
        foot.appendChild(button(bye, true));
        talk.appendChild(foot);
      }
    };
    if (reply === undefined) {
      ui.openModal(npc.name, render);
      ui.modal.kind = 'dialogue';
      if(npc.renderCenter)ui.modal.speaker=npc;
    } else {
      ui.modal.render = render;
      const body = ui.el.modalBody;
      easeHeight(ui.el.modalWindow, () => {
        render(body);
        body.scrollTop = 0;
        body.querySelector('.dlg-words')?.focus({ preventScroll: true });
      }, ui.game);
    }
  };
  show('start');
}
