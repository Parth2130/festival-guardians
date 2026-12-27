export const FESTIVALS = [
  {
    id: 'diwali',
    index: 1,
    name: 'Diwali',
    subtitle: 'The Lost Light',
    scene: 'DiwaliScene',
    artifactId: 'eternalFlame',
    abilityKey: 'lightVision',
    abilityName: 'Light Vision',
    bossName: 'Shadow Guardian',
    mechanic: 'Light Reflection Puzzles',
    shortDesc: 'Rotate sacred mirrors to guide golden beams, ignite unlit diyas, and banish the Shadow Guardian.',
    objectives: [
      'Collect 5 magical diyas across the village',
      'Rotate mirrors to align the light beams onto the 3 unlit lamps',
      'Use light beacons to stun and defeat the Shadow Guardian'
    ],
    palette: {
      darkSky: 0x0c0a1d,
      brightSky: 0x2c1b52,
      horizonDark: 0x1b1536,
      horizonBright: 0x7b335c,
      groundDark: 0x251d36,
      groundBright: 0x59373f,
      accent: 0xffb703,
      accentSoft: 0xffe699,
      cssAccent: '#ffb703'
    },
    mapPos: { x: 205, y: 445 }
  },
  {
    id: 'holi',
    index: 2,
    name: 'Holi',
    subtitle: 'The Stolen Colours',
    scene: 'HoliScene',
    artifactId: 'rainbowHeart',
    abilityKey: 'colourMagic',
    abilityName: 'Colour Magic',
    bossName: 'Colour Thief',
    mechanic: 'Colour Mixing & Restoration',
    shortDesc: 'Gather primary pigments, mix Orange, Green, and Purple at the cauldron, and repaint the faded valley.',
    objectives: [
      'Collect Red, Yellow, and Blue colour gulal bowls',
      'Mix Orange, Green, and Purple at the sacred Colour Cauldron',
      'Paint the 3 colour-sensitive totems and defeat the Colour Thief'
    ],
    palette: {
      darkSky: 0x2b2d3b,
      brightSky: 0x4b74d1,
      horizonDark: 0x4d5163,
      horizonBright: 0xff9ec7,
      groundDark: 0x3b3d4a,
      groundBright: 0x4ca66b,
      accent: 0xf43f5e,
      accentSoft: 0xfde047,
      cssAccent: '#f43f5e'
    },
    mapPos: { x: 405, y: 270 }
  },
  {
    id: 'christmas',
    index: 3,
    name: 'Christmas',
    subtitle: 'The Missing Star',
    scene: 'ChristmasScene',
    artifactId: 'starOfHope',
    abilityKey: 'frostControl',
    abilityName: 'Frost Control',
    bossName: 'Frost Guardian',
    mechanic: 'Gift Delivery Route Puzzles',
    shortDesc: 'Recover scattered presents, solve the icy delivery route within the move limit, and thaw the Frost Guardian.',
    objectives: [
      'Recover 4 lost gifts across the snowy village',
      'Complete the Gift Delivery Route Puzzle at the Sleigh Dispatch',
      'Freeze attacks and defeat the Frost Guardian to reclaim the Star'
    ],
    palette: {
      darkSky: 0x0e1d36,
      brightSky: 0x1d4e89,
      horizonDark: 0x1e3554,
      horizonBright: 0x8bd3ff,
      groundDark: 0x334766,
      groundBright: 0xdbeafe,
      accent: 0x38bdf8,
      accentSoft: 0xe0f2fe,
      cssAccent: '#38bdf8'
    },
    mapPos: { x: 640, y: 420 }
  },
  {
    id: 'halloween',
    index: 4,
    name: 'Halloween',
    subtitle: 'The Haunted Mystery',
    scene: 'HalloweenScene',
    artifactId: 'moonlightCrystal',
    abilityKey: 'shadowWalk',
    abilityName: 'Shadow Walk',
    bossName: 'Nightmare Guardian',
    mechanic: 'Shadow Manipulation & Riddles',
    shortDesc: 'Shift pumpkin lanterns to pierce creeping shadows, answer ancient riddles, and defeat the Nightmare Guardian.',
    objectives: [
      'Find 3 hidden Moonlight Keys & answer the Spirit Riddle',
      'Activate pumpkin lanterns to weaken shadow barriers',
      'Slip through shadows and defeat the Nightmare Guardian'
    ],
    palette: {
      darkSky: 0x120b20,
      brightSky: 0x311b58,
      horizonDark: 0x26163c,
      horizonBright: 0x9333ea,
      groundDark: 0x1f192b,
      groundBright: 0x453057,
      accent: 0xf97316,
      accentSoft: 0xc084fc,
      cssAccent: '#f97316'
    },
    mapPos: { x: 870, y: 265 }
  },
  {
    id: 'cny',
    index: 5,
    name: 'Chinese New Year',
    subtitle: 'The Sleeping Dragon',
    scene: 'ChineseNewYearScene',
    artifactId: 'dragonPearl',
    abilityKey: 'dragonSpirit',
    abilityName: 'Dragon Spirit',
    bossName: 'Dragon Guardian',
    mechanic: 'Symbol & Sequence Puzzles',
    shortDesc: 'Gather ancestral festival emblems, awaken the golden lanterns in true sequence, and revive the Dragon Spirit.',
    objectives: [
      'Collect 4 ancient festival symbols along Lantern Street',
      'Activate the 4 temple lanterns in the correct sequence',
      'Calm and defeat the awakened Dragon Guardian to restore the Pearl'
    ],
    palette: {
      darkSky: 0x24090d,
      brightSky: 0x7f1d1d,
      horizonDark: 0x451217,
      horizonBright: 0xd97706,
      groundDark: 0x331417,
      groundBright: 0x6b2024,
      accent: 0xfbbf24,
      accentSoft: 0xef4444,
      cssAccent: '#fbbf24'
    },
    mapPos: { x: 1065, y: 445 }
  }
];

export const VOID_META = {
  id: 'void',
  name: 'The Void',
  subtitle: 'Final Dimension',
  scene: 'VoidBossScene',
  bossName: 'The Void',
  mechanic: 'All 5 Combined Festival Powers',
  shortDesc: 'Unite the Eternal Flame, Rainbow Heart, Star of Hope, Moonlight Crystal, and Dragon Pearl to restore the world.',
  objectives: [
    'Phase 1: Ignite the Eternal Flame & paint the hidden sigil with Colour Magic',
    'Phase 2: Halt Void hazards with Frost Control & cross the barrier using Shadow Walk',
    'Phase 3: Unleash Dragon Spirit to shatter The Void core and save all festivals'
  ],
  palette: {
    darkSky: 0x05020b,
    brightSky: 0x2a1452,
    horizonDark: 0x16072b,
    horizonBright: 0x6b21a8,
    groundDark: 0x180e2e,
    groundBright: 0x3b1d5e,
    accent: 0xc084fc,
    accentSoft: 0xf0abfc,
    cssAccent: '#c084fc'
  },
  mapPos: { x: 640, y: 145 }
};

export function getFestivalById(id) {
  if (id === 'void') return VOID_META;
  return FESTIVALS.find((f) => f.id === id) || FESTIVALS[0];
}
