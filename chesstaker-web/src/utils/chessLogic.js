// src/utils/chessLogic.js

/**
 * 기물별 기본 이동 규칙 (장애물 제외)
 */
export const checkBaseMove = (type, dx, dy) => {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);

  switch (type) {
    case 'King': return absX <= 1 && absY <= 1 && (absX !== 0 || absY !== 0);
    case 'Knight': return (absX === 1 && absY === 2) || (absX === 2 && absY === 1);
    case 'Rook': return (absX === 0 || absY === 0) && (absX !== 0 || absY !== 0);
    case 'Bishop': return absX === absY && absX !== 0;
    case 'Queen': return (absX === absY || absX === 0 || absY === 0) && (absX !== 0 || absY !== 0);
    default: return false;
  }
};

/**
 * 선형 이동 기물(Rook, Bishop, Queen)의 경로가 막혀있는지 확인
 */
export const isPathBlocked = (x, y, tx, ty, type, enemies, enemyKing) => {
  if (type === 'Knight') return false; // 나이트는 뛰어넘음

  const dx = tx - x;
  const dy = ty - y;
  const sx = dx === 0 ? 0 : dx / Math.abs(dx);
  const sy = dy === 0 ? 0 : dy / Math.abs(dy);

  let cx = x + sx;
  let cy = y + sy;

  while (cx !== tx || cy !== ty) {
    // 이동 경로 중간에 일반 적이나 흑킹이 있는지 확인
    const hitEnemy = enemies.some(e => e.x === cx && e.y === cy);
    const hitKing = enemyKing && enemyKing.x === cx && enemyKing.y === cy;
    
    if (hitEnemy || hitKing) return true;
    
    cx += sx;
    cy += sy;
  }
  return false;
};

/**
 * 선형 이동 기물의 방향 벡터 (적 공격 범위 계산용)
 */
export const getStepDirections = (type) => {
  const straight = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }];
  const diagonal = [{ dx: 1, dy: 1 }, { dx: 1, dy: -1 }, { dx: -1, dy: 1 }, { dx: -1, dy: -1 }];

  if (type === 'Rook') return straight;
  if (type === 'Bishop') return diagonal;
  if (type === 'Queen') return [...straight, ...diagonal];
  return [];
};