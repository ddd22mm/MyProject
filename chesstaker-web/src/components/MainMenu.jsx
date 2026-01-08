import React from 'react';
import { STAGE_DATA } from '../data/stages';
import '../styles/MainMenu.css';

function MainMenu({ onStartLevel }) {
  // 클리어 기록 가져오기
  const clearedStages = JSON.parse(localStorage.getItem('chess_cleared') || '[]');

  return (
    <div className="menu-wrapper">
      <header className="menu-header">
        <h1>Myproject</h1>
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
            {Object.keys(STAGE_DATA).map((num, idx) => {
              const stageNum = Number(num);
              const isCleared = clearedStages.includes(stageNum);
              const stageInfo = STAGE_DATA[num];

              return (
                <tr key={num} onClick={() => onStartLevel(stageNum)} className="boj-row">
                  <td className="boj-id">{1000 + idx}</td>
                  <td className="boj-title">{stageInfo.title}</td>
                  <td className="boj-status">
                    {/* 성공/미해결 표시 */}
                    {isCleared ? (
                      <span className="status-success">성공</span>
                    ) : (
                      <span className="status-pending">미해결</span>
                    )}
                  </td>
                  <td className="boj-difficulty">
                    Lv.{stageInfo.difficulty || 1}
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