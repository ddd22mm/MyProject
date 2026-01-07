// src/data/stages.js
export const STAGE_DATA = {
  1: {
    turns: 10,
    playerStart: { x: 0, y: 7 },
    enemies: [
      { type: 'Knight', x: 4, y: 4 },
      { type: 'Rook', x: 2, y: 2 }
    ],
    enemyKing: { x: 7, y: 0 }
  },
  2: {
    turns: 15,
    playerStart: { x: 0, y: 7 },
    enemies: [
      { type: 'Rook', x: 2, y: 2 },
      { type: 'Bishop', x: 5, y: 5 },
      { type: 'Knight', x: 1, y: 1 }
    ],
    enemyKing: { x: 7, y: 0 }
  },
  3: {
    turns: 20,
    playerStart: { x: 3, y: 7 },
    enemies: [
      { type: 'Queen', x: 3, y: 3 },
      { type: 'Bishop', x: 0, y: 0 },
      { type: 'Bishop', x: 7, y: 7 }
    ],
    enemyKing: { x: 4, y: 0 }
  },
  // 새로운 스테이지를 여기 아래에 계속 추가하면 됩니다!
};