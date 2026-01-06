import { useState, useEffect } from 'react';
import Board from './components/Board';
import Inventory from './components/Inventory';
import './App.css';

const INITIAL_PLAYER_POS = { x: 0, y: 7 };
const INITIAL_ENEMIES = [
  { type: 'Knight', x: 4, y: 4 },
  { type: 'Rook', x: 2, y: 2 }
];
const INITIAL_ENEMY_KING = { x: 7, y: 0 };

const STAGE_DATA = {
  1: { turns: 10, enemies: [{ type: 'Knight', x: 4, y: 4 }, { type: 'Rook', x: 2, y: 2 }], enemyKing: { x: 7, y: 0 } },
  2: { turns: 15, enemies: [{ type: 'Rook', x: 2, y: 2 }, { type: 'Knight', x: 5, y: 5 }], enemyKing: { x: 7, y: 0 } },
  // 스테이지를 계속 추가할 수 있습니다.
};

function App() {
  const [stage, setStage] = useState(1);
  const [turn, setTurn] = useState(STAGE_DATA[1].turns); // 초기 턴 설정
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 7 });
  const [playerType, setPlayerType] = useState('King');
  const [inventory, setInventory] = useState([]);
  const [usingItemIdx, setUsingItemIdx] = useState(null); // 사용 중인 슬롯 번호
  const [enemies, setEnemies] = useState([
    { type: 'Knight', x: 4, y: 4 },
    { type: 'Rook', x: 2, y: 2 }
  ]);
  const [enemyKing, setEnemyKing] = useState({ x: 7, y: 0 });

  const getEnemyAttackSquares = () => {
    let attackSquares = [];

    enemies.forEach(enemy => {
      const { x, y, type } = enemy;
    
      if (type === 'Knight') {
        const knightMoves = [
          {dx: 1, dy: 2}, {dx: 2, dy: 1}, {dx: -1, dy: 2}, {dx: -2, dy: 1},
          {dx: 1, dy: -2}, {dx: 2, dy: -1}, {dx: -1, dy: -2}, {dx: -2, dy: -1}
        ];
        knightMoves.forEach(m => {
          const nx = x + m.dx, ny = y + m.dy;
          if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) attackSquares.push({x: nx, y: ny});
        });
      } 
      else if (type === 'Rook') {
        const directions = [{dx: 1, dy: 0}, {dx: -1, dy: 0}, {dx: 0, dy: 1}, {dx: 0, dy: -1}];
        directions.forEach(d => {
        for (let i = 1; i < 8; i++) {
          const nx = x + d.dx * i, ny = y + d.dy * i;
          if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
              attackSquares.push({x: nx, y: ny});
          } else break;
         }
       });
      }
    });

    return attackSquares;
  };

  const canMove = (x, y) => {
    const dx = Math.abs(x - playerPos.x);
   const dy = Math.abs(y - playerPos.y);
  
    // 1. 기본 이동 규칙 체크
    let moveAllowed = false;
    if (playerType === 'King') moveAllowed = dx <= 1 && dy <= 1 && (dx !== 0 || dy !== 0);
    if (playerType === 'Knight') moveAllowed = (dx === 1 && dy === 2) || (dx === 2 && dy === 1);
    if (playerType === 'Rook') moveAllowed = (dx === 0 || dy === 0) && (dx !== 0 || dy !== 0);

    if (!moveAllowed) return false;

    // 2. 위험 구역 체크
    const dangerZones = getEnemyAttackSquares();
    const isDanger = dangerZones.some(square => square.x === x && square.y === y);

    // 3. 적이 있는 칸인지 확인 (적을 잡는 것은 위험 구역이어도 허용)
    const isEnemyOccupied = enemies.some(e => e.x === x && e.y === y) || (enemyKing?.x === x && enemyKing?.y === y);

   // 위험 구역이 아니거나, 적을 잡으러 가는 상황일 때만 이동 가능
    return !isDanger || isEnemyOccupied;
  };

  // 2. 변신 실행 (아이템 클릭 시)
  const handleTransform = (type, idx) => {
    setPlayerType(type);
    setUsingItemIdx(idx);
  };

  // 3. 변신 취소 (King 복귀)
  const handleReset = () => {
    setPlayerType('King');
    setUsingItemIdx(null);
  };

  // 4. 이동 및 아이템 소모/포획 로직
  const movePlayer = (x, y) => {
    if (canMove(x, y)) {
      if (turn <= 0) {
        alert("턴을 모두 소모했습니다!");
        return;
      }

      // 변신 중이었다면 해당 아이템 소모
      if (usingItemIdx !== null) {
        const newInv = [...inventory];
        newInv.splice(usingItemIdx, 1);
        setInventory(newInv);
        setUsingItemIdx(null);
        setPlayerType('King'); // 이동 후 다시 킹으로
      }

      setPlayerPos({ x, y });
      setTurn(prev => prev - 1);
      // 적 포획
      const enemyIdx = enemies.findIndex(e => e.x === x && e.y === y);
      if (enemyIdx !== -1) {
        if (inventory.length < 3) {
          setInventory(prev => [...prev, enemies[enemyIdx].type]);
        }
        setEnemies(prev => prev.filter((_, i) => i !== enemyIdx));
      }

      // 흑킹 포획
      if (enemyKing && x === enemyKing.x && y === enemyKing.y) {
        setTimeout(() => {
          alert("Checkmate!");
          setEnemyKing(null);
        }, 50);
      }
    }
  };

  // 마우스 클릭 시 실행될 리셋 함수
  const handleGameReset = () => {
    const currentStageInfo = STAGE_DATA[stage]; // 현재 스테이지 정보 가져오기

    // 1. 위치 및 기물 초기화
    setPlayerPos({ x: 0, y: 7 });
    setPlayerType('King');
    setInventory([]);
    setUsingItemIdx(null);
    
    // 2. 적 초기화
    setEnemies(currentStageInfo.enemies);
    setEnemyKing(currentStageInfo.enemyKing);

    // 3. ★ 핵심: 턴 수 다시 복구 ★
    setTurn(currentStageInfo.turns);

    console.log(`${stage} 스테이지가 리셋되었습니다. 남은 턴: ${currentStageInfo.turns}`);
  };
  

  // 키보드 단축키 처리
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1, 2, 3 키로 아이템 사용
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = parseInt(e.key) - 1; // 키값(1~3)을 인덱스(0~2)로 변환
      if (inventory[idx]) {
        handleTransform(inventory[idx], idx);
      }
    }
    
    // 0이나 ESC 키로 변신 취소(King 복귀)
    if (e.key === '0' || e.key === 'Escape') {
      handleReset();
    }
  };

  // 이벤트 리스너 등록
  window.addEventListener('keydown', handleKeyDown);
  
  // 컴포넌트가 사라질 때 리스너 제거 (메모리 누수 방지)
  return () => {
    window.removeEventListener('keydown', handleKeyDown);
  };
}, [inventory]);



  return (
    <div className="game-container">
      {/* 1. 왼쪽 상단 고정 표지 */}
      <header className="game-header">
        <h1>Chesstaker</h1>
      </header>

      <div className="game-layout">
        {/* 2. 왼쪽 패널: 정보 및 컨트롤 */}
        <aside className="left-panel">
          <div className="info-box">
            <p className="label">STAGE</p>
            <p className="value">{stage}</p>
          </div>
          <div className="info-box highlight">
            <p className="label">TURN</p>
            <p className="value">{turn}</p>
          </div>
          <button className="full-reset-btn" onClick={handleGameReset}>
            RESET
          </button>
        </aside>

        {/* 3. 가운데: 보드 */}
        <main className="center-panel">
          <Board 
            playerPos={playerPos} 
            playerType={playerType} 
            enemies={enemies} 
            enemyKing={enemyKing} 
            canMove={canMove} 
            movePlayer={movePlayer} 
          />
        </main>

        {/* 4. 오른쪽: 인벤토리 */}
        <aside className="right-panel">
          <h2 className="panel-title">INVENTORY</h2>
          <Inventory 
            inventory={inventory} 
            usingItemIdx={usingItemIdx}
            onTransform={handleTransform} 
            onReset={handleReset} 
          />
        </aside>
      </div>
    </div>
  );
}
export default App;