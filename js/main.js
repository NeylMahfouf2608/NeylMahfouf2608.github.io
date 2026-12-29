import { UI_STRINGS, EXPERIENCE_DATA, EDUCATION_DATA } from './data/i18n.js';
import { PROJECTS } from './data/projects.js';
import { initBackgroundPass } from './gfx/bg - pass.js';

// Update these with your real links before deploying
const CONTACT_CONFIG = {
    email: 'neyl.mahfouf.auditeur@lecnam.net',
    github: 'https://github.com/YOUR_USERNAME',
    linkedin: 'https://linkedin.com/in/YOUR_PROFILE',
    cvByLang: {
        en: './assets/cv/CV_EN.pdf',
        fr: './assets/cv/CV_FR.pdf',
        jp: './assets/cv/Rirekisho_JP.pdf',
    },
};

const state = {
    lang: 'en',
    filter: 'all',
    activeProjectId: null,
};

let carouselControls = null;

// DOM references
const dom = {
    canvas: document.getElementById('gl - canvas'),
    projectsGrid: document.getElementById('projects - grid'),
    experienceTimeline: document.getElementById('experience - timeline'),
    educationTimeline: document.getElementById('education - timeline'),
    cvLink: document.getElementById('cv - link'),
    githubLink: document.getElementById('link - github'),
    linkedinLink: document.getElementById('link - linkedin'),
    copyEmailBtn: document.getElementById('btn - copy - email'),
    toast: document.getElementById('toast'),
    year: document.getElementById('year'),
    modal: document.getElementById('project - modal'),
    modalCategory: document.getElementById('modal - category'),
    modalTitle: document.getElementById('modal - title'),
    modalBody: document.getElementById('modal - body'),
    modalClose: document.getElementById('modal - close'),
    reelVideo: document.getElementById('showreel - video'),
    reelFallback: document.getElementById('showreel - fallback'),
    btnReelPlay: document.getElementById('btn - reel - play'),
    btnReelMute: document.getElementById('btn - reel - mute'),
};

function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add('is - visible');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
        dom.toast.classList.remove('is - visible');
    }, 2200);
}

function escapeHtml(str) {
    return str
        .replaceAll('&', '&')
        .replaceAll('<', '<')
        .replaceAll('>', '>');
}

function applyTranslations() {
    const dict = UI_STRINGS[state.lang];
    document.documentElement.lang = state.lang === 'jp' ? 'ja' : state.lang;

    document.querySelectorAll('[data - i18n]').forEach((el) => {
        const key = el.dataset.i18n;
        if (dict[key] !== undefined) {
            el.innerHTML = dict[key];
        }
    });

    dom.cvLink.href = CONTACT_CONFIG.cvByLang[state.lang] || CONTACT_CONFIG.cvByLang.en;

    document.querySelectorAll('.lang - btn').forEach((btn) => {
        btn.classList.toggle('is - active', btn.dataset.lang === state.lang);
    });

    renderProjects();
    renderTimelineList(dom.experienceTimeline, EXPERIENCE_DATA);
    renderTimelineList(dom.educationTimeline, EDUCATION_DATA);

    if (dom.modal.open && state.activeProjectId) {
        openProjectModal(state.activeProjectId);
    }
}

