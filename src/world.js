import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildCabinet, canvasTexture } from './cabinet.js';
import { Slides } from './screen.js';
import { buzz, clink, toggleSound } from './sound.js';

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Colour of the page around each stop, text colour of the header, strength of the lights.
const LOOK = {
  hero: ['#ee4328', '#2a0f14', 1], door: ['#fff0da', '#2a0f14', 1],
  breach: ['#0d0e15', '#e9ebf5', .5], odilon: ['#f4b52e', '#221a2c', 1],
  hermetic: ['#0b4648', '#e4f6ee', .8], deadbyheart: ['#bba9ec', '#1d1430', 1],
  end: ['#ee4328', '#2a0f14', 1],
};
const GAP = 6;
const HOME = { master: 0, breach: GAP, odilon: 2 * GAP, hermetic: 3 * GAP, deadbyheart: 4 * GAP };

const image = (src) => new Promise((ok, ko) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src;
});

export async function start(data) {
  const img = (n) => `${data.root}img/${n}`;
  const [mark, sOdilon, sHermetic, sDbh] = await Promise.all([
    image(img('breach-wordmark.svg')), image(img('odilon-side.webp')), image(img('hermetic-side.webp')), image(img('dbh-side.webp')),
    document.fonts.load('900 60px Anybody', 'INSERT'),
  ]);

  const stage = document.createElement('canvas');
  stage.id = 'stage'; stage.setAttribute('aria-hidden', 'true');
  document.body.append(stage);
  const root = document.documentElement;

  const renderer = new THREE.WebGLRenderer({ canvas: stage, alpha: true, antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio, 2);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture;
  const cam = new THREE.PerspectiveCamera(26, 1, .02, 80);

  const key = new THREE.DirectionalLight('#fff3e0', 2.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -3.6, right: 3.6, top: 3, bottom: -2.5, near: .5, far: 14 });
  key.shadow.radius = 7; key.shadow.bias = -.0004; key.shadow.normalBias = .045;
  scene.add(key, key.target);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .3, color: '#1c0508' }));
  floor.receiveShadow = true;
  scene.add(floor);

  // ---- printed parts ----
  const fit = (c, txt, w, size, stretch = 'expanded') => {
    c.fontStretch = stretch;
    do { c.font = `900 ${size}px Anybody`; size -= 4; } while (c.measureText(txt).width > w && size > 10);
  };
  const cover = (c, im, x, y, w, h, fx = .5) => {
    const k = Math.max(w / im.width, h / im.height);
    c.drawImage(im, x + (w - im.width * k) * fx, y + (h - im.height * k) / 2, im.width * k, im.height * k);
  };
  const sign = (bg, draw) => canvasTexture(1024, 288, (c, w, h) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    draw(c, w, h);
  });
  const side = (draw) => canvasTexture(512, 1024, draw);

  const specs = {
    master: {
      shape: 'classic', body: '#fff0da', trim: '#2440c8', deck: '#2440c8', buttons: ['#ee4328', '#ffc531', '#fff0da'],
      marquee: sign('#2440c8', (c, w, h) => {
        c.fillStyle = '#fff0da'; fit(c, 'INSERT NO COIN', w * .9, 150); c.fillText('INSERT NO COIN', w / 2, h / 2 + 8);
      }),
      side: side((c, w, h) => {
        c.fillStyle = '#fff0da'; c.fillRect(0, 0, w, h);
        const x = w * .46; const y = h * .58;
        ['#2440c8', '#ffc531', '#ee4328'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, 330 - i * 78, 0, 7); c.fill(); });
        c.fillStyle = '#fff0da'; c.beginPath(); c.arc(x, y, 104, 0, 7); c.fill();
        c.fillStyle = '#2a0f14'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 170px Anybody'; c.fillText('0', x, y + 10);
      }),
    },
    breach: {
      shape: 'racer', body: '#0c0d13', matte: true, trim: '#ff3d5a', deck: '#23242e', buttons: ['#ff3d5a', '#2de2ff', '#9b5cff', '#e9ebf5', '#e9ebf5', '#e9ebf5'],
      marquee: sign('#0b0c12', (c, w, h) => { const k = 690; c.drawImage(mark, (w - k) / 2, (h - k * .2735) / 2, k, k * .2735); }),
      side: side((c, w, h) => {
        c.fillStyle = '#14151d'; c.fillRect(0, 0, w, h);
        const n = [[120, 250], [330, 170], [400, 420], [190, 480], [300, 690], [110, 760], [390, 880]];
        c.lineWidth = 5;
        [[0, 1], [0, 3], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [2, 4]].forEach(([a, b], i) => {
          c.strokeStyle = i === 4 || i === 1 ? '#ff3d5a' : '#3a4060'; c.beginPath(); c.moveTo(...n[a]); c.lineTo(...n[b]); c.stroke();
        });
        n.forEach(([x, y], i) => {
          c.fillStyle = '#14151d'; c.strokeStyle = [0, 3, 4].includes(i) ? '#ff3d5a' : '#2de2ff'; c.lineWidth = 8;
          c.beginPath(); c.arc(x, y, i === 4 ? 46 : 28, 0, 7); c.fill(); c.stroke();
        });
        c.fillStyle = '#ff3d5a'; c.beginPath(); c.moveTo(0, 590); c.lineTo(w, 540); c.lineTo(w, 566); c.lineTo(0, 600); c.fill();
      }),
    },
    odilon: {
      shape: 'round', body: '#2b5478', trim: '#b9322a', deck: '#7a4a24', buttons: ['#b9322a', '#f4b52e', '#f7ead0'],
      marquee: sign('#b9322a', (c, w, h) => {
        const L = data.lang === 'fr' ? ['LE BUREAU DES', 'OBJETS PERDUS'] : ['THE LOST', 'PROPERTY OFFICE'];
        c.fillStyle = '#ffd45c'; L.forEach((l, i) => { fit(c, l, w * .86, 116, 'normal'); c.fillText(l, w / 2, h * (.31 + i * .42)); });
      }),
      side: side((c, w, h) => cover(c, sOdilon, 0, 0, w, h, .3)),
    },
    hermetic: {
      shape: 'bunker', width: 1.18, players: 2, porthole: true, body: '#7c4a30', trim: '#8fd0b8', deck: '#12393a', buttons: ['#ff6a4d', '#8fd0b8', '#ffd08a'],
      marquee: sign('#082f31', (c, w, h) => {
        c.fillStyle = '#dff7ec'; fit(c, 'HERMETIC', w * .8, 170); c.fillText('HERMETIC', w / 2, h / 2 + 8);
      }),
      side: side((c, w, h) => cover(c, sHermetic, 0, 0, w, h, .45)),
    },
    deadbyheart: {
      shape: 'classic', body: '#231a33', trim: '#ff7a2f', deck: '#171122', buttons: ['#ff7a2f', '#ff7a2f', '#fff0da', '#c9b8ff', '#c9b8ff', '#c9b8ff'],
      marquee: sign('#ff6a21', (c, w, h) => {
        c.fillStyle = '#1d1430'; fit(c, 'DEAD BY HEART', w * .9, 150); c.fillText('DEAD BY HEART', w / 2, h / 2 + 8);
      }),
      side: side((c, w, h) => cover(c, sDbh, 0, 0, w, h, .4)),
    },
  };

  const cabs = {};
  const blobTex = canvasTexture(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 20, 128, 128, 126);
    g.addColorStop(0, 'rgba(20,4,8,.62)'); g.addColorStop(.55, 'rgba(20,4,8,.3)'); g.addColorStop(1, 'rgba(20,4,8,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  });
  for (const [id, spec] of Object.entries(specs)) {
    const cab = buildCabinet(spec);
    cab.position.x = HOME[id];
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(cab.userData.W * 1.5, 1.35).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, toneMapped: false }));
    blob.position.y = .003;
    cab.add(blob);
    scene.add(cab);
    cabs[id] = cab;
    const g = data.games.find((x) => x.id === id);
    if (g) cab.userData.slides = new Slides(cab.userData.glass.material, g.shots.map((s) => img(`${s}.webp`)), () => {});
  }
  // BREACH stands in the dark: its own screen lights the floor.
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    map: canvasTexture(256, 256, (c) => {
      const g = c.createRadialGradient(128, 128, 4, 128, 128, 126);
      g.addColorStop(0, 'rgba(255,61,90,.6)'); g.addColorStop(.4, 'rgba(255,61,90,.2)'); g.addColorStop(1, 'rgba(255,61,90,0)');
      c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    }),
  }));
  glow.position.set(0, .002, .55);
  cabs.breach.add(glow);

  // ---- attract mode of the house machine ----
  const tube = document.createElement('canvas'); tube.width = 800; tube.height = 500;
  const tc = tube.getContext('2d');
  const tubeTex = new THREE.CanvasTexture(tube); tubeTex.colorSpace = THREE.SRGBColorSpace; tubeTex.anisotropy = 8;
  const mu = cabs.master.userData.glass.material.uniforms;
  mu.a.value = mu.b.value = tubeTex; mu.ra.value = mu.rb.value = 1.6;
  let refusedUntil = 0; let tubeState = '';
  const stars = Array.from({ length: 70 }, (_, i) => [(i * 137.5) % 800, (i * 71.3) % 500, 1 + (i % 3)]);
  function drawTube(t) {
    const refused = t < refusedUntil;
    const blink = refused ? Math.floor(t * 7) % 2 : Math.floor(t * 1.4) % 3 > 0;
    const drift = calm ? 0 : Math.floor(t * 24);
    const s = `${refused}${blink}${drift}`;
    if (s === tubeState) return; tubeState = s;
    tc.fillStyle = refused ? '#ee4328' : '#101a5c'; tc.fillRect(0, 0, 800, 500);
    tc.fillStyle = '#6f86ff';
    if (!refused) for (const [x, y, k] of stars) tc.fillRect((x + 800 - (drift * k) % 800) % 800, y, k * 2, k * 2);
    tc.textAlign = 'center'; tc.textBaseline = 'middle';
    if (refused) {
      tc.fillStyle = blink ? '#fff0da' : '#2a0f14'; fit(tc, data.screen.refused, 700, 170); tc.fillText(data.screen.refused, 400, 258);
    } else {
      tc.fillStyle = '#fff0da'; fit(tc, 'INSERT', 640, 150);
      tc.fillText('INSERT', 400, 118);
      tc.fillStyle = blink ? '#ffc531' : '#3f55d8'; tc.fillText('NO COIN', 400, 246, 700);
      tc.fillStyle = '#fff0da'; tc.fontStretch = 'normal'; tc.font = '800 40px Anybody';
      tc.fillText(data.screen.press, 400, 368);
      tc.font = '800 34px Anybody'; tc.fillText(data.screen.credits, 380, 442);
      const x = 380 + tc.measureText(data.screen.credits).width / 2 + 44;
      tc.lineWidth = 6; tc.strokeStyle = '#ffc531'; tc.beginPath();
      for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; const d = 1 + Math.sin(a) ** 2; tc.lineTo(x + 28 * Math.cos(a) / d, 441 + 30 * Math.sin(a) * Math.cos(a) / d); }
      tc.stroke();
    }
    tubeTex.needsUpdate = true;
  }

  // ---- the coin ----
  const gold = new THREE.MeshStandardMaterial({ color: '#f2b63c', metalness: 1, roughness: .24 });
  const relief = canvasTexture(512, 512, (c) => {
    c.fillStyle = '#777'; c.fillRect(0, 0, 512, 512);
    c.strokeStyle = '#fff'; c.lineWidth = 26; c.beginPath(); c.arc(256, 256, 232, 0, 7); c.stroke();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 300px Anybody'; c.fillText('0', 256, 276);
    for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; c.beginPath(); c.arc(256 + 200 * Math.cos(a), 256 + 200 * Math.sin(a), 6, 0, 7); c.fill(); }
  });
  relief.colorSpace = THREE.NoColorSpace;
  const face = gold.clone(); face.bumpMap = relief; face.bumpScale = 6;
  const R = .1;
  const coin = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .014, 72).rotateX(Math.PI / 2), [gold, face, face]);
  disc.castShadow = true; coin.add(disc); scene.add(coin);

  const slotAt = new THREE.Vector3(.09, .554, .345);
  const trayAt = new THREE.Vector3(.09, .3, .34);
  const restWide = new THREE.Vector3(-1.12, 1.24, .5); const restTall = new THREE.Vector3(-.95, .8, .6); const restDoor = new THREE.Vector3(-.22, .66, .55);
  const rest = new THREE.Vector3(); const from = new THREE.Vector3();
  const pointer = new THREE.Vector2(); const pointerSoft = new THREE.Vector2();
  let toss = -1; let tossed = 0; let shake = 0; let marks = 0;
  const said = document.getElementById('said');

  function insertCoin() {
    if (toss >= 0) return;
    toss = 0; marks = 0; from.copy(coin.position); from.w = coin.rotation.y;
    said.textContent = '';
  }
  const refusal = () => { said.textContent = data.refusals[tossed++ % data.refusals.length]; };

  function moveCoin(t, dt, near) {
    coin.visible = near;
    if (!near) return;
    if (toss < 0) {
      const f = calm ? 0 : t;
      coin.position.lerp(from.set(rest.x + pointerSoft.x * .05, rest.y + Math.sin(f * 1.5) * .025 + pointerSoft.y * .03, rest.z), 1 - Math.exp(-dt * 6));
      coin.rotation.set(0, calm ? -.5 : f * 1.3, .12); coin.scale.setScalar(lerp(coin.scale.x, 1, .15));
      return;
    }
    toss += dt;
    const once = (n, fn) => { if (!(marks & (1 << n))) { marks |= 1 << n; fn(); } };
    if (toss < .55) { // up to the slot, turning edge-on
      const k = smoothstep(toss, 0, .5);
      coin.position.lerpVectors(from, slotAt, k); coin.position.z += Math.sin(k * Math.PI) * .22; coin.position.y += Math.sin(k * Math.PI) * .1;
      coin.rotation.set(0, lerp(from.w % (Math.PI * 2), Math.PI / 2, k), lerp(.12, 0, k)); coin.scale.setScalar(lerp(1, .3, k));
    } else if (toss < .8) {
      once(0, () => clink(.7));
      coin.position.copy(slotAt); coin.position.z -= (toss - .55) * .5;
    } else if (toss < 1.35) {
      coin.visible = false;
      once(1, () => { refusedUntil = t + 1.9; shake = 1; buzz(); });
    } else if (toss < 3) { // spat out, two bounces
      once(2, () => { clink(1); refusal(); });
      const s = toss - 1.35;
      const y0 = trayAt.y; const fall = Math.sqrt(2 * y0 / 5);
      let y; let r = s;
      if (s < fall) y = y0 - 2.5 * s * s;
      else {
        r = s - fall; let v = 1.25; let n = 3;
        while (r > 2 * v / 5 && v > .1) { r -= 2 * v / 5; v *= .55; n++; }
        for (let i = 3; i <= Math.min(n, 5); i++) once(i, () => clink(.8 / (i - 2), 3200));
        y = v > .1 ? v * r - 2.5 * r * r : 0;
      }
      coin.scale.setScalar(lerp(.3, 1, clamp(s * 3, 0, 1)));
      coin.position.set(trayAt.x + s * .16, y + R * coin.scale.x, trayAt.z + s * .5);
      coin.rotation.set(s * 6, Math.PI / 2 - s * 1.5, 0);
    } else { toss = -1; }
  }
  document.getElementById('coin').addEventListener('click', insertCoin);
  const sound = document.getElementById('sound');
  sound.addEventListener('click', () => sound.setAttribute('aria-pressed', toggleSound()));

  // The canvas lets clicks through, so clicks on the machine or the coin are picked here.
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  const pick = (e) => {
    if (e.target.closest('a,button,p,h2,dl,li,.card,.code,footer') || cur.h < 1) return null;
    ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ndc, cam);
    if (cabs.master.visible && ray.intersectObjects([coin, cabs.master], true).length) return 'coin';
    return data.games.find((g) => cabs[g.id].visible && ray.intersectObject(cabs[g.id].userData.body, true).length) ?? null;
  };
  addEventListener('click', (e) => {
    const hit = pick(e);
    if (hit === 'coin') insertCoin(); else if (hit) location.href = hit.url;
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    root.style.cursor = pick(e) ? 'pointer' : '';
  }, { passive: true });

  // ---- camera stops, tied to the sections of the page ----
  let stops = []; let vw = 1; let vh = 1; let tall = false; let codeTop = 0; let codeEnd = 0;
  // On a phone the machine stands in the space left between the title and the text.
  const between = (over, under) => {
    const o = document.querySelector(over).getBoundingClientRect(); const u = document.querySelector(under).getBoundingClientRect();
    const a = o.bottom - o.height * .06 + scrollY; const b = u.top - 8 + scrollY;
    return { h: 2.16 * vh / Math.max(160, b - a), sy: .5 - (a + b) / 2 / vh };
  };
  const POSE = {
    //  target y, visible height, azimuth, elevation, shift of the subject on screen
    hero: () => (tall ? { y: .98, az: -.5, el: .1, sx: .15, ...between('.hero h1', '.hero .copy') } : { y: .97, h: 2.3, az: -.52, el: .07, sx: .235, sy: -.015 }),
    door: () => (tall ? { y: .46, h: 1.62, az: -.2, el: .1, sx: .06, sy: .29 } : { y: .5, h: 1.12, az: -.12, el: .1, sx: .3, sy: 0 }),
    stand: (s) => (tall ? { y: .98, h: 4.9, az: .5 * s, el: .1, sx: 0, sy: .215 } : { y: .97, h: 2.35, az: .56 * s, el: .08, sx: .235 * -s, sy: 0 }),
    lineup: () => (tall ? { y: .95, h: Math.max(4.6, 4.3 / (vw / vh)), az: 0, el: .06, sx: 0, sy: .06 } : { y: .92, h: Math.max(3.5, 6.5 / (vw / vh)), az: 0, el: .05, sx: 0, sy: -.01 }),
  };
  function dive(cab) {
    const { glass, sw, sh } = cab.userData;
    const p = cab.userData.body.localToWorld(glass.position.clone());
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(glass.quaternion);
    const h = tall ? sw * .86 / (vw / vh) : Math.min(sh, sw / (vw / vh)) * .95;
    return { x: p.x, y: p.y, z: p.z, h, az: 0, el: Math.asin(n.y), sx: 0, sy: tall ? .16 : 0 };
  }
  function layout() {
    vw = innerWidth; vh = innerHeight; tall = vw / vh < 1 || vw <= 760;
    renderer.setPixelRatio(ratio); renderer.setSize(vw, vh, false);
    cam.aspect = vw / vh;
    stops = [...document.querySelectorAll('[data-pose]')].map((el) => {
      const r = el.getBoundingClientRect(); const mid = r.top + scrollY + r.height / 2 - vh / 2;
      const game = el.closest('[data-game]'); const id = game?.dataset.game ?? 'master';
      const s = game?.dataset.side === 'left' ? 1 : -1;
      const kind = el.dataset.pose;
      const home = { x: kind === 'lineup' ? 0 : HOME[id], z: 0 };
      const pose = kind === 'dive' ? dive(cabs[id]) : { ...home, ...POSE[kind](s) };
      if (kind === 'dive') pose.x = HOME[id];
      const slack = Math.max(0, (r.height - vh) / 2) * (kind === 'dive' ? .95 : .55);
      return { mid: Math.max(0, mid), slack, pose, kind, id, look: LOOK[kind === 'lineup' ? 'end' : game ? id : kind] };
    });
    stops[0].mid = 0; stops[0].slack = vh * .06;
    const code = document.getElementById('code').getBoundingClientRect();
    codeTop = code.top + scrollY; codeEnd = code.bottom + scrollY;
  }

  const cur = { x: 0, y: 1, z: 0, h: 2, az: 0, el: 0, sx: 0, sy: 0, light: 1 };
  const bg = new THREE.Color(); const c2 = new THREE.Color();
  const ease = (k) => k * k * (3 - 2 * k);
  const header = document.querySelector('header');
  let y = scrollY; let lastBar = ''; let atEnd = null;

  function place() {
    let i = 0;
    while (i < stops.length - 2 && y > stops[i + 1].mid) i++;
    const A = stops[i]; const B = stops[i + 1];
    const a = A.mid + A.slack; const b = Math.max(a + 1, B.mid - B.slack);
    let k = clamp((y - a) / (b - a), 0, 1);
    if (calm) k = Math.round(k);
    const e = ease(k);
    // Colours change in the middle of the way, positions all along it.
    const kc = smoothstep(k, .3, .7);
    for (const p of ['x', 'y', 'z', 'az', 'el', 'sx', 'sy']) cur[p] = lerp(A.pose[p], B.pose[p], e);
    cur.h = Math.exp(lerp(Math.log(A.pose.h), Math.log(B.pose.h), e));
    // Between two machines, step back before moving on.
    if (A.kind === 'dive' && B.kind !== 'dive') cur.h += Math.sin(e * Math.PI) * 1.1;
    bg.set(A.look[0]).lerp(c2.set(B.look[0]), kc);
    cur.light = lerp(A.look[2], B.look[2], kc);
    const kd = B.kind === 'door' ? e : i ? 1 : 0;
    rest.copy(tall ? restTall : restWide).lerp(restDoor, kd);
    const bar = (kc < .5 ? A : B).look[1];
    if (bar !== lastBar) root.style.setProperty('--bar', lastBar = bar);
    const solid = cur.h < 1.1 && (A.kind === 'dive' || B.kind === 'dive');
    header.classList.toggle('solid', solid);
    if (tall) {
      const inCode = scrollY > codeTop - 40 && scrollY < codeEnd - 40;
      header.style.setProperty('--barbg', inCode ? '#fff0da' : document.body.style.backgroundColor);
    } else if (solid) header.style.setProperty('--barbg', (A.kind === 'dive' ? A : B).look[0]);
    document.body.style.backgroundColor = `#${bg.getHexString()}`;

    // The four machines line up while the code section covers the stage.
    const end = y > codeTop + 10;
    if (end !== atEnd) {
      atEnd = end;
      const gap = tall ? 1.04 : 1.62;
      data.games.forEach((g, n) => {
        const c = cabs[g.id];
        c.position.x = end ? (n - 1.5) * gap : HOME[g.id];
        c.rotation.y = end ? (tall ? 0 : (1.5 - n) * -.16) : 0;
      });
      glow.visible = !end;
      if (end) for (const g of data.games) cabs[g.id].userData.slides.load();
    }
    const last = stops.at(-1);
    if (end) { Object.assign(cur, last.pose); cur.light = 1; bg.set(last.look[0]); document.body.style.backgroundColor = last.look[0]; }

    const aspect = vw / vh;
    const wide = cur.h * aspect + 2.6;
    for (const [id, c] of Object.entries(cabs)) {
      const near = Math.abs(c.position.x - cur.x - (-cur.sx) * cur.h * aspect) < wide / 2 + .9;
      c.visible = id === 'master' ? !end && near : near;
      if (Math.abs(c.position.x - cur.x) < GAP * 1.2) c.userData.slides?.load();
    }
  }

  function aim(t) {
    const px = calm ? 0 : pointerSoft.x; const py = calm ? 0 : pointerSoft.y;
    const free = clamp((cur.h - .6) / 1.2, 0, 1);
    const az = cur.az + px * .07 * free; const el = clamp(cur.el - py * .03 * free, .02, 1.2);
    const d = cur.h / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    cam.position.set(cur.x + Math.sin(az) * Math.cos(el) * d, cur.y + Math.sin(el) * d, cur.z + Math.cos(az) * Math.cos(el) * d);
    cam.lookAt(cur.x, cur.y, cur.z);
    cam.setViewOffset(vw, vh, -cur.sx * vw, cur.sy * vh, vw, vh);
    key.position.set(cur.x - 2.4, 4.6, 3.6); key.target.position.set(cur.x, .5, 0);
    key.intensity = 2.6 * cur.light; scene.environmentIntensity = .62 * cur.light;
  }

  // ---- entrance: the machine drops in ----
  const dropped = calm ? 1 : 0; let intro = dropped; let landed = !!calm;
  function entrance(dt) {
    const b = cabs.master.userData.body;
    if (intro < 1) {
      intro = Math.min(1, intro + dt / 1.05);
      const f = Math.min(1, intro / .45);
      cabs.master.position.y = (1 - f * f) * 3.2;
      const s = intro > .45 ? Math.exp(-(intro - .45) * 9) * Math.cos((intro - .45) * 26) : 0;
      b.scale.set(1 + s * .05, 1 - s * .09, 1 + s * .05);
      if (intro > .45 && !landed) landed = true;
    } else { cabs.master.position.y = 0; b.scale.set(1, 1, 1); }
    shake = Math.max(0, shake - dt * 2.2);
    b.rotation.z = Math.sin(shake * 40) * .012 * shake; b.position.x = Math.sin(shake * 55) * .008 * shake;
  }

  let prev = performance.now(); let slow = 0; let frames = 0; let t = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - prev) / 1000); const raw = now - prev; prev = now; t += dt;
    const goal = scrollY;
    y = calm || Math.abs(goal - y) > vh * 6 ? goal : lerp(y, goal, 1 - Math.exp(-dt * 9));
    // Under the code section nothing shows, so nothing is drawn.
    const covered = goal > codeTop && goal + vh < codeEnd;
    if (covered) { y = goal; place(); return; }
    pointerSoft.lerp(pointer, 1 - Math.exp(-dt * 4));
    entrance(dt); place(); aim(t);
    const master = cabs.master.visible;
    if (master) drawTube(t);
    moveCoin(t, dt, master && landed && cur.h < 4.5 && stops[2].mid - y > vh * .4);
    for (const c of Object.values(cabs)) {
      if (!c.visible) continue;
      c.userData.slides?.tick(dt, calm);
      c.userData.glass.material.uniforms.crt.value = clamp((cur.h - .45) / .8, .12, 1);
      if (!calm) c.userData.sticks.forEach((s, n) => { s.rotation.x = Math.sin(t * 2.3 + n * 2 + c.id) * .14; s.rotation.z = Math.sin(t * 1.7 + n + c.id) * .18; });
    }
    renderer.render(scene, cam);
    // Slow machine: lower the resolution, then drop the shadows.
    if (raw < 200 && t > 2) { frames++; if (raw > 26) slow++; }
    if (frames === 90) {
      if (slow > 45) {
        if (ratio > 1) { ratio = Math.max(1, ratio * .75); layout(); } else if (key.castShadow) key.castShadow = false;
      }
      frames = slow = 0;
    }
  }

  root.classList.add('gl');
  layout();
  coin.position.copy(tall ? restTall : restWide);
  let w0 = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== w0 || !tall) { w0 = innerWidth; layout(); atEnd = null; } });
  addEventListener('load', layout);
  document.fonts.ready.then(layout);
  renderer.compile(scene, cam);
  renderer.setAnimationLoop(frame);
  if (location.hash) document.querySelector(location.hash.replace(/[^#\w-]/g, ''))?.scrollIntoView();
  root.dataset.ready = '1';
}
