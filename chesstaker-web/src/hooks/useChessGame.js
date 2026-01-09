import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase'; // DB 연결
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

  // DB에서 스테이지 로드
  const loadStage = useCallback(async (stageNum) => {
    // 404 방지: 여기서 기존 STAGE_DATA 참조를 완전히 제거했습니다.
    const { data: stageData, error } = await supabase
      .from('stages') // 테이블 이름 확인 필수!
      .select('*')
      .eq('id', stageNum)
      .single();

    if (error || !stageData) {
      console.error("DB 로드 실패:", error);
      return;
    }

    const { config } = stageData;
    
    // 상태 업데이트
    setStage(stageNum);
    setBoardSize({ w: config.width || 8, h: config.height || 8 });
    setPlayerPos(config.playerStart);
    setPlayerType('King');
    setInventory([]);
    setUsingItemIdx(null);
    setEnemies(config.enemies || []);
    setEnemyKing(config.enemyKing);
    setMinTurns("계산중...");

    // BFS 계산
    setTimeout(() => {
      const best = findMinTurns(
        config.playerStart, 
        config.enemyKing, 
        config.enemies || [], 
        config.bfsSearchLimit || 25, 
        { w: config.width || 8, h: config.height || 8 }
      );
      
      const isPossible = best !== Infinity;
      setMinTurns(isPossible ? best : "불가능");
      const margin = config.margin !== undefined ? config.margin : 3;
      const finalMax = isPossible ? best + margin : 15;
      setMaxTurn(finalMax);
      setTurn(finalMax);
    }, 100);
  }, []);

  // 이동 로직 (기존과 동일)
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

  const movePlayer = useCallback((x, y) => {
    if (!canMove(x, y)) return { status: "INVALID" };
    if (turn <= 0) return { status: "LOSE" };

    const nextTurn = turn - 1;
    if (usingItemIdx !== null) {
      const nextInv = [...inventory];
      nextInv.splice(usingItemIdx, 1);
      setInventory(nextInv);
      setUsingItemIdx(null);
      setPlayerType('King');
    }

    setPlayerPos({ x, y });
    setTurn(nextTurn);

    const eIdx = enemies.findIndex(e => e.x === x && e.y === y);
    if (eIdx !== -1) {
      if (inventory.length < 3) setInventory(prev => [...prev, enemies[eIdx].type]);
      setEnemies(prev => prev.filter((_, i) => i !== eIdx));
    }

    if (enemyKing && x === enemyKing.x && y === enemyKing.y) {
      // DB 승리 기록 저장 로직
      const saveClear = async () => {
        await supabase.from('cleared_stages').upsert({ stage_id: stage, user_id: 'guest' });
      };
      saveClear();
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