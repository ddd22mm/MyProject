import { useState, useCallback } from 'react';
import { STAGE_DATA } from '../data/stages';
// 이 함수들을 내부에서 직접 사용합니다.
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

  // 1. 훅 내부로 canMove 로직 완전히 이동
  const canMove = useCallback((tx, ty) => {
    const dx = tx - playerPos.x;
    const dy = ty - playerPos.y;

    // 여기서 import한 함수들을 사용합니다! (에러 해결)
    if (!checkBaseMove(playerType, dx, dy)) return false;
    if (isPathBlocked(playerPos.x, playerPos.y, tx, ty, playerType, enemies, enemyKing)) return false;

    const isOccupied = enemies.some(e => e.x === tx && e.y === ty) || (enemyKing?.x === tx && enemyKing?.y === ty);
    if (!isOccupied) {
      const danger = getEnemyAttackSquares(enemies, playerPos, enemyKing, boardSize);
      if (danger.has(`${tx},${ty}`)) return false;
    }
    return true;
  }, [playerPos, playerType, enemies, enemyKing, boardSize]);

  // 2. movePlayer 수정 (외부에서 canMove를 받을 필요 없음)
  const movePlayer = useCallback((x, y) => {
    if (canMove(x, y)) {
      if (turn <= 0) {
        alert("턴 종료!");
        // loadStage(stage); // 리셋 로직은 App에서 결정하게 하거나 여기서 호출
        return "LOSE";
      }
      
      const nextTurn = turn - 1;
      
      // 아이템 사용 중이었다면 소모
      if (usingItemIdx !== null) {
        const nextInv = [...inventory];
        nextInv.splice(usingItemIdx, 1);
        setInventory(nextInv);
        setUsingItemIdx(null);
        setPlayerType('King');
      }

      setPlayerPos({ x, y });
      setTurn(nextTurn);

      // 적 포획 로직
      const eIdx = enemies.findIndex(e => e.x === x && e.y === y);
      if (eIdx !== -1) {
        const capturedType = enemies[eIdx].type;
        if (inventory.length < 3) {
          setInventory(prev => [...prev, capturedType]);
        }
        setEnemies(prev => prev.filter((_, i) => i !== eIdx));
      }

      // 승리 조건
      if (enemyKing && x === enemyKing.x && y === enemyKing.y) {
        return "WIN";
      }
    }
    return "MOVE";
  }, [canMove, turn, usingItemIdx, inventory, enemies, enemyKing]);

  // 스테이지 로드 (기존과 동일)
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

    setTimeout(() => {
      const best = findMinTurns(data.playerStart, data.enemyKing, data.enemies, data.bfsSearchLimit || 25, { w: data.width || 8, h: data.height || 8 });
      const isPossible = best !== Infinity;
      setMinTurns(isPossible ? best : "불가능");
      const margin = data.margin !== undefined ? data.margin : 3;
      const finalMax = isPossible ? best + margin : (data.bfsSearchLimit || 10);
      setMaxTurn(finalMax);
      setTurn(finalMax);
    }, 100);
  }, []);

  const handleTransform = useCallback((t, i) => { setPlayerType(t); setUsingItemIdx(i); }, []);
  const handleReset = useCallback(() => { setPlayerType('King'); setUsingItemIdx(null); }, []);

  return {
    state: { stage, turn, maxTurn, playerPos, playerType, inventory, usingItemIdx, enemies, enemyKing, minTurns, boardSize },
    actions: { loadStage, movePlayer, canMove, handleTransform, handleReset }
  };
}