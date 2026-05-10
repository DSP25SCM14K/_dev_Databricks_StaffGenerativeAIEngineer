const dynamicText = document.querySelector("#dynamicText");
const phrases = [
  "grounded.",
  "observable.",
  "measurable.",
  "governed.",
  "ready to serve."
];

let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typePhrase() {
  if (!dynamicText) {
    return;
  }

  const phrase = phrases[phraseIndex];
  const nextText = isDeleting ? phrase.slice(0, charIndex - 1) : phrase.slice(0, charIndex + 1);

  dynamicText.textContent = nextText || "\u00a0";
  charIndex = isDeleting ? charIndex - 1 : charIndex + 1;

  let delay = isDeleting ? 30 : 54;

  if (!isDeleting && charIndex === phrase.length) {
    delay = 1320;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    delay = 240;
  }

  window.setTimeout(typePhrase, delay);
}

typePhrase();

const revealTargets = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.16
    }
  );

  revealTargets.forEach((target) => revealObserver.observe(target));
} else {
  revealTargets.forEach((target) => target.classList.add("visible"));
}

const navLinks = document.querySelectorAll(".nav-links a");
const sections = [...navLinks]
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function markActiveSection() {
  const offset = window.scrollY + 140;
  const activeSection = sections
    .filter((section) => section.offsetTop <= offset)
    .sort((a, b) => b.offsetTop - a.offsetTop)[0];

  navLinks.forEach((link) => {
    link.classList.toggle("active", Boolean(activeSection) && link.getAttribute("href") === `#${activeSection.id}`);
  });
}

window.addEventListener("scroll", markActiveSection, { passive: true });
markActiveSection();

const canvas = document.querySelector("#agentCanvas");
const context = canvas ? canvas.getContext("2d") : null;
const visualLabels = ["Delta", "UC", "Vector", "DBRX", "MLflow", "MCP", "Trace", "Eval"];
const colors = ["#30d8c4", "#f6c85f", "#96e579", "#83a8ff", "#ff7b92", "#b794f6"];
let visualTime = 0;

function resizeCanvas() {
  if (!canvas || !context) {
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * scale));
  canvas.height = Math.max(1, Math.floor(rect.height * scale));
  context.setTransform(scale, 0, 0, scale, 0, 0);
}

function drawVisual() {
  if (!canvas || !context) {
    return;
  }

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  context.clearRect(0, 0, width, height);
  context.fillStyle = "rgba(7, 11, 18, 0.78)";
  context.fillRect(0, 0, width, height);

  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.28;
  const nodes = visualLabels.map((label, index) => {
    const angle = visualTime * 0.008 + (Math.PI * 2 * index) / visualLabels.length;
    return {
      label,
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius * 0.76,
      color: colors[index % colors.length]
    };
  });

  context.lineWidth = 1.6;
  nodes.forEach((node, index) => {
    const next = nodes[(index + 1) % nodes.length];
    const alpha = 0.28 + 0.18 * Math.sin(visualTime * 0.025 + index);
    context.strokeStyle = `rgba(160, 178, 209, ${alpha})`;
    context.beginPath();
    context.moveTo(node.x, node.y);
    context.quadraticCurveTo(centerX, centerY, next.x, next.y);
    context.stroke();
  });

  for (let i = 0; i < 34; i += 1) {
    const node = nodes[i % nodes.length];
    const next = nodes[(i + 1) % nodes.length];
    const t = (visualTime * 0.006 + i * 0.19) % 1;
    const x = (1 - t) * (1 - t) * node.x + 2 * (1 - t) * t * centerX + t * t * next.x;
    const y = (1 - t) * (1 - t) * node.y + 2 * (1 - t) * t * centerY + t * t * next.y;
    context.fillStyle = colors[i % colors.length];
    context.globalAlpha = 0.34;
    context.beginPath();
    context.arc(x, y, 2.2 + (i % 3), 0, Math.PI * 2);
    context.fill();
  }

  context.globalAlpha = 1;
  context.fillStyle = "rgba(10, 16, 26, 0.92)";
  context.strokeStyle = "rgba(48, 216, 196, 0.42)";
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(centerX - 82, centerY - 48, 164, 96, 8);
  context.fill();
  context.stroke();
  context.fillStyle = "#f2f7fb";
  context.font = "800 20px Inter, sans-serif";
  context.textAlign = "center";
  context.fillText("Agent Core", centerX, centerY - 8);
  context.fillStyle = "#a8b5c7";
  context.font = "700 12px JetBrains Mono, monospace";
  context.fillText("plan | tool | trace", centerX, centerY + 22);

  nodes.forEach((node, index) => {
    const pulse = 4 + 2 * Math.sin(visualTime * 0.05 + index);
    context.fillStyle = "rgba(10, 16, 26, 0.96)";
    context.strokeStyle = node.color;
    context.lineWidth = 2;
    context.beginPath();
    context.roundRect(node.x - 44, node.y - 25, 88, 50, 8);
    context.fill();
    context.stroke();
    context.fillStyle = node.color;
    context.globalAlpha = 0.85;
    context.beginPath();
    context.arc(node.x - 33, node.y - 15, pulse / 2, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
    context.fillStyle = "#f2f7fb";
    context.font = "800 11px JetBrains Mono, monospace";
    context.fillText(node.label, node.x, node.y + 5);
  });

  visualTime += 1;
  window.requestAnimationFrame(drawVisual);
}

if (context) {
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function roundRect(x, y, w, h, r) {
      this.beginPath();
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
      return this;
    };
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  drawVisual();
}
