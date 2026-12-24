(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const spectrumNameEl = document.getElementById("spectrum-name");
  const angleEl = document.getElementById("theodolite-angle");
  const startScreenEl = document.getElementById("start-screen");
  const uiOverlayEl = document.getElementById("ui-overlay");
  const playBtn = document.getElementById("play-btn");
  const instructionsBtn = document.getElementById("instructions-btn");
  const instructionsModal = document.getElementById("instructions-modal");
  const closeInstructionsBtn = document.getElementById("close-instructions-btn");

  const SPECTRUMS = [
    { name: "Emerald", color: "#2ee6a6", glow: "rgba(46, 230, 166, 0.45)" },
    { name: "Cyan", color: "#38bdf8", glow: "rgba(56, 189, 248, 0.45)" },
    { name: "Magenta", color: "#ff4fd8", glow: "rgba(255, 79, 216, 0.45)" },
    { name: "Amber", color: "#ffd166", glow: "rgba(255, 209, 102, 0.45)" },
    { name: "Violet", color: "#a855f7", glow: "rgba(168, 85, 247, 0.45)" },
  ];

  const state = {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    pointerX: window.innerWidth * 0.65,
    pointerY: window.innerHeight * 0.35,
    angle: -0.45,
    spectrumIndex: 0,
    started: false,
    time: 0,
    pulse: 0,
    spores: [],
    leaves: [],
  };

  function resize() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    initJungleElements();
  }

  function initJungleElements() {
    const sporeCount = Math.max(24, Math.floor((state.width * state.height) / 28000));
    state.spores = Array.from({ length: sporeCount }, () => {
      const palette = SPECTRUMS[Math.floor(Math.random() * SPECTRUMS.length)];
      return {
        x: Math.random() * state.width,
        y: Math.random() * state.height,
        r: 1.5 + Math.random() * 3,
        vx: (Math.random() - 0.5) * 14,
        vy: -8 - Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        color: palette.color,
      };
    });

    const leafCount = Math.max(10, Math.floor(state.width / 110));
    state.leaves = Array.from({ length: leafCount }, (_, i) => {
      const t = i / Math.max(1, leafCount - 1);
      return {
        x: t * state.width,
        size: 65 + Math.random() * 90,
        swayOffset: Math.random() * Math.PI * 2,
        hue: 145 + Math.random() * 50,
        fromTop: i % 2 === 0,
      };
    });
  }

  function updatePointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    state.pointerX = clientX - rect.left;
    state.pointerY = clientY - rect.top;
  }

  function cycleSpectrum() {
    state.spectrumIndex = (state.spectrumIndex + 1) % SPECTRUMS.length;
    state.pulse = 1;
    const current = SPECTRUMS[state.spectrumIndex];
    if (spectrumNameEl) {
      spectrumNameEl.textContent = current.name;
      spectrumNameEl.style.color = current.color;
    }
  }

  function getOrigin() {
    return {
      x: state.width * 0.5,
      y: state.height * 0.72,
    };
  }

  function drawBackground(current) {
    const { width, height, time } = state;

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#092522");
    grad.addColorStop(0.55, "#0d3530");
    grad.addColorStop(1, "#061614");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Ambient chromatic mist
    const mistX = width * 0.5 + Math.sin(time * 0.35) * (width * 0.15);
    const mistY = height * 0.32;
    const mist = ctx.createRadialGradient(mistX, mistY, 10, mistX, mistY, Math.max(width, height) * 0.55);
    mist.addColorStop(0, current.glow.replace("0.45", "0.22"));
    mist.addColorStop(0.5, "rgba(56, 189, 248, 0.06)");
    mist.addColorStop(1, "rgba(7, 25, 23, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, width, height);
  }

  function drawCanopyLeaves() {
    const { time, height } = state;

    for (const leaf of state.leaves) {
      const sway = Math.sin(time * 0.9 + leaf.swayOffset) * 10;
      ctx.save();
      ctx.translate(leaf.x + sway, leaf.fromTop ? -10 : height + 10);
      ctx.rotate(leaf.fromTop ? Math.PI * 0.15 : -Math.PI * 0.15);
      ctx.fillStyle = `hsla(${leaf.hue}, 55%, 16%, 0.65)`;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      const dir = leaf.fromTop ? 1 : -1;
      ctx.quadraticCurveTo(leaf.size * 0.55, dir * leaf.size * 0.45, 0, dir * leaf.size);
      ctx.quadraticCurveTo(-leaf.size * 0.55, dir * leaf.size * 0.45, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSpores(dt) {
    const { width, height, time } = state;

    for (const s of state.spores) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      if (s.y < -10) {
        s.y = height + 10;
        s.x = Math.random() * width;
      }
      if (s.x < -10) s.x = width + 10;
      if (s.x > width + 10) s.x = -10;

      const alpha = 0.35 + 0.45 * Math.sin(time * 2.2 + s.phase);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawTheodolite(current) {
    const origin = getOrigin();
    const dx = state.pointerX - origin.x;
    const dy = state.pointerY - origin.y;
    state.angle = Math.atan2(dy, dx);

    const deg = Math.round((-state.angle * 180) / Math.PI);
    if (angleEl) {
      angleEl.textContent = `${deg}°`;
    }

    const baseRadius = Math.min(state.width, state.height) * 0.085;
    const clampedRadius = Math.max(36, Math.min(68, baseRadius));

    // Chromatic sightline beam
    ctx.save();
    const beamLength = Math.hypot(state.width, state.height);
    const endX = origin.x + Math.cos(state.angle) * beamLength;
    const endY = origin.y + Math.sin(state.angle) * beamLength;

    const beamGrad = ctx.createLinearGradient(origin.x, origin.y, endX, endY);
    beamGrad.addColorStop(0, current.color);
    beamGrad.addColorStop(0.35, current.glow);
    beamGrad.addColorStop(1, "rgba(0,0,0,0)");

    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 2.5 + state.pulse * 5;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.restore();

    // Expanding pulse ring on click/tap
    if (state.pulse > 0.01) {
      ctx.save();
      const pulseR = clampedRadius + (1 - state.pulse) * clampedRadius * 2.2;
      ctx.strokeStyle = current.color;
      ctx.globalAlpha = state.pulse * 0.85;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(origin.x, origin.y, pulseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Theodolite tripod base
    ctx.save();
    ctx.strokeStyle = "rgba(255, 209, 102, 0.55)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(origin.x - clampedRadius * 0.85, state.height);
    ctx.lineTo(origin.x, origin.y + clampedRadius * 0.2);
    ctx.lineTo(origin.x + clampedRadius * 0.85, state.height);
    ctx.stroke();
    ctx.restore();

    // Protractor ring
    ctx.save();
    ctx.translate(origin.x, origin.y);
    ctx.strokeStyle = "rgba(255, 209, 102, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, clampedRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Degree ticks
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const inner = i % 3 === 0 ? clampedRadius - 10 : clampedRadius - 5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * clampedRadius, Math.sin(a) * clampedRadius);
      ctx.stroke();
    }

    // Rotating prism lens / chameleon eye
    ctx.rotate(state.angle);
    ctx.fillStyle = "#102d28";
    ctx.strokeStyle = current.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-clampedRadius * 0.45, -10);
    ctx.lineTo(clampedRadius * 1.15, -6);
    ctx.lineTo(clampedRadius * 1.15, 6);
    ctx.lineTo(-clampedRadius * 0.45, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing prism core
    ctx.fillStyle = current.color;
    ctx.shadowColor = current.color;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, clampedRadius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    state.time += dt;
    state.pulse = Math.max(0, state.pulse - dt * 1.8);

    const current = SPECTRUMS[state.spectrumIndex];

    drawBackground(current);
    drawCanopyLeaves();
    drawSpores(dt);
    drawTheodolite(current);

    requestAnimationFrame(loop);
  }

  function startGame() {
    state.started = true;
    state.pulse = 1;
    if (startScreenEl) startScreenEl.classList.add("hidden");
    if (instructionsModal) instructionsModal.classList.add("hidden");
    if (uiOverlayEl) uiOverlayEl.classList.remove("hidden");
  }

  window.addEventListener("resize", resize);
  canvas.addEventListener("pointermove", (e) => {
    if (state.started) updatePointer(e.clientX, e.clientY);
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (!state.started) return;
    updatePointer(e.clientX, e.clientY);
    cycleSpectrum();
  });

  if (playBtn) {
    playBtn.addEventListener("click", startGame);
  }
  if (instructionsBtn && instructionsModal) {
    instructionsBtn.addEventListener("click", () => {
      instructionsModal.classList.remove("hidden");
    });
  }
  if (closeInstructionsBtn && instructionsModal) {
    closeInstructionsBtn.addEventListener("click", () => {
      instructionsModal.classList.add("hidden");
    });
  }
  if (instructionsModal) {
    instructionsModal.addEventListener("click", (e) => {
      if (e.target === instructionsModal) {
        instructionsModal.classList.add("hidden");
      }
    });
  }

  resize();
  requestAnimationFrame(loop);
})();
