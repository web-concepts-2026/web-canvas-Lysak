// Simple paint app using the Canvas 2D API

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const toolSelect = document.getElementById("tool");
const colorInput = document.getElementById("color");
const sizeInput = document.getElementById("size");
const sizeValue = document.getElementById("sizeValue");
const fillCheckbox = document.getElementById("fill");

let isDrawing = false;
let startX = 0;
let startY = 0;
let snapshot = null; // canvas image before current shape (for preview)
const history = [];  // saved states for undo

// white background, so saved PNG is not transparent
function fillBackground() {
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}
fillBackground();

// mouse position relative to canvas (works even if canvas is scaled by CSS)
function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height)
  };
}

function setupStyle() {
  ctx.lineWidth = sizeInput.value;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = toolSelect.value === "eraser" ? "white" : colorInput.value;
  ctx.fillStyle = colorInput.value;
}

function saveState() {
  history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  if (history.length > 30) history.shift(); // don't keep too many
}

// stamp: small monochrome star drawn at click position
function drawStamp(x, y) {
  const size = Number(sizeInput.value) * 2 + 10;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "black";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? size : size / 2.5;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShape(x, y) {
  const tool = toolSelect.value;
  ctx.beginPath();

  if (tool === "line") {
    ctx.moveTo(startX, startY);
    ctx.lineTo(x, y);
    ctx.stroke();
  } else if (tool === "rect") {
    const w = x - startX;
    const h = y - startY;
    if (fillCheckbox.checked) ctx.fillRect(startX, startY, w, h);
    else ctx.strokeRect(startX, startY, w, h);
  } else if (tool === "circle") {
    const r = Math.sqrt((x - startX) ** 2 + (y - startY) ** 2);
    ctx.arc(startX, startY, r, 0, Math.PI * 2);
    if (fillCheckbox.checked) ctx.fill();
    else ctx.stroke();
  }
}

canvas.addEventListener("mousedown", (e) => {
  isDrawing = true;
  const pos = getPos(e);
  startX = pos.x;
  startY = pos.y;

  saveState();
  setupStyle();
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

  if (toolSelect.value === "stamp") {
    drawStamp(startX, startY);
    isDrawing = false;
    return;
  }

  if (toolSelect.value === "brush" || toolSelect.value === "eraser") {
    ctx.beginPath();
    ctx.moveTo(startX, startY);
  }
});

canvas.addEventListener("mousemove", (e) => {
  if (!isDrawing) return;
  const pos = getPos(e);
  const tool = toolSelect.value;

  if (tool === "brush" || tool === "eraser") {
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  } else {
    // restore picture and draw shape again -> live preview
    ctx.putImageData(snapshot, 0, 0);
    drawShape(pos.x, pos.y);
  }
});

function stopDrawing() {
  isDrawing = false;
  ctx.closePath();
}
canvas.addEventListener("mouseup", stopDrawing);
canvas.addEventListener("mouseleave", stopDrawing);

// ---- buttons ----

document.getElementById("drawBtn").addEventListener("click", () => {
  toolSelect.value = "brush";
});
document.getElementById("eraseBtn").addEventListener("click", () => {
  toolSelect.value = "eraser";
});

sizeInput.addEventListener("input", () => {
  sizeValue.textContent = sizeInput.value;
});

function undo() {
  if (history.length === 0) return;
  ctx.putImageData(history.pop(), 0, 0);
}
document.getElementById("undo").addEventListener("click", undo);

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "z") undo();
});

document.getElementById("clear").addEventListener("click", () => {
  saveState();
  fillBackground();
});

document.getElementById("save").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "drawing.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
});

// demo: shows other Canvas API features (gradient, text, bezier, transforms)
document.getElementById("demo").addEventListener("click", () => {
  saveState();

  // gradient sky
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "#87ceeb");
  grad.addColorStop(1, "#ffffff");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // sun with shadow
  ctx.save();
  ctx.shadowColor = "orange";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "gold";
  ctx.beginPath();
  ctx.arc(780, 90, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // hills with bezier curves
  ctx.fillStyle = "#6a994e";
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.bezierCurveTo(200, 300, 400, 480, 600, 380);
  ctx.bezierCurveTo(750, 310, 850, 400, 900, 370);
  ctx.lineTo(900, 500);
  ctx.lineTo(0, 500);
  ctx.closePath();
  ctx.fill();

  // rotated squares (transformations)
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(150, 150);
    ctx.rotate((i * Math.PI) / 12);
    ctx.strokeStyle = `hsl(${i * 50}, 70%, 50%)`;
    ctx.lineWidth = 3;
    ctx.strokeRect(-50, -50, 100, 100);
    ctx.restore();
  }

  // text
  ctx.fillStyle = "#1d3557";
  ctx.font = "bold 36px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Hello, Canvas!", canvas.width / 2, 80);
});
