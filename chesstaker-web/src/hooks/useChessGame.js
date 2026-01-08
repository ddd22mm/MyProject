import { useState, useCallback } from 'react';
import { STAGE_DATA } from '../data/stages';
import { checkBaseMove, isPathBlocked, getEnemyAttackSquares } from '../utils/chessLogic';
import { findMinTurns } from '../utils/bfs';

export function useChessGame() {
  const [stage, setStage] = useState(1);
  const [turn, setTurn] = useState(0);
  const [maxTurn, setMaxTurn] = useState(null);
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 7 });
  const [playerType, setPlayerType] = useState('King');
  const [inventory, setInventory] = useState([]);
  const [usingItemIdx, setUsingItemIdx] = useState(null);
  const [enemies, setEnemies] = useState([]);
  const [enemyKing, setEnemyKing] = useState(null);
  const [minTurns, setMinTurns] = useState("계산중...");
  const [boardSize, setBoardSize] = useState({ w: 8, h: 8 });

  // 1. 스테이지 로드 로직
  const loadStage = useCallback((stageNum) => {
    const data = STAGE_DATA[stageNum] || STAGE_DATA[1];
    setStage(stageNum);
    setBoardSize({ w: data.width || 8, h: data.height || 8 });
    setPlayerPos(data.playerStart || { x: 0, y: 7 });
    setPlayerType('King');
    setInventory([]);
    setUsingItemIdx(null);
    setEnemies(data.enemies);
    setEnemyKing(data.enemyKing);
    setMinTurns("계산중...");
    setMaxTurn(null);

    // 최단 거리 계산 (BFS)
    setTimeout(() => {
      const best = findMinTurns(
        data.playerStart, 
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

  // 2. 이동 가능 여부 판단
  const canMove = useCallback((tx, ty) => {
    const dx = tx - playerPos.x;
    const dy = ty - playerPos.y;

    if (!checkBaseMove(playerType, dx, dy)) return false;
    if (isPathBlocked(playerPos.x, playerPos.y, tx, ty, playerType, enemies, enemyKing)) return false;

    const isOccupied = enemies.some(e => e.x === tx && e.y === ty) || (enemyKing?.x === tx && enemyKing?.y === ty);
    if (!isOccupied) {
      const danger = getEnemyAttackSquares(enemies, playerPos, enemyKing, boardSize);
      if (danger.has(`${tx},${ty}`)) return false;
    }
    return true;
  }, [playerPos, playerType, enemies, enemyKing, boardSize]);

  // 3. 플레이어 이동 및 승리 판정 (핵심 수정)
  const movePlayer = useCallback((x, y) => {
    if (!canMove(x, y)) return { status: "INVALID" };
    if (turn <= 0) return { status: "LOSE" };

    const nextTurn = turn - 1;
    
    // 아이템 사용 처리
    if (usingItemIdx !== null) {
      const nextInv = [...inventory];
      nextInv.splice(usingItemIdx, 1);
      setInventory(nextInv);
      setUsingItemIdx(null);
      setPlayerType('King');
    }

    setPlayerPos({ x, y });
    setTurn(nextTurn);

    // 적 포획 처리
    const eIdx = enemies.findIndex(e => e.x === x && e.y === y);
    if (eIdx !== -1) {
      const capturedType = enemies[eIdx].type;
      if (inventory.length < 3) {
        setInventory(prev => [...prev, capturedType]);
      }
      setEnemies(prev => prev.filter((_, i) => i !== eIdx));
    }

    // ★ 승리 조건 체크 ★
    if (enemyKing && x === enemyKing.x && y === enemyKing.y) {
      // 로컬 스토리지에 클리어 기록 저장 (백준 리스트용)
      const cleared = JSON.parse(localStorage.getItem('chess_cleared') || '[]');
      if (!cleared.includes(stage)) {
        localStorage.setItem('chess_cleared', JSON.stringify([...cleared, stage]));
      }
      return { status: "WIN", currentStage: stage };
    }

    return { status: "MOVE" };
  }, [canMove, turn, usingItemIdx, inventory, enemies, enemyKing, stage]);

  const handleTransform = useCallback((t, i) => { setPlayerType(t); setUsingItemIdx(i); }, []);
  const handleReset = useCallback(() => { setPlayerType('King'); setUsingItemIdx(null); }, []);

  return {
    state: { stage, turn, maxTurn, playerPos, playerType, inventory, usingItemIdx, enemies, enemyKing, minTurns, boardSize },
    actions: { loadStage, movePlayer, canMove, handleTransform, handleReset }
  };
}