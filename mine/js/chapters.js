/* ===========================
   正文模块 - 卷章渲染/滚动/选择/结尾/信封
   =========================== */

const Chapters = (() => {

  let scrollTriggers = [];

  function init() {
    buildChapters();
    buildChoiceSection();

    setTimeout(() => initScrollAnimations(), 200);

    document.getElementById('replay-btn').addEventListener('click', replay);
    document.getElementById('letter-btn').addEventListener('click', openLetter);
    document.getElementById('letter-close').addEventListener('click', closeLetter);
    document.getElementById('letter-overlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeLetter();
    });
  }

  function openLetter() {
    const overlay = document.getElementById('letter-overlay');
    const container = document.getElementById('letter-container');
    const content = document.getElementById('letter-content');

    overlay.style.display = 'flex';
    content.innerHTML = CONFIG.LETTER_FULL.map(p => `<p>${p}</p>`).join('');
    container.querySelector('.letter-header').scrollIntoView();

    gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    gsap.fromTo(container, { opacity: 0, y: 40, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power2.out' });
  }

  function closeLetter() {
    const overlay = document.getElementById('letter-overlay');
    gsap.to(overlay, { opacity: 0, duration: 0.4, onComplete: () => { overlay.style.display = 'none'; } });
  }

  function buildChapters() {
    const container = document.getElementById('chapters-container');
    if (!container) return;

    let html = '';
    CONFIG.CHAPTERS.forEach((ch, idx) => {
      const isFirst = idx === 0;

      html += `<section class="chapter" id="chapter-${ch.id}">`;
      html += `<div class="chapter-inner">`;

      html += `<p class="chapter-num" data-anim>${ch.num}</p>`;
      html += `<h2 class="chapter-title" data-anim>${ch.title}</h2>`;

      if (ch.paragraphs) {
        ch.paragraphs.forEach(p => {
          html += `<p class="chapter-p" data-anim>${p}</p>`;
        });
      }

      if (ch.timeline) {
        ch.timeline.forEach(t => {
          html += `<div class="timeline-item" data-anim>`;
          html += `<div class="timeline-dot"></div>`;
          html += `<p class="timeline-text">${t}</p>`;
          html += `</div>`;
        });
      }

      if (ch.highlight) {
        html += `<div class="ink-block" data-anim><p>${ch.highlight}</p></div>`;
      }

      if (ch.question) {
        html += `<div class="ornament-divider" data-anim>`;
        html += `<span class="line"></span><span class="symbol">❀</span><span class="line"></span>`;
        html += `</div>`;
        html += `<div class="question-card" data-anim><p>${ch.question}</p></div>`;
      }

      html += `</div>`;

      if (isFirst) {
        html += `<div class="scroll-hint" id="scroll-hint">`;
        html += `<span class="scroll-hint-label">轻卷往下</span>`;
        html += `<div class="scroll-hint-line"></div>`;
        html += `</div>`;
      }

      html += `<div class="bg-switch" data-bg-index="${idx}" style="bottom:${30 + idx * 12}%"></div>`;

      html += `</section>`;
    });

    container.innerHTML = html;
  }

  function buildChoiceSection() {
    const container = document.getElementById('choice-container');
    if (!container) return;

    container.innerHTML = `
      <section class="choice-section" id="sec-choice">
        <div class="choice-inner">
          <p class="choice-label" data-anim>愿闻其详</p>
          <div class="choice-btns">
            <button class="choice-btn" data-choice="yes">${CONFIG.CHOICES.yes.label}</button>
            <button class="choice-btn" data-choice="no">${CONFIG.CHOICES.no.label}</button>
          </div>
          <div class="response-area" id="response-text"></div>
        </div>
      </section>
    `;

    document.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => handleChoice(btn.dataset.choice));
    });
  }

  function handleChoice(choice) {
    const data = CONFIG.CHOICES[choice];
    const resArea = document.getElementById('response-text');
    const btns = document.querySelectorAll('.choice-btn');

    btns.forEach(b => b.classList.remove('active'));
    document.querySelector(`[data-choice="${choice}"]`).classList.add('active');

    let html = '';

    data.text.forEach(t => {
      html += `<p class="response-p">${t}</p>`;
    });

    if (data.ending_extra) {
      html += `<div class="ornament-divider resp-divider"><span class="line"></span><span class="symbol">❀</span><span class="line"></span></div>`;
      html += `<p class="response-p">${data.ending_extra}</p>`;
    }

    html += `<div class="ornament-divider resp-divider"><span class="line"></span><span class="symbol">❀</span><span class="line"></span></div>`;

    html += `<p class="response-ending" data-ending="shared">${data.ending_shared}</p>`;
    html += `<p class="response-ending response-signoff">${data.ending_signoff}</p>`;
    html += `<p class="response-ending response-whisper">${data.ending_whisper}</p>`;

    if (data.ending_supplement) {
      html += `<p class="response-p response-supplement">${data.ending_supplement}</p>`;
    }

    resArea.innerHTML = html;
    resArea.classList.add('show');

    gsap.fromTo(resArea.querySelectorAll('.response-p, .resp-divider, .response-ending'),
      { opacity: 0, y: 20 },
      {
        opacity: 1, y: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power2.out',
      }
    );

    document.getElementById('letter-btn').style.opacity = '0.8';

    setTimeout(() => {
      resArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
  }

  function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    scrollTriggers.forEach(t => t.kill());
    scrollTriggers = [];

    const st = ScrollTrigger.create({
      trigger: '#main-content',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        document.getElementById('progress-bar').style.width = (self.progress * 100) + '%';
      }
    });
    scrollTriggers.push(st);

    document.querySelectorAll('.chapter-p[data-anim]').forEach(el => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
        onEnter: () => {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
        }
      });
      scrollTriggers.push(st);
    });

    document.querySelectorAll('.chapter-num[data-anim], .chapter-title[data-anim]').forEach(el => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
        onEnter: () => {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
        }
      });
      scrollTriggers.push(st);
    });

    document.querySelectorAll('.timeline-item[data-anim]').forEach((el, i) => {
      gsap.set(el, { opacity: 0, x: -20 });
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
        onEnter: () => {
          gsap.to(el, { opacity: 1, x: 0, duration: 0.6, delay: i * 0.1, ease: 'power2.out' });
        }
      });
      scrollTriggers.push(st);
    });

    document.querySelectorAll('.ink-block[data-anim]').forEach(el => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
        onEnter: () => {
          gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' });
        }
      });
      scrollTriggers.push(st);
    });

    document.querySelectorAll('.ornament-divider[data-anim]').forEach(el => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        toggleActions: 'play none none none',
        onEnter: () => {
          gsap.to(el, { opacity: 1, duration: 0.8, ease: 'power2.out' });
        }
      });
      scrollTriggers.push(st);
    });

    document.querySelectorAll('.question-card[data-anim]').forEach(el => {
      gsap.set(el, { opacity: 0, y: 30, scale: 0.97 });
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
        onEnter: () => {
          gsap.to(el, { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power2.out' });
        }
      });
      scrollTriggers.push(st);
    });

    document.querySelectorAll('.choice-label[data-anim]').forEach(el => {
      gsap.set(el, { opacity: 0, y: 20 });
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
        onEnter: () => {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
        }
      });
      scrollTriggers.push(st);
    });

    const scrollHint = document.getElementById('scroll-hint');
    if (scrollHint) {
      const st = ScrollTrigger.create({
        trigger: '#chapter-greeting',
        start: 'top 30%',
        toggleActions: 'play none none none',
        onEnter: () => {
          gsap.to(scrollHint, { opacity: 1, duration: 0.8 });
        },
        onLeaveBack: () => {
          gsap.to(scrollHint, { opacity: 0, duration: 0.4 });
        }
      });
      scrollTriggers.push(st);
    }

    const stReplay = ScrollTrigger.create({
      trigger: '#sec-choice',
      start: 'top 50%',
      toggleActions: 'play none none none',
      onEnter: () => {
        gsap.to('#replay-btn', { opacity: 0.8, duration: 0.8 });
      }
    });
    scrollTriggers.push(stReplay);

    document.querySelectorAll('.bg-switch').forEach(el => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        toggleActions: 'play none none none',
        onEnter: () => {
          const idx = parseInt(el.dataset.bgIndex);
          if (!isNaN(idx)) Effects.switchInkBG(idx);
        }
      });
      scrollTriggers.push(st);
    });
  }

  function replay() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      scrollTriggers.forEach(t => t.kill());
      scrollTriggers = [];

      document.querySelectorAll('[data-anim]').forEach(el => {
        gsap.set(el, { clearProps: 'all' });
      });
      document.querySelectorAll('.response-area').forEach(el => {
        el.classList.remove('show');
        el.innerHTML = '';
      });
      document.querySelectorAll('.choice-btn').forEach(el => el.classList.remove('active'));

      document.getElementById('progress-bar').style.width = '0%';

      document.getElementById('letter-btn').style.opacity = '0';

      initScrollAnimations();
    }, 800);
  }

  return { init };
})();