// Short rehearsals for the six class techniques. Their state belongs to the
// practice lane, and its existing animation clock also runs the timed drills.
import { CLASS_TECHNIQUE_SHORTCUT } from '../data/keyboard.js';

const SCABBARD_KEY = CLASS_TECHNIQUE_SHORTCUT.toLowerCase();
const DRILLS = {
  samurai: { distance: 1.2, buttons: [[SCABBARD_KEY, 'Scabbard Check'], ['z', 'Iaijutsu']],
    intro: 'Use Scabbard Check during the dummy’s wind-up, then draw with Iaijutsu.' },
  event_photographer: { distance: 1.5, buttons: [['z', 'Test Flash'], ['x', 'Hold That Pose']],
    intro: 'Frame the dummy with Test Flash, change angle, then use Hold That Pose within four tiles.' },
  fisher: { distance: 3, buttons: [['z', 'Flick Cast'], ['x', 'Reel In']],
    intro: 'Hook the dummy twice, step back to tighten the line, then Reel In.' },
  queue_marshal: { distance: 1.5, buttons: [['c', 'Hold the Line'], ['x', 'Back of the Queue']],
    intro: 'Use Hold the Line to block the escape lane. Stay near the stanchion and strike.' },
  wizard: { distance: 5, buttons: [['x', 'Arcane Power'], ['b', 'Meteor']],
    intro: 'Plant a rune with Arcane Power. Let it charge, or detonate it early with Meteor.' },
  sorcerer: { distance: 4, buttons: [['z', 'Hex'], ['c', 'Soul Siphon'], ['b', 'Chaos Storm']],
    intro: 'Hex the dummy, use Soul Siphon to heal, then spread the curse with Chaos Storm.' },
};

export function makeClassDrill(classId, dummy, { say, strike, mark }) {
  const drill = DRILLS[classId];
  if (!drill) return null;
  let phase = 0, origin = 0, deadline = 0, cycleStart, windingUp = false;
  const reset = (message) => { phase = 0; mark(''); say(message); };
  const within = (x, range) => Math.abs(x - dummy) <= range;
  const newAngle = (x) => Math.abs(x - origin) >= .9 && Math.abs(x - origin) <= 3.1 && within(x, 4);
  const taut = (x) => Math.abs(dummy - x) >= origin + .9 && Math.abs(dummy - x) <= origin + 2.2;
  const watch = (now, x) => {
    if (classId === 'samurai' && phase === 0) {
      cycleStart ??= now;
      const cycle = (now - cycleStart) % 3400;
      windingUp = cycle >= 1150 && cycle < 2550;
      mark(windingUp ? 'windup' : '', dummy, 'Wind-up');
    }
    if (classId === 'event_photographer' && phase) {
      const ready = newAngle(x);
      mark(ready ? 'opening' : 'focus', dummy, ready ? 'New angle' : 'Framed');
    }
    if (classId === 'fisher' && phase === 2) {
      const ready = taut(x);
      mark(ready ? 'opening' : 'tension', dummy, ready ? 'Taut line' : '2 Tension');
    }
    if (!phase || !deadline || now < deadline) return;
    deadline = 0;
    if (classId === 'wizard') {
      strike(now);
      reset('Full rune charged and burst. Plant another to try Meteor early.');
    } else if (classId === 'samurai') {
      if (phase === 1) {
        phase = 2; deadline = now + 3600;
        mark('opening', dummy, 'Guarded');
        say('You caught the blow. Use Iaijutsu while the opening lasts.');
      } else reset('The opening closed. Wait for another wind-up.');
    } else if (classId === 'sorcerer') reset('The curse faded. Use Hex to try again.');
  };

  const use = (key, x, now) => {
    switch (classId) {
      case 'samurai':
        if (key === SCABBARD_KEY) {
          if (phase || !windingUp || !within(x, 2)) return say('Stay near the dummy. Use Scabbard Check when Wind-up appears.');
          phase = 1; deadline = now + 400;
          mark('opening', dummy, 'Guard raised');
          return say('Guard raised. Hold it through the blow.');
        }
        if (phase !== 2 || !within(x, 2)) return say('Catch the dummy’s blow with Scabbard Check first.');
        strike(now);
        return reset('Iaijutsu used the opening. It lands harder and pierces armour.');
      case 'event_photographer':
        if (key === 'z') {
          if (!within(x, 4)) return say('Move within four tiles before you frame the dummy.');
          origin = x; phase = 1;
          strike(now); mark('focus', dummy, 'Framed');
          return say('Framed. Move one to three tiles to change angle, then use Hold That Pose.');
        }
        if (!phase) return say('Frame the dummy with Test Flash first.');
        if (!newAngle(x)) return say('Move one to three tiles from your flash position and stay within four tiles of the dummy.');
        strike(now);
        return reset('A new angle. Hold That Pose caught the dummy in the frame.');
      case 'fisher':
        if (key === 'z') {
          if (!within(x, 7)) return say('Move within reach to hook the dummy.');
          strike(now);
          phase = Math.min(2, phase + 1);
          origin = Math.abs(dummy - x);
          mark('tension', dummy, phase === 2 ? '2 Tension' : '1 Tension');
          return say(phase === 2 ? 'Step back one or two tiles, then Reel In.' : 'One point of Tension. Cast once more.');
        }
        if (phase < 2) return say('Use Flick Cast twice to build Tension.');
        if (!taut(x)) return say('Step one or two tiles farther from the dummy before reeling.');
        strike(now);
        return reset('The line was taut. Reel In landed a stronger pull.');
      case 'queue_marshal':
        if (key === 'c') {
          if (!within(x, 2)) return say('Move next to the dummy to block the escape lane.');
          phase = 1; origin = dummy + .35;
          mark('barrier', origin, 'Lane blocked');
          return say('The stanchion blocks the lane. Stay within two tiles of it and use Back of the Queue.');
        }
        if (!phase || Math.abs(x - origin) > 2.05) return say('Place a stanchion first, then stay beside the blocked lane.');
        strike(now);
        return reset('Back of the Queue hit harder while the lane was blocked.');
      case 'wizard':
        if (key === 'x') {
          if (!within(x, 8)) return say('Move within casting reach to plant the rune.');
          phase = 1; deadline = now + 1800;
          strike(now); mark('rune', dummy, 'Charging');
          return say('Rune planted. Wait for a full burst, or use Meteor now for a smaller burst.');
        }
        if (!phase) return say('Plant a rune with Arcane Power first.');
        deadline = 0;
        strike(now);
        return reset('Meteor triggered the rune early. Wait next time for its full strength.');
      case 'sorcerer':
        if (!within(x, 8)) return say('Move within casting reach of the dummy.');
        if (key === 'z') {
          phase = 1; deadline = now + 6000;
          strike(now); mark('hex', dummy, 'Hexed');
          return say('Hexed. Use Soul Siphon before the curse fades.');
        }
        if (!phase) return say('Start with Hex to mark the dummy.');
        if (key === 'c') {
          phase = 2; strike(now);
          return say('Soul Siphon healed more from the Hexed dummy. Use Chaos Storm to spread the curse.');
        }
        deadline = 0;
        strike(now);
        reset('Chaos Storm spread the curse to the nearby dummies.');
        return mark('spread', dummy, 'Curse spread');
    }
  };
  return { ...drill, use, watch };
}
