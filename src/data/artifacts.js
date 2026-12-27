export const ARTIFACTS = [
  {
    id: 'eternalFlame',
    festivalId: 'diwali',
    name: 'Eternal Flame',
    festival: 'Diwali',
    ability: 'Light Vision',
    key: 'Q / 1',
    color: 0xffb703,
    cssColor: '#ffb703',
    desc: 'A living ember drawn from the very first clay diya. Its warm glow unveils hidden pathways and pierces illusions.',
    powerDesc: 'Reveals hidden paths, secret clues, and illuminates dark areas around the Guardian.'
  },
  {
    id: 'rainbowHeart',
    festivalId: 'holi',
    name: 'Rainbow Heart',
    festival: 'Holi',
    ability: 'Colour Magic',
    key: '2',
    color: 0xf43f5e,
    cssColor: '#f43f5e',
    desc: 'A prismatic crystal pulsing with joyful spring pigments. It restores faded life and awakens dormant sigils.',
    powerDesc: 'Releases a burst of festival colour to reveal hidden symbols and weaken foes.'
  },
  {
    id: 'starOfHope',
    festivalId: 'christmas',
    name: 'Star of Hope',
    festival: 'Christmas',
    ability: 'Frost Control',
    key: '3',
    color: 0x38bdf8,
    cssColor: '#38bdf8',
    desc: 'A radiant winter star that guides travelers through the longest night. Its chime stills rushing storms.',
    powerDesc: 'Freezes nearby enemies and moving Void hazards for a brief window.'
  },
  {
    id: 'moonlightCrystal',
    festivalId: 'halloween',
    name: 'Moonlight Crystal',
    festival: 'Halloween',
    ability: 'Shadow Walk',
    key: '4',
    color: 0xa855f7,
    cssColor: '#a855f7',
    desc: 'A silver-violet prism filled with autumn moonlight. It lets its bearer step harmlessly between shadows.',
    powerDesc: 'Turns the Guardian ethereal to phase through shadow barriers and evade attacks.'
  },
  {
    id: 'dragonPearl',
    festivalId: 'cny',
    name: 'Dragon Pearl',
    festival: 'Chinese New Year',
    ability: 'Dragon Spirit',
    key: '5',
    color: 0xfbbf24,
    cssColor: '#fbbf24',
    desc: 'The golden pearl guarded by celestial dragons for generations. It awakens ancient mechanisms and drives out despair.',
    powerDesc: 'Channels golden dragon energy to activate ancient seals and strike bosses.'
  }
];

export function getArtifactById(id) {
  return ARTIFACTS.find((a) => a.id === id);
}
