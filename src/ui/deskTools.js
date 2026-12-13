// Load the desktop tools as one optional entry point after the player and
// device settings have been restored. Mobile startup needs none of these.
import { installDeskLayout } from './deskLayout.js';
import { installDeskWindows } from './deskWindows.js';
import { installDeskStats } from './deskStats.js';
import { installDeskBar } from './deskBar.js';
import { installDeskInput } from './deskInput.js';

export function installDesktop(ui) {
  for (const install of [installDeskStats, installDeskBar, installDeskInput, installDeskWindows, installDeskLayout]) {
    try { install(ui); }
    catch (err) {
      console.error('Desktop tool unavailable', install.name, err);
      ui.game.msg('A desktop control could not open. Reload to retry.', 'system');
    }
  }
}
