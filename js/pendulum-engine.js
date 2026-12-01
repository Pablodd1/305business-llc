import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js";

export const DEFAULTS = {
  questions: [{ text: "Turnkey business?", link: "#ventures" }],
  answer: "Own it today.",
  answerLink: "#ventures",
  colors: { bg: "#0a1628", ink: "#00D4FF", paper: "#ffffff", tile: "#071222", bg2: "#1a4a7a" },
  cordColor: "#23d9b0",
  wipe: true,
  speed: 1,
  tileScale: 1,
  letters: "305",
  logo: "305business-logo-transparent.png",
  uppercase: true,
};

const norm = (qs) =>
  (qs || [])
    .map((q) => (typeof q === "string" ? { text: q, link: "" } : { text: q.text || "", link: q.link || "" }))
    .filter((q) => q.text.trim());

export function createPendulum(el, options = {}) {
  let opts = { ...DEFAULTS, ...options, colors: { ...DEFAULTS.colors, ...(options.colors || {}) } };
  const $ = (sel) => el.querySelector(sel);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const qLine = $(".pd-q");
  const aLine = $(".pd-a");
  const qSpan = $("[data-q]");
  const aSpan = $("[data-a]");
  const srEl = $("[data-sr]");
  const cordSvg = $(".pd-cord");
  const cordLine = cordSvg.querySelector("line");
  const cordPin = cordSvg.querySelector("circle");
  const shadowEl = $(".pd-shadow");
  const wipeEl = $(".pd-wipe");
  const grabEl = $(".pd-grab");
  const hitEl = $(".pd-hit");
  const canvas = $("canvas.pd-gl");

  let qs = [];
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    el.classList.add("pd-still");
    return { update() {}, destroy() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000);

  const envScene = new THREE.Scene();
  const envDome = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 16),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide })
  );
  envScene.add(envDome);

  const addSoftbox = (w, h, pos, intensity) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xffffff).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      })
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    envScene.add(m);
    return m;
  };
  addSoftbox(30, 10, [-10, 22, 16], 5);
  addSoftbox(6, 30, [24, 0, 10], 2.2);
  const bounceBox = addSoftbox(40, 14, [0, -20, 10], 1.1);

  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null;

  scene.add(new THREE.DirectionalLight(0xffffff, 1.2).translateX(-1).translateY(2).translateZ(3));

  const shape = new THREE.Shape();
  shape.moveTo(-0.26, -0.5);
  shape.lineTo(0.26, -0.5);
  shape.quadraticCurveTo(0.5, -0.5, 0.5, -0.26);
  shape.lineTo(0.5, 0.26);
  shape.quadraticCurveTo(0.5, 0.5, 0.26, 0.5);
  shape.lineTo(-0.26, 0.5);
  shape.quadraticCurveTo(-0.5, 0.5, -0.5, 0.26);
  shape.lineTo(-0.5, -0.26);
  shape.quadraticCurveTo(-0.5, -0.5, -0.26, -0.5);

  const tileGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.07,
    bevelSegments: 8,
    curveSegments: 24,
  });
  tileGeo.translate(0, 0, -0.08);

  const tileMat = new THREE.MeshPhysicalMaterial({
    roughness: 0.24,
    clearcoat: 1,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.4,
  });

  const faceCanvas = document.createElement("canvas");
  faceCanvas.width = faceCanvas.height = 512;
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = 8;

  const faceMat = new THREE.MeshPhysicalMaterial({
    map: faceTex,
    transparent: true,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    emissive: 0xffffff,
    emissiveMap: faceTex,
    emissiveIntensity: 0.3,
  });
  const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), faceMat);
  faceMesh.position.z = 0.155;

  const bailMat = new THREE.MeshPhysicalMaterial({ roughness: 0.25, metalness: 0.7 });
  const bailMesh = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 12, 32), bailMat);
  bailMesh.position.set(0, 0.6, 0);

  const tileGroup = new THREE.Group();
  tileGroup.add(new THREE.Mesh(tileGeo, tileMat), faceMesh, bailMesh);
  scene.add(tileGroup);

  const eyeletLocal = new THREE.Vector3(0, 0.67, 0);

  const shiftLightness = (hex, dl) => {
    const c = new THREE.Color(hex);
    c.offsetHSL(0, 0, dl);
    return `#${c.getHexString()}`;
  };
  const lum = (hex) => {
    const c = new THREE.Color(hex);
    return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  };

  let logoImg = null;
  let loadedLogoSrc = "";

  function drawFace() {
    const ctx = faceCanvas.getContext("2d");
    const { bg2, paper } = opts.colors;
    const letters = (opts.letters || "").trim().slice(0, 3);
    ctx.clearRect(0, 0, 512, 512);

    if (logoImg) {
      const w = logoImg.naturalWidth || logoImg.width || 360;
      const h = logoImg.naturalHeight || logoImg.height || 360;
      const scale = Math.min(368 / w, 368 / h);
      ctx.drawImage(logoImg, 256 - (w * scale) / 2, 256 - (h * scale) / 2, w * scale, h * scale);
    } else if (letters) {
      ctx.fillStyle = opts.cordColor || paper;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const fontFam = getComputedStyle(el).getPropertyValue("--pd-font").trim() || "sans-serif";
      const px = letters.length > 2 ? 170 : letters.length > 1 ? 220 : 290;
      ctx.font = `900 ${px}px ${fontFam}`;
      ctx.fillText(letters, 256, 270);
    } else {
      ctx.strokeStyle = opts.cordColor || bg2;
      ctx.lineWidth = 34;
      ctx.lineCap = "round";
      ctx.save();
      ctx.translate(256, 256);
      ctx.rotate(-0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, 150, 78, 0, 0.35, Math.PI * 2 - 0.35);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = paper;
      ctx.beginPath();
      ctx.arc(256, 256, 54, 0, Math.PI * 2);
      ctx.fill();
    }
    faceTex.needsUpdate = true;
  }

  let qIdx = 0;
  let textBox = null;

  function applyOptions() {
    const { bg, bg2, ink, paper, tile } = opts.colors;
    const cordHex = opts.cordColor || shiftLightness(tile, -0.2);
    const st = el.style;
    st.setProperty("--pd-bg", bg);
    st.setProperty("--pd-bg2", bg2);
    st.setProperty("--pd-ink", ink);
    st.setProperty("--pd-paper", paper);
    st.setProperty("--pd-tile", tile);
    st.setProperty("--pd-cord", cordHex);
    st.setProperty("--pd-qink", lum(bg2) < 0.25 ? ink : paper);

    el.classList.toggle("pd-wipe-on", !!opts.wipe);
    el.classList.toggle("pd-upper", opts.uppercase !== false);

    qs = norm(opts.questions);
    if (!qs.length) qs = [{ text: "Turnkey business?", link: "#ventures" }];
    qIdx %= qs.length;

    qSpan.textContent = qs[qIdx].text;
    aSpan.textContent = opts.answer;
    if (srEl) srEl.textContent = `${qs.map((q) => q.text).join(" ")} ${opts.answer}`;

    tileMat.color.set(tile);
    bailMat.color.set(cordHex);
    envDome.material.color.set(bg2).multiplyScalar(0.42);
    bounceBox.material.color.set(cordHex).multiplyScalar(0.9);

    const nextEnv = pmrem.fromScene(envScene, 0.03);
    scene.environment = nextEnv.texture;
    envRT?.dispose();
    envRT = nextEnv;

    drawFace();

    if (opts.logo !== loadedLogoSrc) {
      loadedLogoSrc = opts.logo;
      if (!opts.logo) {
        logoImg = null;
        drawFace();
      } else {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          if (loadedLogoSrc === opts.logo) {
            logoImg = img;
            drawFace();
          }
        };
        img.onerror = () => {
          logoImg = null;
          drawFace();
        };
        img.src = opts.logo;
      }
    }
    textBox = null;
  }

  let W = 1;
  let H = 1;
  let isMobile = false;
  let pivot = { x: 0, y: 0 };
  let cordLen = 0;
  let maxAngle = 0;
  let tilePx = 80;
  let shrink = 1;

  const contentRect = (node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getBoundingClientRect();
  };

  const calcTilePx = () =>
    Math.min(
      isMobile ? Math.min(0.18 * W, 76) : Math.min(Math.max(0.075 * W, 86), 134),
      0.145 * H
    ) * opts.tileScale;

  const calcPivotY = () => -H * (isMobile ? 2 : 1.1);

  function measureTextBounds() {
    const hostRect = el.getBoundingClientRect();
    const curText = qSpan.textContent;
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    const expand = (rc) => {
      l = Math.min(l, rc.left - hostRect.left);
      r = Math.max(r, rc.right - hostRect.left);
      t = Math.min(t, rc.top - hostRect.top);
      b = Math.max(b, rc.bottom - hostRect.top);
    };
    for (const q of qs) {
      qSpan.textContent = q.text;
      expand(contentRect(qSpan));
    }
    qSpan.textContent = curText;
    expand(contentRect(aSpan));
    textBox = { l, r, t, b };
  }

  function resize() {
    W = el.clientWidth;
    H = el.clientHeight;
    isMobile = W < 700;
    textBox = null;
    renderer.setSize(W, H, false);
    camera.left = 0;
    camera.right = W;
    camera.top = 0;
    camera.bottom = -H;
    camera.updateProjectionMatrix();
    cordSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    solveLayout(true);
  }

  function solveLayout(snap) {
    tilePx = calcTilePx();
    const box = (() => {
      if (textBox) return textBox;
      shrink = 1;
      el.style.setProperty("--pd-shrink", 1);
      for (let pass = 0; pass < 6; pass++) {
        measureTextBounds();
        const tp = calcTilePx();
        const py = calcPivotY();
        const len = textBox.b + 1.05 * tp - py;
        const neededAngle = Math.atan(
          (Math.max(W / 2 - textBox.l, textBox.r - W / 2) + (isMobile ? 12 : 26)) / (textBox.t - py)
        );
        const safeAngle = Math.asin(Math.min(0.98, (W / 2 - tp * (isMobile ? 0.5 : 0.75)) / len));
        const foot = $(".pd-foot");
        const footTop = foot ? foot.getBoundingClientRect().top - el.getBoundingClientRect().top - 10 : H - 10;
        const bottomNeeded = textBox.b + 1.75 * tp;
        if (neededAngle <= safeAngle && bottomNeeded <= footTop) break;
        const angleRatio = neededAngle > safeAngle ? Math.tan(safeAngle) / Math.tan(neededAngle) : 1;
        const heightRatio =
          bottomNeeded > footTop
            ? Math.max(0.5, (footTop - 1.75 * tp - textBox.t) / Math.max(1, textBox.b - textBox.t))
            : 1;
        shrink = Math.max(0.5, shrink * Math.max(0.6, Math.min(angleRatio, heightRatio)) * 0.99);
        el.style.setProperty("--pd-shrink", shrink);
        if (shrink <= 0.5) {
          measureTextBounds();
          break;
        }
      }
      return textBox;
    })();

    pivot = { x: W / 2, y: calcPivotY() };
    const targetLen = box.b + 1.05 * tilePx - pivot.y;
    let targetAngle = Math.atan(
      (Math.max(W / 2 - box.l, box.r - W / 2) + (isMobile ? 12 : 26)) / (box.t - pivot.y)
    );
    targetAngle = Math.min(
      targetAngle,
      Math.asin(Math.min(0.98, (W / 2 - tilePx * (isMobile ? 0.5 : 0.75)) / targetLen))
    );

    cordLen = snap || !cordLen ? targetLen : cordLen + (targetLen - cordLen) * 0.15;
    maxAngle = snap || !maxAngle ? targetAngle : maxAngle + (targetAngle - maxAngle) * 0.15;
  }

  const ro = new ResizeObserver(() => resize());
  ro.observe(el);

  const onFontsLoaded = () => {
    textBox = null;
    drawFace();
  };
  document.fonts?.addEventListener?.("loadingdone", onFontsLoaded);

  let phase = 0;
  let extraAngle = 0;
  let extraVel = 0;
  let theta = 0;
  let angVel = 0;
  let lastDir = 1;
  let drag = null;
  let dragSamples = [];

  function clipHalfPlane(dirX, dirY, flip) {
    const corners = [
      [0, 0],
      [W, 0],
      [W, H],
      [0, H],
    ];
    const out = [];
    const px = pivot.x;
    const py = pivot.y;
    const side = (x, y) => (dirX * (y - py) - dirY * (x - px)) * (flip ? -1 : 1);
    for (let i = 0; i < 4; i++) {
      const a = corners[i];
      const b = corners[(i + 1) % 4];
      const sa = side(...a);
      const sb = side(...b);
      if (sa >= 0) out.push(a);
      if ((sa >= 0) !== (sb >= 0)) {
        const t = sa / (sa - sb);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    return out.length
      ? `polygon(${out.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`
      : "polygon(0 0,0 0,0 0)";
  }

  const onPointerDown = (e) => {
    drag = { theta };
    dragSamples = [];
    grabEl.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag) return;
    const rc = el.getBoundingClientRect();
    const x = e.clientX - rc.left;
    const y = e.clientY - rc.top;
    drag.theta = Math.atan2(x - pivot.x, y - pivot.y);
    dragSamples.push({ t: performance.now(), a: drag.theta });
    if (dragSamples.length > 6) dragSamples.shift();
  };
  const onPointerEnd = () => {
    if (!drag) return;
    const vel =
      dragSamples.length > 1
        ? (dragSamples[dragSamples.length - 1].a - dragSamples[0].a) /
          Math.max(0.016, (dragSamples[dragSamples.length - 1].t - dragSamples[0].t) / 1000)
        : 0;
    drag = null;
    extraVel = Math.max(-6, Math.min(6, vel));
  };

  const onHitClick = (e) => {
    const href = hitEl.getAttribute("href") || "";
    if (href.startsWith("#") && href.length > 1) {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  grabEl.addEventListener("pointerdown", onPointerDown);
  grabEl.addEventListener("pointermove", onPointerMove);
  grabEl.addEventListener("pointerup", onPointerEnd);
  grabEl.addEventListener("pointercancel", onPointerEnd);
  hitEl.addEventListener("click", onHitClick);

  let currentHref = "";
  let visible = true;
  let rafId = 0;
  let lastTime = performance.now();
  let alive = true;

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !rafId && alive) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  });

  function frame(now) {
    rafId = 0;
    if (!visible || !alive) return;

    const dt = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;

    solveLayout(false);

    phase += (Math.PI * 2 * dt) / (3.4 / opts.speed);
    const baseAngle = reducedMotion ? 0 : maxAngle * Math.sin(phase);

    if (drag) {
      extraAngle = drag.theta - baseAngle;
      extraVel = 0;
    } else {
      extraVel += (-7 * extraAngle - 1.1 * extraVel) * dt;
      extraAngle += extraVel * dt;
    }

    const prevTheta = theta;
    theta = Math.max(-1.2, Math.min(1.2, baseAngle + extraAngle));
    angVel = (theta - prevTheta) / Math.max(1e-4, dt);

    const tileX = pivot.x + Math.sin(theta) * cordLen;
    const tileY = pivot.y + Math.cos(theta) * cordLen;

    tileGroup.position.set(tileX, -tileY, 0);
    tileGroup.scale.setScalar(tilePx);
    tileGroup.rotation.set(0.1 + 0.03 * angVel, -0.45 * theta + 0.08 * angVel, theta);
    tileGroup.updateMatrixWorld();

    const pinWorld = eyeletLocal.clone().applyMatrix4(tileGroup.matrixWorld);
    const pinX = pinWorld.x;
    const pinY = -pinWorld.y;

    cordLine.setAttribute("x1", pivot.x);
    cordLine.setAttribute("y1", pivot.y);
    cordLine.setAttribute("x2", pinX);
    cordLine.setAttribute("y2", pinY);
    cordPin.setAttribute("cx", pinX);
    cordPin.setAttribute("cy", pinY);

    const len = Math.hypot(pinX - pivot.x, pinY - pivot.y) || 1;
    const dx = (pinX - pivot.x) / len;
    const dy = (pinY - pivot.y) / len;

    const qClip = clipHalfPlane(dx, dy, true);
    qLine.style.clipPath = qClip;
    aLine.style.clipPath = clipHalfPlane(dx, dy, false);
    wipeEl.style.clipPath = opts.wipe ? qClip : "";

    const dir = Math.sign(angVel);
    if (dir < 0 && lastDir > 0 && theta > 0.55 * maxAngle && !drag && qs.length > 1) {
      qIdx = (qIdx + 1) % qs.length;
      qSpan.textContent = qs[qIdx].text;
    }
    if (dir) lastDir = dir;

    const showingQuestion = theta > 0;
    const nextHref = (showingQuestion && qs[qIdx].link) || opts.answerLink || "#";
    if (nextHref !== currentHref) {
      hitEl.setAttribute("href", nextHref);
      currentHref = nextHref;
    }
    hitEl.setAttribute("aria-label", showingQuestion ? qs[qIdx].text : opts.answer);

    shadowEl.style.width = shadowEl.style.height = `${1.1 * tilePx}px`;
    shadowEl.style.transform = `translate(${tileX - 0.27 * tilePx}px, ${tileY - 0.13 * tilePx}px) rotate(${theta}rad)`;

    grabEl.style.width = grabEl.style.height = `${1.3 * tilePx}px`;
    grabEl.style.transform = `translate(${tileX - 0.65 * tilePx}px, ${tileY - 0.65 * tilePx}px)`;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(frame);
  }

  io.observe(el);
  applyOptions();
  resize();
  el.classList.add("pd-on");
  document.fonts?.ready.then(() => {
    if (alive) {
      onFontsLoaded();
      resize();
    }
  });
  rafId = requestAnimationFrame(frame);

  return {
    update(patch = {}) {
      const resetQuestion = patch.questions !== undefined;
      opts = { ...opts, ...patch, colors: { ...opts.colors, ...(patch.colors || {}) } };
      if (resetQuestion) qIdx = 0;
      applyOptions();
      resize();
    },
    destroy() {
      alive = false;
      el.classList.remove("pd-on");
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", onFontsLoaded);
      grabEl.removeEventListener("pointerdown", onPointerDown);
      grabEl.removeEventListener("pointermove", onPointerMove);
      grabEl.removeEventListener("pointerup", onPointerEnd);
      grabEl.removeEventListener("pointercancel", onPointerEnd);
      hitEl.removeEventListener("click", onHitClick);
      tileGeo.dispose();
      tileMat.dispose();
      faceMat.dispose();
      faceTex.dispose();
      bailMat.dispose();
      envRT?.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
