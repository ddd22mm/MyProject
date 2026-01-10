/**
 * 기물별 기본 이동 범위 체크
 */
export function checkBaseMove(type, dx, dy) {
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);

  switch (type) {
    case 'King': return adx <= 1 && ady <= 1;
    case 'Queen': return adx === ady || dx === 0 || dy === 0;
    case 'Rook': return dx === 0 || dy === 0;
    case 'Bishop': return adx === ady;
    case 'Knight': return (adx === 1 && ady === 2) || (adx === 2 && ady === 1);
    case 'Pawn': return adx === 0 && ady === 1; // 단순화된 폰 이동
    default: return false;
  }
}

/**
 * 경로상에 장애물이 있는지 확인 (Knight 제외)
 */
export function isPathBlocked(x1, y1, x2, y2, type, blockers) {
  if (type === 'Knight') return false;

  const dx = Math.sign(x2 - x1);
  const dy = Math.sign(y2 - y1);
  let cx = x1 + dx;
  let cy = y1 + dy;

  while (cx !== x2 || cy !== y2) {
    if (blockers.some(b => b.x === cx && b.y === cy)) return true;
    cx += dx;
    cy += dy;
  }
  return false;
}

/**
 * 적 기물들의 공격 범위 계산 (중립 기물을 장애물로 반영)
 */
export function getEnemyAttackSquares(enemies, playerPos, enemyKings, boardSize, neutrals = []) {
  const attackSquares = new Set();
  
  // 모든 장애물: 적, 적 왕, 중립 기물을 포함 (서로의 시야를 가림)
  const allBlockers = [...enemies, ...enemyKings, ...neutrals];

  enemies.forEach(enemy => {
    // 보드의 모든 칸을 검사하여 해당 적이 공격 가능한지 확인
    for (let y = 0; y < boardSize.h; y++) {
      for (let x = 0; x < boardSize.w; x++) {
        if (x === enemy.x && y === enemy.y) continue;

        const dx = x - enemy.x;
        const dy = y - enemy.y;

        if (checkBaseMove(enemy.type, dx, dy)) {
          // ★ 여기서 allBlockers를 사용하여 공격 경로가 막혔는지 체크 ★
          if (!isPathBlocked(enemy.x, enemy.y, x, y, enemy.type, allBlockers)) {
            attackSquares.add(`${x},${y}`);
          }
        }
      }
    }
  });

  return attackSquares;
}