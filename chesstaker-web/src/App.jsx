import { useState, useEffect, useCallback } from 'react';
import Board from './components/Board';
import Inventory from './components/Inventory';
import './App.css';
import { STAGE_DATA } from './data/stages';
// 통합된 로직들 import
import { checkBaseMove, isPathBlocked, getEnemyAttackSquares } from './utils/chessLogic';
import { findMinTurns } from './utils/bfs';

function App() {
  const getStageData = (num) => STAGE_DATA[num] || STAGE_DATA[1];
  
    const [boardSize, setBoardSize] = useState({ 
    w: getStageData(1).width || 8, 
    h: getStageData(1).height || 8 
  });

  // --- 1. 상태 관리 ---
  const [stage, setStage] = useState(1);
  const [turn, setTurn] = useState(0); 
  const [maxTurn, setMaxTurn] = useState(null);
  const [playerPos, setPlayerPos] = useState(() => getStageData(1).playerStart || { x: 0, y: 7 });
  const [playerType, setPlayerType] = useState('King');
  const [inventory, setInventory] = useState([]);
  const [usingItemIdx, setUsingItemIdx] = useState(null);
  const [enemies, setEnemies] = useState(() => getStageData(1).enemies);
  const [enemyKing, setEnemyKing] = useState(() => getStageData(1).enemyKing);
  const [minTurns, setMinTurns] = useState("계산중...");

  // --- 2. 스테이지 로드 함수 ---
  const loadStage = useCallback((stageNum) => {
    const data = getStageData(stageNum);
    if (!data) return;

    setStage(stageNum);
    setPlayerPos(data.playerStart || { x: 0, y: 7 });
    setPlayerType('King');
    setInventory([]);
    setUsingItemIdx(null);
    setEnemies(data.enemies);
    setEnemyKing(data.enemyKing);
    setMinTurns("계산중...");
    setMaxTurn(null);
    setBoardSize({ w: data.width || 8, h: data.height || 8 });

    // BFS 비동기 실행
    setTimeout(() => {
      const best = findMinTurns(
        data.playerStart || { x: 0, y: 7 }, 
        data.enemyKing, 
        data.enemies, 
        data.bfsSearchLimit || 25,
        { w: data.width || 8, h: data.height || 8 }
      );
      
      const isPossible = best !== Infinity;
      setMinTurns(isPossible ? best : "불가능");

      const margin = data.margin !== undefined ? data.margin : 3;
      const finalMax = isPossible ? best + margin : (data.bfsSearchLimit || 10);

      setMaxTurn(finalMax);
      setTurn(finalMax);
    }, 100);
  }, []);

  // 초기 마운트 시 실행
  useEffect(() => {
    loadStage(1);
  }, [loadStage]);

  // --- 3. 이동 규칙 판단 (App 전용) ---
  const canMove = useCallback((tx, ty) => {
    const dx = tx - playerPos.x;
    const dy = ty - playerPos.y;

    // 1. 기본 이동 규칙
    if (!checkBaseMove(playerType, dx, dy)) return false;
    // 2. 경로 장애물
    if (isPathBlocked(playerPos.x, playerPos.y, tx, ty, playerType, enemies, enemyKing)) return false;

    const isEnemyOccupied = enemies.some(e => e.x === tx && e.y === ty) || (enemyKing?.x === tx && enemyKing?.y === ty);
    // 3. 포획 시에는 위험 구역 무시, 빈 칸 이동 시에만 위험 구역 체크
    if (!isEnemyOccupied) {
      const dangerZone = getEnemyAttackSquares(enemies, playerPos, enemyKing);
      if (dangerZone.has(`${tx},${ty}`)) return false;
    }

    return true;
  }, [playerPos, playerType, enemies, enemyKing]);

  // --- 4. 조작 핸들러 ---
  const movePlayer = (x, y) => {
    if (canMove(x, y)) {
      if (turn <= 0) {
        alert("턴을 모두 소모했습니다!");
        loadStage(stage);
        return;
      }

      const nextTurn = turn - 1;
      
      // 기물 사용 시 소모
      if (usingItemIdx !== null) {
        const nextInv = [...inventory];
        nextInv.splice(usingItemIdx, 1);
        setInventory(nextInv);
        setUsingItemIdx(null);
        setPlayerType('King');
      }

      setPlayerPos({ x, y });
      setTurn(nextTurn);

      // 적 포획
      const eIdx = enemies.findIndex(e => e.x === x && e.y === y);
      if (eIdx !== -1) {
        if (inventory.length < 3) setInventory(prev => [...prev, enemies[eIdx].type]);
        setEnemies(prev => prev.filter((_, i) => i !== eIdx));
      }

      // 승리 체크
      if (enemyKing && x === enemyKing.x && y === enemyKing.y) {
        const used = maxTurn - nextTurn;
        setTimeout(() => {
          if (used === minTurns) alert(`✨ PERFECT! (${used}턴)`);
          else alert(`Stage ${stage} Clear! (${used}/${minTurns}턴)`);
          
          STAGE_DATA[stage + 1] ? loadStage(stage + 1) : loadStage(1);
        }, 100);
      }
    }
  };

  const handleTransform = useCallback((t, i) => { setPlayerType(t); setUsingItemIdx(i); }, []);
  const handleReset = useCallback(() => { setPlayerType('King'); setUsingItemIdx(null); }, []);

  // 단축키
  useEffect(() => {
    const down = (e) => {
      if (['1','2','3'].includes(e.key)) {
        const i = parseInt(e.key)-1; 
        if (inventory[i]) handleTransform(inventory[i], i);
      }
      if (e.key === '0' || e.key === 'Escape') handleReset();
      if (e.key.toLowerCase() === 'r') loadStage(stage);
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [inventory, handleTransform, handleReset, stage, loadStage]);

  return (
    <div className="game-container">
      <header className="game-header"><h1>MyProject</h1></header>
      <div className="game-layout">
        <aside className="left-panel">
          <div className="info-box"><p className="label">STAGE</p><p className="value">{stage}</p></div>
          <div className="info-box"><p className="label">GOAL</p><p className="value" style={{color:'#f1c40f'}}>{minTurns}</p></div>
          <div className="info-box"><p className="label">LIMIT</p><p className="value" style={{color:'#e74c3c'}}>{maxTurn || "..."}</p></div>
          <div className="info-box highlight"><p className="label">USED</p><p className="value">{maxTurn ? maxTurn - turn : 0}</p></div>
          <button className="full-reset-btn" onClick={() => loadStage(stage)}>RESET (R)</button>
        </aside>

        <main className="center-panel">
          <Board 
          boardSize={boardSize} 
          playerPos={playerPos} 
          playerType={playerType} 
          enemies={enemies} 
          enemyKing={enemyKing} 
          canMove={canMove} 
          movePlayer={movePlayer} 
          />
        </main>

        <aside className="right-panel">
          <h2 className="panel-title">INVENTORY</h2>
          <Inventory inventory={inventory} usingItemIdx={usingItemIdx} onTransform={handleTransform} onReset={handleReset} />
        </aside>
      </div>
    </div>
  );
}

export default App;