// A coin, made of a few sine waves. Nothing plays unless the visitor inserts one.
let ctx;
let on = true;
export const toggleSound = () => (on = !on);

export function clink(strength = 1, base = 2900) {
  if (!on) return;
  ctx ??= new AudioContext();
  ctx.resume();
  const t = ctx.currentTime;
  [1, 1.47, 2.09, 2.71].forEach((r, i) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.frequency.value = base * r * (1 + Math.random() * .015);
    g.gain.setValueAtTime(.07 * strength / (i + 1), t);
    g.gain.exponentialRampToValueAtTime(.0001, t + .5 / (1 + i * .5));
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + .6);
  });
}

export function buzz() {
  if (!on) return;
  ctx ??= new AudioContext();
  const t = ctx.currentTime;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(196, t); o.frequency.setValueAtTime(147, t + .12);
  g.gain.setValueAtTime(.035, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .32);
}
