// 사이트 공통 움직임. 'motion' 클래스가 없으면(움직임 줄이기 설정) 최소 동작만 한다.
const root = document.documentElement;
const animate = root.classList.contains('motion');
root.dataset.motionReady = '1';

/* 1. 스크롤 등장: [data-reveal] → .is-in */
const revealEls = document.querySelectorAll<HTMLElement>('[data-reveal]');
if (!animate || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-in'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  );
  revealEls.forEach((el) => io.observe(el));
}

/* 2. 숫자 올라가기: [data-count] 안의 숫자가 하나일 때만 (예: "약 800명", "약 70%") */
const countEls = document.querySelectorAll<HTMLElement>('[data-count]');
const runCount = (el: HTMLElement) => {
  const text = el.textContent ?? '';
  const nums = text.match(/\d[\d,]*/g);
  if (!nums || nums.length !== 1) return;
  const target = parseInt(nums[0].replace(/,/g, ''), 10);
  const [before, after] = text.split(nums[0]);
  const dur = 1100;
  const start = performance.now();
  el.setAttribute('aria-label', text);
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${before}${Math.round(target * eased).toLocaleString('ko-KR')}${after}`;
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = text;
  };
  requestAnimationFrame(tick);
};
if (animate && countEls.length && 'IntersectionObserver' in window) {
  const cio = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        runCount(e.target as HTMLElement);
        cio.unobserve(e.target);
      }
    },
    { threshold: 0.6 },
  );
  countEls.forEach((el) => cio.observe(el));
}

/* 3. 헤더 상태 + 읽기 진행 막대 */
const header = document.querySelector<HTMLElement>('.site-header');
const bar = document.querySelector<HTMLElement>('.scroll-progress span');
let ticking = false;
const onScroll = () => {
  ticking = false;
  const y = window.scrollY;
  header?.classList.toggle('is-scrolled', y > 24);
  if (bar) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  }
};
window.addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true },
);
onScroll();

/* 4. 현재 섹션 표시: 홈 메뉴(data-nav), 상세 목차(.toc) */
const spy = (links: HTMLAnchorElement[], idOf: (a: HTMLAnchorElement) => string, attr: 'aria-current' | 'class') => {
  const map = new Map(links.map((a) => [idOf(a), a]));
  const targets = [...map.keys()].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
  if (!targets.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((a) => (attr === 'class' ? a.classList.remove('is-active') : a.removeAttribute('aria-current')));
        const a = map.get(e.target.id);
        if (a) attr === 'class' ? a.classList.add('is-active') : a.setAttribute('aria-current', 'true');
      }
    },
    { rootMargin: '-35% 0px -60% 0px' },
  );
  targets.forEach((t) => io.observe(t));
};
const isHome = location.pathname === '/' || location.pathname === '/index.html';
if (isHome) {
  spy([...document.querySelectorAll<HTMLAnchorElement>('[data-nav]')], (a) => a.dataset.nav!, 'class');
}
spy([...document.querySelectorAll<HTMLAnchorElement>('.toc a')], (a) => a.getAttribute('href')!.slice(1), 'aria-current');

/* 5. 포인터 움직임: 프로필 사진 시차, 대표 이미지 기울기 (마우스가 있는 기기만) */
if (animate && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const photo = document.querySelector<HTMLElement>('[data-parallax]');
  const hero = document.querySelector<HTMLElement>('.hero');
  if (photo && hero) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      photo.style.transform = `translate3d(${x * -14}px, ${y * -14}px, 0)`;
    });
    hero.addEventListener('pointerleave', () => (photo.style.transform = ''));
  }

  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    });
  });
}
