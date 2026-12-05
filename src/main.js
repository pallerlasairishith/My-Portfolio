import {
  PROFILE,
  HERO_COMPETENCIES,
  SKILLS,
  ARCHITECTURE_PILLARS,
} from './data/portfolioData.js';
import { PortfolioScene } from './scene/PortfolioScene.js';

const THEME_STORAGE_KEY = 'psr-portfolio-theme';

function getCurrentTheme() {
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'light' ? 'light' : 'dark';
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHeroCompetencies() {
  const grid = document.getElementById('hero-competencies-grid');
  if (!grid) return;

  grid.innerHTML = '';
  HERO_COMPETENCIES.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'glass-panel hero-comp-card tilt-card';
    card.innerHTML = `
      <div class="comp-icon-box accent-${item.accent}" aria-hidden="true">${escapeHtml(item.badge)}</div>
      <div class="hero-comp-copy">
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.subtitle)}</span>
      </div>
    `;
    grid.appendChild(card);
  });
}

function renderSkills(onSelectSkill) {
  const grid = document.getElementById('skills-grid');
  if (!grid) return;

  grid.innerHTML = '';
  SKILLS.forEach((skill) => {
    const card = document.createElement('article');
    card.className = 'glass-panel-glow skill-card tilt-card reveal';
    card.style.setProperty('--skill-accent', skill.accent);
    card.style.setProperty('--target-width', `${skill.progress}%`);
    card.dataset.skillId = skill.id;
    card.dataset.filter = skill.filterKey;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${skill.name}: ${skill.summary}`);

    const tagsHtml = skill.highlights
      .map((item) => `<span class="skill-tag">${item}</span>`)
      .join('');

    card.innerHTML = `
      <div class="skill-card-head">
        <div class="skill-head-left">
          <span class="skill-badge-box">${escapeHtml(skill.codeTag)}</span>
          <div class="skill-title-group">
            <h3>${escapeHtml(skill.name)}</h3>
            <span>${escapeHtml(skill.category)}</span>
          </div>
        </div>
        <span class="skill-pct-pill">${escapeHtml(skill.levelLabel)}</span>
      </div>
      <p class="skill-desc">${escapeHtml(skill.summary)}</p>
      <div class="skill-progress-track" aria-hidden="true">
        <div class="skill-progress-fill"></div>
      </div>
      <div class="skill-tags">${tagsHtml}</div>
    `;

    card.addEventListener('mouseenter', () => onSelectSkill(skill, false));
    card.addEventListener('mouseleave', () => onSelectSkill(null, false));
    card.addEventListener('click', () => onSelectSkill(skill, true));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectSkill(skill, true);
      }
    });

    grid.appendChild(card);
  });
}

function renderPillars() {
  const grid = document.getElementById('pillars-grid');
  if (!grid) return;

  grid.innerHTML = '';
  ARCHITECTURE_PILLARS.forEach((pillar, idx) => {
    const card = document.createElement('article');
    card.className = 'glass-panel-glow showcase-card tilt-card reveal';
    const stackHtml = pillar.stack.map((tech) => `<span>${tech}</span>`).join('');
    const externalAttrs = pillar.external ? 'target="_blank" rel="noopener noreferrer"' : '';

    card.innerHTML = `
      <div class="showcase-corner-glow" aria-hidden="true"></div>
      <div class="showcase-head">
        <div class="showcase-head-left">
          <div class="showcase-icon-box" aria-hidden="true">0${idx + 1}</div>
          <div>
            <span class="showcase-badge">${pillar.badge}</span>
            <h3>${pillar.title}</h3>
          </div>
        </div>
        <span class="status-badge-emerald">
          <span class="status-dot-sm" aria-hidden="true"></span>
          ${pillar.status}
        </span>
      </div>
      <p class="showcase-desc">${pillar.description}</p>
      <div class="showcase-stack">${stackHtml}</div>
      <div class="showcase-actions">
        <a href="${pillar.ctaHref}" ${externalAttrs} class="btn-gradient-primary animate-sheen full-flex">
          <span>${pillar.ctaLabel}</span>
        </a>
        <a
          href="${PROFILE.github}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-square-action"
          title="Open GitHub Repositories"
          aria-label="Open GitHub Repositories"
        >
          GH
        </a>
      </div>
    `;
    grid.appendChild(card);
  });
}

function initTiltCards() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
      const rotateY = (px - 0.5) * 8;
      const rotateX = (0.5 - py) * 8;
      card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(
        2
      )}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

function initReveals() {
  const nodes = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    nodes.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );

  nodes.forEach((el) => observer.observe(el));
}

function initThemeController(scene) {
  const toggleBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    const normalized = theme === 'light' ? 'light' : 'dark';
    const root = document.documentElement;
    root.setAttribute('data-theme', normalized);
    if (normalized === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage failures
    }

    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', normalized === 'light' ? 'true' : 'false');
      toggleBtn.setAttribute(
        'aria-label',
        normalized === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
      );
    }

    if (scene) {
      scene.setTheme(normalized);
    }
  }

  applyTheme(getCurrentTheme());

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} mode`);
    });
  }
}

