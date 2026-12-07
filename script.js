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