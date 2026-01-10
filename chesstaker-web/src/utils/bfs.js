/**
 * 최단 거리(최소 턴) 계산
 * @param {Object} start - 시작 좌표 {x, y}
 * @param {Object} target - 목표 좌표 {x, y}
 * @param {Array} enemies - 적 목록 (장애물)
 * @param {number} searchLimit - 최대 탐색 깊이
 * @param {Object} boardSize - 보드 크기 {w, h}
 * @param {Array} neutrals - 중립 기물 목록 (장애물)
 */
export function findMinTurns(start, target, enemies, searchLimit, boardSize, neutrals = []) {
  if (!start || !target) return Infinity;

  const queue = [{ x: start.x, y: start.y, dist: 0 }];
  const visited = new Set([`${start.x},${start.y}`]);
  
  // BFS에서 이동 경로를 방해하는 모든 요소 (중립 기물 포함)
  const allBlockers = [...enemies, ...neutrals];

  while (queue.length > 0) {
    const { x, y, dist } = queue.shift();

    // 목표 도달 시 거리 반환
    if (x === target.x && y === target.y) return dist;
    if (dist >= searchLimit) continue;

    // 킹의 이동 범위 (8방향)
    const directions = [
      { dx: 1, dy: 1 }, { dx: 1, dy: -1 }, { dx: -1, dy: 1 }, { dx: -1, dy: -1 },
      { dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }
    ];

    for (const { dx, dy } of directions) {
      const nx = x + dx;
      const ny = y + dy;

      if (nx >= 0 && nx < boardSize.w && ny >= 0 && ny < boardSize.h && !visited.has(`${nx},${ny}`)) {
        // ★ 중립 기물이나 적이 있는 칸은 '벽'이므로 지나갈 수 없음 ★
        const isBlocked = allBlockers.some(b => b.x === nx && b.y === ny);
        
        if (!isBlocked) {
          visited.add(`${nx},${ny}`);
          queue.push({ x: nx, y: ny, dist: dist + 1 });
        }
      }
    }
  }

  return Infinity;
}