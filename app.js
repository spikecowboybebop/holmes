/* =========================================================================
   HOLMES — Continuous End-to-End Video Re-ID Journey Theater + Ablation Lab
   Light-Studio Editorial Theme · High-DPI Retina · Articulated Gait
   ========================================================================= */

(function () {
  let t = 0;

  function setupHiDPI(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const logicalW = canvas.width;
    const logicalH = canvas.height;
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    return { ctx, W: logicalW, H: logicalH };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawCornerBrackets(ctx, x, y, w, h, len, color, lw = 1.8) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
    ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
    ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
    ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
    ctx.stroke();
  }

  function drawLightFloor(ctx, x, y, w, h, horizonY) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const grad = ctx.createLinearGradient(0, horizonY, 0, y + h);
    grad.addColorStop(0, "#f1f5f9");
    grad.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = grad;
    ctx.fillRect(x, horizonY, w, y + h - horizonY);

    ctx.strokeStyle = "rgba(100, 116, 139, 0.16)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const ly = horizonY + Math.pow(i / 4, 1.5) * (y + h - horizonY);
      ctx.beginPath(); ctx.moveTo(x, ly); ctx.lineTo(x + w, ly); ctx.stroke();
    }
    const vx = x + w * 0.5;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(vx + i * (w * 0.08), horizonY); ctx.lineTo(vx + i * (w * 0.30), y + h); ctx.stroke();
    }
    ctx.restore();
  }

  function drawTaperedLimb(ctx, x1, y1, x2, y2, r1, r2, fillStyle, strokeStyle) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x2 + nx * r2, y2 + ny * r2);
    ctx.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
    ctx.closePath();
    if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
    if (strokeStyle) { ctx.strokeStyle = strokeStyle; ctx.lineWidth = 1.3; ctx.stroke(); }
  }

  function makeCylGrad(ctx, x1, y1, x2, y2, r, colLight, colMid, colDark) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * r, ny = (dx / len) * r;
    const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;
    const g = ctx.createLinearGradient(mx - nx, my - ny, mx + nx, my + ny);
    g.addColorStop(0, colDark);
    g.addColorStop(0.45, colMid);
    g.addColorStop(1, colLight);
    return g;
  }

  function drawRealisticShoe(ctx, ax, ay, footAng, upperCol, soleCol, strokeOnly) {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(footAng);
    // Sneaker upper profile
    ctx.beginPath();
    ctx.moveTo(-4.5, -2.5);
    ctx.lineTo(2.5, -3.2);
    ctx.quadraticCurveTo(8.5, -1.5, 11.2, 1.2);
    ctx.quadraticCurveTo(11.8, 3.0, 9.5, 3.4);
    ctx.lineTo(-4.8, 3.4);
    ctx.quadraticCurveTo(-6.2, 2.2, -4.5, -2.5);
    ctx.closePath();
    if (upperCol) { ctx.fillStyle = upperCol; ctx.fill(); }
    if (strokeOnly) { ctx.strokeStyle = strokeOnly; ctx.lineWidth = 1.2; ctx.stroke(); }
    // White/light sneaker sole
    if (soleCol && !strokeOnly) {
      ctx.fillStyle = soleCol;
      ctx.fillRect(-4.8, 2.1, 15.2, 1.6);
    }
    ctx.restore();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, dashed = false) {
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 7 * Math.cos(ang - 0.45), y2 - 7 * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - 7 * Math.cos(ang + 0.45), y2 - 7 * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPedestrian(ctx, cx, footY, heightPx, opts = {}) {
    const {
      phase = 0, dir = 1,
      jacket = "#dc2626", jacketDark = "#991b1b",
      pants = "#334155", pantsDark = "#1e293b",
      skin = "#e2bfa3", hair = "#1e293b", shoe = "#1e293b",
      mode = "normal", foreshorten = 1, alpha = 1,
    } = opts;

    const s = heightPx / 136;
    const bounce = Math.abs(Math.sin(phase)) * 2.4 * s * foreshorten;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, footY - bounce);

    // Soft layered studio ground contact shadow
    if (mode !== "sobel" && mode !== "motion") {
      const shGrad = ctx.createRadialGradient(0, bounce + 2 * s, 2 * s, 0, bounce + 2 * s, 22 * s);
      shGrad.addColorStop(0, mode === "hologram" ? "rgba(13, 148, 136, 0.22)" : "rgba(15, 23, 42, 0.22)");
      shGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.ellipse(0, bounce + 2 * s, 22 * s, 5.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.scale(dir * s, s * foreshorten);

    // Derive highlight/mid/shadow tones for 3D cylindrical shading
    let cJ = jacket, cJB = jacketDark, cJL = jacket;
    let cP = pants, cPB = pantsDark, cPL = "#475569";
    let cSk = skin, cSkD = "#c69c7e", cH = hair, cSh = shoe, cSole = "#e2e8f0", st = null;

    if (jacket === "#dc2626") cJL = "#ef4444";
    else if (jacket === "#2563eb") cJL = "#3b82f6";
    else if (jacket === "#0d9488") cJL = "#14b8a6";
    else if (jacket === "#64748b") cJL = "#94a3b8";

    if (mode === "gray") {
      cJ = "#64748b"; cJB = "#475569"; cJL = "#94a3b8";
      cP = "#475569"; cPB = "#334155"; cPL = "#64748b";
      cSk = "#cbd5e1"; cSkD = "#94a3b8"; cH = "#1e293b"; cSh = "#0f172a"; cSole = "#cbd5e1";
    } else if (mode === "dark") {
      cJ = "rgba(30,41,59,0.28)"; cJB = "rgba(15,23,42,0.22)"; cJL = "rgba(51,65,85,0.28)";
      cP = "rgba(15,23,42,0.28)"; cPB = "rgba(15,23,42,0.20)"; cPL = "rgba(30,41,59,0.25)";
      cSk = "rgba(51,65,85,0.3)"; cSkD = "rgba(30,41,59,0.3)"; cH = "rgba(15,23,42,0.35)"; cSh = "rgba(15,23,42,0.32)"; cSole = null;
    } else if (mode === "llc") {
      cJ = "#334155"; cJB = "#1e293b"; cJL = "#64748b";
      cP = "#475569"; cPB = "#334155"; cPL = "#64748b";
      cSk = "#94a3b8"; cSkD = "#64748b"; cH = "#0f172a"; cSh = "#0f172a"; cSole = "#cbd5e1";
    } else if (mode === "hologram") {
      cJ = "rgba(13,148,136,0.18)"; cJB = "rgba(13,148,136,0.10)"; cJL = "rgba(45,212,191,0.24)";
      cP = "rgba(37,99,235,0.16)"; cPB = "rgba(37,99,235,0.09)"; cPL = "rgba(56,189,248,0.22)";
      cSk = "rgba(13,148,136,0.20)"; cSkD = "rgba(13,148,136,0.14)"; cH = "rgba(15,118,110,0.28)"; cSh = "rgba(37,99,235,0.20)"; cSole = null; st = "#0d9488";
    } else if (mode === "sobel") {
      cJ = cJB = cJL = cP = cPB = cPL = cSk = cSkD = cH = cSh = cSole = null; st = "#2563eb";
    } else if (mode === "motion") {
      cJ = "rgba(148,163,184,0.28)"; cJB = "rgba(148,163,184,0.18)"; cJL = "rgba(203,213,225,0.30)";
      cP = "rgba(217,119,6,0.88)"; cPB = "rgba(37,99,235,0.82)"; cPL = "rgba(251,191,36,0.92)";
      cSk = "rgba(148,163,184,0.32)"; cSkD = "rgba(100,116,139,0.3)"; cH = "rgba(100,116,139,0.34)"; cSh = "#d97706"; cSole = null;
    }

    // Natural biomechanical gait angles (with slight forward torso lean & heel-toe foot tilt)
    const hipL = Math.sin(phase) * 0.44;
    const kneeL = Math.max(0, -Math.cos(phase + 0.35)) * 0.66;
    const footL = Math.sin(phase - 0.5) * 0.24;
    const hipR = Math.sin(phase + Math.PI) * 0.44;
    const kneeR = Math.max(0, -Math.cos(phase + Math.PI + 0.35)) * 0.66;
    const footR = Math.sin(phase + Math.PI - 0.5) * 0.24;

    const shL = -hipL * 0.68, elbL = 0.24 + Math.max(0, shL) * 0.52;
    const shR = -hipR * 0.68, elbR = 0.24 + Math.max(0, shR) * 0.52;

    const hipY = -63, shY = -106;
    const leg = (hA, kA) => {
      const kx = Math.sin(hA) * 31, ky = hipY + Math.cos(hA) * 31, sA = hA - kA;
      return { kx, ky, ax: kx + Math.sin(sA) * 30, ay: ky + Math.cos(sA) * 30 };
    };
    const arm = (sA, eA) => {
      const ex = Math.sin(sA) * 22, ey = shY + Math.cos(sA) * 22, fA = sA + eA;
      return { ex, ey, hx: ex + Math.sin(fA) * 19, hy: ey + Math.cos(fA) * 19 };
    };
    const bL = leg(hipR, kneeR), fL = leg(hipL, kneeL), bA = arm(shR, elbR), fA = arm(shL, elbL);

    const shaded = mode === "normal" || mode === "gray" || mode === "llc";

    // 1. Back arm + hand
    drawTaperedLimb(ctx, -2, shY + 3, bA.ex, bA.ey, 5.2, 4.2, cJB, st);
    drawTaperedLimb(ctx, bA.ex, bA.ey, bA.hx, bA.hy, 4.0, 2.9, cJB, st);
    if (cSkD) {
      ctx.fillStyle = cSkD; ctx.beginPath(); ctx.ellipse(bA.hx, bA.hy + 2, 2.6, 3.4, 0.2, 0, Math.PI * 2); ctx.fill();
    }

    // 2. Back leg + realistic sneaker
    drawTaperedLimb(ctx, -2, hipY, bL.kx, bL.ky, 7.6, 5.5, cPB, st);
    drawTaperedLimb(ctx, bL.kx, bL.ky, bL.ax, bL.ay, 5.3, 3.6, cPB, st);
    drawRealisticShoe(ctx, bL.ax, bL.ay, footR, cSh, cSole, st);

    // 3. Contoured 3D-shaded Torso (Jacket / Hoodie with shoulder slope, waist taper & collar)
    ctx.beginPath();
    ctx.moveTo(-10, shY - 1);
    ctx.quadraticCurveTo(-1, shY - 6, 12.5, shY - 1);
    ctx.quadraticCurveTo(14, (shY + hipY) * 0.5, 10.5, hipY + 5);
    ctx.quadraticCurveTo(0, hipY + 8, -10.5, hipY + 4);
    ctx.quadraticCurveTo(-12, (shY + hipY) * 0.5, -10, shY - 1);
    ctx.closePath();
    if (cJ) {
      if (shaded) {
        const tg = ctx.createLinearGradient(-12, shY, 14, shY);
        tg.addColorStop(0, cJB); tg.addColorStop(0.55, cJ); tg.addColorStop(1, cJL);
        ctx.fillStyle = tg;
      } else {
        ctx.fillStyle = cJ;
      }
      ctx.fill();
    }
    if (st) { ctx.strokeStyle = st; ctx.lineWidth = 1.4; ctx.stroke(); }

    // Subtle jacket zipper / collar detail
    if (shaded) {
      ctx.strokeStyle = "rgba(15, 23, 42, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(4.5, shY - 2);
      ctx.lineTo(3.5, hipY + 5);
      ctx.stroke();
      // Jacket collar
      ctx.fillStyle = cJB;
      ctx.beginPath();
      ctx.ellipse(1, shY - 3.5, 6.2, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Anatomical Neck, Jawline & Profiled Head (3D shaded)
    drawTaperedLimb(ctx, 0, shY - 3, 1.5, shY - 12, 4.0, 3.6, cSkD, st);
    // Head silhouette with subtle nose/chin profile facing forward (+x)
    ctx.beginPath();
    ctx.moveTo(-5.8, shY - 22);
    ctx.quadraticCurveTo(-6.2, shY - 31, 1.5, shY - 31.5);
    ctx.quadraticCurveTo(8.5, shY - 31, 9.2, shY - 23.5);
    ctx.lineTo(10.4, shY - 20.5); // subtle nose bridge
    ctx.lineTo(9.0, shY - 19.2);
    ctx.quadraticCurveTo(8.8, shY - 13.5, 3.5, shY - 11.8); // chin/jaw
    ctx.quadraticCurveTo(-3.5, shY - 12.2, -5.8, shY - 22);
    ctx.closePath();
    if (cSk) {
      if (shaded) {
        const hg = ctx.createLinearGradient(-6, shY - 22, 10, shY - 22);
        hg.addColorStop(0, cSkD); hg.addColorStop(0.6, cSk); hg.addColorStop(1, cSk);
        ctx.fillStyle = hg;
      } else {
        ctx.fillStyle = cSk;
      }
      ctx.fill();
    }
    if (st) { ctx.strokeStyle = st; ctx.lineWidth = 1.4; ctx.stroke(); }

    // Layered realistic hair cap
    if (cH) {
      ctx.beginPath();
      ctx.moveTo(-6.2, shY - 20);
      ctx.quadraticCurveTo(-7.2, shY - 32, 1.5, shY - 32.5);
      ctx.quadraticCurveTo(9.2, shY - 32, 9.4, shY - 25.5);
      ctx.quadraticCurveTo(4.5, shY - 27, 1.2, shY - 25.2);
      ctx.quadraticCurveTo(-1.8, shY - 22.5, -2.2, shY - 18.5);
      ctx.quadraticCurveTo(-5.0, shY - 18.5, -6.2, shY - 20);
      ctx.closePath();
      ctx.fillStyle = cH;
      ctx.fill();
    }

    // 5. Front leg (3D cylindrical shaded) + sneaker
    const thighFill = shaded ? makeCylGrad(ctx, 2, hipY, fL.kx, fL.ky, 7.6, cPL, cP, cPB) : cP;
    const shinFill = shaded ? makeCylGrad(ctx, fL.kx, fL.ky, fL.ax, fL.ay, 5.4, cPL, cP, cPB) : cP;
    drawTaperedLimb(ctx, 2, hipY, fL.kx, fL.ky, 7.8, 5.6, thighFill, st);
    drawTaperedLimb(ctx, fL.kx, fL.ky, fL.ax, fL.ay, 5.4, 3.7, shinFill, st);
    drawRealisticShoe(ctx, fL.ax, fL.ay, footL, cSh, cSole, st);

    // 6. Front arm (3D cylindrical shaded) + hand
    const uArmFill = shaded ? makeCylGrad(ctx, 2, shY + 3, fA.ex, fA.ey, 5.4, cJL, cJ, cJB) : cJ;
    const fArmFill = shaded ? makeCylGrad(ctx, fA.ex, fA.ey, fA.hx, fA.hy, 4.1, cJL, cJ, cJB) : cJ;
    drawTaperedLimb(ctx, 2, shY + 3, fA.ex, fA.ey, 5.5, 4.3, uArmFill, st);
    drawTaperedLimb(ctx, fA.ex, fA.ey, fA.hx, fA.hy, 4.1, 3.0, fArmFill, st);
    if (cSk) {
      ctx.fillStyle = cSk; ctx.beginPath(); ctx.ellipse(fA.hx, fA.hy + 2.2, 2.7, 3.6, -0.15, 0, Math.PI * 2); ctx.fill();
    }

    if (mode === "hologram") {
      ctx.fillStyle = "#0d9488";
      [[2, shY - 20], [2, shY + 2], [2, hipY], [fL.kx, fL.ky], [fL.ax, fL.ay], [bL.kx, bL.ky], [bL.ax, bL.ay]].forEach(([jx, jy]) => {
        ctx.beginPath(); ctx.arc(jx, jy, 2.4, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.restore();
  }

  // =========================================================================
  // CENTERPIECE: CONTINUOUS 6-STAGE END-TO-END VIDEO RE-ID JOURNEY
  // =========================================================================
  const jCanvas = document.getElementById("journeyCanvas");
  const jS = setupHiDPI(jCanvas);
  const scrubEl = document.getElementById("journeyScrub");
  const playBtn = document.getElementById("playPauseBtn");
  const sabToggle = document.getElementById("liveSabotageToggle");

  let scenario = "street"; // street | drone
  let isPlaying = true;
  let progress = 0; // 0 .. 600 (100 per stage)
  let sabotaged = false;
  const SPEEDS = [0.6, 1.0, 1.5];
  let speedIdx = 1;

  document.getElementById("speedBtn").addEventListener("click", function () {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    this.textContent = "Speed: " + SPEEDS[speedIdx] + "\u00d7";
  });

  const STAGE_COPY = {
    street: [
      {
        title: "Stage 1: Raw Query Video Arrives From Camera 1",
        desc: "At 9:14 AM, Camera 1 films Alex walking in a red jacket and briefly passing behind a concrete pillar. Instead of taking one still photo, HOLMES samples 16 evenly spaced frames across the full walk.",
      },
      {
        title: "Stage 2: Breaking the Video into Biometric & Motion Clues",
        desc: "HOLMES zooms in 2.25\u00d7 sharper and extracts three clothing-proof clues: a dedicated Head & Hair close-up, a Legs & Stride close-up, and Frame-to-Frame Motion (\u0394t) that tracks walking speed while ignoring static fabric.",
      },
      {
        title: "Stage 3: Spotting the Pillar & Imagining the Missing Steps",
        desc: "The Quality Detector automatically notices frames 5\u20138 are blocked by the pillar. Rather than deleting them and breaking Alex's stride, the World-Model Predictor imagines the missing steps from clean neighbor frames 4 & 9.",
      },
      {
        title: "Stage 4: Stripping Away Shirt-Color Shortcuts",
        desc: "An adversarial 'Shirt Detective' tries to guess Alex's jacket color from the features. HOLMES is trained to make the detective 50/50 blind to clothing\u2014leaving only body geometry, head shape, and walking rhythm.",
      },
      {
        title: "Stage 5: Merging Into One Compact Identity Fingerprint",
        desc: "The repaired Head, Legs, Kinematics, and Holistic streams combine into a single normalized Identity Fingerprint vector\u2014ready to compare honestly one-by-one against every person filmed on Camera 2.",
      },
      {
        title: "Stage 6: Searching Camera 2 Gallery & Finding Real Alex!",
        desc: "Pure cosine similarity scans all four afternoon Camera 2 clips. Even though Alex changed into a Blue Hoodie while a Stranger wears a Red Jacket, HOLMES locks onto Real Alex with 94% match confidence!",
      },
    ],
    drone: [
      {
        title: "Stage 1: Dark High-Altitude Drone Clip Arrives",
        desc: "A nighttime drone at 95m altitude films a person from steeply overhead. To normal eyes and standard AI, the person looks like a tiny, dark, squished silhouette.",
      },
      {
        title: "Stage 2: Splitting Into 6 Zero-Parameter Physics Channels",
        desc: "Without special hardware, HOLMES expands every dark frame into Local Brightness (equalizing shadows), Sobel Outlines (crisp body silhouette), and Temporal Motion (glowing walking legs).",
      },
      {
        title: "Stage 3: Subtracting Camera Angle & Lowering the Mental Camera",
        desc: "HOLMES explicitly subtracts the 'Drone Camera-Angle Signal' from the identity vector, then uses its World-Model Predictor to mentally lower the camera from 80\u00b0 overhead down to 8\u00b0 street level.",
      },
      {
        title: "Stage 4: Aligning Body Bands (Head / Chest / Waist / Legs)",
        desc: "HOLMES slices the aligned pedestrian into 4 overlapping horizontal body bands so fine local details match even if part of the person is obscured from above.",
      },
      {
        title: "Stage 5: Building the Ground-Aligned Identity Fingerprint",
        desc: "The clean global identity, mentally canonicalized ground-view prediction, and 4 body-band cues merge into one normalized Identity Fingerprint for street-camera search.",
      },
      {
        title: "Stage 6: Searching Ground Street Cameras & Finding the Match!",
        desc: "HOLMES compares the drone's ground-aligned fingerprint against street-level CCTV clips using pure cosine similarity\u2014matching the exact person from 95m in the air down to street level!",
      },
    ],
  };

  function updateStageUI() {
    const st = Math.min(5, Math.floor(progress / 100));
    scrubEl.value = Math.round(progress);
    document.querySelectorAll("#stageStepper .step-tab").forEach((tab, i) => {
      tab.classList.toggle("active", i === st);
      tab.classList.toggle("done", i < st);
    });
    const info = STAGE_COPY[scenario][st];
    document.getElementById("stageBadge").textContent = `Stage ${st + 1} of 6`;
    document.getElementById("stageTitle").textContent = info.title;
    document.getElementById("stageDesc").textContent =
      sabotaged && st >= 2
        ? scenario === "street"
          ? "SABOTAGED (Normal AI): Anti-clothing rule and pillar repair are OFF! The model drops blocked frames, memorizes the Red Jacket, and gets fooled by the Stranger in Stage 6."
          : "SABOTAGED (Normal AI): Physics night-vision, viewpoint subtraction, and 4 body bands are OFF! Overhead foreshortening ruins the street-camera match in Stage 6."
        : info.desc;
  }

  document.querySelectorAll(".scen-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".scen-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      scenario = b.dataset.scen;
      progress = 0;
      document.getElementById("sabotageLabel").textContent =
        scenario === "street"
          ? 'Turn OFF "Ignore Clothes & Repair" (Normal AI)'
          : 'Turn OFF "Night Physics & View Translation" (Normal AI)';
      updateStageUI();
    });
  });

  document.querySelectorAll("#stageStepper .step-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      progress = parseInt(tab.dataset.stage, 10) * 100 + 2;
      updateStageUI();
    });
  });

  scrubEl.addEventListener("input", (e) => {
    progress = parseFloat(e.target.value);
    updateStageUI();
  });

  playBtn.addEventListener("click", () => {
    isPlaying = !isPlaying;
    playBtn.textContent = isPlaying ? "Pause" : "Play";
  });

  document.getElementById("restartBtn").addEventListener("click", () => {
    progress = 0;
    isPlaying = true;
    playBtn.textContent = "Pause";
    updateStageUI();
  });

  sabToggle.addEventListener("change", (e) => {
    sabotaged = e.target.checked;
    const box = document.querySelector(".live-sabotage-box");
    box.classList.toggle("sabotaged", sabotaged);
    document.getElementById("sabotageHint").textContent = sabotaged
      ? "Key HOLMES mechanisms are OFF! Jump to Stage 6 to watch the gallery match fail."
      : "Currently running full HOLMES. Toggle this ON to watch what happens when key mechanisms are removed!";
    updateStageUI();
  });

  function renderJourney() {
    const { ctx, W, H } = jS;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    const stage = Math.min(5, Math.floor(progress / 100));
    const localP = (progress % 100) / 100; // 0..1 inside current stage

    // Subtle top progress ribbon inside canvas
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, 0, W, 6);
    ctx.fillStyle = sabotaged ? "#dc2626" : "#2563eb";
    ctx.fillRect(0, 0, W * (progress / 600), 6);

    if (stage === 0) renderStage1(ctx, W, H, localP);
    else if (stage === 1) renderStage2(ctx, W, H, localP);
    else if (stage === 2) renderStage3(ctx, W, H, localP);
    else if (stage === 3) renderStage4(ctx, W, H, localP);
    else if (stage === 4) renderStage5(ctx, W, H, localP);
    else renderStage6(ctx, W, H, localP);
  }

  // STAGE 1: RAW QUERY VIDEO -> 16-FRAME FILMSTRIP
  function renderStage1(ctx, W, H, p) {
    // Left: Live Camera Feed
    roundRect(ctx, 26, 30, 380, 370, 14);
    ctx.fillStyle = scenario === "drone" ? "#cbd5e1" : "#f8fafc";
    ctx.fill();
    if (scenario === "street") drawLightFloor(ctx, 26, 30, 380, 370, 240);
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.fillStyle = "#dc2626";
    ctx.beginPath(); ctx.arc(46, 54, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#334155";
    ctx.font = "700 11px 'JetBrains Mono', monospace";
    ctx.fillText(scenario === "street" ? "CAM-01 (STREET) \u00b7 09:14:22" : "UAV-01 (DRONE 95m) \u00b7 22:41:08", 58, 58);

    // Walking person moving continuously left -> right across camera
    const walkX = 76 + p * 270;
    const pillarL = 178, pillarW = 74;
    const behind = scenario === "street" && walkX > pillarL - 4 && walkX < pillarL + pillarW + 4;

    if (!behind) {
      drawPedestrian(ctx, walkX, 345, 175, {
        phase: t * 4.2,
        jacket: "#dc2626", jacketDark: "#991b1b",
        mode: scenario === "drone" ? "dark" : "normal",
        foreshorten: scenario === "drone" ? 0.56 : 1,
      });
    }
    if (scenario === "street") {
      const g = ctx.createLinearGradient(pillarL, 0, pillarL + pillarW, 0);
      g.addColorStop(0, "#cbd5e1"); g.addColorStop(0.4, "#e2e8f0"); g.addColorStop(1, "#94a3b8");
      ctx.fillStyle = g;
      ctx.fillRect(pillarL, 84, pillarW, 264);
      ctx.strokeStyle = "#94a3b8"; ctx.strokeRect(pillarL, 84, pillarW, 264);
      ctx.fillStyle = "#475569"; ctx.font = "700 9.5px 'JetBrains Mono', monospace";
      ctx.fillText("PILLAR", pillarL + 17, 106);
    }

    drawArrow(ctx, 422, 215, 474, 215, "#2563eb");

    // Right: Sampling 6 representative frames from the 16-frame clip
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 14px 'Inter', sans-serif";
    ctx.fillText("Sampling 16 Evenly Spaced Frames", 494, 58);
    ctx.fillStyle = "#475569";
    ctx.font = "500 12px 'Inter', sans-serif";
    ctx.fillText("Captures the person's complete walking cycle from start to finish.", 494, 78);

    const revealed = Math.max(1, Math.ceil(p * 6));
    for (let i = 0; i < 6; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      const fx = 494 + col * 160, fy = 102 + row * 154;
      const active = i < revealed;
      roundRect(ctx, fx, fy, 144, 138, 10);
      ctx.fillStyle = active ? (scenario === "drone" ? "#cbd5e1" : "#f8fafc") : "#f1f5f9";
      ctx.fill();
      ctx.strokeStyle = active ? "#2563eb" : "#e2e8f0";
      ctx.lineWidth = active ? 1.6 : 1;
      ctx.stroke();

      if (active) {
        const isPillarFrame = scenario === "street" && (i === 2 || i === 3);
        if (isPillarFrame) {
          ctx.fillStyle = "#cbd5e1";
          ctx.fillRect(fx + 44, fy + 22, 56, 94);
          ctx.fillStyle = "#dc2626";
          ctx.font = "700 9.5px 'JetBrains Mono', monospace";
          ctx.fillText("BLOCKED", fx + 48, fy + 74);
        } else {
          drawPedestrian(ctx, fx + 72, fy + 116, 92, {
            phase: i * 1.1 + t * 1.5,
            jacket: "#dc2626", jacketDark: "#991b1b",
            mode: scenario === "drone" ? "dark" : "normal",
            foreshorten: scenario === "drone" ? 0.56 : 1,
          });
        }
        ctx.fillStyle = "#334155";
        ctx.font = "600 9.5px 'JetBrains Mono', monospace";
        ctx.fillText("Frame " + (i * 3 + 1), fx + 10, fy + 130);
      }
    }
  }

  // STAGE 2: EXTRACTING VISUAL CLUES (BIOMETRIC CROPS vs 6-CH PHYSICS)
  function renderStage2(ctx, W, H, p) {
    // Left: Source frame
    roundRect(ctx, 26, 44, 240, 352, 12);
    ctx.fillStyle = scenario === "drone" ? "#cbd5e1" : "#f8fafc";
    ctx.fill();
    if (scenario === "street") drawLightFloor(ctx, 26, 44, 240, 352, 246);
    ctx.strokeStyle = "#cbd5e1"; ctx.stroke();

    drawPedestrian(ctx, 146, 354, 210, {
      phase: t * 3.4, jacket: "#dc2626", jacketDark: "#991b1b",
      mode: scenario === "drone" ? "dark" : "normal",
      foreshorten: scenario === "drone" ? 0.56 : 1,
    });

    if (scenario === "street") {
      drawCornerBrackets(ctx, 108, 128, 76, 56, 9, "#0d9488", 2.2);
      drawCornerBrackets(ctx, 94, 250, 104, 106, 10, "#2563eb", 2.2);

      // 3 Animated Extracted Clue Cards sliding in from left
      const cards = [
        { y: 44, title: "1. Head & Hair Close-Up (2.25\u00d7 Zoom)", desc: "Extracts hair, cranial contour & facial shape\u2014never changes with outfits.", col: "#0d9488", draw: "head" },
        { y: 168, title: "2. Legs & Stride Close-Up", desc: "Captures leg proportions, stance width & footwear (#1 cloth-free clue).", col: "#2563eb", draw: "legs" },
        { y: 292, title: "3. Frame-to-Frame Walking Motion (\u0394t)", desc: "Subtracts consecutive frames so static shirt color vanishes, leaving pure gait rhythm.", col: "#d97706", draw: "wave" },
      ];
      cards.forEach((c, idx) => {
        const slide = Math.min(1, Math.max(0, (p - idx * 0.18) * 2.2));
        const cx = 340 + (1 - slide) * 40;
        ctx.save();
        ctx.globalAlpha = 0.25 + slide * 0.75;
        roundRect(ctx, cx, c.y, 630, 104, 12);
        ctx.fillStyle = "#f8fafc"; ctx.fill();
        ctx.strokeStyle = c.col; ctx.lineWidth = 1.6; ctx.stroke();

        ctx.fillStyle = "#0f172a"; ctx.font = "700 13.5px 'Inter', sans-serif";
        ctx.fillText(c.title, cx + 20, c.y + 34);
        ctx.fillStyle = "#475569"; ctx.font = "500 12px 'Inter', sans-serif";
        ctx.fillText(c.desc, cx + 20, c.y + 58);

        if (c.draw === "wave") {
          ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let x = cx + 20; x < cx + 590; x += 3) {
            const wy = c.y + 82 + Math.sin(x * 0.06 + t * 5) * 10;
            if (x === cx + 20) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        } else {
          ctx.fillStyle = c.col; ctx.font = "700 11px 'JetBrains Mono', monospace";
          ctx.fillText("STATUS: EXTRACTED \u2713", cx + 20, c.y + 86);
        }
        ctx.restore();
      });

      drawArrow(ctx, 184, 156, 332, 96, "#0d9488");
      drawArrow(ctx, 198, 300, 332, 220, "#2563eb");
      drawArrow(ctx, 266, 340, 332, 344, "#d97706");
    } else {
      // Drone Mode: Fan out into 4 synchronized physics channels!
      ctx.fillStyle = "#0f172a"; ctx.font = "700 14px 'Inter', sans-serif";
      ctx.fillText("Zero-Parameter 6-Channel Night-Vision Expansion", 324, 48);
      const chans = [
        { name: "RGB (Raw Night)", mode: "dark", col: "#64748b", note: "Faded in darkness" },
        { name: "Local Brightness", mode: "llc", col: "#0f172a", note: "Shadows equalized" },
        { name: "Sobel Outlines", mode: "sobel", col: "#2563eb", note: "Sharp body edges" },
        { name: "Motion Flow (\u0394t)", mode: "motion", col: "#d97706", note: "Walking legs glow" },
      ];
      chans.forEach((ch, idx) => {
        const bx = 324 + idx * 164;
        const rev = sabotaged && idx > 0 ? 0.25 : Math.min(1, Math.max(0.15, (p - idx * 0.14) * 2.5));
        ctx.save(); ctx.globalAlpha = rev;
        roundRect(ctx, bx, 72, 150, 316, 12);
        ctx.fillStyle = ch.mode === "dark" ? "#cbd5e1" : "#f8fafc"; ctx.fill();
        ctx.strokeStyle = ch.col; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = "#0f172a"; ctx.font = "700 11.5px 'Inter', sans-serif";
        ctx.fillText(ch.name, bx + 12, 96);
        drawPedestrian(ctx, bx + 75, 290, 145, { phase: t * 3.4, mode: ch.mode, foreshorten: 0.56 });
        ctx.fillStyle = "#475569"; ctx.font = "600 10.5px 'Inter', sans-serif";
        ctx.fillText(ch.note, bx + 12, 366);
        ctx.restore();
      });
      drawArrow(ctx, 270, 220, 316, 220, "#2563eb");
    }
  }

  // STAGE 3: REPAIRING BLOCKED FRAMES (STREET) OR LOWERING CAMERA ANGLE (DRONE)
  function renderStage3(ctx, W, H, p) {
    if (scenario === "street") {
      ctx.fillStyle = "#0f172a"; ctx.font = "700 15px 'Inter', sans-serif";
      ctx.fillText(
        sabotaged ? "SABOTAGED: Blocked Frames Are Deleted (Stride Rhythm Breaks!)" : "World-Model Predictor Imagines Missing Steps Behind the Pillar",
        26, 38
      );

      // Top corridor with person walking behind pillar
      roundRect(ctx, 26, 54, W - 52, 190, 12);
      ctx.fillStyle = "#f8fafc"; ctx.fill();
      drawLightFloor(ctx, 26, 54, W - 52, 190, 168);
      ctx.strokeStyle = "#cbd5e1"; ctx.stroke();

      const walkX = 90 + p * 800;
      const pL = 390, pW = 210;
      const behind = walkX > pL - 6 && walkX < pL + pW + 6;
      if (!behind) {
        drawPedestrian(ctx, walkX, 232, 126, { phase: t * 4.2, jacket: "#dc2626", jacketDark: "#991b1b" });
      }
      const g = ctx.createLinearGradient(pL, 0, pL + pW, 0);
      g.addColorStop(0, "#cbd5e1"); g.addColorStop(0.35, "#e2e8f0"); g.addColorStop(1, "#94a3b8");
      ctx.fillStyle = g; ctx.fillRect(pL, 56, pW, 186);
      ctx.strokeStyle = "#94a3b8"; ctx.strokeRect(pL, 56, pW, 186);
      ctx.fillStyle = "#334155"; ctx.font = "700 11px 'JetBrains Mono', monospace";
      ctx.fillText("PILLAR (FRAMES 5\u20138 BLOCKED)", pL + 16, 78);

      if (behind && !sabotaged) {
        drawPedestrian(ctx, walkX, 232, 126, { phase: t * 4.2, mode: "hologram" });
      } else if (behind && sabotaged) {
        ctx.fillStyle = "#dc2626"; ctx.font = "700 13px 'Inter', sans-serif";
        ctx.fillText("\u2717 FRAMES DROPPED", pL + 36, 154);
      }

      // Bottom: 12-frame quality attention bar chart + rollout arcs
      const baseY = 384, maxH = 88;
      for (let i = 0; i < 12; i++) {
        const bx = 42 + i * 78;
        const blk = i >= 4 && i <= 7;
        const q = blk ? 0.16 : 0.78 + 0.14 * Math.sin(i * 1.1);
        ctx.fillStyle = blk ? "#fecaca" : "#2563eb";
        roundRect(ctx, bx, baseY - q * maxH, 54, q * maxH, 6);
        ctx.fill();

        if (blk && !sabotaged) {
          const rec = Math.min(1, p * 1.4) * 0.78 * maxH;
          ctx.fillStyle = "#0d9488";
          roundRect(ctx, bx, baseY - rec, 54, rec, 6);
          ctx.fill();
        } else if (blk && sabotaged) {
          ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(bx + 12, baseY - 40); ctx.lineTo(bx + 42, baseY - 10);
          ctx.moveTo(bx + 42, baseY - 40); ctx.lineTo(bx + 12, baseY - 10);
          ctx.stroke();
        }
        ctx.fillStyle = "#475569"; ctx.font = "600 10.5px 'JetBrains Mono', monospace";
        ctx.fillText("t" + (i + 1), bx + 18, baseY + 18);
      }
      if (!sabotaged) {
        const lx = 42 + 3 * 78 + 27, rx = 42 + 8 * 78 + 27, mx = (lx + rx) / 2;
        ctx.strokeStyle = "#0d9488"; ctx.setLineDash([5, 4]); ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(lx, baseY - 82); ctx.quadraticCurveTo(mx, baseY - 118, mx - 30, baseY - 76);
        ctx.moveTo(rx, baseY - 82); ctx.quadraticCurveTo(mx, baseY - 118, mx + 30, baseY - 76);
        ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = "#0f766e"; ctx.font = "700 11px 'Inter', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Predictor P\u03c6 rolls out missing gait features from clean frames t4 & t9", mx, baseY - 106);
        ctx.textAlign = "left";
      }
    } else {
      // Drone Mode: Viewpoint Subtraction + Animated Camera Frustum Lowering 80° -> 8°
      const frac = sabotaged ? 0 : Math.min(1, p * 1.15);
      // Left: Viewpoint Subtraction Card
      roundRect(ctx, 26, 44, 410, 352, 14);
      ctx.fillStyle = "#f8fafc"; ctx.fill();
      ctx.strokeStyle = "#cbd5e1"; ctx.stroke();

      ctx.fillStyle = "#0f172a"; ctx.font = "700 14px 'Inter', sans-serif";
      ctx.fillText("Step A: Subtract Camera-Angle Bias", 46, 80);

      const eqBoxes = [
        { y: 108, label: "Raw Drone Fingerprint", val: "Mixes Identity + Steep Angle", col: "#d97706", bg: "#fffbeb" },
        { y: 196, label: "\u2212 Detected Camera-Angle Signal", val: sabotaged ? "SKIPPED (Sabotaged!)" : "Isolated & Subtracted Out", col: "#dc2626", bg: "#fef2f2" },
        { y: 284, label: "= Clean Person Identity", val: sabotaged ? "Still Corrupted by Drone Angle" : "Ready for Street Comparison!", col: "#0d9488", bg: "#f0fdfa" },
      ];
      eqBoxes.forEach((b) => {
        roundRect(ctx, 46, b.y, 370, 68, 10);
        ctx.fillStyle = b.bg; ctx.fill();
        ctx.strokeStyle = b.col; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = "#0f172a"; ctx.font = "700 12.5px 'Inter', sans-serif";
        ctx.fillText(b.label, 62, b.y + 28);
        ctx.fillStyle = "#475569"; ctx.font = "500 11.5px 'Inter', sans-serif";
        ctx.fillText(b.val, 62, b.y + 50);
      });

      drawArrow(ctx, 442, 220, 480, 220, "#2563eb");

      // Right: 3D Mental Camera Lowering Frustum
      roundRect(ctx, 488, 44, 486, 352, 14);
      ctx.fillStyle = "#ffffff"; ctx.fill();
      drawLightFloor(ctx, 488, 44, 486, 352, 240);
      ctx.strokeStyle = "#cbd5e1"; ctx.stroke();

      ctx.fillStyle = "#0f172a"; ctx.font = "700 14px 'Inter', sans-serif";
      ctx.fillText("Step B: Mentally Lower Drone View to Street Level", 510, 80);

      const camAngle = (1 - frac) * 72 + 8;
      const rad = (camAngle * Math.PI) / 180;
      const pivX = 790, pivY = 338, dist = 210;
      const camX = pivX - Math.cos(rad) * dist, camY = pivY - Math.sin(rad) * dist;

      ctx.strokeStyle = "rgba(37,99,235,0.3)"; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.arc(pivX, pivY, dist, Math.PI, Math.PI * 1.48); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(37,99,235,0.08)";
      ctx.beginPath(); ctx.moveTo(camX, camY);
      ctx.lineTo(pivX - 30, pivY - 170 * (0.48 + frac * 0.52));
      ctx.lineTo(pivX + 34, pivY + 8); ctx.closePath(); ctx.fill();

      ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(camX, camY, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1e40af"; ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.fillText(Math.round(camAngle) + "\u00b0", camX - 28, camY - 14);

      drawPedestrian(ctx, pivX, pivY, 178, {
        phase: t * 3.2, jacket: "#0d9488", jacketDark: "#115e59",
        foreshorten: 0.48 + frac * 0.52,
      });
    }
  }

  // STAGE 4: STRIPPING SHORTCUTS (ANTI-CLOTHING ADVERSARIAL GAME / 4-BANDS)
  function renderStage4(ctx, W, H, p) {
    const cleanP = sabotaged ? 0 : Math.min(1, p * 1.25);

    // Left: Adversarial Shirt Detective / 4-Band Slicer
    roundRect(ctx, 26, 36, 440, 368, 14);
    ctx.fillStyle = "#f8fafc"; ctx.fill();
    ctx.strokeStyle = "#cbd5e1"; ctx.stroke();

    if (scenario === "street") {
      ctx.fillStyle = "#0f172a"; ctx.font = "700 15px 'Inter', sans-serif";
      ctx.fillText("The 'Shirt Detective' Adversarial Test", 48, 72);
      ctx.fillStyle = "#475569"; ctx.font = "500 12px 'Inter', sans-serif";
      ctx.fillText("A mini detective tries to guess the shirt color from HOLMES's features.", 48, 94);

      const shirtGuess = 96 - cleanP * 46; // drops 96% -> 50% (random!)
      const idKeep = 78 + cleanP * 18; // rises 78% -> 96%

      // Gauge 1: Shirt Color Guess
      ctx.fillStyle = "#0f172a"; ctx.font = "700 12.5px 'Inter', sans-serif";
      ctx.fillText("Can Detective Guess Shirt Color?", 48, 146);
      ctx.fillStyle = shirtGuess > 65 ? "#dc2626" : "#0d9488";
      ctx.font = "700 14px 'JetBrains Mono', monospace";
      ctx.fillText(Math.round(shirtGuess) + "%" + (shirtGuess <= 55 ? " (50/50 Blind!)" : " (Cheating!)"), 280, 146);
      ctx.fillStyle = "#e2e8f0"; roundRect(ctx, 48, 158, 392, 18, 9); ctx.fill();
      ctx.fillStyle = shirtGuess > 65 ? "#dc2626" : "#0d9488";
      roundRect(ctx, 48, 158, 392 * (shirtGuess / 100), 18, 9); ctx.fill();

      // Gauge 2: Identity Clue Strength
      ctx.fillStyle = "#0f172a"; ctx.font = "700 12.5px 'Inter', sans-serif";
      ctx.fillText("Body, Head & Gait Identity Signal:", 48, 224);
      ctx.fillStyle = "#2563eb"; ctx.font = "700 14px 'JetBrains Mono', monospace";
      ctx.fillText(Math.round(idKeep) + "%", 280, 224);
      ctx.fillStyle = "#e2e8f0"; roundRect(ctx, 48, 236, 392, 18, 9); ctx.fill();
      ctx.fillStyle = "#2563eb";
      roundRect(ctx, 48, 236, 392 * (idKeep / 100), 18, 9); ctx.fill();

      roundRect(ctx, 48, 290, 392, 86, 10);
      ctx.fillStyle = sabotaged ? "#fef2f2" : "#f0fdfa"; ctx.fill();
      ctx.strokeStyle = sabotaged ? "#fca5a5" : "#99f6e4"; ctx.stroke();
      ctx.fillStyle = sabotaged ? "#991b1b" : "#115e59";
      ctx.font = "600 12px 'Inter', sans-serif";
      ctx.fillText(sabotaged ? "\u2717 Without this rule, Red Jacket stays baked in!" : "\u2713 Result: Shirt color is completely erased!", 64, 322);
      ctx.font = "500 11.5px 'Inter', sans-serif";
      ctx.fillText(sabotaged ? "Accuracy drops \u22122.4 to \u22123.5 pts on strangers." : "Only clothing-proof biometrics remain.", 64, 346);
    } else {
      ctx.fillStyle = "#0f172a"; ctx.font = "700 15px 'Inter', sans-serif";
      ctx.fillText("4 Overlapping Horizontal Body Bands", 48, 72);
      drawPedestrian(ctx, 160, 366, 235, { phase: t * 3.0, jacket: "#0d9488", jacketDark: "#115e59" });
      const bands = ["Band 1: Head & Shoulders", "Band 2: Upper Torso", "Band 3: Waist & Hips", "Band 4: Legs & Shoes"];
      bands.forEach((b, i) => {
        const by = 114 + i * 62;
        if (!sabotaged) {
          ctx.fillStyle = "rgba(37, 99, 235, 0.09)";
          ctx.fillRect(102, by, 116, 58);
          ctx.strokeStyle = "#2563eb"; ctx.strokeRect(102, by, 116, 58);
        }
        ctx.fillStyle = sabotaged ? "#94a3b8" : "#0f172a";
        ctx.font = "600 12px 'Inter', sans-serif";
        ctx.fillText(b, 236, by + 34);
      });
    }

    // Right: Animated Embedding Space Re-Clustering Live!
    roundRect(ctx, 492, 36, 482, 368, 14);
    ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.strokeStyle = "#cbd5e1"; ctx.stroke();

    ctx.fillStyle = "#0f172a"; ctx.font = "700 14px 'Inter', sans-serif";
    ctx.fillText(sabotaged ? "Embedding Map: Grouped by Shirt Color (Wrong!)" : "Embedding Map: Grouped by Real Identity (Correct!)", 514, 70);

    // 2 Cluster Halos
    const c1 = { x: 630, y: 230 }, c2 = { x: 840, y: 230 };
    [c1, c2].forEach((c, i) => {
      ctx.fillStyle = sabotaged ? (i === 0 ? "rgba(220,38,38,0.08)" : "rgba(37,99,235,0.08)") : "rgba(13,148,136,0.08)";
      ctx.strokeStyle = sabotaged ? (i === 0 ? "#fca5a5" : "#93c5fd") : "#5eead4";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(c.x, c.y, 78, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#334155"; ctx.font = "700 11.5px 'Inter', sans-serif"; ctx.textAlign = "center";
      ctx.fillText(sabotaged ? (i === 0 ? "Red Jacket Group" : "Blue Hoodie Group") : (i === 0 ? "Alex (Any Outfit!)" : "Stranger (Any Outfit!)"), c.x, c.y - 88);
    });
    ctx.textAlign = "left";

    // Points morph smoothly from shirt clusters -> identity clusters
    const pts = [
      { id: 0, col: "#dc2626", a: 0.4 }, { id: 0, col: "#2563eb", a: 2.2 }, { id: 0, col: "#dc2626", a: 4.1 },
      { id: 1, col: "#dc2626", a: 1.0 }, { id: 1, col: "#2563eb", a: 3.1 }, { id: 1, col: "#2563eb", a: 5.0 },
    ];
    pts.forEach((pt) => {
      const shirtX = pt.col === "#dc2626" ? c1.x : c2.x;
      const idX = pt.id === 0 ? c1.x : c2.x;
      const px = shirtX + cleanP * (idX - shirtX) + Math.cos(pt.a + t) * 32;
      const py = 230 + Math.sin(pt.a + t) * 32;
      ctx.fillStyle = pt.col; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
      if (pt.id === 0) { ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      else { ctx.fillRect(px - 8, py - 8, 16, 16); ctx.strokeRect(px - 8, py - 8, 16, 16); }
    });
    ctx.fillStyle = "#64748b"; ctx.font = "500 11px 'Inter', sans-serif";
    ctx.fillText("Circle = Alex   \u00b7   Square = Stranger   \u00b7   Color = Jacket Color", 584, 382);
  }

  // STAGE 5: MERGING INTO ONE COMPACT IDENTITY FINGERPRINT
  function renderStage5(ctx, W, H, p) {
    const inputs = scenario === "street"
      ? [
          { y: 66, label: "Head & Hair Clues", col: "#0d9488" },
          { y: 146, label: "Legs & Stride Clues", col: "#2563eb" },
          { y: 226, label: "Repaired Walking Rhythm", col: "#d97706" },
          { y: 306, label: "Holistic Body Proportions", col: "#6366f1" },
        ]
      : [
          { y: 66, label: "Clean Global Identity", col: "#0d9488" },
          { y: 146, label: "Ground-View Prediction (P\u03c6)", col: "#2563eb" },
          { y: 226, label: "Upper Body Bands (1 & 2)", col: "#6366f1" },
          { y: 306, label: "Lower Body Bands (3 & 4)", col: "#d97706" },
        ];

    inputs.forEach((inp, idx) => {
      roundRect(ctx, 34, inp.y, 260, 56, 10);
      ctx.fillStyle = "#f8fafc"; ctx.fill();
      ctx.strokeStyle = inp.col; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = "#0f172a"; ctx.font = "700 12.5px 'Inter', sans-serif";
      ctx.fillText(inp.label, 52, inp.y + 33);

      // Curved converging flow lines with animated glowing packet
      const sx = 294, sy = inp.y + 28, ex = 478, ey = 216;
      ctx.strokeStyle = "rgba(148,163,184,0.45)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(390, sy, 390, ey, ex, ey); ctx.stroke();

      const u = ((t * 0.9 + idx * 0.2) % 1);
      const bx = (1 - u) * (1 - u) * (1 - u) * sx + 3 * (1 - u) * (1 - u) * u * 390 + 3 * (1 - u) * u * u * 390 + u * u * u * ex;
      const by = (1 - u) * (1 - u) * (1 - u) * sy + 3 * (1 - u) * (1 - u) * u * sy + 3 * (1 - u) * u * u * ey + u * u * u * ey;
      ctx.fillStyle = inp.col; ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill();
    });

    // Center-Right: Final Compact Identity Fingerprint Card
    roundRect(ctx, 484, 72, 474, 290, 16);
    ctx.fillStyle = sabotaged ? "#fef2f2" : "#eff6ff"; ctx.fill();
    ctx.strokeStyle = sabotaged ? "#dc2626" : "#2563eb"; ctx.lineWidth = 2.2; ctx.stroke();

    ctx.fillStyle = "#0f172a"; ctx.font = "700 16px 'Inter', sans-serif";
    ctx.fillText(sabotaged ? "Corrupted Fingerprint (Biased)" : "Final Identity Fingerprint Ready!", 514, 114);
    ctx.fillStyle = "#475569"; ctx.font = "500 12.5px 'Inter', sans-serif";
    ctx.fillText("Every video clip becomes one compact mathematical signature.", 514, 138);

    // 16 Animated Normalized Vector Bars
    const bars = [0.78, 0.34, 0.91, 0.56, 0.25, 0.88, 0.64, 0.42, 0.95, 0.30, 0.72, 0.61, 0.85, 0.48, 0.69, 0.52];
    const barScale = Math.min(1, p * 1.4);
    bars.forEach((v, i) => {
      const bx = 514 + i * 26;
      const bh = v * 116 * barScale;
      ctx.fillStyle = sabotaged ? "#dc2626" : i % 3 === 0 ? "#0d9488" : "#2563eb";
      roundRect(ctx, bx, 286 - bh, 18, bh, 4);
      ctx.fill();
    });

    ctx.fillStyle = sabotaged ? "#991b1b" : "#1e40af";
    ctx.font = "700 12px 'JetBrains Mono', monospace";
    ctx.fillText("PURE COSINE SIMILARITY  \u2192  READY TO SEARCH CAMERA 2", 514, 330);
  }

  // STAGE 6: SEARCHING CAMERA 2 GALLERY & SHOWING THE FINAL MATCH!
  function renderStage6(ctx, W, H, p) {
    const scanP = Math.min(1, p * 1.5);

    // Left: Query Thumbnail
    roundRect(ctx, 22, 56, 178, 326, 12);
    ctx.fillStyle = "#eff6ff"; ctx.fill();
    ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#1e40af"; ctx.font = "700 11px 'JetBrains Mono', monospace";
    ctx.fillText("QUERY CLIP", 38, 82);
    drawPedestrian(ctx, 111, 296, 165, {
      phase: t * 3.1, jacket: "#dc2626", jacketDark: "#991b1b",
      mode: scenario === "drone" ? "dark" : "normal",
      foreshorten: scenario === "drone" ? 0.56 : 1,
    });
    ctx.fillStyle = "#0f172a"; ctx.font = "700 13px 'Inter', sans-serif";
    ctx.fillText(scenario === "street" ? "Alex (Red Jacket)" : "Target (Night Drone)", 36, 336);
    ctx.fillStyle = "#475569"; ctx.font = "500 11px 'Inter', sans-serif";
    ctx.fillText("Searching 4 gallery clips...", 36, 356);

    // Right: 4 Gallery Candidates from Camera 2
    const cands = scenario === "street"
      ? [
          { name: "Stranger A", outfit: "Red Jacket (Decoy!)", jacket: "#dc2626", jD: "#991b1b", tall: 112, spd: 4.9, score: sabotaged ? 91 : 38, isTarget: false },
          { name: "REAL ALEX", outfit: "Blue Hoodie (Changed!)", jacket: "#2563eb", jD: "#1e40af", tall: 128, spd: 3.1, score: sabotaged ? 44 : 94, isTarget: true },
          { name: "Stranger B", outfit: "Gray Coat", jacket: "#64748b", jD: "#475569", tall: 120, spd: 2.3, score: 27, isTarget: false },
          { name: "Stranger C", outfit: "Dark Jacket", jacket: "#1e293b", jD: "#0f172a", tall: 116, spd: 4.1, score: 19, isTarget: false },
        ]
      : [
          { name: "Street Stranger A", outfit: "Dark Jacket (Decoy)", jacket: "#334155", jD: "#1e293b", tall: 112, spd: 4.8, score: sabotaged ? 84 : 36, isTarget: false },
          { name: "REAL TARGET", outfit: "Ground Street CCTV", jacket: "#0d9488", jD: "#115e59", tall: 128, spd: 3.1, score: sabotaged ? 39 : 92, isTarget: true },
          { name: "Street Stranger B", outfit: "Light Coat", jacket: "#64748b", jD: "#475569", tall: 120, spd: 2.4, score: 25, isTarget: false },
          { name: "Street Stranger C", outfit: "Blue Jacket", jacket: "#2563eb", jD: "#1e40af", tall: 115, spd: 3.9, score: 18, isTarget: false },
        ];

    const winnerIdx = sabotaged ? 0 : 1;

    cands.forEach((c, idx) => {
      const cx = 240 + idx * 186;
      const isWin = idx === winnerIdx && scanP > 0.65;
      const winCol = sabotaged ? "#dc2626" : "#0d9488";

      roundRect(ctx, cx, 56, 174, 326, 12);
      ctx.fillStyle = isWin ? (sabotaged ? "#fef2f2" : "#f0fdfa") : "#f8fafc";
      ctx.fill();
      drawLightFloor(ctx, cx, 56, 174, 206, 180);
      ctx.strokeStyle = isWin ? winCol : "#cbd5e1";
      ctx.lineWidth = isWin ? 2.5 : 1.1;
      roundRect(ctx, cx, 56, 174, 326, 12);
      ctx.stroke();

      drawPedestrian(ctx, cx + 87, 248, c.tall, { phase: t * c.spd, jacket: c.jacket, jacketDark: c.jD });

      // Similarity bar animating up
      const dispScore = Math.round(c.score * scanP);
      ctx.fillStyle = "#0f172a"; ctx.font = "700 12.5px 'Inter', sans-serif";
      ctx.fillText(c.name, cx + 12, 282);
      ctx.fillStyle = "#64748b"; ctx.font = "500 10.5px 'Inter', sans-serif";
      ctx.fillText(c.outfit, cx + 12, 298);

      ctx.fillStyle = "#e2e8f0"; roundRect(ctx, cx + 12, 312, 150, 12, 6); ctx.fill();
      ctx.fillStyle = isWin ? winCol : "#94a3b8";
      roundRect(ctx, cx + 12, 312, 150 * (dispScore / 100), 12, 6); ctx.fill();

      ctx.fillStyle = isWin ? winCol : "#334155";
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.fillText("Match: " + dispScore + "%", cx + 12, 344);

      if (isWin) {
        roundRect(ctx, cx + 12, 354, 150, 20, 6);
        ctx.fillStyle = winCol; ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.font = "700 10px 'Inter', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(sabotaged ? "\u2717 WRONG TOP-1 MATCH" : "\u2713 TOP-1 MATCH FOUND!", cx + 87, 368);
        ctx.textAlign = "left";
      }

      // Animated search beam from Query to Gallery
      if (scanP < 0.95) {
        ctx.strokeStyle = "rgba(37, 99, 235, 0.25)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(200, 215); ctx.lineTo(cx, 160); ctx.stroke();
        ctx.setLineDash([]);
      }
    });

    ctx.fillStyle = "#0f172a"; ctx.font = "700 14px 'Inter', sans-serif";
    ctx.fillText("Camera 2 Gallery Search (Pure Cosine Similarity \u2014 Zero Re-Ranking)", 240, 38);
  }

  // =========================================================================
  // EXPERIMENT 1: 100-PERSON DOT MATRIX (TURN OFF ONE INGREDIENT)
  // =========================================================================
  const EXP1 = {
    full: {
      r1: 77.58, gen: "81.8 / 100", gray: "71.9 / 100", speed: "Fast (1\u00d7)",
      title: "Complete HOLMES Street Expert",
      text: "Every piece works together: unlabeled walking practice builds strong body awareness, the 'Ignore-Clothes' rule stops shirt-color cheating, and motion imagination preserves walking rhythm.",
    },
    no_cal: {
      r1: 74.46, gen: "78.4 / 100 (\u22123.5)", gray: "70.3 / 100 (\u22121.6)", speed: "Same",
      title: "Biggest Drop! (\u22122.4 to \u22123.5 Fewer People Matched)",
      text: "Without the 'Ignore-Clothes' penalty, HOLMES immediately gets lazy and relies on shirt colors again. Whenever a stranger wears a new outfit, accuracy drops sharply.",
    },
    no_mars: {
      r1: 76.50, gen: "78.9 / 100 (\u22122.9)", gray: "71.8 / 100 (\u22123.7 mAP)", speed: "2\u00d7 Slower!",
      title: "Slower Learning & Weaker Black-and-White Vision",
      text: "Skipping unlabeled walking-video practice hurts every single score\u2014especially in black-and-white (\u22123.7 mAP)\u2014and forces the AI to train nearly twice as long to catch up.",
    },
    no_lrec: {
      r1: 75.90, gen: "80.7 / 100 (\u22121.2)", gray: "71.6 / 100", speed: "Same",
      title: "Forgets How People Move (\u22121.0 Fewer Matched)",
      text: "Turning off hidden-step imagination during final training causes the AI to gradually forget smooth walking dynamics\u2014lowering accuracy and weakening pillar-occlusion repair.",
    },
  };

  function renderExp1(key) {
    const d = EXP1[key];
    const hits = Math.round(d.r1);
    document.getElementById("exp1BigNum").textContent = d.r1.toFixed(1) + " people";
    let html = "";
    for (let i = 0; i < 100; i++) {
      let cls = "p-dot";
      if (i < hits) cls += " hit";
      else if (i < 78 && key !== "full") cls += " lost";
      html += `<span class="${cls}" title="Person ${i + 1}"></span>`;
    }
    document.getElementById("exp1PeopleGrid").innerHTML = html;
    document.getElementById("exp1SubMetrics").innerHTML = `
      <div class="sub-m"><span>Overall Matching</span><strong>${d.gen}</strong></div>
      <div class="sub-m"><span>Black &amp; White Test</span><strong>${d.gray}</strong></div>
      <div class="sub-m"><span>Learning Speed</span><strong>${d.speed}</strong></div>
    `;
    document.getElementById("exp1Explain").innerHTML = `<h4>${d.title}</h4><p>${d.text}</p>`;
  }
  renderExp1("full");

  document.querySelectorAll("#exp1Buttons .ing-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#exp1Buttons .ing-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderExp1(btn.dataset.exp1);
    });
  });

  // =========================================================================
  // EXPERIMENT 2: LIGHT ANATOMICAL BIOMETRIC DISSECTION
  // =========================================================================
  const PARTS = [
    { id: "cloth_free", name: "Best: Only Head, Legs & Walk", star: true, active: ["head", "legs", "kin"], cc: 79.26, gen: 83.57, gray: 73.02, train: 97.93, testMap: 66.09, desc: "Ignoring the torso completely gives our highest score: <strong>79.3 out of 100</strong> strangers matched in new clothes\u2014nearly <strong>+10 more people</strong> than looking at the torso!" },
    { id: "all", name: "All Body Parts Together", active: ["head", "legs", "kin", "torso"], cc: 77.10, gen: 81.89, gray: 70.74, train: 98.68, testMap: 62.83, desc: "Our honest default setting using all six body and motion views together." },
    { id: "no_legs", name: "Remove Legs & Stride", active: ["head", "kin", "torso"], cc: 74.22, gen: 79.74, gray: 68.94, train: 98.47, testMap: 59.56, desc: "<strong>Biggest Drop (&minus;2.9 people):</strong> Taking away leg shape and stride causes the sharpest crash\u2014proving the way your legs move is your strongest clothing-proof fingerprint." },
    { id: "no_head", name: "Remove Head & Hair", active: ["legs", "kin", "torso"], cc: 75.42, gen: 80.46, gray: 70.38, train: 98.40, testMap: 62.91, desc: "<strong>Second Biggest Drop (&minus;1.7 people):</strong> Hair and head shape are vital secondary clues when outfits change." },
    { id: "torso_only", name: "Only Look at Torso/Body", active: ["torso", "kin"], cc: 69.30, gen: 76.86, gray: 63.79, train: 98.54, testMap: 55.47, desc: "<strong>The Memorization Trap:</strong> Aces the practice test (<strong>98.5%</strong>) by memorizing shirts, then crashes by <strong>&minus;43 points</strong> on real strangers (<strong>55.5%</strong>)!" },
  ];

  let selPart = "cloth_free", auditOn = false;
  const bodyS = setupHiDPI(document.getElementById("laymanBodyCanvas"));
  const partList = document.getElementById("partPresetList");

  PARTS.forEach((p) => {
    const b = document.createElement("button");
    b.className = "part-btn" + (p.star ? " star" : "") + (p.id === selPart ? " active" : "");
    b.textContent = p.name;
    b.addEventListener("click", () => {
      selPart = p.id;
      document.querySelectorAll(".part-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      updatePartLab();
    });
    partList.appendChild(b);
  });

  document.getElementById("cheatAuditCheck").addEventListener("change", (e) => {
    auditOn = e.target.checked;
    updatePartLab();
  });

  function updatePartLab() {
    const p = PARTS.find((x) => x.id === selPart);
    document.getElementById("partBanner").innerHTML = auditOn
      ? `<strong>Practice Test vs. Real Strangers (${p.name})</strong><span class="big-num">${p.train.toFixed(1)}% &rarr; ${p.testMap.toFixed(1)}%</span>`
      : `<strong>${p.name}</strong><span class="big-num">${p.cc.toFixed(1)} / 100 matched</span>`;
    const bars = auditOn
      ? [
          { label: "Score on Practice People (Already Seen)", val: p.train, col: "#2563eb" },
          { label: "Score on Real Strangers (Never Seen)", val: p.testMap, col: p.id === "torso_only" ? "#dc2626" : "#0d9488" },
        ]
      : [
          { label: "New-Clothes Test (Rank-1)", val: p.cc, col: p.cc >= 78 ? "#0d9488" : p.cc < 75 ? "#dc2626" : "#2563eb" },
          { label: "Overall Street Test (Rank-1)", val: p.gen, col: "#2563eb" },
          { label: "Black & White Test (No Color)", val: p.gray, col: "#6366f1" },
        ];
    document.getElementById("partBarsWrap").innerHTML = bars
      .map((b) => `<div class="s-bar-card"><div class="s-bar-top"><span>${b.label}</span><span>${b.val.toFixed(1)}%</span></div><div class="s-bar-track"><div class="s-bar-fill" style="width:${b.val}%; background:${b.col};"></div></div></div>`)
      .join("");
    document.getElementById("partExplain").innerHTML = `<h4>What This Proves</h4><p>${p.desc}</p>`;
  }
  updatePartLab();

  function renderLaymanBody() {
    const p = PARTS.find((x) => x.id === selPart);
    const { ctx, W, H } = bodyS;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
    drawLightFloor(ctx, 0, 0, W, H, 200);

    const headOn = p.active.includes("head"), torsoOn = p.active.includes("torso");
    const legsOn = p.active.includes("legs"), kinOn = p.active.includes("kin");

    drawPedestrian(ctx, 108, 294, 210, {
      phase: kinOn ? t * 3.4 : 0.35,
      jacket: torsoOn ? "#dc2626" : "#cbd5e1", jacketDark: torsoOn ? "#991b1b" : "#94a3b8",
      pants: legsOn ? "#0d9488" : "#cbd5e1", pantsDark: legsOn ? "#115e59" : "#94a3b8",
      skin: headOn ? "#d6b89c" : "#cbd5e1", hair: headOn ? "#1e293b" : "#94a3b8",
    });

    drawCornerBrackets(ctx, 78, 74, 62, 54, 7, headOn ? "#0d9488" : "#cbd5e1", 1.8);
    drawCornerBrackets(ctx, 78, 130, 62, 64, 7, torsoOn ? "#dc2626" : "#cbd5e1", 1.8);
    drawCornerBrackets(ctx, 64, 198, 90, 100, 8, legsOn ? "#0d9488" : "#cbd5e1", 1.8);

    ctx.font = "700 9.5px 'JetBrains Mono', monospace";
    ctx.fillStyle = headOn ? "#0f766e" : "#94a3b8"; ctx.fillText(headOn ? "HEAD ON" : "HEAD OFF", 158, 104);
    ctx.fillStyle = torsoOn ? "#b91c1c" : "#94a3b8"; ctx.fillText(torsoOn ? "TORSO ON" : "IGNORED", 158, 166);
    ctx.fillStyle = legsOn ? "#0f766e" : "#94a3b8"; ctx.fillText(legsOn ? "LEGS ON" : "LEGS OFF", 158, 248);

    if (kinOn) {
      ctx.strokeStyle = "#d97706"; ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 22; x < W - 22; x += 2) {
        const y = 326 + Math.sin(x * 0.1 + t * 5) * 7;
        if (x === 22) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  // =========================================================================
  // EXPERIMENT 3: THE DRONE MEMORY TEST
  // =========================================================================
  let dReg = "joint", bandsOn = true;
  const DRONE_EXP = {
    ag: { on: [41.95, 7.91], off: [38.74, 5.50], title: "Great on Original Drones, Lost on New Ones", text: "Practicing only on the first drone dataset (AG-VPReID) gives <strong>42.0%</strong> there, but only <strong>7.9%</strong> on a brand-new drone dataset (G2A-VReID)." },
    g2a: { on: [29.85, 47.52], off: [27.61, 42.68], title: "Catastrophic Forgetting! (\u221212.1 pts Lost on Original Drones)", text: "Switching completely to the new drone dataset pushes new-camera accuracy to <strong>47.5%</strong>, but wipes out the AI's memory of the original drones (crashing from 42.0% down to <strong>29.9%</strong>)." },
    joint: { on: [41.50, 43.70], off: [39.02, 38.70], title: "75/25 Balanced Practice Keeps 99.5% of Old Memory + Masters New Drones!", text: "Mixing 75% original drone clips with 25% new drone clips prevents forgetting (<strong>41.5%</strong> original, <strong>43.7%</strong> new). Turning off the 4 Horizontal Body Bands drops new-drone accuracy by a full <strong>&minus;5.0 points</strong>!" },
  };

  function updateDroneExp() {
    const d = DRONE_EXP[dReg];
    const [orig, newer] = bandsOn ? d.on : d.off;
    document.getElementById("droneBarsWrap").innerHTML = [
      { label: "Original Big Drone Cameras (AG-VPReID Mean R-1)", val: orig, col: orig < 32 ? "#dc2626" : "#0d9488" },
      { label: "New Drone Cameras (G2A-VReID R-1)", val: newer, col: newer < 15 ? "#dc2626" : "#2563eb" },
    ]
      .map((b) => `<div class="s-bar-card"><div class="s-bar-top"><span>${b.label}</span><span>${b.val.toFixed(1)}%</span></div><div class="s-bar-track"><div class="s-bar-fill" style="width:${Math.min(b.val * 1.6, 100)}%; background:${b.col};"></div></div></div>`)
      .join("");
    document.getElementById("droneExplain").innerHTML = `<h4>${d.title}</h4><p>${d.text}</p>`;
  }
  updateDroneExp();

  document.querySelectorAll("#droneRegimeRow .regime-card").forEach((c) => {
    c.addEventListener("click", () => {
      document.querySelectorAll("#droneRegimeRow .regime-card").forEach((x) => x.classList.remove("active"));
      c.classList.add("active");
      dReg = c.dataset.dreg;
      updateDroneExp();
    });
  });
  document.getElementById("bandsCheck").addEventListener("change", (e) => {
    bandsOn = e.target.checked;
    updateDroneExp();
  });

  // =========================================================================
  // RESEARCHER BENCHMARK DRAWER
  // =========================================================================
  const BENCH = {
    ccvid: {
      h: ["Method", "Venue", "External Pre-Training", "CC R-1 / mAP", "Gen R-1 / mAP"],
      r: [
        ["SapiensID 2.0", "NeurIPS 2026", "WebBody4M (~4M; zero-shot)", "88.62 / 78.04", "95.70 / 84.99"],
        ["CSCI-V", "ICCV 2025", "EVA-02 Image Pre-Training", "90.8 / 91.3", "91.7 / 92.2"],
        ["DIFFER", "CVPR 2025", "EVA-CLIP Init", "87.9 / 87.4", "\u2014"],
        ["HAMoBE", "ICCV 2025", "CLIP Image-Text", "87.6 / 85.8", "88.4 / 87.2"],
        ["DCGN + CAL", "ACM MM 2024", "Face Pre-Training", "89.6 / 89.2", "92.3 / 91.9"],
        ["ShARc", "WACV 2024", "ImageNet + Aux", "84.7 / 85.2", "89.8 / 90.2"],
        ["3DInvarReID", "ICCV 2023", "CAPE + THuman2.0", "84.3 / 81.3", "83.9 / 82.6"],
        ["CAL", "CVPR 2022", "ImageNet (1.28M)", "81.7 / 79.6", "82.6 / 81.3"],
        ["HOLMES General-ReID (Default)", "Ours", "None (8.3K unlabeled clips)", "77.58 / 66.21", "81.77 / 71.03", true],
        ["HOLMES General-ReID (Cloth-Free)", "Ours", "None (8.3K unlabeled clips)", "79.26 / 66.09", "83.57 / 71.74", true],
      ],
    },
    mevid: {
      h: ["Method", "Venue", "External Pre-Training", "Rank-1", "mAP"],
      r: [
        ["CSCI-V", "ICCV 2025", "EVA-02 Official Weights", "79.1", "56.9"],
        ["QME", "ICCV 2025", "WebFace + CCVID/MEVID", "65.5", "42.1"],
        ["CLIP-ReID", "AAAI 2023", "Web Image-Text", "63.0", "33.0"],
        ["FarSight", "WACV 2024", "BRIAR + WebFace12M", "61.7", "36.6"],
        ["VCLIP", "WACV 2025", "CLIP Pre-Training", "60.8", "27.7"],
        ["FusionAgent", "CVPR 2026", "Pre-Trained Expert Pool", "54.7", "28.7"],
        ["CAL", "CVPR 2022", "ImageNet (1.28M)", "52.5", "27.1"],
        ["HOLMES General-ReID (Ours)", "Ours", "None (8.3K unlabeled clips)", "19.30", "7.48", true],
      ],
    },
    g2a: {
      h: ["Method", "Venue", "External Pre-Training", "Rank-1", "mAP"],
      r: [
        ["AG-VPReID-Net", "CVPR 2025", "CLIP Pre-Training", "73.1", "81.3"],
        ["VSLA-CLIP", "ECCV 2024", "ViFi-CLIP + Kinetics-400", "72.6", "79.7"],
        ["MGH", "CVPR 2020", "ImageNet-1K", "69.9", "76.7"],
        ["PiT", "IEEE TII 2022", "ImageNet-1K", "67.7", "76.3"],
        ["SINet", "CVPR 2022", "External Pre-Training", "65.6", "74.5"],
        ["HOLMES Aerial-ReID (75/25 Joint)", "Ours", "None (AG-VPReID unlab.)", "43.70", "54.53", true],
        ["HOLMES Aerial-ReID (Specialist)", "Ours", "None (AG-VPReID unlab.)", "47.52", "58.25", true],
      ],
    },
    ag: {
      h: ["Method", "Venue", "External Pre-Training", "A2G R-1 / mAP", "G2A R-1 / mAP"],
      r: [
        ["AG-VPReID-Net", "CVPR 2025", "CLIP Pre-Training", "71.9 / 64.0", "75.6 / 58.0"],
        ["TF-CLIP", "AAAI 2024", "CLIP Pre-Training", "73.0 / 64.5", "74.0 / 57.7"],
        ["CLIP-ReID", "AAAI 2023", "CLIP Pre-Training", "71.6 / 62.3", "66.8 / 57.2"],
        ["LSTRL", "ICIG 2023", "External Pre-Training", "71.3 / 61.7", "66.5 / 56.7"],
        ["DCCT", "IEEE TNNLS 2024", "ImageNet-1K", "71.2 / 61.5", "66.4 / 56.6"],
        ["HOLMES Aerial-ReID (75/25 Joint)", "Ours", "None (AG-VPReID unlab.)", "37.19 / 30.70", "45.81 / 27.40", true],
        ["HOLMES Aerial-ReID (Specialist)", "Ours", "None (AG-VPReID unlab.)", "37.31 / 30.69", "46.60 / 27.71", true],
      ],
    },
  };

  function renderBench(key) {
    const b = BENCH[key];
    document.getElementById("benchTable").innerHTML =
      `<thead><tr>${b.h.map((x) => `<th>${x}</th>`).join("")}</tr></thead>` +
      `<tbody>${b.r.map((row) => `<tr class="${row[5] ? "ours-row" : ""}">${row.slice(0, 5).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>`;
  }
  renderBench("ccvid");

  document.querySelectorAll("#benchTabs .tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#benchTabs .tab-btn").forEach((x) => x.classList.remove("active"));
      btn.classList.add("active");
      renderBench(btn.dataset.bench);
    });
  });

  document.getElementById("copyBibBtn").addEventListener("click", function () {
    navigator.clipboard.writeText(document.getElementById("bibtexCode").textContent).then(() => {
      this.textContent = "Copied!";
      setTimeout(() => (this.textContent = "Copy BibTeX"), 1500);
    });
  });

  // Main 60fps Loop (Relaxed, readable pace)
  updateStageUI();
  function loop() {
    const mult = SPEEDS[speedIdx];
    t += 0.015 * mult;
    if (isPlaying) {
      // Relaxed pace (~7.5s per stage, ~11s on Stage 6 final match result)
      const baseSpeed = progress >= 500 ? 0.15 : 0.22;
      progress = (progress + baseSpeed * mult) % 600;
      updateStageUI();
    }
    renderJourney();
    renderLaymanBody();
    requestAnimationFrame(loop);
  }
  loop();
})();
