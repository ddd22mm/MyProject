import { useState, useEffect, useCallback } from 'react';
import Board from './components/Board';
import Inventory from './components/Inventory';
import './App.css';
import { STAGE_DATA } from './data/stages';
import { checkBaseMove, isPathBlocked, getStepDirections } from './utils/chessLogic';
import { findMinTurns } from './utils/bfs';

function App() {
  // --- 1. 초기 데이터 헬퍼 함수 ---
  const getStageData = (num) => STAGE_DATA[num] || STAGE_DATA[1];

  // --- 2. 상태 관리 (useState 지연 초기화 활용) ---
  const [stage, setStage] = useState(1);
  const [turn, setTurn] = useState(() => getStageData(1).turns);
  const [playerPos, setPlayerPos] = useState(() => getStageData(1).playerStart || { x: 0, y: 7 });
  const [playerType, setPlayerType] = useState('King');
  const [inventory, setInventory] = useState([]);
  const [usingItemIdx, setUsingItemIdx] = useState(null);
  const [enemies, setEnemies] = useState(() => getStageData(1).enemies);
  const [enemyKing, setEnemyKing] = useState(() => getStageData(1).enemyKing);
  const [minTurns, setMinTurns] = useState("계산중...");

  // --- 3. 스테이지 로드 함수 (스테이지 클리어 시에만 호출) ---
  const loadStage = useCallback((stageNum) => {
    const data = getStageData(stageNum);
    
    setStage(stageNum);
    setTurn(data.turns);
    setPlayerPos(data.playerStart || { x: 0, y: 7 });
    setPlayerType('King');
    setInventory([]);
    setUsingItemIdx(null);
    setEnemies(data.enemies);
    setEnemyKing(data.enemyKing);
    setMinTurns("계산중...");

    // 스테이지 변경 시 BFS 계산
    setTimeout(() => {
      const best = findMinTurns(
        data.playerStart || { x: 0, y: 7 }, 
        data.enemyKing, 
        data.enemies, 
        data.turns
      );
      setMinTurns(best === Infinity ? "불가능" : best);
    }, 100);
  }, []);

  // 초기 마운트 시 1스테이지의 BFS만 계산
  useEffect(() => {
    const data = getStageData(1);
    // 비동기 처리를 통해 Cascading Render 에러를 방지합니다.
    const timer = setTimeout(() => {
      const best = findMinTurns(
        data.playerStart || { x: 0, y: 7 }, 
        data.enemyKing, 
        data.enemies, 
        data.turns
      );
      setMinTurns(best === Infinity ? "불가능" : best);
   }, 0); // 0ms 지연이지만 태스크 큐로 넘어가므로 렌더링 충돌을 피합니다
   return () => clearTimeout(timer); // 언마운트 시 타이머 정리
}, []);

  // --- 4. 체스 로직 ---
  const getEnemyAttackSquares = useCallback(() => {
    let attackSquares = [];
    enemies.forEach(enemy => {
      const { x, y, type } = enemy;
      if (type === 'Knight') {
        const moves = [
          {dx:1,dy:2},{dx:2,dy:1},{dx:-1,dy:2},{dx:-2,dy:1},
          {dx:1,dy:-2},{dx:2,dy:-1},{dx:-1,dy:-2},{dx:-2,dy:-1}
        ];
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
            const hitSomething = (playerPos.x === nx && playerPos.y === ny) || 
                                 enemies.some(e => e !== enemy && e.x === nx && e.y === ny) ||
                                 (enemyKing?.x === nx && enemyKing?.y === ny);
            if (hitSomething) break;
          }
        });
      }
    });
    return attackSquares;
  }, [enemies, playerPos, enemyKing]);

  const canMove = useCallback((tx, ty) => {
    const dx = tx - playerPos.x;
    const dy = ty - playerPos.y;

    if (!checkBaseMove(playerType, dx, dy)) return false;
    if (isPathBlocked(playerPos.x, playerPos.y, tx, ty, playerType, enemies, enemyKing)) return false;

    const isEnemyOccupied = enemies.some(e => e.x === tx && e.y === ty) || (enemyKing?.x === tx && enemyKing?.y === ty);
    if (isEnemyOccupied) return true; 

    const isDangerZone = getEnemyAttackSquares().some(s => s.x === tx && s.y === ty);
    return !isDangerZone;
  }, [playerPos, playerType, enemies, enemyKing, getEnemyAttackSquares]);

  // --- 5. 핸들러 ---
  const handleTransform = useCallback((t, i) => { setPlayerType(t); setUsingItemIdx(i); }, []);
  const handleReset = useCallback(() => { setPlayerType('King'); setUsingItemIdx(null); }, []);

  const movePlayer = (x, y) => {
    if (canMove(x, y)) {
      if (turn <= 0) {
        alert("모든 턴을 소모했습니다!");
        loadStage(stage);
        return;
      }

      if (usingItemIdx !== null) {
        const nextInv = [...inventory];
        nextInv.splice(usingItemIdx, 1);
        setInventory(nextInv);
        setUsingItemIdx(null);
        setPlayerType('King');
      }

      setPlayerPos({ x, y });
      setTurn(prev => prev - 1);

      const eIdx = enemies.findIndex(e => e.x === x && e.y === y);
      if (eIdx !== -1) {
        if (inventory.length < 3) setInventory(prev => [...prev, enemies[eIdx].type]);
        setEnemies(prev => prev.filter((_, i) => i !== eIdx));
      }

      if (enemyKing && x === enemyKing.x && y === enemyKing.y) {
        const usedTurns = STAGE_DATA[stage].turns - (turn - 1);
        setTimeout(() => {
          if (usedTurns === minTurns) {
            alert(`✨ PERFECT! ✨\n최단 경로(${minTurns}턴) 클리어!`);
          } else {
            alert(`Stage ${stage} Clear!\n소모: ${usedTurns}턴 (최적: ${minTurns}턴)`);
          }
          STAGE_DATA[stage + 1] ? loadStage(stage + 1) : (alert("정복 완료!"), loadStage(1));
        }, 100);
      }
    }
  };

  useEffect(() => {
    const down = (e) => {
      if (['1','2','3'].includes(e.key)) {
        const i = parseInt(e.key)-1; 
        if (inventory[i]) handleTransform(inventory[i], i);
      }
      if (e.key === '0' || e.key === 'Escape') handleReset();
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [inventory, handleTransform, handleReset]);

  return (
    <div className="game-container">
      <header className="game-header"><h1>CHESS TAKER</h1></header>
      <div className="game-layout">
        <aside className="left-panel">
          <div className="info-box">
            <p className="label">STAGE</p>
            <p className="value">{stage}</p>
          </div>
          <div className="info-box">
            <p className="label">GOAL</p>
            <p className="value" style={{color:'#f1c40f'}}>{minTurns}</p>
          </div>
          <div className="info-box highlight">
            <p className="label">USED</p>
            <p className="value">{getStageData(stage).turns - turn}</p>
          </div>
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