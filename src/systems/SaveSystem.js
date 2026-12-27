const SAVE_KEY = 'festival_guardians_save_v1';

const DEFAULT_SAVE = {
  version: 1,
  hasStarted: false,
  selectedGuardian: 'dawn',
  unlockedWorlds: ['diwali'],
  completedWorlds: [],
  collectedArtifacts: [],
  unlockedAbilities: [],
  collectedCards: [],
  achievements: [],
  worldStats: {},
  totalScore: 0,
  unlockAllDemo: false,
  settings: {
    musicVolume: 0.45,
    sfxVolume: 0.65,
    muted: false,
    showTouchControls: 'auto'
  }
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_SAVE));
}

export class SaveSystem {
  static load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return cloneDefaults();
      const parsed = JSON.parse(raw);
      const base = cloneDefaults();
      return {
        ...base,
        ...parsed,
        settings: {
          ...base.settings,
          ...(parsed.settings || {})
        },
        worldStats: parsed.worldStats || {},
        unlockedWorlds: Array.isArray(parsed.unlockedWorlds) && parsed.unlockedWorlds.length
          ? parsed.unlockedWorlds
          : ['diwali'],
        completedWorlds: Array.isArray(parsed.completedWorlds) ? parsed.completedWorlds : [],
        collectedArtifacts: Array.isArray(parsed.collectedArtifacts) ? parsed.collectedArtifacts : [],
        unlockedAbilities: Array.isArray(parsed.unlockedAbilities) ? parsed.unlockedAbilities : [],
        collectedCards: Array.isArray(parsed.collectedCards) ? parsed.collectedCards : [],
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : []
      };
    } catch {
      return cloneDefaults();
    }
  }

  static save(data) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  static reset() {
    const fresh = cloneDefaults();
    this.save(fresh);
    return fresh;
  }

  static get() {
    if (!this._cache) {
      this._cache = this.load();
    }
    return this._cache;
  }

  static update(mutator) {
    const data = this.get();
    mutator(data);
    this.save(data);
    return data;
  }

  static isWorldUnlocked(worldId) {
    const data = this.get();
    if (data.unlockAllDemo) return true;
    return data.unlockedWorlds.includes(worldId);
  }

  static isWorldCompleted(worldId) {
    return this.get().completedWorlds.includes(worldId);
  }

  static hasAbility(abilityKey) {
    const data = this.get();
    if (data.unlockAllDemo && abilityKey) return true;
    return data.unlockedAbilities.includes(abilityKey);
  }

  static addKnowledgeCard(cardId) {
    let isNew = false;
    this.update((d) => {
      if (!d.collectedCards.includes(cardId)) {
        d.collectedCards.push(cardId);
        isNew = true;
        if (d.collectedCards.length >= 6 && !d.achievements.includes('scholar')) {
          d.achievements.push('scholar');
        }
        if (d.collectedCards.length >= 15 && !d.achievements.includes('lore_master')) {
          d.achievements.push('lore_master');
        }
      }
    });
    return isNew;
  }

  static unlockAchievement(achId) {
    let isNew = false;
    this.update((d) => {
      if (!d.achievements.includes(achId)) {
        d.achievements.push(achId);
        isNew = true;
      }
    });
    return isNew;
  }

  static recordWorldCompletion({
    worldId,
    artifactId,
    abilityKey,
    score,
    timeMs,
    damageTaken,
    restoration,
    nextWorldId
  }) {
    const newAch = [];
    this.update((d) => {
      d.hasStarted = true;
      if (!d.completedWorlds.includes(worldId)) {
        d.completedWorlds.push(worldId);
      }
      if (artifactId && !d.collectedArtifacts.includes(artifactId)) {
        d.collectedArtifacts.push(artifactId);
      }
      if (abilityKey && !d.unlockedAbilities.includes(abilityKey)) {
        d.unlockedAbilities.push(abilityKey);
      }
      if (nextWorldId && !d.unlockedWorlds.includes(nextWorldId)) {
        d.unlockedWorlds.push(nextWorldId);
      }

      // Check if all 5 worlds done -> unlock void
      const five = ['diwali', 'holi', 'christmas', 'halloween', 'cny'];
      if (five.every((w) => d.completedWorlds.includes(w)) && !d.unlockedWorlds.includes('void')) {
        d.unlockedWorlds.push('void');
      }

      const prev = d.worldStats[worldId];
      if (!prev || score > prev.bestScore) {
        d.worldStats[worldId] = {
          bestScore: score,
          bestTimeMs: prev ? Math.min(prev.bestTimeMs, timeMs) : timeMs,
          restoration: Math.max(prev?.restoration || 0, restoration),
          completedAt: Date.now()
        };
      } else {
        prev.restoration = Math.max(prev.restoration || 0, restoration);
        prev.bestTimeMs = Math.min(prev.bestTimeMs, timeMs);
      }

      d.totalScore = Object.values(d.worldStats).reduce((sum, s) => sum + (s.bestScore || 0), 0);

      const achMap = {
        diwali: 'first_light',
        holi: 'hue_master',
        christmas: 'winter_courier',
        halloween: 'shadow_tamer',
        cny: 'dragon_awakener',
        void: 'harmony_hero'
      };
      if (achMap[worldId] && !d.achievements.includes(achMap[worldId])) {
        d.achievements.push(achMap[worldId]);
        newAch.push(achMap[worldId]);
      }
      if (damageTaken === 0 && !d.achievements.includes('flawless_guardian')) {
        d.achievements.push('flawless_guardian');
        newAch.push('flawless_guardian');
      }
    });
    return newAch;
  }
}
