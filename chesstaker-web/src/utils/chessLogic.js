// src/utils/chessLogic.js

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

export const getStepDirections = (type) => {
  const straight = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }];
  const diagonal = [{ dx: 1, dy: 1 }, { dx: 1, dy: -1 }, { dx: -1, dy: 1 }, { dx: -1, dy: -1 }];
  if (type === 'Rook') return straight;
  if (type === 'Bishop') return diagonal;
  if (type === 'Queen') return [...straight, ...diagonal];
  return [];
};

export const isPathBlocked = (x, y, tx, ty, type, enemies, enemyKing) => {
  if (type === 'Knight') return false;
  const dx = tx - x, dy = ty - y;
  const sx = dx === 0 ? 0 : dx / Math.abs(dx), sy = dy === 0 ? 0 : dy / Math.abs(dy);
  let cx = x + sx, cy = y + sy;
  while (cx !== tx || cy !== ty) {
    if (enemies.some(e => e.x === cx && e.y === cy) || (enemyKing?.x === cx && enemyKing?.y === cy)) return true;
    cx += sx; cy += sy;
  }
  return false;
};

// ★ 공통 공격 범위 계산기 (Set 반환으로 속도 최적화)
export const getEnemyAttackSquares = (enemies, playerPos, enemyKing) => {
  const attackSquares = new Set();
  enemies.forEach(enemy => {
    const { x, y, type } = enemy;
    if (type === 'Knight') {
      [{dx:1,dy:2},{dx:2,dy:1},{dx:-1,dy:2},{dx:-2,dy:1},{dx:1,dy:-2},{dx:2,dy:-1},{dx:-1,dy:-2},{dx:-2,dy:-1}].forEach(m => {
        const nx = x + m.dx, ny = y + m.dy;
        if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) attackSquares.add(`${nx},${ny}`);
      });
    } else {
      getStepDirections(type).forEach(d => {
        for (let i = 1; i < 8; i++) {
          const nx = x + d.dx * i, ny = y + d.dy * i;
          if (nx < 0 || nx >= 8 || ny < 0 || ny >= 8) break;
          attackSquares.add(`${nx},${ny}`);
          // 장애물에 부딪히면 멈춤 (플레이어 포함)
          const isHit = (playerPos.x === nx && playerPos.y === ny) || 
                        enemies.some(e => e !== enemy && e.x === nx && e.y === ny) ||
                        (enemyKing?.x === nx && enemyKing?.y === ny);
          if (isHit) break;
        }
      });
    }
  });
  return attackSquares;
};