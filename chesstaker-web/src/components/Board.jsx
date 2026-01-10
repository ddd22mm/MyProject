import React from 'react';
import '../styles/Board.css';

function Board({ boardSize, playerPos, playerType, enemies, enemyKings, neutrals, canMove, movePlayer }) {
  const renderSquares = () => {
    const squares = [];
    for (let y = 0; y < boardSize.h; y++) {
      for (let x = 0; x < boardSize.w; x++) {
        const isClickable = canMove(x, y);
        const hasEnemy = [...enemies, ...enemyKings].some(e => e.x === x && e.y === y);
        squares.push(
          <div key={`${x}-${y}`} 
               className={`cell ${(x + y) % 2 === 0 ? 'light' : 'dark'} ${isClickable ? 'highlight' : ''} ${isClickable && hasEnemy ? 'can-capture' : ''}`}
               onClick={() => movePlayer(x, y)}>
            {playerPos.x === x && playerPos.y === y && <img src={`/assets/W_${playerType}.png`} className="piece player" />}
            {enemies.find(e => e.x === x && e.y === y) && <img src={`/assets/B_${enemies.find(e => e.x === x && e.y === y).type}.png`} className="piece" />}
            {enemyKings.find(k => k.x === x && k.y === y) && <img src="/assets/B_King.png" className="piece" />}
            {/* 중립 기물 표시 */}
            {neutrals?.find(n => n.x === x && n.y === y) && <img src={`/assets/W_${neutrals.find(n => n.x === x && n.y === y).type}.png`} className="piece neutral" />}
          </div>
        );
      }
    }
    return squares;
  };

  return (
    <div className="board-container">
      <div id="board" className="board-wrapper" style={{ 
        display: 'grid', gridTemplateColumns: `repeat(${boardSize.w}, 1fr)`,
        width: `${boardSize.w * 80}px`, height: `${boardSize.h * 80}px` 
      }}>
        {renderSquares()}
      </div>
    </div>
  );
}
export default Board;