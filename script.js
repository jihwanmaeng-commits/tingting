
const canvas = document.getElementById("display");
const ctx = canvas.getContext("2d");

// LED 설정
const spacing = 9;
const radius = 3;

// 정사각형 설정
const squareSize = 160;

// 전광판 정중앙에서 시작
let squareX = (canvas.width - squareSize) / 2;
let squareY = (canvas.height - squareSize) / 2;

// 정사각형 색깔
let squareColor = "#ff3030";

// 기본 이동 속도
const baseSpeedX = 3;
const baseSpeedY = 3;

let speedX = baseSpeedX;
let speedY = baseSpeedY;

// 게임 실행 상태
let isRunning = false;

// 무작위 방향 설정
function setRandomDirection() {
    const angle = Math.random() * Math.PI * 2;
    const multiplier = 1 + boostCount;

    speedX = Math.cos(angle) * baseSpeedX * multiplier;
    speedY = Math.sin(angle) * baseSpeedY * multiplier;
}

// 충돌 횟수
let hitCount = 0;

// 전광판 반전 상태
let isInverted = false;

// 모서리 충돌 기록
let cornerRecords = [];

const recordList = document.getElementById("record-list");

// 기록 화면 갱신
function updateRecords() {
    if (cornerRecords.length === 0) {
        recordList.textContent = "아직 기록이 없습니다.";
    } else {
        recordList.textContent = cornerRecords
            .map(record => record.toString().padStart(3, "0"))
            .join("  ·  ");
    }
}

// 버튼 상태 갱신
function updateControls() {
    const startResetButton = document.getElementById("start-reset-button");

    startResetButton.textContent = isRunning ? "RESET" : "START";

    document.getElementById("boost-button").disabled = !isRunning;
    document.getElementById("direction-button").disabled = !isRunning;
}

// 부스트 설정
const boostCells = document.querySelectorAll(".boost-cell");

let boostCount = 0;
let boostTimers = [];

// 숫자 모양 (5열 x 7행)
// 모든 숫자를 한 칸 두께의 픽셀 선으로 표현
const digitPatterns = [
    // 0
    ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],

    // 1
    ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],

    // 2
    ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],

    // 3
    ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],

    // 4
    ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],

    // 5
    ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],

    // 6
    ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],

    // 7
    ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],

    // 8
    ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],

    // 9
    ["01110", "10001", "10001", "01111", "00001", "00001", "01110"]
];

// 무작위 색깔 만들기
function changeColor() {
    const hue = Math.floor(Math.random() * 360);
    squareColor = `hsl(${hue}, 100%, 50%)`;
}

// 부스트 게이지 그리기
function updateBoostMeter() {
    boostCells.forEach((cell, index) => {
        if (index < boostCount) {
            cell.classList.add("active");
        } else {
            cell.classList.remove("active");
        }
    });
}

// 부스트 단계에 따른 속도 조절
function updateSpeed() {
    const multiplier = 1 + boostCount;
    const currentAngle = Math.atan2(speedY, speedX);

    speedX = Math.cos(currentAngle) * baseSpeedX * multiplier;
    speedY = Math.sin(currentAngle) * baseSpeedY * multiplier;
}

// 숫자에 해당하는 LED인지 확인

function isNumberLED(x, y) {
    // 충돌이 한 번도 없으면 숫자를 표시하지 않음
    if (hitCount === 0) {
        return false;
    }

    const margin = spacing * 2;

    const numberWidth = squareSize - margin * 2;
    const numberHeight = squareSize - margin * 2;

    const startX = squareX + margin;
    const startY = squareY + margin;

    if (
        x < startX ||
        x >= startX + numberWidth ||
        y < startY ||
        y >= startY + numberHeight
    ) {
        return false;
    }

    const gridX = Math.floor(
        (x - startX) / (numberWidth / 11)
    );

    const gridY = Math.floor(
        (y - startY) / (numberHeight / 7)
    );

    const number = String(hitCount).padStart(2, "0");

    const digitIndex = Math.floor(gridX / 6);
    const digitColumn = gridX % 6;

    if (digitIndex > 1 || digitColumn === 5) {
        return false;
    }

    const digit = Number(number[digitIndex]);

    return digitPatterns[digit][gridY][digitColumn] === "1";
}


