const boardElement = document.getElementById('board');

// 게임 상태 데이터 업데이트
// 1. 레벨 데이터 (흑킹 위치를 명시적으로 고정)
const currentLevel = {
    width: 8,
    height: 8,
    enemyKing: { x: 7, y: 0 }, // 여기 좌표가 null이 아닌지 확인!
    enemies: [
        { type: 'Knight', x: 4, y: 4 },
        { type: 'Rook', x: 2, y: 2 }
    ]
};

// 2. 게임 리셋 함수 (킹이 사라졌을 때 호출용)
function resetGame() {
    playerPos = { x: 0, y: 7 };
    playerType = 'King';
    inventory = [];
    // 흑킹 데이터 복구
    currentLevel.enemyKing = { x: 7, y: 0 }; 
    // 적들 다시 배치
    currentLevel.enemies = [
        { type: 'Knight', x: 4, y: 4 },
        { type: 'Rook', x: 2, y: 2 }
    ];
    updateInventoryUI();
    createBoard();
}

let playerPos = { x: 0, y: 7 }; 
let inventory = []; // 획득한 아이템 저장 (최대 3개)

// 2. 이동 가능한지 확인하는 함수 (킹 규칙)
function canMove(newX, newY) {
    const dx = Math.abs(newX - playerPos.x);
    const dy = Math.abs(newY - playerPos.y);
    // 킹은 가로, 세로, 대각선 1칸씩 (제자리 클릭 제외)
    return dx <= 1 && dy <= 1 && (dx !== 0 || dy !== 0);
}

// 3. 플레이어 이동 처리
function movePlayer(newX, newY) {
    if (canMove(newX, newY)) {
        // 1. 상대 킹을 잡았는지 확인 (클리어 조건)
        if (currentLevel.enemyKing && newX === currentLevel.enemyKing.x && newY === currentLevel.enemyKing.y) {
            console.log("상대 킹을 잡았습니다! 클리어!");
            currentLevel.enemyKing = null; // 킹 제거
            alert("Level Clear!"); // 알림창
        }

        // 2. 일반 적(나이트, 룩 등)을 잡았는지 확인
        const enemyIndex = currentLevel.enemies.findIndex(e => e.x === newX && e.y === newY);

        if (enemyIndex !== -1) {
            const capturedEnemy = currentLevel.enemies[enemyIndex];
            
            // 아이템 획득 (최대 3개)
            if (inventory.length < 3) {
                inventory.push(capturedEnemy.type);
                updateInventoryUI();
            }

            // 적 제거
            currentLevel.enemies.splice(enemyIndex, 1);
        }

        // 이동이 끝난 후 다시 킹으로 강제 복귀 (1회성 이동)
        if (playerType !== 'King') {
            playerType = 'King';
        }

        // 플레이어 위치 업데이트 및 화면 갱신
        playerPos = { x: newX, y: newY };
        createBoard();
    }
}

// 변신 및 아이템 소모 함수
function transform(index) {
    if (inventory[index]) {
        // 1. 현재 플레이어 타입을 해당 기물로 변경
        playerType = inventory[index];
        console.log(`${playerType}(으)로 변신! (1회용)`);

        // 2. 인벤토리에서 해당 아이템 삭제 (소모)
        inventory.splice(index, 1);

        // 3. UI 및 화면 갱신
        updateInventoryUI();
        createBoard();
    }
}

// 키보드 이벤트 수정 (1, 2, 3번)
window.addEventListener('keydown', (e) => {
    if (e.key === '1' || e.key === '2' || e.key === '3') {
        const index = parseInt(e.key) - 1;
        transform(index); // 변신 함수 호출
    } else if (e.key === '0') {
        playerType = 'King'; // 킹으로 복귀 (킹은 무제한)
        createBoard();
    }
});

