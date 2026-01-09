import { useState, useEffect } from 'react';
import MainMenu from './components/MainMenu';
import Board from './components/Board';
import Inventory from './components/Inventory';
import { useChessGame } from './hooks/useChessGame';
import { supabase } from './lib/supabase'; // DB 연결 추가
import './styles/App.css';
import './styles/Board.css';

function App() {
  const [gameState, setGameState] = useState('MENU');
  const [currentStageInfo, setCurrentStageInfo] = useState(null); // 현재 스테이지 DB 정보 저장
  const { state, actions } = useChessGame();

  // 스테이지 정보가 바뀔 때마다 DB에서 타이틀/난이도를 가져옴
  useEffect(() => {
    if (gameState === 'PLAYING') {
      const fetchStageDetail = async () => {
        const { data, error } = await supabase
          .from('stages')
          .select('title, difficulty')
          .eq('id', state.stage)
          .single();
        
        if (!error && data) {
          setCurrentStageInfo(data);
        }
      };
      fetchStageDetail();
    }
  }, [state.stage, gameState]);

  const handleMove = (x, y) => {
    const result = actions.movePlayer(x, y);
    if (result.status === "WIN") {
      const nextStage = result.currentStage + 1;
      setTimeout(async () => {
        // 다음 스테이지가 DB에 있는지 확인
        const { data } = await supabase
          .from('stages')
          .select('id')
          .eq('id', nextStage)
          .single();

        if (data) {
          alert(`Stage 해결! 다음 단계로 이동합니다.`);
          actions.loadStage(nextStage);
        } else {
          alert("모든 문제를 해결하셨습니다! 메인으로 돌아갑니다.");
          setGameState('MENU');
        }
      }, 150);
    } else if (result.status === "LOSE") {
      alert("턴을 모두 소모했습니다!");
      actions.loadStage(state.stage);
    }
  };

  // 키보드 이벤트 리스너
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const down = (e) => {
      if (['1','2','3'].includes(e.key)) {
        const i = parseInt(e.key) - 1;
        if (state.inventory[i]) actions.handleTransform(state.inventory[i], i);
      }
      if (e.key === '0' || e.key === 'Escape') actions.handleReset();
      if (e.key.toLowerCase() === 'r') actions.loadStage(state.stage);
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [gameState, state, actions]);

  return (
    <div className="game-container">
      {/* 왼쪽 상단 로고 클릭 시 메뉴로 이동 */}
      <div className="site-logo" onClick={() => setGameState('MENU')}>
        MyProject
      </div>

      {gameState === 'MENU' ? (
        <MainMenu onStartLevel={(n) => { actions.loadStage(n); setGameState('PLAYING'); }} />
      ) : (
        <div className="game-layout">
          <button className="back-to-menu-btn" onClick={() => setGameState('MENU')}>목록으로</button>
          
          <aside className="left-panel">
            <div className="info-box" style={{ minWidth: '100px', padding: '10px' }}>
              <p className="label">Level</p>
              <p className="value" style={{ fontSize: '1.8rem' }}>
                {currentStageInfo?.difficulty || '-'}
              </p>
            </div>
            <div className="info-box">
              <p className="label">GOAL</p>
              <p className="value" style={{color:'#f1c40f'}}>{state.minTurns}</p>
            </div>
            <div className="info-box">
              <p className="label">LIMIT</p>
              <p className="value" style={{color:'#e74c3c'}}>{state.maxTurn}</p>
            </div>
            <div className="info-box highlight">
              <p className="label">USED</p>
              <p className="value">{state.maxTurn - state.turn}</p>
            </div>
            <button className="full-reset-btn" onClick={() => actions.loadStage(state.stage)}>RESET (R)</button>
          </aside>

          <main className="center-panel">
            <div className="stage-header">
              <h2 className="stage-title">{currentStageInfo?.title || "Loading..."}</h2>
            </div>
            <Board {...state} canMove={actions.canMove} movePlayer={handleMove} />
          </main>

          <aside className="right-panel">
            <Inventory 
              inventory={state.inventory} 
              usingItemIdx={state.usingItemIdx} 
              onTransform={actions.handleTransform} 
              onReset={actions.handleReset} 
            />
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;