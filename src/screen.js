// The picture tube: rolls from one shot to the next, with a trace of glass.
import * as THREE from 'three';

const blank = new THREE.DataTexture(new Uint8Array([12, 10, 14, 255]), 1, 1);
blank.needsUpdate = true;

export function screenMaterial(aspect, radius) {
  return new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: {
      a: { value: blank }, b: { value: blank }, ra: { value: 1.6 }, rb: { value: 1.6 },
      mixv: { value: 0 }, aspect: { value: aspect }, radius: { value: radius }, crt: { value: 1 }, time: { value: 0 },
    },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `
      varying vec2 v; uniform sampler2D a, b; uniform float ra, rb, mixv, aspect, radius, crt, time;
      vec4 cover(sampler2D t, float r, vec2 p){
        vec2 k = r > aspect ? vec2(aspect / r, 1.) : vec2(1., r / aspect);
        return texture2D(t, (p - .5) * k + .5);
      }
      void main(){
        vec2 q = v - .5;
        vec2 p = q * (1. + crt * .05 * dot(q, q)) + .5;
        // The next shot rolls down like a badly held picture, behind a bright line.
        float cut = 1.04 - 1.08 * smoothstep(0., 1., mixv);
        vec3 c = p.y > cut ? cover(b, rb, p).rgb : cover(a, ra, p).rgb;
        c += step(.001, mixv) * vec3(1., .85, .6) * exp(-abs(p.y - cut) * 70.) * .8;
        c *= 1. - crt * .1 * (.5 + .5 * sin(v.y * 900.));
        c *= 1. - crt * .5 * pow(length(q) * 1.25, 4.);
        c += crt * .07 * smoothstep(.16, .0, abs(q.x * .8 + q.y - .28));
        vec2 d = abs(q) * vec2(aspect, 1.) - vec2(aspect, 1.) * .5 + radius;
        float s = length(max(d, 0.)) - radius;
        float m = 1. - smoothstep(-.004, .0, s);
        gl_FragColor = vec4(mix(vec3(.01), c, m), 1.);
        #include <colorspace_fragment>
      }`,
  });
}

/** Loads the shots of one machine the first time it comes near, then cycles through them. */
export class Slides {
  constructor(mat, urls, invalidate) {
    this.u = mat.uniforms; this.urls = urls; this.tex = []; this.i = 0; this.hold = 0; this.state = 0; this.invalidate = invalidate;
  }

  load() {
    if (this.state) return;
    this.state = 1;
    const loader = new THREE.TextureLoader();
    const next = (i) => {
      if (i >= this.urls.length) return;
      loader.load(this.urls[i], (t) => {
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
        this.tex.push(t);
        if (this.tex.length === 1) { this.set('a', t); this.set('b', t); this.invalidate(); }
        next(i + 1);
      }, undefined, () => next(i + 1));
    };
    next(0);
  }

  set(slot, t) { this.u[slot].value = t; this.u['r' + slot].value = t.image.width / t.image.height; }

  tick(dt, still) {
    if (this.tex.length < 2 || still) return;
    this.hold += dt;
    if (this.hold > 3.4) {
      this.u.mixv.value = Math.min(1, (this.hold - 3.4) / .7);
      if (this.hold > 4.1) {
        this.set('a', this.u.b.value); this.u.mixv.value = 0;
        this.i = (this.i + 1) % this.tex.length;
        this.set('b', this.tex[(this.i + 1) % this.tex.length]);
        this.hold = 0;
      }
    } else if (this.u.b.value === this.u.a.value) this.set('b', this.tex[(this.i + 1) % this.tex.length]);
  }
}
