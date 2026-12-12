import { spaceResources } from './resourcelevels.js';

export const SAILING_PRACTICE = spaceResources([
  {
    id: 'changi_basics', name: 'Changi practice circuit', from: 'changi', level: 1, xp: 24,
    legs: ['channel', 'wind', 'current'], detail: 'Read the channel and try steering into a gentle crosswind.',
  },
  {
    id: 'ubin_creeks', name: 'Ubin mangrove pilot', from: 'ubin', level: 25, requires: 'ubin', xp: 190,
    legs: ['channel', 'current', 'leading', 'wash', 'channel'],
    detail: 'Pilot the creek bends. Earn a certificate for direct passages on routes you have charted.',
  },
  {
    id: 'cove_bar', name: 'Shell cove soundings', from: 'cove', level: 50, requires: 'cove', xp: 490,
    legs: ['reef', 'wind', 'current', 'set', 'channel', 'leading'],
    detail: 'Read the colours over the sandbar and work out where the wind and current carry the boat.',
  },
  {
    id: 'marina_approach', name: 'Marina harbour pilot', from: 'marina', level: 75, requires: 'marina', xp: 1230,
    legs: ['traffic', 'leading', 'wash', 'set', 'traffic', 'current', 'leading'],
    detail: 'Thread the harbour traffic, read the leading marks, and leave room for a passing vessel’s wake.',
  },
  {
    id: 'sentosa_reef', name: 'Sentosa offshore pilot', from: 'sentosa', level: 99, requires: 'sentosa', xp: 2100,
    legs: ['reef', 'set', 'leading', 'wash', 'reef', 'current', 'set', 'leading'],
    detail: 'Sound the reef approaches and correct for competing wind and tide before making landfall.',
  },
  // A first step up from the Changi circuit, for the long climb to the Ubin pilot.
  {
    id: 'changi_harbour', name: 'Changi harbour run', from: 'changi', level: 10, requires: 'ubin', xp: 150,
    legs: ['channel', 'wind', 'wash', 'current'],
    detail: 'Run out past the ferry wake and back in on the tide.',
  },
  // Past tier 99: longer pilotage, paying more each leg (as the newest rocks and trees do).
  {
    id: 'johor_strait', name: 'Johor Strait crossing', from: 'changi', level: 150, requires: 'sentosa', xp: 5400,
    legs: ['channel', 'traffic', 'current', 'set', 'wash', 'leading', 'wind', 'traffic', 'leading'],
    detail: 'Cross the busy strait and back, giving the ferries and the tugs room.',
  },
  {
    id: 'southern_islands', name: 'Southern islands pilot', from: 'sentosa', level: 200, requires: 'sentosa', xp: 13000,
    legs: ['reef', 'set', 'current', 'leading', 'reef', 'wash', 'set', 'wind', 'reef', 'leading'],
    detail: 'Thread the reefs between the southern islands and bring her home before the tide turns.',
  },
  {
    id: 'harbour_by_night', name: 'Harbour by night', from: 'marina', level: 300, requires: 'marina', xp: 30000,
    legs: ['traffic', 'leading', 'wash', 'traffic', 'set', 'leading', 'current', 'traffic', 'wash', 'leading'],
    detail: 'Read the lit marks through the night traffic and the wakes of the big ships.',
  },
  {
    id: 'monsoon_crossing', name: 'Monsoon crossing', from: 'changi', level: 500, requires: 'sentosa', xp: 38000,
    legs: ['wind', 'set', 'current', 'reef', 'traffic', 'wash', 'set', 'wind', 'leading', 'reef', 'set', 'channel'],
    detail: 'Sail the length of the island in a monsoon squall, wind and tide against each other the whole way.',
  },
]);

export const DIRECT_PASSAGE_CERTIFICATE = 'ubin_creeks';
