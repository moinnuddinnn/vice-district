export function loop(
  step: (dt: number) => void,
  draw: (elapsed: number) => void,
) {
  let last = performance.now(),
    acc = 0;
  function frame(now: number) {
    const dt = (now - last) / 1000;
    last = now;
    acc += Math.min(0.15, dt);
    while (acc >= 1 / 60) {
      step(1 / 60);
      acc -= 1 / 60;
    }
    draw(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
