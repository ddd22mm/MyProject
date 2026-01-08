// src/data/stages.js
export const STAGE_DATA = {
  1: {
    width: 5,  // 5x5 보드
    height: 5,
    playerStart: { x: 0, y: 4 },
    enemies: [{ type: 'Knight', x: 2, y: 2 }],
    enemyKing: { x: 4, y: 0 },
    margin: 2,
    bfsSearchLimit: 15
  },
  2: {
    width: 8,  // 기존 8x8 보드
    height: 6, // 8x6 가로로 긴 보드
    playerStart: { x: 0, y: 5 },
    enemies: [/* ... */],
    enemyKing: { x: 7, y: 0 },
    margin: 3,
    bfsSearchLimit: 20
  },
  3: {
    width: 8,
    height: 8,
    playerStart: { x: 3, y: 7 },
    enemies: [
      { type: 'Queen', x: 3, y: 3 },
      { type: 'Bishop', x: 0, y: 0 },
      { type: 'Rook', x: 4, y: 7 }
    ],
    enemyKing: { x: 4, y: 0 },
    margin: 5, // ★ 보너스 스테이지 느낌으로 넉넉하게 5턴 허용
    bfsSearchLimit: 25
  }
};