(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     Scroll progress rail + nav shadow
  --------------------------------------------------------------------- */
  const progressRail = document.getElementById("progressRail");
  const siteNav = document.getElementById("siteNav");
  function onScroll() {
    const h = document.documentElement;
    const scrolled = h.scrollTop;
    const height = h.scrollHeight - h.clientHeight;
    const pct = height > 0 ? (scrolled / height) * 100 : 0;
    progressRail.style.setProperty("--scroll", pct + "%");
    siteNav.classList.toggle("scrolled", scrolled > 12);
  }
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------------------
     Mobile drawer
  --------------------------------------------------------------------- */
  const navToggle = document.getElementById("navToggle");
  const drawer = document.getElementById("mobileDrawer");
  navToggle.addEventListener("click", () => {
    navToggle.classList.toggle("open");
    drawer.classList.toggle("open");
  });
  drawer.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      navToggle.classList.remove("open");
      drawer.classList.remove("open");
    })
  );

  /* ---------------------------------------------------------------------
     Side scroll-spy dots
  --------------------------------------------------------------------- */
  const dotLinks = Array.from(document.querySelectorAll("#sideDots a"));
  const spySections = ["top", "chapter-1", "chapter-2", "chapter-3", "chapter-4", "chapter-5", "chapter-6"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          dotLinks.forEach((d) => d.classList.toggle("active", d.getAttribute("href") === "#" + id));
        }
      });
    },
    { rootMargin: "-45% 0px -45% 0px" }
  );
  spySections.forEach((s) => spyObserver.observe(s));

  /* ---------------------------------------------------------------------
     Hero entrance timeline (simple staged opacity via classes)
  --------------------------------------------------------------------- */
  (function heroTimeline() {
    const seq = [
      ".hero-kicker",
      ".hero-sub",
      ".hero-lede",
      ".hero-cta-row",
      ".hero-stats",
    ];
    seq.forEach((sel, i) => {
      const el = document.querySelector(sel);
      if (!el) return;
      el.style.transition = "opacity 0.9s ease, transform 0.9s ease";
      el.style.transform = "translateY(14px)";
      setTimeout(() => {
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
      }, 550 + i * 180);
    });
  })();

  /* ---------------------------------------------------------------------
     Generic reveal-on-scroll
  --------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------------------------------------------------------------------
     Count-up numbers (.cu[data-count])
  --------------------------------------------------------------------- */
  function formatNum(val, decimals) {
    return decimals ? val.toFixed(decimals) : Math.round(val).toString();
  }
  function animateCount(el) {
    const target = parseFloat(el.getAttribute("data-count"));
    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    const prefix = el.getAttribute("data-prefix") || "";
    const suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion) {
      el.textContent = prefix + formatNum(target, decimals) + suffix;
      return;
    }
    const dur = 1400;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = prefix + formatNum(val, decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  const countEls = document.querySelectorAll(".cu[data-count]");
  const countObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  countEls.forEach((el) => countObserver.observe(el));

  /* ---------------------------------------------------------------------
     Bar chart fills (.bar-fill[data-pct])
  --------------------------------------------------------------------- */
  const barFills = document.querySelectorAll(".bar-fill[data-pct]");
  const barObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const pct = el.getAttribute("data-pct");
          requestAnimationFrame(() => { el.style.width = pct + "%"; });
          obs.unobserve(el);
        }
      });
    },
    { threshold: 0.3 }
  );
  barFills.forEach((el) => barObserver.observe(el));

  /* ---------------------------------------------------------------------
     Donut charts (.donut-fill) — owner 70%, japan 2x(50% of circle=full loop feel)
  --------------------------------------------------------------------- */
  document.querySelectorAll("svg[id^='donut']").forEach((svg) => {
    const fill = svg.querySelector(".donut-fill");
    const numEl = svg.querySelector(".donut-num");
    if (!fill) return;
    const circumference = 2 * Math.PI * 80; // r=80
    const target = fill.getAttribute("data-target");
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            fill.style.transition = "stroke-dashoffset 1.6s cubic-bezier(.22,1,.36,1)";
            if (target) {
              fill.style.strokeDashoffset = target;
            } else if (numEl) {
              const pct = parseFloat(numEl.getAttribute("data-count")) / 100;
              fill.style.strokeDashoffset = String(circumference * (1 - pct));
            }
            o.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    obs.observe(svg);
  });

  /* ---------------------------------------------------------------------
     Dot-field grids (parts comparison) — build N tiny squares, animate in
  --------------------------------------------------------------------- */
  document.querySelectorAll(".dot-field[data-dots]").forEach((field) => {
    const n = parseInt(field.getAttribute("data-dots"), 10);
    for (let i = 0; i < n; i++) {
      const i2 = document.createElement("i");
      field.appendChild(i2);
    }
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("on");
            const items = entry.target.querySelectorAll("i");
            items.forEach((it, idx) => {
              it.style.transitionDelay = idx * 12 + "ms";
            });
            o.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    obs.observe(field);
  });

  /* ---------------------------------------------------------------------
     Lego snap animation trigger
  --------------------------------------------------------------------- */
  const legoAnim = document.getElementById("legoAnim");
  if (legoAnim) {
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTimeout(() => legoAnim.classList.add("snapped"), 300);
            o.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    obs.observe(legoAnim);
  }

  /* ---------------------------------------------------------------------
     TVM curve draw-in
  --------------------------------------------------------------------- */
  const tvmSvg = document.getElementById("tvmSvg");
  if (tvmSvg) {
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            entry.target.closest(".tvm-wrap").classList.add("in");
            o.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    obs.observe(tvmSvg);
  }

  /* ---------------------------------------------------------------------
     Tabs — Chapter 2
  --------------------------------------------------------------------- */
  const tabButtons = document.querySelectorAll("#tabList button[data-tab]");
  const tabPanels = document.querySelectorAll(".tab-panel[data-panel]");
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-tab");
      tabButtons.forEach((b) => b.classList.toggle("active", b === btn));
      tabPanels.forEach((p) => p.classList.toggle("active", p.getAttribute("data-panel") === key));
      // re-trigger charts inside the newly active panel
      const activePanel = document.querySelector(`.tab-panel[data-panel="${key}"]`);
      activePanel.querySelectorAll(".bar-fill[data-pct]").forEach((el) => {
        el.style.width = "0%";
        requestAnimationFrame(() => requestAnimationFrame(() => { el.style.width = el.getAttribute("data-pct") + "%"; }));
      });
    });
  });

  /* ---------------------------------------------------------------------
     Chapter 4 — Five Layers rings + list sync
  --------------------------------------------------------------------- */
  const ringsSvg = document.getElementById("ringsSvg");
  const layerItems = document.querySelectorAll("#layerList li");
  if (ringsSvg) {
    document.querySelectorAll(".ring").forEach((ring) => {
      const r = parseFloat(ring.getAttribute("r"));
      const circumference = 2 * Math.PI * r;
      ring.style.strokeDasharray = circumference;
      ring.style.strokeDashoffset = circumference;
    });
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            document.querySelectorAll(".ring").forEach((ring) => { ring.style.strokeDashoffset = 0; });
            o.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    obs.observe(ringsSvg);
  }
  const rings = document.querySelectorAll(".ring");
  function setActiveLayer(i) {
    layerItems.forEach((li) => li.classList.toggle("active", li.getAttribute("data-i") === String(i)));
    rings.forEach((r) => r.setAttribute("stroke-width", r.getAttribute("data-i") === String(i) ? "3.2" : "1.6"));
  }
  layerItems.forEach((li) => {
    li.addEventListener("mouseenter", () => setActiveLayer(li.getAttribute("data-i")));
    li.addEventListener("click", () => setActiveLayer(li.getAttribute("data-i")));
  });
  rings.forEach((ring) => {
    ring.addEventListener("mouseenter", () => setActiveLayer(ring.getAttribute("data-i")));
  });

  /* ---------------------------------------------------------------------
     Gateway (Hawaii) flow lines trigger
  --------------------------------------------------------------------- */
  const gatewayWrap = document.getElementById("gatewayWrap");
  if (gatewayWrap) {
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            o.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    obs.observe(gatewayWrap);
  }

  /* ---------------------------------------------------------------------
     Closing enso draw-in
  --------------------------------------------------------------------- */
  const ensoLg = document.getElementById("ensoLg");
  if (ensoLg) {
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            o.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    obs.observe(ensoLg);
  }

  /* ---------------------------------------------------------------------
     Hero embers (rising particles) — skip if reduced motion
  --------------------------------------------------------------------- */
  const emberField = document.getElementById("heroEmbers");
  if (emberField && !reduceMotion) {
    const count = window.innerWidth < 700 ? 16 : 30;
    for (let i = 0; i < count; i++) {
      const e = document.createElement("span");
      e.className = "ember";
      const left = Math.random() * 100;
      const dur = 7 + Math.random() * 9;
      const delay = Math.random() * 12;
      const drift = (Math.random() * 80 - 40) + "px";
      e.style.left = left + "%";
      e.style.animationDuration = dur + "s";
      e.style.animationDelay = "-" + delay + "s";
      e.style.setProperty("--drift", drift);
      emberField.appendChild(e);
    }
  }

  /* ---------------------------------------------------------------------
     Falling sakura petals in the closing section
  --------------------------------------------------------------------- */
  const closing = document.getElementById("closing");
  if (closing && !reduceMotion) {
    const petalSvg = (color) =>
      `<svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 0 C11 3 16 5 8 16 C0 5 5 3 8 0 Z" fill="${color}"/></svg>`;
    const colors = ["rgba(217,180,106,0.55)", "rgba(200,64,31,0.35)", "rgba(247,242,231,0.3)"];
    const petalCount = window.innerWidth < 700 ? 8 : 16;
    for (let i = 0; i < petalCount; i++) {
      const p = document.createElement("div");
      p.className = "petal";
      p.innerHTML = petalSvg(colors[i % colors.length]);
      const left = Math.random() * 100;
      const dur = 9 + Math.random() * 8;
      const delay = Math.random() * 10;
      const rotate = 180 + Math.random() * 360;
      p.style.left = left + "%";
      p.style.animation = `petalFall ${dur}s linear infinite`;
      p.style.animationDelay = "-" + delay + "s";
      p.style.setProperty("--rot", rotate + "deg");
      closing.appendChild(p);
    }
    const style = document.createElement("style");
    style.textContent = `
      @keyframes petalFall {
        0% { transform: translateY(-5vh) translateX(0) rotate(0deg); opacity: 0; }
        8% { opacity: 0.9; }
        100% { transform: translateY(60vh) translateX(40px) rotate(var(--rot)); opacity: 0; }
      }`;
    document.head.appendChild(style);
  }

  /* ---------------------------------------------------------------------
     Smooth-scroll offset correction for anchor nav (fixed header height)
  --------------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.pageYOffset - 76;
      window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });
})();
