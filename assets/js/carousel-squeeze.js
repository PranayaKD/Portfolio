/**
 * SqueezeCarousel (vanilla JS port of carousel-squeeze.tsx)
 * Sliding row of four proportional panels plus a tail of narrow slats on the right.
 * All card text renders INSIDE the open panel over a dark scrim for compact layout.
 * Supports autoplay with pause-on-hover/focus, progress hairline, hover widening,
 * click-to-open, Prev/Next buttons, keyboard arrows, and prefers-reduced-motion.
 */
(function (global) {
  "use strict";

  var SHARES = [-0.06, 0.61, 0.3, 0.15];
  var STRETCHED = [0, 0.71, 0.4, 0.25];
  var SQUEEZED = [-0.12, 0.59, 0.28, 0.13];

  function clamp(v, low, high) {
    return Math.max(low, Math.min(high, v));
  }

  function sizeCss(value) {
    return typeof value === "number" ? value + "px" : value;
  }

  function makeArrowSvg(back) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute(
      "d",
      back
        ? "M9.6 2.6 5.1 7.1h9.1v1.8H5.1l4.5 4.5-1.2 1.2-6-6L1.8 8l.6-.6 6-6 1.2 1.2Z"
        : "M6.4 2.6l4.5 4.5H1.8v1.8h9.1l-4.5 4.5 1.2 1.2 6-6 .6-.6-.6-.6-6-6-1.2 1.2Z"
    );
    svg.appendChild(path);
    return svg;
  }

  global.createSqueezeCarousel = function createSqueezeCarousel(container, options) {
    if (!container) return null;
    options = options || {};
    var slides = Array.isArray(options.slides) ? options.slides : [];
    var count = slides.length;
    if (!count) return null;

    var wrap = function (i) { return ((i % count) + count) % count; };
    var defaultIndex = wrap(options.defaultIndex || 0);
    var slats = clamp(count - 4, 1, 3);
    var visible = 4 + slats;
    var duration = options.duration !== undefined ? options.duration : 950;
    var hoverGrow = options.hoverGrow !== false;
    var autoplay = options.autoplay !== false;
    var interval = options.interval || 2000;
    var showControls = options.controls !== false;
    var label = options.label || "Experience";
    var accent = options.accent || "#CCFF00";
    var accentFg = options.accentForeground || "#0B0D0E";
    var onIndexChange = typeof options.onIndexChange === "function" ? options.onIndexChange : null;

    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    var reduced = mq ? mq.matches : false;
    var ms = reduced ? 0 : duration;

    var seed = 0;
    var cards = [];
    for (var p = 0; p < visible; p++) {
      cards.push({ key: seed++, slide: wrap(defaultIndex + p) });
    }
    var column = 0;
    var slid = 0;
    var still = false;
    var hover = -1;
    var forward = true;
    var paused = false;
    var timers = [];
    var autoTimer = null;
    var nodesByKey = new Map();
    var uid = "sq-" + Math.random().toString(36).slice(2, 8);

    container.classList.add("sq-root");
    container.style.setProperty("--sq-h", sizeCss(options.height || "clamp(300px, 34cqi, 440px)"));
    container.style.setProperty("--sq-gap", sizeCss(options.gap !== undefined ? options.gap : 16));
    container.style.setProperty("--sq-slat-gap", sizeCss(options.slatGap !== undefined ? options.slatGap : 8));
    container.style.setProperty("--sq-slat-w", sizeCss(options.slatWidth !== undefined ? options.slatWidth : 8));
    container.style.setProperty("--sq-radius", sizeCss(options.radius !== undefined ? options.radius : 10));
    container.style.setProperty("--sq-ms", ms + "ms");
    container.style.setProperty("--sq-ease", "cubic-bezier(0.22, 1, 0.36, 1)");
    container.style.setProperty("--sq-fill", accent);
    container.style.setProperty("--sq-on-fill", accentFg);
    container.style.setProperty("--sq-slats", String(slats));

    container.innerHTML = "";

    if (showControls && count > 1) {
      var ctrl = document.createElement("div");
      ctrl.className = "sq-controls";

      var prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "sq-arrow";
      prevBtn.setAttribute("aria-label", "Previous");
      prevBtn.appendChild(makeArrowSvg(true));
      prevBtn.addEventListener("click", function () { step(-1); });

      var nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "sq-arrow";
      nextBtn.setAttribute("aria-label", "Next");
      nextBtn.appendChild(makeArrowSvg(false));
      nextBtn.addEventListener("click", function () { step(1); });

      ctrl.appendChild(prevBtn);
      ctrl.appendChild(nextBtn);
      container.appendChild(ctrl);
    }

    var viewport = document.createElement("div");
    viewport.className = "sq-viewport";

    var strip = document.createElement("div");
    strip.className = "sq-strip";
    strip.setAttribute("role", "tablist");
    strip.setAttribute("aria-label", label);
    strip.setAttribute("aria-orientation", "horizontal");
    strip.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    viewport.appendChild(strip);
    container.appendChild(viewport);

    // Accessible live region for screen readers (visually hidden — no dead space below)
    var live = document.createElement("div");
    live.setAttribute("aria-live", "polite");
    live.className = "sq-sr-only";
    container.appendChild(live);

    function currentOpen() {
      var c = cards[-column];
      return c ? c.slide : defaultIndex;
    }

    function announce() {
      var s = slides[currentOpen()];
      if (s) live.textContent = s.title + (s.description ? " " + s.description : "");
    }

    function shareOf(col) {
      var useDefault = !(hoverGrow && hover >= 0 && hover <= 3 && !reduced);
      if (useDefault) return SHARES[col];
      return hover === col ? STRETCHED[col] : SQUEEZED[col];
    }

    function widthOf(col) {
      var slat = "var(--sq-slat-w)";
      if (col < 0 || col > 3) return slat;
      if (col === 0) return "calc(var(--sq-hero) + var(--sq-room) * " + shareOf(0) + ")";
      return "calc(var(--sq-room) * " + shareOf(col) + ")";
    }

    function buildCardNode(card) {
      var slide = slides[card.slide];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sq-card";
      btn.setAttribute("role", "tab");
      btn.id = uid + "-tab-" + card.key;
      btn.setAttribute("aria-label", slide.title);

      var media = document.createElement("span");
      media.className = "sq-media";
      media.setAttribute("aria-hidden", "true");
      media.style.background = slide.background || "#141414";

      if (slide.image) {
        var img = document.createElement("img");
        img.src = slide.image;
        img.alt = slide.imageAlt || "";
        img.draggable = false;
        img.loading = "eager";
        img.decoding = "async";
        img.className = "sq-img";
        media.appendChild(img);
      }

      // Dark gradient scrim for guaranteed crisp legibility inside the card
      var scrim = document.createElement("span");
      scrim.className = "sq-scrim";
      media.appendChild(scrim);

      // Top metadata row (kicker left, big stat right)
      if (slide.kicker) {
        var kick = document.createElement("span");
        kick.className = "sq-kicker";
        kick.textContent = slide.kicker;
        media.appendChild(kick);
      }
      if (slide.bigStat) {
        var stat = document.createElement("span");
        stat.className = "sq-stat";
        stat.textContent = slide.bigStat;
        if (slide.bigUnit) {
          var u = document.createElement("span");
          u.className = "sq-stat-unit";
          u.textContent = slide.bigUnit;
          stat.appendChild(u);
        }
        media.appendChild(stat);
      }

      // Bottom inner text stack (all content lives INSIDE the card)
      var body = document.createElement("span");
      body.className = "sq-inner-body";
      if (slide.overlay) {
        var tag = document.createElement("span");
        tag.className = "sq-inner-meta";
        tag.textContent = slide.overlay;
        body.appendChild(tag);
      }
      var titleEl = document.createElement("span");
      titleEl.className = "sq-inner-title";
      titleEl.textContent = slide.title;
      body.appendChild(titleEl);
      if (slide.description) {
        var descEl = document.createElement("span");
        descEl.className = "sq-inner-desc";
        descEl.textContent = slide.description;
        body.appendChild(descEl);
      }
      media.appendChild(body);
      btn.appendChild(media);

      btn.addEventListener("mousemove", function () {
        if (!hoverGrow) return;
        var colNow = Number(btn.dataset.col);
        if (colNow !== hover) {
          hover = colNow;
          applyLayout();
        }
      });
      btn.addEventListener("click", function () {
        var colNow = Number(btn.dataset.col);
        if (colNow > 0) step(colNow);
      });

      return btn;
    }

    function applyLayout() {
      strip.style.transition = still ? "none" : "transform var(--sq-ms) var(--sq-ease)";
      strip.style.transform = "translateX(calc(" + slid + " * (var(--sq-slat-w) + var(--sq-gap))))";

      var activeKeys = new Set();
      cards.forEach(function (card, place) {
        activeKeys.add(card.key);
        var el = nodesByKey.get(card.key);
        if (!el) {
          el = buildCardNode(card);
          nodesByKey.set(card.key, el);
        }
        if (strip.children[place] !== el) {
          strip.insertBefore(el, strip.children[place] || null);
        }
        var col = place + column;
        var front = col === 0;
        var wExpr = widthOf(col);
        el.dataset.col = String(col);
        el.setAttribute("aria-selected", front ? "true" : "false");
        el.tabIndex = front ? 0 : -1;
        el.classList.toggle("is-front", front);
        el.style.transitionDuration = still ? "0s" : "var(--sq-ms)";
        el.style.width = wExpr;
        el.style.marginLeft = place === 0 ? "0px" : col < 4 ? "var(--sq-gap)" : "var(--sq-slat-gap)";
        el.style.borderRadius = "min(var(--sq-radius), calc(" + wExpr + " / 2))";
      });

      Array.from(nodesByKey.keys()).forEach(function (k) {
        if (!activeKeys.has(k)) {
          var node = nodesByKey.get(k);
          if (node && node.parentNode === strip) strip.removeChild(node);
          nodesByKey.delete(k);
        }
      });
    }

    function scheduleAuto() {
      clearTimeout(autoTimer);
      container.classList.toggle("is-paused", paused);
      if (!autoplay || paused || reduced || document.hidden || count < 2) return;
      autoTimer = window.setTimeout(function () { step(1); }, interval);
    }

    function settle() {
      cards = forward ? cards.slice(-visible) : cards.slice(0, visible);
      column = 0;
      slid = 0;
      still = true;
      applyLayout();
      requestAnimationFrame(function () {
        still = false;
        applyLayout();
      });
    }

    function step(by) {
      if (count < 2 || by === 0) return;
      timers.forEach(clearTimeout);
      timers = [];
      forward = by > 0;
      hover = -1;

      if (by > 0) {
        var tailSlide = cards[cards.length - 1].slide;
        for (var k = 0; k < by; k++) {
          cards.push({ key: seed++, slide: wrap(tailSlide + 1 + k) });
        }
        column -= by;
        slid -= by;
        applyLayout();
      } else {
        var headSlide = cards[0].slide;
        var prep = [];
        for (var j = 0; j < -by; j++) {
          prep.push({ key: seed++, slide: wrap(headSlide - (-by - j)) });
        }
        cards = prep.concat(cards);
        slid += by;
        still = true;
        applyLayout();
        timers.push(
          window.setTimeout(function () {
            still = false;
            slid = 0;
            applyLayout();
          }, 16)
        );
      }

      announce();
      if (onIndexChange) onIndexChange(currentOpen());
      scheduleAuto();
      timers.push(window.setTimeout(settle, ms + 40));
    }

    container.addEventListener("mouseenter", function () {
      paused = true;
      clearTimeout(autoTimer);
      container.classList.add("is-paused");
    });
    container.addEventListener("mouseleave", function () {
      paused = false;
      hover = -1;
      container.classList.remove("is-paused");
      applyLayout();
      scheduleAuto();
    });
    container.addEventListener("focusin", function () {
      paused = true;
      clearTimeout(autoTimer);
      container.classList.add("is-paused");
    });
    container.addEventListener("focusout", function () {
      paused = false;
      container.classList.remove("is-paused");
      scheduleAuto();
    });

    function onVisibility() {
      if (document.hidden) {
        clearTimeout(autoTimer);
        container.classList.add("is-paused");
      } else if (!paused) {
        container.classList.remove("is-paused");
        scheduleAuto();
      }
    }
    document.addEventListener("visibilitychange", onVisibility);

    applyLayout();
    announce();
    scheduleAuto();

    return {
      step: step,
      destroy: function () {
        timers.forEach(clearTimeout);
        clearTimeout(autoTimer);
        document.removeEventListener("visibilitychange", onVisibility);
        container.innerHTML = "";
      },
    };
  };
})(window);
