const { createApp, computed, ref, watch, nextTick, onMounted, onBeforeUnmount } = window.Vue;

const storageKeys = {
  favorites: "site-hub:favorites",
  recent: "site-hub:recent",
  theme: "site-hub:theme",
  performance: "site-hub:performance"
};

const rawConfig = window.SITE_HUB_CONFIG;
const mountEl = document.getElementById("app");

if (!rawConfig || !Array.isArray(rawConfig.sections)) {
  mountEl.innerHTML = "<p style='padding:24px;font-family:sans-serif'>配置加载失败：请检查 config/sites.config.js</p>";
} else {
  createApp({
    setup() {
      const meta = rawConfig.meta || {};
      const preferences = rawConfig.preferences || {};
      const sections = rawConfig.sections || [];

      const query = ref("");
      const activeSection = ref("all");
      const onlyFavorites = ref(false);
      const sortRecent = ref(false);
      const favorites = ref(readArray(storageKeys.favorites));
      const recentVisits = ref(readRecent(storageKeys.recent));
      const theme = ref(readTheme(storageKeys.theme));
      const performanceMode = ref(readPerformanceMode(storageKeys.performance, preferences.performanceMode));

      let stopParticles = () => {};
      const baseEnableParticles = preferences.enableParticles === true;
      const baseEnableBackgroundMotion = preferences.enableBackgroundMotion === true;
      const baseEnableCardTilt = preferences.enableCardTilt === true;

      const allSites = computed(() => flattenSites(sections));
      const openInNewTab = computed(() => preferences.openInNewTab !== false);
      const recentKeep = computed(() => Number.isInteger(preferences.showRecentCount) ? preferences.showRecentCount : 8);
      const themeName = computed(() => theme.value === "nightfall" ? "夜航" : "极光");
      const isEcoMode = computed(() => performanceMode.value === "eco");
      const performanceModeName = computed(() => isEcoMode.value ? "省电" : "标准");
      const particlesEnabled = computed(() => !isEcoMode.value && baseEnableParticles);
      const backgroundMotionEnabled = computed(() => !isEcoMode.value && baseEnableBackgroundMotion);
      const cardTiltEnabled = computed(() => !isEcoMode.value && baseEnableCardTilt);

      const sectionChips = computed(() => {
        const base = [{ id: "all", title: "全部", count: allSites.value.length }];
        const rest = sections.map((section) => ({
          id: section.id,
          title: section.title || "未命名分组",
          count: Array.isArray(section.links) ? section.links.length : 0
        }));
        return base.concat(rest);
      });

      const visibleSites = computed(() => {
        let sites = allSites.value;

        if (activeSection.value !== "all") {
          sites = sites.filter((site) => site.sectionId === activeSection.value);
        }

        if (onlyFavorites.value) {
          sites = sites.filter((site) => favorites.value.includes(site.id));
        }

        if (query.value) {
          const q = query.value.toLowerCase();
          sites = sites.filter((site) => {
            const haystack = [site.name, site.description, site.sectionTitle, ...(site.tags || [])].join(" ").toLowerCase();
            return haystack.includes(q);
          });
        }

        if (!sortRecent.value) {
          return sites;
        }

        const recentOrder = new Map(recentVisits.value.map((item, idx) => [item.id, idx]));
        return [...sites].sort((a, b) => {
          const pa = recentOrder.has(a.id) ? recentOrder.get(a.id) : Number.MAX_SAFE_INTEGER;
          const pb = recentOrder.has(b.id) ? recentOrder.get(b.id) : Number.MAX_SAFE_INTEGER;
          return pa - pb;
        });
      });

      const isFavorite = (siteId) => favorites.value.includes(siteId);

      const toggleFavorite = (siteId) => {
        if (favorites.value.includes(siteId)) {
          favorites.value = favorites.value.filter((id) => id !== siteId);
        } else {
          favorites.value = [...favorites.value, siteId];
        }
        localStorage.setItem(storageKeys.favorites, JSON.stringify(favorites.value));
      };

      const trackRecent = (siteId) => {
        const deduped = recentVisits.value.filter((item) => item && item.id !== siteId);
        recentVisits.value = [{ id: siteId, ts: Date.now() }, ...deduped].slice(0, recentKeep.value);
        localStorage.setItem(storageKeys.recent, JSON.stringify(recentVisits.value));
      };

      const resetFilters = () => {
        query.value = "";
        activeSection.value = "all";
        onlyFavorites.value = false;
        sortRecent.value = false;
      };

      const applyTheme = () => {
        document.documentElement.setAttribute("data-theme", theme.value);
      };

      const toggleTheme = () => {
        theme.value = theme.value === "nightfall" ? "aurora" : "nightfall";
        localStorage.setItem(storageKeys.theme, theme.value);
        applyTheme();
      };

      const applyPerformanceMode = () => {
        document.documentElement.setAttribute("data-performance", performanceMode.value);
      };

      const togglePerformanceMode = () => {
        performanceMode.value = performanceMode.value === "eco" ? "standard" : "eco";
        localStorage.setItem(storageKeys.performance, performanceMode.value);
        applyPerformanceMode();
      };

      const toSoftColor = (color) => {
        const fallback = "rgba(46, 125, 250, 0.18)";
        if (typeof color !== "string") {
          return fallback;
        }

        const pure = color.replace("#", "");
        if (![3, 6].includes(pure.length)) {
          return fallback;
        }

        const normalized = pure.length === 3 ? pure.split("").map((c) => c + c).join("") : pure;
        const value = Number.parseInt(normalized, 16);
        if (Number.isNaN(value)) {
          return fallback;
        }

        const r = (value >> 16) & 255;
        const g = (value >> 8) & 255;
        const b = value & 255;
        return `rgba(${r}, ${g}, ${b}, 0.2)`;
      };

      const onCardMove = (event) => {
        if (!cardTiltEnabled.value) {
          return;
        }
        const card = event.currentTarget;
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;

        const rx = (0.5 - py) * 8;
        const ry = (px - 0.5) * 8;

        card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        card.style.setProperty("--lift", "-6px");
      };

      const onCardLeave = (event) => {
        if (!cardTiltEnabled.value) {
          return;
        }
        const card = event.currentTarget;
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--lift", "0px");
      };

      const syncParticles = async () => {
        stopParticles();
        stopParticles = () => {};
        if (!particlesEnabled.value) {
          return;
        }
        await nextTick();
        stopParticles = initParticles(document.getElementById("particleCanvas"));
      };

      watch(particlesEnabled, () => {
        syncParticles();
      });

      onMounted(() => {
        applyTheme();
        applyPerformanceMode();
        document.title = meta.title || "站点导航中心";
        syncParticles();
      });

      onBeforeUnmount(() => {
        stopParticles();
      });

      return {
        meta,
        sections,
        query,
        activeSection,
        onlyFavorites,
        sortRecent,
        favorites,
        recentVisits,
        openInNewTab,
        allSites,
        sectionChips,
        visibleSites,
        isFavorite,
        toggleFavorite,
        trackRecent,
        resetFilters,
        themeName,
        performanceModeName,
        particlesEnabled,
        backgroundMotionEnabled,
        cardTiltEnabled,
        togglePerformanceMode,
        toggleTheme,
        toSoftColor,
        onCardMove,
        onCardLeave
      };
    }
  }).mount("#app");
}

