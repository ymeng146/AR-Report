console.log("AR Script Loaded");
const model = document.querySelector("#glassesModel");

let dragging = false;
let lastX = 0;
let lastY = 0;

let rotationX = 0;
let rotationY = 0;
let currentScale = 0.3;
let lastDistance = 0;

// 旋轉模型
function rotateModel(dx, dy) {

    if (modelLocked) return;

    console.log("Rotating", dx, dy);

    rotationY += dx * 0.5;
    rotationX += dy * 0.5;

    model.setAttribute("rotation", {
        x: rotationX,
        y: rotationY,
        z: 0
    });
}

// 縮放模型
function zoomModel(factor) {

    if (modelLocked) return;

    currentScale *= factor;

    currentScale = Math.max(
        0.1,
        Math.min(5, currentScale)
    );

    model.setAttribute("scale", {
        x: currentScale,
        y: currentScale,
        z: currentScale
    });
}

// 電腦：滑鼠拖曳
window.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;

    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
});

window.addEventListener("mousemove", (e) => {
    if (!dragging) return;

    rotateModel(
        e.clientX - lastX,
        e.clientY - lastY
    );

    lastX = e.clientX;
    lastY = e.clientY;
});

window.addEventListener("mouseup", () => {
    dragging = false;
});

window.addEventListener("blur", () => {
    dragging = false;
});

// 電腦：滾輪縮放
window.addEventListener("wheel", (e) => {
    if (modelLocked) return;
    e.preventDefault();

    zoomModel(e.deltaY < 0 ? 1.1 : 0.9);

}, { passive: false });

// 手機：計算雙指距離
function getDistance(touches) {
    return Math.hypot(
        touches[0].clientX - touches[1].clientX,
        touches[0].clientY - touches[1].clientY
    );
}

// 手機：觸控開始
window.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) {
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
    }

    if (e.touches.length === 2) {
        lastDistance = getDistance(e.touches);
    }
});

// 手機：旋轉與縮放
window.addEventListener("touchmove", (e) => {
    if (modelLocked) return;
    e.preventDefault();

    if (e.touches.length === 1) {
        const x = e.touches[0].clientX;
        const y = e.touches[0].clientY;

        rotateModel(x - lastX, y - lastY);

        lastX = x;
        lastY = y;
    }

    if (e.touches.length === 2) {
        const distance = getDistance(e.touches);

        if (lastDistance > 0) {
            zoomModel(distance / lastDistance);
        }

        lastDistance = distance;
    }

}, { passive: false });

window.addEventListener("touchend", (e) => {
    lastDistance = 0;

    if (e.touches.length === 1) {
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
    }
});
// ===== 模型鎖定功能 =====

const arScene = document.querySelector("a-scene");

const imageTarget = document.querySelector(
    "[mindar-image-target]"
);

const lockButton = document.querySelector("#lockButton");
const unlockButton = document.querySelector("#unlockButton");
const viewerPanel = document.querySelector("#viewerPanel");

let targetDetected = false;
let modelLocked = false;

// 成功辨識簡報

imageTarget.addEventListener("targetFound", () => {

    targetDetected = true;

    lockButton.disabled = false;
    lockButton.textContent = "鎖定模型";

});

// 失去簡報追蹤

imageTarget.addEventListener("targetLost", () => {

    targetDetected = false;

    lockButton.disabled = true;
    lockButton.textContent = "請先掃描簡報";

});

// 鎖定模型

lockButton.addEventListener("click", () => {

    if (!targetDetected) return;

    modelLocked = true;

    viewerPanel.style.display = "block";
    lockButton.style.display = "none";

    const arSystem = arScene.systems["mindar-image-system"];

    arSystem.pause();

});

// 返回 AR 模式

unlockButton.addEventListener("click", () => {

    modelLocked = false;

    viewerPanel.style.display = "none";
    lockButton.style.display = "block";

    targetDetected = false;

    lockButton.disabled = true;
    lockButton.textContent = "請先掃描簡報";

    const arSystem = arScene.systems["mindar-image-system"];

    arSystem.resume();

});
// ===== 3D 觀察模式控制 =====

const lockedModel = document.querySelector("#lockedModel");
const resetButton = document.querySelector("#resetButton");
const rotateButton = document.querySelector("#rotateButton");

let autoRotating = false;

// 停止自動旋轉

function stopAutoRotate() {

    autoRotating = false;

    lockedModel.removeAttribute("auto-rotate");

    rotateButton.textContent = "自動旋轉";
    rotateButton.classList.remove("active");

}

// 重置視角

resetButton.addEventListener("click", () => {

    stopAutoRotate();

    lockedModel.resetTurntableRotation(0);

    lockedModel.cameraOrbit = "0deg 75deg 105%";
    lockedModel.cameraTarget = "auto auto auto";
    lockedModel.fieldOfView = "30deg";

    lockedModel.jumpCameraToGoal();

});

