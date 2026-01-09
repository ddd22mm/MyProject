import React from 'react';
import '../styles/Board.css';

function Board({ 
  boardSize, 
  playerPos, 
  playerType, 
  enemies, 
  enemyKings, 
  canMove, 
  movePlayer 
}) {
  if (!boardSize || !enemyKings) return <div className="loading">Loading Board...</div>;

  const renderSquares = () => {
    const squares = [];
    for (let y = 0; y < boardSize.h; y++) {
      for (let x = 0; x < boardSize.w; x++) {
        const isClickable = canMove(x, y);
        
        // 해당 칸에 기물이 있는지 확인
        const isPlayerHere = playerPos.x === x && playerPos.y === y;
        const enemyHere = enemies.find(e => e.x === x && e.y === y);
        const kingHere = enemyKings.find(k => k.x === x && k.y === y);
        
        // 이동 가능한 칸에 적이 있는지 확인 (can-capture 클래스용)
        const hasEnemy = enemyHere || kingHere;

        squares.push(
          <div 
            key={`${x}-${y}`} 
            className={`cell ${(x + y) % 2 === 0 ? 'light' : 'dark'} 
                       ${isClickable ? 'highlight' : ''} 
                       ${isClickable && hasEnemy ? 'can-capture' : ''}`}
            onClick={() => movePlayer(x, y)}
          >
            {/* 플레이어 렌더링 */}
            {isPlayerHere && (
              <img 
                src={`/assets/W_${playerType}.png`} 
                className="piece player" 
                alt="player" 
              />
            )}

            {/* 일반 적 렌더링 */}
            {enemyHere && (
              <img 
                src={`/assets/B_${enemyHere.type}.png`} 
                className="piece" 
                alt="enemy" 
              />
            )}

            {/* 적 왕 렌더링 */}
            {kingHere && (
              <img 
                src="/assets/B_King.png" 
                className="piece" 
                alt="king" 
              />
            )}
          </div>
        );
      }
    }
    return squares;
  };

  return (
    <div className="board-container">
      <div 
        id="board" 
        className="board-wrapper" 
        style={{ 
          display: 'grid',
          gridTemplateColumns: `repeat(${boardSize.w}, 1fr)`,
          width: `${boardSize.w * 85}px`, 
          // 높이는 비율에 맞게 자동 조절되거나 명시 가능
          height: `${boardSize.h * 85}px` 
        }}
      >
        {renderSquares()}
      </div>
    </div>
  );
}

export default Board;