// LED 전광판 그리기
function drawLED() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let y = 6; y < canvas.height; y += spacing) {
        for (let x = 6; x < canvas.width; x += spacing) {

            const isInside =
                x >= squareX &&
                x <= squareX + squareSize &&
                y >= squareY &&
                y <= squareY + squareSize;

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);

            const isLit = isInside && !isNumberLED(x, y);

            if (isInverted) {
                if (isLit) {
                    ctx.fillStyle = "#080808";
                } else {
                    ctx.fillStyle = squareColor;
                }
            } else {
                if (isInside) {
                    if (isNumberLED(x, y)) {
                        ctx.fillStyle = "#080808";
                    } else {
                        ctx.fillStyle = squareColor;
                    }
                } else {
                    ctx.fillStyle = "#242424";
                }
            }

            ctx.fill();
        }
    }
}

// START 기능
function startGame() {
    if (isRunning) {
        return;
    }

    isRunning = true;
    updateControls();

    animate();
}

// 전체 초기화
function resetGame() {
    isRunning = false;

    // 정사각형을 전광판 정중앙으로 이동
    squareX = (canvas.width - squareSize) / 2;
    squareY = (canvas.height - squareSize) / 2;

    squareColor = "#ff3030";
    hitCount = 0;
    isInverted = false;

    // 모서리 충돌 기록 초기화
    cornerRecords = [];
    updateRecords();

    // 모든 부스트 타이머 초기화
    boostTimers.forEach(timer => {
        clearTimeout(timer);
    });

    boostTimers = [];
    boostCount = 0;

    updateBoostMeter();

    // 무작위 출발 방향 설정
    setRandomDirection();

    updateControls();
    drawLED();
}

// START / RESET 통합 버튼
function toggleStartReset() {
    if (isRunning) {
        resetGame();
    } else {
        startGame();
    }
}

// 부스트 기능
function activateBoost() {
    if (!isRunning || boostCount >= 10) {
        return;
    }

    boostCount++;

    updateBoostMeter();
    updateSpeed();

    // 5초 후 부스트 한 칸 만료
    const timer = setTimeout(function() {
        boostCount--;

        updateBoostMeter();
        updateSpeed();

        boostTimers = boostTimers.filter(
            existingTimer => existingTimer !== timer
        );

    }, 5000);

    boostTimers.push(timer);
}

// 방향 전환 기능
function changeDirection() {
    if (!isRunning) {
        return;
    }

    setRandomDirection();
}

// 정사각형 움직이기
function animate() {
    if (!isRunning) {
        return;
    }

    squareX += speedX;
    squareY += speedY;

    let hitHorizontal = false;
    let hitVertical = false;

    // 오른쪽 벽
    if (squareX + squareSize >= canvas.width) {
        squareX = canvas.width - squareSize;
        speedX = -speedX;
        hitHorizontal = true;
    }

    // 왼쪽 벽
    if (squareX <= 0) {
        squareX = 0;
        speedX = -speedX;
        hitHorizontal = true;
    }

    // 아래쪽 벽
    if (squareY + squareSize >= canvas.height) {
        squareY = canvas.height - squareSize;
        speedY = -speedY;
        hitVertical = true;
    }

    // 위쪽 벽
    if (squareY <= 0) {
        squareY = 0;
        speedY = -speedY;
        hitVertical = true;
    }

    // 벽에 부딪혔을 때
    if (hitHorizontal || hitVertical) {
        hitCount++;
        changeColor();

        // 모서리 충돌
        if (hitHorizontal && hitVertical) {
            isInverted = !isInverted;

            cornerRecords.push(hitCount);
            updateRecords();
        }

        // 전체 충돌 100회 도달
        if (hitCount >= 100) {
            const cornerCount = cornerRecords.length;

            alert(
                "100회 충돌 완료!\n\n" +
                "전체 충돌 횟수: " + hitCount + "회\n" +
                "모서리 충돌 횟수: " + cornerCount + "회\n\n" +
                "처음부터 다시 시작합니다!"
            );

            resetGame();
            return;
        }
    }

    drawLED();

    requestAnimationFrame(animate);
}

// 버튼 연결
document.getElementById("start-reset-button")
    .addEventListener("click", toggleStartReset);

document.getElementById("boost-button")
    .addEventListener("click", activateBoost);

document.getElementById("direction-button")
    .addEventListener("click", changeDirection);

// 최초 실행
setRandomDirection();
updateRecords();
updateBoostMeter();
updateControls();
drawLED();
