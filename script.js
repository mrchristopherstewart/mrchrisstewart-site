// Falling glyph rain with the odd trail of cat paw prints.
// Decorative only: without JS or canvas the CSS background stands in.
(() => {
  const canvas = document.getElementById('rain');
  const ctx = canvas && canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;

  const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ﾆｬｰ=^.^';
  const PAW_CHANCE = 0.05;   // share of columns that are a cat walking down
  const TICK_MS = 50;        // one rain step; about 20 steps a second
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let w = 0, h = 0, size = 18, rows = 0, drops = [], raf = 0, last = 0;

  const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

  function newDrop(scatter) {
    return {
      y: scatter ? -Math.random() * rows : -Math.random() * 20,
      speed: 0.35 + Math.random() * 0.65,
      paw: Math.random() < PAW_CHANCE,
      cell: null,
      ch: '',
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    size = w < 600 ? 14 : 18;
    rows = Math.ceil(h / size);
    drops = Array.from({ length: Math.ceil(w / size) }, () => newDrop(true));
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    ctx.font = `${size}px "MS Gothic", "Noto Sans Mono CJK JP", ui-monospace, monospace`;
    ctx.textBaseline = 'top';
  }

  function drawPaw(x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x + s * 0.5, y + s * 0.68, s * 0.24, s * 0.19, 0, 0, Math.PI * 2);
    const toes = [[0.22, 0.36], [0.4, 0.2], [0.6, 0.2], [0.78, 0.36]];
    for (const [tx, ty] of toes) {
      ctx.moveTo(x + s * tx + s * 0.09, y + s * ty);
      ctx.arc(x + s * tx, y + s * ty, s * 0.09, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  function step() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.09)';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      d.y += d.speed;
      const cell = Math.floor(d.y);
      if (cell === d.cell) continue;
      const x = i * size;

      if (d.paw) {
        // A paw print every other cell, stepping left and right.
        if (cell % 2 === 0 && cell >= 0) {
          const off = (cell / 2) % 2 ? size * 0.2 : -size * 0.2;
          drawPaw(x + off, cell * size, size, 'rgba(120, 255, 170, 0.9)');
        }
      } else {
        // Turn the old head green, then draw the new pale head.
        if (d.cell !== null && d.cell >= 0) {
          ctx.fillStyle = '#00d455';
          ctx.fillText(d.ch, x, d.cell * size);
        }
        d.ch = pick();
        ctx.fillStyle = '#d8ffe6';
        ctx.fillText(d.ch, x, cell * size);
      }
      d.cell = cell;

      if (cell * size > h && Math.random() > 0.96) drops[i] = newDrop(false);
    }
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (t - last < TICK_MS) return;
    last = t;
    step();
  }

  function start() {
    stop();
    resize();
    if (reduced.matches) {
      // One still frame of rain instead of motion.
      for (let i = 0; i < rows * 2; i++) step();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(start, 150);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (!reduced.matches && !raf) raf = requestAnimationFrame(frame);
  });
  if (reduced.addEventListener) reduced.addEventListener('change', start);

  start();
})();
