import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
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
  const [enemies, setEnemies] = useState([]); // 일반 적들 (배열)
  const [enemyKings, setEnemyKings] = useState([]); // 적 왕들 (배열)
  const [minTurns, setMinTurns] = useState("계산중...");
  const [boardSize, setBoardSize] = useState({ w: 8, h: 8 });
  const [stageInfo, setStageInfo] = useState({ title: '', difficulty: 0 });

  const loadStage = useCallback(async (stageNum) => {
    const { data, error } = await supabase.from('stages').select('*').eq('id', stageNum).single();
    if (error || !data) return;

    const { config, title, difficulty } = data;
    
    // 데이터 보정: 단일 객체로 들어올 경우를 대비해 배열로 변환
    const kings = Array.isArray(config.enemyKing) ? config.enemyKing : [config.enemyKing];
    const normalEnemies = Array.isArray(config.enemies) ? config.enemies : [];

    setStage(stageNum);
    setStageInfo({ title, difficulty });
    setBoardSize({ w: config.width || 8, h: config.height || 8 });
    setPlayerPos(config.playerStart);
    setPlayerType('King');
    setInventory([]);
    setUsingItemIdx(null);
    setEnemies(normalEnemies);
    setEnemyKings(kings);

    // BFS 계산 (모든 왕을 잡는 최단거리 계산은 복잡하므로 첫 번째 왕 기준 혹은 단순화)
    setTimeout(() => {
      const best = findMinTurns(config.playerStart, kings[0], normalEnemies, 25, { w: config.width, h: config.height });
      const isPossible = best !== Infinity;
      setMinTurns(isPossible ? best : "불가능");
      const margin = config.margin ?? 3;
      const finalMax = isPossible ? best + margin : 15;
      setMaxTurn(finalMax);
      setTurn(finalMax);
    }, 100);
  }, []);

  const canMove = useCallback((tx, ty) => {
    const dx = tx - playerPos.x;
    const dy = ty - playerPos.y;
    if (!checkBaseMove(playerType, dx, dy)) return false;
    
    // 경로 차단 확인 (모든 적 기물 포함)
    const allBlockers = [...enemies, ...enemyKings];
    if (isPathBlocked(playerPos.x, playerPos.y, tx, ty, playerType, allBlockers)) return false;

    // 공격 범위 확인 (위험 지역)
    const danger = getEnemyAttackSquares(enemies, playerPos, enemyKings, boardSize);
    if (danger.has(`${tx},${ty}`)) {
        // 단, 적을 잡으러 가는 이동인 경우는 허용할지 여부 결정 (체스 규칙상 왕은 공격받는 곳으로 못 가지만 게임적 허용)
        const isCapturing = allBlockers.some(e => e.x === tx && e.y === ty);
        if (!isCapturing) return false;
    }
    return true;
  }, [playerPos, playerType, enemies, enemyKings, boardSize]);

  const movePlayer = useCallback((x, y) => {
    if (!canMove(x, y)) return { status: "INVALID" };
    if (turn <= 0) return { status: "LOSE" };

    const nextTurn = turn - 1;
    setTurn(nextTurn);
    setPlayerPos({ x, y });

    // 변신 해제 로직
    if (usingItemIdx !== null) {
      const nextInv = [...inventory];
      nextInv.splice(usingItemIdx, 1);
      setInventory(nextInv);
      setUsingItemIdx(null);
      setPlayerType('King');
    }

    // 1. 일반 적 처치 및 아이템 획득
    const enemyIdx = enemies.findIndex(e => e.x === x && e.y === y);
    if (enemyIdx !== -1) {
      if (inventory.length < 3) {
        setInventory(prev => [...prev, enemies[enemyIdx].type]);
      }
      setEnemies(prev => prev.filter((_, i) => i !== enemyIdx));
    }

    // 2. 적 왕 처치 확인
    const nextKings = enemyKings.filter(k => !(k.x === x && k.y === y));
    setEnemyKings(nextKings);

    // 3. 승리 조건: 모든 왕 제거
    if (nextKings.length === 0) {
      const saveClear = async () => {
        await supabase.from('cleared_stages').upsert({ stage_id: stage, user_id: 'guest' });
      };
      saveClear();
      return { status: "WIN", currentStage: stage };
    }

    if (nextTurn <= 0) return { status: "LOSE" };
    return { status: "MOVE" };
  }, [canMove, turn, inventory, usingItemIdx, enemies, enemyKings, stage]);

  const handleTransform = (t, i) => { setPlayerType(t); setUsingItemIdx(i); };
  const handleReset = () => { setPlayerType('King'); setUsingItemIdx(null); };

  return {
    state: { stage, turn, maxTurn, playerPos, playerType, inventory, usingItemIdx, enemies, enemyKings, minTurns, boardSize, stageInfo },
    actions: { loadStage, movePlayer, canMove, handleTransform, handleReset }
  };
}