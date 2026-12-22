/***************************************************
==================== JS INDEX ======================
****************************************************

01. PreLoader Js
02. Sticky Js
03. Menu Controls JS
04. offcanvas Menu JS
05. offcanvas two Menu JS
06. Sidebar Js
07. AOS Js
08. Backtotop Js
09. Magnific Popup Js
10. Counter Js
11. Feature Widget Animation Js
12. Service Two Images Hover Animation Js
13. Bg Image For Attribute  Js
14. Mouse active Js





****************************************************/

(function ($) {
  "use strict";

  ////////////////////////////////////////////////////
  // 01. PreLoader Js
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("img").forEach((img) => {
      if (!img.hasAttribute("loading")) {
        const shouldEager = img.closest(".banner-three-man") || img.closest("header") || img.closest(".preloader");
        img.setAttribute("loading", shouldEager ? "eager" : "lazy");
        img.setAttribute("decoding", "async");
      }
    });

    const menuToggle = document.querySelector(".tw-offcanvas-open-btn");
    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    }

    // Create GSAP timeline (only when legacy Loading preloader markup is present)
    const svg = document.getElementById("preloaderSvg");
    const loadText = document.querySelector(".preloader-heading .load-text");
    if (svg && loadText) {
      const tl = gsap.timeline();
      const curve = "M0 502S175 272 500 272s500 230 500 230V0H0Z";
      const flat = "M0 2S175 1 500 1s500 1 500 1V0H0Z";
      // Text animation
      tl.to(".preloader-heading .load-text, .preloader-heading .cont", {
        delay: 1,
        y: -80,
        opacity: 0,
        duration: 0.6,
      })
        // SVG curve animation
        .to(svg, {
          duration: 0.3,
          attr: { d: curve },
          ease: "power2.inOut",
        })
        // Flatten SVG
        .to(svg, {
          duration: 0.6,
          attr: { d: flat },
          ease: "power2.inOut",
        })
        // Slide preloader up
        .to(".preloader", {
          y: "-130%",
          duration: 0.5,
          ease: "power4.inOut",
        })
        // Remove from DOM flow
        .set(".preloader", {
          display: "none",
          zIndex: -1,
        });
    }
  });

  ////////////////////////////////////////////////////
  // 02. Sticky Js
  $(window).on("scroll", function () {
    if ($(window).scrollTop() >= 260) {
      $(".header").addClass("fixed-header");
    } else {
      $(".header").removeClass("fixed-header");
    }
  });

  ////////////////////////////////////////////////////
  // 03. Menu Controls JS
  $(".tw-hamburger-toggle").on("click", function () {
    $(".tw-header-side-menu").slideToggle("tw-header-side-menu");
  });
  if ($(".tw-main-menu-content").length && $(".tw-main-menu-mobile").length) {
    let navContent = document.querySelector(".tw-main-menu-content").outerHTML;
    let mobileNavContainer = document.querySelector(".tw-main-menu-mobile");
    mobileNavContainer.innerHTML = navContent;
    let arrow = $(".tw-main-menu-mobile .has-dropdown > a");
    arrow.each(function () {
      let self = $(this);
      let arrowBtn = document.createElement("BUTTON");
      arrowBtn.classList.add("dropdown-toggle-btn");
      arrowBtn.innerHTML = "<i class='ph ph-caret-right'></i>";
      self.append(function () {
        return arrowBtn;
      });
      self.find("button").on("click", function (e) {
        e.preventDefault();
        let self = $(this);
        self.toggleClass("dropdown-opened");
        self.parent().toggleClass("expanded");
        self
          .parent()
          .parent()
          .addClass("dropdown-opened")
          .siblings()
          .removeClass("dropdown-opened");
        self.parent().parent().children(".tw-submenu").slideToggle();
      });
    });
  }

  ////////////////////////////////////////////////////
  // 04. offcanvas Menu JS & Accessibility
  let lastFocusedElement = null;

  function getFocusableElements(container) {
    if (!container || !container.length) return [];
    return container
      .find(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      .filter(":visible")
      .toArray();
  }

  function closeOffcanvas() {
    const $offcanvas = $(".tw-offcanvas-2-area");
    if (!$offcanvas.hasClass("opened")) return;

    $offcanvas.removeClass("opened");
    $(".body-overlay").removeClass("opened");
    $(".tw-offcanvas-open-btn").attr("aria-expanded", "false");
    $offcanvas.attr("aria-hidden", "true");

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    } else {
      const openBtn = document.querySelector(".tw-offcanvas-open-btn");
      if (openBtn) openBtn.focus();
    }

    setTimeout(() => {
      $(".tw-text-hover-effect-word").removeClass("animated-text");
    }, 1200);
  }

  function openOffcanvas(triggerEl) {
    lastFocusedElement = triggerEl || document.activeElement;
    const $offcanvas = $(".tw-offcanvas-2-area");

    $offcanvas.addClass("opened");
    $offcanvas.attr("aria-hidden", "false");
    $(".tw-offcanvas-open-btn").attr("aria-expanded", "true");

    setTimeout(() => {
      $(".tw-text-hover-effect-word").addClass("animated-text");
    }, 900);

    setTimeout(() => {
      const closeBtn = $offcanvas.find(".tw-offcanvas-2-close-btn:visible").first();
      if (closeBtn.length) {
        closeBtn.trigger("focus");
      } else {
        const focusables = getFocusableElements($offcanvas);
        if (focusables.length) {
          focusables[0].focus();
        }
      }
    }, 50);
  }

  $(".tw-offcanvas-open-btn").on("click", function () {
    openOffcanvas(this);
  });

  ////////////////////////////////////////////////////
  // 05. offcanvas two Menu JS
  $(".tw-offcanvas-2-close-btn").on("click", function () {
    closeOffcanvas();
  });

  $(document).on("click", ".tw-main-menu-mobile a", function () {
    closeOffcanvas();
  });

  $(document).on("keydown", function (e) {
    const $offcanvas = $(".tw-offcanvas-2-area");
    if (!$offcanvas.hasClass("opened")) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeOffcanvas();
      return;
    }

    if (e.key === "Tab") {
      const focusables = getFocusableElements($offcanvas);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      if (focusables.length === 1) {
        e.preventDefault();
        focusables[0].focus();
        return;
      }

      const firstElement = focusables[0];
      const lastElement = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement || !$offcanvas[0].contains(document.activeElement)) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement || !$offcanvas[0].contains(document.activeElement)) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  });

  ////////////////////////////////////////////////////
  // 06. Sidebar Js
  $(".tw-menu-bar").on("click", function () {
    $(".twoffcanvas").addClass("opened");
    $(".body-overlay").addClass("apply");
  });
  $(".close-btn").on("click", function () {
    $(".twoffcanvas").removeClass("opened");
    $(".body-overlay").removeClass("apply");
  });
  $(".body-overlay").on("click", function () {
    $(".twoffcanvas").removeClass("opened");
    $(".body-overlay").removeClass("apply");
  });

  ////////////////////////////////////////////////////
  // 07. AOS Js (Respects prefers-reduced-motion)
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReducedMotion && typeof AOS !== "undefined") {
    AOS.init({
      once: false,
      offset: 0,
      anchorPlacement: "top-bottom",
    });
  } else if (typeof AOS !== "undefined") {
    AOS.init({ disable: true });
  }

  // 08. Backtotop Js
  function back_to_top() {
    var btn = $("#back_to_top");
    var btn_wrapper = $(".back-to-top-wrapper");
    $(window).on("scroll", function () {
      if ($(this).scrollTop() > 300) {
        btn_wrapper.addClass("back-to-top-btn-show");
      } else {
        btn_wrapper.removeClass("back-to-top-btn-show");
      }
    });

    btn.on("click", function (e) {
      e.preventDefault();
      $("html, body").animate({ scrollTop: 0 }, 300);
    });
  }
  back_to_top();

  ////////////////////////////////////////////////////
  // 09. Magnific Popup Js
  if ($.fn && $.fn.magnificPopup && $(".open-popup").length) {
    $(".open-popup").magnificPopup({
      type: "iframe",
      removalDelay: 300,
      mainClass: "mfp-fade",
    });
  }

  ////////////////////////////////////////////////////
  // 10. Counter Animation Js
  if (typeof PureCounter !== "undefined") {
    try {
      new PureCounter({
        selector: ".purecounter",
        duration: 2,
        delay: 10,
        once: true,
      });
    } catch (e) {}
  }

  const counterElements = document.querySelectorAll(".purecounter");
  if (counterElements.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const targetVal = parseInt(el.getAttribute("data-purecounter-end"), 10);
            if (!isNaN(targetVal)) {
              const duration = 2000;
              let startTimestamp = null;
              const animateCount = (timestamp) => {
                if (!startTimestamp) startTimestamp = timestamp;
                const progress = Math.min((timestamp - startTimestamp) / duration, 1);
                const currentVal = Math.floor(progress * targetVal);
                el.textContent = currentVal;
                if (progress < 1) {
                  window.requestAnimationFrame(animateCount);
                } else {
                  el.textContent = targetVal;
                }
              };
              window.requestAnimationFrame(animateCount);
            }
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.3 }
    );
    counterElements.forEach((el) => counterObserver.observe(el));
  }

  ////////////////////////////////////////////////////
  // 11. Feature Widget Animation Js
  function service_animation() {
    var widget = $(".feature-widget");
    if (!widget.length) return;
    var active_bg = widget.find(".active-bg");
    var element = widget.find(".current");
    widget.find(".feature-2-item").on("mouseenter", function () {
      var e = $(this);
      activeService(active_bg, e);
    });
    widget.on("mouseleave", function () {
      element = widget.find(".current");
      activeService(active_bg, element);
      element.closest(".feature-2-item").siblings().removeClass("mleave");
    });
    activeService(active_bg, element);
  }
  service_animation();
  function activeService(active_bg, e) {
    if (!e || !e.length || !active_bg.length) {
      return false;
    }
    var topOff = e.offset().top;
    var height = e.outerHeight();
    var menuTop = $(".feature-widget").offset().top;
    e.closest(".feature-2-item").removeClass("mleave");
    e.closest(".feature-2-item").siblings().addClass("mleave");
    active_bg.css({ top: topOff - menuTop + "px", height: height + "px" });
  }
  $(".feature-widget .feature-2-item").on("click", function () {
    $(".feature-widget .feature-2-item").removeClass("current");
    $(this).addClass("current");
  });

  ////////////////////////////////////////////////////
  // 12. Service Two Images Hover Animation Js
  if ($(".service-two-list-wrap .service-two-list-item").length) {
    $(".service-two-list-wrap .service-two-list-item").on(
      "mouseenter",
      function () {
        $("#service-two-thumb").removeClass().addClass($(this).attr("rel"));
        $(this).addClass("active").siblings().removeClass("active");
      },
    );
  }

  ////////////////////////////////////////////////////
  // 13. Bg Image For Attribute  Js
  $(".bg-img").each(function () {
    var img = $(this).data("background-image");
    if (img) {
      $(this).css("background-image", "url('" + img + "')");
    }
  });

  ////////////////////////////////////////////////////
  // 14. Mouse active Js
  $(document).ready(function () {
    $(".service-ip-wrapper").on("mouseenter", function () {
      $(this).addClass("active").siblings().removeClass("active");
      $(this)
        .parent()
        .siblings()
        .find(".service-ip-wrapper")
        .removeClass("active");
    });
  });

  $(document).ready(function () {
    function initRipples() {
      if (!$(".ripple-image").length) return;
      $(".ripple-image").each(function () {
        var $container = $(this);
        var $img = $container.find("img").first();

        if ($img.length === 0) return;

        var img = new Image();
        img.src = $img.attr("src");

        img.onload = function () {
          var imgURL = img.src;

          $container.css({
            "background-image": "url(" + imgURL + ")",
            "background-size": "cover",
            "background-position": "center center",
          });

          // init ripples plugin
          if (typeof $container.ripples === "function") {
            $container.ripples({
              resolution: 400,
              perturbance: 0.03,
              imageUrl: imgURL,
            });
          }

          $img.hide();
        };
      });
    }

    initRipples();
  });

  ////////////////////////////////////////////////////
  // 15. Contact Form Formspree Async Submission (TASK 2 & 13)
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const submitBtn = contactForm.querySelector("button[type='submit']");
      const originalText = submitBtn ? submitBtn.innerHTML : "submit message";
      const toastContainer = document.getElementById("toast-container");

      function showToast(message, type) {
        if (!toastContainer) return alert(message);
        const toast = document.createElement("div");
        toast.className = `toast-message ${type} tw-p-4 tw-rounded-md tw-mb-2 text-white fw-bold`;
        toast.style.backgroundColor = type === "success" ? "#10B981" : "#EF4444";
        toast.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = "Sending... <span class='tw-hover-btn-circle-dot bg-white'></span>";
      }

      const formData = new FormData(contactForm);

      try {
        const response = await fetch(contactForm.action, {
          method: "POST",
          body: formData,
          headers: {
            Accept: "application/json",
          },
        });

        if (response.ok) {
          showToast("Thank you! Your message has been sent successfully.", "success");
          contactForm.reset();
        } else {
          const data = await response.json();
          if (Object.hasOwn(data, "errors")) {
            showToast(data["errors"].map((error) => error["message"]).join(", "), "error");
          } else {
            showToast("Oops! There was a problem submitting your form.", "error");
          }
        }
      } catch (error) {
        showToast("Network error. Please check your connection and try again.", "error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      }
    });
  }
})(jQuery);
