(() => {
  const canvas = document.getElementById('brainCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, targetX = 0, targetY = 0, rotX = 0, rotY = 0, angle = 0;
  const points = [];
  for (let i = 0; i < 190; i++) {
    const t = Math.random() * Math.PI * 2;
    const u = Math.random() * 2 - 1;
    const r = Math.cbrt(Math.random());
    const s = Math.sqrt(1 - u * u);
    points.push({x: r * s * Math.cos(t) * 1.18, y: r * u * .78, z: r * s * Math.sin(t), pulse: Math.random() * Math.PI * 2});
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = box.width; height = box.height;
    canvas.width = Math.max(1, width * scale); canvas.height = Math.max(1, height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function project(p) {
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY), cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    let x = p.x * cosY - p.z * sinY;
    let z = p.x * sinY + p.z * cosY;
    let y = p.y * cosX - z * sinX;
    z = p.y * sinX + z * cosX;
    const depth = 2.7 / (2.7 + z);
    const size = Math.min(width, height) * .36;
    return {x: width / 2 + x * size * depth, y: height / 2 + y * size * depth, z, depth, pulse: p.pulse};
  }
  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    if (!reduced) angle += .0035;
    rotY += ((targetX + angle) - rotY) * .045;
    rotX += (targetY - rotX) * .045;
    const projected = points.map(project).sort((a, b) => a.z - b.z);
    ctx.lineWidth = 1;
    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        const a = projected[i], b = projected[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        if (dx * dx + dy * dy < 5200) {
          ctx.strokeStyle = 'rgba(38,214,226,.16)';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const p of projected) {
      const glow = reduced ? 1 : 1 + Math.sin(now / 700 + p.pulse) * .35;
      ctx.fillStyle = 'rgba(38,214,226,.92)';
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.1, 2.7 * p.depth * glow), 0, Math.PI * 2); ctx.fill();
    }
    if (!reduced) requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', event => {
    targetX = (event.clientX / window.innerWidth - .5) * 1.15;
    targetY = (event.clientY / window.innerHeight - .5) * -.65;
  }, {passive: true});
  resize();
  requestAnimationFrame(draw);
})();
