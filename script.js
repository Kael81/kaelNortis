"use strict";

/* =========================================================
   HELPERS
========================================================= */

const qs = (selector, scope = document) =>
  scope.querySelector(selector);

const qsa = (selector, scope = document) =>
  [...scope.querySelectorAll(selector)];

const isDesktopPointer = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  window.innerWidth > 900;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================
   ELEMENTS
========================================================= */

const loader = qs("#loader");

const navbar = qs("#navbar");

const menuToggle = qs("#menuToggle");
const navMenu = qs("#navMenu");
const navLinks = qsa(".nav-link");

const sections = qsa("main section[id]");

const revealElements = qsa(".reveal");

const skillCards = qsa(".skill-card[data-progress]");

const cursorDot = qs(".cursor-dot");
const cursorRing = qs(".cursor-ring");

const hero = qs("#home");
const heroCharacter = qs("#heroCharacter");
const characterVisual = qs(".character-visual");
const characterHud = qs(".character-hud");
const characterAura = qs(".character-aura");
const characterData = qsa(".character-data");

const projectCards = qsa(".project-card");

const videos = qsa("video");

const magneticElements = qsa(".magnetic");

/* =========================================================
   LOADER
========================================================= */

function hideLoader() {
  if (!loader) return;

  window.setTimeout(() => {
    loader.classList.add("is-hidden");

    window.setTimeout(() => {
      loader.style.display = "none";
    }, 750);
  }, 1050);
}

window.addEventListener("load", hideLoader);

window.setTimeout(() => {
  if (loader && !loader.classList.contains("is-hidden")) {
    hideLoader();
  }
}, 2500);

/* =========================================================
   NAVBAR
========================================================= */

function updateNavbar() {
  if (!navbar) return;

  navbar.classList.toggle(
    "is-scrolled",
    window.scrollY > 35
  );
}

window.addEventListener(
  "scroll",
  updateNavbar,
  { passive: true }
);

updateNavbar();

/* =========================================================
   MOBILE MENU
========================================================= */

function setMenuState(open) {
  if (!navMenu || !menuToggle) return;

  navMenu.classList.toggle("is-open", open);

  menuToggle.setAttribute(
    "aria-expanded",
    String(open)
  );

  document.body.classList.toggle(
    "menu-open",
    open
  );

  const icon = qs("i", menuToggle);

  if (icon) {
    icon.className = open
      ? "fa-solid fa-xmark"
      : "fa-solid fa-bars";
  }
}

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const open =
      navMenu.classList.contains("is-open");

    setMenuState(!open);
  });
}

navLinks.forEach(link => {
  link.addEventListener("click", () => {
    setMenuState(false);
  });
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 900) {
    setMenuState(false);
  }
});

/* =========================================================
   ACTIVE NAVIGATION
========================================================= */

function updateActiveNavigation() {
  if (!sections.length) return;

  const offset =
    window.scrollY + window.innerHeight * 0.32;

  let currentId = "home";

  sections.forEach(section => {
    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;

    if (
      offset >= top &&
      offset < bottom
    ) {
      currentId = section.id;
    }
  });

  navLinks.forEach(link => {
    const href =
      link.getAttribute("href");

    link.classList.toggle(
      "active",
      href === `#${currentId}`
    );
  });
}

window.addEventListener(
  "scroll",
  updateActiveNavigation,
  { passive: true }
);

window.addEventListener(
  "resize",
  updateActiveNavigation
);

updateActiveNavigation();

/* =========================================================
   SMOOTH INTERNAL LINKS
========================================================= */

qsa('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", event => {
    const href =
      anchor.getAttribute("href");

    if (
      !href ||
      href === "#"
    ) {
      return;
    }

    let target = null;

    try {
      target = qs(href);
    } catch {
      return;
    }

    if (!target) return;

    event.preventDefault();

    const navbarHeight =
      navbar?.offsetHeight || 0;

    const targetTop =
      target.getBoundingClientRect().top +
      window.scrollY -
      navbarHeight +
      2;

    window.scrollTo({
      top: targetTop,
      behavior:
        prefersReducedMotion()
          ? "auto"
          : "smooth"
    });
  });
});

/* =========================================================
   SCROLL REVEAL
========================================================= */

if (
  revealElements.length &&
  "IntersectionObserver" in window
) {
  const revealObserver =
    new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add(
            "is-visible"
          );

          revealObserver.unobserve(
            entry.target
          );
        });
      },
      {
        threshold: 0.12,
        rootMargin:
          "0px 0px -40px 0px"
      }
    );

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach(element => {
    element.classList.add("is-visible");
  });
}

/* =========================================================
   SKILL PROGRESS
========================================================= */

function animateSkillCard(card) {
  if (!card) return;

  const progress =
    Number(card.dataset.progress);

  const bar =
    qs(".skill-progress span", card);

  if (
    !bar ||
    Number.isNaN(progress)
  ) {
    return;
  }

  const safeProgress =
    Math.max(
      0,
      Math.min(100, progress)
    );

  bar.style.width =
    `${safeProgress}%`;
}

