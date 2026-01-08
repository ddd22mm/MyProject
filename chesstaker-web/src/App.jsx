import { useState, useEffect, useCallback } from 'react';
import MainMenu from './components/MainMenu';
import Board from './components/Board';
import Inventory from './components/Inventory';
import { useChessGame } from './hooks/useChessGame';
import { getEnemyAttackSquares, checkBaseMove, isPathBlocked } from './utils/chessLogic';
import { STAGE_DATA } from './data/stages';
import './styles/App.css'; 
import './styles/MainMenu.css'; 
import './styles/Board.css';
import './styles/Inventory.css';

function App() {
  const [gameState, setGameState] = useState('MENU');
  const { state, actions } = useChessGame();

  // 이동 가능 여부 판단 (UI 피드백용)
  const canMove = useCallback((tx, ty) => {
    const { playerPos, playerType, enemies, enemyKing, boardSize } = state;
    if (!checkBaseMove(playerType, tx - playerPos.x, ty - playerPos.y)) return false;
    if (isPathBlocked(playerPos.x, playerPos.y, tx, ty, playerType, enemies, enemyKing)) return false;
    
    const isOccupied = enemies.some(e => e.x === tx && e.y === ty) || (enemyKing?.x === tx && enemyKing?.y === ty);
    if (!isOccupied) {
      const danger = getEnemyAttackSquares(enemies, playerPos, enemyKing, boardSize);
      if (danger.has(`${tx},${ty}`)) return false;
    }
    return true;
  }, [state]);

  // 이동 처리 함수
  const handleMove = (x, y) => {
  const result = actions.movePlayer(x, y);

  if (result.status === "WIN") {
    const nextStage = result.currentStage + 1;
    setTimeout(() => {
      if (STAGE_DATA[nextStage]) {
        alert(`Stage 클리어! 다음 단계로 이동합니다.`);
        actions.loadStage(nextStage);
      } else {
        alert("축하합니다! 모든 스테이지를 클리어하셨습니다.");
        setGameState('MENU'); // 마지막 스테이지면 메뉴로
      }
    }, 150);
  } else if (result.status === "LOSE") {
    alert("턴을 모두 소모했습니다!");
    actions.loadStage(state.stage);
  }
};
  // 1. 단축키 로직 수정 (아이템 사용이 안 되던 주범)
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const down = (e) => {
      if (['1', '2', '3'].includes(e.key)) {
        const i = parseInt(e.key) - 1;
        if (state.inventory[i]) {
          actions.handleTransform(state.inventory[i], i); // 훅의 함수 사용
        }
      }
      if (e.key === '0' || e.key === 'Escape') {
        actions.handleReset(); // 훅의 함수 사용
      }
      if (e.key.toLowerCase() === 'r') {
        actions.loadStage(state.stage);
      }
    };

    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [gameState, state.inventory, state.stage, actions]);


  return (
    <div className="game-container">
      {gameState === 'MENU' ? (
        <MainMenu onStartLevel={(num) => { actions.loadStage(num); setGameState('PLAYING'); }} />
      ) : (
        <div className="game-layout">
          <button className="back-to-menu-btn" onClick={() => setGameState('MENU')}>목록으로</button>
          
          <aside className="left-panel">
            <div className="info-box"><p className="label">STAGE</p><p className="value">{state.stage}</p></div>
            <div className="info-box"><p className="label">GOAL</p><p className="value">{state.minTurns}</p></div>
            <div className="info-box"><p className="label">LIMIT</p><p className="value">{state.maxTurn}</p></div>
            <div className="info-box highlight"><p className="label">USED</p><p className="value">{state.maxTurn - state.turn}</p></div>
            <button className="full-reset-btn" onClick={() => actions.loadStage(state.stage)}>RESET (R)</button>
          </aside>

          <main className="center-panel">
            <h2 className="stage-title">{STAGE_DATA[state.stage]?.title}</h2> 
            <span className="stage-level">Lv.{STAGE_DATA[state.stage]?.difficulty}</span>
            <Board {...state} canMove={canMove} movePlayer={handleMove} />
          </main>

          <aside className="right-panel">
            <Inventory 
              inventory={state.inventory} 
              usingItemIdx={state.usingItemIdx} 
              onTransform={(t, i) => { actions.setPlayerType(t); actions.setUsingItemIdx(i); }} 
              onReset={() => { actions.setPlayerType('King'); actions.setUsingItemIdx(null); }}
            />
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;