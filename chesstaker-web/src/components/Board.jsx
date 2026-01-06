import Cell from './Cell';

function Board({ playerPos, playerType, enemies, enemyKing, canMove, movePlayer }) {
  const range = Array.from({ length: 8 }, (_, i) => i);

  return (
    <div className="board-wrapper">
      <div id="board">
        {range.map(y => 
            range.map(x => {
            const isDark = (x + y) % 2 !== 0;
            const isPlayer = playerPos.x === x && playerPos.y === y;
            const enemy = enemies.find(e => e.x === x && e.y === y);
            const isEnemyKing = enemyKing?.x === x && enemyKing?.y === y;
    
            // 핵심 로직: 이동 가능하면서(canMove) 그 칸에 적이나 흑킹이 있는가?
            const canCapture = canMove(x, y) && (enemy || isEnemyKing);
            const isHighlight = canMove(x, y); // 이동 가능하면 일단 점은 다 뜨게 함

            return (
                <Cell 
                    key={`${x}-${y}`} 
                    isDark={isDark} 
                    isHighlight={isHighlight} // 모든 이동 가능 경로에 점 표시
                    isCapture={canCapture}     // 적이 있는 경우에만 배경 빨간색
                    onClick={() => movePlayer(x, y)}
                >
                    {enemy && <img src={`/assets/B_${enemy.type}.png`} className="piece enemy" alt="" />}
                    {isEnemyKing && <img src="/assets/B_King.png" className="piece enemy" alt="" />}
                    {isPlayer && <img src={`/assets/W_${playerType}.png`} className="piece player" alt="" />}
                </Cell>
            );
        })
    )}
      </div>
    </div>
  );
}

export default Board;