// The atlas contents page: four plates, their captions, time allowances and
// the pool of quiet changes each printing may carry. Coordinates are in
// panel space (552x560) and match the painters in plates.js / plates2.js;
// `r` is the forgiving click radius around each change.
import { paintAtoll, paintVolcano } from './plates.js';
import { paintAurora, paintOasis } from './plates2.js';

const d = (id, x, y, r, label) => ({ id, x, y, r, label });

export const SCENES = [
  {
    numeral: 'I', name: 'Coral Atoll', place: 'The Shallows of Aurel', count: 5, seconds: 150,
    paint: paintAtoll, accent: '#2a9d8f',
    pool: [
      d('sun-disc', 84, 78, 48, 'the sun changed colour'),
      d('cloud-gone', 448, 86, 50, 'a cloud drifted away'),
      d('extra-gull', 292, 168, 36, 'an extra gull'),
      d('coconuts', 193, 266, 38, 'the coconuts vanished'),
      d('hut-roof', 327, 307, 42, 'the hut roof was repainted'),
      d('tower-flag', 467, 256, 36, 'the signal flag changed colour'),
      d('sail-colour', 122, 378, 44, 'the sail changed colour'),
      d('rowboat-gone', 404, 462, 46, 'the rowboat is missing'),
      d('buoy-stripes', 196, 478, 38, 'the buoy was repainted'),
      d('fish-colour', 150, 452, 36, 'a fish changed colour'),
      d('starfish', 196, 408, 36, 'a starfish appeared'),
    ],
  },
  {
    numeral: 'II', name: 'Ember Volcano', place: 'Mount Cindervale', count: 7, seconds: 180,
    paint: paintVolcano, accent: '#f4843c',
    pool: [
      d('moon-phase', 74, 76, 42, 'the moon changed phase'),
      d('smoke-puff', 150, 150, 46, 'a cloud vanished'),
      d('extra-bird', 428, 224, 36, 'an extra bird'),
      d('crater-glow', 276, 196, 46, 'the crater glows brighter'),
      d('lava-branch', 282, 340, 46, 'a new lava stream'),
      d('river-stone', 398, 522, 36, 'a stepping stone is missing'),
      d('hut-roof-ember', 96, 462, 46, 'a hut roof was repainted'),
      d('window-dark', 216, 503, 42, 'the windows went dark'),
      d('hut-flag', 499, 427, 36, 'the hut flag changed colour'),
      d('pine-gone', 308, 452, 46, 'a pine is missing'),
      d('sign-letter', 331, 497, 38, 'the signpost letter changed'),
    ],
  },
  {
    numeral: 'III', name: 'Aurora Observatory', place: 'The Winter Meridian', count: 9, seconds: 210,
    paint: paintAurora, accent: '#40e0aa',
    pool: [
      d('extra-star', 462, 96, 38, 'a bright new star'),
      d('aurora-band', 140, 140, 50, 'an aurora ribbon changed colour'),
      d('moon-crater', 492, 58, 38, 'a new crater on the moon'),
      d('dome-window', 321, 375, 38, 'a window went dark'),
      d('telescope-colour', 392, 362, 42, 'the telescope was repainted'),
      d('cabin-smoke', 174, 304, 44, 'the chimney smoke stopped'),
      d('cabin-roof', 118, 376, 46, 'the cabin roof changed colour'),
      d('pine-gone-snow', 216, 398, 46, 'a pine is missing'),
      d('snowman-scarf', 196, 504, 38, 'the snowman changed scarves'),
      d('sled-gift', 428, 500, 42, 'the gift left the sled'),
      d('lantern-colour', 272, 480, 38, 'a lantern changed colour'),
      d('sign-number', 71, 502, 40, 'the sign number changed'),
    ],
  },
  {
    numeral: 'IV', name: 'Oasis Caravan', place: 'The Amber Crossing', count: 11, seconds: 240,
    paint: paintOasis, accent: '#e8b64c',
    pool: [
      d('oasis-sun', 470, 82, 54, 'a ring around the sun'),
      d('oasis-cloud', 320, 110, 44, 'a cloud vanished'),
      d('oasis-bird', 262, 124, 36, 'an extra bird'),
      d('pool-lily', 150, 452, 40, 'a lily bloomed'),
      d('oasis-coconuts', 92, 343, 40, 'more coconuts'),
      d('tent-stripe', 368, 395, 48, 'the tent stripe changed colour'),
      d('tent-flag', 383, 345, 36, 'the tent flag changed colour'),
      d('camel-blanket', 146, 478, 46, 'the camel blanket changed colour'),
      d('small-camel-gone', 330, 512, 50, 'the young camel wandered off'),
      d('jar-colour', 292, 456, 38, 'a jar changed colour'),
      d('bunting-gone', 118, 322, 50, 'the bunting came down'),
      d('rug-pattern', 404, 527, 40, 'a diamond appeared on the rug'),
      d('small-tent-stripe', 492, 462, 44, 'the small tent stripe changed'),
      d('crate-mark', 448, 503, 38, 'a mark appeared on the crate'),
      d('dune-bloom', 96, 352, 38, 'a desert bloom opened'),
    ],
  },
];