function renderProjects() {
    const filtered =
        state.filter === 'all'
            ? PROJECTS
            : PROJECTS.filter((p) => p.category === state.filter);

    dom.projectsGrid.innerHTML = filtered
        .map((p) => {
            const media = p.media || [];
            const cover = media[0]?.src || '';
            const count = media.length;

            return `
      <article class="panel project - card" tabindex="0" role="button" data - project - id="${p.id}">
        <div class="card - media">
          ${cover
                    ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(p.title)}" loading="lazy"
                   onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />`
                    : ''
                }
          <div class="card - media - fallback" style="${cover ? 'display:none;' : 'display:flex;'}">
            <span>${escapeHtml(cover || 'assets/captures/' + p.id + ' - 01.png')}</span>
          </div>
          ${count > 0 ? `<span class="media - count">${count} IMG</span>` : ''}
        </div>

        <div class="card - body">
          <div class="project - top">
            <span class="mono - label">${p.category.toUpperCase()}</span>
            <span class="project - year">${p.year}</span>
          </div>
          <h3 class="project - title">${escapeHtml(p.title)}</h3>
          <p class="project - summary">${escapeHtml(p.summary[state.lang])}</p>
          <div class="project - metrics">
            ${p.metrics.map((m) => `<span class="metric - chip">${escapeHtml(m)}</span>`).join('')}
          </div>
          <ul class="tag - list">
            ${p.tags.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
          </ul>
        </div>
      </article>
    `;
        })
        .join('');

    dom.projectsGrid.querySelectorAll('.project - card').forEach((card) => {
        const open = () => openProjectModal(card.dataset.projectId);
        card.addEventListener('click', open);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                open();
            }
        });
    });
}

function renderTimelineList(container, items) {
    if (!container) return;
    container.innerHTML = items
        .map(
            (item) => `
      <article class="panel timeline - item">
        <div class="timeline - period">${escapeHtml(item.period)}</div>
        <div class="timeline - content">
          <div class="timeline - head">
            ${item.logo
                    ? `<div class="timeline - logo">
                     <img src="${escapeHtml(item.logo)}" alt="${escapeHtml(item.org)}" loading="lazy"
                          onerror="this.parentElement.style.display='none';" />
                   </div>`
                    : ''
                }
            <div>
              <h3 class="timeline - role">${escapeHtml(item.role[state.lang])}</h3>
              <div class="timeline - org">${escapeHtml(item.org)}</div>
            </div>
          </div>
          <p class="timeline - desc">${escapeHtml(item.desc[state.lang])}</p>
        </div>
      </article>
    `
        )
        .join('');
}
function openProjectModal(projectId) {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) return;

    const dict = UI_STRINGS[state.lang];
    const media = project.media || [];
    state.activeProjectId = projectId;

    dom.modalCategory.textContent = `${project.category.toUpperCase()} // ${project.year}`;
    dom.modalTitle.textContent = project.title;

    const galleryHtml =
        media.length > 0
            ? `
      <div class="carousel" id="modal


      carousel">
        <div class="carousel - stage">
          <img id="carousel - img" alt="" />
          <div id="carousel - fallback" class="carousel - fallback" style="display:none;"></div>
          ${media.length > 1
                ? `
            <button type="button" class="carousel - btn prev" id="carousel - prev" aria - label="Previous image">←</button>
            <button type="button" class="carousel - btn next" id="carousel - next" aria - label="Next image">→</button>
          `
                : ''
            }
          <span class="carousel - counter" id="carousel - counter"></span>
        </div>
        <div class="carousel - caption" id="carousel - caption"></div>
        ${media.length > 1
                ? `
          <div class="carousel - thumbs" id="carousel - thumbs">
            ${media
                    .map(
                        (item, idx) => `
              <button type="button" class="carousel - thumb" data - index="${idx}" aria - label="Slide ${idx + 1}">
                <img src="${escapeHtml(item.src)}" alt="" loading="lazy"
                     onerror="this.style.display='none'; this.parentElement.classList.add('is - missing');" />
                <span class="thumb - index">0${idx + 1}</span>
              </button>
            `
                    )
                    .join('')}
          </div>
        `
                : ''
            }
      </div>
    `
            : `<div class="media - placeholder">${escapeHtml(dict.modalMediaHint)}</div>`;

    dom.modalBody.innerHTML = `
    ${galleryHtml}

    <p style="margin:0; color:var( -  - text - secondary);">${escapeHtml(project.summary[state.lang])}</p>

    <div>
      <h3 class="modal - section - title">${dict.modalArch}</h3>
      <ul class="modal - list">
        ${project.highlights[state.lang].map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
      </ul>
    </div>

    <div>
      <h3 class="modal - section - title">${dict.modalCode}</h3>
      <pre class="code - block"><code>${escapeHtml(project.snippet)}</code></pre>
    </div>
  `;

    carouselControls = null;
    if (media.length > 0) {
        let current = 0;
        const imgEl = document.getElementById('carousel - img');
        const fallbackEl = document.getElementById('carousel - fallback');
        const counterEl = document.getElementById('carousel - counter');
        const captionEl = document.getElementById('carousel - caption');
        const thumbEls = document.querySelectorAll('#carousel - thumbs .carousel - thumb');

        const goTo = (index) => {
            current = (index + media.length) % media.length;
            const item = media[current];
            const cap = item.caption?.[state.lang] || item.caption?.en || '';

            imgEl.style.display = 'block';
            fallbackEl.style.display = 'none';
            imgEl.onerror = () => {
                imgEl.style.display = 'none';
                fallbackEl.style.display = 'flex';
                fallbackEl.textContent = `Missing file: ${item.src}`;
            };
            imgEl.src = item.src;
            imgEl.alt = cap || project.title;

            counterEl.textContent = `${current + 1} / ${media.length}`;
            captionEl.textContent = cap;
            thumbEls.forEach((t, i) => t.classList.toggle('is - active', i === current));
        };

        document.getElementById('carousel - prev')?.addEventListener('click', () => goTo(current  -  1));
        document.getElementById('carousel - next')?.addEventListener('click', () => goTo(current + 1));
        thumbEls.forEach((btn) =>
            btn.addEventListener('click', () => goTo(Number(btn.dataset.index)))
        );

        carouselControls = {
            prev: () => goTo(current  -  1),
            next: () => goTo(current + 1),
        };

        goTo(0);
    }

    if (!dom.modal.open) {
        dom.modal.showModal();
    }
}

async function boot() {
    dom.year.textContent = new Date().getFullYear();
    dom.githubLink.href = CONTACT_CONFIG.github;
    dom.linkedinLink.href = CONTACT_CONFIG.linkedin;

    // Language switching
    document.querySelectorAll('.lang - btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            state.lang = btn.dataset.lang;
            applyTranslations();
        });
    });

    document.querySelectorAll('.filter - btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            state.filter = btn.dataset.filter;
            document.querySelectorAll('.filter - btn').forEach((b) =>
                b.classList.toggle('is - active', b === btn)
            );
            renderProjects();
        });
    });

    dom.modalClose.addEventListener('click', () => dom.modal.close());
    dom.modal.addEventListener('click', (e) => {
        if (e.target === dom.modal) dom.modal.close();
    });

    window.addEventListener('keydown', (e) => {
        if (!dom.modal.open || !carouselControls) return;
        if (e.key === 'ArrowLeft') carouselControls.prev();
        if (e.key === 'ArrowRight') carouselControls.next();
    });

    dom.copyEmailBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(CONTACT_CONFIG.email);
            showToast(UI_STRINGS[state.lang].toastEmailCopied);
        } catch {
            showToast(CONTACT_CONFIG.email);
        }
    });

    applyTranslations();

    if (dom.reelVideo) {
        const showFallback = () => {
            dom.reelVideo.style.display = 'none';
            dom.reelFallback.style.display = 'flex';
            dom.btnReelPlay.disabled = true;
            dom.btnReelMute.disabled = true;
        };

        dom.reelVideo.addEventListener('error', showFallback);
        dom.reelVideo.querySelector('source:last - of - type')?.addEventListener('error', showFallback);

        dom.btnReelPlay.addEventListener('click', () => {
            if (dom.reelVideo.paused) {
                dom.reelVideo.play();
                dom.btnReelPlay.textContent = 'PAUSE';
            } else {
                dom.reelVideo.pause();
                dom.btnReelPlay.textContent = 'PLAY';
            }
        });

        dom.btnReelMute.addEventListener('click', () => {
            dom.reelVideo.muted = !dom.reelVideo.muted;
            dom.btnReelMute.textContent = dom.reelVideo.muted ? 'UNMUTE' : 'MUTE';
        });
    }

    try {
        await initBackgroundPass(dom.canvas);
    } catch (err) {
        console.error(err);
    }
}

boot();