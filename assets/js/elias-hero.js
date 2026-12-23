/**
 * Elias-inspired Editorial Hero (vanilla JS adaptation for pranayakd.in)
 * - Masked letter-by-letter display name entrance (PRANAYA from below, DASH from above right-to-left)
 * - Subtle pointer parallax depth across giant name layers & cut-out portrait
 * - Ink spotlight cursor lens revealing outlined typography & duotone portrait via SVG filters
 * - Interactive 3D tilting/flipping project deck (Rentora, Trimrr, ShopperMart, Cliniq.ai)
 * - Self-writing Engineering Note typewriter pad with animated stamp
 * Respects prefers-reduced-motion and pauses loops when off-screen or tab is hidden.
 */
(function () {
  "use strict";

  var hero = document.getElementById("home");
  if (!hero || !hero.classList.contains("ea-hero")) return;

  var mqReduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqFine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)");
  var mqWide = window.matchMedia && window.matchMedia("(min-width: 1024px) and (min-aspect-ratio: 5/4)");
  var reduced = mqReduce ? mqReduce.matches : false;
  var finePointer = mqFine ? mqFine.matches : false;

  /* ---------------- 1. Masked letter-by-letter entrance ---------------- */
  function splitMaskedWord(el, fromDir, baseDelay, reverse) {
    if (!el) return;
    var text = el.textContent.trim();
    el.setAttribute("aria-hidden", "true");
    el.textContent = "";
    var chars = Array.from(text);
    var stagger = 0.055;
    chars.forEach(function (ch, idx) {
      var order = reverse ? chars.length - 1 - idx : idx;
      var mask = document.createElement("span");
      mask.className = "ea-letter-mask";
      var inner = document.createElement("span");
      inner.className = "ea-letter-inner " + (fromDir === "below" ? "is-below" : "is-above");
      inner.style.transitionDelay = (reduced ? 0 : baseDelay + order * stagger).toFixed(3) + "s";
      inner.textContent = ch === " " ? "\u00A0" : ch;
      mask.appendChild(inner);
      el.appendChild(mask);
    });
  }

  splitMaskedWord(hero.querySelector(".ea-word-first"), "below", 0.08, false);
  splitMaskedWord(hero.querySelector(".ea-word-last"), "above", 0.22, true);

  function startReveal() {
    requestAnimationFrame(function () {
      hero.classList.add("is-ready");
    });
  }

  /* ---------------- 1b. Elias InkSplash (outline wipe -> circle flood -> iris hole) ---------------- */
  var RETURN_KEY = "pk_return_scroll";
  var returnY = null;
  try {
    var rawReturn = sessionStorage.getItem(RETURN_KEY);
    if (rawReturn !== null) {
      sessionStorage.removeItem(RETURN_KEY);
      var parsedY = parseFloat(rawReturn);
      if (isFinite(parsedY) && parsedY > 0) returnY = parsedY;
    }
  } catch (e) {}

  // Remember scroll position when navigating from homepage to an internal page (projects, FAQ, privacy, etc.)
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.hasAttribute("download") || a.target === "_blank") return;
    var href = a.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#" || /^(mailto:|tel:|javascript:|https?:\/\/)/i.test(href)) return;
    if (/\.html(?:$|[?#])/i.test(href)) {
      try {
        var y = (window.ScrollSmoother && ScrollSmoother.get())
          ? ScrollSmoother.get().scrollTop()
          : (window.scrollY || window.pageYOffset || 0);
        sessionStorage.setItem(RETURN_KEY, String(Math.round(y)));
      } catch (err) {}
    }
  }, true);

  function restoreReturnScroll() {
    if (returnY === null) return;
    var attempts = 0;
    function apply() {
      attempts++;
      if (window.ScrollSmoother && ScrollSmoother.get()) {
        ScrollSmoother.get().scrollTo(returnY, false);
      } else {
        window.scrollTo(0, returnY);
      }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
      if (attempts < 4) setTimeout(apply, 180);
    }
    setTimeout(apply, 40);
  }

  var splash = document.getElementById("eaInkSplash");
  var splashRect = splash ? splash.querySelector(".ea-splash-outline-rect") : null;
  var splashFlood = splash ? splash.querySelector(".ea-splash-flood-circle") : null;

  function easeOutQuint(t) { return 1 - Math.pow(1 - t, 5); }
  function easeInOutQuart(t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }

  function dismissSplashInstant() {
    if (!splash) return;
    splash.classList.add("is-done");
    splash.setAttribute("aria-hidden", "true");
    startReveal();
    restoreReturnScroll();
  }

  if (splash && !reduced && returnY === null) {
    var splashStarted = false;
    var splashSkipped = false;

    function finishSplash() {
      if (splashSkipped) return;
      splashSkipped = true;
      splash.classList.add("is-done");
      splash.setAttribute("aria-hidden", "true");
    }

    splash.addEventListener("pointerdown", function () {
      startReveal();
      finishSplash();
    }, { once: true });
    window.addEventListener("keydown", function onKey(e) {
      if (!splash.classList.contains("is-done") && (e.key === "Escape" || e.key === " ")) {
        startReveal();
        finishSplash();
        window.removeEventListener("keydown", onKey);
      }
    });

    function runSplash() {
      if (splashStarted || splashSkipped) return;
      splashStarted = true;
      splash.classList.add("is-active");
      var t0 = performance.now();
      var revealed = false;
      var maxR = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 32;

      function frame(now) {
        if (splashSkipped) return;
        var s = (now - t0) / 1000;

        // 1. Outline wipe left -> right (0.04s .. 0.42s)
        if (splashRect) {
          var p1 = Math.max(0, Math.min(1, (s - 0.04) / 0.38));
          splashRect.setAttribute("width", (easeOutQuint(p1) * 1400).toFixed(1));
        }
        // 2. Circle ink flood sweep left -> right (0.32s .. 0.70s)
        if (splashFlood) {
          var p2 = Math.max(0, Math.min(1, (s - 0.32) / 0.38));
          var e2 = easeInOutQuart(p2);
          splashFlood.setAttribute("cx", (-260 + e2 * 960).toFixed(1));
          splashFlood.setAttribute("r", (80 + e2 * 940).toFixed(1));
        }
        // 3. Expanding circular iris hole revealing hero (0.68s .. 1.16s)
        if (s >= 0.68) {
          if (!revealed) {
            revealed = true;
            startReveal();
          }
          var p3 = Math.max(0, Math.min(1, (s - 0.68) / 0.48));
          var r = easeInOutQuart(p3) * maxR;
          var mask = "radial-gradient(circle " + r.toFixed(1) + "px at 50% 50%, transparent " + Math.max(0, r - 1).toFixed(1) + "px, #000 " + r.toFixed(1) + "px)";
          splash.style.webkitMaskImage = mask;
          splash.style.maskImage = mask;
        }
        if (s < 1.2) {
          requestAnimationFrame(frame);
        } else {
          finishSplash();
        }
      }
      requestAnimationFrame(frame);
    }

    var fontWait = (document.fonts && document.fonts.ready)
      ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 400); })])
      : Promise.resolve();
    fontWait.then(runSplash);
  } else {
    dismissSplashInstant();
  }

  /* ---------------- 2. Visibility / tab pause helper ---------------- */
  var isVisible = true;
  var onScreen = true;
  function syncActive() {
    onScreen = isVisible && !document.hidden;
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      isVisible = entries[0].isIntersecting;
      syncActive();
    });
    io.observe(hero);
  }
  document.addEventListener("visibilitychange", syncActive);

  /* ---------------- 3. Pointer depth + ink spotlight ---------------- */
  var canvas = hero.querySelector(".ea-canvas");
  var layerFirst = hero.querySelectorAll(".ea-move-first");
  var layerLast = hero.querySelectorAll(".ea-move-last");
  var layerPortrait = hero.querySelectorAll(".ea-move-portrait");
  var curDot = hero.querySelector(".ea-cursor-dot");
  var curRing = hero.querySelector(".ea-cursor-ring");
  var curDisc = hero.querySelector(".ea-cursor-disc");

  if (finePointer && !reduced && canvas) {
    hero.classList.add("ea-has-cursor");
    var spotReady = false;
    setTimeout(function () { spotReady = true; }, 900);

    var targetPX = 0, targetPY = 0, curPX = 0, curPY = 0;
    var targetSX = 0, targetSY = 0, curSX = 0, curSY = 0;
    var targetCX = -100, targetCY = -100, curCX = -100, curCY = -100;
    var targetR = 0, curR = 0;
    var spotActive = false;
    var cursorVisible = false;
    var cursorMode = "dot";

    function updateCursorMode(target) {
      var next = "dot";
      if (target && target.closest && target.closest(".ea-book-frame")) next = "read";
      else if (target && target.closest && target.closest("a, button")) next = "link";
      if (next !== cursorMode) {
        cursorMode = next;
        hero.dataset.cursorMode = next;
      }
    }

    hero.addEventListener("pointermove", function (e) {
      document.body.classList.add("ea-in-hero");
      var hRect = hero.getBoundingClientRect();
      targetPX = (e.clientX / window.innerWidth) * 2 - 1;
      targetPY = (e.clientY / window.innerHeight) * 2 - 1;
      targetCX = e.clientX - hRect.left;
      targetCY = e.clientY - hRect.top;
      if (!cursorVisible) {
        curCX = targetCX;
        curCY = targetCY;
        cursorVisible = true;
        hero.classList.add("ea-cursor-on");
      }
      updateCursorMode(e.target);

      if (spotReady && mqWide && mqWide.matches) {
        var cRect = canvas.getBoundingClientRect();
        targetSX = e.clientX - cRect.left;
        targetSY = e.clientY - cRect.top;
        if (!spotActive) {
          spotActive = true;
          if (curR < 1) { curSX = targetSX; curSY = targetSY; }
          targetR = 148;
        }
      } else {
        targetR = 0;
      }
    }, { passive: true });

    var rafId = 0;
    function wakeTick() {
      if (!rafId && onScreen) rafId = requestAnimationFrame(tick);
    }

    hero.addEventListener("pointerenter", function () {
      document.body.classList.add("ea-in-hero");
      wakeTick();
    }, { passive: true });

    hero.addEventListener("pointerleave", function () {
      document.body.classList.remove("ea-in-hero");
      targetPX = 0; targetPY = 0;
      targetR = 0;
      spotActive = false;
      cursorVisible = false;
      hero.classList.remove("ea-cursor-on");
      wakeTick();
    });

    function tick() {
      rafId = 0;
      if (!onScreen) return;
      curPX += (targetPX - curPX) * 0.08;
      curPY += (targetPY - curPY) * 0.08;
      curSX += (targetSX - curSX) * 0.22;
      curSY += (targetSY - curSY) * 0.22;
      curCX += (targetCX - curCX) * 0.28;
      curCY += (targetCY - curCY) * 0.28;
      curR += (targetR - curR) * 0.16;

      var fx = (-curPX * 6).toFixed(2), fy = (-curPY * 2.4).toFixed(2);
      var lx = (-curPX * 9).toFixed(2), ly = (-curPY * 2.7).toFixed(2);
      var px = (curPX * 14).toFixed(2);

      for (var i = 0; i < layerFirst.length; i++) layerFirst[i].style.transform = "translate3d(" + fx + "px," + fy + "px,0)";
      for (var j = 0; j < layerLast.length; j++) layerLast[j].style.transform = "translate3d(" + lx + "px," + ly + "px,0)";
      for (var k = 0; k < layerPortrait.length; k++) layerPortrait[k].style.transform = "translate3d(" + px + "px,0,0)";

      canvas.style.setProperty("--ea-spot-x", curSX.toFixed(1) + "px");
      canvas.style.setProperty("--ea-spot-y", curSY.toFixed(1) + "px");
      canvas.style.setProperty("--ea-spot-r", (curR < 0.5 ? 0 : curR).toFixed(1) + "px");

      if (curDot) curDot.style.transform = "translate3d(" + targetCX.toFixed(1) + "px," + targetCY.toFixed(1) + "px,0)";
      if (curRing) curRing.style.transform = "translate3d(" + curCX.toFixed(1) + "px," + curCY.toFixed(1) + "px,0)";
      if (curDisc) curDisc.style.transform = "translate3d(" + curCX.toFixed(1) + "px," + curCY.toFixed(1) + "px,0)";

      if (spotActive || Math.abs(targetR - curR) > 0.2 || Math.abs(targetPX - curPX) > 0.002 || Math.abs(targetCX - curCX) > 0.2) {
        rafId = requestAnimationFrame(tick);
      }
    }
    window.addEventListener("scroll", wakeTick, { passive: true });
    wakeTick();
  }

  /* ---------------- 4. Interactive 3D Project Deck ---------------- */
  var projects = [
    {
      label: "Featured Build",
      title: "Rentora",
      lines: ["RENTORA", "FLEET", "ENGINE"],
      topics: ["Django", "PostgreSQL"],
      chapter: "Architecture",
      chapterTitle: "Zero double bookings",
      text: "Row-level select_for_update() locking inside atomic transactions with 275 automated unit tests.",
      href: "projects/rentora.html",
      cover: "#161a12",
      type: "#CCFF00",
      spine: "#CCFF00",
      spineText: "#0B0D0E",
      folio: "01"
    },
    {
      label: "High-Speed SaaS",
      title: "Trimrr",
      lines: ["TRIMRR", "URL", "SAAS"],
      topics: ["Redis", "Analytics"],
      chapter: "Performance",
      chapterTitle: "Sub-10ms redirects",
      text: "Redis-cached link resolution, rate limiting, and click analytics backed by 43 unit tests.",
      href: "projects/trimrr.html",
      cover: "#0e1726",
      type: "#8cd8ff",
      spine: "#38bdf8",
      spineText: "#0B0D0E",
      folio: "02"
    },
    {
      label: "E-Commerce API",
      title: "ShopperMart",
      lines: ["SHOPPER", "MART", "STORE"],
      topics: ["DRF", "Razorpay"],
      chapter: "Checkout",
      chapterTitle: "Atomic order locks",
      text: "Full REST API and storefront with verified webhook payments and transactional inventory guards.",
      href: "projects/shoppermart.html",
      cover: "#241911",
      type: "#ffd6a0",
      spine: "#f59e0b",
      spineText: "#0B0D0E",
      folio: "03"
    },
    {
      label: "Multi-Tenant AI",
      title: "Cliniq.ai",
      lines: ["CLINIQ", "AI", "SAAS"],
      topics: ["Python", "Healthcare"],
      chapter: "Scale",
      chapterTitle: "Multi-tenant clinics",
      text: "Isolated clinic workflows, role-based access control, and structured AI assistance for doctors.",
      href: "projects/cliniq-ai.html",
      cover: "#1b1429",
      type: "#d8b4fe",
      spine: "#a855f7",
      spineText: "#FFFFFF",
      folio: "04"
    }
  ];

  var bookBtn = hero.querySelector(".ea-book-frame");
  var book3d = hero.querySelector(".ea-book-3d");
  var bookCover = hero.querySelector(".ea-book-cover");
  var bookTitleEl = hero.querySelector(".ea-book-title");
  var bookSpineEl = hero.querySelector(".ea-book-spine span");
  var bookChapEl = hero.querySelector(".ea-book-page-chapter");
  var bookInsideTitleEl = hero.querySelector(".ea-book-inside-title");
  var bookTextEl = hero.querySelector(".ea-book-page-text");
  var bookFolioEl = hero.querySelector(".ea-book-folio");
  var bookLabelEl = hero.querySelector(".ea-book-label");
  var bookTopicsEl = hero.querySelector(".ea-book-topics");
  var bookArrowEl = hero.querySelector(".ea-book-arrow");

  if (bookBtn && book3d && bookCover) {
    var bIdx = 0;
    var bOpen = false;
    var bHovered = false;
    var bTimer = null;

    function renderBook(i) {
      var p = projects[i];
      book3d.style.setProperty("--ea-cover", p.cover);
      book3d.style.setProperty("--ea-cover-type", p.type);
      book3d.style.setProperty("--ea-spine", p.spine);
      book3d.style.setProperty("--ea-spine-ink", p.spineText);
      bookBtn.setAttribute("aria-label", (bOpen ? "Close and show next: " : "Open ") + p.title);
      if (bookTitleEl) {
        bookTitleEl.innerHTML = p.lines.map(function (ln) { return "<span class=\"d-block\">" + ln + "</span>"; }).join("");
      }
      if (bookSpineEl) bookSpineEl.textContent = p.title;
      if (bookChapEl) bookChapEl.textContent = p.chapter;
      if (bookInsideTitleEl) bookInsideTitleEl.textContent = p.chapterTitle;
      if (bookTextEl) bookTextEl.textContent = p.text;
      if (bookFolioEl) bookFolioEl.textContent = p.folio;
      if (bookLabelEl) bookLabelEl.textContent = p.label;
      if (bookTopicsEl) {
        bookTopicsEl.innerHTML = p.topics.map(function (t, pos) {
          return (pos > 0 ? "<span aria-hidden=\"true\" class=\"ea-accent-slash\"> / </span>" : "") + t;
        }).join("");
      }
      if (bookArrowEl) {
        bookArrowEl.href = p.href;
        bookArrowEl.setAttribute("aria-label", "Read case study for " + p.title);
      }
    }

    function scheduleBook() {
      clearTimeout(bTimer);
      if (reduced || bHovered || bOpen || !onScreen) return;
      bTimer = setTimeout(function () {
        book3d.classList.add("is-swapping");
        setTimeout(function () {
          bIdx = (bIdx + 1) % projects.length;
          renderBook(bIdx);
          book3d.classList.remove("is-swapping");
          scheduleBook();
        }, 280);
      }, 3600);
    }

    bookBtn.addEventListener("pointerenter", function () {
      bHovered = true;
      clearTimeout(bTimer);
      if (!bOpen && !reduced) bookBtn.classList.add("is-peek");
    });
    bookBtn.addEventListener("pointermove", function (e) {
      if (!finePointer || reduced) return;
      var r = bookBtn.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width) * 2 - 1;
      var y = ((e.clientY - r.top) / r.height) * 2 - 1;
      book3d.style.setProperty("--ea-tilt-x", (x * 12).toFixed(2) + "deg");
      book3d.style.setProperty("--ea-tilt-y", (-y * 7).toFixed(2) + "deg");
    });
    bookBtn.addEventListener("pointerleave", function () {
      bHovered = false;
      bookBtn.classList.remove("is-peek");
      book3d.style.setProperty("--ea-tilt-x", "0deg");
      book3d.style.setProperty("--ea-tilt-y", "0deg");
      scheduleBook();
    });
    bookBtn.addEventListener("click", function () {
      bOpen = !bOpen;
      bookBtn.setAttribute("aria-expanded", bOpen ? "true" : "false");
      bookBtn.classList.toggle("is-open", bOpen);
      if (!bOpen) {
        clearTimeout(bTimer);
        setTimeout(function () {
          bIdx = (bIdx + 1) % projects.length;
          renderBook(bIdx);
          scheduleBook();
        }, reduced ? 0 : 420);
      } else {
        clearTimeout(bTimer);
      }
    });
    renderBook(0);
    scheduleBook();
  }

  /* ---------------- 5. Self-writing Letter to tomorrow ---------------- */
  var letters = [
    "Stay patient with the quiet days. Most of the person you are becoming is built when no one is watching.",
    "Be kinder to yourself when things break, braver when they feel uncertain, and honest when it matters most.",
    "Keep the curiosity you started with. Build things you are proud to sign your name under, not just things that look finished.",
    "Do not rush the season you are in. One steady step today is enough to carry you closer to who you want to be."
  ];
  var padEl = hero.querySelector(".ea-pad");
  var noteTextEl = hero.querySelector(".ea-letter-read");
  var noteStampEl = hero.querySelector(".ea-letter-stamp");
  var noteMetaEl = hero.querySelector(".ea-letter-meta");
  var postDateEl = hero.querySelector(".ea-postmark-date");
  var sealDateEl = hero.querySelector(".ea-sealed-date");

  var months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  var tomorrow = new Date(Date.now() + 86400000);
  var tDateStr = months[tomorrow.getMonth()] + " " + (tomorrow.getDate() < 10 ? "0" + tomorrow.getDate() : String(tomorrow.getDate()));
  if (postDateEl) postDateEl.textContent = tDateStr;
  if (sealDateEl) sealDateEl.textContent = tDateStr;

  if (noteTextEl) {
    var nIdx = 0;
    var nChar = 0;
    var nTimer = null;

    function pad2(v) { return v < 10 ? "0" + v : String(v); }

    function runNote() {
      clearTimeout(nTimer);
      var msg = letters[nIdx];
      if (noteMetaEl) noteMetaEl.textContent = "Letter " + pad2(nIdx + 1) + " / " + pad2(letters.length);
      if (reduced) {
        noteTextEl.textContent = msg;
        if (noteStampEl) { noteStampEl.classList.add("is-ready", "is-pressed"); }
        return;
      }
      if (!onScreen) {
        nTimer = setTimeout(runNote, 400);
        return;
      }
      if (nChar === 0 && padEl) {
        padEl.classList.remove("is-sealed");
      }
      if (nChar < msg.length) {
        nChar++;
        var prev = msg[nChar - 1];
        noteTextEl.innerHTML = msg.slice(0, nChar) + "<span class=\"ea-letter-caret\" aria-hidden=\"true\"></span>";
        if (noteStampEl) noteStampEl.classList.remove("is-ready", "is-pressed");
        nTimer = setTimeout(runNote, /[,.—]/.test(prev) ? 200 : 42);
      } else {
        noteTextEl.textContent = msg;
        if (noteStampEl) {
          noteStampEl.classList.add("is-ready");
          setTimeout(function () { noteStampEl.classList.add("is-pressed"); }, 320);
        }
        nTimer = setTimeout(function () {
          if (padEl) padEl.classList.add("is-sealed");
          nTimer = setTimeout(function () {
            if (padEl) padEl.classList.remove("is-sealed");
            nIdx = (nIdx + 1) % letters.length;
            nChar = 0;
            nTimer = setTimeout(runNote, 360);
          }, 2600);
        }, 1250);
      }
    }
    setTimeout(runNote, reduced ? 0 : 1300);
  }
})();
