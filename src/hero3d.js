import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const INK = 0x1e0646;
const WILAYAS = ["وهران", "قسنطينة", "البليدة", "سطيف", "عنابة", "تيزي وزو", "بجاية", "تلمسان", "باتنة", "ورقلة", "الجزائر", "تمنراست", "بسكرة", "الشلف"];
const ITEMS = ["هودي • M • أسود", "جاكيت • L", "سروال جوغينغ • XL", "طقم كامل • M", "تيشورت • S • أبيض"];
const DELIVERY = ["توصيل للدار", "توصيل للمكتب"];

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function shapeGeometryUV(shape, w, h) {
  const g = new THREE.ShapeGeometry(shape, 12);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return g;
}

function drawOrderCard(ctx, n) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);
  const r = 46;
  ctx.save();
  ctx.shadowColor = "rgba(30,6,70,.35)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  ctx.beginPath(); ctx.roundRect(24, 18, W - 48, H - 52, r); ctx.fillStyle = "#ffffff"; ctx.fill();
  ctx.restore();
  // badge
  const bx = W - 24 - 40 - 92, by = 18 + (H - 52) / 2 - 46;
  const g = ctx.createLinearGradient(bx, by, bx + 92, by + 92);
  g.addColorStop(0, "#8B3FD6"); g.addColorStop(.55, "#FF2E97"); g.addColorStop(1, "#FF8A28");
  ctx.beginPath(); ctx.roundRect(bx, by, 92, 92, 26); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(bx + 26, by + 48); ctx.lineTo(bx + 41, by + 63); ctx.lineTo(bx + 67, by + 32); ctx.stroke();
  ctx.direction = "rtl"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
  const tx = bx - 28;
  ctx.fillStyle = "#1E0646"; ctx.font = "900 50px Tajawal, sans-serif";
  ctx.fillText("طلبية جديدة", tx, by + 22);
  ctx.fillStyle = "#5B4A78"; ctx.font = "500 34px Tajawal, sans-serif";
  ctx.fillText(ITEMS[n % ITEMS.length], tx, by + 74);
  ctx.textAlign = "left"; ctx.direction = "rtl";
  ctx.fillStyle = "#8B3FD6"; ctx.font = "800 36px Tajawal, sans-serif";
  ctx.fillText(WILAYAS[n % WILAYAS.length], 70, by + 22);
  ctx.fillStyle = "#8a7aa6"; ctx.font = "500 28px Tajawal, sans-serif";
  ctx.fillText(DELIVERY[n % 2], 70, by + 74);
}

function premulBlend(m) {
  m.blending = THREE.CustomBlending;
  m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
  m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  return m;
}

