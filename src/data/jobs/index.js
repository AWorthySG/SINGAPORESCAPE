// Keep a profession's five moves and its short player guide together. Only
// identity (class, style, saved IDs) and the shared hotkey rules live outside.
import { kits as street } from './street.js';
import { kits as service } from './service.js';
import { kits as city } from './city.js';
import { kits as neighbourhood } from './neighbourhood.js';

export const JOB_KITS = { ...street, ...service, ...city, ...neighbourhood };
