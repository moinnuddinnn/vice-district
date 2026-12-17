let ctx: AudioContext,
  master: GainNode,
  engine: OscillatorNode,
  motor: GainNode;
export function enable() {
  if (ctx) {
    ctx.resume();
    return;
  }
  ctx = new AudioContext();
  master = ctx.createGain();
  master.connect(ctx.destination);
  engine = ctx.createOscillator();
  engine.type = "triangle";
  motor = ctx.createGain();
  engine.connect(motor).connect(master);
  motor.gain.value = 0;
  engine.start();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const a = buffer.getChannelData(0);
  let v = 0;
  for (let i = 0; i < a.length; i++) {
    v = 0.97 * v + 0.03 * (Math.random() - 0.5);
    a[i] = v * 0.37;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  noise.connect(master);
  noise.start();
}
export function mix(active: boolean, speed: number, traffic: number) {
  if (!ctx) return;
  master.gain.setTargetAtTime(active ? 0.6 : 0, ctx.currentTime, 0.04);
  motor.gain.setTargetAtTime(
    speed >= 0 ? 0.15 : traffic * 0.06,
    ctx.currentTime,
    0.06,
  );
  engine.frequency.setTargetAtTime(
    speed >= 0 ? 52 + speed * 4 : 80 + traffic * 25,
    ctx.currentTime,
    0.06,
  );
}
export function tone(freq: number, duration = 0.2) {
  if (!ctx) return;
  const osc = ctx.createOscillator(),
    g = ctx.createGain();
  osc.connect(g).connect(master);
  osc.frequency.value = freq;
  osc.type = "square";
  g.gain.value = 0.09;
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}
