import { OverlayUI } from '../ui/OverlayUI.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { COLOR_DEFS, mixColours } from '../utils/helpers.js';

/**
 * Holi Colour Mixing Puzzle Modal
 * Real primary -> secondary mixing:
 *   Red + Yellow = Orange
 *   Blue + Yellow = Green
 *   Red + Blue = Purple
 */
export class ColorPuzzle {
  static openMixer(collectedPrimaries, currentMixed, onMixComplete) {
    let slotA = null;
    let slotB = null;
    const primaries = ['red', 'yellow', 'blue'];

    const render = () => {
      const result = slotA && slotB ? mixColours(slotA, slotB) : null;
      const resDef = result ? COLOR_DEFS[result] : null;
      const primaryBtns = primaries
        .map((c) => {
          const has = collectedPrimaries.has(c);
          const def = COLOR_DEFS[c];
          return `
            <button class="fg-btn secondary mix-pick" data-c="${c}" ${has ? '' : 'disabled style="opacity:0.35;cursor:not-allowed;"'}
              style="border-color:${def.css};display:flex;align-items:center;gap:8px;">
              <span style="width:16px;height:16px;border-radius:50%;background:${def.css};display:inline-block;"></span>
              ${def.label}${has ? '' : ' (Locked)'}
            </button>
          `;
        })
        .join('');

      OverlayUI.open(
        `
        <div class="fg-modal-header">
          <h2 class="fg-modal-title">Sacred Colour Cauldron</h2>
          <button class="fg-close-btn" aria-label="Close">&times;</button>
        </div>
        <p style="color:#e5dcf5;margin:0 0 12px;text-align:center;">
          Blend two primary gulal powders to craft <b>Orange</b>, <b>Green</b>, or <b>Purple</b> pigment for the village totems.
        </p>
        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          ${primaryBtns}
        </div>
        <div class="fg-card" style="text-align:center;margin-bottom:12px;">
          <div style="display:flex;align-items:center;justify-content:center;gap:14px;font-family:var(--font-ui);font-size:1.1rem;">
            <span style="padding:8px 14px;border-radius:10px;background:${slotA ? COLOR_DEFS[slotA].css : 'rgba(255,255,255,0.1)'};color:${slotA === 'yellow' ? '#1c0f06' : '#fff'};">
              ${slotA ? COLOR_DEFS[slotA].label : 'Slot 1'}
            </span>
            <span>+</span>
            <span style="padding:8px 14px;border-radius:10px;background:${slotB ? COLOR_DEFS[slotB].css : 'rgba(255,255,255,0.1)'};color:${slotB === 'yellow' ? '#1c0f06' : '#fff'};">
              ${slotB ? COLOR_DEFS[slotB].label : 'Slot 2'}
            </span>
            <span>=</span>
            <span style="padding:8px 16px;border-radius:10px;font-weight:700;background:${resDef ? resDef.css : 'rgba(255,255,255,0.08)'};color:${result === 'yellow' ? '#1c0f06' : '#fff'};">
              ${resDef ? resDef.label : '?'}
            </span>
          </div>
          <p style="margin-top:10px;font-size:0.84rem;color:#c7bddc;">
            Mixed so far: ${[...currentMixed].map((m) => `<b style="color:${COLOR_DEFS[m].css}">${COLOR_DEFS[m].label}</b>`).join(', ') || 'None yet'}
          </p>
        </div>
        <div class="fg-btn-row">
          <button class="fg-btn secondary" id="mix-clear">Clear</button>
          <button class="fg-btn" id="mix-craft" ${resDef && ['orange', 'green', 'purple'].includes(result) ? '' : 'disabled style="opacity:0.45;"'}>Craft Pigment</button>
        </div>
        `,
        {
          compact: false,
          onMount: (el) => {
            el.querySelectorAll('.mix-pick').forEach((btn) => {
              btn.addEventListener('click', () => {
                const col = btn.dataset.c;
                if (!collectedPrimaries.has(col)) return;
                AudioSystem.playUi();
                if (!slotA) slotA = col;
                else if (!slotB) slotB = col;
                else {
                  slotA = col;
                  slotB = null;
                }
                render();
              });
            });
            el.querySelector('#mix-clear').addEventListener('click', () => {
              slotA = null;
              slotB = null;
              AudioSystem.playUi();
              render();
            });
            el.querySelector('#mix-craft').addEventListener('click', () => {
              if (!result || !['orange', 'green', 'purple'].includes(result)) return;
              AudioSystem.playPuzzleSolved();
              currentMixed.add(result);
              OverlayUI.close();
              if (onMixComplete) onMixComplete(result);
            });
          }
        }
      );
    };

    render();
  }
}
