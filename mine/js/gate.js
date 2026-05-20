/* ===========================
   入口模块 - 打字机/验证/占卜/鉴权
   =========================== */

const Gate = (() => {

  let typeInterval = null;
  let userInactive = false;
  let inactiveTimer = null;

  let isGuangdong = false;

  function init() {
    hideAll();
    bindEvents();

    setTimeout(() => {
      startAuthFlow();
    }, 800);

    monitorActivity();
  }

  function startAuthFlow() {
    setLoaderStatus('展卷中...');

    Auth.getGeoInfo().then(({ isGuangdong: isGD, geoInfo, error }) => {

      if (CONFIG.DEBUG_MODE) {
        isGuangdong = true;
        proceedToGate();
        return;
      }

      isGuangdong = isGD;

      if (isGuangdong && Auth.isClaimed() && Auth.isCurrentDevice()) {
        setLoaderStatus('欢迎回来');
        setTimeout(() => {
          const loader = document.getElementById('loader');
          loader.style.transition = 'opacity 0.8s ease';
          loader.style.opacity = '0';
          setTimeout(() => {
            loader.style.display = 'none';
            enterMain();
          }, 800);
        }, 600);
        return;
      }

      proceedToGate();
    });
  }

  function setLoaderStatus(text) {
    const loader = document.getElementById('loader');
    const textEl = loader.querySelector('.loader-text');
    if (textEl) textEl.textContent = text;
    loader.classList.add('active');
    loader.style.display = 'flex';
    loader.style.opacity = '1';
  }

  function hideAll() {
    ['loader', 'gate-screen', 'fortune-screen'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.remove('active');
        el.style.display = 'none';
        el.style.opacity = '1';
      }
    });
  }

  function proceedToGate() {
    const loader = document.getElementById('loader');
    loader.style.transition = 'opacity 0.8s ease';
    loader.style.opacity = '0';
    setTimeout(() => {
      loader.style.display = 'none';
      startEntry();
    }, 800);
  }

  function startEntry() {
    const line1 = document.getElementById('gate-line1');
    const line2 = document.getElementById('gate-line2');
    const ding = document.getElementById('gate-ding');
    const form = document.getElementById('gate-form');
    const gate = document.getElementById('gate-screen');

    gate.classList.add('active');
    gate.style.display = 'flex';

    gsap.to(ding, { opacity: 1, duration: 0.8, ease: 'power2.out' });

    setTimeout(() => {
      typewriter(line1, '谢谢你，打开了这卷书信。', () => {
        setTimeout(() => {
          typewriter(line2, '敢问姑娘芳名？', () => {
            gsap.to(form, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
          });
        }, 500);
      });
    }, 600);
  }

  function typewriter(el, text, onDone) {
    el.innerHTML = '<span class="tw-text"></span><span class="cursor"></span>';
    const span = el.querySelector('.tw-text');
    const chars = text.split('');
    let i = 0;

    typeInterval = setInterval(() => {
      if (userInactive) return;
      if (i < chars.length) {
        const c = document.createElement('span');
        c.textContent = chars[i];
        c.style.opacity = '0';
        c.style.filter = 'blur(2px)';
        c.style.display = 'inline-block';
        c.style.transition = 'all 0.4s ease';
        span.appendChild(c);
        requestAnimationFrame(() => {
          c.style.opacity = '1';
          c.style.filter = 'blur(0px)';
        });
        i++;
      } else {
        clearInterval(typeInterval);
        const cur = el.querySelector('.cursor');
        if (cur) {
          cur.style.transition = 'opacity 0.6s';
          setTimeout(() => cur.remove(), 800);
        }
        if (onDone) onDone();
      }
    }, CONFIG.TYPE_SPEED);
  }

  function verify() {

    if (CONFIG.DEBUG_MODE) {
      const input = document.getElementById('gate-name').value.trim();
      const norm = input.replace(/\s/g, '').toLowerCase();
      const isTarget = CONFIG.TARGET_ALIASES.some(
        alias => alias.replace(/\s/g, '').toLowerCase() === norm
      );
      isTarget ? doClaimAndEnter() : showFortune();
      return;
    }

    const input = document.getElementById('gate-name').value.trim();
    const norm = input.replace(/\s/g, '').toLowerCase();
    const isTarget = CONFIG.TARGET_ALIASES.some(
      alias => alias.replace(/\s/g, '').toLowerCase() === norm
    );

    if (!isTarget) {
      showFortune();
      return;
    }

    if (!isGuangdong) {
      showFortune();
      return;
    }

    if (Auth.isClaimed()) {
      showFortune();
      return;
    }

    const claimed = Auth.claimSite();
    if (!claimed) {
      alert('无法保存信息，请检查浏览器设置后重试。');
      return;
    }
    doClaimAndEnter();
  }

  function doClaimAndEnter() {
    const gate = document.getElementById('gate-screen');

    gsap.to(gate, {
      opacity: 0, y: -30, duration: 1.2, ease: 'power2.out',
      onComplete: () => {
        gate.classList.remove('active');
        gate.style.display = 'none';
        enterMain();
      }
    });
  }

  function enterMain() {
    const main = document.getElementById('main-content');

    Effects.setPetalsPaused(false);
    Effects.playBGM();

    main.style.display = 'block';
    document.body.style.overflow = 'auto';
    gsap.fromTo(main, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power2.out' });

    setTimeout(() => Chapters.init(), 200);
  }

  function showFortune() {
    const gate = document.getElementById('gate-screen');
    const fortune = document.getElementById('fortune-screen');

    genFortune();

    gsap.to(gate, {
      opacity: 0, duration: 0.8, ease: 'power2.out',
      onComplete: () => {
        gate.classList.remove('active');
        gate.style.display = 'none';
        fortune.classList.add('active');
        fortune.style.display = 'flex';
        gsap.fromTo(fortune, { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out' });
      }
    });
  }

  function genFortune() {
    const fortunes = CONFIG.FORTUNES;
    document.getElementById('fortune-text').textContent =
      fortunes[Math.floor(Math.random() * fortunes.length)];
  }

  function monitorActivity() {
    const events = ['mousemove', 'keydown', 'scroll', 'click', 'touchstart'];
    function reset() {
      userInactive = false;
      clearTimeout(inactiveTimer);
      inactiveTimer = setTimeout(() => { userInactive = true; }, 30000);
    }
    events.forEach(e => document.addEventListener(e, reset, { passive: true }));
    reset();
  }

  function bindEvents() {
    document.getElementById('gate-btn').addEventListener('click', verify);
    document.getElementById('gate-name').addEventListener('keypress', e => {
      if (e.key === 'Enter') verify();
    });
    document.getElementById('fortune-retry').addEventListener('click', genFortune);
  }

  return { init, verify, enterMain, showFortune, typewriter };
})();