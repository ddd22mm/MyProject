function Cell({ isDark, isHighlight, isCapture, onClick, children }) {
  return (
    <div 
      className={`cell ${isDark ? 'dark' : 'light'} 
        ${isHighlight ? 'highlight' : ''} 
        ${isCapture ? 'can-capture' : ''}`} // can-capture 클래스 추가
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export default Cell;