export async function initHero(canvas, opts = {}) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // ---- sun disc behind the phone
  const sunMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec2 vUv; uniform float uTime;
      vec3 c1 = vec3(1.0,0.84,0.25); vec3 c2 = vec3(1.0,0.54,0.16); vec3 c3 = vec3(1.0,0.18,0.59); vec3 c4 = vec3(0.545,0.247,0.84);
      void main(){
        vec2 p = vUv - 0.5; float d = length(p) * 2.0;
        float y = vUv.y + 0.03 * sin(uTime * 0.4);
        vec3 col = mix(c4, c3, smoothstep(0.0, 0.45, y));
        col = mix(col, c2, smoothstep(0.42, 0.72, y));
        col = mix(col, c1, smoothstep(0.7, 1.0, y));
        float disc = 1.0 - smoothstep(0.9, 1.0, d);
        float glow = exp(-d * d * 1.6) * 0.55 * (1.0 - smoothstep(0.7, 0.99, d));
        float a = disc * 0.95 + glow * (1.0 - disc);
        gl_FragColor = vec4(col, a);
      }`,
  });
  premulBlend(sunMat);
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), sunMat);
  sun.position.set(0, 0.4, -5);
  scene.add(sun);

  // ---- phone
  const phone = new THREE.Group();
  const PW = 2.3, PH = 4.7, PD = 0.26;
  const body = new THREE.Mesh(
    new RoundedBoxGeometry(PW, PH, PD, 8, 0.3),
    new THREE.MeshPhysicalMaterial({ color: INK, metalness: 0.65, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 })
  );
  phone.add(body);
  const SW = PW - 0.16, SH = PH - 0.16;
  const screenTex = await new THREE.TextureLoader().loadAsync(opts.screen);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = 4;
  screenTex.wrapS = THREE.ClampToEdgeWrapping; screenTex.wrapT = THREE.ClampToEdgeWrapping;
  const img = screenTex.image;
  const visible = Math.min(1, (img.width / (SW / SH)) / img.height);
  screenTex.repeat.set(1, visible);
  screenTex.offset.set(0, 1 - visible);
  const screen = new THREE.Mesh(shapeGeometryUV(roundedRectShape(SW, SH, 0.24), SW, SH), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.z = PD / 2 + 0.002;
  phone.add(screen);
  const notch = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(0.5, 0.15, 0.075), 8), new THREE.MeshBasicMaterial({ color: 0x0a0418, toneMapped: false }));
  notch.position.set(0, SH / 2 - 0.2, PD / 2 + 0.006);
  phone.add(notch);
  // glass sheen
  const sheen = new THREE.Mesh(shapeGeometryUV(roundedRectShape(SW, SH, 0.24), SW, SH), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uShift: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    fragmentShader: `varying vec2 vUv; uniform float uShift; void main(){ float k = vUv.x * 0.6 + vUv.y * 0.8 - uShift; float band = smoothstep(0.0, 0.12, k) * (1.0 - smoothstep(0.12, 0.34, k)); gl_FragColor = vec4(1.0,1.0,1.0, band * 0.16); }`,
  }));
  sheen.position.z = PD / 2 + 0.004;
  phone.add(sheen);
  scene.add(phone);

  // ---- lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(3, 5, 6); scene.add(key);
  const rimPink = new THREE.PointLight(0xff2e97, 30, 20); rimPink.position.set(-3.5, 1.5, 2); scene.add(rimPink);
  const rimOrange = new THREE.PointLight(0xff8a28, 26, 20); rimOrange.position.set(3.5, -2, 2); scene.add(rimOrange);

  // ---- order cards
  await (document.fonts ? Promise.all([document.fonts.load("900 50px Tajawal"), document.fonts.load("500 34px Tajawal"), document.fonts.load("800 36px Tajawal")]) : Promise.resolve());
  const CARD_N = 3, CYCLE = 4.2;
  const cards = [];
  for (let i = 0; i < CARD_N; i++) {
    const c = document.createElement("canvas"); c.width = 760; c.height = 230;
    const ctx = c.getContext("2d");
    drawOrderCard(ctx, i);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.64, 0.8), premulBlend(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })));
    m.renderOrder = 2;
    scene.add(m);
    cards.push({ mesh: m, ctx, tex, n: i, phase: (i / CARD_N) * CYCLE, last: -1 });
  }
  // slots relative to the phone: alternate sides, staggered heights
  const SLOTS_WIDE = [[-0.9, 1.55, 1.0, 0.10], [1.55, 0.15, 1.2, -0.10], [-0.85, -1.45, 0.9, 0.08]];
  const SLOTS_MID = [[-0.3, 1.6, 1.0, 0.10], [1.35, 0.1, 1.2, -0.10], [-0.25, -1.5, 0.9, 0.08]];
  const SLOTS_NARROW = [[-0.85, 1.75, 1.0, 0.10], [0.95, 0.2, 1.2, -0.10], [-0.75, -1.55, 0.9, 0.08]];
  let SLOTS = SLOTS_WIDE;

  // ---- particles
  const PN = 240, ppos = new Float32Array(PN * 3), pcol = new Float32Array(PN * 3);
  const pal = [new THREE.Color(0xffd640), new THREE.Color(0xff8a28), new THREE.Color(0xff2e97), new THREE.Color(0x8b3fd6), new THREE.Color(0xffffff)];
  for (let i = 0; i < PN; i++) {
    const r = 3 + Math.random() * 6, a = Math.random() * Math.PI * 2;
    ppos.set([Math.cos(a) * r, (Math.random() - 0.5) * 8, -2 - Math.random() * 6 + Math.sin(a) * 1.5], i * 3);
    const c = pal[i % pal.length]; pcol.set([c.r, c.g, c.b], i * 3);
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(ppos, 3)); pg.setAttribute("color", new THREE.BufferAttribute(pcol, 3));
  const dots = new THREE.Points(pg, premulBlend(new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false })));
  scene.add(dots);

  // ---- layout
  let base = { x: -2.4, y: -0.1, s: 1 };
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (w / h < 0.95) { base = { x: 0, y: -0.15, s: 0.6 }; SLOTS = SLOTS_NARROW; sun.position.set(0, 0.1, -5); sun.scale.setScalar(0.62); }
    else if (w / h < 1.3) { base = { x: -1.7, y: -0.2, s: 0.85 }; SLOTS = SLOTS_MID; sun.position.set(-1.7, 0.2, -5); sun.scale.setScalar(0.9); }
    else { base = { x: -2.5, y: -0.3, s: 0.9 }; SLOTS = SLOTS_WIDE; sun.position.set(-2.5, 0.2, -5); sun.scale.setScalar(0.95); }
  }
  resize();
  window.addEventListener("resize", resize);

  // ---- input
  const target = { rx: 0, ry: 0 }, cur = { rx: 0, ry: 0 };
  window.addEventListener("pointermove", (e) => {
    const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
    target.ry = x * 0.55; target.rx = y * 0.3;
  }, { passive: true });
  let scrollP = 0;
  const hero = canvas.closest("section") || canvas.parentElement;
  function onScroll() {
    const r = hero.getBoundingClientRect();
    scrollP = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  function frame(t) {
    sunMat.uniforms.uTime.value = t;
    cur.rx += (target.rx - cur.rx) * 0.06; cur.ry += (target.ry - cur.ry) * 0.06;
    const sway = reduce ? 0 : Math.sin(t * 0.6);
    phone.position.set(base.x, base.y + (reduce ? 0 : Math.sin(t * 0.9) * 0.08) + scrollP * 1.6, 0);
    phone.scale.setScalar(base.s);
    phone.rotation.set(-0.08 + cur.rx + scrollP * 0.25, 0.32 + cur.ry + sway * 0.06 - scrollP * 0.9, -0.04 + sway * 0.015);
    // screen scrolls through the shop
    const vis = screenTex.repeat.y, span = 1 - vis;
    const k = reduce ? 0 : 0.5 - 0.5 * Math.cos(t * 0.22);
    screenTex.offset.y = span * (1 - k);
    sheen.material.uniforms.uShift.value = ((t * 0.18) % 1.6) - 0.3;
    // cards
    cards.forEach((c, i) => {
      const lt = reduce ? 1.6 : ((t + c.phase) % CYCLE);
      const cycleIdx = Math.floor((t + c.phase) / CYCLE);
      if (!reduce && cycleIdx !== c.last) { c.last = cycleIdx; c.n = cycleIdx * CARD_N + i; drawOrderCard(c.ctx, c.n); c.tex.needsUpdate = true; }
      const [sx, sy, sz, rot] = SLOTS[i];
      const inn = ease(lt / 0.7), out = ease((lt - (CYCLE - 0.7)) / 0.7);
      const px = base.x + sx * base.s * inn, py = base.y + scrollP * 1.6 + (sy * base.s) * inn + out * 0.6, pz = 0.2 + sz * inn;
      const s = base.s * (0.4 + 0.6 * inn) * (1 - 0.15 * out);
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (camera.position.z - pz);
      const lim = Math.max(0, halfH * camera.aspect - 1.32 * s - 0.15);
      c.mesh.position.set(Math.max(-lim, Math.min(lim, px)), py, pz);
      c.mesh.scale.setScalar(s);
      c.mesh.rotation.set(0, cur.ry * 0.5 + rot, rot * 0.3);
      c.mesh.material.opacity = Math.min(inn * 1.2, 1) * (1 - out) * (1 - scrollP * 1.4);
    });
    dots.rotation.y = t * 0.02; dots.position.y = scrollP * 1.2;
    renderer.render(scene, camera);
  }

  // ---- loop with visibility control
  let running = false, raf = 0, t0 = performance.now();
  const loop = (now) => { frame((now - t0) / 1000); raf = requestAnimationFrame(loop); };
  const start = () => { if (!running && !reduce) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  if (reduce) frame(0);
  else if (!opts.paused) {
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.01 });
    io.observe(hero);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  }
  return { renderAt: (t) => frame(t), resize };
}
