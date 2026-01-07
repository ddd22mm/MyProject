// src/utils/chessLogic.js

// 기물별 기본 이동 규칙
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

// 선형 이동 기물(Rook, Bishop, Queen)의 방향 벡터
export const getStepDirections = (type) => {
  const straight = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }];
  const diagonal = [{ dx: 1, dy: 1 }, { dx: 1, dy: -1 }, { dx: -1, dy: 1 }, { dx: -1, dy: -1 }];

  if (type === 'Rook') return straight;
  if (type === 'Bishop') return diagonal;
  if (type === 'Queen') return [...straight, ...diagonal];
  return [];
};