import React from 'react';
import Cell from './Cell';

function Board({ boardSize, playerPos, playerType, enemies, enemyKing, canMove, movePlayer }) {
  const width = boardSize?.w || 8;
  const height = boardSize?.h || 8;

  const rows = Array.from({ length: height }, (_, i) => i);
  const cols = Array.from({ length: width }, (_, i) => i);

  return (
    <div className="board-wrapper">
      <div 
        id="board" 
        style={{
          gridTemplateColumns: `repeat(${width}, min(10vh, 80px))`,
          gridTemplateRows: `repeat(${height}, min(10vh, 80px))`
        }}
      >
        {rows.map(y => 
          cols.map(x => {
            const isDark = (x + y) % 2 !== 0;
            const isPlayer = playerPos.x === x && playerPos.y === y;
            const enemy = enemies.find(e => e.x === x && e.y === y);
            const isEnemyKing = enemyKing?.x === x && enemyKing?.y === y;
            
            const isHighlight = canMove(x, y);
            const isCapture = isHighlight && (enemy || isEnemyKing);

            return (
              <div 
                key={`${x}-${y}`} 
                className={`cell ${isDark ? 'dark' : 'light'} ${isHighlight ? 'highlight' : ''} ${isCapture ? 'can-capture' : ''}`}
                onClick={() => movePlayer(x, y)}
              >
                {enemy && (
                  <img src={`/assets/B_${enemy.type}.png`} className="piece enemy" alt="" />
                )}
                {isEnemyKing && (
                  <img src="/assets/B_King.png" className="piece enemy" alt="" />
                )}
                {isPlayer && (
                  <img src={`/assets/W_${playerType}.png`} className="piece player" alt="" />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Board;