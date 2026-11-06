const prints = [
  { title: "Tidal letters", description: "Two overlapping plates turn a shoreline into a field of marks that almost reads as handwriting.", colors: ["#4f2691", "#ffb562", "#15302a", "#abdb9a"], phase: 0.8 },
  { title: "Signal at noon", description: "Wide intervals on the first plate sit above a tighter field of broken reflections.", colors: ["#be3f5d", "#ffd18f", "#202975", "#dba6fd"], phase: 2.5 },
  { title: "Knot garden", description: "The two plates share a looping center. A different rhythm carries each line out to the paper edge.", colors: ["#124a52", "#7de0c7", "#522037", "#ffbfa1"], phase: 4.6 },
];
const canvas = document.getElementById("print");
const display = canvas.getContext("2d");
const reveal = document.getElementById("reveal");
const status = document.getElementById("status");
const width = canvas.width;
const height = canvas.height;
const surface = () => {
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  return layer;
};
const upper = surface();
const lower = surface();
const brushed = surface();
const mask = surface();
let showFull = false;
let activeStroke = null;

function paintPlate(target, background, ink, phase, reverse) {
  const context = target.getContext("2d");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = ink;
  context.lineCap = "round";
  for (let index = 0; index < 46; index += 1) {
    context.lineWidth = index % 6 === 0 ? 3.2 : 1.5;
    context.beginPath();
    for (let x = -20; x <= width + 20; x += 5) {
      const t = x / width;
      const drift = Math.cos(t * 7 - phase + index / 19) * 95;
      const ripple = Math.sin(t * 19 + phase + index / 13) * (12 + 55 * Math.sin(t * Math.PI) ** 2);
      const y = -85 + index * 18 + drift + ripple;
      if (x === -20) context.moveTo(reverse ? width - x : x, y);
      else context.lineTo(reverse ? width - x : x, y);
    }
    context.stroke();
  }
}

function render() {
  display.drawImage(showFull ? lower : upper, 0, 0);
  if (showFull) return;
  const context = brushed.getContext("2d");
  context.clearRect(0, 0, width, height);
  context.drawImage(lower, 0, 0);
  context.globalCompositeOperation = "destination-in";
  context.drawImage(mask, 0, 0);
  context.globalCompositeOperation = "source-over";
  display.drawImage(brushed, 0, 0);
}

function resetMarks() {
  mask.getContext("2d").clearRect(0, 0, width, height);
  showFull = false;
  reveal.setAttribute("aria-pressed", "false");
  activeStroke = null;
  render();
}

function selectPrint(index) {
  const print = prints[index];
  paintPlate(upper, print.colors[0], print.colors[1], print.phase, false);
  paintPlate(lower, print.colors[2], print.colors[3], print.phase + 1.7, true);
  document.getElementById("work-title").textContent = print.title;
  document.getElementById("description").textContent = print.description;
  document.querySelectorAll("[data-print]").forEach(button => {
    const buttonIndex = Number(button.dataset.print);
    button.setAttribute("aria-pressed", buttonIndex === index);
    button.setAttribute("aria-label", prints[buttonIndex].title);
  });
  resetMarks();
  status.textContent = `${print.title} selected.`;
}

function position(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * width / bounds.width,
    y: (event.clientY - bounds.top) * height / bounds.height,
  };
}

function dab(context, x, y) {
  const radius = 65 + 10 * Math.sin(x / 47 + y / 62);
  const gradient = context.createRadialGradient(x, y, radius * 0.46, x, y, radius);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(1, "#fff0");
  context.fillStyle = gradient;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

canvas.addEventListener("pointerdown", event => {
  if (showFull || activeStroke || event.button !== 0) return;
  canvas.setPointerCapture(event.pointerId);
  activeStroke = { id: event.pointerId, ...position(event) };
  dab(mask.getContext("2d"), activeStroke.x, activeStroke.y);
  render();
});
canvas.addEventListener("pointermove", event => {
  if (activeStroke?.id !== event.pointerId) return;
  const next = position(event);
  const dx = next.x - activeStroke.x;
  const dy = next.y - activeStroke.y;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 25));
  const context = mask.getContext("2d");
  for (let step = 1; step <= steps; step += 1) {
    dab(context, activeStroke.x + dx * step / steps, activeStroke.y + dy * step / steps);
  }
  activeStroke = { id: event.pointerId, ...next };
  render();
});
canvas.addEventListener("lostpointercapture", event => {
  if (activeStroke?.id === event.pointerId) activeStroke = null;
});
reveal.addEventListener("click", () => {
  showFull = !showFull;
  reveal.setAttribute("aria-pressed", showFull);
  activeStroke = null;
  status.textContent = showFull ? "Second plate visible." : "Top plate visible.";
  render();
});
document.getElementById("reset").addEventListener("click", () => {
  resetMarks();
  status.textContent = "Brush marks cleared.";
});
document.querySelectorAll("[data-print]").forEach(button => {
  button.addEventListener("click", () => selectPrint(Number(button.dataset.print)));
});
selectPrint(0);
