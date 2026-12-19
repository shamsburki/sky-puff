(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Clean scrolled header surface separation
  const header = document.querySelector(".site-header:not(.is-solid)");
  if (header) {
    const syncHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 28);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  // 2. Subtle pointer parallax on the living ink-wash hero
  const hero = document.querySelector(".hero");
  if (hero && !prefersReducedMotion) {
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const applyParallax = () => {
      rafId = 0;
      hero.style.setProperty("--px-far", `${(targetX * -10).toFixed(1)}px`);
      hero.style.setProperty("--py-far", `${(targetY * -6).toFixed(1)}px`);
      hero.style.setProperty("--px-mid", `${(targetX * -16).toFixed(1)}px`);
      hero.style.setProperty("--py-mid", `${(targetY * -12).toFixed(1)}px`);
      hero.style.setProperty("--px-near", `${(targetX * -24).toFixed(1)}px`);
      hero.style.setProperty("--py-near", `${(targetY * -14).toFixed(1)}px`);
      hero.style.setProperty("--px-bird", `${(targetX * 16).toFixed(1)}px`);
      hero.style.setProperty("--py-bird", `${(targetY * 11).toFixed(1)}px`);
    };

    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!rafId) rafId = window.requestAnimationFrame(applyParallax);
    });

    hero.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = window.requestAnimationFrame(applyParallax);
    });
  }

  // 3. Interactive Dawn / Dusk / Lantern Night valley switcher
  const moodSection = document.querySelector(".atmosphere-section");
  const moodHeading = document.getElementById("mood-heading");
  const moodCopy = document.getElementById("mood-copy");
  const moodRadios = document.querySelectorAll('input[name="valley-mood"]');
  const moodShots = document.querySelectorAll(".stage-shot");

  const MOOD_CONTENT = {
    dawn: {
      title: "Morning mist and golden dawn",
      copy: "Volumetric sunbeams cut behind karst cliffs and waterfalls while your swallow threads bamboo shrine gates over a bright mirror river.",
    },
    dusk: {
      title: "Amber dusk and Spirit Fever",
      copy: "Chain golden center rings, river skims, dragonflies, and spirit pearls to gild the valley in warm amber mist and surge your score.",
    },
    night: {
      title: "Moonlit valley and glowing paper lanterns",
      copy: "Real-time 2D normal-mapped lantern light sweeps across upright temple brackets, braided silk tassels, and refractive water reflections.",
    },
  };

  moodRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      if (!radio.checked || !moodSection) return;
      const mood = radio.value;
      moodSection.dataset.mood = mood;
      moodShots.forEach((shot) => {
        shot.classList.toggle("is-active", shot.dataset.mood === mood);
      });
      if (MOOD_CONTENT[mood] && moodHeading && moodCopy) {
        moodHeading.textContent = MOOD_CONTENT[mood].title;
        moodCopy.textContent = MOOD_CONTENT[mood].copy;
      }
    });
  });

  // 4. Interactive Four Ways to Fly / Feature explorer
  const modeTabs = document.querySelectorAll(".mode-tab");
  const modeShots = document.querySelectorAll(".mode-shot");
  const modeCaption = document.getElementById("mode-caption");

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.mode;
      modeTabs.forEach((btn) => {
        btn.setAttribute("aria-selected", btn === tab ? "true" : "false");
      });
      modeShots.forEach((img) => {
        img.classList.toggle("is-active", img.dataset.mode === target);
      });
      if (modeCaption && tab.dataset.caption) {
        modeCaption.textContent = tab.dataset.caption;
      }
    });
  });

  // 5. Real original D-pentatonic soundtrack player
  const audioEl = document.getElementById("valley-audio");
  const playBtn = document.getElementById("audio-toggle");
  const scrubber = document.getElementById("audio-scrubber");
  const currentTimeEl = document.getElementById("audio-current");
  const durationEl = document.getElementById("audio-duration");

  const formatTime = (secs) => {
    if (!Number.isFinite(secs) || secs < 0) return "0:00";
    const whole = Math.floor(secs);
    const m = Math.floor(whole / 60);
    const s = String(whole % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  if (audioEl && playBtn && scrubber && currentTimeEl && durationEl) {
    const playIcon = playBtn.querySelector(".icon-play");
    const pauseIcon = playBtn.querySelector(".icon-pause");

    const syncPlayIcon = (playing) => {
      playBtn.setAttribute("aria-label", playing ? "Pause valley soundtrack" : "Play valley soundtrack");
      if (playIcon && pauseIcon) {
        playIcon.style.display = playing ? "none" : "block";
        pauseIcon.style.display = playing ? "block" : "none";
      }
    };

    audioEl.addEventListener("loadedmetadata", () => {
      durationEl.textContent = formatTime(audioEl.duration);
    });

    audioEl.addEventListener("timeupdate", () => {
      if (!audioEl.duration) return;
      scrubber.value = String((audioEl.currentTime / audioEl.duration) * 100);
      currentTimeEl.textContent = formatTime(audioEl.currentTime);
    });

    audioEl.addEventListener("ended", () => syncPlayIcon(false));
    audioEl.addEventListener("pause", () => syncPlayIcon(false));
    audioEl.addEventListener("play", () => syncPlayIcon(true));

    playBtn.addEventListener("click", () => {
      if (audioEl.paused) {
        audioEl.play().catch(() => {});
      } else {
        audioEl.pause();
      }
    });

    scrubber.addEventListener("input", () => {
      if (!audioEl.duration) return;
      audioEl.currentTime = (Number(scrubber.value) / 100) * audioEl.duration;
    });
  }

  // 6. Copy-to-clipboard buttons on Press Kit page
  document.querySelectorAll(".copy-trigger").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.dataset.copyTarget;
      const el = targetId ? document.getElementById(targetId) : null;
      if (!el) return;
      try {
        await navigator.clipboard.writeText(el.textContent.trim());
        const original = btn.textContent;
        btn.textContent = "Copied";
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      } catch {
        // Clipboard permission denied in sandboxed context; leave text selectable.
      }
    });
  });
})();