// 自動旋轉

rotateButton.addEventListener("click", () => {

    if (autoRotating) {

        stopAutoRotate();

    } else {

        autoRotating = true;

        lockedModel.setAttribute("auto-rotate", "");

        rotateButton.textContent = "停止旋轉";
        rotateButton.classList.add("active");

    }

});

// 返回 AR 時停止旋轉

unlockButton.addEventListener("click", stopAutoRotate);
// ===== 智慧眼鏡零件資料 =====

const partData = {

    camera: {
        english: "CAMERA",
        title: "攝影機",
        description:
            "擷取周圍環境的影像，協助智慧眼鏡進行物件辨識、環境理解及視覺資訊分析。",
        flow:
            "環境影像 → 攝影機 → 影像分析"
    },

    microphone: {
        english: "MICROPHONE",
        title: "麥克風",
        description:
            "接收使用者的聲音，提供語音辨識、語音指令及 AI 助理所需的音訊資訊。",
        flow:
            "使用者語音 → 麥克風 → 語音辨識"
    },

    imu: {
        english: "INERTIAL MEASUREMENT UNIT",
        title: "IMU 慣性測量單元",
        description:
            "透過加速度計與陀螺儀感測頭部的移動、加速度及旋轉，協助系統估測使用者的姿態。",
        flow:
            "頭部運動 → IMU → 姿態估測"
    },

    processor: {
        english: "PROCESSOR",
        title: "處理器",
        description:
            "整合攝影機、麥克風及其他感測器的資料，執行運算、資訊分析及系統控制。",
        flow:
            "感測資料 → 處理器 → 系統輸出"
    }

};


// ===== 熱點互動功能 =====

const hotspots = document.querySelectorAll(".Hotspot");

const partPanel = document.querySelector("#partPanel");
const partEnglish = document.querySelector("#partEnglish");
const partTitle = document.querySelector("#partTitle");
const partDescription = document.querySelector("#partDescription");
const partFlow = document.querySelector("#partFlow");
const closePartButton = document.querySelector("#closePartButton");


hotspots.forEach(hotspot => {

    hotspot.addEventListener("click", (e) => {

        e.stopPropagation();

        // 停止自動旋轉
        stopAutoRotate();

        const selectedPart = hotspot.dataset.part;
        const data = partData[selectedPart];

        if (!data) return;

        hotspots.forEach(item => {
            item.classList.remove("active");
        });

        hotspot.classList.add("active");

        partEnglish.textContent = data.english;
        partTitle.textContent = data.title;
        partDescription.textContent = data.description;
        partFlow.textContent = data.flow;

// 播放對應的感測器動畫
showSensorAnimation(selectedPart);

partPanel.style.display = "block";

    });

});


// 關閉資訊面板

function closePartPanel() {

    partPanel.style.display = "none";

    clearSensorAnimation();

    hotspots.forEach(hotspot => {
        hotspot.classList.remove("active");
    });

}

closePartButton.addEventListener("click", closePartPanel);

resetButton.addEventListener("click", closePartPanel);

unlockButton.addEventListener("click", closePartPanel);

// ===== 感測器動畫 =====

