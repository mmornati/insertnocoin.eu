import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildCabinet, canvasTexture } from './cabinet.js';
import { Slides } from './screen.js';
import { buzz, clink, toggleSound } from './sound.js';

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// For each section: its background (also set in style.css), the colour of the header text, the strength of the lights.
const LOOK = {
  hero: ['#ee4328', '#2a0f14', 1], door: ['#fff0da', '#2a0f14', 1],
  breach: ['#0d0e15', '#e9ebf5', .5], odilon: ['#f4b52e', '#221a2c', 1],
  hermetic: ['#0b4648', '#e4f6ee', .8], deadbyheart: ['#bba9ec', '#1d1430', 1],
  code: ['#fff0da', '#2a0f14', 1],
  end: ['#ee4328', '#2a0f14', 1],
};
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
  renderer.autoClear = false;
  renderer.setScissorTest(true);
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
  const restWide = new THREE.Vector3(-1.12, 1.24, .5); const restTall = new THREE.Vector3(-1.3, .8, .5); const restDoor = new THREE.Vector3(-.22, .66, .55);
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

  function moveCoin(t, dt) {
    coin.visible = true;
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
    if (e.target.closest('a,button,p,h2,dl,li,.card,.code,footer') ) return null;
    const zone = zones.find((z) => z.view && e.clientY >= z.a && e.clientY < z.b);
    if (!zone || zone.view.h < 1) return null;
    dress(zone);
    ndc.set(e.clientX / vw * 2 - 1, 1 - e.clientY / vh * 2); ray.setFromCamera(ndc, cam);
    if (zone.kind === 'master' && ray.intersectObjects([coin, cabs.master], true).length) return 'coin';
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

  // ---- zones: each machine is drawn only inside its own section, in the room the text leaves ----
  // vw, vh: size of the canvas. fh: height that is always visible, with the browser bars of a phone shown.
  let vw = 1; let vh = 1; let fh = 1; let tall = false; let zones = []; let skins = [];
  const BAR = 64;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;top:0;width:0;height:100svh';
  document.body.append(probe);
  const $ = (q, el = document) => el.querySelector(q);
  const box = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY }; };
  const between = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const ease = (k) => k * k * (3 - 2 * k);
  // Width of a machine on screen, in metres, once turned.
  const girth = (cab, az) => (cab.userData.W * Math.cos(az) + .92 * Math.abs(Math.sin(az))) * 1.06;
  const TALL = 2.1; // height of a machine with a little air

  // Largest machine that fits a room of w by h pixels, as pixels per metre.
  const fill = (cab, az, w, h) => Math.min(h / TALL, w / girth(cab, az));

  function dive(cab) {
    const { glass, sw, sh, body } = cab.userData;
    cab.position.set(0, 0, 0); cab.rotation.y = 0; body.scale.set(1, 1, 1); cab.updateWorldMatrix(true, true);
    const p = body.localToWorld(glass.position.clone());
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(glass.quaternion);
    const px = tall ? vw / (sw * .98) : Math.max(fh / sh, vw / sw) * 1.05;
    return { x: 0, y: p.y, z: p.z, az: 0, el: Math.asin(n.y), px, cx: vw / 2, cy: tall ? BAR + sh * px / 2 : (fh + BAR) / 2 };
  }

  function layout() {
    vw = stage.clientWidth; vh = stage.clientHeight; fh = probe.offsetHeight; tall = vw / fh < 1 || vw <= 760;
    renderer.setPixelRatio(ratio); renderer.setSize(vw, vh, false);
    cam.aspect = vw / vh;
    const hero = $('.hero'); const why = $('.why'); const end = $('.end');
    const H = box(hero); const h1 = box($('h1', hero)); const hc = box($('.copy', hero));
    const Y = box(why); const wt = box($('h2', why)); const wc = box($('.copy', why));
    const m = cabs.master; const door = { x: 0, y: .5, z: 0, az: -.12, el: .1 };
    zones = [];
    if (tall) {
      const a = h1.bottom - (h1.bottom - h1.top) * .04; const b = hc.top - 10;
      const px = fill(m, .5, vw * .66, b - a);
      const pose = { x: 0, y: .97, z: 0, az: -.5, el: .1, px, cx: vw * .66 };
      zones.push({ kind: 'master', id: 'master', top: H.top, bottom: H.bottom, at: () => ({ ...pose, cy: (a + b) / 2 - scrollY }) });
      // The foot of the machine stands on the title.
      const dp = vw * .9 / girth(m, .12);
      zones.push({ kind: 'master', id: 'master', door: true, top: Y.top, bottom: wt.top - 6, at: () => ({ ...door, px: dp, cx: vw / 2, cy: wt.top - 22 - .5 * dp - scrollY }) });
    } else {
      const words = document.createRange(); words.selectNodeContents($('h1 span', hero));
      const x0 = Math.max(words.getBoundingClientRect().right, hc.right) + 12; const x1 = vw - 24;
      const px = fill(m, .52, x1 - x0, fh - BAR - 10); const dp = fh / 1.12;
      const l0 = (x0 + x1) / 2 - girth(m, .52) * px / 2; const l1 = wc.right + 32;
      const from = fh * .06; const to = (Y.top + Y.bottom - fh) / 2;
      zones.push({ kind: 'master', id: 'master', top: H.top, bottom: Y.bottom, at: () => {
        const k = calm ? +(y > (from + to) / 2) : ease(between(y, from, to));
        const p = Math.exp(lerp(Math.log(px), Math.log(dp), k)); const az = lerp(-.52, door.az, k);
        return { x: 0, y: lerp(.97, door.y, k), z: 0, az, el: lerp(.07, .1, k), px: p, k,
          cx: lerp(l0, l1, k) + girth(m, az) * p / 2, cy: lerp((fh + BAR) / 2, fh / 2, k) + Math.min(0, Y.bottom - scrollY - fh) };
      } });
    }
    for (const el of document.querySelectorAll('[data-game]')) {
      const id = el.dataset.game; const cab = cabs[id]; const G = box(el); const copy = $('.copy', el); const C = box(copy);
      const s = el.dataset.side === 'left' ? 1 : -1;
      const inn = dive(cab); const wideAz = .9;
      const room = s < 0 ? [C.right + 24, vw - 20] : [20, C.left - 24];
      const px = tall ? fill(cab, .5, vw * .88, fh * .62) : fill(cab, .6, room[1] - room[0], fh - BAR - 16);
      // The dive starts once the text has left.
      const z0 = tall ? BAR : fh * .3; const z1 = z0 - fh * .7;
      zones.push({ kind: 'game', id, top: G.top, bottom: G.bottom, at: () => {
        const T = G.top - scrollY; const B = G.bottom - scrollY; const c = C.bottom - y;
        const k = calm ? +(c < (z0 + z1) / 2) : ease(between(c, z0, z1));
        const lift = Math.min(0, B - fh);
        const turn = calm ? 0 : between(T, 0, fh);
        const az = s * (tall ? .5 : lerp(.56, wideAz, turn));
        const rest = tall
          ? { cx: vw / 2, cy: Math.max((fh + BAR) / 2, C.bottom - scrollY + 20 + px * TALL / 2) }
          : { cx: (room[0] + room[1]) / 2, cy: (fh + BAR) / 2 + Math.max(0, T) };
        if (!tall) copy.style.opacity = between(c, fh * .1, fh * .3);
        else copy.style.opacity = '';
        return { x: 0, y: lerp(.98, inn.y, k), z: lerp(0, inn.z, k), az: lerp(az, 0, k), el: lerp(.09, inn.el, k),
          px: Math.exp(lerp(Math.log(px), Math.log(inn.px), k)), cx: lerp(rest.cx, inn.cx, k), cy: lerp(rest.cy, inn.cy, k) + lift };
      } });
    }
    const E = box(end); const ha = box($('.huge', end)).bottom; const hb = box($('.copy', end)).top - 14;
    const step = tall ? 1.04 : 1.5;
    const lp = Math.min((hb - ha) / TALL, (vw - 24) / (3 * step + 1.6));
    zones.push({ kind: 'end', id: 'end', step, top: E.top, bottom: E.bottom, at: () => ({ x: 0, y: .97, z: 0, az: 0, el: .05, px: lp, cx: vw / 2, cy: (ha + hb) / 2 - scrollY }) });
    skins = [[H, LOOK.hero], [Y, LOOK.door], ...zones.filter((z) => z.kind === 'game').map((z) => [z, LOOK[z.id]]), [box($('#code')), LOOK.code], [E, LOOK.end]];
  }

  const header = $('header');
  let y = scrollY; let skin = null;

  function look() {
    const at = scrollY + BAR / 2;
    const now = (skins.find(([r]) => at < r.bottom) ?? skins.at(-1))[1];
    if (now === skin) return;
    skin = now;
    root.style.setProperty('--bar', now[1]); header.style.setProperty('--barbg', now[0]);
  }

  // Set the scene and the camera for one zone.
  function dress(zone) {
    const v = zone.view;
    for (const [id, c] of Object.entries(cabs)) {
      c.visible = zone.kind === 'end' ? id !== 'master' : id === zone.id;
      const n = data.games.findIndex((g) => g.id === id);
      c.position.x = zone.kind === 'end' && n >= 0 ? (n - 1.5) * zone.step : 0;
      c.rotation.y = zone.kind === 'end' && !tall ? (1.5 - n) * -.16 : 0;
    }
    coin.visible = zone.kind === 'master' && zone.coin;
    glow.visible = zone.kind === 'game';
    const light = LOOK[zone.id === 'master' ? 'hero' : zone.id][2];
    const free = calm ? 0 : clamp((v.h - .6) / 1.2, 0, 1);
    const az = v.az + pointerSoft.x * .07 * free; const el = clamp(v.el - pointerSoft.y * .03 * free, .02, 1.2);
    const d = v.h / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    cam.position.set(v.x + Math.sin(az) * Math.cos(el) * d, v.y + Math.sin(el) * d, v.z + Math.cos(az) * Math.cos(el) * d);
    cam.lookAt(v.x, v.y, v.z);
    cam.setViewOffset(vw, vh, vw / 2 - v.cx, vh / 2 - v.cy, vw, vh);
    cam.updateMatrixWorld();
    key.position.set(-2.4, 4.6, 3.6); key.target.position.set(0, .5, 0);
    key.intensity = 2.6 * light; scene.environmentIntensity = .62 * light;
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
    pointerSoft.lerp(pointer, 1 - Math.exp(-dt * 4));
    entrance(dt); look();
    renderer.setScissor(0, 0, vw, vh); renderer.clear();
    for (const zone of zones) {
      zone.a = Math.max(0, zone.top - scrollY); zone.b = Math.min(vh, zone.bottom - scrollY);
      const games = zone.kind === 'end' ? data.games.map((g) => cabs[g.id]) : [cabs[zone.id]];
      if (zone.a < vh * 2 && zone.b > -vh) games.forEach((c) => c.userData.slides?.load());
      zone.view = null;
      if (zone.b - zone.a < 1) continue;
      const v = zone.view = zone.at(); v.h = vh / v.px;
      if (zone.kind === 'master') {
        drawTube(t);
        const kd = zone.door ? 1 : v.k ?? 0;
        rest.copy(tall ? restTall : restWide).lerp(restDoor, kd);
        zone.coin = landed && (!zone.door || zones[0].b < fh * .4);
        if (zone.coin) moveCoin(t, dt);
        zone.coin &&= coin.visible;
      }
      dress(zone);
      for (const c of games) {
        c.userData.slides?.tick(dt, calm);
        c.userData.glass.material.uniforms.crt.value = clamp((v.h - .45) / .8, .12, 1);
        if (!calm) c.userData.sticks.forEach((s, n) => { s.rotation.x = Math.sin(t * 2.3 + n * 2 + c.id) * .14; s.rotation.z = Math.sin(t * 1.7 + n + c.id) * .18; });
      }
      renderer.setScissor(0, vh - zone.b, vw, zone.b - zone.a);
      renderer.render(scene, cam);
    }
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
  // Phones resize the window when their bars slide away. The canvas keeps its size, so nothing stretches.
  new ResizeObserver(layout).observe(stage);
  new ResizeObserver(layout).observe($('main'));
  document.fonts.ready.then(layout);
  renderer.compile(scene, cam);
  renderer.setAnimationLoop(frame);
  if (location.hash) document.querySelector(location.hash.replace(/[^#\w-]/g, ''))?.scrollIntoView();
  root.dataset.ready = '1';
}
