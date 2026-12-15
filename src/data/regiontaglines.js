// A short line under each region's name on its title card (game/cinematics.js,
// ui/cinematicui.js): what the place feels like the moment you walk in. Cosy,
// a little Singaporean, British spelling. Region names as world.js spells them.

import { RAIL_BY_NAME } from './transport.js';

export const REGION_TAGLINES = {
  'Kampong Glam': 'Golden domes, kopi on the boil and a kampong waking up',
  Chinatown: 'Lanterns, shophouses and the smell of char siew',
  'Marina Bay': 'City lights dancing on the bay',
  'Bukit Timah': 'The island’s highest hill, wrapped in old forest',
  'Jurong Forest': 'Tall trees, cool shade and cheeky monkeys',
  'Mandai Rainforest': 'Rain on the leaves and birdsong all day long',
  'MacRitchie Reservoir': 'Boardwalks over still water, monkeys watching',
  'Punggol Waterway': 'Breezy evenings by the water',
  'Sungei Buloh Wetlands': 'Mangroves, mudskippers and the odd crocodile',
  'Sentosa Beach': 'Warm sand and a sunset worth the wait',
  'Changi Coast': 'Sea breeze, satay and planes heading home',
  'Southern Islands': 'Little islands under a big, bright sky',
  'Pulau Ubin': 'The last kampong: bumboats, bicycles and durian',
  'Coney Island': 'Casuarinas whispering over a quiet shore',
  'Gardens by the Bay': 'Supertrees glowing as the sun goes down',
  'Kranji Farmlands': 'Fresh eggs, frog song and wide green fields',
  'Transit Road, Nee Soon Camp': 'Rain on the zinc roof, teh tarik under the awning',
  'Tuas Docklands': 'Cranes and containers humming through the night',
  'Temasek Ruins': 'Old stones of old Temasek. Tread softly',
  'The Celestial Peaks': 'Above the clouds, where the stars feel close',
  'Tekong Badlands': 'Rough ground and rougher foes. Steady lah',
  'The Shadow Rift': 'Where even the lanterns are afraid',
  'Pulau Hantu': 'Ghost Island. Best not to look behind you',
  'The Wilderness': 'No kopi out here. Stay sharp, adventurer',
};

/** A region's tagline, or '' for anywhere unlisted (the card then shows its levels). */
export const regionTagline = (name) => REGION_TAGLINES[name] || RAIL_BY_NAME.get(name)?.blurb || '';
