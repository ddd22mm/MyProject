import React, { useState, useEffect } from 'react';
import '../styles/MainMenu.css';
import { supabase } from '../lib/supabase';

function MainMenu({ onStartLevel }) {
  const [stages, setStages] = useState([]); // 전체 스테이지 목록
  const [clearedIds, setClearedIds] = useState([]); // 클리어한 스테이지 ID들

  useEffect(() => {
    async function fetchData() {
      // 1. 전체 스테이지 목록 가져오기
      const { data: stageData, error: stageError } = await supabase
        .from('stages')
        .select('id, title, difficulty')
        .order('id', { ascending: true });

      // 2. 클리어 기록 가져오기
      const { data: clearData, error: clearError } = await supabase
        .from('cleared_stages')
        .select('stage_id');

      if (!stageError && stageData) setStages(stageData);
      if (!clearError && clearData) setClearedIds(clearData.map(c => c.stage_id));
    }
    fetchData();
  }, []);

  return (
    <div className="menu-wrapper">
      <header className="menu-header">
        <h1>MyProject</h1>
        <div className="menu-nav">문제 | 기록 | 설정</div>
      </header>
      
      <div className="boj-list-container">
        <table className="boj-table">
          <thead>
            <tr>
              <th>번호</th>
              <th>스테이지 제목</th>
              <th>상태</th>
              <th>난이도</th>
            </tr>
          </thead>
          <tbody>
            {/* STAGE_DATA 대신 DB에서 가져온 stages 배열을 사용합니다 */}
            {stages.map((stageInfo, idx) => {
              const isCleared = clearedIds.includes(stageInfo.id);

              return (
                <tr key={stageInfo.id} onClick={() => onStartLevel(stageInfo.id)} className="boj-row">
                  <td className="boj-id">{1000 + idx}</td>
                  <td className="boj-title">{stageInfo.title}</td>
                  <td className="boj-status">
                    {isCleared ? (
                      <span className="status-success">성공</span>
                    ) : (
                      <span className="status-pending">미해결</span>
                    )}
                  </td>
                  <td className="boj-difficulty">
                    Lv.{stageInfo.difficulty}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MainMenu;