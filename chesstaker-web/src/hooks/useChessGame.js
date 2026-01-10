import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { checkBaseMove, isPathBlocked, getEnemyAttackSquares } from '../utils/chessLogic';
import { findMinTurns } from '../utils/bfs';

export function useChessGame() {
  const [state, setState] = useState({
    stage: 1,
    turn: 0,
    maxTurn: 0,
    playerPos: { x: 0, y: 0 },
    playerType: 'King',
    inventory: [],
    usingItemIdx: null, // 인벤토리 선택 상태
    enemies: [],
    enemyKings: [],
    neutrals: [],
    boardSize: { w: 8, h: 8 },
    stageInfo: null,
    minTurns: "계산중..."
  });

  const loadStage = useCallback(async (stageNum) => {
    const { data, error } = await supabase.from('stages').select('*').eq('id', stageNum).single();
    if (error || !data) return;
    const { config, title, difficulty } = data;

    const kings = Array.isArray(config.enemyKing) ? config.enemyKing : [config.enemyKing];
    const enemies = config.enemies || [];
    const neutrals = config.neutrals || [];

    setState(prev => ({
      ...prev,
      stage: stageNum,
      stageInfo: { title, difficulty },
      boardSize: { w: config.width, h: config.height },
      playerPos: config.playerStart,
      enemies,
      enemyKings: kings,
      neutrals,
      playerType: 'King',
      inventory: [],
      usingItemIdx: null, // 초기화 필수
      turn: 0,
      maxTurn: 0
    }));

    setTimeout(() => {
      const best = findMinTurns(config.playerStart, kings[0], enemies, 25, 
                   { w: config.width, h: config.height }, neutrals);
      const finalMax = best !== Infinity ? best + (config.margin || 3) : 15;
      setState(prev => ({ ...prev, minTurns: best, turn: finalMax, maxTurn: finalMax }));
    }, 100);
  }, []);

  // 인벤토리 변신 기능 (이게 빠졌거나 setState 연동이 안 됐을 겁니다)
  const handleTransform = useCallback((type, idx) => {
    setState(prev => ({ ...prev, playerType: type, usingItemIdx: idx }));
  }, []);

  const handleReset = useCallback(() => {
    setState(prev => ({ ...prev, playerType: 'King', usingItemIdx: null }));
  }, []);

  const canMove = useCallback((tx, ty) => {
    const { playerPos, playerType, enemies, enemyKings, neutrals, boardSize } = state;
    const dx = tx - playerPos.x;
    const dy = ty - playerPos.y;
    if (!checkBaseMove(playerType, dx, dy)) return false;

    const allBlockers = [...enemies, ...enemyKings, ...neutrals];
    if (isPathBlocked(playerPos.x, playerPos.y, tx, ty, playerType, allBlockers)) return false;
    
    if (neutrals.some(n => n.x === tx && n.y === ty)) return false;

    const danger = getEnemyAttackSquares(enemies, playerPos, enemyKings, boardSize, neutrals);
    if (danger.has(`${tx},${ty}`)) {
      if (![...enemies, ...enemyKings].some(e => e.x === tx && e.y === ty)) return false;
    }
    return true;
  }, [state]);

  const movePlayer = useCallback((x, y) => {
    if (!canMove(x, y)) return { status: "INVALID" };
    const { turn, enemies, enemyKings, inventory, stage, usingItemIdx } = state;
    if (turn <= 0) return { status: "LOSE" };

    const nextKings = enemyKings.filter(k => !(k.x === x && k.y === y));
    const capturedEnemy = enemies.find(e => e.x === x && e.y === y);
    const nextEnemies = enemies.filter(e => !(e.x === x && e.y === y));
    
    // 아이템 획득 로직
    const nextInv = capturedEnemy && inventory.length < 3 ? [...inventory, capturedEnemy.type] : inventory;

    // 변신 상태에서 이동했다면 소모 및 초기화
    let finalInv = nextInv;
    if (usingItemIdx !== null) {
      finalInv = nextInv.filter((_, i) => i !== usingItemIdx);
    }

    setState(prev => ({
      ...prev,
      playerPos: { x, y },
      turn: turn - 1,
      enemies: nextEnemies,
      enemyKings: nextKings,
      inventory: finalInv,
      playerType: 'King', // 이동 후 킹으로 복구
      usingItemIdx: null
    }));

    if (nextKings.length === 0) {
      supabase.from('cleared_stages').upsert({ stage_id: stage, user_id: 'guest' });
      return { status: "WIN", currentStage: stage };
    }
    return { status: "MOVE" };
  }, [canMove, state]);

  return { 
    state, 
    actions: { loadStage, movePlayer, canMove, handleTransform, handleReset } 
  };
}