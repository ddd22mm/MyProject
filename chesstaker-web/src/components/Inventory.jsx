import React from 'react';

function Inventory({ inventory, usingItemIdx, onTransform, onReset }) {
  return (
    <div className="inventory">
      {[0, 1, 2].map(i => {
        const itemType = inventory[i];
        const isActive = usingItemIdx === i;

        return (
          <div 
            key={i} 
            className={`slot ${itemType ? 'has-item' : ''} ${isActive ? 'active' : ''}`}
            onClick={() => {
              if (itemType) onTransform(itemType, i);
            }}
          >
            {itemType ? (
              <img src={`/assets/W_${itemType}.png`} alt={itemType} className="item-img" />
            ) : (
              <span className="slot-num">{i + 1}</span>
            )}
          </div>
        );
      })}
      
      {/* 변신 취소 버튼: 변신 중일 때만 더 잘 보이게 스타일링 가능 */}
      <button 
        onClick={onReset} 
        className={`reset-btn ${usingItemIdx !== null ? 'can-cancel' : ''}`}
      >
        킹으로 복귀 (0)
      </button>
    </div>
  );
}

export default Inventory;