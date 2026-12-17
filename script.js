const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
const biomeButtons = document.querySelectorAll('[data-biome]');
const toggleBtn = document.getElementById('toggle-particles');
const viewTriggers = document.querySelectorAll('[data-view]');
const views = document.querySelectorAll('.view-screen');
const navLinks = document.querySelectorAll('.nav-link');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);
let particlesEnabled = localStorage.getItem('mc-particles') !== 'off';
let currentBiome = localStorage.getItem('mc-mod-biome') || 'deepdark';

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

// Instant View Switcher (Works inside Preview & Live Hosting)
function openView(viewName) {
  views.forEach((v) => {
    v.classList.toggle('active-view', v.id === 'view-' + viewName);
  });
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.dataset.view === viewName);
  });
}

viewTriggers.forEach((trigger) => {
  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    openView(trigger.dataset.view);
  });
});

// Home Search Bar -> Opens Mods View & Filters Immediately
const homeSearchForm = document.getElementById('home-search-form');
const homeSearchInput = document.getElementById('home-search-input');
const modFilter = document.getElementById('mod-filter');
const modCards = document.querySelectorAll('#mods-list .glass-card');

function filterMods(query) {
  const term = query.toLowerCase().trim();
  modCards.forEach((card) => {
    const tags = (card.dataset.tags || '') + ' ' + card.textContent.toLowerCase();
    card.style.display = tags.includes(term) ? 'flex' : 'none';
  });
}

if (homeSearchForm) {
  homeSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = homeSearchInput.value;
    openView('mods');
    if (modFilter) {
      modFilter.value = query;
      filterMods(query);
    }
  });
}

if (modFilter) {
  modFilter.addEventListener('input', (e) => filterMods(e.target.value));
}

// Biome Configurations
const biomeConfigs = {
  deepdark: {
    colors: ['#ffffff', '#67e8f9', '#22d3ee', '#a5f3fc'],
    ambientCount: 80,
    vy: () => -0.15 - Math.random() * 0.35,
    vx: () => (Math.random() - 0.5) * 0.3
  },
  overworld: {
    colors: ['#ffffff', '#bef264', '#4ade80', '#fef08a'],
    ambientCount: 70,
    vy: () => -0.2 - Math.random() * 0.4,
    vx: () => (Math.random() - 0.5) * 0.4
  },
  end: {
    colors: ['#ffffff', '#e879f9', '#c084fc', '#f5d0fe'],
    ambientCount: 85,
    vy: () => (Math.random() - 0.5) * 0.75,
    vx: () => (Math.random() - 0.5) * 0.75
  },
  nether: {
    colors: ['#ffffff', '#fb923c', '#facc15', '#f87171'],
    ambientCount: 90,
    vy: () => -0.6 - Math.random() * 1.1,
    vx: () => (Math.random() - 0.5) * 0.7
  },
  trial: {
    colors: ['#ffffff', '#fb923c', '#34d399', '#fde047'],
    ambientCount: 75,
    vy: () => -0.35 - Math.random() * 0.6,
    vx: () => (Math.random() - 0.5) * 0.5
  },
  mineshaft: {
    colors: ['#ffffff', '#e7e5e4', '#facc15', '#a8a29e'],
    ambientCount: 70,
    vy: () => 0.15 + Math.random() * 0.35,
    vx: () => (Math.random() - 0.5) * 0.25
  },
  village: {
    colors: ['#ffffff', '#6ee7b7', '#fde047', '#a7f3d0'],
    ambientCount: 65,
    vy: () => -0.25 - Math.random() * 0.4,
    vx: () => (Math.random() - 0.5) * 0.35
  }
};

if (!biomeConfigs[currentBiome]) currentBiome = 'deepdark';
document.documentElement.setAttribute('data-theme', currentBiome);

const ambientParticles = [];
const cursorParticles = [];

function randomColor(biome) {
  const list = biomeConfigs[biome].colors;
  return list[Math.floor(Math.random() * list.length)];
}

function createAmbientParticle(randomY = true) {
  const cfg = biomeConfigs[currentBiome];
  const depth = 0.3 + Math.random() * 0.7;
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : (cfg.vy() < 0 ? height + 10 : -10),
    vx: cfg.vx() * depth,
    vy: cfg.vy() * depth,
    radius: 1 + depth * 1.8,
    depth: depth,
    color: randomColor(currentBiome),
    pulse: Math.random() * Math.PI * 2
  };
}

function initAmbient() {
  ambientParticles.length = 0;
  const count = biomeConfigs[currentBiome].ambientCount;
  for (let i = 0; i < count; i++) {
    ambientParticles.push(createAmbientParticle(true));
  }
}

let lastSpawn = 0;
window.addEventListener('mousemove', (e) => {
  if (!particlesEnabled) return;
  const now = performance.now();
  if (now - lastSpawn < 16) return;
  lastSpawn = now;

  for (let i = 0; i < 4; i++) {
    cursorParticles.push({
      x: e.clientX + (Math.random() - 0.5) * 24,
      y: e.clientY + (Math.random() - 0.5) * 24,
      vx: (Math.random() - 0.5) * 1.4,
      vy: (Math.random() - 0.5) * 1.4 - 0.3,
      radius: 1.5 + Math.random() * 2.2,
      color: randomColor(currentBiome),
      life: 1.0,
      decay: 0.025 + Math.random() * 0.02
    });
  }
});

function animate(time = 0) {
  ctx.clearRect(0, 0, width, height);

  if (particlesEnabled) {
    for (let i = 0; i < ambientParticles.length; i++) {
      const p = ambientParticles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < -12 || p.y > height + 12 || p.x < -12 || p.x > width + 12) {
        ambientParticles[i] = createAmbientParticle(false);
        continue;
      }

      const twinkle = 0.55 + 0.45 * Math.sin(time * 0.0025 + p.pulse);
      ctx.globalAlpha = p.depth * twinkle;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = cursorParticles.length - 1; i >= 0; i--) {
      const cp = cursorParticles[i];
      cp.x += cp.vx;
      cp.y += cp.vy;
      cp.life -= cp.decay;

      if (cp.life <= 0) {
        cursorParticles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = cp.life;
      ctx.fillStyle = cp.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = cp.color;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, cp.radius * cp.life, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  requestAnimationFrame(animate);
}

function setBiome(biome) {
  if (!biomeConfigs[biome]) return;
  currentBiome = biome;
  document.documentElement.setAttribute('data-theme', currentBiome);
  localStorage.setItem('mc-mod-biome', currentBiome);
  biomeButtons.forEach((b) => {
    b.classList.toggle('active', b.dataset.biome === currentBiome);
  });
  initAmbient();
}

biomeButtons.forEach((btn) => {
  btn.addEventListener('click', () => setBiome(btn.dataset.biome));
});

if (toggleBtn) {
  toggleBtn.textContent = particlesEnabled ? 'Particles: ON' : 'Particles: OFF';
  toggleBtn.addEventListener('click', () => {
    particlesEnabled = !particlesEnabled;
    localStorage.setItem('mc-particles', particlesEnabled ? 'on' : 'off');
    toggleBtn.textContent = particlesEnabled ? 'Particles: ON' : 'Particles: OFF';
    if (!particlesEnabled) cursorParticles.length = 0;
  });
}

setBiome(currentBiome);
animate();