function initSkillInteractions(scene) {
  const readoutText = document.getElementById('readout-text');
  const readoutDot = document.getElementById('readout-dot');
  const filterTabs = document.querySelectorAll('.filter-tab');
  let pinnedSkillId = null;

  function updateReadout(skill) {
    if (!readoutText || !readoutDot) return;
    if (skill) {
      readoutText.textContent = `3D Satellite Focus: ${skill.name} (${skill.category})`;
      readoutDot.style.background = skill.accent;
      readoutDot.style.boxShadow = `0 0 12px ${skill.accent}`;
    } else {
      readoutText.textContent = 'Orbiting all 8 3D skill satellites';
      readoutDot.style.background = 'var(--sky-accent)';
      readoutDot.style.boxShadow = '0 0 10px var(--sky-accent)';
    }
  }

  function handleSkillFocus(skill, isClick) {
    if (isClick && skill) {
      pinnedSkillId = pinnedSkillId === skill.id ? null : skill.id;
    }

    const activeId = skill ? skill.id : pinnedSkillId;
    const activeSkill = SKILLS.find((s) => s.id === activeId) || null;

    document.querySelectorAll('.skill-card').forEach((el) => {
      el.classList.toggle('is-focused', el.dataset.skillId === activeId);
    });

    if (scene) {
      scene.focusSkill(activeId);
    }
    updateReadout(activeSkill);
  }

  renderSkills(handleSkillFocus);

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter || 'all';
      filterTabs.forEach((b) => b.classList.toggle('active', b === tab));

      document.querySelectorAll('.skill-card').forEach((card) => {
        const match = filter === 'all' || card.dataset.filter === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });
}

function initCopyButtons() {
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied "${text}" to clipboard`);
      } catch {
        showToast(`Value: ${text}`);
      }
    });
  });
}

function initComposer() {
  const form = document.getElementById('message-composer');
  const waBtn = document.getElementById('send-whatsapp-msg');
  if (!form) return;

  function readFields() {
    const name = form.elements.name.value.trim();
    const subject = form.elements.subject.value.trim();
    const message = form.elements.message.value.trim();
    return { name, subject, message };
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { name, subject, message } = readFields();
    if (!name || !subject || !message) {
      showToast('Please complete all message fields.');
      return;
    }
    const body = `Hi ${PROFILE.name},\n\n${message}\n\nBest regards,\n${name}`;
    const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    showToast('Opening your email client...');
  });

  if (waBtn) {
    waBtn.addEventListener('click', () => {
      const { name, subject, message } = readFields();
      const text =
        name || subject || message
          ? `Hi ${PROFILE.name}, I'm ${name || 'a visitor'}.\nSubject: ${
              subject || 'Portfolio Inquiry'
            }\n${message || 'Would like to connect with you.'}`
          : `Hi ${PROFILE.name}, I visited your 3D portfolio and would like to connect.`;
      const waUrl = `https://wa.me/91${PROFILE.phoneDisplay}?text=${encodeURIComponent(
        text
      )}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp chat...');
    });
  }
}

function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (!btn || !drawer) return;

  btn.addEventListener('click', () => {
    const isHidden = drawer.hasAttribute('hidden');
    if (isHidden) {
      drawer.removeAttribute('hidden');
      btn.setAttribute('aria-expanded', 'true');
    } else {
      drawer.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

function initScrollSync(scene) {
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section || ''))
    .filter(Boolean);

  const update = () => {
    if (scene) {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scene.setScrollProgress(window.scrollY / maxScroll);
    }

    const scrollAnchor = window.scrollY + 180;
    let activeId = sections[0]?.id || 'home';
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollAnchor) {
        activeId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === activeId);
    });
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
}

function bootstrap() {
  const canvas = document.getElementById('bg-canvas');
  let scene = null;

  if (canvas) {
    try {
      scene = new PortfolioScene(canvas, SKILLS, getCurrentTheme());
    } catch (err) {
      console.warn('WebGL 3D scene fallback active:', err);
    }
  }

  renderHeroCompetencies();
  renderPillars();
  initSkillInteractions(scene);
  initThemeController(scene);
  initTiltCards();
  initReveals();
  initCopyButtons();
  initComposer();
  initMobileMenu();
  initScrollSync(scene);
}

bootstrap();
