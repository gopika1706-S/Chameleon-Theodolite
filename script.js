(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const spectrumNameEl = document.getElementById("spectrum-name");
  const angleEl = document.getElementById("theodolite-angle");
  const hudLevelEl = document.getElementById("hud-level");
  const hudScoreEl = document.getElementById("hud-score");
  const hudBridgesEl = document.getElementById("hud-bridges");
  const hudStatusEl = document.getElementById("hud-status");
  const hudDangerEl = document.getElementById("hud-danger");
  const dangerFillEl = document.getElementById("danger-fill");
  const gameOverScreenEl = document.getElementById("game-over-screen");
  const gameOverScoreEl = document.getElementById("gameover-score");
  const gameOverLevelEl = document.getElementById("gameover-level");
  const gameOverRetryBtn = document.getElementById("gameover-retry-btn");
  const gameOverHomeBtn = document.getElementById("gameover-home-btn");
    const powerSlowBtn = document.getElementById("power-slow-btn");
  const powerScanBtn = document.getElementById("power-scan-btn");
  const powerShieldBtn = document.getElementById("power-shield-btn");
  const slowUsesEl = document.getElementById("slow-uses");
  const scanUsesEl = document.getElementById("scan-uses");
  const shieldUsesEl = document.getElementById("shield-uses");
  const soundBtn = document.getElementById("sound-btn");
  const linkBtn = document.getElementById("link-btn");
  const shiftBtn = document.getElementById("shift-btn");
  const restartBtn = document.getElementById("restart-btn");
  const homeBtn = document.getElementById("home-btn");
  const nodeInfoCard = document.getElementById("node-info-card");
  const infoNodeSwatch = document.getElementById("info-node-swatch");
  const infoNodeId = document.getElementById("info-node-id");
  const infoNodePigment = document.getElementById("info-node-pigment");
  const infoNodeCharge = document.getElementById("info-node-charge");
  const infoNodeStatus = document.getElementById("info-node-status");
  const deselectNodeBtn = document.getElementById("deselect-node-btn");
  const warningBannerEl = document.getElementById("warning-banner");
  const tutorialBannerEl = document.getElementById("tutorial-banner");
  const tutorialTextEl = document.getElementById("tutorial-text");
  const skipTutorialBtn = document.getElementById("skip-tutorial-btn");
  const replayTutorialBtn = document.getElementById("replay-tutorial-btn");
  const startScreenEl = document.getElementById("start-screen");
  const levelCompleteScreenEl = document.getElementById("level-complete-screen");
  const completeTitleEl = document.getElementById("complete-title");
  const completeScoreEl = document.getElementById("complete-score");
  const completeBridgesEl = document.getElementById("complete-bridges");
  const completeAchievementsEl = document.getElementById("complete-achievements");
  const nextLevelBtn = document.getElementById("next-level-btn");
  const replayLevelBtn = document.getElementById("replay-level-btn");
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
    level: 1,
    score: 0,
    bridgesCompleted: 0,
    bridgesTotal: 2,
    status: "Playing",
    tutorialStep: 0, tutorialSkipped: false, // 0: select, 1: shift, 2: aim, 3: link, 4: complete
    hasShifted: false,
    hasAimed: false,
    shiftCount: 0,
    achievements: [], powerUses: { slow: 2, scan: 2, shield: 1 }, slowTimeLeft: 0, scanTimeLeft: 0, shieldTimeLeft: 0,
    time: 0,
    pulse: 0,
    spores: [],
    leaves: [],
    trees: [],
    vines: [],
    flowers: [],
    plants: [],
    nodes: [],
    selectedNodeId: null,
    aimAngle: -0.35,
    isDragging: false,
    keysHeld: new Set(),
    targetNodeId: null,
    bridges: [],
    burstParticles: [],
    predatorEyes: [],
    predatorEyes: [],
  };

  // Multiple solvable puzzle variations for Level 1 (beginner tutorial)
  const LEVEL_1_VARIANTS = [
    [
      { id: "N1", nx: 0.22, ny: 0.44, spectrumIndex: 0, charge: 20 },
      { id: "N2", nx: 0.46, ny: 0.30, spectrumIndex: 1, charge: 35 },
      { id: "N3", nx: 0.74, ny: 0.42, spectrumIndex: 0, charge: 50 },
      { id: "N4", nx: 0.56, ny: 0.58, spectrumIndex: 3, charge: 65 },
    ],
    [
      { id: "N1", nx: 0.20, ny: 0.32, spectrumIndex: 1, charge: 15 },
      { id: "N2", nx: 0.48, ny: 0.56, spectrumIndex: 2, charge: 30 },
      { id: "N3", nx: 0.76, ny: 0.32, spectrumIndex: 1, charge: 45 },
      { id: "N4", nx: 0.60, ny: 0.24, spectrumIndex: 4, charge: 60 },
    ],
    [
      { id: "N1", nx: 0.18, ny: 0.56, spectrumIndex: 3, charge: 25 },
      { id: "N2", nx: 0.42, ny: 0.28, spectrumIndex: 0, charge: 40 },
      { id: "N3", nx: 0.72, ny: 0.52, spectrumIndex: 3, charge: 55 },
      { id: "N4", nx: 0.80, ny: 0.28, spectrumIndex: 2, charge: 70 },
    ],
  ];

  // Multiple solvable puzzle variations for Level 2 (advanced, with identical-charge traps)
  const LEVEL_2_VARIANTS = [
    [
      { id: "N1", nx: 0.14, ny: 0.46, spectrumIndex: 0, charge: 40 },
      { id: "N2", nx: 0.28, ny: 0.26, spectrumIndex: 1, charge: 55 },
      { id: "N3", nx: 0.46, ny: 0.20, spectrumIndex: 2, charge: 70 },
      { id: "N4", nx: 0.66, ny: 0.26, spectrumIndex: 3, charge: 50 },
      { id: "N5", nx: 0.84, ny: 0.42, spectrumIndex: 4, charge: 55 },
      { id: "N6", nx: 0.24, ny: 0.64, spectrumIndex: 3, charge: 40 },
      { id: "N7", nx: 0.74, ny: 0.62, spectrumIndex: 2, charge: 65 },
    ],
    [
      { id: "N1", nx: 0.16, ny: 0.28, spectrumIndex: 2, charge: 30 },
      { id: "N2", nx: 0.34, ny: 0.52, spectrumIndex: 0, charge: 45 },
      { id: "N3", nx: 0.50, ny: 0.22, spectrumIndex: 4, charge: 60 },
      { id: "N4", nx: 0.68, ny: 0.54, spectrumIndex: 1, charge: 30 },
      { id: "N5", nx: 0.84, ny: 0.30, spectrumIndex: 3, charge: 75 },
      { id: "N6", nx: 0.22, ny: 0.64, spectrumIndex: 1, charge: 60 },
      { id: "N7", nx: 0.78, ny: 0.64, spectrumIndex: 2, charge: 80 },
    ],
    [
      { id: "N1", nx: 0.15, ny: 0.54, spectrumIndex: 4, charge: 35 },
      { id: "N2", nx: 0.30, ny: 0.24, spectrumIndex: 3, charge: 50 },
      { id: "N3", nx: 0.48, ny: 0.44, spectrumIndex: 1, charge: 65 },
      { id: "N4", nx: 0.64, ny: 0.22, spectrumIndex: 0, charge: 35 },
      { id: "N5", nx: 0.82, ny: 0.48, spectrumIndex: 2, charge: 50 },
      { id: "N6", nx: 0.34, ny: 0.64, spectrumIndex: 2, charge: 75 },
      { id: "N7", nx: 0.72, ny: 0.64, spectrumIndex: 4, charge: 85 },
    ],
  ];

  function getCurrentLevelLayout() {
    const pool = state.level >= 2 ? LEVEL_2_VARIANTS : LEVEL_1_VARIANTS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getCurrentBridgesTotal() {
    return state.level >= 2 ? 4 : 2;
  }

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255,
  };
  }

  function rgbString(rgb, alpha = 1) {
    return `rgba(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}, ${alpha})`;
  }

  function initNodes() {
    const layout = getCurrentLevelLayout();
    state.bridgesTotal = getCurrentBridgesTotal();
    state.nodes = layout.map((def) => {
      const palette = SPECTRUMS[def.spectrumIndex];
      const rgb = hexToRgb(palette.color);
      return {
        id: def.id,
        nx: def.nx,
        ny: def.ny,
        x: def.nx * state.width,
        y: def.ny * state.height,
        radius: Math.max(22, Math.min(30, Math.min(state.width, state.height) * 0.038)),
        spectrumIndex: def.spectrumIndex,
        pigment: palette.name,
        color: palette.color,
        glow: palette.glow,
        currentRgb: { ...rgb },
        targetRgb: { ...rgb },
        shiftFlash: 0,
        charge: def.charge,
        connected: false,
  };
  });
    state.selectedNodeId = null;
  }

  function shiftSelectedNodePigment() {
    if (!state.started) return;
    const node = state.nodes.find((n) => n.id === state.selectedNodeId);
    if (!node) {
      state.status = "Select a node first";
      updateHUD();
      return;
  }

    node.spectrumIndex = (node.spectrumIndex + 1) % SPECTRUMS.length;
    const palette = SPECTRUMS[node.spectrumIndex];
    node.pigment = palette.name;
    node.color = palette.color;
    node.glow = palette.glow;
    node.targetRgb = hexToRgb(palette.color);
    node.shiftFlash = 1;

    state.spectrumIndex = node.spectrumIndex;
    state.hasShifted = true;
    state.shiftCount += 1;
    if (state.shiftCount >= 3) {
      unlockAchievement("Colour Master");
    }
    state.danger = Math.max(0, state.danger - 5);
    state.pulse = 1;
    playShiftSound();
    state.status = `Shifted ${node.id} → ${node.pigment}`;
    updateHUD();
  }

  function updateNodePositions() {
    const r = Math.max(22, Math.min(30, Math.min(state.width, state.height) * 0.038));
    for (const node of state.nodes) {
      node.x = node.nx * state.width;
      node.y = node.ny * state.height;
      node.radius = r;
  }
  }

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
    if (state.nodes.length === 0) {
      initNodes();
  } else {
      updateNodePositions();
  }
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

    // Ancient fantasy trees
    const treeCount = Math.max(6, Math.floor(state.width / 190));
    state.trees = Array.from({ length: treeCount }, (_, i) => {
      const t = (i + 0.5) / treeCount;
      const jitter = (Math.random() - 0.5) * (state.width / treeCount) * 0.45;
      return {
        x: t * state.width + jitter,
        width: 28 + Math.random() * 34,
        height: state.height * (0.55 + Math.random() * 0.32),
        canopyRadius: 70 + Math.random() * 65,
        hue: 148 + Math.random() * 42,
        accent: SPECTRUMS[Math.floor(Math.random() * SPECTRUMS.length)].color,
        depth: 0.4 + Math.random() * 0.6,
  };
  });

    // Hanging green vines
    const vineCount = Math.max(9, Math.floor(state.width / 120));
    state.vines = Array.from({ length: vineCount }, (_, i) => ({
      x: (i / Math.max(1, vineCount - 1)) * state.width + (Math.random() - 0.5) * 40,
      length: state.height * (0.22 + Math.random() * 0.34),
      segments: 5 + Math.floor(Math.random() * 4),
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: 0.7 + Math.random() * 0.6,
      hue: 120 + Math.random() * 35,
  }));

    // Colourful foreground plants & ferns on cliff ledges
    const plantCount = Math.max(12, Math.floor(state.width / 95));
    state.plants = Array.from({ length: plantCount }, () => {
      const onLeft = Math.random() < 0.5;
      const x = onLeft
        ? Math.random() * (state.width * 0.34)
        : state.width * 0.66 + Math.random() * (state.width * 0.34);
      return {
        x,
        scale: 0.75 + Math.random() * 0.85,
        blades: 4 + Math.floor(Math.random() * 4),
        hue: 135 + Math.random() * 165,
        swayOffset: Math.random() * Math.PI * 2,
  };
  });

    // Glowing bioluminescent flowers along both ledges
    const flowerCount = Math.max(8, Math.floor(state.width / 150));
    state.flowers = Array.from({ length: flowerCount }, (_, i) => {
      const onLeft = i % 2 === 0;
      const x = onLeft
        ? 28 + Math.random() * (state.width * 0.28)
        : state.width * 0.72 + Math.random() * (state.width * 0.26 - 28);
      const palette = SPECTRUMS[Math.floor(Math.random() * SPECTRUMS.length)];
      return {
        x,
        stemHeight: 28 + Math.random() * 42,
        petalRadius: 7 + Math.random() * 7,
        petals: 5 + Math.floor(Math.random() * 3),
        color: palette.color,
        glow: palette.glow,
        phase: Math.random() * Math.PI * 2,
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

    // Twilight emerald sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#0a2a29");
    grad.addColorStop(0.45, "#0f3d36");
    grad.addColorStop(0.75, "#0a2422");
    grad.addColorStop(1, "#040d0f");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Ambient chromatic mist
    const mistX = width * 0.5 + Math.sin(time * 0.35) * (width * 0.14);
    const mistY = height * 0.3;
    const mist = ctx.createRadialGradient(mistX, mistY, 10, mistX, mistY, Math.max(width, height) * 0.55);
    mist.addColorStop(0, current.glow.replace("0.45", "0.24"));
    mist.addColorStop(0.5, "rgba(56, 189, 248, 0.08)");
    mist.addColorStop(1, "rgba(7, 25, 23, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, width, height);

    // Subtle canopy sunbeams
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const bx = width * (0.22 + i * 0.28) + Math.sin(time * 0.25 + i) * 20;
      const rayGrad = ctx.createLinearGradient(bx, 0, bx + 90, height * 0.85);
      rayGrad.addColorStop(0, "rgba(46, 230, 166, 0.09)");
      rayGrad.addColorStop(1, "rgba(46, 230, 166, 0)");
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(bx - 35, 0);
      ctx.lineTo(bx + 45, 0);
      ctx.lineTo(bx + 150, height * 0.85);
      ctx.lineTo(bx + 10, height * 0.85);
      ctx.closePath();
      ctx.fill();
  }
    ctx.restore();
  }

  function drawTrees() {
    const { height } = state;

    for (const tree of state.trees) {
      const baseY = height * 0.88;
      const topY = baseY - tree.height;

      // Trunk
      ctx.save();
      ctx.fillStyle = `hsla(${tree.hue - 110}, 28%, ${10 + tree.depth * 6}%, 0.78)`;
      ctx.beginPath();
      ctx.moveTo(tree.x - tree.width * 0.6, baseY);
      ctx.quadraticCurveTo(tree.x - tree.width * 0.25, (baseY + topY) * 0.5, tree.x - tree.width * 0.22, topY);
      ctx.lineTo(tree.x + tree.width * 0.22, topY);
      ctx.quadraticCurveTo(tree.x + tree.width * 0.25, (baseY + topY) * 0.5, tree.x + tree.width * 0.6, baseY);
      ctx.closePath();
      ctx.fill();

      // Layered glowing canopy
      ctx.fillStyle = `hsla(${tree.hue}, 52%, ${18 + tree.depth * 6}%, 0.85)`;
      ctx.beginPath();
      ctx.arc(tree.x, topY, tree.canopyRadius, 0, Math.PI * 2);
      ctx.arc(tree.x - tree.canopyRadius * 0.55, topY + 18, tree.canopyRadius * 0.68, 0, Math.PI * 2);
      ctx.arc(tree.x + tree.canopyRadius * 0.55, topY + 16, tree.canopyRadius * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // Faint bioluminescent rim under canopy
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = tree.accent;
      ctx.beginPath();
      ctx.arc(tree.x, topY + tree.canopyRadius * 0.28, tree.canopyRadius * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
  }
  }

  function drawChasms() {
    const { width, height, time } = state;
    const chasmY = height * 0.79;

    // Deep abyss glow between cliff ledges
    const abyssGrad = ctx.createLinearGradient(0, chasmY - 20, 0, height);
    abyssGrad.addColorStop(0, "rgba(4, 14, 18, 0)");
    abyssGrad.addColorStop(0.35, "rgba(4, 16, 22, 0.82)");
    abyssGrad.addColorStop(1, "#020709");
    ctx.fillStyle = abyssGrad;
    ctx.fillRect(0, chasmY - 20, width, height - chasmY + 20);

    // Rising chasm mist
    const mistAlpha = 0.14 + Math.sin(time * 0.8) * 0.04;
    const chasmMist = ctx.createLinearGradient(0, chasmY, 0, height);
    chasmMist.addColorStop(0, `rgba(46, 230, 166, ${mistAlpha})`);
    chasmMist.addColorStop(0.5, `rgba(168, 85, 247, ${mistAlpha * 0.7})`);
    chasmMist.addColorStop(1, "rgba(2, 7, 9, 0)");
    ctx.fillStyle = chasmMist;
    ctx.fillRect(width * 0.24, chasmY, width * 0.52, height - chasmY);

    // Left cliff ledge
    ctx.save();
    ctx.fillStyle = "#08201e";
    ctx.beginPath();
    ctx.moveTo(0, chasmY - 14);
    ctx.lineTo(width * 0.26, chasmY + 4);
    ctx.lineTo(width * 0.36, height * 0.86);
    ctx.lineTo(width * 0.31, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Right cliff ledge
    ctx.beginPath();
    ctx.moveTo(width, chasmY - 18);
    ctx.lineTo(width * 0.74, chasmY + 2);
    ctx.lineTo(width * 0.64, height * 0.86);
    ctx.lineTo(width * 0.69, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Glowing moss rim on cliff edges
    ctx.strokeStyle = "rgba(46, 230, 166, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, chasmY - 14);
    ctx.lineTo(width * 0.26, chasmY + 4);
    ctx.moveTo(width, chasmY - 18);
    ctx.lineTo(width * 0.74, chasmY + 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPredatorEyes(dt) {
    const { time } = state;
    const speedMult = state.level >= 2 ? 1.85 : 1;

    for (const eyes of state.predatorEyes) {
      // Smoothly cycle between hidden/sleeping and active/watching
      const wave = Math.sin(time * eyes.cycleSpeed * speedMult + eyes.phase);
      const targetActive = state.level >= 2 ? wave > 0.05 : wave > 0.35;
      eyes.active = targetActive;
      const targetOpen = targetActive ? 1 : 0;
      eyes.openness += (targetOpen - eyes.openness) * Math.min(1, dt * 4);
      eyes.warningPulse = targetActive ? 0.5 + 0.5 * Math.sin(time * 6 + eyes.phase) : 0;

      if (eyes.openness < 0.05) continue;

      const eyeColor = targetActive ? `rgba(255, 77, 109, ${0.85 * eyes.openness})` : `rgba(255, 209, 102, ${0.65 * eyes.openness})`;
      const glowColor = targetActive ? "#ff4d6d" : "#ffd166";

      ctx.save();
      ctx.translate(eyes.x, eyes.y);

      // Subtle warning halo behind the vine shadows when active
      if (targetActive && state.started) {
        ctx.save();
        const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 44 + eyes.warningPulse * 14);
        halo.addColorStop(0, `rgba(255, 77, 109, ${0.22 * eyes.openness})`);
        halo.addColorStop(1, "rgba(255, 77, 109, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, 44 + eyes.warningPulse * 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw left & right glowing slit eyes
      for (const side of [-1, 1]) {
        const ex = side * (eyes.spacing * 0.5);
        const rx = 5.5;
        const ry = 3.8 * eyes.openness;

        ctx.save();
        ctx.translate(ex, 0);
        ctx.fillStyle = eyeColor;
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 14 + eyes.warningPulse * 8;

        ctx.beginPath();
        ctx.ellipse(0, 0, rx, Math.max(0.6, ry), side * -0.15, 0, Math.PI * 2);
        ctx.fill();

        // Dark vertical predator pupil
        if (eyes.openness > 0.35) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#160307";
          ctx.beginPath();
          ctx.ellipse(0, 0, 1.3, ry * 0.85, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();
    }
  }

  function drawVines() {
    const { time } = state;

    for (const v of state.vines) {
      const segLen = v.length / v.segments;
      let px = v.x;
      let py = -6;

      ctx.save();
      ctx.strokeStyle = `hsla(${v.hue}, 65%, 34%, 0.9)`;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px, py);

      for (let i = 1; i <= v.segments; i++) {
        const sway = Math.sin(time * v.swaySpeed + v.swayOffset + i * 0.45) * (4 + i * 2.4);
        const nx = v.x + sway;
        const ny = i * segLen;
        ctx.lineTo(nx, ny);

        // Small vine leaves
        if (i % 2 === 0) {
          ctx.save();
          ctx.translate(nx, ny);
          ctx.fillStyle = `hsla(${v.hue + 12}, 70%, 42%, 0.85)`;
          ctx.beginPath();
          ctx.ellipse(6, 2, 7, 3.2, 0.4, 0, Math.PI * 2);
          ctx.ellipse(-6, 4, 6, 2.8, -0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
  }

        px = nx;
        py = ny;
  }
      ctx.stroke();
      ctx.restore();
  }
  }

  function drawPlantsAndFlowers() {
    const { height, time } = state;
    const groundY = height * 0.79;

    // Colourful jungle ferns & plants
    for (const p of state.plants) {
      const sway = Math.sin(time * 1.3 + p.swayOffset) * 5;
      ctx.save();
      ctx.translate(p.x, groundY + 4);
      for (let b = 0; b < p.blades; b++) {
        const spread = ((b / Math.max(1, p.blades - 1)) - 0.5) * 1.1;
        const len = (34 + (b % 2) * 14) * p.scale;
        ctx.save();
        ctx.rotate(spread + sway * 0.015);
        ctx.fillStyle = `hsla(${p.hue + b * 8}, 68%, 38%, 0.88)`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.28, -len * 0.55, 0, -len);
        ctx.quadraticCurveTo(-len * 0.28, -len * 0.55, 0, 0);
        ctx.fill();
        ctx.restore();
  }
      ctx.restore();
  }

    // Glowing bioluminescent flowers
    for (const f of state.flowers) {
      const sway = Math.sin(time * 1.1 + f.phase) * 4;
      const fx = f.x + sway;
      const fy = groundY - f.stemHeight;
      const pulse = 0.85 + Math.sin(time * 2.5 + f.phase) * 0.2;

      ctx.save();
      // Stem
      ctx.strokeStyle = "#1fa971";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(f.x, groundY + 4);
      ctx.quadraticCurveTo(f.x + sway * 0.4, groundY - f.stemHeight * 0.5, fx, fy);
      ctx.stroke();

      // Flower glow halo
      ctx.translate(fx, fy);
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 18 * pulse;
      ctx.fillStyle = f.color;

      for (let i = 0; i < f.petals; i++) {
        const a = (i / f.petals) * Math.PI * 2 + time * 0.2;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(a) * f.petalRadius * 0.72,
          Math.sin(a) * f.petalRadius * 0.72,
          f.petalRadius * 0.65,
          f.petalRadius * 0.38,
          a,
          0,
          Math.PI * 2
        );
        ctx.fill();
  }

      // Luminous center
      ctx.fillStyle = "#fff8dc";
      ctx.beginPath();
      ctx.arc(0, 0, f.petalRadius * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
  }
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

  function drawNodes(dt) {
    const { time } = state;

    for (const node of state.nodes) {
      // Smooth RGB colour transition
      const lerpFactor = Math.min(1, dt * 8);
      node.currentRgb.r += (node.targetRgb.r - node.currentRgb.r) * lerpFactor;
      node.currentRgb.g += (node.targetRgb.g - node.currentRgb.g) * lerpFactor;
      node.currentRgb.b += (node.targetRgb.b - node.currentRgb.b) * lerpFactor;
      node.shiftFlash = Math.max(0, node.shiftFlash - dt * 2.2);

      const displayColor = rgbString(node.currentRgb, 1);
      const isSelected = node.id === state.selectedNodeId;
      const pulse = 1 + Math.sin(time * 3 + node.charge) * (isSelected ? 0.09 : 0.04) + node.shiftFlash * 0.14;
      const r = node.radius * pulse;

      ctx.save();
      ctx.translate(node.x, node.y);

      // Expanding ripple ring on pigment shift
      if (node.shiftFlash > 0.01) {
        ctx.save();
        const rippleR = r + (1 - node.shiftFlash) * r * 1.9;
        ctx.strokeStyle = displayColor;
        ctx.globalAlpha = node.shiftFlash * 0.9;
        ctx.lineWidth = 4 * node.shiftFlash;
        ctx.beginPath();
        ctx.arc(0, 0, rippleR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
  }

      // Selection / connection outer glowing border
      if (isSelected || node.connected) {
        ctx.save();
        ctx.strokeStyle = isSelected ? "#ffd166" : displayColor;
        ctx.shadowColor = isSelected ? "#ffd166" : displayColor;
        ctx.shadowBlur = isSelected ? 22 : 10;
        ctx.lineWidth = isSelected ? 4 : 2.5;
        ctx.globalAlpha = isSelected ? 0.98 : 0.72;
        ctx.setLineDash(node.connected ? [] : [7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
  }

      // Glowing node body
      ctx.shadowColor = displayColor;
      ctx.shadowBlur = isSelected ? 28 + node.shiftFlash * 20 : 16;
      const bodyGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 2, 0, 0, r);
      bodyGrad.addColorStop(0, "#ffffff");
      bodyGrad.addColorStop(0.28, displayColor);
      bodyGrad.addColorStop(1, "#071917");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Crisp border
      ctx.shadowBlur = 0;
      ctx.strokeStyle = displayColor;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Charge value label inside node
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${Math.round(r * 0.62)}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(node.charge), 0, 1);

      // Connection status badge below node
      ctx.font = `600 10px "Segoe UI", system-ui, sans-serif`;
      const statusText = node.connected ? "LINKED" : isSelected ? "SELECTED" : node.pigment.toUpperCase();
      const textWidth = ctx.measureText(statusText).width + 10;
      ctx.fillStyle = "rgba(4, 18, 16, 0.82)";
      ctx.strokeStyle = isSelected ? "#ffd166" : displayColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-textWidth / 2, r + 10, textWidth, 16, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isSelected ? "#ffd166" : "rgba(240, 253, 249, 0.92)";
      ctx.fillText(statusText, 0, r + 18);

      ctx.restore();
  }
  }

  function drawLaserPreview(dt) {
    if (!state.started || !state.selectedNodeId) {
      state.targetNodeId = null;
      return;
  }

    const origin = state.nodes.find((n) => n.id === state.selectedNodeId);
    if (!origin) {
      state.targetNodeId = null;
      return;
  }

    // Rotate laser smoothly with arrow keys
    const turnSpeed = 2.0; // radians/sec
    let turnedWithKeys = false;
    if (state.keysHeld.has("ArrowLeft") || state.keysHeld.has("ArrowUp")) {
      state.aimAngle -= turnSpeed * dt;
      turnedWithKeys = true;
  }
    if (state.keysHeld.has("ArrowRight") || state.keysHeld.has("ArrowDown")) {
      state.aimAngle += turnSpeed * dt;
      turnedWithKeys = true;
  }
    if (turnedWithKeys && !state.hasAimed) {
      state.hasAimed = true;
      updateTutorialGuide();
  }

    const dirX = Math.cos(state.aimAngle);
    const dirY = Math.sin(state.aimAngle);
    const maxLen = Math.hypot(state.width, state.height);

    // Ray-circle intersection check to find first node along preview beam
    let hitNode = null;
    let closestDist = maxLen;

    for (const other of state.nodes) {
      if (other.id === origin.id) continue;
      const fx = other.x - origin.x;
      const fy = other.y - origin.y;
      const proj = fx * dirX + fy * dirY;
      if (proj <= 0) continue;

      const perpSq = fx * fx + fy * fy - proj * proj;
      const hitRadius = other.radius + 10;
      if (perpSq <= hitRadius * hitRadius && proj < closestDist) {
        closestDist = proj;
        hitNode = other;
  }
  }

    state.targetNodeId = hitNode ? hitNode.id : null;
    const endX = hitNode ? hitNode.x : origin.x + dirX * Math.min(maxLen, 360);
    const endY = hitNode ? hitNode.y : origin.y + dirY * Math.min(maxLen, 360);
    const color = rgbString(origin.currentRgb, 1);

    ctx.save();
    // Soft outer glow
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = hitNode ? 6 : 4;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Animated dashed laser preview core
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -state.time * 60;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Target reticle at end of preview (red warning if identical charge)
    const isInvalidCharge = hitNode && hitNode.charge === origin.charge;
    ctx.strokeStyle = isInvalidCharge ? "#ff4d6d" : hitNode ? "#ffd166" : color;
    ctx.lineWidth = isInvalidCharge ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(endX, endY, hitNode ? hitNode.radius + 14 : 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Update angle readout in HUD to show laser aim angle
    if (angleEl) {
      const deg = Math.round((-state.aimAngle * 180) / Math.PI);
      angleEl.textContent = `${deg}°`;
  }
  }

  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
  }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
  }
    return audioCtx;
  }

  let soundEnabled = true;
  let musicIntervalId = null;

  function playTone(freq, duration, type = "sine", gainValue = 0.08, delay = 0) {
    if (!soundEnabled) return;
    const ac = getAudioContext();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playBridgeSound(matched) {
    if (matched) {
      playTone(523.25, 0.28, "triangle", 0.09, 0);
      playTone(659.25, 0.3, "triangle", 0.08, 0.07);
      playTone(783.99, 0.38, "sine", 0.08, 0.14);
  } else {
      playTone(440, 0.22, "sine", 0.08, 0);
      playTone(554.37, 0.28, "sine", 0.07, 0.08);
  }
  }

  function playLevelClearSound() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playTone(f, 0.45, "triangle", 0.09, i * 0.09);
  });
  }

  function playSelectSound() {
    playTone(587.33, 0.12, "sine", 0.06, 0);
  }

  function playShiftSound() {
    playTone(392, 0.14, "triangle", 0.07, 0);
    playTone(523.25, 0.18, "sine", 0.06, 0.06);
  }

  function startAmbientJungleMusic() {
    if (musicIntervalId || !soundEnabled) return;
    const notes = [196, 220, 261.63, 293.66, 329.63, 392];
    let step = 0;
    musicIntervalId = setInterval(() => {
      if (!soundEnabled || !state.started) return;
      const freq = notes[step % notes.length];
      playTone(freq, 1.4, "sine", 0.018, 0);
      if (step % 3 === 0) {
        playTone(freq * 1.5, 1.1, "triangle", 0.01, 0.2);
      }
      step += 1;
    }, 1400);
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    if (soundBtn) {
      soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    }
    if (soundEnabled && state.started) {
      startAmbientJungleMusic();
    }
  }

  function playInvalidSound() {
    playTone(190, 0.18, "sawtooth", 0.05, 0);
    playTone(150, 0.22, "sawtooth", 0.04, 0.08);
  }

  function spawnBridgeBurst(a, b, color, count = 22) {
    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;
      const angle = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 140;
      state.burstParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 2 + Math.random() * 3.5,
        color: i % 3 === 0 ? "#ffffff" : color,
        life: 1,
        decay: 0.9 + Math.random() * 0.6,
  });
  }
  }

  function drawBurstParticles(dt) {
    for (let i = state.burstParticles.length - 1; i >= 0; i--) {
      const p = state.burstParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        state.burstParticles.splice(i, 1);
        continue;
  }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
  }
  }

  let warningTimeoutId = null;
  function showWarning(message) {
    if (!warningBannerEl) return;
    warningBannerEl.textContent = message;
    warningBannerEl.classList.remove("hidden");
    // Restart shake animation
    warningBannerEl.style.animation = "none";
    void warningBannerEl.offsetWidth;
    warningBannerEl.style.animation = "";

    clearTimeout(warningTimeoutId);
    warningTimeoutId = setTimeout(() => {
      warningBannerEl.classList.add("hidden");
  }, 3000);
  }

  function buildLaserBridge() {
    if (!state.started || !state.selectedNodeId) {
      state.status = "Select a node first";
      updateHUD();
      return;
  }

    const fromNode = state.nodes.find((n) => n.id === state.selectedNodeId);
    const toNode = state.nodes.find((n) => n.id === state.targetNodeId);

    if (!fromNode || !toNode || fromNode.id === toNode.id) {
      state.status = "Align laser with another node first";
      updateHUD();
      return;
  }

    const alreadyLinked = state.bridges.some(
      (b) =>
        (b.fromId === fromNode.id && b.toId === toNode.id) ||
        (b.fromId === toNode.id && b.toId === fromNode.id)
    );
    if (alreadyLinked) {
      state.status = `${fromNode.id} and ${toNode.id} are already linked`;
      updateHUD();
      return;
  }

    // Core puzzle validation: identical charge values cannot share a laser rail
    if (fromNode.charge === toNode.charge) {
      const msg = `Invalid connection! ${fromNode.id} and ${toNode.id} both have Charge ${fromNode.charge}.`;
      showWarning(msg);
      playInvalidSound();
      state.status = `Blocked: Identical Charge (${fromNode.charge})`;
      state.pulse = 0.6;
      updateHUD();
      return;
  }

    const matched = fromNode.spectrumIndex === toNode.spectrumIndex;
    const points = matched ? 150 : 100;

    state.bridges.push({
      fromId: fromNode.id,
      toId: toNode.id,
      color: fromNode.color,
      matched,
      createdAt: state.time,
  });

    fromNode.connected = true;
    toNode.connected = true;
    fromNode.shiftFlash = 1;
    toNode.shiftFlash = 1;

    spawnBridgeBurst(fromNode, toNode, fromNode.color, matched ? 32 : 20);
    playBridgeSound(matched);

    state.bridgesCompleted = state.bridges.length;
    state.score += points;
    if (state.bridgesCompleted === 1) {
      unlockAchievement("First Bridge");
    }
    if (matched) {
      unlockAchievement("Perfect Connection");
    }
    state.danger = Math.max(0, state.danger - (matched ? 35 : 25));
    state.pulse = 1;
    if (state.bridgesCompleted >= state.bridgesTotal) {
      state.score += 200; // Level completion bonus
      playLevelClearSound();
      state.status = `Level ${state.level} Complete! (${state.bridgesCompleted}/${state.bridgesTotal} bridges)`;
      showLevelComplete();
  } else {
      state.status = matched
        ? `Chromatic Bridge! ${fromNode.id} ↔ ${toNode.id} (+${points})`
        : `Bridge Built: ${fromNode.id} ↔ ${toNode.id} (+${points})`;
  }
    updateHUD();
  }

    function drawScannerHints() {
    if (state.scanTimeLeft <= 0 || !state.started) return;
    const origin = state.nodes.find((n) => n.id === state.selectedNodeId) || state.nodes[0];
    if (!origin) return;
    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -state.time * 40;
    ctx.lineWidth = 2;
    for (const target of state.nodes) {
      if (target.id === origin.id) continue;
      if (target.charge === origin.charge) continue; // Respects same-charge rule
      ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawBridges() {
    drawScannerHints();
    const { time } = state;

    for (const bridge of state.bridges) {
      const a = state.nodes.find((n) => n.id === bridge.fromId);
      const b = state.nodes.find((n) => n.id === bridge.toId);
      if (!a || !b) continue;

      const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      grad.addColorStop(0, a.color);
      grad.addColorStop(0.5, bridge.matched ? "#ffffff" : bridge.color);
      grad.addColorStop(1, b.color);

      // Beam activation flash right after creation
      const age = Math.max(0, time - bridge.createdAt);
      const activationBoost = age < 0.65 ? (1 - age / 0.65) : 0;

      ctx.save();
      // Wide outer chromatic glow
      ctx.strokeStyle = bridge.color;
      ctx.shadowColor = bridge.color;
      ctx.shadowBlur = (bridge.matched ? 30 : 20) + activationBoost * 24;
      ctx.globalAlpha = 0.6 + activationBoost * 0.3;
      ctx.lineWidth = (bridge.matched ? 11 : 8) + activationBoost * 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Core straight laser beam
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      ctx.strokeStyle = grad;
      ctx.lineWidth = bridge.matched ? 4.5 : 3;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Bright white center filament for futuristic look
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = bridge.matched ? 1.8 : 1.2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Dual counter-traveling energy particles along the bridge
      for (let k = 0; k < 2; k++) {
        const rawT = (time * (0.65 + k * 0.2) + bridge.createdAt + k * 0.5) % 1;
        const t = k === 0 ? rawT : 1 - rawT;
        const px = a.x + (b.x - a.x) * t;
        const py = a.y + (b.y - a.y) * t;
        ctx.fillStyle = k === 0 ? "#ffffff" : bridge.color;
        ctx.shadowColor = bridge.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(px, py, bridge.matched ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
  }
  }

  function findNodeAt(x, y) {
    for (let i = state.nodes.length - 1; i >= 0; i--) {
      const n = state.nodes[i];
      if (Math.hypot(x - n.x, y - n.y) <= n.radius + 8) {
        return n;
  }
  }
    return null;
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
    drawTrees();
    drawCanopyLeaves();
    drawVines();
    drawPredatorEyes(dt);
    updateDangerMeter(dt);
    drawChasms();
    drawPlantsAndFlowers();
    drawSpores(dt);
    drawTheodolite(current);
    drawBridges();
    drawBurstParticles(dt);
    drawLaserPreview(dt);
    drawNodes(dt);

    requestAnimationFrame(loop);
  }

  function updateNodeInfoCard() {
    if (!nodeInfoCard) return;
    const node = state.nodes.find((n) => n.id === state.selectedNodeId);
    if (!node || !state.started) {
      nodeInfoCard.classList.add("hidden");
      return;
  }
    nodeInfoCard.classList.remove("hidden");
    if (infoNodeSwatch) {
      infoNodeSwatch.style.background = node.color;
      infoNodeSwatch.style.color = node.color;
  }
    if (infoNodeId) infoNodeId.textContent = node.id;
    if (infoNodePigment) {
      infoNodePigment.textContent = node.pigment;
      infoNodePigment.style.color = node.color;
  }
    if (infoNodeCharge) infoNodeCharge.textContent = String(node.charge);
    if (infoNodeStatus) infoNodeStatus.textContent = node.connected ? "Linked" : "Unlinked";
  }

  function updateTutorialGuide() {
    if (!tutorialBannerEl || !tutorialTextEl) return;
    if (shiftBtn) shiftBtn.classList.remove("tutorial-highlight");
    if (linkBtn) linkBtn.classList.remove("tutorial-highlight");

    if (!state.started || state.tutorialSkipped) {
      tutorialBannerEl.classList.add("hidden");
      return;
    }

    tutorialBannerEl.classList.remove("hidden");
    const badgeEl = tutorialBannerEl.querySelector(".tutorial-badge");

    if (state.level >= 2) {
      if (badgeEl) badgeEl.textContent = "Level 2 Strategy";
      if (state.bridgesCompleted >= state.bridgesTotal) {
        tutorialTextEl.textContent = "Canopy Mastered! All laser bridges forged across the chasm.";
      } else if (state.danger >= 65) {
        tutorialTextEl.textContent = "High Danger! Link a valid bridge now (-25% danger, -35% if pigments match).";
      } else {
        tutorialTextEl.textContent = "Avoid identical charges (40↔40, 55↔55). Match pigments for bonus points & lower danger!";
      }
      return;
    }

    if (badgeEl) badgeEl.textContent = "Level 1 Tutorial";
    let step = 0;
    let message = "Step 1/4: Click any glowing node to select it.";

    if (state.bridgesCompleted >= state.bridgesTotal) {
      step = 4;
      message = "Tutorial Complete! Take your time exploring or press Restart to replay.";
    } else if (state.hasAimed && state.targetNodeId) {
      step = 3;
      message = "Step 4/4: Press Enter or click Link to build your glowing laser bridge!";
      if (linkBtn) linkBtn.classList.add("tutorial-highlight");
    } else if (state.hasShifted && state.selectedNodeId) {
      step = 2;
      message = "Step 3/4: Drag with your mouse or hold Arrow keys to aim at another node.";
    } else if (state.selectedNodeId) {
      step = 1;
      message = "Step 2/4: Press Space or click Shift to change the node's pigment colour.";
      if (shiftBtn) shiftBtn.classList.add("tutorial-highlight");
    }

    state.tutorialStep = step;
    tutorialTextEl.textContent = message;
  }

  if (skipTutorialBtn) {
    skipTutorialBtn.addEventListener("click", () => {
      state.tutorialSkipped = true;
      updateTutorialGuide();
    });
  }
  if (replayTutorialBtn) {
    replayTutorialBtn.addEventListener("click", () => {
      state.tutorialSkipped = false;
      state.hasShifted = false;
      state.hasAimed = false;
      state.tutorialStep = 0;
      updateTutorialGuide();
    });
  }

  function updateDangerMeter(dt) {
    if (!state.started || state.isGameOver || state.bridgesCompleted >= state.bridgesTotal) return;
    const activeCount = state.predatorEyes.filter((e) => e.active).length;
    if (activeCount > 0) {
      if (state.shieldTimeLeft > 0) { state.shieldTimeLeft = Math.max(0, state.shieldTimeLeft - dt); return; } const slowMult = state.slowTimeLeft > 0 ? 0.3 : 1; if (state.slowTimeLeft > 0) state.slowTimeLeft = Math.max(0, state.slowTimeLeft - dt); if (state.scanTimeLeft > 0) state.scanTimeLeft = Math.max(0, state.scanTimeLeft - dt); const rate = (state.level >= 2 ? 2.4 : 0.7) * slowMult;
      state.danger = Math.min(100, state.danger + activeCount * rate * dt);
    } else {
      state.danger = Math.max(0, state.danger - 1.5 * dt);
    }

    const rounded = Math.round(state.danger);
    if (hudDangerEl) hudDangerEl.textContent = `${rounded}%`;
    if (dangerFillEl) dangerFillEl.style.width = `${rounded}%`;

    if (state.danger >= 100) {
      triggerGameOver();
    }
  }

  function triggerGameOver() {
    state.isGameOver = true;
    state.status = "Game Over - Spotted!";
    playInvalidSound();
    if (gameOverScoreEl) gameOverScoreEl.textContent = String(state.score);
    if (gameOverLevelEl) gameOverLevelEl.textContent = String(state.level);
    if (gameOverScreenEl) gameOverScreenEl.classList.remove("hidden");
    updateHUD();
  }

  function updateHUD() {
    if (hudLevelEl) hudLevelEl.textContent = String(state.level);
    if (hudScoreEl) hudScoreEl.textContent = String(state.score);
    if (hudBridgesEl) hudBridgesEl.textContent = `${state.bridgesCompleted} / ${state.bridgesTotal}`;
    if (hudStatusEl) hudStatusEl.textContent = state.status;
    if (hudDangerEl) hudDangerEl.textContent = `${Math.round(state.danger)}%`;
    if (dangerFillEl) dangerFillEl.style.width = `${Math.round(state.danger)}%`;
    const current = SPECTRUMS[state.spectrumIndex];
    if (spectrumNameEl) {
      spectrumNameEl.textContent = current.name;
      spectrumNameEl.style.color = current.color;
  }
    updateNodeInfoCard();
    updateTutorialGuide();
  }

  function unlockAchievement(name) {
    if (!state.achievements.includes(name)) {
      state.achievements.push(name);
    }
  }

  function showLevelComplete() {
    if (!levelCompleteScreenEl) return;
    unlockAchievement("Jungle Survivor");
    if (completeTitleEl) completeTitleEl.textContent = `Level ${state.level} Completed!`;
    if (completeScoreEl) completeScoreEl.textContent = String(state.score);
    if (completeBridgesEl) completeBridgesEl.textContent = `${state.bridgesCompleted} / ${state.bridgesTotal}`;
    if (completeAchievementsEl) {
      completeAchievementsEl.innerHTML = state.achievements
        .map((name) => `<span class="achievement-pill">★ ${name}</span>`)
        .join("");
    }
    levelCompleteScreenEl.classList.remove("hidden");
  }

  function goToNextLevel() {
    // Prevent skipping unfinished objectives
    if (state.bridgesCompleted < state.bridgesTotal) return;
    if (levelCompleteScreenEl) levelCompleteScreenEl.classList.add("hidden");
    state.level += 1;
    state.bridgesCompleted = 0;
    state.bridges = [];
    state.selectedNodeId = null;
    state.targetNodeId = null;
    state.status = "Playing";
    state.pulse = 1;
    initNodes();
    updateHUD();
  }

  function startGame() {
    state.started = true;
    state.status = "Playing";
    state.pulse = 1;
    startAmbientJungleMusic();
    updateHUD();
    if (startScreenEl) startScreenEl.classList.add("hidden");
    if (levelCompleteScreenEl) levelCompleteScreenEl.classList.add("hidden");
    if (instructionsModal) instructionsModal.classList.add("hidden");
    if (uiOverlayEl) uiOverlayEl.classList.remove("hidden");
  }

  function restartGame() {
    state.score = 0;
    state.bridgesCompleted = 0;
    state.bridges = [];
    state.spectrumIndex = 0;
    state.selectedNodeId = null;
    state.targetNodeId = null;
    state.tutorialStep = 0;
    state.hasShifted = false;
    state.hasAimed = false;
    state.status = "Playing";
    state.pulse = 1;
    if (levelCompleteScreenEl) levelCompleteScreenEl.classList.add("hidden");
    initNodes();
    updateHUD();
  }

  function goHome() {
    state.started = false;
    state.status = "Ready";
    updateHUD();
    if (uiOverlayEl) uiOverlayEl.classList.add("hidden");
    if (levelCompleteScreenEl) levelCompleteScreenEl.classList.add("hidden");
    if (instructionsModal) instructionsModal.classList.add("hidden");
    if (startScreenEl) startScreenEl.classList.remove("hidden");
  }

  window.addEventListener("resize", resize);
  canvas.addEventListener("pointermove", (e) => {
    if (!state.started) return;
    updatePointer(e.clientX, e.clientY);
    if (state.isDragging && state.selectedNodeId) {
      const origin = state.nodes.find((n) => n.id === state.selectedNodeId);
      if (origin) {
        state.aimAngle = Math.atan2(state.pointerY - origin.y, state.pointerX - origin.x);
        if (!state.hasAimed) {
          state.hasAimed = true;
          updateTutorialGuide();
  }
  }
  }
  });
  window.addEventListener("pointerup", () => {
    state.isDragging = false;
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (!state.started) return;
    updatePointer(e.clientX, e.clientY);
    const clickedNode = findNodeAt(state.pointerX, state.pointerY);
    if (clickedNode) {
      if (state.selectedNodeId === clickedNode.id) {
        state.isDragging = true;
  } else {
        state.selectedNodeId = clickedNode.id;
        state.spectrumIndex = clickedNode.spectrumIndex;
        state.isDragging = true;
        state.pulse = 1;
        playSelectSound();
        state.status = `Selected ${clickedNode.id} (${clickedNode.pigment}, Charge ${clickedNode.charge})`;
        updateHUD();
  }
  } else if (state.selectedNodeId) {
      const origin = state.nodes.find((n) => n.id === state.selectedNodeId);
      if (origin) {
        state.aimAngle = Math.atan2(state.pointerY - origin.y, state.pointerX - origin.x);
        state.isDragging = true;
  }
  } else {
      cycleSpectrum();
      state.status = "Playing";
      updateHUD();
  }
  });

  function deselectNode() {
    state.selectedNodeId = null;
    state.targetNodeId = null;
    state.tutorialStep = 0;
    state.hasShifted = false;
    state.hasAimed = false;
    state.status = "Playing";
    updateHUD();
  }

  if (deselectNodeBtn) {
    deselectNodeBtn.addEventListener("click", deselectNode);
  }

  if (gameOverRetryBtn) {
    gameOverRetryBtn.addEventListener("click", () => {
      state.danger = 0;
      state.isGameOver = false;
      if (gameOverScreenEl) gameOverScreenEl.classList.add("hidden");
      restartGame();
    });
  }
  if (gameOverHomeBtn) {
    gameOverHomeBtn.addEventListener("click", () => {
      state.danger = 0;
      state.isGameOver = false;
      if (gameOverScreenEl) gameOverScreenEl.classList.add("hidden");
      goHome();
    });
  }
  if (playBtn) {
    playBtn.addEventListener("click", startGame);
  }
  if (nextLevelBtn) {
    nextLevelBtn.addEventListener("click", goToNextLevel);
  }
  if (replayLevelBtn) {
    replayLevelBtn.addEventListener("click", restartGame);
  }
  if (soundBtn) {
    soundBtn.addEventListener("click", toggleSound);
  }
  if (linkBtn) {
    linkBtn.addEventListener("click", buildLaserBridge);
  }
  if (shiftBtn) {
    shiftBtn.addEventListener("click", shiftSelectedNodePigment);
  }
  window.addEventListener("keydown", (e) => {
    if (!state.started) return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code)) {
      e.preventDefault();
      state.keysHeld.add(e.code);
  }
    if (e.code === "Space") {
      e.preventDefault();
      shiftSelectedNodePigment();
  }
    if (e.code === "Enter") {
      e.preventDefault();
      buildLaserBridge();
  }
  });
  window.addEventListener("keyup", (e) => {
    state.keysHeld.delete(e.code);
  });
  if (restartBtn) {
    restartBtn.addEventListener("click", restartGame);
  }
  if (homeBtn) {
    homeBtn.addEventListener("click", goHome);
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

  function updatePowerUI() {
    if (slowUsesEl) slowUsesEl.textContent = String(state.powerUses.slow);
    if (scanUsesEl) scanUsesEl.textContent = String(state.powerUses.scan);
    if (shieldUsesEl) shieldUsesEl.textContent = String(state.powerUses.shield);
    if (powerSlowBtn) {
      powerSlowBtn.disabled = state.powerUses.slow <= 0;
      powerSlowBtn.classList.toggle("active", state.slowTimeLeft > 0);
    }
    if (powerScanBtn) {
      powerScanBtn.disabled = state.powerUses.scan <= 0;
      powerScanBtn.classList.toggle("active", state.scanTimeLeft > 0);
    }
    if (powerShieldBtn) {
      powerShieldBtn.disabled = state.powerUses.shield <= 0;
      powerShieldBtn.classList.toggle("active", state.shieldTimeLeft > 0);
    }
  }

  if (powerSlowBtn) {
    powerSlowBtn.addEventListener("click", () => {
      if (!state.started || state.powerUses.slow <= 0) return;
      state.powerUses.slow -= 1;
      state.slowTimeLeft = 8;
      playShiftSound();
      state.status = "Slow Time active (8s)";
      updatePowerUI();
      updateHUD();
    });
  }
  if (powerScanBtn) {
    powerScanBtn.addEventListener("click", () => {
      if (!state.started || state.powerUses.scan <= 0) return;
      state.powerUses.scan -= 1;
      state.scanTimeLeft = 6;
      playSelectSound();
      state.status = "Colour Scanner active (6s)";
      updatePowerUI();
      updateHUD();
    });
  }
  if (powerShieldBtn) {
    powerShieldBtn.addEventListener("click", () => {
      if (!state.started || state.powerUses.shield <= 0) return;
      state.powerUses.shield -= 1;
      state.shieldTimeLeft = 7;
      playBridgeSound(false);
      state.status = "Safe Shield active (7s)";
      updatePowerUI();
      updateHUD();
    });
  }
  // Settings & localStorage Progress Saving
  const SAVE_KEY = "chameleonTheodoliteSave";
  const settingsBtn = document.getElementById("settings-btn");
  const settingsModal = document.getElementById("settings-modal");
  const closeSettingsBtn = document.getElementById("close-settings-btn");
  const settingVolumeEl = document.getElementById("setting-volume");
  const settingHighscoreEl = document.getElementById("setting-highscore");
  const settingUnlockedEl = document.getElementById("setting-unlocked");

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.achievements)) {
        state.achievements = saved.achievements;
      }
      if (settingHighscoreEl) settingHighscoreEl.textContent = String(saved.highScore || 0);
      if (settingUnlockedEl) settingUnlockedEl.textContent = String(saved.unlockedLevel || 1);
      if (typeof saved.volume === "number" && settingVolumeEl) {
        settingVolumeEl.value = String(saved.volume);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  function saveProgress() {
    try {
      const prev = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
      const next = {
        highScore: Math.max(prev.highScore || 0, state.score || 0),
        unlockedLevel: Math.max(prev.unlockedLevel || 1, state.level || 1),
        achievements: Array.from(new Set([...(prev.achievements || []), ...(state.achievements || [])])),
        volume: settingVolumeEl ? Number(settingVolumeEl.value) : 0.6,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(next));
      if (settingHighscoreEl) settingHighscoreEl.textContent = String(next.highScore);
      if (settingUnlockedEl) settingUnlockedEl.textContent = String(next.unlockedLevel);
    } catch {
      // Ignore storage errors
    }
  }

  if (settingsBtn && settingsModal) {
    settingsBtn.addEventListener("click", () => {
      saveProgress();
      loadProgress();
      settingsModal.classList.remove("hidden");
    });
  }
  if (closeSettingsBtn && settingsModal) {
    closeSettingsBtn.addEventListener("click", () => {
      saveProgress();
      settingsModal.classList.add("hidden");
    });
  }
  if (settingVolumeEl) {
    settingVolumeEl.addEventListener("input", saveProgress);
  }
  loadProgress();})();
