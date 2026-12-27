import Phaser from 'phaser';
import './style.css';
import { GAME_WIDTH, GAME_HEIGHT } from './utils/constants.js';
import { BootScene } from './scenes/BootScene.js';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { StoryScene } from './scenes/StoryScene.js';
import { CharacterSelectScene } from './scenes/CharacterSelectScene.js';
import { WorldMapScene } from './scenes/WorldMapScene.js';
import { LevelIntroScene } from './scenes/LevelIntroScene.js';
import { DiwaliScene } from './scenes/DiwaliScene.js';
import { HoliScene } from './scenes/HoliScene.js';
import { ChristmasScene } from './scenes/ChristmasScene.js';
import { HalloweenScene } from './scenes/HalloweenScene.js';
import { ChineseNewYearScene } from './scenes/ChineseNewYearScene.js';
import { VoidBossScene } from './scenes/VoidBossScene.js';
import { MissionCompleteScene } from './scenes/MissionCompleteScene.js';
import { CollectionScene } from './scenes/CollectionScene.js';
import { VictoryScene } from './scenes/VictoryScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-root',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#0b0716',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 1180 },
      debug: false
    }
  },
  scene: [
    BootScene,
    MainMenuScene,
    StoryScene,
    CharacterSelectScene,
    WorldMapScene,
    LevelIntroScene,
    DiwaliScene,
    HoliScene,
    ChristmasScene,
    HalloweenScene,
    ChineseNewYearScene,
    VoidBossScene,
    MissionCompleteScene,
    CollectionScene,
    VictoryScene
  ]
};

window.__festivalGuardians = new Phaser.Game(config);
