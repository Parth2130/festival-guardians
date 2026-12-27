export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const PHYSICS = {
  GRAVITY: 1180,
  PLAYER_SPEED: 295,
  PLAYER_RUN_SPEED: 380,
  JUMP_VELOCITY: -545,
  COYOTE_MS: 130,
  JUMP_BUFFER_MS: 140,
  MAX_FALL: 900,
  INTERACT_RADIUS: 88
};

export const WORLD_ORDER = [
  'diwali',
  'holi',
  'christmas',
  'halloween',
  'cny',
  'void'
];

export const ABILITY_KEYS = {
  diwali: 'lightVision',
  holi: 'colourMagic',
  christmas: 'frostControl',
  halloween: 'shadowWalk',
  cny: 'dragonSpirit'
};

export const SCENES = {
  BOOT: 'BootScene',
  MENU: 'MainMenuScene',
  STORY: 'StoryScene',
  CHAR_SELECT: 'CharacterSelectScene',
  WORLD_MAP: 'WorldMapScene',
  LEVEL_INTRO: 'LevelIntroScene',
  DIWALI: 'DiwaliScene',
  HOLI: 'HoliScene',
  CHRISTMAS: 'ChristmasScene',
  HALLOWEEN: 'HalloweenScene',
  CNY: 'ChineseNewYearScene',
  VOID: 'VoidBossScene',
  MISSION_COMPLETE: 'MissionCompleteScene',
  COLLECTION: 'CollectionScene',
  VICTORY: 'VictoryScene'
};
