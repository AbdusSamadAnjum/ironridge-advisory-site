const motion = matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window) {
  if (!motion.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("visible");
        entry.target.classList.remove("pending");
        reveal.unobserve(entry.target);
      }
    });
    document.querySelectorAll("[data-reveal]").forEach(section => {
      if (section.getBoundingClientRect().top < innerHeight) {
        if (!section.hasAttribute("data-animate")) return;
        section.classList.add("pending");
        setTimeout(() => { section.classList.add("visible"); section.classList.remove("pending"); }, 150);
        return;
      }
      section.classList.add("pending");
      reveal.observe(section);
      section.addEventListener("focusin", () => section.classList.remove("pending"), { once: true });
    });
  }

  const film = document.querySelector(".hero video");
  if (film) {
    const connection = navigator.connection;
    const mobile = matchMedia("(max-width: 700px)");
    let inView = false;

    function syncFilm() {
      if (motion.matches || connection?.saveData) {
        film.pause();
        if (film.hasAttribute("src")) {
          film.removeAttribute("src");
          film.load();
        }
        return;
      }
      if (document.hidden || !inView) {
        film.pause();
        return;
      }
      if (!film.hasAttribute("src")) {
        film.src = mobile.matches ? "/assets/hero-mobile.mp4" : "/assets/hero.mp4";
      }
      film.play().catch(() => {});
    }

    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncFilm();
    }).observe(film);
    document.addEventListener("visibilitychange", syncFilm);
    motion.addEventListener("change", syncFilm);
    connection?.addEventListener("change", syncFilm);
  }
}


const L={1:'<span class="l1">IRONRIDGE<small>ADVISORY</small></span>',2:'<span class="l2">Ironridge<small>Advisory</small></span>',3:'<span class="l3"><i>IR</i>Ironridge Advisory</span>',4:'<span class="l4"><svg aria-hidden="true" viewBox="0 0 46 12"><path d="M1 11 L14 2 L22 8 L30 3 L45 11"/></svg>IRONRIDGE</span>'};
if(new URLSearchParams(location.search).has('logos')&&document.querySelector('.lsw')){
 const switcher=document.querySelector('.lsw');
 const buttons=switcher.querySelectorAll('button');
 const logos=document.querySelectorAll('[data-l]');
 function setLogo(value){
  logos.forEach(logo=>logo.innerHTML=L[value]);
  buttons.forEach(button=>{
   const selected=button.dataset.v===value;
   button.classList.toggle('on',selected);
   button.setAttribute('aria-pressed',selected);
  });
 }
 buttons.forEach(button=>button.addEventListener('click',()=>setLogo(button.dataset.v)));
 setLogo('1');
 switcher.hidden=false;
}


if (window.Lenis) {
  let scroll;
  let frame;
  function tick(time) {
    scroll.raf(time);
    frame = requestAnimationFrame(tick);
  }
  function syncScroll() {
    if (motion.matches) {
      cancelAnimationFrame(frame);
      scroll?.destroy();
      scroll = undefined;
    } else if (!scroll) {
      scroll = new window.Lenis({ lerp: 0.09, smoothWheel: true });
      window.__lenis = scroll;
      frame = requestAnimationFrame(tick);
    }
  }
  syncScroll();
  motion.addEventListener("change", syncScroll);
}

if ("IntersectionObserver" in window && !motion.matches) {
  const format = new Intl.NumberFormat("en-US");
  const counts = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const number = entry.target;
      counts.unobserve(number);
      if (motion.matches) continue;
      const total = Number(number.dataset.count);
      const wait = Number(number.dataset.delay || 0);
      if (wait) number.textContent = (number.dataset.prefix || "") + "0" + (number.dataset.suffix ?? "+");
      const started = performance.now() + wait;
      function tick(time) {
        const progress = Math.max(0, Math.min((time - started) / 1800, 1));
        const value = motion.matches ? total : Math.round(total * (1 - (1 - progress) ** 3));
        number.textContent = (number.dataset.prefix || "") + format.format(value) + (number.dataset.suffix ?? "+");
        if (progress < 1 && !motion.matches) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  }, { threshold: 0.4 });
  document.querySelectorAll("[data-count]").forEach(number => counts.observe(number));
}

// scramble/decode effect for [data-scramble] titles (2026-12-09)
(() => {
  const els = document.querySelectorAll("[data-scramble]");
  if (!els.length || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&";
  const run = el => {
    const target = el.dataset.scramble, n = target.length, start = performance.now(), dur = 1300;
    el.classList.add("scrambling");
    const tick = now => {
      const p = Math.min((now - start) / dur, 1), fixed = Math.floor(p * n);
      let out = "";
      for (let i = 0; i < n; i++) out += (i < fixed || target[i] === " ") ? target[i] : glyphs[(Math.random() * glyphs.length) | 0].toLowerCase();
      el.textContent = out;
      if (p < 1) requestAnimationFrame(tick); else { el.textContent = target; el.classList.remove("scrambling"); }
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); setTimeout(() => run(e.target), 250); } }), { threshold: 0.6 });
  els.forEach(el => io.observe(el));
})();

// odometer roll for [data-odo] numbers (home track record, 2026-12-09)
(() => {
  const els = document.querySelectorAll("[data-odo]");
  if (!els.length || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  els.forEach(el => {
    const txt = el.dataset.odo; let html = "", col = 0;
    const digits = [...txt].filter(c => /\d/.test(c)).length;
    for (const c of txt) {
      if (/\d/.test(c)) {
        let strip = ""; for (let k = 0; k < 3; k++) for (let n = 0; n < 10; n++) strip += `<span>${n}</span>`;
        html += `<span class="odo-col" style="--t:${20 + Number(c)};--od:${(digits - 1 - col) * 120}ms"><span class="odo-strip">${strip}</span></span>`;
        col++;
      } else html += `<span class="odo-ch">${c}</span>`;
    }
    el.innerHTML = html;
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); setTimeout(() => e.target.classList.add("odo-go"), 200 + Number(e.target.dataset.delay || 0)); } }), { threshold: 0.5 });
  els.forEach(el => io.observe(el));
})();

// industry tiles reveal one row at a time as you scroll (2026-12-09)
(() => {
  const tiles = document.querySelectorAll(".ind-tile");
  if (!tiles.length || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".ind-grid").forEach(g => g.classList.add("tiles-js"));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
  tiles.forEach(t => io.observe(t));
})();

// logo -> top of the home page, from anywhere (2026-12-12)
(function () {
  var logos = document.querySelectorAll('a.logo, header nav a:not(.btn), footer a[href^="/"]');
  if (!logos.length) return;
  try {
    if (sessionStorage.getItem('ir-top') === '1') {
      sessionStorage.removeItem('ir-top');
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.scrollTo(0, 0);
      addEventListener('load', function () { window.scrollTo(0, 0); if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true }); });
    }
  } catch (e) {}
  logos.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      var u = new URL(a.href, location.href);
      var samePage = u.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '');
      if (samePage) {
        e.preventDefault();
        if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.2 });
        else window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      } else {
        try { sessionStorage.setItem('ir-top', '1'); } catch (err) {}
      }
    });
  });
})();
