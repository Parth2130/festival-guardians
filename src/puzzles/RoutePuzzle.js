import { OverlayUI } from '../ui/OverlayUI.js';
import { AudioSystem } from '../systems/AudioSystem.js';

/**
 * Christmas Gift Delivery Route Puzzle
 * Player navigates a snowy 5x5 village grid within a move limit, picking up bonus route tiles
 * and delivering gifts to all 3 houses across frozen pathways.
 */
const GRID = [
  ['S', '.', '#', 'H1', '.'],
  ['.', 'I', '.', '.', '.'],
  ['G', '.', '#', 'I', 'H2'],
  ['.', '.', '.', '.', '#'],
  ['H3', 'I', '.', 'G', '.']
];

export class RoutePuzzle {
  static open(onSolved) {
    let px = 0;
    let py = 0;
    let movesLeft = 20;
    const delivered = new Set();
    const pickedBonus = new Set();

    const tryMove = (nx, ny) => {
      if (nx < 0 || ny < 0 || nx >= 5 || ny >= 5) return;
      if (GRID[ny][nx] === '#') {
        AudioSystem.playHit();
        return;
      }
      if (movesLeft <= 0) return;

      // Only allow adjacent steps (or clicking directly adjacent tile)
      if (Math.abs(nx - px) + Math.abs(ny - py) !== 1) return;

      px = nx;
      py = ny;
      movesLeft--;
      AudioSystem.playStep();

      const cell = GRID[py][px];
      if (cell === 'G') {
        pickedBonus.add(`${px},${py}`);
        movesLeft += 2; // Bonus energy gift!
        AudioSystem.playCollect();
      }
      if (cell.startsWith('H')) {
        if (!delivered.has(cell)) {
          delivered.add(cell);
          AudioSystem.playCollect();
        }
      }

      if (delivered.size === 3) {
        AudioSystem.playPuzzleSolved();
        cleanup();
        setTimeout(() => {
          OverlayUI.close();
          if (onSolved) onSolved(movesLeft);
        }, 380);
        return;
      }
      render();
    };

    const onKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); tryMove(px, py - 1); }
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); tryMove(px, py + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); tryMove(px - 1, py); }
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); tryMove(px + 1, py); }
    };
    window.addEventListener('keydown', onKeyDown);

    const cleanup = () => window.removeEventListener('keydown', onKeyDown);

    const render = () => {
      const cells = [];
      for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
          const val = GRID[y][x];
          const isPlayer = x === px && y === py;
          let cls = 'route-cell';
          let label = '';
          if (val === '#') {
            cls += ' wall';
            label = 'PINE';
          } else if (val === 'I') {
            cls += ' ice';
            label = 'ICE';
          } else if (val === 'G') {
            if (!pickedBonus.has(`${x},${y}`)) {
              cls += ' gift';
              label = '+2';
            }
          } else if (val.startsWith('H')) {
            cls += ' house';
            if (delivered.has(val)) cls += ' delivered';
            label = delivered.has(val) ? 'OK' : val;
          } else if (val === 'S') {
            label = 'START';
          }
          if (isPlayer) {
            cls += ' player';
            label = 'YOU';
          }
          cells.push(`<button type="button" class="${cls}" data-x="${x}" data-y="${y}">${label}</button>`);
        }
      }

      OverlayUI.open(
        `
        <div class="fg-modal-header">
          <h2 class="fg-modal-title">Sleigh Delivery Route</h2>
          <button class="fg-close-btn" aria-label="Close">&times;</button>
        </div>
        <p style="text-align:center;color:#dff3ff;margin:0 0 8px;">
          Click an adjacent tile or use arrow keys to deliver gifts to <b>H1, H2, H3</b> within the move limit. Gold <b>+2</b> tiles add extra moves!
        </p>
        <div style="display:flex;justify-content:center;gap:18px;font-family:var(--font-ui);margin-bottom:8px;">
          <span>Moves Left: <b style="color:${movesLeft <= 4 ? '#ff5d73' : '#ffd166'}">${movesLeft}</b></span>
          <span>Delivered: <b style="color:#4ade80">${delivered.size}/3</b></span>
        </div>
        <div class="route-grid" style="grid-template-columns:repeat(5, 52px);">
          ${cells.join('')}
        </div>
        <div class="fg-btn-row">
          <button class="fg-btn secondary" id="rt-up">&uarr;</button>
          <button class="fg-btn secondary" id="rt-left">&larr;</button>
          <button class="fg-btn secondary" id="rt-down">&darr;</button>
          <button class="fg-btn secondary" id="rt-right">&rarr;</button>
          <button class="fg-btn" id="rt-reset">Reset Route</button>
        </div>
        `,
        {
          compact: true,
          onClose: cleanup,
          onMount: (el) => {
            el.querySelectorAll('.route-cell').forEach((btn) => {
              btn.addEventListener('click', () => {
                tryMove(Number(btn.dataset.x), Number(btn.dataset.y));
              });
            });
            el.querySelector('#rt-up').addEventListener('click', () => tryMove(px, py - 1));
            el.querySelector('#rt-down').addEventListener('click', () => tryMove(px, py + 1));
            el.querySelector('#rt-left').addEventListener('click', () => tryMove(px - 1, py));
            el.querySelector('#rt-right').addEventListener('click', () => tryMove(px + 1, py));
            el.querySelector('#rt-reset').addEventListener('click', () => {
              px = 0;
              py = 0;
              movesLeft = 20;
              delivered.clear();
              pickedBonus.clear();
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
