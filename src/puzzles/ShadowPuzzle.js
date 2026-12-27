import { OverlayUI } from '../ui/OverlayUI.js';
import { AudioSystem } from '../systems/AudioSystem.js';

const RIDDLES = [
  {
    q: 'I have a carved smile, I glow with warm light, and long ago I was a turnip in the night. What am I?',
    options: ['Jack-o\'-Lantern', 'Silver Bell', 'Paper Dragon'],
    answer: 0
  },
  {
    q: 'I rise in autumn, round, amber, and bright, guiding farmers home after twilight. What am I?',
    options: ['Frost Star', 'Hunter\'s Moon', 'Clay Diya'],
    answer: 1
  }
];

export class ShadowPuzzle {
  static openRiddle(riddleIndex, onSolved) {
    const riddle = RIDDLES[riddleIndex % RIDDLES.length];
    let wrongMsg = '';

    const render = () => {
      OverlayUI.open(
        `
        <div class="fg-modal-header">
          <h2 class="fg-modal-title">Spirit Gate Riddle</h2>
          <button class="fg-close-btn" aria-label="Close">&times;</button>
        </div>
        <p style="font-size:1.05rem;line-height:1.55;color:#f3e8ff;margin:8px 0 14px;text-align:center;">
          "${riddle.q}"
        </p>
        ${wrongMsg ? `<p style="color:#ff8fa3;text-align:center;margin:0 0 10px;font-weight:700;">${wrongMsg}</p>` : ''}
        <div style="display:flex;flex-direction:column;gap:10px;max-width:340px;margin:0 auto;">
          ${riddle.options
            .map((opt, idx) => `<button type="button" class="fg-btn secondary rid-opt" data-i="${idx}">${opt}</button>`)
            .join('')}
        </div>
        `,
        {
          compact: true,
          onMount: (el) => {
            el.querySelectorAll('.rid-opt').forEach((btn) => {
              btn.addEventListener('click', () => {
                const pick = Number(btn.dataset.i);
                if (pick === riddle.answer) {
                  AudioSystem.playPuzzleSolved();
                  OverlayUI.close();
                  if (onSolved) onSolved();
                } else {
                  AudioSystem.playHit();
                  wrongMsg = 'The moonlight flickers... try another answer!';
                  render();
                }
              });
            });
          }
        }
      );
    };

    render();
  }
}
