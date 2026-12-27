import { SaveSystem } from './SaveSystem.js';
import { isMobileDevice } from '../utils/helpers.js';

class TouchControlsManager {
  constructor() {
    this.root = null;
    this.state = {
      left: false,
      right: false,
      jumpPressed: false,
      jumpHeld: false,
      interactPressed: false,
      abilityPressed: false,
      pausePressed: false
    };
    this.built = false;
  }

  shouldShow() {
    const mode = SaveSystem.get().settings.showTouchControls;
    if (mode === 'always') return true;
    if (mode === 'never') return false;
    return isMobileDevice();
  }

  mount() {
    if (this.built) return;
    this.root = document.getElementById('touch-root');
    if (!this.root) return;

    this.root.innerHTML = `
      <div class="touch-joystick" id="fg-joy">
        <div class="touch-stick" id="fg-stick"></div>
      </div>
      <div class="touch-actions">
        <button type="button" class="touch-btn" data-act="interact">E<br/><span>ACT</span></button>
        <button type="button" class="touch-btn" data-act="ability">Q<br/><span>POWER</span></button>
        <button type="button" class="touch-btn" data-act="jump" style="grid-column: span 2; width: 134px; border-radius: 999px;">JUMP</button>
      </div>
      <button type="button" class="touch-btn touch-pause" data-act="pause" aria-label="Pause">II</button>
    `;

    const joy = this.root.querySelector('#fg-joy');
    const stick = this.root.querySelector('#fg-stick');
    let joyPointer = null;

    const resetStick = () => {
      stick.style.transform = 'translate(0px, 0px)';
      this.state.left = false;
      this.state.right = false;
      joyPointer = null;
    };

    const handleJoyMove = (clientX) => {
      const rect = joy.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const dx = Math.max(-36, Math.min(36, clientX - cx));
      stick.style.transform = `translate(${dx}px, 0px)`;
      this.state.left = dx < -12;
      this.state.right = dx > 12;
    };

    joy.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      joyPointer = e.pointerId;
      joy.setPointerCapture(e.pointerId);
      handleJoyMove(e.clientX);
    });
    joy.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyPointer) return;
      handleJoyMove(e.clientX);
    });
    joy.addEventListener('pointerup', (e) => {
      if (e.pointerId === joyPointer) resetStick();
    });
    joy.addEventListener('pointercancel', resetStick);

    this.root.querySelectorAll('.touch-btn').forEach((btn) => {
      const act = btn.dataset.act;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        btn.classList.add('pressed');
        if (act === 'jump') {
          this.state.jumpPressed = true;
          this.state.jumpHeld = true;
        } else if (act === 'interact') {
          this.state.interactPressed = true;
        } else if (act === 'ability') {
          this.state.abilityPressed = true;
        } else if (act === 'pause') {
          this.state.pausePressed = true;
        }
      });
      const release = () => {
        btn.classList.remove('pressed');
        if (act === 'jump') this.state.jumpHeld = false;
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
    });

    this.built = true;
  }

  setVisible(inGameplay) {
    this.mount();
    if (!this.root) return;
    const show = inGameplay && this.shouldShow();
    this.root.classList.toggle('visible', show);
    this.root.setAttribute('aria-hidden', show ? 'false' : 'true');
  }

  consumeTriggers() {
    const out = {
      left: this.state.left,
      right: this.state.right,
      jumpPressed: this.state.jumpPressed,
      jumpHeld: this.state.jumpHeld,
      interactPressed: this.state.interactPressed,
      abilityPressed: this.state.abilityPressed,
      pausePressed: this.state.pausePressed
    };
    this.state.jumpPressed = false;
    this.state.interactPressed = false;
    this.state.abilityPressed = false;
    this.state.pausePressed = false;
    return out;
  }
}

export const TouchControls = new TouchControlsManager();
