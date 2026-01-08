// src/utils/bfs.js
import { checkBaseMove, isPathBlocked, getEnemyAttackSquares } from './chessLogic';

export const findMinTurns = (startPos, enemyKing, initialEnemies, maxTurn) => {
  let queue = [{ x: startPos.x, y: startPos.y, enemies: initialEnemies, inv: [], turns: 0 }];
  let visited = new Set();

  while (queue.length > 0) {
    let { x, y, enemies, inv, turns } = queue.shift();
    
    if (x === enemyKing.x && y === enemyKing.y) return turns;
    if (turns >= maxTurn) continue;

    // 방문 체크 시 인벤토리와 적의 위치/타입을 정확히 기록
    const enemyKey = enemies.map(e => `${e.x}${e.y}${e.type}`).sort().join('|');
    const stateKey = `${x},${y},${inv.sort().join('')},${enemyKey}`;
    if (visited.has(stateKey)) continue;
    visited.add(stateKey);

    // 현재 위치 기준 적의 공격 범위
    const dangerZone = getEnemyAttackSquares(enemies, { x, y }, enemyKing);

    // 옵션: 기본 킹 이동 + 인벤토리 기물들
    const moveOptions = [{ type: 'King', idx: -1 }, ...inv.map((t, i) => ({ type: t, idx: i }))];

    for (const opt of moveOptions) {
      for (let ty = 0; ty < 8; ty++) {
        for (let tx = 0; tx < 8; tx++) {
          if (tx === x && ty === y) continue;
          if (!checkBaseMove(opt.type, tx - x, ty - y)) continue;
          if (isPathBlocked(x, y, tx, ty, opt.type, enemies, enemyKing)) continue;

          const targetEnemyIdx = enemies.findIndex(e => e.x === tx && e.y === ty);
          const isCapturingKing = tx === enemyKing.x && ty === enemyKing.y;

          // 규칙: 적이나 킹을 포획하는 것이 아닌데 위험 지역이면 이동 불가
          if (!isCapturingKing && targetEnemyIdx === -1 && dangerZone.has(`${tx},${ty}`)) continue;

          let nextEnemies = [...enemies];
          let nextInv = [...inv];
          if (opt.idx !== -1) nextInv.splice(opt.idx, 1);

          if (targetEnemyIdx !== -1) {
            if (nextInv.length < 3) nextInv.push(nextEnemies[targetEnemyIdx].type);
            nextEnemies.splice(targetEnemyIdx, 1);
          }

          queue.push({ x: tx, y: ty, enemies: nextEnemies, inv: nextInv, turns: turns + 1 });
        }
      }
    }
  }
  return Infinity;
};