function updateInventoryUI() {
    for (let i = 1; i <= 3; i++) {
        const slot = document.getElementById(`slot-${i}`);
        slot.innerHTML = i;
        // 기존 이벤트 제거 (중복 방지)
        slot.onclick = null; 

        if (inventory[i - 1]) {
            const img = document.createElement('img');
            img.src = `assets/W_${inventory[i - 1]}.png`;
            img.style.width = "80%";
            slot.appendChild(img);
            
            // 마우스 클릭 시 변신 로직 연결
            slot.onclick = () => transform(i - 1);
            slot.style.cursor = "pointer";
        } else {
            slot.style.cursor = "default";
        }
    }
}

function updateInventoryUI() {
    for (let i = 1; i <= 3; i++) {
        const slot = document.getElementById(`slot-${i}`);
        slot.innerHTML = i; // 기본 숫자 표시

        if (inventory[i - 1]) {
            const img = document.createElement('img');
            // 아이템은 백색 기물 이미지로 표시 (기획 4-3번)
            img.src = `assets/W_${inventory[i - 1]}.png`; 
            img.style.width = "80%";
            slot.appendChild(img);
        }
    }
}
// 상태 변수 추가
let playerType = 'King'; // 기본은 킹

function createBoard() {
    boardElement.style.gridTemplateColumns = `repeat(${currentLevel.width}, 60px)`;
    boardElement.innerHTML = '';

    for (let y = 0; y < currentLevel.height; y++) {
        for (let x = 0; x < currentLevel.width; x++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.classList.add((x + y) % 2 === 0 ? 'light' : 'dark');
            
            // --- [1. 흑색 킹 그리기] ---
            if (currentLevel.enemyKing && x === currentLevel.enemyKing.x && y === currentLevel.enemyKing.y) {
                const img = document.createElement('img');
                img.src = 'assets/B_King.png'; // ⚠️ 파일명이 B_King.png 인지 다시 확인!
                img.classList.add('enemy-img');
                cell.appendChild(img);
            }

            // --- [2. 일반 적(나이트, 룩 등) 그리기] ---
            const enemy = currentLevel.enemies.find(e => e.x === x && e.y === y);
            if (enemy) {
                const img = document.createElement('img');
                img.src = `assets/B_${enemy.type}.png`;
                img.classList.add('enemy-img');
                cell.appendChild(img);
            }

            // --- [3. 플레이어(백색 기물) 그리기 - 겹치기 가능] ---
            if (x === playerPos.x && y === playerPos.y) {
                const img = document.createElement('img');
                img.src = `assets/W_${playerType}.png`;
                img.classList.add('player-img');
                cell.appendChild(img);
            }

            // 이동 하이라이트
            if (canMove(x, y)) {
                cell.classList.add('highlight');
            }

            cell.onclick = () => movePlayer(x, y);
            boardElement.appendChild(cell);
        }
    }
}

// 3. 기물별 이동 규칙 정의
const moveRules = {
    'King': (dx, dy) => dx <= 1 && dy <= 1,
    'Knight': (dx, dy) => (dx === 1 && dy === 2) || (dx === 2 && dy === 1),
    'Rook': (dx, dy) => dx === 0 || dy === 0,
    'Bishop': (dx, dy) => dx === dy,
    'Queen': (dx, dy) => dx === 0 || dy === 0 || dx === dy
};

function canMove(newX, newY) {
    const dx = Math.abs(newX - playerPos.x);
    const dy = Math.abs(newY - playerPos.y);
    if (dx === 0 && dy === 0) return false; // 제자리 금지

    // 현재 playerType에 맞는 룰 적용
    return moveRules[playerType](dx, dy);
}

// 4. 키보드 입력 이벤트 (1, 2, 3번 변신 / 0번 해제)
window.addEventListener('keydown', (e) => {
    if (e.key === '1' || e.key === '2' || e.key === '3') {
        const index = parseInt(e.key) - 1;
        if (inventory[index]) {
            playerType = inventory[index]; // 해당 기물로 변신
            console.log(`${playerType}(으)로 변신!`);
        }
    } else if (e.key === '0') {
        playerType = 'King'; // 킹으로 복귀
    }
    createBoard(); // 변신 후 이동 범위 갱신을 위해 다시 그리기
});
// 처음 실행 시 판 그리기
createBoard();