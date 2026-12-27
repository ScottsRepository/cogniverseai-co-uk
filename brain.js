(() => {
  const canvas = document.getElementById('brainCanvas');
  const glow = document.querySelector('.cursor-glow');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.reveal').forEach(el => {
    if (reduced || !('IntersectionObserver' in window)) { el.classList.add('visible'); return; }
    new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, {threshold: .14}).observe(el);
  });

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, targetX = 0, targetY = 0, rotX = 0, rotY = 0, angle = 0;
  const points = [];

  // Brain-like ellipsoid cloud: wider than tall, with a gentle centre split.
  for (let i = 0; i < 150; i++) {
    const theta = Math.random() * Math.PI * 2;
    const u = Math.random() * 2 - 1;
    const r = .82 + Math.random() * .18;
    const s = Math.sqrt(1 - u * u);
    let x = r * s * Math.cos(theta) * 1.22;
    const y = r * u * .76;
    const z = r * s * Math.sin(theta) * .92;
    if (Math.abs(x) < .08) x += x < 0 ? -.08 : .08;
    points.push({x, y, z, pulse: Math.random() * Math.PI * 2});
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = box.width; height = box.height;
    canvas.width = Math.max(1, width * scale);
    canvas.height = Math.max(1, height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function project(p) {
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    let x = p.x * cosY - p.z * sinY;
    let z = p.x * sinY + p.z * cosY;
    let y = p.y * cosX - z * sinX;
    z = p.y * sinX + z * cosX;
    const depth = 2.8 / (2.8 + z);
    const size = Math.min(width, height) * .37;
    return {x: width / 2 + x * size * depth, y: height / 2 + y * size * depth, z, depth, pulse: p.pulse};
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    if (!reduced) angle += .0038;
    rotY += ((targetX + angle) - rotY) * .05;
    rotX += (targetY - rotX) * .05;
    const projected = points.map(project).sort((a, b) => a.z - b.z);

    ctx.lineWidth = 1;
    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        const a = projected[i], b = projected[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = dx * dx + dy * dy;
        if (dist < 2400) {
          ctx.strokeStyle = `rgba(38,214,226,${.04 + (1 - dist / 2400) * .13})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }

    for (const p of projected) {
      const pulse = reduced ? 1 : 1 + Math.sin(now / 650 + p.pulse) * .38;
      ctx.fillStyle = 'rgba(38,214,226,.94)';
      ctx.shadowColor = 'rgba(38,214,226,.75)';
      ctx.shadowBlur = 8 * p.depth;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.1, 2.8 * p.depth * pulse), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    if (!reduced) requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', event => {
    targetX = (event.clientX / window.innerWidth - .5) * -1.25;
    targetY = (event.clientY / window.innerHeight - .5) * .72;
    if (glow && !reduced) {
      glow.style.left = event.clientX + 'px';
      glow.style.top = event.clientY + 'px';
    }
  }, {passive: true});

  resize();
  requestAnimationFrame(draw);
})();

// Interactive service finder and brain pulse.
document.querySelectorAll('.service').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.service').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const title = document.getElementById('finderTitle');
    const text = document.getElementById('finderText');
    if (title) title.textContent = button.dataset.title;
    if (text) text.textContent = button.dataset.route;
  });
});
const brainPanel = document.querySelector('.brain-panel');
if (brainPanel) {
  brainPanel.addEventListener('click', () => {
    brainPanel.classList.add('pulse');
    window.setTimeout(() => brainPanel.classList.remove('pulse'), 650);
  });
}
