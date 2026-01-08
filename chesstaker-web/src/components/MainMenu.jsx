import React from 'react';
import { STAGE_DATA } from '../data/stages';

function MainMenu({ onStartLevel }) {
  return (
    <div className="menu-wrapper">
      <header className="menu-header">
        <h1>CHESS TAKER</h1>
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
            {Object.keys(STAGE_DATA).map((num, idx) => (
              <tr 
                key={num} 
                onClick={() => onStartLevel(Number(num))} 
                className="boj-row"
              >
                <td className="boj-id">{1000 + idx}</td>
                <td className="boj-title">
                  Stage {num}: {STAGE_DATA[num].title || '새로운 퍼즐'}
                </td>
                <td className="boj-status">미해결</td>
                <td className="boj-tier silver">Silver V</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MainMenu;