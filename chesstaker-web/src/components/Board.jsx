import Cell from './Cell';

function Board({ boardSize, playerPos, playerType, enemies, enemyKing, canMove, movePlayer }) {
  // boardSize가 없을 경우를 대비한 기본값 설정 (8x8)
  const width = boardSize?.w || 8;
  const height = boardSize?.h || 8;

  // 가로(cols)와 세로(rows) 배열을 각각 생성
  const cols = Array.from({ length: width }, (_, i) => i);
  const rows = Array.from({ length: height }, (_, i) => i);

  return (
    <div className="board-wrapper">
      <div 
        id="board" 
        style={{
          // 스테이지별 가로/세로 칸 수에 맞춰 그리드 레이아웃 생성
          display: 'grid',
          gridTemplateColumns: `repeat(${width}, min(8.5vh, 85px))`,
          gridTemplateRows: `repeat(${height}, min(8.5vh, 85px))`,
          gap: 0, // 칸 사이의 미세한 틈새 제거
          border: '2px solid #2c2b29'
        }}
      >
        {/* y축(행)을 먼저 돌고 그 안에서 x축(열)을 돕니다. */}
        {rows.map(y => 
          cols.map(x => {
            // 체스판 특유의 교차 색상 (x와 y의 합이 홀수/짝수인지 판단)
            const isDark = (x + y) % 2 !== 0;
            const isPlayer = playerPos.x === x && playerPos.y === y;
            const enemy = enemies.find(e => e.x === x && e.y === y);
            const isEnemyKing = enemyKing?.x === x && enemyKing?.y === y;
    
            // 이동 가능 여부 및 포획 가능 여부 판단
            const isHighlight = canMove(x, y);
            const canCapture = isHighlight && (enemy || isEnemyKing);

            return (
              <Cell 
                key={`${x}-${y}`} 
                isDark={isDark} 
                isHighlight={isHighlight} 
                isCapture={canCapture}
                onClick={() => movePlayer(x, y)}
              >
                {/* 기물 렌더링: 적, 흑킹, 플레이어 순 */}
                {enemy && (
                  <img src={`/assets/B_${enemy.type}.png`} className="piece enemy" alt="" />
                )}
                {isEnemyKing && (
                  <img src="/assets/B_King.png" className="piece enemy" alt="" />
                )}
                {isPlayer && (
                  <img src={`/assets/W_${playerType}.png`} className="piece player" alt="" />
                )}
              </Cell>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Board;