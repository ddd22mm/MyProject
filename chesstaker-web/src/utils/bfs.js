// src/utils/bfs.js
import { checkBaseMove, isPathBlocked } from './chessLogic';

export const findMinTurns = (startPos, enemyKing, initialEnemies, maxTurn) => {
  let queue = [{ x: startPos.x, y: startPos.y, enemies: initialEnemies, inv: [], turns: 0 }];
  let visited = new Set();

  while (queue.length > 0) {
    let { x, y, enemies, inv, turns } = queue.shift();
    
    if (x === enemyKing.x && y === enemyKing.y) return turns + 1;
    if (turns >= maxTurn) continue;

    const enemyKey = enemies.map(e => `${e.x}${e.y}`).sort().join('');
    const stateKey = `${x},${y},${inv.sort().join('')},${enemyKey}`;
    
    if (visited.has(stateKey)) continue;
    visited.add(stateKey);

    // 현재 사용할 수 있는 모든 이동 타입 (기본 킹 + 인벤토리 기물)
    const moveTypes = ['King', ...new Set(inv)];
    
    for (const type of moveTypes) {
      for (let ty = 0; ty < 8; ty++) {
        for (let tx = 0; tx < 8; tx++) {
          // 1. 기본 이동 규칙 체크
          if (!checkBaseMove(type, tx - x, ty - y)) continue;
          // 2. 경로 장애물 체크
          if (isPathBlocked(x, y, tx, ty, type, enemies, enemyKing)) continue;

          let nextEnemies = [...enemies];
          let nextInv = [...inv];
          
          if (type !== 'King') {
            const idx = nextInv.indexOf(type);
            nextInv.splice(idx, 1);
          }

          const eIdx = nextEnemies.findIndex(e => e.x === tx && e.y === ty);
          if (eIdx !== -1) {
            if (nextInv.length < 3) nextInv.push(nextEnemies[eIdx].type);
            nextEnemies.splice(eIdx, 1);
          }

          queue.push({ x: tx, y: ty, enemies: nextEnemies, inv: nextInv, turns: turns + 1 });
        }
      }
    }
  }
  return Infinity;
};