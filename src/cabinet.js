// Arcade cabinets, built from a side profile. Each machine has its own silhouette.
// Units are metres. The player stands on +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { screenMaterial } from './screen.js';

const V2 = (p) => new THREE.Vector2(p[0], p[1]);

// Profiles are [z, y], from the back foot, round the front, to the top. The named corners say where parts go.
const PROFILES = {
  classic: {
    pts: [[-.42, 0], [.3, 0], [.3, .74], [.47, .86], [.45, .95], [.17, 1.03], [.03, 1.53], [.27, 1.6], [.29, 1.86], [-.2, 1.9], [-.42, 1.6]],
    panel: [4, 5], screen: [5, 6], marquee: [7, 8],
  },
  // Round-shouldered, like a wooden travelling theatre.
  round: {
    pts: [[-.4, 0], [.26, 0], [.32, .4], [.28, .76], [.48, .88], [.44, .98], [.16, 1.05], [.04, 1.55], [.26, 1.62], [.25, 1.84], [.1, 2.02], [-.18, 2.02], [-.36, 1.82]],
    panel: [5, 6], screen: [6, 7], marquee: [8, 9], soft: .11,
  },
  // Wide and heavy, for two players.
  bunker: {
    pts: [[-.46, 0], [.36, 0], [.36, .16], [.3, .22], [.3, .7], [.54, .84], [.54, .93], [.2, 1.02], [.07, 1.55], [.33, 1.61], [.37, 1.88], [-.3, 1.88], [-.46, 1.7]],
    panel: [6, 7], screen: [7, 8], marquee: [9, 10], soft: .02,
  },
  // Leaning forward, all angles.
  racer: {
    pts: [[-.36, 0], [.4, 0], [.24, .3], [.3, .78], [.52, .84], [.5, .93], [.18, 1.02], [.05, 1.54], [.38, 1.62], [.34, 1.84], [-.44, 1.98], [-.24, 1.1]],
    panel: [5, 6], screen: [6, 7], marquee: [8, 9], soft: .012,
  },
};

function rounded(pts, r) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = V2(pts[i]);
    const a = V2(pts[(i + n - 1) % n]).sub(p);
    const b = V2(pts[(i + 1) % n]).sub(p);
    const k = Math.min(r, a.length() * .45, b.length() * .45);
    const s = p.clone().add(a.setLength(k));
    const e = p.clone().add(b.setLength(k));
    for (let j = 0; j <= 12; j++) {
      const t = j / 12;
      out.push(new THREE.Vector2(
        (1 - t) ** 2 * s.x + 2 * t * (1 - t) * p.x + t * t * e.x,
        (1 - t) ** 2 * s.y + 2 * t * (1 - t) * p.y + t * t * e.y,
      ));
    }
  }
  return out;
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};

const steel = new THREE.MeshStandardMaterial({ color: '#9a9ca3', metalness: 1, roughness: .32 });
const black = new THREE.MeshStandardMaterial({ color: '#0f0e13', roughness: .62 });
const pit = new THREE.MeshBasicMaterial({ color: '#030203' });

