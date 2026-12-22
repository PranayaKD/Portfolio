/**
 * React Bits <AnimatedContent /> adapted to vanilla JS + GSAP + ScrollTrigger
 * Supports declarative data-ac-* attributes and window.createAnimatedContent(el, opts).
 * Props supported: distance, direction, reverse, duration, ease, initialOpacity,
 * animateOpacity, scale, blur, rotate, tilt, wipe, threshold, delay, stagger,
 * staggerFrom, trigger, once, scrub, disappearAfter, disappearDuration, disappearEase.
 * Respects prefers-reduced-motion and clears inline filter/transform on settle.
 */
(function () {
  "use strict";

  var WIPES = {
    up: "linear-gradient(to top, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
    down: "linear-gradient(to bottom, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
    left: "linear-gradient(to left, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
    right: "linear-gradient(to right, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
    center: "radial-gradient(farthest-corner at 50% 50%, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))"
  };

  function parseBool(val, fallback) {
    if (val === undefined || val === null || val === "") return fallback;
    if (val === true || val === "true") return true;
    if (val === false || val === "false") return false;
    return fallback;
  }

  function parseNum(val, fallback) {
    if (val === undefined || val === null || val === "") return fallback;
    var n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function readOpts(el) {
    var d = el.dataset;
    var scrubRaw = d.acScrub;
    var scrub = false;
    if (scrubRaw === "true") scrub = true;
    else if (scrubRaw !== undefined && scrubRaw !== "" && scrubRaw !== "false") {
      var sn = Number(scrubRaw);
      scrub = Number.isFinite(sn) ? sn : false;
    }
    return {
      container: d.acContainer || null,
      distance: parseNum(d.acDistance, 72),
      direction: d.acDirection || "vertical",
      reverse: parseBool(d.acReverse, false),
      duration: parseNum(d.acDuration, 0.85),
      ease: d.acEase || "power3.out",
      initialOpacity: parseNum(d.acInitialOpacity, 0),
      animateOpacity: parseBool(d.acAnimateOpacity, true),
      scale: parseNum(d.acScale, 1),
      blur: parseNum(d.acBlur, 0),
      rotate: parseNum(d.acRotate, 0),
      tilt: parseNum(d.acTilt, 0),
      wipe: d.acWipe || "none",
      threshold: parseNum(d.acThreshold, 0.12),
      delay: parseNum(d.acDelay, 0),
      stagger: parseNum(d.acStagger, 0),
      staggerFrom: d.acStaggerFrom || "start",
      trigger: d.acTrigger || "scroll",
      once: parseBool(d.acOnce, true),
      scrub: scrub,
      disappearAfter: parseNum(d.acDisappearAfter, 0),
      disappearDuration: parseNum(d.acDisappearDuration, 0.5),
      disappearEase: d.acDisappearEase || "power3.in"
    };
  }

  function createAnimatedContent(el, opts) {
    if (!el || el.dataset.acReady === "1") return null;
    if (!window.gsap || !window.ScrollTrigger) return null;

    var cfg = Object.assign(readOpts(el), opts || {});
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.dataset.acReady = "1";

    if (reduce) {
      el.style.visibility = "visible";
      el.style.opacity = "1";
      return null;
    }

    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    var scroller = cfg.container;
    if (typeof scroller === "string") scroller = document.querySelector(scroller);

    var targets = cfg.stagger > 0 && el.children.length ? Array.from(el.children) : [el];
    var horizontal = cfg.direction === "horizontal";
    var axis = horizontal ? "x" : "y";
    var sign = cfg.reverse ? -1 : 1;
    var mask = WIPES[cfg.wipe] || null;

    var from = {
      scale: cfg.scale,
      opacity: cfg.animateOpacity ? cfg.initialOpacity : 1
    };
    from[axis] = cfg.distance * sign;

    var to = {
      scale: 1,
      opacity: 1,
      duration: cfg.duration,
      ease: cfg.ease
    };
    to[axis] = 0;

    if (cfg.blur > 0) {
      from.filter = "blur(" + cfg.blur + "px)";
      to.filter = "blur(0px)";
    }
    if (cfg.rotate) {
      from.rotation = cfg.rotate * sign;
      to.rotation = 0;
    }
    if (cfg.tilt) {
      var tiltAxis = horizontal ? "rotationY" : "rotationX";
      from[tiltAxis] = horizontal ? -cfg.tilt * sign : cfg.tilt * sign;
      to[tiltAxis] = 0;
      from.transformPerspective = 900;
      to.transformPerspective = 900;
    }
    if (mask) {
      gsap.set(targets, { maskImage: mask, webkitMaskImage: mask });
      from["--ac-wipe"] = 0;
      to["--ac-wipe"] = 1;
    }
    if (cfg.stagger > 0) {
      to.stagger = { each: cfg.stagger, from: cfg.staggerFrom };
    }

    var settled = false;
    function settle() {
      if (cfg.scrub || settled) return;
      settled = true;
      gsap.set(targets, {
        clearProps: mask ? "filter,transform,maskImage,webkitMaskImage,willChange" : "filter,transform,willChange"
      });
    }

    var tl = gsap.timeline({
      paused: true,
      onComplete: function () {
        settle();
        if (cfg.once && !cfg.scrub && cfg.disappearAfter > 0) {
          var out = {
            scale: 0.8,
            opacity: cfg.animateOpacity ? cfg.initialOpacity : 0,
            delay: cfg.disappearAfter,
            duration: cfg.disappearDuration,
            ease: cfg.disappearEase
          };
          out[axis] = -cfg.distance * sign;
          if (cfg.blur > 0) out.filter = "blur(" + cfg.blur + "px)";
          if (cfg.stagger > 0) out.stagger = { each: cfg.stagger, from: cfg.staggerFrom };
          gsap.to(targets, out);
        }
      }
    });

    gsap.set(el, { visibility: "visible" });
    gsap.set(targets, { willChange: "transform,opacity" });
    tl.fromTo(targets, from, to, cfg.scrub ? 0 : Math.max(cfg.delay, 0));

    if (cfg.trigger === "mount") {
      tl.play();
      return tl;
    }

    var startPct = Math.round((1 - cfg.threshold) * 100);
    var start = "top " + startPct + "%";

    if (cfg.scrub) {
      ScrollTrigger.create({
        trigger: el,
        scroller: scroller || undefined,
        start: start,
        end: "top " + Math.max(startPct - 45, 5) + "%",
        scrub: cfg.scrub === true ? true : Math.max(Number(cfg.scrub) || 0, 0.01),
        animation: tl
      });
      return tl;
    }

    var st = ScrollTrigger.create({
      trigger: el,
      scroller: scroller || undefined,
      start: start,
      once: cfg.once,
      onEnter: function () { tl.play(); },
      onLeaveBack: cfg.once
        ? undefined
        : function () {
            settled = false;
            if (mask) gsap.set(targets, { maskImage: mask, webkitMaskImage: mask });
            tl.reverse();
          }
    });

    // Immediate safety check if element is already in/above viewport (e.g. anchor link jump)
    var rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * (startPct / 100) + 4) {
      tl.play();
    }

    return { timeline: tl, trigger: st };
  }

  function initAll() {
    if (!window.gsap || !window.ScrollTrigger) {
      setTimeout(initAll, 60);
      return;
    }
    var nodes = document.querySelectorAll("[data-ac]");
    nodes.forEach(function (el) { createAnimatedContent(el); });
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  }

  window.createAnimatedContent = createAnimatedContent;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(initAll, 80); }, { once: true });
  } else {
    setTimeout(initAll, 80);
  }
  window.addEventListener("load", function () {
    setTimeout(initAll, 220);
  }, { once: true });
})();
