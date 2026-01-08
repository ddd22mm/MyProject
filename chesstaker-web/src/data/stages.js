// src/data/stages.js
export const STAGE_DATA = {
  1: {
    playerStart: { x: 0, y: 7 },
    enemies: [
      { type: 'Knight', x: 4, y: 4 },
      { type: 'Rook', x: 2, y: 2 }
    ],
    enemyKing: { x: 7, y: 0 },
    margin: 3, // 최소 턴수 + 3턴까지 허용
    bfsSearchLimit: 15
  },
  2: {
    playerStart: { x: 0, y: 7 },
    enemies: [
      { type: 'Rook', x: 2, y: 2 },
      { type: 'Bishop', x: 5, y: 5 }
    ],
    enemyKing: { x: 7, y: 0 },
    margin: 1, // ★ 이 스테이지는 매우 엄격함! 최소 턴수 + 1턴만 허용
    bfsSearchLimit: 20
  },
  3: {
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