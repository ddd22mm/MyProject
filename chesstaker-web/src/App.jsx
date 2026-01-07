import { useState, useEffect, useCallback } from 'react';
import Board from './components/Board';
import Inventory from './components/Inventory';
import './App.css';
import { STAGE_DATA } from './data/stages';
import { checkBaseMove, getStepDirections } from './utils/chessLogic';

function App() {
  // --- 1. 상태 관리 (초기값을 STAGE_DATA[1]에서 직접 주입하여 useEffect 의존성 제거) ---
  const [stage, setStage] = useState(1);
  const [turn, setTurn] = useState(STAGE_DATA[1].turns);
  const [playerPos, setPlayerPos] = useState(STAGE_DATA[1].playerStart || { x: 0, y: 7 });
  const [playerType, setPlayerType] = useState('King');
  const [inventory, setInventory] = useState([]);
  const [usingItemIdx, setUsingItemIdx] = useState(null);
  const [enemies, setEnemies] = useState(STAGE_DATA[1].enemies);
  const [enemyKing, setEnemyKing] = useState(STAGE_DATA[1].enemyKing);

  // --- 2. 스테이지 로드 함수 (이벤트 핸들러에서 직접 호출용) ---
  const loadStage = useCallback((stageNum) => {
    const data = STAGE_DATA[stageNum];
    if (!data) return;

    setPlayerPos(data.playerStart || { x: 0, y: 7 });
    setPlayerType('King');
    setInventory([]);
    setUsingItemIdx(null);
    setEnemies(data.enemies);
    setEnemyKing(data.enemyKing);
    setTurn(data.turns);
    setStage(stageNum);
  }, []);

  // --- 3. 체스 로직 (useCallback 최적화) ---
  const getEnemyAttackSquares = useCallback(() => {
    let attackSquares = [];
    enemies.forEach(enemy => {
      const { x, y, type } = enemy;
      if (type === 'Knight') {
        const moves = [{dx:1,dy:2},{dx:2,dy:1},{dx:-1,dy:2},{dx:-2,dy:1},{dx:1,dy:-2},{dx:2,dy:-1},{dx:-1,dy:-2},{dx:-2,dy:-1}];
        moves.forEach(m => {
          const nx = x + m.dx, ny = y + m.dy;
          if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) attackSquares.push({x: nx, y: ny});
        });
      } else {
        getStepDirections(type).forEach(d => {
          for (let i = 1; i < 8; i++) {
            const nx = x + d.dx * i, ny = y + d.dy * i;
            if (nx < 0 || nx >= 8 || ny < 0 || ny >= 8) break;
            attackSquares.push({x: nx, y: ny});
            const isHit = (playerPos.x === nx && playerPos.y === ny) || 
                          enemies.some(e => e !== enemy && e.x === nx && e.y === ny) ||
                          (enemyKing?.x === nx && enemyKing?.y === ny);
            if (isHit) break;
          }
        });
      }
    });
    return attackSquares;
  }, [enemies, playerPos, enemyKing]);

  const isPathBlocked = useCallback((targetX, targetY) => {
    if (playerType === 'Knight') return false;
    const dx = targetX - playerPos.x;
    const dy = targetY - playerPos.y;
    const stepX = dx === 0 ? 0 : dx / Math.abs(dx);
    const stepY = dy === 0 ? 0 : dy / Math.abs(dy);

    let curX = playerPos.x + stepX;
    let curY = playerPos.y + stepY;
    while (curX !== targetX || curY !== targetY) {
      if (enemies.some(e => e.x === curX && e.y === curY) || (enemyKing?.x === curX && enemyKing?.y === curY)) return true;
      curX += stepX; curY += stepY;
    }
    return false;
  }, [playerPos, playerType, enemies, enemyKing]);

  const canMove = useCallback((x, y) => {
    const dx = x - playerPos.x;
    const dy = y - playerPos.y;
    if (!checkBaseMove(playerType, dx, dy)) return false;
    if (isPathBlocked(x, y)) return false;

    const isEnemyOccupied = enemies.some(e => e.x === x && e.y === y) || (enemyKing?.x === x && enemyKing?.y === y);
    if (isEnemyOccupied) return true; 

    return !getEnemyAttackSquares().some(s => s.x === x && s.y === y);
  }, [playerPos, playerType, isPathBlocked, getEnemyAttackSquares, enemies, enemyKing]);

  // --- 4. 핸들러 (Handlers) ---
  const handleTransform = useCallback((type, idx) => {
    setPlayerType(type);
    setUsingItemIdx(idx);
  }, []);

  const handleReset = useCallback(() => {
    setPlayerType('King');
    setUsingItemIdx(null);
  }, []);

  const movePlayer = (x, y) => {
    if (canMove(x, y)) {
      if (turn <= 0) {
        alert("Turn Over!");
        loadStage(stage); // 현재 스테이지 리셋
        return;
      }

      if (usingItemIdx !== null) {
        const newInv = [...inventory];
        newInv.splice(usingItemIdx, 1);
        setInventory(newInv);
        setUsingItemIdx(null);
        setPlayerType('King');
      }

      setPlayerPos({ x, y });
      setTurn(prev => prev - 1);

      const enemyIdx = enemies.findIndex(e => e.x === x && e.y === y);
      if (enemyIdx !== -1) {
        if (inventory.length < 3) setInventory(prev => [...prev, enemies[enemyIdx].type]);
        setEnemies(prev => prev.filter((_, i) => i !== enemyIdx));
      }

      if (enemyKing && x === enemyKing.x && y === enemyKing.y) {
        setTimeout(() => {
          alert(`Stage ${stage} Clear!`);
          const nextS = stage + 1;
          if (STAGE_DATA[nextS]) {
            loadStage(nextS); // setStage가 포함된 loadStage 호출
          } else {
            alert("All Clear!");
            loadStage(1);
          }
        }, 100);
      }
    }
  };

  // --- 5. 키보드 이벤트 (의존성 최소화) ---
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['1', '2', '3'].includes(e.key)) {
        const idx = parseInt(e.key) - 1;
        if (inventory[idx]) handleTransform(inventory[idx], idx);
      }
      if (e.key === '0' || e.key === 'Escape') handleReset();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inventory, handleTransform, handleReset]);

  // --- 6. 렌더링 ---
  return (
    <div className="game-container">
      <header className="game-header"><h1>CHESS TAKER</h1></header>
      <div className="game-layout">
        <aside className="left-panel">
          <div className="info-box"><p className="label">STAGE</p><p className="value">{stage}</p></div>
          <div className="info-box highlight"><p className="label">TURN</p><p className="value">{turn}</p></div>
          <button className="full-reset-btn" onClick={() => loadStage(stage)}>RESET</button>
        </aside>

        <main className="center-panel">
          <Board 
            playerPos={playerPos} playerType={playerType} 
            enemies={enemies} enemyKing={enemyKing} 
            canMove={canMove} movePlayer={movePlayer} 
          />
        </main>

        <aside className="right-panel">
          <h2 className="panel-title">INVENTORY</h2>
          <Inventory 
            inventory={inventory} usingItemIdx={usingItemIdx}
            onTransform={handleTransform} onReset={handleReset} 
          />
        </aside>
      </div>
    </div>
  );
}

export default App;