const sensorAnimations = {

    camera: `
        <svg viewBox="0 0 300 160">

            <polygon
                points="150,140 40,20 260,20"
                fill="#8FC9AB"
                opacity="0.15"/>

            <rect
                x="50" y="20"
                width="200" height="95"
                rx="5"
                fill="none"
                stroke="#8FC9AB"/>

            <rect
                x="75" y="40"
                width="45" height="50"
                fill="none"
                stroke="#8FC9AB"/>

            <circle
                cx="205" cy="65" r="20"
                fill="none"
                stroke="#8FC9AB"/>

            <line
                class="scanLine"
                x1="50" y1="30"
                x2="250" y2="30"
                stroke="#B6F4C6"
                stroke-width="3"/>

            <rect
                x="130" y="125"
                width="40" height="25"
                rx="5"
                fill="#839E90"/>

            <circle
                cx="150" cy="137"
                r="9"
                fill="#172B26"
                stroke="#B6F4C6"
                stroke-width="2"/>

        </svg>
    `,


    microphone: `
        <svg viewBox="0 0 300 160">

            <g fill="none"
               stroke="#9CD6B6"
               stroke-width="2">

                <circle class="soundWave"
                    cx="150" cy="80" r="40"/>

                <circle class="soundWave"
                    cx="150" cy="80" r="40"/>

                <circle class="soundWave"
                    cx="150" cy="80" r="40"/>

            </g>

            <rect
                x="137" y="40"
                width="26" height="60"
                rx="13"
                fill="#9CD6B6"/>

            <path
                d="M125 80 V90
                   A25 25 0 0 0 175 90
                   V80
                   M150 115 V135
                   M130 135 H170"
                fill="none"
                stroke="#D7F1E0"
                stroke-width="4"
                stroke-linecap="round"/>

        </svg>
    `,


    imu: `
        <svg viewBox="0 0 300 160">

            <g class="imuAxes">

                <polygon
                    points="120,60 150,45 180,60 150,75"
                    fill="#80998A"
                    stroke="#C2D9CA"/>

                <polygon
                    points="120,60 150,75 150,110 120,95"
                    fill="#425F50"
                    stroke="#C2D9CA"/>

                <polygon
                    points="150,75 180,60 180,95 150,110"
                    fill="#668775"
                    stroke="#C2D9CA"/>

                <!-- X 軸 -->
                <line
                    x1="150" y1="80"
                    x2="245" y2="80"
                    stroke="#E09B91"
                    stroke-width="3"/>

                <!-- Y 軸 -->
                <line
                    x1="150" y1="80"
                    x2="150" y2="15"
                    stroke="#A8D6A0"
                    stroke-width="3"/>

                <!-- Z 軸 -->
                <line
                    x1="150" y1="80"
                    x2="80" y2="130"
                    stroke="#8FBCE3"
                    stroke-width="3"/>

                <text x="250" y="85"
                    fill="#E09B91">X</text>

                <text x="155" y="20"
                    fill="#A8D6A0">Y</text>

                <text x="65" y="140"
                    fill="#8FBCE3">Z</text>

            </g>

        </svg>
    `,


    processor: `
        <svg viewBox="0 0 300 160">

            <g
                fill="none"
                stroke="#526B57"
                stroke-width="2">

                <path d="M25 30 H80 V65 H120"/>
                <path d="M25 80 H120"/>
                <path d="M25 130 H80 V95 H120"/>
                <path d="M180 80 H275"/>

            </g>

            <g
                class="dataFlow"
                fill="none"
                stroke="#B6F4C6"
                stroke-width="3">

                <path d="M25 30 H80 V65 H120"/>
                <path d="M25 80 H120"/>
                <path d="M25 130 H80 V95 H120"/>
                <path d="M180 80 H275"/>

            </g>

            <rect
                x="115" y="45"
                width="70" height="70"
                rx="8"
                fill="#425F50"
                stroke="#9CD6B6"/>

            <rect
                class="processorChip"
                x="130" y="60"
                width="40" height="40"
                rx="5"
                fill="#A5E0B5"/>

            <text
                x="150" y="85"
                text-anchor="middle"
                fill="#172B26"
                font-size="13"
                font-weight="bold">
                CPU
            </text>

            <g fill="#C2D9CA" font-size="10">

                <text x="10" y="20">影像</text>
                <text x="10" y="70">語音</text>
                <text x="10" y="120">姿態</text>
                <text x="250" y="70">輸出</text>

            </g>

        </svg>
    `

};

const partAnimation = document.querySelector(
    "#partAnimation"
);

function showSensorAnimation(part) {

    partAnimation.innerHTML =
        sensorAnimations[part] || "";

}

function clearSensorAnimation() {

    partAnimation.innerHTML = "";

}
// ===== AR 介面狀態控制 =====

const arInterface = document.querySelector("#arInterface");
const trackingStatus = document.querySelector("#trackingStatus");
const statusText = document.querySelector("#statusText");
const scanFrame = document.querySelector("#scanFrame");
const scanHint = document.querySelector("#scanHint");


// 更新辨識狀態

function updateTrackingUI(detected) {

    trackingStatus.classList.toggle(
        "detected",
        detected
    );

    if (detected) {

        statusText.textContent = "已成功辨識";

        scanFrame.style.opacity = "0";

        scanHint.textContent =
            "單指旋轉・雙指縮放";

    } else {

        statusText.textContent = "等待辨識簡報";

        scanFrame.style.opacity = "1";

        scanHint.textContent =
            "請將鏡頭對準第 8 頁簡報";

    }

}


// 成功辨識

imageTarget.addEventListener("targetFound", () => {

    updateTrackingUI(true);

});


// 失去追蹤

imageTarget.addEventListener("targetLost", () => {

    updateTrackingUI(false);

});


// 進入 3D 觀察模式

lockButton.addEventListener("click", () => {

    if (!modelLocked) return;

    arInterface.style.display = "none";

});


// 返回 AR 掃描模式

unlockButton.addEventListener("click", () => {

    arInterface.style.display = "block";

    updateTrackingUI(targetDetected);

});


// 初始化介面

updateTrackingUI(targetDetected);