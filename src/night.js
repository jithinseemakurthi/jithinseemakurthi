export function landscape(canvas) {
  const ctx = canvas.getContext("2d");
  function paint() {
    const w = (canvas.width = 1800),
      h = (canvas.height = Math.round(
        (1800 * canvas.clientHeight) / canvas.clientWidth,
      ));
    const horizon = h * 0.69,
      x = w * 0.78,
      y = h * 0.39,
      r = Math.min(h * 0.35, w * 0.185);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    ["#090815", "#201344", "#692969", "#170e2f", "#0c0b14"].forEach((c, i) =>
      bg.addColorStop([0, 0.36, 0.685, 0.7, 1][i], c),
    );
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    let seed = 43;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j < 385; j++) {
      let a = rand() * w,
        b = rand() * horizon,
        size = rand() * 2.7;
      ctx.fillStyle = "rgba(255,230,255," + rand() + ")";
      ctx.fillRect(a, b, size, size);
      if (j % 16 === 0) {
        ctx.fillRect(a - 5, b, 12, 1.5);
        ctx.fillRect(a, b - 5, 1.5, 12);
      }
    }
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 1.75);
    glow.addColorStop(0, "#ff7956");
    glow.addColorStop(1, "#fd467800");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    const sun = ctx.createLinearGradient(0, y - r, 0, y + r);
    sun.addColorStop(0, "#ffdc84");
    sun.addColorStop(0.44, "#ff795c");
    sun.addColorStop(1, "#ee2794");
    ctx.fillStyle = sun;
    ctx.fillRect(x - r, y - r, 2 * r, r * 0.75);
    for (let i = 0; i < 14; i++)
      ctx.fillRect(
        x - r,
        y - r * 0.25 + i * r * 0.094,
        2 * r,
        r * (0.09 - i * 0.005),
      );
    ctx.restore();
    for (let layer = 0; layer < 3; layer++) {
      let base = horizon - h * 0.05 * (2 - layer);
      for (let a = 0; a < w;) {
        let width = 10 + rand() * 54,
          top = base - rand() * h * 0.19;
        ctx.fillStyle = ["#512057", "#301640", "#160f29"][layer];
        ctx.fillRect(a, top, width, horizon - top);
        if (rand() > 0.72) ctx.fillRect(a + width * 0.5, top - 33, 3, 34);
        for (let b = a + 4; b < a + width - 4; b += 8)
          for (let l = top + 5; l < base; l += 10)
            if (rand() > 0.69) {
              ctx.fillStyle = rand() > 0.5 ? "#ff967487" : "#b581ff88";
              ctx.fillRect(b, l, 4, 3);
            }
        a += width;
      }
    }
    ctx.strokeStyle = "#c163fd66";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = -48; i <= 48; i++) {
      ctx.moveTo(x + i * 23, horizon);
      ctx.lineTo(x + i * 172, h);
    }
    for (let i = 0; i <= 14; i++) {
      let b = horizon + h * 0.31 * (i / 14) ** 2;
      ctx.moveTo(0, b);
      ctx.lineTo(w, b);
    }
    ctx.stroke();
  }
  new ResizeObserver(paint).observe(canvas);
  paint();
}