/** Lit coin-return button. Priced at nothing, like everything here. */
let returnMat;
function coinDoor() {
  returnMat ??= new THREE.MeshBasicMaterial({
    toneMapped: false,
    map: canvasTexture(256, 320, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h * .4, 10, w / 2, h / 2, h * .7);
      g.addColorStop(0, '#ffc870'); g.addColorStop(.5, '#ff6f33'); g.addColorStop(1, '#c92c10');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2a0906'; c.textAlign = 'center';
      c.font = '900 170px Anybody'; c.fillText('0', w / 2, 178);
      c.font = '800 54px Anybody'; c.fillText('CENT', w / 2, 262);
    }),
  });
  const g = new THREE.Group();
  g.add(mesh(new RoundedBoxGeometry(.4, .44, .03, 3, .014), black));
  g.add(mesh(new RoundedBoxGeometry(.365, .405, .03, 3, .01), new THREE.MeshStandardMaterial({ color: '#2b2a31', roughness: .42, metalness: .6 }), 0, 0, .008));
  for (const x of [-.09, .09]) {
    g.add(mesh(new RoundedBoxGeometry(.115, .19, .03, 3, .01), steel, x, .075, .018));
    g.add(mesh(new RoundedBoxGeometry(.074, .096, .02, 3, .006), returnMat, x, .048, .03));
    const slot = mesh(new THREE.BoxGeometry(.008, .046, .01), pit, x, .134, .0302);
    slot.castShadow = false;
    g.add(slot);
    g.add(mesh(new RoundedBoxGeometry(.115, .09, .02, 3, .008), steel, x, -.115, .018));
    g.add(mesh(new THREE.BoxGeometry(.085, .056, .01), pit, x, -.118, .0245));
  }
  const bolt = new THREE.CylinderGeometry(.007, .007, .008, 12).rotateX(Math.PI / 2);
  for (const x of [-.165, .165]) for (const y of [-.185, .185]) g.add(mesh(bolt, steel, x, y, .026));
  g.add(mesh(new THREE.CylinderGeometry(.014, .014, .012, 20).rotateX(Math.PI / 2), steel, 0, -.03, .026));
  return g;
}

function joystick(color) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.034, .038, .008, 28), black, 0, .004));
  const stick = new THREE.Group();
  stick.add(mesh(new THREE.CylinderGeometry(.0065, .0065, .085, 12), steel, 0, .046));
  stick.add(mesh(new THREE.SphereGeometry(.024, 28, 20), new THREE.MeshPhysicalMaterial({ color, roughness: .2, clearcoat: 1 }), 0, .1));
  g.add(stick);
  g.userData.stick = stick;
  return g;
}

const button = (color) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(.021, .022, .01, 26), black, 0, .004));
  g.add(mesh(new THREE.CylinderGeometry(.0155, .0165, .013, 26), new THREE.MeshPhysicalMaterial({ color, roughness: .25, clearcoat: 1 }), 0, .012));
  return g;
};

/** Places an object on the profile edge a→b: local x across the cabinet, y along the edge, z out of it. */
function onEdge(obj, a, b, along = .5, out = 0) {
  const d = V2(b).sub(V2(a));
  const p = V2(a).addScaledVector(d, along);
  d.normalize();
  const m = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, d.y, d.x),
    new THREE.Vector3(0, -d.x, d.y),
  );
  obj.quaternion.setFromRotationMatrix(m);
  obj.position.set(0, p.y, p.x).addScaledVector(new THREE.Vector3(0, -d.x, d.y), out);
  return obj;
}

