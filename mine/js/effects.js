/* ===========================
   效果模块 - 花瓣/水墨背景/音乐
   =========================== */

const Effects = (() => {

  let petalsPaused = false;
  let bgmAudio = null;
  let bgmPlaying = false;

  function initPetals() {
    const canvas = document.getElementById('petal-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width, height;
    const petals = [];
    const MAX_PETALS = 30;

    const petalColors = [
      'rgba(228,180,180,0.6)',
      'rgba(220,170,170,0.5)',
      'rgba(240,200,200,0.45)',
      'rgba(210,160,160,0.55)',
      'rgba(245,220,220,0.4)',
      'rgba(255,240,240,0.35)',
    ];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function createPetal(startY) {
      return {
        x: Math.random() * width,
        y: startY != null ? startY : -20 - Math.random() * 200,
        size: 6 + Math.random() * 12,
        speedX: -0.3 + Math.random() * 0.6,
        speedY: 0.5 + Math.random() * 1.2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        opacity: 0.3 + Math.random() * 0.4,
        color: petalColors[Math.floor(Math.random() * petalColors.length)],
        wobble: Math.random() * 0.5,
        wobbleSpeed: 0.01 + Math.random() * 0.02,
        wobbleOffset: Math.random() * Math.PI * 2,
      };
    }

    function drawPetal(ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;

      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.bezierCurveTo(s * 0.6, -s * 0.5, s * 0.5, s * 0.3, 0, s * 0.9);
      ctx.bezierCurveTo(-s * 0.5, s * 0.3, -s * 0.6, -s * 0.5, 0, -s * 0.8);
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();

      ctx.restore();
    }

    function animate() {
      if (petalsPaused) {
        requestAnimationFrame(animate);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.x += p.speedX + Math.sin(p.wobbleOffset + performance.now() * p.wobbleSpeed) * p.wobble;
        p.y += p.speedY;
        p.rotation += p.rotSpeed;

        drawPetal(ctx, p);

        if (p.y > height + 20 || p.x < -30 || p.x > width + 30) {
          petals.splice(i, 1);
        }
      }

      while (petals.length < MAX_PETALS) {
        petals.push(createPetal(-20 - Math.random() * 150));
      }

      requestAnimationFrame(animate);
    }

    resize();
    for (let i = 0; i < MAX_PETALS; i++) {
      petals.push(createPetal(Math.random() * height));
    }

    window.addEventListener('resize', resize);
    animate();
  }

  function setPetalsPaused(paused) {
    petalsPaused = paused;
  }

  function initInkBG() {
    const bgLayer = document.getElementById('bg-layer');
    if (!bgLayer) return;

    const hasImages = CONFIG.BG_IMAGES && CONFIG.BG_IMAGES.some(src => src);

    if (hasImages) {
      bgLayer.classList.add('with-image');
      const img = document.createElement('img');
      img.src = CONFIG.BG_IMAGES[0];
      img.alt = '';
      bgLayer.appendChild(img);
    }
  }

  function switchInkBG(index) {
    const bgLayer = document.getElementById('bg-layer');
    if (!bgLayer) return;

    const chapterMap = [
      'bg-chapter-greeting',
      'bg-chapter-moment',
      'bg-chapter-games',
      'bg-chapter-protect',
      'bg-chapter-daydream',
      'bg-chapter-change',
      'bg-chapter-cliff',
      'bg-chapter-sincerity',
    ];

    chapterMap.forEach(cls => bgLayer.classList.remove(cls));
    if (chapterMap[index]) {
      bgLayer.classList.add(chapterMap[index]);
    }

    if (CONFIG.BG_IMAGES && CONFIG.BG_IMAGES[index]) {
      bgLayer.classList.add('with-image');
      let img = bgLayer.querySelector('img');
      if (!img) {
        img = document.createElement('img');
        img.alt = '';
        img.style.opacity = '0';
        bgLayer.appendChild(img);
      }
      img.src = CONFIG.BG_IMAGES[index];
      img.style.transition = 'opacity 2s ease';
      requestAnimationFrame(() => {
        img.style.opacity = '0.1';
      });
    }
  }

  function initBGM() {
    if (!CONFIG.MUSIC_SRC) return;

    bgmAudio = new Audio(CONFIG.MUSIC_SRC);
    bgmAudio.loop = true;
    bgmAudio.volume = 0.3;

    const btn = document.getElementById('music-toggle');
    if (!btn) return;

    const icon = document.getElementById('music-icon');

    btn.addEventListener('click', () => {
      if (bgmPlaying) {
        bgmAudio.pause();
        if (icon) icon.textContent = '🎵';
        btn.style.opacity = '0.5';
      } else {
        bgmAudio.play().catch(() => {});
        if (icon) icon.textContent = '🎶';
        btn.style.opacity = '1';
      }
      bgmPlaying = !bgmPlaying;
    });
  }

  function playBGM() {
    if (bgmAudio && !bgmPlaying) {
      bgmAudio.play().catch(() => {});
      bgmPlaying = true;
      const btn = document.getElementById('music-toggle');
      const icon = document.getElementById('music-icon');
      if (btn) {
        if (icon) icon.textContent = '🎶';
        btn.style.opacity = '1';
      }
    }
  }

  return {
    initPetals,
    setPetalsPaused,
    initInkBG,
    switchInkBG,
    initBGM,
    playBGM,
  };
})();