function flattenSites(sections) {
  return sections.flatMap((section) => {
    const accent = section.accent || "#2f6fed";
    const links = Array.isArray(section.links) ? section.links : [];

    return links.map((link, index) => ({
      id: link.id || `${section.id || "section"}-${index + 1}`,
      name: link.name || "未命名站点",
      url: link.url || "#",
      description: link.description || "",
      icon: link.icon || "",
      tags: Array.isArray(link.tags) ? link.tags : [],
      sectionId: section.id || "unknown",
      sectionTitle: section.title || "未分组",
      sectionAccent: accent
    }));
  });
}

function readArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function readRecent(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.id) : [];
  } catch (error) {
    return [];
  }
}

function readTheme(key) {
  try {
    const value = localStorage.getItem(key);
    return value === "nightfall" ? "nightfall" : "aurora";
  } catch (error) {
    return "aurora";
  }
}

function readPerformanceMode(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    if (value === "eco" || value === "standard") {
      return value;
    }
  } catch (error) {
    return "eco";
  }

  return fallback === "standard" ? "standard" : "eco";
}

function initParticles(canvas) {
  if (!canvas) {
    return () => {};
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return () => {};
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let rafId = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let lastFrame = 0;
  const frameInterval = 1000 / 30;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.floor(window.innerWidth);
    height = Math.floor(window.innerHeight);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.max(20, Math.min(52, Math.floor((width * height) / 36000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      size: Math.random() * 2.1 + 0.4,
      alpha: Math.random() * 0.45 + 0.2
    }));
  };

  const draw = (timestamp = 0) => {
    if (timestamp - lastFrame < frameInterval) {
      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
      return;
    }
    lastFrame = timestamp;

    ctx.clearRect(0, 0, width, height);

    const theme = document.documentElement.getAttribute("data-theme") || "aurora";
    const tone = theme === "nightfall"
      ? { dot: [120, 189, 255], line: [120, 189, 255], lineAlpha: 0.2 }
      : { dot: [36, 123, 238], line: [36, 123, 238], lineAlpha: 0.14 };

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${tone.dot[0]}, ${tone.dot[1]}, ${tone.dot[2]}, ${p.alpha})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 90) {
          const alpha = (1 - dist / 90) * tone.lineAlpha;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${tone.line[0]}, ${tone.line[1]}, ${tone.line[2]}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    if (!reduceMotion) {
      rafId = window.requestAnimationFrame(draw);
    }
  };

  const onResize = () => {
    resize();
    if (reduceMotion) {
      draw();
    }
  };

  resize();
  draw();
  window.addEventListener("resize", onResize);

  return () => {
    window.cancelAnimationFrame(rafId);
    window.removeEventListener("resize", onResize);
  };
}
