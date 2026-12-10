/* Maxi Cart 2 — 8 Richly Textured 2048x2048 Tracks, Visible Anti-Cut Barriers & Persistent Road Tire Marks */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var TEX_SIZE = 2048;
  var TERRAIN = {
    OFFROAD: 0,
    ROAD: 1,
    CURB: 2,
    BOOST: 3,
    JUMP: 4,
    HAZARD_SLOW: 5,
    ICE: 6,
    FALL_VOID: 7,
    WALL: 8
  };

  var CUPS = [
    {
      id: 'puppy',
      name: 'Puppy Cup',
      subtitle: 'Sunny parks, tiled kitchens, sandy boardwalks & backyard mud!',
      tracks: ['bark_park', 'kitchen_tile', 'sandy_paws', 'backyard_mud']
    },
    {
      id: 'zoomies',
      name: 'Zoomies Cup',
      subtitle: 'Snowy peaks, neon rooftops, toybox turns & cosmic rainbow speed!',
      tracks: ['husky_peaks', 'midnight_alley', 'toybox_speedway', 'rainbow_collar']
    },
    {
      id: 'adventure',
      name: 'Adventure Cup',
      subtitle: 'Towering redwoods, Texas ranchland, big-city avenues & volcanic magma!',
      tracks: ['redwood_trail', 'lone_star_ranch', 'metro_barkway', 'lava_caldera']
    }
  ];

  var TRACK_DEFS = [
    {
      id: 'bark_park',
      cup: 'puppy',
      name: 'Bark Park',
      tagline: 'Wide sunlit asphalt, park guardrails, blossom trees & long straights!',
      musicTheme: 'bark_park',
      roadWidth: 118,
      shoulderWidth: 72,
      wallTheme: { h: 20, colA: '#e63946', colB: '#f5f7fa', top: '#ffffff', base: '#785233', post: '#a67449' },
      skidColor: [24, 26, 32],
      skyTop: '#1d72e8',
      skyMid: '#5ab4ff',
      skyBot: '#c4f0ff',
      horizonType: 'park',
      fogColor: [182, 232, 255],
      offroadPalette: ['#3d9941', '#358a39', '#49ab4d', '#2f7d33'],
      roadPalette: ['#58606e', '#4f5763', '#636c7a'],
      curbColors: ['#e63946', '#f7f7f7'],
      propTypes: ['tree_oak', 'tree_blossom', 'hydrant', 'doghouse', 'park_bench', 'flower_bush'],
      boostIndices: [{ s: 0.12, side: -0.26 }, { s: 0.36, side: 0.28 }, { s: 0.72, side: -0.24 }, { s: 0.90, side: 0.22 }],
      jumpIndices: [{ s: 0.537, side: 0.22 }],
      itemBoxIndices: [0.16, 0.44, 0.76],
      mudPatches: [
        { s: 0.56, side: 0.22, r: 34, color: '#38bdf8', kind: 'water' }
      ],
      icePatches: [],
      movers: [],
      points: [
        [0.18, 0.80], [0.16, 0.50], [0.18, 0.22], [0.42, 0.15],
        [0.72, 0.16], [0.86, 0.32], [0.82, 0.54], [0.64, 0.62],
        [0.78, 0.80], [0.52, 0.86]
      ]
    },
    {
      id: 'kitchen_tile',
      cup: 'puppy',
      name: 'Kitchen Tile Dash',
      tagline: 'Wood-grain kitchen tiles, cozy rug boosts, safety gates & Roombas!',
      musicTheme: 'kitchen_tile',
      roadWidth: 114,
      shoulderWidth: 68,
      wallTheme: { h: 22, colA: '#d9cfc3', colB: '#c9beb0', top: '#c48952', base: '#4a433d', post: '#736b63' },
      skidColor: [42, 38, 36],
      skyTop: '#c9d6ea',
      skyMid: '#e6ecf5',
      skyBot: '#f7f1e6',
      horizonType: 'kitchen',
      fogColor: [236, 230, 220],
      offroadPalette: ['#8c847b', '#807870', '#968e85', '#746c64'],
      roadPalette: ['#ada7a0', '#9e9891', '#bab4ad'],
      curbColors: ['#3b4252', '#e5e9f0'],
      tileStyle: 'kitchen',
      propTypes: ['stool', 'pet_bowl', 'herb_pot', 'doghouse'],
      boostIndices: [{ s: 0.11, side: 0.26 }, { s: 0.35, side: -0.28 }, { s: 0.62, side: 0.24 }, { s: 0.87, side: -0.22 }],
      jumpIndices: [
        { s: 0.228, side: -0.20 },
        { s: 0.268, side: 0.26 },
        { s: 0.548, side: 0.22 },
        { s: 0.728, side: -0.26 },
        { s: 0.818, side: -0.18 }
      ],
      itemBoxIndices: [0.15, 0.42, 0.72],
      mudPatches: [
        { s: 0.29, side: 0.26, r: 34, color: '#d8c5a8', kind: 'fur' },
        { s: 0.75, side: -0.26, r: 34, color: '#d8c5a8', kind: 'fur' }
      ],
      icePatches: [],
      movers: [
        { type: 'roomba', s: 0.24, dir:  1, speed: 0.016, amp: 42, zigFreq: 0.28, phase: 0.00 },
        { type: 'roomba', s: 0.57, dir: -1, speed: 0.017, amp: 44, zigFreq: 0.31, phase: 0.35 },
        { type: 'roomba', s: 0.84, dir:  1, speed: 0.015, amp: 40, zigFreq: 0.25, phase: 0.68 }
      ],
      points: [
        [0.16, 0.82], [0.15, 0.50], [0.16, 0.18], [0.46, 0.15],
        [0.64, 0.34], [0.84, 0.20], [0.87, 0.52], [0.84, 0.82],
        [0.56, 0.84], [0.36, 0.85]
      ]
    },
    {
      id: 'sandy_paws',
      cup: 'puppy',
      name: 'Sandy Paws Beach',
      tagline: 'Timber boardwalk, rope rails, sandcastles, surfboards & crabs!',
      musicTheme: 'sandy_paws',
      roadWidth: 114,
      shoulderWidth: 72,
      wallTheme: { h: 19, colA: '#b57c45', colB: '#9e6835', top: '#f0d28c', base: '#5e3c1c', post: '#784c24' },
      skidColor: [78, 52, 26],
      skyTop: '#0e87d4',
      skyMid: '#4cc9f0',
      skyBot: '#ffe099',
      horizonType: 'beach',
      fogColor: [245, 220, 170],
      offroadPalette: ['#ebd197', '#e0c484', '#f2da9e', '#32b8cc'],
      roadPalette: ['#b8834b', '#a8743e', '#c99358'],
      curbColors: ['#ffd54f', '#2ec4b6'],
      tileStyle: 'boardwalk',
      propTypes: ['palm', 'umbrella', 'sandcastle', 'surfboard'],
      boostIndices: [{ s: 0.14, side: -0.28 }, { s: 0.37, side: 0.26 }, { s: 0.74, side: -0.24 }, { s: 0.91, side: 0.25 }],
      jumpIndices: [
        { s: 0.288, side: -0.22 },
        { s: 0.54, side: 0.24 },
        { s: 0.608, side: 0.30 },
        { s: 0.798, side: -0.20 }
      ],
      itemBoxIndices: [0.18, 0.46, 0.80],
      mudPatches: [{ s: 0.63, side: 0.30, r: 36, color: '#29b6cc', kind: 'water' }],
      icePatches: [],
      movers: [
        { type: 'crab', s: 0.31, amp: 34, speed: 1.9, phase: 0.5 },
        { type: 'crab', s: 0.82, amp: 32, speed: 2.0, phase: 3.1 }
      ],
      points: [
        [0.18, 0.80], [0.15, 0.48], [0.22, 0.18], [0.54, 0.15],
        [0.84, 0.22], [0.86, 0.54], [0.64, 0.56], [0.76, 0.82],
        [0.48, 0.86], [0.28, 0.84]
      ]
    },
    {
      id: 'backyard_mud',
      cup: 'puppy',
      name: 'Backyard Mudway',
      tagline: 'Rutted dirt bends, farm fences, hay bales & mud-pit jump ramps!',
      musicTheme: 'backyard_mud',
      roadWidth: 112,
      shoulderWidth: 70,
      wallTheme: { h: 20, colA: '#8f5b2e', colB: '#7a4b24', top: '#c48a52', base: '#3d2410', post: '#5c3718' },
      skidColor: [64, 38, 18],
      skyTop: '#2b7bd6',
      skyMid: '#72b8ed',
      skyBot: '#c7eba9',
      horizonType: 'farm',
      fogColor: [195, 224, 182],
      offroadPalette: ['#4a7a34', '#3f6b2b', '#578a3e', '#694a2e'],
      roadPalette: ['#9e7144', '#8a5f35', '#b08050'],
      curbColors: ['#d97706', '#fef3c7'],
      tileStyle: 'dirt',
      propTypes: ['doghouse', 'tree_oak', 'hay_bale', 'mud_sign', 'hydrant'],
      boostIndices: [{ s: 0.10, side: 0.28 }, { s: 0.40, side: -0.26 }, { s: 0.72, side: 0.26 }, { s: 0.91, side: -0.24 }],
      jumpIndices: [
        { s: 0.218, side: -0.24 },
        { s: 0.458, side: 0.22 },
        { s: 0.658, side: -0.20 },
        { s: 0.838, side: 0.22 }
      ],
      itemBoxIndices: [0.15, 0.42, 0.74],
      mudPatches: [
        { s: 0.24, side: -0.24, r: 36, color: '#59371c', kind: 'mud' },
        { s: 0.48, side: 0.22, r: 38, color: '#59371c', kind: 'mud' },
        { s: 0.68, side: -0.20, r: 36, color: '#59371c', kind: 'mud' },
        { s: 0.86, side: 0.22, r: 34, color: '#59371c', kind: 'mud' }
      ],
      icePatches: [],
      movers: [],
      points: [
        [0.16, 0.82], [0.15, 0.44], [0.22, 0.16], [0.56, 0.15],
        [0.84, 0.24], [0.78, 0.46], [0.44, 0.46], [0.44, 0.66],
        [0.82, 0.68], [0.78, 0.86], [0.42, 0.86]
      ]
    },
    {
      id: 'husky_peaks',
      cup: 'zoomies',
      name: 'Husky Snow Peaks',
      tagline: 'Alpine slalom, slick road ice, frost crystal hazards & powdery drifts!',
      musicTheme: 'husky_peaks',
      roadWidth: 112,
      shoulderWidth: 66,
      wallTheme: { h: 21, colA: '#0ea5e9', colB: '#e0f2fe', top: '#ffffff', base: '#1e3a5f', post: '#38bdf8' },
      skidColor: [215, 240, 255],
      skyTop: '#162f61',
      skyMid: '#4f86c6',
      skyBot: '#cfeaff',
      horizonType: 'snow',
      fogColor: [204, 234, 255],
      offroadPalette: ['#e6f4ff', '#d5ebfc', '#f2faff', '#c3e0f7'],
      roadPalette: ['#6884a6', '#5a7699', '#7b98ba'],
      curbColors: ['#38bdf8', '#ffffff'],
      tileStyle: 'snow',
      propTypes: ['pine_snow', 'snowman', 'ice_crystal', 'ski_cabin'],
      boostIndices: [{ s: 0.12, side: -0.26 }, { s: 0.42, side: 0.28 }, { s: 0.64, side: -0.24 }, { s: 0.90, side: 0.26 }],
      jumpIndices: [
        { s: 0.220, side: 0.24 },
        { s: 0.340, side: -0.22 },
        { s: 0.540, side: 0.22 },
        { s: 0.800, side: -0.24 }
      ],
      itemBoxIndices: [0.16, 0.48, 0.76],
      mudPatches: [],
      icePatches: [
        { s: 0.23, len: 0.11 },
        { s: 0.65, len: 0.13 }
      ],
      movers: [
        { type: 'ice_hazard', s: 0.36, amp: 32, speed: 1.5, phase: 0.4 },
        { type: 'ice_hazard', s: 0.56, amp: 34, speed: 1.7, phase: 2.2 },
        { type: 'ice_hazard', s: 0.82, amp: 30, speed: 1.6, phase: 4.1 }
      ],
      points: [
        [0.16, 0.80], [0.15, 0.44], [0.22, 0.16], [0.52, 0.16],
        [0.44, 0.44], [0.70, 0.36], [0.86, 0.18], [0.86, 0.56],
        [0.64, 0.66], [0.78, 0.85], [0.42, 0.85]
      ]
    },
    {
      id: 'midnight_alley',
      cup: 'zoomies',
      name: 'Midnight Cat Alley',
      tagline: 'Wet neon asphalt, rooftop guardrails, glowing signs & night speed!',
      musicTheme: 'midnight_alley',
      roadWidth: 108,
      shoulderWidth: 66,
      wallTheme: { h: 24, colA: '#2b244d', colB: '#221c3d', top: '#ff2e97', base: '#38f2ff', post: '#463b7a' },
      skidColor: [14, 14, 22],
      skyTop: '#07081c',
      skyMid: '#1d1240',
      skyBot: '#47216b',
      horizonType: 'city',
      fogColor: [48, 26, 82],
      offroadPalette: ['#1c1836', '#16122b', '#231e42', '#2b244f'],
      roadPalette: ['#383a50', '#2e3044', '#464966'],
      curbColors: ['#ff2e97', '#38f2ff'],
      tileStyle: 'neon',
      propTypes: ['neon_cat', 'alley_lamp', 'dumpster'],
      boostIndices: [{ s: 0.10, side: 0.26 }, { s: 0.36, side: -0.26 }, { s: 0.62, side: 0.28 }, { s: 0.86, side: -0.24 }],
      jumpIndices: [
        { s: 0.28, side: -0.24 },
        { s: 0.518, side: 0.22 },
        { s: 0.728, side: -0.20 }
      ],
      itemBoxIndices: [0.15, 0.44, 0.76],
      mudPatches: [
        { s: 0.75, side: -0.20, r: 34, color: '#2b1e4a', kind: 'water' }
      ],
      icePatches: [],
      movers: [
        { type: 'car', variant: 'taxi',  s: 0.22, lane:  0.26, dir:  1, speed: 0.022 },
        { type: 'car', variant: 'sedan', s: 0.46, lane: -0.26, dir: -1, speed: 0.021 },
        { type: 'car', variant: 'van',   s: 0.70, lane:  0.26, dir:  1, speed: 0.023 },
        { type: 'car', variant: 'taxi',  s: 0.88, lane: -0.26, dir: -1, speed: 0.020 }
      ],
      points: [
        [0.16, 0.82], [0.15, 0.48], [0.28, 0.38], [0.18, 0.16],
        [0.54, 0.15], [0.84, 0.18], [0.87, 0.48], [0.64, 0.58],
        [0.82, 0.82], [0.46, 0.86]
      ]
    },
    {
      id: 'toybox_speedway',
      cup: 'zoomies',
      name: 'Toybox Speedway',
      tagline: 'Checkered playroom speedway, brick barriers, plush dice & crayons!',
      musicTheme: 'toybox_speedway',
      roadWidth: 110,
      shoulderWidth: 68,
      wallTheme: { h: 22, colA: '#ff595e', colB: '#ffca3a', top: '#38bdf8', base: '#1982c4', post: '#ffffff' },
      skidColor: [56, 62, 78],
      skyTop: '#ff7a45',
      skyMid: '#ffb35c',
      skyBot: '#fff0ad',
      horizonType: 'toybox',
      fogColor: [255, 232, 168],
      offroadPalette: ['#4ecdc4', '#45b7af', '#ffd166', '#ef476f'],
      roadPalette: ['#f0f3fa', '#d8e0f0', '#e4eaf7'],
      curbColors: ['#ff595e', '#ffca3a'],
      tileStyle: 'checker',
      propTypes: ['toy_block', 'plush_dice', 'crayon_post'],
      boostIndices: [{ s: 0.10, side: -0.28 }, { s: 0.32, side: 0.26 }, { s: 0.58, side: -0.26 }, { s: 0.84, side: 0.24 }],
      jumpIndices: [
        { s: 0.228, side: 0.22 },
        { s: 0.718, side: -0.24 }
      ],
      itemBoxIndices: [0.14, 0.45, 0.78],
      mudPatches: [
        { s: 0.25, side: 0.22, r: 32, color: '#ff595e', kind: 'paint' },
        { s: 0.74, side: -0.24, r: 32, color: '#1982c4', kind: 'water' }
      ],
      icePatches: [],
      movers: [],
      points: [
        [0.16, 0.82], [0.15, 0.44], [0.18, 0.16], [0.44, 0.16],
        [0.46, 0.54], [0.68, 0.52], [0.68, 0.18], [0.87, 0.22],
        [0.86, 0.68], [0.76, 0.86], [0.42, 0.85]
      ]
    },
    {
      id: 'rainbow_collar',
      cup: 'zoomies',
      name: 'Rainbow Collar Road',
      tagline: 'Crystalline rainbow highway, gold rails, star crystals & cosmic vistas!',
      musicTheme: 'rainbow_collar',
      roadWidth: 106,
      shoulderWidth: 0,
      wallTheme: { h: 16, colA: '#ffd54f', colB: '#38bdf8', top: '#fff8c4', base: '#a855f7', post: '#ffffff' },
      skidColor: [255, 255, 255],
      isRainbow: true,
      skyTop: '#040414',
      skyMid: '#150d3d',
      skyBot: '#2e1661',
      horizonType: 'space',
      fogColor: [28, 16, 72],
      offroadPalette: ['#000000'],
      roadPalette: ['#ff4d6d', '#ff9e00', '#ffd54f', '#4ade80', '#38bdf8', '#a855f7'],
      curbColors: ['#fff6b0', '#ffffff'],
      propTypes: ['rainbow_pillar', 'star_crystal'],
      boostIndices: [{ s: 0.11, side: 0.24 }, { s: 0.34, side: -0.26 }, { s: 0.55, side: 0.26 }, { s: 0.76, side: -0.24 }, { s: 0.91, side: 0.22 }],
      jumpIndices: [{ s: 0.24, side: -0.22 }, { s: 0.65, side: 0.24 }],
      itemBoxIndices: [0.15, 0.44, 0.73],
      mudPatches: [],
      icePatches: [],
      movers: [],
      points: [
        [0.16, 0.80], [0.14, 0.42], [0.28, 0.15], [0.58, 0.18],
        [0.82, 0.16], [0.88, 0.46], [0.68, 0.56], [0.82, 0.80],
        [0.52, 0.87], [0.32, 0.76]
      ]
    },
    {
      id: 'redwood_trail',
      cup: 'adventure',
      name: 'Redwood Paws Forest',
      tagline: 'Towering Pacific Northwest redwoods, misty pines, ferns & creek jumps!',
      musicTheme: 'redwood_trail',
      roadWidth: 112,
      shoulderWidth: 72,
      wallTheme: { h: 21, colA: '#6e4226', colB: '#59331c', top: '#3c8549', base: '#2b190d', post: '#472814' },
      skidColor: [28, 22, 16],
      skyTop: '#2c6b82',
      skyMid: '#7cb5c2',
      skyBot: '#d6ebe6',
      horizonType: 'forest',
      fogColor: [188, 218, 212],
      offroadPalette: ['#1f4d2d', '#183d23', '#2a633b', '#384f2b'],
      roadPalette: ['#52585e', '#454b52', '#646b73'],
      curbColors: ['#8c542b', '#e6dec8'],
      tileStyle: 'forest',
      propTypes: ['tree_redwood', 'tree_redwood', 'tree_redwood', 'moss_rock', 'fern_cluster', 'trail_sign'],
      boostIndices: [{ s: 0.11, side: -0.26 }, { s: 0.37, side: 0.28 }, { s: 0.67, side: -0.26 }, { s: 0.90, side: 0.24 }],
      jumpIndices: [
        { s: 0.258, side: 0.22 },
        { s: 0.578, side: -0.24 },
        { s: 0.788, side: 0.24 }
      ],
      itemBoxIndices: [0.16, 0.46, 0.74],
      mudPatches: [
        { s: 0.28, side: 0.22, r: 34, color: '#3b9cc2', kind: 'water' },
        { s: 0.60, side: -0.24, r: 34, color: '#3b9cc2', kind: 'water' },
        { s: 0.81, side: 0.24, r: 34, color: '#4d3621', kind: 'mud' }
      ],
      icePatches: [],
      movers: [],
      points: [
        [0.15, 0.82], [0.15, 0.42], [0.24, 0.16], [0.58, 0.15],
        [0.86, 0.24], [0.85, 0.52], [0.56, 0.44], [0.44, 0.62],
        [0.78, 0.78], [0.54, 0.88], [0.32, 0.84]
      ]
    },
    {
      id: 'lone_star_ranch',
      cup: 'adventure',
      name: 'Lone Star Ranch',
      tagline: 'Sunlit Texas ranchland, cacti, windmills, mesas & rolling furballs!',
      musicTheme: 'lone_star_ranch',
      roadWidth: 116,
      shoulderWidth: 74,
      wallTheme: { h: 20, colA: '#b5743c', colB: '#9e622f', top: '#e3b57d', base: '#4f2c12', post: '#78461e' },
      skidColor: [82, 46, 22],
      skyTop: '#1b78d6',
      skyMid: '#70b8f0',
      skyBot: '#ffe2a8',
      horizonType: 'ranch',
      fogColor: [242, 214, 168],
      offroadPalette: ['#d49c59', '#c78c48', '#deaa68', '#b87c3b'],
      roadPalette: ['#ad6b3e', '#995b31', '#bf7c4d'],
      curbColors: ['#c93b2b', '#f7eed7'],
      tileStyle: 'dirt',
      propTypes: ['cactus', 'cactus', 'cactus', 'cactus', 'hay_bale', 'hay_bale', 'hay_bale', 'windmill', 'windmill', 'wagon_wheel', 'texas_star'],
      boostIndices: [{ s: 0.12, side: 0.28 }, { s: 0.41, side: -0.26 }, { s: 0.69, side: 0.26 }, { s: 0.89, side: -0.24 }],
      jumpIndices: [
        { s: 0.238, side: -0.22 },
        { s: 0.518, side: 0.24 },
        { s: 0.748, side: -0.22 }
      ],
      itemBoxIndices: [0.16, 0.46, 0.80],
      mudPatches: [
        { s: 0.33, side: -0.22, r: 35, color: '#6b4222', kind: 'mud' },
        { s: 0.54, side: 0.24, r: 36, color: '#6b4222', kind: 'mud' },
        { s: 0.84, side: -0.20, r: 34, color: '#6b4222', kind: 'mud' }
      ],
      icePatches: [],
      movers: [
        { type: 'tumbleweed', s: 0.26, amp: 36, speed: 1.7, phase: 0.4 },
        { type: 'tumbleweed', s: 0.77, amp: 36, speed: 1.9, phase: 2.8 },
        { type: 'longhorn', s: 0.415, lane:  0.66 },
        { type: 'longhorn', s: 0.660, lane: -0.66 },
        { type: 'longhorn', s: 0.833, lane:  0.72 }
      ],
      points: [
        [0.16, 0.82], [0.16, 0.46], [0.22, 0.18], [0.50, 0.14],
        [0.84, 0.20], [0.86, 0.48], [0.64, 0.48], [0.46, 0.62],
        [0.80, 0.82], [0.46, 0.86]
      ]
    },
    {
      id: 'metro_barkway',
      cup: 'adventure',
      name: 'Metro Barkway',
      tagline: 'Figure-8 city crossroads, two-way traffic cars, skyscrapers & crosswalks!',
      musicTheme: 'metro_barkway',
      roadWidth: 112,
      shoulderWidth: 56,
      isCrossing: true,
      wallTheme: { h: 22, colA: '#b8c0cc', colB: '#9fa8b5', top: '#ffd54f', base: '#3d4452', post: '#6c7585' },
      skidColor: [20, 22, 28],
      skyTop: '#1e6bd6',
      skyMid: '#68b0f2',
      skyBot: '#d9ecff',
      horizonType: 'metro',
      fogColor: [198, 224, 248],
      offroadPalette: ['#9aa1ad', '#8c94a1', '#aeb5c2', '#7e8694'],
      roadPalette: ['#424754', '#383c47', '#4e5463'],
      curbColors: ['#ffd54f', '#2b303d'],
      tileStyle: 'city_ave',
      propTypes: ['traffic_light', 'city_hydrant', 'street_tree', 'city_kiosk'],
      boostIndices: [{ s: 0.10, side: -0.26 }, { s: 0.41, side: 0.28 }, { s: 0.62, side: -0.26 }, { s: 0.91, side: 0.26 }],
      jumpIndices: [
        { s: 0.22, side: 0.24 },
        { s: 0.498, side: -0.24 },
        { s: 0.72, side: 0.22 }
      ],
      itemBoxIndices: [0.14, 0.46, 0.75],
      mudPatches: [
        { s: 0.52, side: -0.24, r: 32, color: '#3fa9db', kind: 'water' }
      ],
      icePatches: [],
      movers: [
        { type: 'car', variant: 'taxi',  s: 0.16, lane:  0.26, dir:  1, speed: 0.024 },
        { type: 'car', variant: 'sedan', s: 0.39, lane: -0.26, dir: -1, speed: 0.022 },
        { type: 'car', variant: 'van',   s: 0.58, lane:  0.26, dir:  1, speed: 0.025 },
        { type: 'car', variant: 'sedan', s: 0.79, lane: -0.26, dir: -1, speed: 0.023 },
        { type: 'car', variant: 'taxi',  s: 0.94, lane: -0.26, dir: -1, speed: 0.021 }
      ],
      points: [
        [0.16, 0.74], [0.16, 0.42], [0.22, 0.18], [0.40, 0.20],
        [0.50, 0.50],
        [0.64, 0.82], [0.84, 0.78], [0.85, 0.46], [0.80, 0.18],
        [0.62, 0.20],
        [0.50, 0.50],
        [0.36, 0.84]
      ]
    },
    {
      id: 'lava_caldera',
      cup: 'adventure',
      name: 'Lava Paws Caldera',
      tagline: 'Volcanic obsidian circuit, magma lakes, glowing spires & fiery jumps!',
      musicTheme: 'lava_caldera',
      roadWidth: 110,
      shoulderWidth: 64,
      wallTheme: { h: 22, colA: '#30273d', colB: '#241c2e', top: '#ff6b00', base: '#140f1c', post: '#473959' },
      skidColor: [255, 110, 20],
      skyTop: '#1a0714',
      skyMid: '#5c1414',
      skyBot: '#c94316',
      horizonType: 'lava',
      fogColor: [165, 58, 22],
      offroadPalette: ['#d93800', '#ff5900', '#b82500', '#ff8c00'],
      roadPalette: ['#302b38', '#26212e', '#3e374a'],
      curbColors: ['#ff6b00', '#ffd54f'],
      tileStyle: 'lava',
      propTypes: ['obsidian_spire', 'lava_torch', 'magma_rock'],
      boostIndices: [{ s: 0.11, side: 0.26 }, { s: 0.34, side: -0.28 }, { s: 0.58, side: 0.26 }, { s: 0.82, side: -0.26 }, { s: 0.92, side: 0.22 }],
      jumpIndices: [
        { s: 0.228, side: -0.20 },
        { s: 0.458, side: 0.24 },
        { s: 0.698, side: -0.24 }
      ],
      itemBoxIndices: [0.15, 0.42, 0.74],
      mudPatches: [
        { s: 0.25, side: -0.20, r: 34, color: '#ff4d00', kind: 'lava' },
        { s: 0.48, side: 0.24, r: 34, color: '#ff4d00', kind: 'lava' },
        { s: 0.72, side: -0.24, r: 34, color: '#ff4d00', kind: 'lava' }
      ],
      icePatches: [],
      movers: [],
      points: [
        [0.16, 0.80], [0.14, 0.44], [0.26, 0.16], [0.50, 0.34],
        [0.74, 0.16], [0.87, 0.42], [0.72, 0.60], [0.50, 0.58],
        [0.68, 0.84], [0.36, 0.86]
      ]
    }
  ];

  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function catmullRom(p0, p1, p2, p3, t) {
    var t2 = t * t;
    var t3 = t2 * t;
    return 0.5 * (
      (2 * p1) +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3
    );
  }

  function buildWaypoints(normPoints) {
    var n = normPoints.length;
    var samplesPerSeg = 36;
    var raw = [];
    for (var i = 0; i < n; i++) {
      var p0 = normPoints[(i - 1 + n) % n];
      var p1 = normPoints[i];
      var p2 = normPoints[(i + 1) % n];
      var p3 = normPoints[(i + 2) % n];
      for (var j = 0; j < samplesPerSeg; j++) {
        var t = j / samplesPerSeg;
        raw.push({
          x: catmullRom(p0[0], p1[0], p2[0], p3[0], t) * TEX_SIZE,
          y: catmullRom(p0[1], p1[1], p2[1], p3[1], t) * TEX_SIZE
        });
      }
    }
    var totalLen = 0;
    var m = raw.length;
    var waypoints = [];
    for (var k = 0; k < m; k++) {
      var cur = raw[k];
      var nxt = raw[(k + 1) % m];
      var prv = raw[(k - 1 + m) % m];
      var dx = nxt.x - prv.x;
      var dy = nxt.y - prv.y;
      var len = Math.hypot(dx, dy) || 1;
      var tx = dx / len;
      var ty = dy / len;
      var segDist = Math.hypot(nxt.x - cur.x, nxt.y - cur.y);
      waypoints.push({
        x: cur.x, y: cur.y, tx: tx, ty: ty, nx: -ty, ny: tx,
        angle: Math.atan2(ty, tx), dist: totalLen, s: 0
      });
      totalLen += segDist;
    }
    for (var q = 0; q < m; q++) waypoints[q].s = waypoints[q].dist / totalLen;
    return { waypoints: waypoints, totalLen: totalLen };
  }

  function sampleAtS(waypoints, s) {
    s = ((s % 1) + 1) % 1;
    var n = waypoints.length;
    var f = s * n;
    var i0 = Math.floor(f) % n;
    var i1 = (i0 + 1) % n;
    var frac = f - Math.floor(f);
    var a = waypoints[i0];
    var b = waypoints[i1];
    var dAng = b.angle - a.angle;
    while (dAng > Math.PI) dAng -= Math.PI * 2;
    while (dAng < -Math.PI) dAng += Math.PI * 2;
    var ang = a.angle + dAng * frac;
    var tx = Math.cos(ang);
    var ty = Math.sin(ang);
    return {
      x: a.x + (b.x - a.x) * frac,
      y: a.y + (b.y - a.y) * frac,
      tx: tx,
      ty: ty,
      nx: -ty,
      ny: tx,
      angle: ang,
      s: s
    };
  }

  var trackCache = {};
  var minimapCache = {};

  function renderMinimapCanvas(def, waypoints) {
    var W = TEX_SIZE;
    var H = TEX_SIZE;
    var startWp = waypoints[0];
    var miniCanvas = document.createElement('canvas');
    miniCanvas.width = 96;
    miniCanvas.height = 96;
    var mn = miniCanvas.getContext('2d');
    mn.imageSmoothingEnabled = false;
    mn.clearRect(0, 0, 96, 96);
    mn.lineJoin = 'round';
    mn.lineCap = 'round';
    mn.beginPath();
    for (var mi = 0; mi < waypoints.length; mi++) {
      var mx2 = (waypoints[mi].x / W) * 96;
      var my2 = (waypoints[mi].y / H) * 96;
      if (mi === 0) mn.moveTo(mx2, my2);
      else mn.lineTo(mx2, my2);
    }
    mn.closePath();
    mn.strokeStyle = '#090d1c';
    mn.lineWidth = 9;
    mn.stroke();
    if (def.isRainbow && def.roadPalette && def.roadPalette.length > 0) {
      var rbCols = def.roadPalette;
      var rbBands = rbCols.length * 2; // 2 full vibrant rainbow cycles around the loop
      var wpLen = waypoints.length;
      mn.lineWidth = 5.5;
      mn.lineCap = 'butt';
      for (var rb = 0; rb < rbBands; rb++) {
        var iStart = Math.floor((rb / rbBands) * wpLen);
        var iEnd = Math.floor(((rb + 1) / rbBands) * wpLen) + 1;
        mn.beginPath();
        for (var wi = iStart; wi <= iEnd; wi++) {
          var wpt = waypoints[wi % wpLen];
          var rmx = (wpt.x / W) * 96;
          var rmy = (wpt.y / H) * 96;
          if (wi === iStart) mn.moveTo(rmx, rmy);
          else mn.lineTo(rmx, rmy);
        }
        mn.strokeStyle = rbCols[rb % rbCols.length];
        mn.stroke();
      }
      mn.lineCap = 'round';
    } else {
      mn.strokeStyle = '#6c82b5';
      mn.lineWidth = 5.5;
      mn.stroke();
    }

    // Crisp Checkered Finish Line across the minimap track!
    var smx = (startWp.x / W) * 96;
    var smy = (startWp.y / H) * 96;
    mn.save();
    mn.translate(smx, smy);
    mn.rotate(startWp.angle);
    var msq = 2;
    for (var mr = -1; mr <= 0; mr++) {
      for (var mc = -3; mc <= 2; mc++) {
        mn.fillStyle = ((mr + mc) & 1) ? '#111116' : '#ffffff';
        mn.fillRect(mr * msq, mc * msq, msq, msq);
      }
    }
    mn.restore();
    return miniCanvas;
  }

  function buildTrackMinimap(trackId) {
    if (minimapCache[trackId]) return minimapCache[trackId];
    if (trackCache[trackId] && trackCache[trackId].minimap) {
      minimapCache[trackId] = trackCache[trackId].minimap;
      return minimapCache[trackId];
    }
    var def = null;
    for (var i = 0; i < TRACK_DEFS.length; i++) {
      if (TRACK_DEFS[i].id === trackId) { def = TRACK_DEFS[i]; break; }
    }
    if (!def) def = TRACK_DEFS[0];
    var spline = buildWaypoints(def.points);
    var mini = renderMinimapCanvas(def, spline.waypoints);
    minimapCache[def.id] = mini;
    return mini;
  }

  function buildTrack(trackId) {
    if (trackCache[trackId]) return trackCache[trackId];
    var def = null;
    for (var i = 0; i < TRACK_DEFS.length; i++) {
      if (TRACK_DEFS[i].id === trackId) { def = TRACK_DEFS[i]; break; }
    }
    if (!def) def = TRACK_DEFS[0];

    var rand = mulberry32(trackId.split('').reduce(function (a, ch) { return a * 31 + ch.charCodeAt(0); }, 19));
    var spline = buildWaypoints(def.points);
    var waypoints = spline.waypoints;
    var W = TEX_SIZE;
    var H = TEX_SIZE;

    var texCanvas = document.createElement('canvas');
    texCanvas.width = W;
    texCanvas.height = H;
    var ctx = texCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // 1. Paint Rich Off-Road Ground Texture
    if (def.isRainbow) {
      ctx.clearRect(0, 0, W, H);
    } else {
      ctx.fillStyle = def.offroadPalette[0];
      ctx.fillRect(0, 0, W, H);
      var tileStep = def.tileStyle === 'kitchen' ? 24 : 16;
      for (var ty = 0; ty < H; ty += tileStep) {
        for (var tx = 0; tx < W; tx += tileStep) {
          if (def.tileStyle === 'kitchen') {
            var plankOffset = ((ty / tileStep) % 2) * 36;
            ctx.fillStyle = def.offroadPalette[Math.floor(rand() * def.offroadPalette.length)];
            ctx.fillRect(tx, ty, tileStep, tileStep - 2);
            ctx.fillStyle = '#5e5750';
            ctx.fillRect(tx, ty + tileStep - 2, tileStep, 2);
            if (((tx + plankOffset) % 72) === 0) ctx.fillRect(tx, ty, 2, tileStep);
          } else if (def.tileStyle === 'checker') {
            var ci = (((tx / tileStep) + (ty / tileStep)) & 1) ? 0 : 1;
            ctx.fillStyle = def.offroadPalette[ci];
            ctx.fillRect(tx, ty, tileStep, tileStep);
            if (rand() < 0.1) {
              ctx.fillStyle = def.offroadPalette[2 + Math.floor(rand() * 2)];
              ctx.fillRect(tx + 3, ty + 3, 8, 8);
            }
          } else {
            if (rand() < 0.55) {
              ctx.fillStyle = def.offroadPalette[1 + Math.floor(rand() * (def.offroadPalette.length - 1))];
              ctx.fillRect(tx, ty, 5 + Math.floor(rand() * 9), 5 + Math.floor(rand() * 9));
            }
          }
        }
      }
      if (def.id === 'sandy_paws') {
        ctx.strokeStyle = '#1ca3c7';
        ctx.lineWidth = 180;
        ctx.strokeRect(0, 0, W, H);
        ctx.strokeStyle = '#6fe3f2';
        ctx.lineWidth = 14;
        ctx.strokeRect(94, 94, W - 188, H - 188);
      }
    }

    // 2. Build Anti-Cut Physical Terrain Mask!
    // Normal tracks: generous off-road shoulder + solid TERRAIN.WALL outside corridor.
    // Rainbow Collar Road: open TERRAIN.FALL_VOID space outside the rainbow ribbon!
    var maskCanvas = document.createElement('canvas');
    maskCanvas.width = W;
    maskCanvas.height = H;
    var mctx = maskCanvas.getContext('2d');
    mctx.imageSmoothingEnabled = false;
    mctx.lineJoin = 'round';
    mctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Orthogonal RGB-cube terrain mask colors (100% immune to Canvas anti-aliasing edge misreads!):
    // WALL=(255,0,0), OFFROAD/FALL_VOID=(0,0,0), CURB=(0,255,0), ROAD=(0,0,255),
    // ICE=(0,255,255), HAZARD_SLOW=(255,0,255), BOOST=(255,255,0), JUMP=(255,255,255)
    mctx.fillStyle = def.isRainbow ? 'rgb(0,0,0)' : 'rgb(255,0,0)';
    mctx.fillRect(0, 0, W, H);

    function traceSpline(c2d) {
      c2d.beginPath();
      c2d.moveTo(waypoints[0].x, waypoints[0].y);
      for (var wi = 1; wi < waypoints.length; wi++) c2d.lineTo(waypoints[wi].x, waypoints[wi].y);
      c2d.closePath();
    }

    var rw = def.roadWidth;
    var sh = def.shoulderWidth || 0;
    var corridorW = rw + sh * 2;

    // Carve generous drivable off-road shoulder corridor on non-rainbow tracks,
    // OR paint solid TERRAIN.WALL strips behind Rainbow Collar Road's start/finish guard rails!
    if (!def.isRainbow) {
      traceSpline(mctx);
      mctx.strokeStyle = 'rgb(0,0,0)';
      mctx.lineWidth = corridorW;
      mctx.stroke();

      // Subtle dark footing line right beneath the setback 3D solid wall
      traceSpline(ctx);
      ctx.strokeStyle = 'rgba(18, 22, 34, 0.55)';
      ctx.lineWidth = corridorW + 14;
      ctx.stroke();
      traceSpline(ctx);
      ctx.strokeStyle = def.offroadPalette[0];
      ctx.lineWidth = corridorW - 2;
      ctx.stroke();
      for (var sw = 0; sw < waypoints.length; sw++) {
        var swp = waypoints[sw];
        for (var sside = -1; sside <= 1; sside += 2) {
          var offS = rw * 0.5 + 16 + rand() * Math.max(8, sh - 22);
          ctx.fillStyle = def.offroadPalette[1 + (sw % Math.max(1, def.offroadPalette.length - 1))];
          ctx.fillRect(swp.x + swp.nx * sside * offS - 5, swp.y + swp.ny * sside * offS - 5, 10, 10);
        }
      }
    } else {
      // Paint thick solid TERRAIN.WALL behind the start/finish guard rails so karts & projectiles bounce off instead of falling through!
      var nWpr = waypoints.length;
      var firstTail = -1;
      var lastHead = -1;
      for (var rwi = 0; rwi < nWpr; rwi++) {
        if (waypoints[rwi].s > 0.945 && firstTail === -1) firstTail = rwi;
        if (waypoints[rwi].s < 0.045) lastHead = rwi;
      }
      if (firstTail !== -1 && lastHead !== -1) {
        var startTail = Math.max(0, firstTail - 1);
        var endHead = Math.min(nWpr - 1, lastHead + 3);
        mctx.save();
        mctx.lineCap = 'butt';
        mctx.lineJoin = 'round';
        mctx.strokeStyle = 'rgb(255,0,0)';
        mctx.lineWidth = rw + 64; // Extends 21px outside the rw+22 curb so karts can never clip through the rails!
        mctx.beginPath();
        mctx.moveTo(waypoints[startTail].x, waypoints[startTail].y);
        for (var r1 = startTail + 1; r1 < nWpr; r1++) {
          mctx.lineTo(waypoints[r1].x, waypoints[r1].y);
        }
        for (var r2 = 0; r2 <= endHead; r2++) {
          mctx.lineTo(waypoints[r2].x, waypoints[r2].y);
        }
        mctx.stroke();
        mctx.restore();
      }
    }

    // 3. Draw Rumble Curbs
    traceSpline(mctx);
    mctx.strokeStyle = 'rgb(0,255,0)';
    mctx.lineWidth = rw + 22;
    mctx.stroke();

    for (var ci2 = 0; ci2 < waypoints.length; ci2++) {
      var a = waypoints[ci2];
      var b = waypoints[(ci2 + 1) % waypoints.length];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = def.curbColors[Math.floor(ci2 / 2) % 2];
      ctx.lineWidth = rw + 22;
      ctx.stroke();
    }

    // 4. Draw Rich Multi-Layered Road Surface Textures!
    traceSpline(mctx);
    mctx.strokeStyle = 'rgb(0,0,255)';
    mctx.lineWidth = rw;
    mctx.stroke();

    if (def.isRainbow) {
      // Shimmering crystalline rainbow tiles with prism cross-bars
      var cols = def.roadPalette;
      var stripW = rw / cols.length;
      for (var si = 0; si < waypoints.length; si++) {
        var wa = waypoints[si];
        var wb = waypoints[(si + 1) % waypoints.length];
        for (var band = 0; band < cols.length; band++) {
          var off = -rw * 0.5 + (band + 0.5) * stripW;
          ctx.beginPath();
          ctx.moveTo(wa.x + wa.nx * off, wa.y + wa.ny * off);
          ctx.lineTo(wb.x + wb.nx * off, wb.y + wb.ny * off);
          ctx.strokeStyle = cols[(band + Math.floor(si / 5)) % cols.length];
          ctx.lineWidth = stripW + 3;
          ctx.stroke();
        }
        // Crystalline glass tile seam lines
        if (si % 3 === 0) {
          ctx.beginPath();
          ctx.moveTo(wa.x - wa.nx * (rw * 0.49), wa.y - wa.ny * (rw * 0.49));
          ctx.lineTo(wa.x + wa.nx * (rw * 0.49), wa.y + wa.ny * (rw * 0.49));
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    } else {
      // Base road color
      traceSpline(ctx);
      ctx.strokeStyle = def.roadPalette[0];
      ctx.lineWidth = rw;
      ctx.stroke();

      // Subtle darker outer-edge road shoulder shading
      traceSpline(ctx);
      ctx.strokeStyle = def.roadPalette[1];
      ctx.lineWidth = rw - 10;
      ctx.stroke();

      // Lighter inner deck
      traceSpline(ctx);
      ctx.strokeStyle = def.roadPalette[0];
      ctx.lineWidth = rw - 24;
      ctx.stroke();

      // Subtle worn dual racing-line tire tracks baked into asphalt/dirt!
      for (var grooveSide = -1; grooveSide <= 1; grooveSide += 2) {
        ctx.beginPath();
        for (var gi = 0; gi < waypoints.length; gi++) {
          var gw = waypoints[gi];
          var gx = gw.x + gw.nx * (grooveSide * rw * 0.22);
          var gy = gw.y + gw.ny * (grooveSide * rw * 0.22);
          if (gi === 0) ctx.moveTo(gx, gy);
          else ctx.lineTo(gx, gy);
        }
        ctx.closePath();
        ctx.strokeStyle = def.tileStyle === 'dirt' ? 'rgba(82,50,22,0.34)' : 'rgba(20,24,34,0.16)';
        ctx.lineWidth = 10;
        ctx.stroke();
      }

      // Detailed per-waypoint road surface texture (planks, tiles, aggregate grain, neon edges, painted chevrons!)
      for (var ri = 0; ri < waypoints.length; ri++) {
        var p = waypoints[ri];
        var pNext = waypoints[(ri + 1) % waypoints.length];

        if (def.tileStyle === 'boardwalk') {
          ctx.beginPath();
          ctx.moveTo(p.x - p.nx * (rw * 0.48), p.y - p.ny * (rw * 0.48));
          ctx.lineTo(p.x + p.nx * (rw * 0.48), p.y + p.ny * (rw * 0.48));
          ctx.strokeStyle = (ri % 2 === 0) ? '#7d5024' : '#cf9a5d';
          ctx.lineWidth = 3;
          ctx.stroke();
          // Plank nail dots
          ctx.fillStyle = '#4a2e12';
          ctx.fillRect(p.x - p.nx * (rw * 0.40) - 1, p.y - p.ny * (rw * 0.40) - 1, 3, 3);
          ctx.fillRect(p.x + p.nx * (rw * 0.40) - 1, p.y + p.ny * (rw * 0.40) - 1, 3, 3);
        } else if (def.tileStyle === 'kitchen') {
          // Staggered wood-grain tiles + subtle shine
          if (ri % 2 === 0) {
            ctx.beginPath();
            ctx.moveTo(p.x - p.nx * (rw * 0.48), p.y - p.ny * (rw * 0.48));
            ctx.lineTo(p.x + p.nx * (rw * 0.48), p.y + p.ny * (rw * 0.48));
            ctx.strokeStyle = '#736d67';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          if (ri % 5 === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.14)';
            ctx.fillRect(p.x - 10, p.y - 10, 18, 6);
          }
        } else if (def.tileStyle === 'checker') {
          if (ri % 2 === 0) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pNext.x, pNext.y);
            ctx.strokeStyle = '#cbd5eb';
            ctx.lineWidth = rw * 0.48;
            ctx.stroke();
          }
        } else if (def.tileStyle === 'neon') {
          // Glowing cyan/magenta road edge pinstripes & wet sheen
          ctx.beginPath();
          ctx.moveTo(p.x - p.nx * (rw * 0.44), p.y - p.ny * (rw * 0.44));
          ctx.lineTo(pNext.x - pNext.nx * (rw * 0.44), pNext.y - pNext.ny * (rw * 0.44));
          ctx.strokeStyle = '#38f2ff';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(p.x + p.nx * (rw * 0.44), p.y + p.ny * (rw * 0.44));
          ctx.lineTo(pNext.x + pNext.nx * (rw * 0.44), pNext.y + pNext.ny * (rw * 0.44));
          ctx.strokeStyle = '#ff2e97';
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (def.tileStyle === 'snow') {
          // Snow-dusted frost patches along road edges
          ctx.fillStyle = 'rgba(235, 248, 255, 0.45)';
          ctx.fillRect(p.x - p.nx * (rw * 0.42) - 5, p.y - p.ny * (rw * 0.42) - 5, 10, 10);
          ctx.fillRect(p.x + p.nx * (rw * 0.42) - 5, p.y + p.ny * (rw * 0.42) - 5, 10, 10);
        } else if (def.tileStyle === 'city_ave') {
          // Big-city avenue double yellow center lines & occasional crosswalk stripes!
          ctx.beginPath();
          ctx.moveTo(p.x - p.nx * 4, p.y - p.ny * 4);
          ctx.lineTo(pNext.x - pNext.nx * 4, pNext.y - pNext.ny * 4);
          ctx.moveTo(p.x + p.nx * 4, p.y + p.ny * 4);
          ctx.lineTo(pNext.x + pNext.nx * 4, pNext.y + pNext.ny * 4);
          ctx.strokeStyle = '#ffd54f';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          if (ri % 32 === 12) {
            ctx.beginPath();
            ctx.moveTo(p.x - p.nx * (rw * 0.44), p.y - p.ny * (rw * 0.44));
            ctx.lineTo(p.x + p.nx * (rw * 0.44), p.y + p.ny * (rw * 0.44));
            ctx.strokeStyle = 'rgba(255,255,255,0.68)';
            ctx.lineWidth = 10;
            ctx.stroke();
          }
        } else if (def.tileStyle === 'lava') {
          // Glowing magma edge veins along volcanic basalt road!
          ctx.beginPath();
          ctx.moveTo(p.x - p.nx * (rw * 0.44), p.y - p.ny * (rw * 0.44));
          ctx.lineTo(pNext.x - pNext.nx * (rw * 0.44), pNext.y - pNext.ny * (rw * 0.44));
          ctx.moveTo(p.x + p.nx * (rw * 0.44), p.y + p.ny * (rw * 0.44));
          ctx.lineTo(pNext.x + pNext.nx * (rw * 0.44), pNext.y + pNext.ny * (rw * 0.44));
          ctx.strokeStyle = (ri % 4 < 2) ? '#ff5400' : '#ff9e00';
          ctx.lineWidth = 3;
          ctx.stroke();
        } else {
          // Crisp asphalt / gravel aggregate speckles across the road!
          for (var sp = 0; sp < 4; sp++) {
            var latSp = (rand() - 0.5) * (rw * 0.85);
            ctx.fillStyle = (sp % 2 === 0) ? def.roadPalette[2] : def.roadPalette[1];
            ctx.fillRect(p.x + p.nx * latSp, p.y + p.ny * latSp, 4, 4);
          }
        }

        // Dashed center racing line (skipped on city_ave which draws double yellow lines)
        if (ri % 4 < 2 && def.tileStyle !== 'city_ave') {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pNext.x, pNext.y);
          ctx.strokeStyle = def.id === 'midnight_alley' ? '#38f2ff' : (def.tileStyle === 'dirt' ? 'rgba(255,235,190,0.32)' : 'rgba(255,255,255,0.52)');
          ctx.lineWidth = 5;
          ctx.stroke();
        }

        // Painted Road Arrows every 45 waypoints!
        if (ri > 10 && ri % 45 === 0) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = 'rgba(255,255,255,0.32)';
          ctx.beginPath();
          ctx.moveTo(16, 0);
          ctx.lineTo(-8, -14);
          ctx.lineTo(-2, 0);
          ctx.lineTo(-8, 14);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
      // Clean 4-Way Downtown Crossroads Asphalt Box & Crosswalks on Figure-8 Intersections!
      if (def.isCrossing) {
        var ixC = W * 0.50;
        var iyC = H * 0.50;
        ctx.save();
        ctx.translate(ixC, iyC);
        ctx.fillStyle = def.roadPalette[0];
        ctx.beginPath();
        ctx.arc(0, 0, rw * 0.68, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, rw * 0.62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // 5. Ice Patches
    (def.icePatches || []).forEach(function (ice) {
      var startIdx = Math.floor(ice.s * waypoints.length);
      var count = Math.max(5, Math.floor(ice.len * waypoints.length));
      ctx.beginPath();
      mctx.beginPath();
      for (var j = 0; j <= count; j++) {
        var wp = waypoints[(startIdx + j) % waypoints.length];
        if (j === 0) { ctx.moveTo(wp.x, wp.y); mctx.moveTo(wp.x, wp.y); }
        else { ctx.lineTo(wp.x, wp.y); mctx.lineTo(wp.x, wp.y); }
      }
      ctx.strokeStyle = '#9ce4ff';
      ctx.lineWidth = rw * 0.86;
      ctx.stroke();
      ctx.strokeStyle = '#dbf7ff';
      ctx.lineWidth = rw * 0.42;
      ctx.stroke();
      mctx.strokeStyle = 'rgb(0,255,255)';
      mctx.lineWidth = rw * 0.86;
      mctx.stroke();
    });

    // 6. Mud / Water / Lava Puddles & Fur Piles (with world-coordinate patch registry!)
    var patches = [];
    (def.mudPatches || []).forEach(function (mp, mpIdx) {
      var wp = sampleAtS(waypoints, mp.s);
      var mx = wp.x + wp.nx * (rw * mp.side);
      var my = wp.y + wp.ny * (rw * mp.side);
      var kind = mp.kind || 'mud';
      patches.push({ x: mx, y: my, r: mp.r, kind: kind });
      if (kind === 'fur') {
        // Fluffy shed pet-fur pile on kitchen tiles (mixed coat tones + wispy stray hairs, no mud trap!)
        var furPalette = ['#cbb494', '#e8dac2', '#9c7f5e', '#f5ede0', '#705d4d', '#d9c3a3'];
        ctx.save();
        // Soft floor shadow under the fur mound
        ctx.fillStyle = 'rgba(28, 22, 18, 0.26)';
        ctx.beginPath();
        ctx.ellipse(mx + 2, my + 3, mp.r * 0.96, mp.r * 0.86, (mpIdx * 0.9) % Math.PI, 0, Math.PI * 2);
        ctx.fill();
        // Outer scattered wispy tufts
        for (var ft = 0; ft < 22; ft++) {
          var fa = (ft / 22) * Math.PI * 2 + Math.sin(ft * 3.7 + mpIdx * 2.1) * 0.28;
          var fd = mp.r * (0.28 + ((ft * 37 + mpIdx * 19) % 100) / 100 * 0.62);
          var fr = mp.r * (0.16 + ((ft * 53 + mpIdx * 11) % 100) / 100 * 0.18);
          ctx.fillStyle = furPalette[(ft + mpIdx) % furPalette.length];
          ctx.beginPath();
          ctx.arc(mx + Math.cos(fa) * fd, my + Math.sin(fa) * fd, fr, 0, Math.PI * 2);
          ctx.fill();
        }
        // Central fluffy heaped mound
        for (var fc = 0; fc < 10; fc++) {
          var ca = (fc / 10) * Math.PI * 2 + mpIdx;
          var cd = mp.r * (0.10 + (fc % 3) * 0.11);
          var cr = mp.r * (0.24 + (fc % 2) * 0.08);
          ctx.fillStyle = furPalette[(fc * 2 + 1) % furPalette.length];
          ctx.beginPath();
          ctx.arc(mx + Math.cos(ca) * cd, my + Math.sin(ca) * cd, cr, 0, Math.PI * 2);
          ctx.fill();
        }
        // Bright highlight fluff on top of pile
        ctx.fillStyle = 'rgba(255, 250, 240, 0.65)';
        ctx.beginPath();
        ctx.arc(mx - mp.r * 0.16, my - mp.r * 0.18, mp.r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        // Curly stray fur strands radiating across and around the pile
        ctx.lineCap = 'round';
        for (var fh = 0; fh < 26; fh++) {
          var ha = (fh / 26) * Math.PI * 2 + mpIdx * 0.7;
          var hd0 = mp.r * (0.15 + ((fh * 29) % 100) / 100 * 0.68);
          var hLen = mp.r * (0.24 + ((fh * 41) % 100) / 100 * 0.28);
          var hx0 = mx + Math.cos(ha) * hd0;
          var hy0 = my + Math.sin(ha) * hd0;
          var curl = ((fh % 2 === 0) ? 1 : -1) * (0.45 + ((fh * 17) % 10) * 0.05);
          var hcx = hx0 + Math.cos(ha + curl) * hLen * 0.55;
          var hcy = hy0 + Math.sin(ha + curl) * hLen * 0.55;
          var hx1 = hx0 + Math.cos(ha + curl * 0.65) * hLen;
          var hy1 = hy0 + Math.sin(ha + curl * 0.65) * hLen;
          ctx.strokeStyle = furPalette[(fh + 2) % furPalette.length];
          ctx.lineWidth = (fh % 3 === 0) ? 2.2 : 1.4;
          ctx.beginPath();
          ctx.moveTo(hx0, hy0);
          ctx.quadraticCurveTo(hcx, hcy, hx1, hy1);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        ctx.fillStyle = mp.color;
        ctx.beginPath();
        ctx.arc(mx, my, mp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.beginPath();
        ctx.arc(mx - mp.r * 0.25, my - mp.r * 0.25, mp.r * 0.35, 0, Math.PI * 2);
        ctx.fill();
        mctx.fillStyle = 'rgb(255,0,255)';
        mctx.beginPath();
        mctx.arc(mx, my, mp.r, 0, Math.PI * 2);
        mctx.fill();
      }
    });

    // 7. Narrow Precision Boost Pads (varied off-center racing lines + registered for AI targeting!)
    var boostPads = [];
    (def.boostIndices || []).forEach(function (entry) {
      var bs = typeof entry === 'number' ? entry : entry.s;
      var side = typeof entry === 'number' ? 0 : (entry.side || 0);
      var wp = sampleAtS(waypoints, bs);
      var px0 = wp.x + wp.nx * (rw * side);
      var py0 = wp.y + wp.ny * (rw * side);
      boostPads.push({ x: px0, y: py0, s: bs, side: side });
      ctx.save();
      ctx.translate(px0, py0);
      ctx.rotate(wp.angle);
      var bw = 46, bh = Math.max(22, rw * 0.24);
      ctx.fillStyle = '#141724';
      ctx.fillRect(-bw * 0.5 - 2, -bh * 0.5 - 2, bw + 4, bh + 4);
      if (def.id === 'kitchen_tile') {
        ctx.fillStyle = '#c94c4c';
        ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
        ctx.fillStyle = '#ffd54f';
        ctx.fillRect(-bw * 0.36, -bh * 0.34, bw * 0.72, bh * 0.68);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-bw * 0.18, -bh * 0.18, bw * 0.36, bh * 0.36);
      } else {
        ctx.fillStyle = '#ff5400';
        ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
        ctx.fillStyle = '#ffea00';
        ctx.fillRect(-bw * 0.30, -bh * 0.40, bw * 0.60, bh * 0.80);
        ctx.fillStyle = '#38f2ff';
        ctx.fillRect(5, -bh * 0.28, 12, bh * 0.56);
      }
      ctx.restore();

      mctx.save();
      mctx.translate(px0, py0);
      mctx.rotate(wp.angle);
      mctx.fillStyle = 'rgb(255,255,0)';
      mctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
      mctx.restore();
    });

    // 8. Narrow Precision Jump Pads (varied lanes + aligned ahead of road obstacles!)
    var jumpPads = [];
    (def.jumpIndices || []).forEach(function (entry) {
      var js = typeof entry === 'number' ? entry : entry.s;
      var side = typeof entry === 'number' ? 0 : (entry.side || 0);
      var wp = sampleAtS(waypoints, js);
      var px0 = wp.x + wp.nx * (rw * side);
      var py0 = wp.y + wp.ny * (rw * side);
      jumpPads.push({ x: px0, y: py0, s: js, side: side });
      ctx.save();
      ctx.translate(px0, py0);
      ctx.rotate(wp.angle);
      var jw = 38, jh = Math.max(26, rw * 0.28);
      ctx.fillStyle = '#141724';
      ctx.fillRect(-jw * 0.5 - 2, -jh * 0.5 - 2, jw + 4, jh + 4);
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(-jw * 0.5, -jh * 0.5, jw, jh);
      ctx.fillStyle = '#1b1d26';
      for (var st = -jh * 0.42; st < jh * 0.42; st += 10) ctx.fillRect(-jw * 0.5, st, jw, 4);
      // Forward green launch arrow tip
      ctx.fillStyle = '#38f2ff';
      ctx.fillRect(jw * 0.5 - 6, -jh * 0.42, 6, jh * 0.84);
      ctx.restore();

      mctx.save();
      mctx.translate(px0, py0);
      mctx.rotate(wp.angle);
      mctx.fillStyle = 'rgb(255,255,255)';
      mctx.fillRect(-jw * 0.5, -jh * 0.5, jw, jh);
      mctx.restore();
    });

    // 9. Checkered Start / Finish Line
    var startWp = waypoints[0];
    ctx.save();
    ctx.translate(startWp.x, startWp.y);
    ctx.rotate(startWp.angle);
    var sq = 10;
    var halfW = rw * 0.5;
    for (var row = -2; row < 2; row++) {
      for (var col2 = -Math.ceil(halfW / sq); col2 < Math.ceil(halfW / sq); col2++) {
        ctx.fillStyle = ((row + col2) & 1) ? '#111116' : '#ffffff';
        ctx.fillRect(row * sq, col2 * sq, sq, sq);
      }
    }
    ctx.restore();

    // 9b. Iconic Texas Lone Star Ground Emblem on Lone Star Ranch's Start Straight!
    if (def.id === 'lone_star_ranch') {
      var tsWp = sampleAtS(waypoints, 0.048);
      ctx.save();
      ctx.translate(tsWp.x, tsWp.y);
      ctx.rotate(tsWp.angle);
      var tRad = rw * 0.36;
      ctx.globalAlpha = 0.78;
      // Weathered Texas ring (crimson rim, cream band, navy center)
      ctx.fillStyle = '#b83227';
      ctx.beginPath(); ctx.arc(0, 0, tRad, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2e6cc';
      ctx.beginPath(); ctx.arc(0, 0, tRad * 0.86, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1b386e';
      ctx.beginPath(); ctx.arc(0, 0, tRad * 0.76, 0, Math.PI * 2); ctx.fill();
      // Bold 5-pointed Lone Star pointing forward down the straightaway
      var gOuter = tRad * 0.70, gInner = tRad * 0.28;
      ctx.fillStyle = '#f7eed7';
      ctx.beginPath();
      for (var gs = 0; gs < 10; gs++) {
        var ga = (gs * Math.PI) / 5;
        var gr = (gs % 2 === 0) ? gOuter : gInner;
        var gx = Math.cos(ga) * gr;
        var gy = Math.sin(ga) * gr;
        if (gs === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    var imgData = ctx.getImageData(0, 0, W, H);
    var texPixels = new Uint32Array(imgData.data.buffer);
    var maskData = mctx.getImageData(0, 0, W, H).data;
    var terrain = new Uint8Array(W * H);
    var baseOutside = def.isRainbow ? TERRAIN.FALL_VOID : TERRAIN.OFFROAD;
    for (var pi = 0; pi < W * H; pi++) {
      var off4 = pi << 2;
      var mr = maskData[off4];
      var mg = maskData[off4 + 1];
      var mb = maskData[off4 + 2];
      var code;
      if (mr > 180 && mg > 180 && mb > 180) code = TERRAIN.JUMP;
      else if (mr > 160 && mg > 160 && mb < 120) code = TERRAIN.BOOST;
      else if (mr > 160 && mg < 80 && mb > 160) code = TERRAIN.HAZARD_SLOW;
      else if (mr < 80 && mg > 160 && mb > 160) code = TERRAIN.ICE;
      else if (mr >= 128 && mg < 100 && mb < 100) code = TERRAIN.WALL;
      else if (mb >= 128 && mb >= mg) code = TERRAIN.ROAD;
      else if (mg >= 128) code = TERRAIN.CURB;
      else code = baseOutside;
      terrain[pi] = code;
    }

    // 10. Item Box Rows
    var itemBoxes = [];
    (def.itemBoxIndices || []).forEach(function (sPos) {
      var wp = sampleAtS(waypoints, sPos);
      [-0.36, -0.18, 0, 0.18, 0.36].forEach(function (lane) {
        itemBoxes.push({ x: wp.x + wp.nx * (rw * lane), y: wp.y + wp.ny * (rw * lane), cooldown: 0 });
      });
    });

    // 11. Collectible Paw Treats / Coins
    var coins = [];
    for (var cStep = 0.05; cStep < 0.96; cStep += 0.10) {
      var laneSide = (Math.floor(cStep * 20) % 2 === 0) ? -0.22 : 0.22;
      for (var cc = 0; cc < 4; cc++) {
        var wpCoin = sampleAtS(waypoints, cStep + cc * 0.011);
        coins.push({ x: wpCoin.x + wpCoin.nx * (rw * laneSide), y: wpCoin.y + wpCoin.ny * (rw * laneSide), cooldown: 0 });
      }
    }

    // 12. Build Continuous SOLID 3D PERSPECTIVE WALL SEGMENTS set back past the off-road shoulder!
    // Rainbow Collar Road only gets short starter rails near the start/finish line — the rest is open space!
    var wallSegments = [];
    var wallDist = def.isRainbow ? (rw * 0.5 + 12) : (rw * 0.5 + sh + 1);
    var checkDist = wallDist + 5; // Sample 5px inside wall so 1px Canvas AA & curve chord sagitta never drop panels!
    var wallStep = 2;
    var nWp = waypoints.length;
    function sampleMaskWall(wx, wy) {
      var ix = Math.max(0, Math.min(W - 1, Math.floor(wx)));
      var iy = Math.max(0, Math.min(H - 1, Math.floor(wy)));
      return terrain[iy * W + ix];
    }
    function isDrivableRoad(t) {
      return t === TERRAIN.ROAD || t === TERRAIN.CURB || t === TERRAIN.BOOST || t === TERRAIN.JUMP || t === TERRAIN.ICE || t === TERRAIN.HAZARD_SLOW;
    }
    for (var bi = 0; bi < nWp; bi += wallStep) {
      var w1 = waypoints[bi];
      var wm = waypoints[(bi + 1) % nWp];
      var w2 = waypoints[(bi + wallStep) % nWp];
      if (def.isRainbow && !(w1.s < 0.045 || w1.s > 0.945)) continue;
      for (var bside = -1; bside <= 1; bside += 2) {
        var x1 = Math.max(3, Math.min(W - 4, w1.x + w1.nx * bside * wallDist));
        var y1 = Math.max(3, Math.min(H - 4, w1.y + w1.ny * bside * wallDist));
        var xm = Math.max(3, Math.min(W - 4, wm.x + wm.nx * bside * wallDist));
        var ym = Math.max(3, Math.min(H - 4, wm.y + wm.ny * bside * wallDist));
        var x2 = Math.max(3, Math.min(W - 4, w2.x + w2.nx * bside * wallDist));
        var y2 = Math.max(3, Math.min(H - 4, w2.y + w2.ny * bside * wallDist));

        var segLen = Math.hypot(x2 - x1, y2 - y1);
        if (segLen < 1.5 || segLen > 240) continue;

        // Ensure wall panels never cross a drivable road/curb while keeping every solid TERRAIN.WALL edge visible
        var road1 = isDrivableRoad(sampleMaskWall(x1, y1));
        var roadM = isDrivableRoad(sampleMaskWall(xm, ym));
        var road2 = isDrivableRoad(sampleMaskWall(x2, y2));
        var c1T = sampleMaskWall(w1.x + w1.nx * bside * checkDist, w1.y + w1.ny * bside * checkDist);
        var cmT = sampleMaskWall(wm.x + wm.nx * bside * checkDist, wm.y + wm.ny * bside * checkDist);
        var c2T = sampleMaskWall(w2.x + w2.nx * bside * checkDist, w2.y + w2.ny * bside * checkDist);
        var pIdx = Math.floor(bi / wallStep);

        if (c1T === TERRAIN.WALL && cmT === TERRAIN.WALL && c2T === TERRAIN.WALL && !road1 && !road2) {
          if (segLen > 70 && !roadM) {
            // Subdivide wide outer-curve segments through wm so walls hug tight curves seamlessly!
            wallSegments.push({ x1: x1, y1: y1, x2: xm, y2: ym, panelIdx: pIdx * 2, side: bside });
            wallSegments.push({ x1: xm, y1: ym, x2: x2, y2: y2, panelIdx: pIdx * 2 + 1, side: bside });
          } else {
            wallSegments.push({ x1: x1, y1: y1, x2: x2, y2: y2, panelIdx: pIdx, side: bside });
          }
        } else if (c1T === TERRAIN.WALL && cmT === TERRAIN.WALL && !road1 && !roadM) {
          if (Math.hypot(xm - x1, ym - y1) >= 1.5) {
            wallSegments.push({ x1: x1, y1: y1, x2: xm, y2: ym, panelIdx: pIdx, side: bside });
          }
        } else if (cmT === TERRAIN.WALL && c2T === TERRAIN.WALL && !roadM && !road2) {
          if (Math.hypot(x2 - xm, y2 - ym) >= 1.5) {
            wallSegments.push({ x1: xm, y1: ym, x2: x2, y2: y2, panelIdx: pIdx, side: bside });
          }
        }
      }
    }

    // 13. Place Rich Variety of Trackside Scenery Props outside the setback walls + Start/Finish Pylons!
    var props = [];
    props.push({ x: startWp.x - startWp.nx * (rw * 0.5 + 14), y: startWp.y - startWp.ny * (rw * 0.5 + 14), type: 'start_pylon', scale: 1.25 });
    props.push({ x: startWp.x + startWp.nx * (rw * 0.5 + 14), y: startWp.y + startWp.ny * (rw * 0.5 + 14), type: 'start_pylon', scale: 1.25 });
    if (def.id === 'lone_star_ranch') {
      var gateWp = sampleAtS(waypoints, 0.052);
      props.push({ x: gateWp.x - gateWp.nx * (wallDist + 16), y: gateWp.y - gateWp.ny * (wallDist + 16), type: 'texas_star', scale: 1.45 });
      props.push({ x: gateWp.x + gateWp.nx * (wallDist + 16), y: gateWp.y + gateWp.ny * (wallDist + 16), type: 'texas_star', scale: 1.45 });
    }

    var propStep = def.horizonType === 'forest' ? 4 : 7;
    for (var wi2 = 4; wi2 < waypoints.length; wi2 += propStep) {
      var wp2 = waypoints[wi2];
      for (var si2 = -1; si2 <= 1; si2 += 2) {
        var distOut = def.isRainbow ? (rw * 0.5 + 34 + rand() * 34) : (wallDist + 20 + rand() * 72);
        var px2 = wp2.x + wp2.nx * si2 * distOut;
        var py2 = wp2.y + wp2.ny * si2 * distOut;
        if (px2 < 48 || px2 > W - 48 || py2 < 48 || py2 > H - 48) continue;
        var tCode = terrain[(Math.floor(py2) * W) + Math.floor(px2)];
        var validBg = def.isRainbow ? (tCode === TERRAIN.FALL_VOID) : (tCode === TERRAIN.WALL);
        if (validBg) {
          var pType = def.propTypes[Math.floor(rand() * def.propTypes.length)];
          var pScale = (pType === 'tree_redwood') ? (1.75 + rand() * 0.55) : ((pType === 'windmill' || pType === 'texas_star') ? (1.30 + rand() * 0.35) : (0.9 + rand() * 0.42));
          props.push({ x: px2, y: py2, type: pType, scale: pScale });
        }
      }
    }

    // 14. Build (or reuse) Minimap Canvas
    var miniCanvas = minimapCache[def.id] || (minimapCache[def.id] = renderMinimapCanvas(def, waypoints));

    // Persistent Skid Mark Stamper with Fast Undo Map & GPU Dirty-Rect Tracking (zero 16MB cloning!)
    var skidUndoMap = new Map();
    var MAX_SKID_PIXELS = 45000;
    var texDirty = { full: true, boxes: [] };

    function stampSkidMark(wx, wy, radius, alpha) {
      var cx = Math.floor(wx);
      var cy = Math.floor(wy);
      if (cx < 2 || cx >= W - 2 || cy < 2 || cy >= H - 2) return;
      var sc = def.skidColor || [24, 26, 32];
      var sr = sc[0], sg = sc[1], sb = sc[2];
      var r = radius || 2;
      var invA = 1 - alpha;
      var changed = false;
      for (var oy = -r; oy <= r; oy++) {
        for (var ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy > r * r + 1) continue;
          var idx = ((cy + oy) << 11) | (cx + ox);
          var orig = texPixels[idx];
          if ((orig >>> 24) === 0) continue; // Don't paint onto empty space void
          if (!skidUndoMap.has(idx)) {
            if (skidUndoMap.size >= MAX_SKID_PIXELS) continue;
            skidUndoMap.set(idx, orig);
          }
          var or = orig & 255;
          var og = (orig >> 8) & 255;
          var ob = (orig >> 16) & 255;
          var nr = (or * invA + sr * alpha) | 0;
          var ng = (og * invA + sg * alpha) | 0;
          var nb = (ob * invA + sb * alpha) | 0;
          texPixels[idx] = (255 << 24) | (nb << 16) | (ng << 8) | nr;
          changed = true;
        }
      }
      if (changed && !texDirty.full) {
        var bx = Math.max(0, cx - r);
        var by = Math.max(0, cy - r);
        var bw = Math.min(W - bx, r * 2 + 1);
        var bh = Math.min(H - by, r * 2 + 1);
        if (texDirty.boxes.length >= 48) {
          texDirty.full = true;
          texDirty.boxes.length = 0;
        } else {
          texDirty.boxes.push({ x: bx, y: by, w: bw, h: bh });
        }
      }
    }

    function clearSkidMarks() {
      var hadSkids = skidUndoMap.size > 0;
      skidUndoMap.forEach(function (origVal, idx) {
        texPixels[idx] = origVal;
      });
      skidUndoMap.clear();
      if (hadSkids) {
        texDirty.full = true;
        texDirty.boxes.length = 0;
      }
    }

    // 15. Precompute Exact Wall-to-Wall Checkpoint Gates (FINISH + Auto-Snapped CP 1, CP 2, CP 3)
    var checkpoints = [];
    var cpSpecs = [
      { s: 0.00, sec: 0, label: 'FINISH', baseCol: '#ff70c8', snap: false },
      { s: 0.25, sec: 1, label: 'CP 1',   baseCol: '#ffd54f', snap: true  },
      { s: 0.50, sec: 2, label: 'CP 2',   baseCol: '#ffd54f', snap: true  },
      { s: 0.75, sec: 3, label: 'CP 3',   baseCol: '#ffd54f', snap: true  }
    ];
    var maxRay = def.isRainbow ? (rw * 0.5 + 16) : (def.isCrossing ? 170 : 420);
    var wpCount = waypoints.length;

    function measureWallRay(wp) {
      var leftDist = rw * 0.5 + 8;
      var rightDist = rw * 0.5 + 8;
      if (!def.isRainbow) {
        var ld = rw * 0.5;
        while (ld < maxRay) {
          var rxL = Math.floor(wp.x - wp.nx * ld);
          var ryL = Math.floor(wp.y - wp.ny * ld);
          if (rxL < 2 || rxL >= W - 2 || ryL < 2 || ryL >= H - 2 || terrain[ryL * W + rxL] === TERRAIN.WALL) break;
          ld += 4;
        }
        leftDist = ld;

        var rd = rw * 0.5;
        while (rd < maxRay) {
          var rxR = Math.floor(wp.x + wp.nx * rd);
          var ryR = Math.floor(wp.y + wp.ny * rd);
          if (rxR < 2 || rxR >= W - 2 || ryR < 2 || ryR >= H - 2 || terrain[ryR * W + rxR] === TERRAIN.WALL) break;
          rd += 4;
        }
        rightDist = rd;
      }
      return { leftDist: leftDist, rightDist: rightDist };
    }

    for (var cpi = 0; cpi < cpSpecs.length; cpi++) {
      var cps = cpSpecs[cpi];
      var cpWpIdx = 0;
      var bestSpan = null;
      if (!cps.snap) {
        var cpBestDiff = Infinity;
        for (var cw0 = 0; cw0 < wpCount; cw0++) {
          var df0 = Math.abs(waypoints[cw0].s - cps.s);
          if (df0 < cpBestDiff) { cpBestDiff = df0; cpWpIdx = cw0; }
        }
        bestSpan = measureWallRay(waypoints[cpWpIdx]);
      } else {
        // Snap within +-0.065 of 0.25/0.50/0.75 to the narrowest, straightest wall-to-wall corridor!
        var bestScore = Infinity;
        for (var cw = 0; cw < wpCount; cw++) {
          var candWp = waypoints[cw];
          var sDiff = Math.abs(candWp.s - cps.s);
          if (sDiff > 0.065) continue;
          var span = measureWallRay(candWp);
          var wPrev = waypoints[(cw - 4 + wpCount) % wpCount];
          var wNext = waypoints[(cw + 4) % wpCount];
          var curv = 1 - (wPrev.tx * wNext.tx + wPrev.ty * wNext.ty);
          var score = (span.leftDist + span.rightDist) + Math.abs(span.leftDist - span.rightDist) * 0.45 + curv * 420 + sDiff * 380;
          if (score < bestScore) {
            bestScore = score;
            cpWpIdx = cw;
            bestSpan = span;
          }
        }
        if (!bestSpan) bestSpan = measureWallRay(waypoints[cpWpIdx]);
      }
      var cwp = waypoints[cpWpIdx];
      var leftDist = bestSpan.leftDist;
      var rightDist = bestSpan.rightDist;
      checkpoints.push({
        s: cwp.s,
        sec: cps.sec,
        label: cps.label,
        baseCol: cps.baseCol,
        wpIdx: cpWpIdx,
        x: cwp.x,
        y: cwp.y,
        tx: cwp.tx,
        ty: cwp.ty,
        nx: cwp.nx,
        ny: cwp.ny,
        roadHalf: rw * 0.5,
        leftDist: leftDist,
        rightDist: rightDist,
        lx: cwp.x - cwp.nx * leftDist,
        ly: cwp.y - cwp.ny * leftDist,
        rx: cwp.x + cwp.nx * rightDist,
        ry: cwp.y + cwp.ny * rightDist
      });
    }

    var cp1S = checkpoints[1].s;
    var cp2S = checkpoints[2].s;
    var cp3S = checkpoints[3].s;
    function getSectorAtS(s) {
      if (s < cp1S) return 0;
      if (s < cp2S) return 1;
      if (s < cp3S) return 2;
      return 3;
    }

    var built = {
      id: def.id,
      def: def,
      size: W,
      waypoints: waypoints,
      checkpoints: checkpoints,
      getSectorAtS: getSectorAtS,
      totalLen: spline.totalLen,
      texPixels: texPixels,
      texDirty: texDirty,
      terrain: terrain,
      itemBoxes: itemBoxes,
      coins: coins,
      boostPads: boostPads,
      jumpPads: jumpPads,
      patches: patches,
      wallSegments: wallSegments,
      props: props,
      moversDef: def.movers || [],
      minimap: miniCanvas,
      stampSkidMark: stampSkidMark,
      clearSkidMarks: clearSkidMarks,
      sampleAtS: function (s) { return sampleAtS(waypoints, s); },
      getPatchKind: function (x, y) {
        for (var pk = 0; pk < patches.length; pk++) {
          var p = patches[pk];
          var dx = x - p.x, dy = y - p.y;
          if (dx * dx + dy * dy <= (p.r + 6) * (p.r + 6)) return p.kind;
        }
        return null;
      },
      getTerrain: function (x, y) {
        var ix = Math.floor(x);
        var iy = Math.floor(y);
        if (ix < 0 || ix >= W || iy < 0 || iy >= H) return def.isRainbow ? TERRAIN.FALL_VOID : TERRAIN.WALL;
        return terrain[iy * W + ix];
      }
    };

    trackCache[trackId] = built;
    return built;
  }

  window.MaxiCart.TERRAIN = TERRAIN;
  window.MaxiCart.CUPS = CUPS;
  window.MaxiCart.TRACK_DEFS = TRACK_DEFS;
  window.MaxiCart.getTrackDef = function (id) {
    for (var i = 0; i < TRACK_DEFS.length; i++) if (TRACK_DEFS[i].id === id) return TRACK_DEFS[i];
    return TRACK_DEFS[0];
  };
  window.MaxiCart.getCup = function (cupId) {
    for (var i = 0; i < CUPS.length; i++) if (CUPS[i].id === cupId) return CUPS[i];
    return CUPS[0];
  };
  window.MaxiCart.buildTrack = buildTrack;
  window.MaxiCart.buildTrackMinimap = buildTrackMinimap;
})();
