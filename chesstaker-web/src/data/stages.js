export const STAGE_DATA = {
  1: {
    title: "나이트의 공격 범위",
    difficulty: 1, // 1~20 사이 숫자
    width: 5,
    height: 5,
    playerStart: { x: 0, y: 4 },
    enemies: [{ type: 'Knight', x: 3, y: 3 }],
    enemyKing: { x: 4, y: 0 },
    margin: 2
  },
  2: {
    title: "룩의 가로막기",
    difficulty: 2,
    width: 6,
    height: 6,
    playerStart: { x: 0, y: 5 },
    enemies: [{ type: 'Rook', x: 2, y: 2 }],
    enemyKing: { x: 5, y: 0 },
    margin: 3
  },
  3: {
    title: "중급: 그림자 밟기",
    difficulty: 5,
    width: 8,
    height: 6,
    playerStart: { x: 0, y: 5 },
    enemies: [
      { type: 'Knight', x: 4, y: 4 },
      { type: 'Rook', x: 2, y: 1 }
    ],
    enemyKing: { x: 7, y: 0 },
    margin: 3
  }
};