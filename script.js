(() => {
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (nav && toggle && links) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
    links.addEventListener("click", (e) => {
      const a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  }

  const spotlight = document.querySelector(".cursor-spotlight");
  if (spotlight && !prefersReduced) {
    const onMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      document.documentElement.style.setProperty("--mx", `${x}%`);
      document.documentElement.style.setProperty("--my", `${y}%`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
  }

  const revealTextNodes = document.querySelectorAll("[data-reveal-text]");
  revealTextNodes.forEach((el) => {
    if (el.dataset._split) return;
    const text = (el.textContent || "").trim();
    if (!text) return;
    el.textContent = "";
    const words = text.split(/\s+/);
    words.forEach((w, i) => {
      const wrap = document.createElement("span");
      wrap.className = "reveal-word";
      const inner = document.createElement("span");
      inner.textContent = w + (i === words.length - 1 ? "" : " ");
      inner.style.setProperty("--i", String(i));
      wrap.appendChild(inner);
      el.appendChild(wrap);
    });
    el.dataset._split = "1";
  });

  const toReveal = [
    ...document.querySelectorAll("[data-reveal]"),
    ...document.querySelectorAll("[data-reveal-text]"),
  ];

  if (prefersReduced) {
    toReveal.forEach((el) => el.classList.add("in-view"));
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -10% 0px" },
    );
    toReveal.forEach((el) => io.observe(el));
  } else {
    toReveal.forEach((el) => el.classList.add("in-view"));
  }

  const parallaxEls = [...document.querySelectorAll("[data-parallax]")];
  const tick = () => {
    const y = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight || 800;
    for (const el of parallaxEls) {
      const speed = Number(el.getAttribute("data-speed") || "0.1");
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const offset = (center - vh / 2) / (vh / 2);
      const translate = y * speed * 0.08 + offset * 14 * speed;
      el.style.transform = `translate3d(0, ${translate}px, 0)`;
    }
  };

  if (!prefersReduced && parallaxEls.length) {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        tick();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", tick, { passive: true });
    tick();
  }

  const magnetic = [...document.querySelectorAll(".magnetic")];
  if (!prefersReduced && magnetic.length) {
    magnetic.forEach((el) => {
      const strength = 10;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const mx = e.clientX - (r.left + r.width / 2);
        const my = e.clientY - (r.top + r.height / 2);
        const dx = (mx / r.width) * strength;
        const dy = (my / r.height) * strength;
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  const fakeSubmit = document.querySelector("[data-fake-submit]");
  if (fakeSubmit) {
    fakeSubmit.addEventListener("click", () => {
      const btn = fakeSubmit;
      const original = btn.textContent;
      btn.textContent = "Enquiry saved (demo)";
      btn.setAttribute("disabled", "true");
      window.setTimeout(() => {
        btn.textContent = original;
        btn.removeAttribute("disabled");
      }, 1500);
    });
  }
})();