export function buildCabinet(spec) {
  const { pts, panel, screen, marquee, soft = .035 } = PROFILES[spec.shape];
  const W = spec.width ?? .92;
  const inner = W - .07;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const outline = rounded(pts, soft);

  // Side panels with printed art
  const ys = outline.map((p) => p.y); const xs = outline.map((p) => p.x);
  const box = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  const shape = new THREE.Shape(outline);
  const sideGeo = new THREE.ExtrudeGeometry(shape, { depth: .032, bevelEnabled: false });
  const uv = sideGeo.attributes.uv; const pos = sideGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - box.x) / box.w, (pos.getY(i) - box.y) / box.h);
  sideGeo.rotateY(-Math.PI / 2); // profile z → world z, extrusion → -x
  const art = (flip) => {
    const t = spec.side.clone();
    if (flip) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; }
    t.needsUpdate = true;
    return new THREE.MeshPhysicalMaterial({ map: t, roughness: .42, clearcoat: .7, clearcoatRoughness: .25 });
  };
  const edge = new THREE.MeshStandardMaterial({ color: spec.body, roughness: .5 });
  // Seen from -x, z runs left to right; from +x it runs right to left, so that side is mirrored.
  body.add(mesh(sideGeo, [art(false), edge], -W / 2 + .032));
  body.add(mesh(sideGeo, [art(true), edge], W / 2));

  // Core, slightly inside the panels
  const core = new THREE.ExtrudeGeometry(shape, { depth: inner, bevelEnabled: false });
  core.rotateY(-Math.PI / 2);
  core.scale(1, .985, .965);
  core.translate(inner / 2, .008, -.004);
  body.add(mesh(core, new THREE.MeshPhysicalMaterial({ color: spec.body, roughness: .55, clearcoat: spec.matte ? 0 : .3, clearcoatRoughness: .3 })));

  // T-molding, the coloured plastic edge
  const loop = outline.map((p) => new THREE.Vector3(0, p.y, p.x)).filter((p, i, a) => !i || p.distanceTo(a[i - 1]) > 1e-4);
  const path = new THREE.CurvePath();
  loop.forEach((p, i) => path.add(new THREE.LineCurve3(p, loop[(i + 1) % loop.length])));
  const trimGeo = new THREE.TubeGeometry(path, 420, .0175, 8, true);
  const trim = new THREE.MeshPhysicalMaterial({ color: spec.trim, roughness: .3, clearcoat: 1 });
  for (const x of [-W / 2 + .016, W / 2 - .016]) body.add(mesh(trimGeo, trim, x));

  // Screen
  const sLen = V2(pts[screen[1]]).distanceTo(V2(pts[screen[0]]));
  const sh = sLen * .93;
  const sw = Math.min(inner - .06, sh * 1.6);
  const bezel = mesh(new RoundedBoxGeometry(inner, sLen, .02, 2, .008), black);
  body.add(onEdge(bezel, pts[screen[0]], pts[screen[1]], .5, .004));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), screenMaterial(sw / sh, spec.porthole ? .16 : .045));
  body.add(onEdge(glass, pts[screen[0]], pts[screen[1]], .5, .0155));

  // Marquee
  const mLen = V2(pts[marquee[1]]).distanceTo(V2(pts[marquee[0]]));
  const mMat = new THREE.MeshBasicMaterial({ map: spec.marquee, toneMapped: false });
  const sign = mesh(new THREE.PlaneGeometry(inner - .01, mLen * .94), mMat);
  sign.castShadow = false;
  body.add(onEdge(sign, pts[marquee[0]], pts[marquee[1]], .5, .014));

  // Control panel
  const pLen = V2(pts[panel[1]]).distanceTo(V2(pts[panel[0]]));
  const deck = onEdge(new THREE.Group(), pts[panel[0]], pts[panel[1]], .5, .004);
  deck.add(mesh(new RoundedBoxGeometry(inner, pLen, .014, 2, .006), new THREE.MeshPhysicalMaterial({ color: spec.deck, roughness: .4, clearcoat: .6 })));
  const sticks = [];
  const seats = spec.players === 2 ? [-.25, .25] : [0];
  for (const cx of seats) {
    const top = new THREE.Group();
    top.rotation.x = Math.PI / 2;
    top.position.set(cx, -.005, .008);
    const wide = spec.players === 2 ? .115 : .2;
    const j = joystick(spec.trim); j.position.x = -wide; top.add(j); sticks.push(j.userData.stick);
    spec.buttons.forEach((color, i) => {
      const b = button(color);
      const col = i % 3; const row = Math.floor(i / 3);
      b.position.set(wide * .12 + col * .058, 0, (row ? .032 : -.03) - Math.sin(col / 2 * Math.PI) * .014);
      top.add(b);
    });
    deck.add(top);
  }
  body.add(deck);

  // Coin door, on the vertical front
  const front = spec.shape === 'round' ? .325 : spec.shape === 'racer' ? .285 : .305;
  const door = coinDoor();
  door.position.set(0, spec.shape === 'round' ? .4 : .42, front);
  if (spec.shape === 'racer') { door.position.set(0, .53, .283); door.rotation.x = -.12; }
  body.add(door);

  root.userData = { body, glass, sign, door, sticks, sw, sh, W, pMarquee: mMat };
  root.traverse((o) => { if (o.isMesh && o.material === pit) o.castShadow = false; });
  return root;
}