if (
  skillCards.length &&
  "IntersectionObserver" in window
) {
  const skillObserver =
    new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          animateSkillCard(
            entry.target
          );

          skillObserver.unobserve(
            entry.target
          );
        });
      },
      {
        threshold: 0.3
      }
    );

  skillCards.forEach(card => {
    skillObserver.observe(card);
  });
} else {
  skillCards.forEach(animateSkillCard);
}

/* =========================================================
   IMAGE FALLBACK
========================================================= */

function handleProjectImages() {
  const images =
    qsa(".project-image");

  images.forEach(image => {
    const markError = () => {
      image.classList.add(
        "is-error"
      );
    };

    if (
      image.complete &&
      image.naturalWidth === 0
    ) {
      markError();
    }

    image.addEventListener(
      "error",
      markError,
      { once: true }
    );
  });
}

function handleProfileFallback() {
  const profileImage =
    qs(
      ".profile-card__image img[data-fallback]"
    );

  if (!profileImage) return;

  let fallbackUsed = false;

  profileImage.addEventListener(
    "error",
    () => {
      if (fallbackUsed) return;

      fallbackUsed = true;

      const fallback =
        profileImage.dataset.fallback;

      if (fallback) {
        profileImage.src = fallback;
      }
    }
  );
}

handleProjectImages();
handleProfileFallback();

/* =========================================================
   VIDEO AUTOPLAY
========================================================= */

videos.forEach(video => {
  video.muted = true;

  const playVideo = () => {
    const playPromise =
      video.play();

    if (
      playPromise &&
      typeof playPromise.catch ===
        "function"
    ) {
      playPromise.catch(() => {});
    }
  };

  if (video.readyState >= 2) {
    playVideo();
  } else {
    video.addEventListener(
      "loadeddata",
      playVideo,
      { once: true }
    );
  }
});

/* =========================================================
   CUSTOM CURSOR
========================================================= */

function setupCustomCursor() {
  if (
    !cursorDot ||
    !cursorRing ||
    !isDesktopPointer() ||
    prefersReducedMotion()
  ) {
    return;
  }

  let pointerX =
    window.innerWidth / 2;

  let pointerY =
    window.innerHeight / 2;

  let ringX = pointerX;
  let ringY = pointerY;

  document.addEventListener(
    "mousemove",
    event => {
      pointerX = event.clientX;
      pointerY = event.clientY;

      cursorDot.style.left =
        `${pointerX}px`;

      cursorDot.style.top =
        `${pointerY}px`;
    }
  );

  const animateCursor = () => {
    ringX +=
      (pointerX - ringX) * 0.16;

    ringY +=
      (pointerY - ringY) * 0.16;

    cursorRing.style.left =
      `${ringX}px`;

    cursorRing.style.top =
      `${ringY}px`;

    requestAnimationFrame(
      animateCursor
    );
  };

  animateCursor();

  const interactiveItems =
    qsa(
      `
      a,
      button,
      .project-card,
      .skill-card,
      .profile-card,
      .character-data
      `
    );

  interactiveItems.forEach(item => {
    item.addEventListener(
      "mouseenter",
      () => {
        cursorRing.classList.add(
          "is-active"
        );
      }
    );

    item.addEventListener(
      "mouseleave",
      () => {
        cursorRing.classList.remove(
          "is-active"
        );
      }
    );
  });
}

setupCustomCursor();

/* =========================================================
   HERO PARALLAX
========================================================= */

function setupHeroParallax() {
  if (
    !hero ||
    !heroCharacter ||
    !characterVisual ||
    !characterHud ||
    !characterAura ||
    !isDesktopPointer() ||
    prefersReducedMotion()
  ) {
    return;
  }

  let targetX = 0;
  let targetY = 0;

  let currentX = 0;
  let currentY = 0;

  const updateTarget =
    event => {
      const rect =
        heroCharacter
          .getBoundingClientRect();

      if (
        rect.width <= 0 ||
        rect.height <= 0
      ) {
        return;
      }

      const localX =
        event.clientX -
        rect.left;

      const localY =
        event.clientY -
        rect.top;

      targetX =
        (
          localX -
          rect.width / 2
        ) /
        (rect.width / 2);

      targetY =
        (
          localY -
          rect.height / 2
        ) /
        (rect.height / 2);

      targetX =
        Math.max(
          -1,
          Math.min(1, targetX)
        );

      targetY =
        Math.max(
          -1,
          Math.min(1, targetY)
        );
    };

  heroCharacter.addEventListener(
    "mousemove",
    updateTarget
  );

  heroCharacter.addEventListener(
    "mouseleave",
    () => {
      targetX = 0;
      targetY = 0;
    }
  );

  const animate = () => {
    currentX +=
      (targetX - currentX) * 0.06;

    currentY +=
      (targetY - currentY) * 0.06;

    const characterX =
      currentX * 14;

    const characterY =
      currentY * 8;

    characterVisual.style.transform =
      `
      translateX(
        calc(-50% + ${characterX}px)
      )
      translateY(${characterY}px)
      rotateY(${currentX * 2.2}deg)
      rotateX(${currentY * -1.2}deg)
      `;

    characterHud.style.transform =
      `
      translate(
        calc(-50% + ${currentX * -6}px),
        calc(-50% + ${currentY * -5}px)
      )
      `;

    characterAura.style.transform =
      `
      translateX(
        calc(-50% + ${currentX * 4}px)
      )
      translateY(${currentY * 3}px)
      `;

    characterData.forEach(
      (item, index) => {
        const strength =
          3 + index * 1.4;

        item.style.transform =
          `
          translate(
            ${currentX * strength}px,
            ${currentY * strength}px
          )
          `;
      }
    );

    requestAnimationFrame(animate);
  };

  animate();
}

