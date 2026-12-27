import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { TouchControls } from '../systems/TouchControls.js';
import { escapeHtml } from '../utils/helpers.js';

class OverlayUIManager {
  constructor() {
    this.root = null;
    this.onClose = null;
  }

  getRoot() {
    if (!this.root) this.root = document.getElementById('overlay-root');
    return this.root;
  }

  isOpen() {
    return this.getRoot()?.classList.contains('active') || false;
  }

  close() {
    const r = this.getRoot();
    if (!r) return;
    r.classList.remove('active');
    r.innerHTML = '';
    const cb = this.onClose;
    this.onClose = null;
    if (cb) cb();
  }

  open(html, { onMount, onClose, compact = false, wide = false } = {}) {
    const r = this.getRoot();
    if (!r) return;
    this.onClose = onClose || null;
    r.innerHTML = `<div class="fg-modal ${compact ? 'compact' : ''} ${wide ? 'wide' : ''}">${html}</div>`;
    r.classList.add('active');
    const closeBtn = r.querySelector('.fg-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        AudioSystem.playUi();
        this.close();
      });
    }
    if (onMount) onMount(r.querySelector('.fg-modal'));
  }

  showHowToPlay() {
    this.open(
      `
      <div class="fg-modal-header">
        <h2 class="fg-modal-title">How To Play</h2>
        <button class="fg-close-btn" aria-label="Close">&times;</button>
      </div>
      <div class="fg-grid">
        <div class="fg-card">
          <h4>Controls (Desktop)</h4>
          <p>
            <span class="fg-key">A/D</span> or <span class="fg-key">&larr;/&rarr;</span> Move<br/>
            <span class="fg-key">Shift</span> Run faster<br/>
            <span class="fg-key">Space</span> / <span class="fg-key">W</span> Jump<br/>
            <span class="fg-key">E</span> Interact (NPCs, puzzles, shrines)<br/>
            <span class="fg-key">Q</span> / <span class="fg-key">1-5</span> Special abilities<br/>
            <span class="fg-key">ESC</span> Pause menu
          </p>
        </div>
        <div class="fg-card">
          <h4>Controls (Mobile)</h4>
          <p>On touch devices, an on-screen joystick and Jump / ACT / POWER / Pause buttons appear automatically during gameplay. You can also toggle them in Settings.</p>
        </div>
        <div class="fg-card">
          <h4>Five Unique Worlds</h4>
          <p>Each festival introduces a fresh mechanic: light reflection (Diwali), colour mixing (Holi), gift delivery routes (Christmas), lantern shadows &amp; riddles (Halloween), and symbol sequences (Chinese New Year).</p>
        </div>
        <div class="fg-card">
          <h4>Restore &amp; Defeat The Void</h4>
          <p>Collect cultural objects and solve puzzles to restore each world visually and musically. Defeat each Guardian boss to claim its Artifact and unlock its power for the final battle against The Void.</p>
        </div>
      </div>
      <div class="fg-btn-row">
        <button class="fg-btn" id="htp-ok">Got It!</button>
      </div>
      `,
      {
        onMount: (el) => {
          el.querySelector('#htp-ok').addEventListener('click', () => {
            AudioSystem.playUi();
            this.close();
          });
        }
      }
    );
  }

  showSettings(onChange) {
    const s = SaveSystem.get();
    this.open(
      `
      <div class="fg-modal-header">
        <h2 class="fg-modal-title">Settings</h2>
        <button class="fg-close-btn" aria-label="Close">&times;</button>
      </div>
      <div class="fg-setting-row">
        <label for="set-music">Music Volume</label>
        <input id="set-music" type="range" min="0" max="1" step="0.05" value="${s.settings.musicVolume}" />
      </div>
      <div class="fg-setting-row">
        <label for="set-sfx">SFX Volume</label>
        <input id="set-sfx" type="range" min="0" max="1" step="0.05" value="${s.settings.sfxVolume}" />
      </div>
      <div class="fg-setting-row">
        <label for="set-mute">Mute All Audio</label>
        <input id="set-mute" type="checkbox" ${s.settings.muted ? 'checked' : ''} />
      </div>
      <div class="fg-setting-row">
        <label for="set-touch">Touch Controls</label>
        <select id="set-touch" style="padding:6px 10px;border-radius:8px;background:#1e1638;color:#fff;border:1px solid #ffd16655;">
          <option value="auto" ${s.settings.showTouchControls === 'auto' ? 'selected' : ''}>Auto (Mobile)</option>
          <option value="always" ${s.settings.showTouchControls === 'always' ? 'selected' : ''}>Always Show</option>
          <option value="never" ${s.settings.showTouchControls === 'never' ? 'selected' : ''}>Hidden</option>
        </select>
      </div>
      <div class="fg-setting-row">
        <label for="set-demo">Unlock All Worlds (Judge Preview)</label>
        <input id="set-demo" type="checkbox" ${s.unlockAllDemo ? 'checked' : ''} />
      </div>
      <div class="fg-btn-row">
        <button class="fg-btn danger" id="set-reset">Reset Progress</button>
        <button class="fg-btn" id="set-done">Save &amp; Close</button>
      </div>
      `,
      {
        compact: true,
        onMount: (el) => {
          const sync = () => {
            AudioSystem.applySettings();
            if (onChange) onChange();
          };
          el.querySelector('#set-music').addEventListener('input', (e) => {
            SaveSystem.update((d) => { d.settings.musicVolume = parseFloat(e.target.value); });
            sync();
          });
          el.querySelector('#set-sfx').addEventListener('input', (e) => {
            SaveSystem.update((d) => { d.settings.sfxVolume = parseFloat(e.target.value); });
            sync();
          });
          el.querySelector('#set-mute').addEventListener('change', (e) => {
            SaveSystem.update((d) => { d.settings.muted = e.target.checked; });
            sync();
          });
          el.querySelector('#set-touch').addEventListener('change', (e) => {
            SaveSystem.update((d) => { d.settings.showTouchControls = e.target.value; });
            TouchControls.setVisible(false);
            sync();
          });
          el.querySelector('#set-demo').addEventListener('change', (e) => {
            SaveSystem.update((d) => { d.unlockAllDemo = e.target.checked; });
            sync();
          });
          el.querySelector('#set-reset').addEventListener('click', () => {
            SaveSystem.reset();
            AudioSystem.playUi();
            this.close();
            if (onChange) onChange('reset');
          });
          el.querySelector('#set-done').addEventListener('click', () => {
            AudioSystem.playUi();
            this.close();
          });
        }
      }
    );
  }

  showCredits() {
    this.open(
      `
      <div class="fg-modal-header">
        <h2 class="fg-modal-title">About &amp; Credits</h2>
        <button class="fg-close-btn" aria-label="Close">&times;</button>
      </div>
      <div class="fg-card" style="margin-bottom:12px;">
        <h4>Festival Guardians — Save the Spirit of Festivals</h4>
        <p>Every Festival Has a Story. Every Tradition Needs a Guardian. An original 2D fantasy adventure-puzzle game celebrating Diwali, Holi, Christmas, Halloween, and Chinese New Year with respect, warmth, and curiosity.</p>
      </div>
      <div class="fg-grid">
        <div class="fg-card">
          <h4>Technology</h4>
          <p>Phaser 3, JavaScript ES6+, Vite, HTML5/CSS3, LocalStorage Persistence, Procedural Canvas Textures &amp; Web Audio Synthesizer.</p>
        </div>
        <div class="fg-card">
          <h4>Art &amp; Audio</h4>
          <p>All character sprites, environmental art, festival props, particle effects, musical loops, and sound effects are generated procedurally in-engine with zero broken external assets.</p>
        </div>
        <div class="fg-card">
          <h4>Cultural Note</h4>
          <p>Knowledge cards highlight authentic origins and traditions across five beloved celebrations around the world.</p>
        </div>
        <div class="fg-card">
          <h4>License</h4>
          <p>Open-source MIT License. Ready for public deployment on Vercel or Netlify.</p>
        </div>
      </div>
      <div class="fg-btn-row">
        <button class="fg-btn" id="cr-close">Close</button>
      </div>
      `,
      {
        onMount: (el) => {
          el.querySelector('#cr-close').addEventListener('click', () => {
            AudioSystem.playUi();
            this.close();
          });
        }
      }
    );
  }

  showPause({ onResume, onRestart, onWorldMap, onSettings }) {
    this.open(
      `
      <div class="fg-modal-header">
        <h2 class="fg-modal-title">Paused</h2>
        <button class="fg-close-btn" aria-label="Resume">&times;</button>
      </div>
      <p style="text-align:center;color:#d6cce8;margin:4px 0 18px;">Take a breath, Guardian. The festivals wait for you.</p>
      <div style="display:flex;flex-direction:column;gap:10px;max-width:260px;margin:0 auto;">
        <button class="fg-btn" id="p-resume">Resume</button>
        <button class="fg-btn secondary" id="p-restart">Restart Level</button>
        <button class="fg-btn secondary" id="p-settings">Settings</button>
        <button class="fg-btn secondary" id="p-map">Return to World Map</button>
      </div>
      `,
      {
        compact: true,
        onClose: onResume,
        onMount: (el) => {
          el.querySelector('#p-resume').addEventListener('click', () => {
            AudioSystem.playUi();
            this.close();
          });
          el.querySelector('#p-restart').addEventListener('click', () => {
            AudioSystem.playUi();
            this.onClose = null;
            this.close();
            if (onRestart) onRestart();
          });
          el.querySelector('#p-settings').addEventListener('click', () => {
            AudioSystem.playUi();
            this.onClose = null;
            this.close();
            this.showSettings(() => {
              if (onSettings) onSettings();
            });
          });
          el.querySelector('#p-map').addEventListener('click', () => {
            AudioSystem.playUi();
            this.onClose = null;
            this.close();
            if (onWorldMap) onWorldMap();
          });
        }
      }
    );
  }

  showDialogue(speaker, text, badgeText = 'Festival Guide', onDone = null) {
    this.open(
      `
      <div class="fg-modal-header">
        <h2 class="fg-modal-title">${escapeHtml(speaker)}</h2>
        <span class="fg-badge">${escapeHtml(badgeText)}</span>
      </div>
      <p style="font-size:1.05rem;line-height:1.6;color:#fff7e6;margin:8px 0 18px;">${escapeHtml(text)}</p>
      <div class="fg-btn-row">
        <button class="fg-btn" id="dlg-ok">Continue</button>
      </div>
      `,
      {
        compact: true,
        onClose: onDone,
        onMount: (el) => {
          el.querySelector('#dlg-ok').addEventListener('click', () => {
            AudioSystem.playUi();
            this.close();
          });
        }
      }
    );
  }

  showKnowledgeCard(card, onDone = null) {
    this.open(
      `
      <div class="fg-modal-header">
        <h2 class="fg-modal-title">${escapeHtml(card.title)}</h2>
        <span class="fg-badge">${escapeHtml(card.festival)} Card</span>
      </div>
      <div class="fg-card" style="margin-bottom:10px;">
        <h4>Cultural Significance</h4>
        <p>${escapeHtml(card.significance)}</p>
      </div>
      <div class="fg-card">
        <h4>Interesting Fact</h4>
        <p>${escapeHtml(card.fact)}</p>
      </div>
      <div class="fg-btn-row">
        <button class="fg-btn" id="kc-ok">Save to Collection</button>
      </div>
      `,
      {
        compact: true,
        onClose: onDone,
        onMount: (el) => {
          el.querySelector('#kc-ok').addEventListener('click', () => {
            AudioSystem.playUi();
            this.close();
          });
        }
      }
    );
  }
}

export const OverlayUI = new OverlayUIManager();
