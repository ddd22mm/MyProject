import React from 'react';
import '../styles/Inventory.css'; // CSS 파일 임포트 확인!

function Inventory({ inventory, usingItemIdx, onTransform, onReset }) {
  return (
    <aside className="right-panel">
      <h2 className="panel-title">INVENTORY</h2>
      <div className="inventory-grid">
        {[0, 1, 2].map((i) => {
          const item = inventory[i];
          return (
            <div 
              key={i} 
              // 클래스명이 CSS와 정확히 일치해야 박스가 그려집니다.
              className={`slot ${item ? 'has-item' : ''} ${usingItemIdx === i ? 'active' : ''}`}
              onClick={() => item && onTransform(item, i)}
            >
              {/* 아이템이 없으면 숫자만, 있으면 이미지만 표시 */}
              {!item ? (
                <span className="slot-num">{i + 1}</span>
              ) : (
                <img src={`/assets/W_${item}.png`} className="item-img" alt={item} />
              )}
            </div>
          );
        })}
      </div>
      <button className="reset-btn" onClick={onReset}>
        킹으로 복귀 (0)
      </button>
    </aside>
  );
}

export default Inventory;