setupHeroParallax();

/* =========================================================
   PROJECT TILT
========================================================= */

function setupProjectTilt() {
  if (
    !projectCards.length ||
    !isDesktopPointer() ||
    prefersReducedMotion()
  ) {
    return;
  }

  projectCards.forEach(card => {
    card.addEventListener(
      "mousemove",
      event => {
        const rect =
          card.getBoundingClientRect();

        const normalizedX =
          (
            event.clientX -
            rect.left
          ) /
          rect.width -
          0.5;

        const normalizedY =
          (
            event.clientY -
            rect.top
          ) /
          rect.height -
          0.5;

        const rotateY =
          normalizedX * 2.6;

        const rotateX =
          normalizedY * -2.2;

        card.style.transform =
          `
          perspective(1200px)
          rotateX(${rotateX}deg)
          rotateY(${rotateY}deg)
          translateY(-6px)
          `;
      }
    );

    card.addEventListener(
      "mouseleave",
      () => {
        card.style.transform = "";
      }
    );
  });
}

setupProjectTilt();

/* =========================================================
   MAGNETIC BUTTONS
========================================================= */

function setupMagneticElements() {
  if (
    !magneticElements.length ||
    !isDesktopPointer() ||
    prefersReducedMotion()
  ) {
    return;
  }

  magneticElements.forEach(element => {
    element.addEventListener(
      "mousemove",
      event => {
        const rect =
          element.getBoundingClientRect();

        const x =
          event.clientX -
          rect.left -
          rect.width / 2;

        const y =
          event.clientY -
          rect.top -
          rect.height / 2;

        element.style.transform =
          `
          translate(
            ${x * 0.08}px,
            ${y * 0.08}px
          )
          `;
      }
    );

    element.addEventListener(
      "mouseleave",
      () => {
        element.style.transform = "";
      }
    );
  });
}

setupMagneticElements();

/* =========================================================
   HERO SCROLL DEPTH
========================================================= */

function updateHeroScrollDepth() {
  if (
    !heroCharacter ||
    window.innerWidth <= 900 ||
    prefersReducedMotion()
  ) {
    return;
  }

  const y =
    window.scrollY;

  const max =
    window.innerHeight;

  if (y > max) return;

  const opacity =
    Math.max(
      0,
      1 - y / (max * 1.05)
    );

  heroCharacter.style.opacity =
    String(opacity);

  heroCharacter.style.marginTop =
    `${y * 0.018}px`;
}

window.addEventListener(
  "scroll",
  updateHeroScrollDepth,
  { passive: true }
);

/* =========================================================
   EXTERNAL LINK SECURITY
========================================================= */

qsa('a[target="_blank"]').forEach(link => {
  link.setAttribute(
    "rel",
    "noopener noreferrer"
  );
});

/* =========================================================
   RESIZE RESET
========================================================= */

let resizeTimer = null;

window.addEventListener(
  "resize",
  () => {
    window.clearTimeout(
      resizeTimer
    );

    resizeTimer =
      window.setTimeout(
        () => {
          updateNavbar();
          updateActiveNavigation();

          if (
            window.innerWidth <= 900 &&
            heroCharacter
          ) {
            heroCharacter.style.opacity =
              "";

            heroCharacter.style.marginTop =
              "";

            if (characterVisual) {
              characterVisual.style.transform =
                "";
            }

            if (characterHud) {
              characterHud.style.transform =
                "";
            }

            if (characterAura) {
              characterAura.style.transform =
                "";
            }

            characterData.forEach(
              item => {
                item.style.transform =
                  "";
              }
            );
          }
        },
        180
      );
  }
);

/* =========================================================
   INITIAL STATE
========================================================= */

document.documentElement.classList.add(
  "js-ready"
);

updateNavbar();
updateActiveNavigation();