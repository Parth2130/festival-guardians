import { OverlayUI } from '../ui/OverlayUI.js';
import { AudioSystem } from '../systems/AudioSystem.js';

/**
 * Chinese New Year Symbol & Sequence Puzzle
 * Player lights the 4 Temple Lanterns in the traditional harmony order shown on the banner clue:
 * Blossom (Spring) -> Lantern (Light) -> Fu (Fortune) -> Dragon (Strength)
 */
const ORDER = ['blossom', 'lantern', 'fu', 'dragon'];
const LABELS = {
  blossom: { name: 'Blossom', hint: '1st — Spring', color: '#f472b6' },
  lantern: { name: 'Lantern', hint: '2nd — Light', color: '#ef4444' },
  fu: { name: 'Fu Seal', hint: '3rd — Fortune', color: '#fbbf24' },
  dragon: { name: 'Dragon', hint: '4th — Strength', color: '#34d399' }
};

export class SymbolPuzzle {
  static open(onSolved) {
    let entered = [];
    let status = 'Clue: Spring → Light → Fortune → Strength';

    const render = () => {
      const displayOrder = ['fu', 'dragon', 'blossom', 'lantern'];
      OverlayUI.open(
        `
        <div class="fg-modal-header">
          <h2 class="fg-modal-title">Dragon Temple Lantern Sequence</h2>
          <button class="fg-close-btn" aria-label="Close">&times;</button>
        </div>
        <div class="fg-card" style="text-align:center;margin-bottom:14px;">
          <h4 style="margin-bottom:4px;">Ancestral Banner Clue</h4>
          <p style="color:#fde68a;font-weight:700;">${status}</p>
          <p style="margin-top:8px;color:#e5dcf5;">
            Sequence: ${entered.map((k) => `<span class="fg-badge" style="margin:0 3px;">${LABELS[k].name}</span>`).join(' → ') || '<i>Choose first emblem</i>'}
          </p>
        </div>
        <div class="fg-grid" style="grid-template-columns:repeat(2, 1fr);">
          ${displayOrder
            .map((k) => {
              const info = LABELS[k];
              const used = entered.includes(k);
              return `
                <button type="button" class="fg-btn secondary sym-btn" data-k="${k}" ${used ? 'disabled style="opacity:0.4;"' : ''}
                  style="border-color:${info.color};padding:14px;">
                  <div style="font-size:1.05rem;color:${info.color};font-weight:700;">${info.name}</div>
                  <div style="font-size:0.78rem;color:#d8c8ec;">${info.hint}</div>
                </button>
              `;
            })
            .join('')}
        </div>
        <div class="fg-btn-row">
          <button class="fg-btn secondary" id="sym-reset">Reset Sequence</button>
        </div>
        `,
        {
          compact: true,
          onMount: (el) => {
            el.querySelectorAll('.sym-btn').forEach((btn) => {
              btn.addEventListener('click', () => {
                const k = btn.dataset.k;
                const expected = ORDER[entered.length];
                if (k === expected) {
                  entered.push(k);
                  AudioSystem.playCollect();
                  if (entered.length === ORDER.length) {
                    status = 'The Dragon Temple awakens!';
                    AudioSystem.playPuzzleSolved();
                    render();
                    setTimeout(() => {
                      OverlayUI.close();
                      if (onSolved) onSolved();
                    }, 480);
                    return;
                  }
                  status = `Harmonious! Choose symbol ${entered.length + 1} of 4.`;
                } else {
                  AudioSystem.playHit();
                  entered = [];
                  status = 'Out of harmony! Try: Spring → Light → Fortune → Strength';
                }
                render();
              });
            });
            el.querySelector('#sym-reset').addEventListener('click', () => {
              entered = [];
              status = 'Clue: Spring → Light → Fortune → Strength';
              AudioSystem.playUi();
              render();
            });
          }
        }
      );
    };

    render();
  }
}
