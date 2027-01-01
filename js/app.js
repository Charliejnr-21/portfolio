/* ============================================================
   ORIVON — Portfolio App
   Orivon — Elijah Sunday, Creative Lead
   Vanilla JS, zero dependencies. Every interaction degrades
   gracefully and honours prefers-reduced-motion.
   ============================================================ */
(function () {
    'use strict';

    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

    const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

    const MAILTO = 'charliejnr38@gmail.com';
    const WHATSAPP = 'https://wa.me/2349025360769';
    const BRAND = 'Orivon';

    const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const clamp = (n, a, b) => Math.min(Math.max(n, a), b);

    /* requestAnimationFrame throttle (scroll handlers) */
    function raf(fn) {
        let queued = false, lastArgs = null;
        return function (...args) {
            lastArgs = args;
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => {
                queued = false;
                fn.apply(this, lastArgs);
            });
        };
    }

    function scrollToId(id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    }

    /* ============ Theme — Orivon Midnight / Ivory ============ */
    const Theme = {
        key: 'orivon-theme',
        root: document.documentElement,
        chrome: { midnight: '#071321', ivory: '#F7F2E8' },
        meta: null,
        normalize(v) {
            if (v === 'onyx') return 'midnight';
            if (v === 'gallery') return 'ivory';
            return this.chrome[v] ? v : 'midnight';
        },
        system() {
            return window.matchMedia('(prefers-color-scheme: light)').matches ? 'ivory' : 'midnight';
        },
        apply(theme) {
            theme = this.normalize(theme);
            this.root.setAttribute('data-theme', theme);
            $$('img[data-light-src]').forEach(img => {
                const next = theme === 'midnight' ? img.dataset.darkSrc : img.dataset.lightSrc;
                if (next && img.getAttribute('src') !== next) img.src = next;
            });
            if (!this.meta) this.meta = document.querySelector('meta[name="theme-color"]');
            if (this.meta) this.meta.setAttribute('content', this.chrome[theme]);
            const btn = $('#themeToggle');
            if (btn) {
                btn.setAttribute('aria-label', theme === 'midnight' ? 'Switch to light theme (Ivory)' : 'Switch to dark theme (Midnight)');
                btn.setAttribute('aria-pressed', String(theme === 'ivory'));
            }
            try { localStorage.setItem(this.key, theme); } catch (e) { /* private mode */ }
        },
        init() {
            let stored = null;
            try { stored = localStorage.getItem(this.key); } catch (e) { /* ignore */ }
            this.apply(stored ? this.normalize(stored) : this.system());

            const btn = $('#themeToggle');
            if (btn) {
                btn.addEventListener('click', () => {
                    squash(btn);
                    const next = this.normalize(this.root.getAttribute('data-theme')) === 'midnight' ? 'ivory' : 'midnight';
                    this.root.classList.add('theming');
                    this.apply(next);
                    window.setTimeout(() => this.root.classList.remove('theming'), 460);
                });
            }
            // follow the OS while the visitor has not made a choice
            const mq = window.matchMedia('(prefers-color-scheme: light)');
            const onChange = () => {
                let has = null;
                try { has = localStorage.getItem(this.key); } catch (e) { /* ignore */ }
                if (!has) this.apply(this.system());
            };
            if (mq.addEventListener) mq.addEventListener('change', onChange);
            else if (mq.addListener) mq.addListener(onChange);
        }
    };

    /* ============ Squash & stretch ============ */
    function squash(el) {
        if (!el || reduceMotion()) return;
        el.classList.remove('is-squash');
        void el.offsetWidth;
        el.classList.add('is-squash');
        el.addEventListener('animationend', () => el.classList.remove('is-squash'), { once: true });
    }

    /* ============ Header ============ */
    function initHeader() {
        const header = $('#siteHeader');
        if (!header) return;
        const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    /* ============ Mobile nav (origin-aware) ============ */
    function initNav() {
        const toggle = $('#navToggle');
        const nav = $('#mainNav');
        if (!toggle || !nav) return;

        function setNav(open) {
            if (open) {
                // the mobile nav covers the viewport, so viewport coords are the origin
                const tr = toggle.getBoundingClientRect();
                nav.style.setProperty('--ox', (tr.left + tr.width / 2) + 'px');
                nav.style.setProperty('--oy', (tr.top + tr.height / 2) + 'px');
            }
            document.body.classList.toggle('nav-open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            if (open) squash(toggle);
        }
        toggle.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
        $$('a', nav).forEach(a => a.addEventListener('click', () => setNav(false)));
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
                setNav(false);
                toggle.focus();
            }
        });
    }

    /* ============ Split text into staggered characters ============ */
    function splitChars(el) {
        if (!el) return;
        const text = el.textContent.trim();
        if (!text || el.dataset.splitDone) return;
        const frag = document.createDocumentFragment();
        let i = 0;
        const words = text.split(/\s+/);
        words.forEach((word, wi) => {
            const w = document.createElement('span');
            w.className = 'word';
            w.setAttribute('aria-hidden', 'true');
            [...word].forEach(ch => {
                const s = document.createElement('span');
                s.className = 'char';
                s.style.setProperty('--i', String(i++));
                s.textContent = ch;
                w.appendChild(s);
            });
            frag.appendChild(w);
            if (wi < words.length - 1) {
                const sp = document.createElement('span');
                sp.className = 'char';
                sp.style.setProperty('--i', String(i++));
                sp.setAttribute('aria-hidden', 'true');
                sp.textContent = '\u00A0';
                frag.appendChild(sp);
            }
        });
        el.setAttribute('aria-label', text);
        el.textContent = '';
        el.appendChild(frag);
        el.dataset.splitDone = '1';
    }

    /* ============ Reveal on scroll ============ */
    const revealObserver = 'IntersectionObserver' in window
        ? new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (!en.isIntersecting) return;
                en.target.classList.add('in');
                revealObserver.unobserve(en.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
        : null;

    const markObserver = 'IntersectionObserver' in window
        ? new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (!en.isIntersecting) return;
                en.target.classList.add('is-in');
                markObserver.unobserve(en.target);
            });
        }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' })
        : null;

    function observeReveals(ctx = document) {
        const items = $$('.reveal, .reveal-text', ctx);
        const marks = $$('.footer-name, .footer-line', ctx);
        if (!revealObserver || !markObserver) {
            items.forEach(el => el.classList.add('in'));
            marks.forEach(el => el.classList.add('is-in'));
            return;
        }
        items.forEach(el => revealObserver.observe(el));
        marks.forEach(el => markObserver.observe(el));
    }

    /* ============ Counters ============ */
    function animateCount(el) {
        const target = parseInt(el.dataset.count, 10) || 0;
        const suffix = el.dataset.suffix || '';
        if (reduceMotion()) { el.textContent = target + suffix; return; }
        const dur = 1100;
        const t0 = performance.now();
        const tick = now => {
            const p = Math.min((now - t0) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }
    function initCounters() {
        const stats = $('.hero-stats');
        if (!stats) return;
        if (!('IntersectionObserver' in window)) {
            $$('dd[data-count]', stats).forEach(animateCount);
            return;
        }
        const obs = new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (!en.isIntersecting) return;
                $$('dd[data-count]', en.target).forEach(animateCount);
                obs.unobserve(en.target);
            });
        }, { threshold: 0.4 });
        obs.observe(stats);
    }

    /* ============ Tap pill glide ============ */
    function initGlide(container, itemSel, activeClass) {
        if (!container) return null;
        const glide = $('.glide', container);
        if (!glide) return null;
        function place() {
            const active = $(itemSel + '.' + activeClass, container);
            if (!active || !active.offsetWidth) { glide.classList.remove('is-on'); return; }
            glide.style.setProperty('--px', active.offsetLeft + 'px');
            glide.style.setProperty('--pw', active.offsetWidth + 'px');
            glide.classList.add('is-on');
        }
        place();
        window.addEventListener('resize', raf(place));
        window.addEventListener('load', place);
        return { place };
    }

    /* Vertical twin of the pill — sub-section lists (process steps, software list) */
    function initGlideV(container, itemSel, activeClass) {
        if (!container) return null;
        const glide = $('.glide-v', container);
        if (!glide) return null;
        function place() {
            const active = $(itemSel + '.' + activeClass, container);
            if (!active || !active.offsetHeight) { glide.classList.remove('is-on'); return; }
            glide.style.setProperty('--py', active.offsetTop + 'px');
            glide.style.setProperty('--ph', active.offsetHeight + 'px');
            glide.classList.add('is-on');
        }
        place();
        window.addEventListener('resize', raf(place));
        window.addEventListener('load', place);
        return { place };
    }

    /* ============ Case-study modal ============ */
    let lastFocused = null;

    function onModalKey(e) {
        if (e.key === 'Escape') modalClose();
    }
    function modalOpen(html) {
        const modal = $('#modal');
        const scroll = $('#modalScroll');
        if (!modal || !scroll) return;
        lastFocused = document.activeElement;
        scroll.innerHTML = html;
        scroll.scrollTop = 0;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        const close = $('.modal-close', modal);
        if (close) close.focus();
        document.addEventListener('keydown', onModalKey);
    }
    function modalClose() {
        const modal = $('#modal');
        const scroll = $('#modalScroll');
        if (!modal || !scroll) return;
        modal.hidden = true;
        scroll.innerHTML = '';
        document.body.style.overflow = '';
        document.removeEventListener('keydown', onModalKey);
        if (lastFocused && lastFocused.focus) lastFocused.focus();
    }

    const ARROW_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 13 13 3M5.5 3H13v7.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const DL_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v8m0 0 3.5-3.5M8 10 4.5 6.5M2.5 13.5h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    function modalSection(label, text) {
        return text ? `<div class="modal-section"><h4>${esc(label)}</h4><p>${esc(text)}</p></div>` : '';
    }
    function metaGrid(pairs) {
        const rows = pairs.filter(p => p[1]).map(([k, v]) =>
            `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
        return rows ? `<dl class="meta-grid">${rows}</dl>` : '';
    }

    function buildDesignModal(d) {
        const det = GALLERY_DETAILS[d.id] || {};
        return `
            <div class="modal-media"><img src="${esc(d.img)}" alt="${esc(d.alt || d.title)}" decoding="async"
                 width="${d.w || 900}" height="${d.h || 1200}"></div>
            <div class="modal-body">
                <p class="doc-tag">${esc(det.category || d.category)} · ${esc(det.year || d.year)}</p>
                <h2 id="modalTitle">${esc(det.title || d.title)}</h2>
                ${metaGrid([
                    ['Type', det.type],
                    ['Client', det.clientType],
                    ['Industry', det.industry],
                    ['Software', det.software],
                    ['Palette', det.palette],
                    ['Typography', det.typography]
                ])}
                ${modalSection('About the project', det.description)}
                ${modalSection('Objective', det.objective)}
                ${modalSection('Challenge', det.challenges)}
                ${modalSection('Solution', det.solution)}
                <div class="modal-actions">
                    <a class="btn btn-accent" href="mailto:${MAILTO}?subject=${encodeURIComponent('New project — ' + (det.title || d.title) + ' × ' + BRAND)}">
                        <span>Commission something similar</span>${ARROW_SVG}
                    </a>
                </div>
            </div>`;
    }

    function openDesignModal(id) {
        const d = DESIGN_WORK.find(x => x.id === id);
        if (d) modalOpen(buildDesignModal(d));
    }

    /* ============ Skeleton handoff helper ============ */
    function handoff(holder) {
        if (!holder) return;
        const img = $('img', holder);
        const done = () => holder.classList.add('is-ready');
        if (!img) { done(); return; }
        if (img.complete && img.naturalWidth) { done(); return; }
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
    }

    /* ============ 01 · Selected work showcase ============ */
    function featuredWork() {
        const ids = (typeof FEATURED_WORK_IDS !== 'undefined') ? FEATURED_WORK_IDS : [];
        return ids.map(id => DESIGN_WORK.find(d => d.id === id)).filter(Boolean);
    }

    function workDescription(d) {
        const det = GALLERY_DETAILS[d.id] || {};
        if (det.description) return det.description;
        if (det.objective) return det.objective;
        return 'Commissioned ' + d.category + ' piece — ' + d.year + '.';
    }

    function renderWorkList() {
        const list = $('#workList');
        if (!list) return;
        const items = featuredWork();
        list.innerHTML = items.map((d, i) => `
            <li>
                <button class="work-list-item${i === 0 ? ' is-active' : ''}" type="button" role="tab"
                        aria-selected="${i === 0}" data-work="${esc(d.id)}">
                    <span class="wi-num">${String(i + 1).padStart(2, '0')}</span>
                    <span class="wi-title">${esc(d.title)}</span>
                    <span class="wi-cat">${esc(d.category)}</span>
                </button>
            </li>`).join('');

        const buttons = $$('.work-list-item', list);
        buttons.forEach((btn, i) => {
            btn.addEventListener('click', () => {
                squash(btn);
                selectWork(btn.dataset.work);
            });
            if (canHover()) btn.addEventListener('mouseenter', () => selectWork(btn.dataset.work));
            btn.addEventListener('keydown', e => {
                if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
                e.preventDefault();
                const next = buttons[(i + (e.key === 'ArrowDown' ? 1 : buttons.length - 1)) % buttons.length];
                next.focus();
                selectWork(next.dataset.work);
            });
        });
        if (items.length) selectWork(items[0].id, false);
    }

    function renderWorkStage(d, animate = true) {
        const stage = $('#workStage');
        if (!stage || !d) return;
        const det = GALLERY_DETAILS[d.id] || {};
        stage.innerHTML = `
            <div class="work-stage-frame">
                <figure class="work-stage-media sk">
                    <img src="${esc(d.img)}" alt="${esc(d.alt || d.title)}"
                         width="${d.w || 900}" height="${d.h || 1200}" loading="lazy" decoding="async">
                    <span class="work-stage-glow" aria-hidden="true"></span>
                </figure>
            </div>
            <div class="work-stage-body">
                <p class="work-stage-tag" style="--i:0">${esc(det.category || d.category)} · ${esc(det.year || d.year)}</p>
                <h3 class="work-stage-title" style="--i:1">${esc(d.title)}</h3>
                <p class="work-stage-desc" style="--i:2">${esc(workDescription(d))}</p>
                <div class="work-stage-actions" style="--i:3">
                    <button class="btn btn-accent btn-magnetic" type="button" data-open-work="${esc(d.id)}">
                        <span>View project</span>${ARROW_SVG}
                    </button>
                    <span class="work-stage-meta">${esc((det.software || 'Commissioned work'))}</span>
                </div>
            </div>`;

        const media = $('.work-stage-media', stage);
        handoff(media);
        const frame = $('.work-stage-frame', stage);
        bindTilt(frame, media);

        const openBtn = $('[data-open-work]', stage);
        if (openBtn) {
            openBtn.addEventListener('click', () => {
                squash(openBtn);
                openDesignModal(openBtn.dataset.openWork);
            });
            bindMagnetic(openBtn);
        }

        if (animate) {
            stage.classList.remove('is-in');
            void stage.offsetWidth;
            stage.classList.add('is-in');
        }
    }

    function selectWork(id, animate = true) {
        const d = DESIGN_WORK.find(x => x.id === id);
        if (!d) return;
        $$('.work-list-item').forEach(b => {
            const on = b.dataset.work === id;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', String(on));
        });
        renderWorkStage(d, animate);
    }

    /* ============ Work grid + category filters ============ */
    function renderWorkGrid() {
        const grid = $('#workGrid');
        if (!grid) return;
        grid.innerHTML = DESIGN_WORK.map((d, i) => `
            <article class="work-card" data-cat="${esc(d.cat)}" data-id="${esc(d.id)}" tabindex="0"
                     role="button" aria-label="View case study: ${esc(d.title)}"
                     style="--d:${(i % 6) * 0.045}s">
                <figure class="sk">
                    <img src="${esc(d.img)}" alt="${esc(d.alt || d.title)}" loading="lazy" decoding="async"
                         width="${d.w || 900}" height="${d.h || 1200}">
                    <span class="view-badge" aria-hidden="true">${ARROW_SVG}</span>
                </figure>
                <figcaption>
                    <h3>${esc(d.title)}</h3>
                    <span class="work-meta">${esc(d.category)} · ${esc(d.year)}</span>
                </figcaption>
            </article>`).join('');

        $$('.work-card', grid).forEach(card => {
            handoff($('figure', card));
            const open = () => openDesignModal(card.dataset.id);
            card.addEventListener('click', open);
            card.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
            });
        });
    }

    function initFilters() {
        const bar = $('#filterBar');
        const grid = $('#workGrid');
        if (!bar || !grid) return;
        const glide = initGlide(bar, '.filter-btn', 'is-active');

        $$('.filter-btn', bar).forEach(btn => {
            btn.addEventListener('click', () => {
                squash(btn);
                $$('.filter-btn', bar).forEach(b => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                if (glide) glide.place();
                const f = btn.dataset.filter;
                $$('.work-card', grid).forEach((card, i) => {
                    const show = f === 'all' || card.dataset.cat === f;
                    card.classList.toggle('is-hidden', !show);
                    card.classList.remove('is-entering');
                    if (show) {
                        card.style.setProperty('--d', ((i % 6) * 0.04) + 's');
                        void card.offsetWidth;
                        card.classList.add('is-entering');
                    }
                });
            });
        });
    }

    /* ============ Horizontal project gallery ============ */
    function renderGalleryRow() {
        const row = $('#galleryRow');
        if (!row) return;
        row.innerHTML = DESIGN_WORK.map(d => `
            <article class="gallery-card sk" data-id="${esc(d.id)}" tabindex="0" role="button"
                     aria-label="Open case study: ${esc(d.title)}">
                <img src="${esc(d.img)}" alt="${esc(d.alt || d.title)}" loading="lazy" decoding="async"
                     width="${d.w || 900}" height="${d.h || 1200}">
                <span class="gallery-card-title">${esc(d.title)}</span>
            </article>`).join('');

        $$('.gallery-card', row).forEach(card => {
            handoff(card);
            const open = () => openDesignModal(card.dataset.id);
            card.addEventListener('click', open);
            card.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
            });
        });

        // arrow controls
        const step = () => Math.max(row.clientWidth * 0.8, 220);
        const prev = $('#galPrev');
        const next = $('#galNext');
        if (prev) prev.addEventListener('click', () => { squash(prev); row.scrollBy({ left: -step(), behavior: reduceMotion() ? 'auto' : 'smooth' }); });
        if (next) next.addEventListener('click', () => { squash(next); row.scrollBy({ left: step(), behavior: reduceMotion() ? 'auto' : 'smooth' }); });

        // keyboard scrolling
        row.addEventListener('keydown', e => {
            if (e.key === 'ArrowRight') { e.preventDefault(); row.scrollBy({ left: step(), behavior: 'smooth' }); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); row.scrollBy({ left: -step(), behavior: 'smooth' }); }
        });

        // mouse drag-to-scroll (touch already scrolls natively)
        let down = false, startX = 0, startLeft = 0, moved = 0;
        row.addEventListener('pointerdown', e => {
            if (e.pointerType === 'touch') return;
            down = true; moved = 0;
            startX = e.clientX; startLeft = row.scrollLeft;
            row.style.cursor = 'grabbing';
        });
        row.addEventListener('pointermove', e => {
            if (!down) return;
            moved = e.clientX - startX;
            row.scrollLeft = startLeft - moved;
        });
        const endDrag = () => { down = false; row.style.cursor = ''; };
        row.addEventListener('pointerup', endDrag);
        row.addEventListener('pointerleave', endDrag);
        row.addEventListener('click', e => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);
    }

    /* ============ CSS mock previews ============ */
    function wordMock() {
        return `<div class="mock mock-word" aria-hidden="true">
            <div class="mw-title-bar"></div>
            <div class="mw-headline"></div>
            <div class="mw-line w-90"></div><div class="mw-line w-80"></div><div class="mw-line w-60"></div>
            <div class="mw-table"><span></span><span></span><span></span><span></span><span></span><span></span></div>
            <div class="mw-line w-80"></div><div class="mw-line w-90"></div>
        </div>`;
    }
    function excelMock(i) {
        const hot = [1, 6, 8, 11][i % 4];
        let cells = '<span class="g"></span>';
        for (let r = 0; r < 4; r++) {
            if (r > 0) cells += '<span class="g"></span>';
            for (let c = 0; c < 4; c++) {
                const n = r * 4 + c;
                cells += (n === hot) ? '<span class="a"></span>' : '<span></span>';
            }
        }
        return `<div class="mock mock-excel" aria-hidden="true">
            <div class="me-grid"><span class="h"></span><span class="h"></span><span class="h"></span><span class="h"></span><span class="h"></span>${cells}</div>
            <div class="me-bars">
                <i style="height:38%"></i><i class="hot" style="height:72%"></i><i style="height:52%"></i>
                <i style="height:88%"></i><i class="hot" style="height:64%"></i>
            </div>
        </div>`;
    }
    function pptMock() {
        return `<div class="mock mock-ppt" aria-hidden="true">
            <div class="mp-stack">
                <div class="mp-slide">
                    <div><div class="mp-title"></div><div class="mp-sub"></div></div>
                    <div class="mp-chart">
                        <i style="height:55%"></i><i class="c" style="height:82%"></i><i style="height:44%"></i>
                        <i style="height:66%"></i><i class="c" style="height:92%"></i><i style="height:38%"></i>
                    </div>
                </div>
            </div>
        </div>`;
    }
    function swatchMock() {
        return `<div class="mock mock-swatch" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span><span></span>
        </div>`;
    }
    function wireframeMock() {
        return `<div class="mock mock-wireframe" aria-hidden="true"><span></span><span></span><span></span></div>`;
    }
    function canvasMock() {
        return `<div class="mock mock-canvas" aria-hidden="true"><span></span><span></span><span></span><span></span></div>`;
    }
    const MOCKS = {
        word: (p, i) => wordMock(i),
        excel: (p, i) => excelMock(i),
        ppt: (p, i) => pptMock(i),
        swatch: () => swatchMock(),
        wireframe: () => wireframeMock(),
        canvas: () => canvasMock()
    };

    /* ============ 02 · The Office Studio ============ */
    const DOC_TYPES = { word: WORD_PROJECTS, excel: EXCEL_PROJECTS, ppt: PPT_PROJECTS };
    const TYPE_LABEL = { word: 'Word Document', excel: 'Excel Workbook', ppt: 'PowerPoint Presentation' };
    const FILE_LABEL = { word: 'Download .docx', excel: 'Download .xlsx', ppt: 'Download .pptx' };
    const docState = { type: 'word', index: 0 };

    function docCount(type, p) {
        if (type === 'word') return `${p.pages} pages`;
        if (type === 'excel') return `${p.sheets} sheets · ${p.records} records`;
        return `${p.slides} slides`;
    }

    function renderDocStage() {
        const stage = $('#docStage');
        if (!stage) return;
        const type = docState.type;
        const p = DOC_TYPES[type][docState.index] || DOC_TYPES[type][0];
        if (!p) return;
        stage.innerHTML = `
            <div class="doc-stage-inner">
                <div class="doc-stage-media" style="--i:0">${MOCKS[type](p, docState.index)}</div>
                <div class="doc-stage-body">
                    <p class="doc-stage-tag" style="--i:1">${esc(TYPE_LABEL[type])} · ${esc(docCount(type, p))}</p>
                    <h3 class="doc-stage-title" style="--i:2">${esc(p.title)}</h3>
                    <p class="doc-stage-desc" style="--i:3">${esc(p.description || '')}</p>
                    <div class="doc-stage-actions" style="--i:4">
                        <button class="btn btn-accent btn-magnetic" type="button" data-open-doc="${esc(p.id)}">
                            <span>Open case study</span>${ARROW_SVG}
                        </button>
                        <a class="btn btn-ghost" href="${esc(p.file)}" download>
                            <span>${FILE_LABEL[type]}</span>${DL_SVG}
                        </a>
                    </div>
                </div>
            </div>`;

        const openBtn = $('[data-open-doc]', stage);
        if (openBtn) {
            openBtn.addEventListener('click', () => {
                squash(openBtn);
                openOfficeModal(type, openBtn.dataset.openDoc);
            });
            bindMagnetic(openBtn);
        }
        stage.classList.remove('is-in');
        void stage.offsetWidth;
        stage.classList.add('is-in');
    }

    function renderDocList() {
        const list = $('#docList');
        if (!list) return;
        const type = docState.type;
        list.innerHTML = DOC_TYPES[type].map((p, i) => `
            <li class="doc-row${i === docState.index ? ' is-active' : ''}">
                <button class="doc-row-main" type="button" aria-label="Preview: ${esc(p.title)}" data-doc-index="${i}">
                    <span class="doc-row-num">${String(i + 1).padStart(2, '0')}</span>
                    <span>
                        <span class="doc-row-title">${esc(p.title)}</span>
                        <span class="doc-row-meta">${esc(p.category)} · ${esc(p.year)}</span>
                    </span>
                </button>
                <a class="doc-row-dl" href="${esc(p.file)}" download aria-label="Download ${esc(p.title)}">${DL_SVG}</a>
            </li>`).join('');

        $$('.doc-row-main', list).forEach(btn => {
            btn.addEventListener('click', () => {
                docState.index = parseInt(btn.dataset.docIndex, 10) || 0;
                $$('.doc-row', list).forEach((row, i) => row.classList.toggle('is-active', i === docState.index));
                renderDocStage();
            });
        });
    }

    function renderDocs(type) {
        docState.type = type;
        docState.index = 0;
        renderDocStage();
        renderDocList();
    }

    function initDocTabs() {
        const tabs = $('#docTabs');
        if (!tabs) return;
        const glide = initGlide(tabs, '.doc-tab', 'is-active');
        const buttons = $$('.doc-tab', tabs);
        buttons.forEach((tab, i) => {
            tab.addEventListener('click', () => {
                squash(tab);
                buttons.forEach(t => {
                    t.classList.remove('is-active');
                    t.setAttribute('aria-selected', 'false');
                });
                tab.classList.add('is-active');
                tab.setAttribute('aria-selected', 'true');
                if (glide) glide.place();
                renderDocs(tab.dataset.tab);
            });
            tab.addEventListener('keydown', e => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                e.preventDefault();
                const next = buttons[(i + (e.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length];
                next.focus();
                next.click();
            });
        });
    }

    function buildOfficeModal(type, p) {
        const features = (p.features && p.features.length)
            ? `<div class="modal-features"><h4 class="mono-label" style="margin-bottom:.8rem">Built with</h4><ul class="tag-list">${p.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>`
            : '';
        const isWord = type === 'word';
        return `
            <div class="modal-media">${MOCKS[type](p, 0)}</div>
            <div class="modal-body">
                <p class="doc-tag">${esc(TYPE_LABEL[type])} · ${esc(docCount(type, p))}</p>
                <h2 id="modalTitle">${esc(p.title)}</h2>
                ${metaGrid([
                    ['Industry', p.industry],
                    ['Client', p.clientType],
                    ['Year', p.year],
                    ['Software', p.software],
                    ...(isWord ? [['Deliverables', p.deliverables], ['Palette', p.colorPalette], ['Typography', p.typography]] : [])
                ])}
                ${modalSection('About the project', p.description)}
                ${isWord ? modalSection('Challenge', p.challenges) : ''}
                ${isWord ? modalSection('Solution', p.solution) : ''}
                ${features}
                <div class="modal-actions">
                    <a class="btn btn-accent" href="${esc(p.file)}" download>
                        <span>${FILE_LABEL[type]}</span>${DL_SVG}
                    </a>
                    <a class="btn btn-ghost" href="mailto:${MAILTO}?subject=${encodeURIComponent('New project — ' + p.title + ' × ' + BRAND)}">Ask about a similar project</a>
                </div>
            </div>`;
    }

    function openOfficeModal(type, id) {
        const p = DOC_TYPES[type].find(x => x.id === id);
        if (p) modalOpen(buildOfficeModal(type, p));
    }

    /* ============ 03 · My process ============ */
    function renderProcess() {
        const nav = $('#processNav');
        const panels = $('#processPanels');
        if (!nav || !panels) return;

        nav.innerHTML = PROCESS_STEPS.map((s, i) => `
            <li>
                <button class="process-btn${i === 0 ? ' is-active' : ''}" type="button" data-step="${esc(s.id)}">
                    <span class="pn">${esc(s.num)}</span>
                    <span class="pt">${esc(s.title)}</span>
                </button>
            </li>`).join('');

        panels.innerHTML = PROCESS_STEPS.map((s, i) => `
            <article class="process-panel${i === 0 ? ' is-active' : ''}" id="step-${esc(s.id)}" data-step="${esc(s.id)}">
                <p class="pp-num" aria-hidden="true">${esc(s.num)}</p>
                <h3>${esc(s.title)} — <em>${esc(s.headline)}</em></h3>
                <p class="pp-text">${esc(s.text)}</p>
                <ul class="pp-list tag-list">
                    ${s.aside.map(a => `<li>${esc(a)}</li>`).join('')}
                </ul>
                <div class="pp-media">${MOCKS[s.mock] ? MOCKS[s.mock](s, i) : ''}</div>
            </article>`).join('');

        const btns = $$('.process-btn', nav);
        const navGlide = initGlideV(nav.parentElement, '.process-btn', 'is-active');
        btns.forEach((btn, i) => {
            btn.addEventListener('click', () => {
                squash(btn);
                setStep(i, { scroll: true });
            });
        });

        function setStep(index, { scroll = false, progress = null } = {}) {
            const i = clamp(index, 0, PROCESS_STEPS.length - 1);
            btns.forEach((b, n) => b.classList.toggle('is-active', n === i));
            $$('.process-panel', panels).forEach((p, n) => p.classList.toggle('is-active', n === i));
            const idx = $('#processIndex');
            if (idx) idx.textContent = String(i + 1).padStart(2, '0');
            const fill = $('#processMeterFill');
            if (fill) fill.style.width = ((progress == null ? (i + 1) / PROCESS_STEPS.length : progress) * 100) + '%';
            if (navGlide) navGlide.place();
            if (scroll) {
                const target = $('#step-' + PROCESS_STEPS[i].id);
                if (target) target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
            }
            processState.index = i;
        }
        processState.setStep = setStep;
    }
    const processState = { index: 0, setStep: null };

    function initProcessScroll() {
        const panels = $('#processPanels');
        const grid = $('#processGrid');
        if (!panels || !grid || !processState.setStep) return;
        const isPinned = () => window.matchMedia('(min-width: 901px)').matches;

        const update = raf(() => {
            const rect = panels.getBoundingClientRect();
            const vh = window.innerHeight;
            const total = rect.height + vh * 0.35;
            const scrolled = (vh * 0.7) - rect.top;
            const p = clamp(scrolled / total, 0, 1);
            const i = clamp(Math.floor(p * PROCESS_STEPS.length), 0, PROCESS_STEPS.length - 1);
            if (!isPinned()) {
                // natural vertical scrolling: highlight whichever panel is on screen
                const mid = vh * 0.5;
                let best = 0, bestDist = Infinity;
                $$('.process-panel', panels).forEach((panel, n) => {
                    const r = panel.getBoundingClientRect();
                    const d = Math.abs((r.top + r.height / 2) - mid);
                    if (d < bestDist) { bestDist = d; best = n; }
                });
                processState.setStep(best);
                return;
            }
            processState.setStep(i, { progress: p });
        });

        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    }

    /* ============ 04 · Services ============ */
    const SERVICE_ICONS = {
        pen: '<svg width="21" height="21" viewBox="0 0 20 20" fill="none"><path d="M13.6 3.4 16.6 6.4 7 16H4v-3z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M11.4 5.6 14.4 8.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
        doc: '<svg width="21" height="21" viewBox="0 0 20 20" fill="none"><path d="M5 2.5h7L15 5.5v12H5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 2.5v3h3M7.5 9.5h5M7.5 13h3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
        deck: '<svg width="21" height="21" viewBox="0 0 20 20" fill="none"><rect x="2.2" y="3.2" width="15.6" height="9.6" rx="1.2" stroke="currentColor" stroke-width="1.5"/><path d="M7 17h6M10 12.8V17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
        grid: '<svg width="21" height="21" viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="14" height="14" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M3 8h14M3 13h14M8 3v14M13 3v14" stroke="currentColor" stroke-width="1.3"/></svg>',
        compass: '<svg width="21" height="21" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.5"/><path d="M12.8 7.2 8.4 8.6l-1.2 4.2 4.2-1.2z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
        hands: '<svg width="21" height="21" viewBox="0 0 20 20" fill="none"><path d="M4 11.5V6.6a1.4 1.4 0 0 1 2.8 0v4.2m0-1.3V5.2a1.4 1.4 0 0 1 2.8 0v4.3m0-1V6.6a1.4 1.4 0 0 1 2.8 0v4.1m0-1.4V6.6a1.4 1.4 0 0 1 2.8 0v6.6a5 5 0 0 1-5 5H8.4a4.4 4.4 0 0 1-4.4-4.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    function renderServices() {
        const grid = $('#serviceGrid');
        if (!grid || typeof SERVICES === 'undefined') return;
        grid.innerHTML = SERVICES.map((s, i) => `
            <article class="service-card reveal" style="--d:${(i % 3) * 0.06}s">
                <div class="service-card-head">
                    <span class="service-icon" aria-hidden="true">${SERVICE_ICONS[s.icon] || SERVICE_ICONS.pen}</span>
                    <span class="service-num">${esc(s.num)}</span>
                </div>
                <h3>${esc(s.title)}</h3>
                <p class="service-desc">${esc(s.text)}</p>
                <ul class="tag-list">${s.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
                <a class="service-link" href="#contact">
                    <span>Start a project</span>${ARROW_SVG}
                </a>
            </article>`).join('');
    }

    /* ============ 05 · Software & skills ============ */
    /* Software marks.
       · `src`  → the authentic logo file from /logos (rendered as an <img>)
       · `svg`  → vector mark used only where no logo file exists yet
       · `tile: true` → the vector mark draws its own app tile, so the chip
         background/border/padding is dropped to let it fill the square. */
    const ADOBE_TILE = label => '<svg viewBox="0 0 48 48" aria-hidden="true">' +
        '<rect x="1" y="1" width="46" height="46" rx="11" fill="#001E36" stroke="#1B4B6E" stroke-width="2"/>' +
        '<rect x="4" y="4" width="40" height="18" rx="8" fill="#0B3A55" opacity="0.7"/>' +
        '<text x="24" y="32" text-anchor="middle" font-family="\'Clash Display\',\'Montserrat\',sans-serif" ' +
        'font-size="20" font-weight="600" fill="#31A8FF">' + label + '</text></svg>';

    const LOGOS = {
        photoshop: { tile: true, svg: ADOBE_TILE('Ps') },
        lightroom: { tile: true, svg: ADOBE_TILE('Lr') },
        coreldraw: { src: 'logos/Corel Draw Logo.png' },
        word: { src: 'logos/Microsoft Logo.png' },
        excel: { src: 'logos/Excel Logo.png' },
        powerpoint: { src: 'logos/Power Point Logo.png' },
        frontend: { svg: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.6 8.4 5 12l3.6 3.6M15.4 8.4 19 12l-3.6 3.6M13.4 7.4l-2.8 9.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
        backend: { svg: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="5.5" rx="1.6" stroke="currentColor" stroke-width="1.5"/><rect x="3.5" y="13" width="17" height="5.5" rx="1.6" stroke="currentColor" stroke-width="1.5"/><path d="M7 7.25h.01M7 15.75h.01" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' },
        html: { svg: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.6 8.4 5 12l3.6 3.6M15.4 8.4 19 12l-3.6 3.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
        css: { svg: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9.4 5.6c-2 0-2.4 1.2-2.4 3v1.2c0 1.2-.6 1.9-1.6 2.2 1 .3 1.6 1 1.6 2.2v1.2c0 1.8.4 3 2.4 3M14.6 5.6c2 0 2.4 1.2 2.4 3v1.2c0 1.2.6 1.9 1.6 2.2-1 .3-1.6 1-1.6 2.2v1.2c0 1.8-.4 3-2.4 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' }
    };
    const toolState = { group: null, item: null, glide: null };

    /* Renders one logo: authentic image when a file exists, vector mark otherwise. */
    function logoMark(key, kind) {
        const logo = LOGOS[key] || LOGOS.frontend;
        const base = kind === 'stage' ? 'tool-logo' : 'tool-chip';
        if (logo.src) {
            return `<span class="${base} logo-fade" aria-hidden="true"><img src="${esc(logo.src)}" alt=""
                        loading="lazy" decoding="async"></span>`;
        }
        return `<span class="${base}${logo.tile ? ' tool-tile' : ''}" aria-hidden="true">${logo.svg || ''}</span>`;
    }

    function renderToolCats() {
        const cats = $('#toolCats');
        if (!cats || typeof TOOL_GROUPS === 'undefined') return;
        cats.innerHTML = '<span class="glide glide-v" aria-hidden="true">' +
            '<i class="glide-back"></i><i class="glide-front"></i></span>' +
            TOOL_GROUPS.map(g => `
            <div class="tool-group" data-group="${esc(g.id)}">
                <p class="tool-group-label">${esc(g.label)}</p>
                ${g.items.map(it => `
                    <button class="tool-btn" type="button" role="tab" aria-selected="false"
                            data-tool="${esc(it.id)}" data-group="${esc(g.id)}">
                        ${logoMark(it.logo, 'chip')}
                        <span class="tool-btn-name">${esc(it.name)}</span>
                    </button>`).join('')}
                <p class="tool-group-note">${esc(g.note)}</p>
            </div>`).join('');

        $$('.logo-fade', cats).forEach(handoff);
        toolState.glide = initGlideV(cats, '.tool-btn', 'is-active');

        $$('.tool-btn', cats).forEach(btn => {
            btn.addEventListener('click', () => {
                squash(btn);
                selectTool(btn.dataset.group, btn.dataset.tool);
            });
        });
        const first = TOOL_GROUPS[0] && TOOL_GROUPS[0].items[0];
        if (first) selectTool(TOOL_GROUPS[0].id, first.id, false);
    }

    function selectTool(groupId, itemId, animate = true) {
        const group = (TOOL_GROUPS || []).find(g => g.id === groupId);
        const item = group && group.items.find(it => it.id === itemId);
        if (!group || !item) return;
        toolState.group = groupId;
        toolState.item = itemId;

        $$('.tool-btn').forEach(b => {
            const on = b.dataset.tool === itemId;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', String(on));
        });
        if (toolState.glide) toolState.glide.place();

        const stage = $('#toolStage');
        if (!stage) return;
        stage.innerHTML = `
            <p class="tool-stage-tag" style="--i:0">${esc(group.label)}</p>
            <span style="--i:1;display:block">${logoMark(item.logo, 'stage')}</span>
            <h3 class="tool-stage-name" style="--i:2">${esc(item.name)}</h3>
            <p class="tool-stage-desc" style="--i:3">${esc(item.desc)}</p>
            <ul class="tool-caps" style="--i:4">
                ${item.caps.map(c => `<li>${esc(c)}</li>`).join('')}
            </ul>`;
        $$('.logo-fade', stage).forEach(handoff);
        if (animate) {
            stage.classList.remove('is-in');
            void stage.offsetWidth;
            stage.classList.add('is-in');
        }
    }

    /* ============ 07 · Testimonials slider ============ */
    const tState = { index: 0, timer: null, playing: true };

    function tGo(index, restart = false) {
        const track = $('#tTrack');
        const dots = $('#tDots');
        if (!track || typeof TESTIMONIALS === 'undefined') return;
        const total = TESTIMONIALS.length;
        tState.index = ((index % total) + total) % total;
        track.style.transform = `translate3d(-${tState.index * 100}%, 0, 0)`;
        if (dots) $$('.t-dot', dots).forEach((d, i) => d.classList.toggle('is-active', i === tState.index));
        if (restart) { tStop(); tPlay(); }
    }
    function tPlay() {
        if (reduceMotion() || !tState.playing) return;
        tStop();
        tState.timer = window.setInterval(() => tGo(tState.index + 1), 6500);
    }
    function tStop() {
        if (tState.timer) { window.clearInterval(tState.timer); tState.timer = null; }
    }

    function renderTestimonials() {
        const track = $('#tTrack');
        const dots = $('#tDots');
        if (!track || typeof TESTIMONIALS === 'undefined') return;

        track.innerHTML = TESTIMONIALS.map(t => `
            <figure class="t-card">
                <div class="t-stars" aria-label="5 out of 5 stars">★★★★★</div>
                <blockquote class="t-quote">&ldquo;${esc(t.quote)}&rdquo;</blockquote>
                <figcaption class="t-who">
                    <span class="t-avatar" aria-hidden="true">${esc(t.initials)}</span>
                    <div>
                        <div class="t-name">${esc(t.name)}</div>
                        <div class="t-role">${esc(t.role)}</div>
                    </div>
                </figcaption>
            </figure>`).join('');

        if (dots) {
            dots.innerHTML = TESTIMONIALS.map((t, i) => `
                <button class="t-dot${i === 0 ? ' is-active' : ''}" type="button"
                        aria-label="Show testimonial from ${esc(t.name)}" data-t="${i}"></button>`).join('');
            $$('.t-dot', dots).forEach(d => d.addEventListener('click', () => {
                squash(d);
                tGo(parseInt(d.dataset.t, 10) || 0, true);
            }));
        }

        const prev = $('#tPrev');
        const next = $('#tNext');
        const auto = $('#tAuto');
        if (prev) prev.addEventListener('click', () => { squash(prev); tGo(tState.index - 1, true); });
        if (next) next.addEventListener('click', () => { squash(next); tGo(tState.index + 1, true); });
        if (auto) auto.addEventListener('click', () => {
            squash(auto);
            tState.playing = !tState.playing;
            auto.setAttribute('aria-pressed', String(tState.playing));
            auto.setAttribute('aria-label', tState.playing ? 'Pause automatic sliding' : 'Resume automatic sliding');
            auto.title = tState.playing ? 'Pause automatic sliding' : 'Resume automatic sliding';
            if (tState.playing) tPlay(); else tStop();
        });

        // swipe
        const viewport = $('.t-viewport');
        if (viewport) {
            let x0 = null;
            viewport.addEventListener('pointerdown', e => { x0 = e.clientX; });
            viewport.addEventListener('pointerup', e => {
                if (x0 == null) return;
                const dx = e.clientX - x0;
                x0 = null;
                if (Math.abs(dx) > 46) tGo(tState.index + (dx < 0 ? 1 : -1), true);
            });
            viewport.addEventListener('pointercancel', () => { x0 = null; });
        }

        tGo(0);
        tPlay();
    }

    /* ============ 08 · Contact form (mailto + progress button) ============ */
    function initContactForm() {
        const form = $('#contactForm');
        if (!form) return;
        const btn = $('#cfSubmit');
        const label = btn ? $('.btn-label', btn) : null;
        const meter = btn ? $('.btn-meter', btn) : null;
        const status = $('#formStatus');
        let busy = false;

        function setStatus(html, kind, isHtml = false) {
            if (!status) return;
            status.className = 'form-status' + (kind ? ' is-' + kind : '');
            if (isHtml) status.innerHTML = html;
            else status.textContent = html;
        }
        function reset() {
            busy = false;
            if (btn) {
                btn.disabled = false;
                btn.classList.remove('is-loading', 'is-done');
            }
            if (label) label.textContent = 'Send message';
            if (meter) meter.style.width = '0%';
        }

        $$('input, select, textarea', form).forEach(el =>
            el.addEventListener('input', () => { if (!busy) setStatus('', ''); }));

        form.addEventListener('submit', e => {
            e.preventDefault();
            if (busy) return;

            if (!form.checkValidity()) {
                form.reportValidity();
                setStatus('Please add your name, a valid email and your project details.', 'error');
                return;
            }

            const data = new FormData(form);
            const subject = `New project — ${data.get('service')} × ${BRAND}`;
            const body = [
                `Name: ${data.get('name')}`,
                `Email: ${data.get('email')}`,
                `Service: ${data.get('service')}`,
                '',
                String(data.get('message') || '').trim()
            ].join('\n');
            const href = `mailto:${MAILTO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

            busy = true;
            if (btn) {
                btn.disabled = true;
                btn.classList.add('is-loading');
            }
            if (label) label.textContent = 'Preparing…';
            setStatus('Preparing your message…', '');

            let p = 0;
            const meterTimer = window.setInterval(() => {
                p = Math.min(p + 12, 92);
                if (meter) meter.style.width = p + '%';
            }, 90);

            window.setTimeout(() => {
                window.clearInterval(meterTimer);
                let opened = true;
                try {
                    window.location.href = href;
                } catch (err) {
                    opened = false;
                }

                if (!opened) {
                    if (label) label.textContent = 'Send message';
                    if (btn) { btn.classList.remove('is-loading'); btn.disabled = false; }
                    if (meter) meter.style.width = '0%';
                    setStatus(`Your email app could not be opened from here. Please write to ${MAILTO} directly.`, 'error');
                    busy = false;
                    return;
                }

                if (meter) meter.style.width = '100%';
                if (label) label.textContent = 'Send message';
                if (btn) {
                    btn.classList.remove('is-loading');
                    btn.classList.add('is-done');
                }
                setStatus(
                    `<strong>Your email app is opening</strong> with everything pre-filled — press send there to reach me. ` +
                    `If nothing opened, <a href="${href}">open the email again</a> or ` +
                    `<a href="${WHATSAPP}" target="_blank" rel="noopener">message me on WhatsApp</a>.`,
                    'ok', true
                );
                // restore the button, but keep duplicate submissions blocked for a moment
                window.setTimeout(reset, 1600);
            }, 900);
        });
    }

    /* ============ Expandable search (origin-aware) ============ */
    function initSearch() {
        const openBtn = $('#searchOpen');
        const panel = $('#searchPanel');
        const input = $('#searchInput');
        const results = $('#searchResults');
        const closeBtn = $('#searchClose');
        if (!openBtn || !panel || !input || !results) return;
        let index = null;

        function buildIndex() {
            const items = [];
            DESIGN_WORK.forEach(d => items.push({
                kind: 'Project', title: d.title, sub: `${d.category} · ${d.year}`,
                action: () => openDesignModal(d.id)
            }));
            [['word', WORD_PROJECTS, 'Word'], ['excel', EXCEL_PROJECTS, 'Excel'], ['ppt', PPT_PROJECTS, 'PowerPoint']]
                .forEach(([type, arr, lbl]) => arr.forEach(p => items.push({
                    kind: 'Document', title: p.title, sub: `${lbl} · ${p.category}`,
                    action: () => openOfficeModal(type, p.id)
                })));
            (typeof SERVICES !== 'undefined' ? SERVICES : []).forEach(s => items.push({
                kind: 'Service', title: s.title, sub: s.text, action: () => scrollToId('services')
            }));
            (typeof TOOL_GROUPS !== 'undefined' ? TOOL_GROUPS : []).forEach(g => g.items.forEach(it => items.push({
                kind: 'Tool', title: it.name, sub: g.label,
                action: () => { scrollToId('tools'); selectTool(g.id, it.id); }
            })));
            [['Home', 'home'], ['Work', 'work'], ['Documents', 'documents'], ['Process', 'process'],
             ['Services', 'services'], ['Tools', 'tools'], ['About', 'about'],
             ['Testimonials', 'testimonials'], ['Contact', 'contact']]
                .forEach(([label, id]) => items.push({
                    kind: 'Section', title: label, sub: 'Jump to section', action: () => scrollToId(id)
                }));
            return items;
        }

        function search(q) {
            if (!index) index = buildIndex();
            const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
            if (!terms.length) return [];
            return index
                .map(it => {
                    const hay = (it.title + ' ' + it.sub + ' ' + it.kind).toLowerCase();
                    let score = 0;
                    terms.forEach(t => {
                        if (it.title.toLowerCase().indexOf(t) > -1) score += 3;
                        else if (hay.indexOf(t) > -1) score += 1;
                    });
                    return { it, score };
                })
                .filter(r => r.score > 0)
                .sort((a, b) => b.score - a.score)
                .slice(0, 8)
                .map(r => r.it);
        }

        function render(list, q) {
            if (!q) { results.innerHTML = ''; return; }
            if (!list.length) {
                results.innerHTML = `<p class="search-empty">No matches for &ldquo;${esc(q)}&rdquo;. Try &ldquo;flyer&rdquo;, &ldquo;dashboard&rdquo; or &ldquo;Photoshop&rdquo;.</p>`;
                return;
            }
            results.innerHTML = list.map((it, i) => `
                <button class="search-hit" type="button" role="option" data-hit="${i}">
                    <span class="search-hit-kind">${esc(it.kind)}</span>
                    <span>
                        <span class="search-hit-title">${esc(it.title)}</span><br>
                        <span class="search-hit-sub">${esc(String(it.sub).slice(0, 70))}</span>
                    </span>
                </button>`).join('');

            $$('.search-hit', results).forEach(btn => {
                btn.addEventListener('click', () => {
                    const it = list[parseInt(btn.dataset.hit, 10)];
                    close();
                    if (it) window.setTimeout(() => it.action(), 60);
                });
            });
        }

        let current = [];
        function onInput() {
            const q = input.value.trim();
            current = search(q);
            render(current, q);
        }

        function open() {
            panel.hidden = false;
            // measure against the header (not the transformed panel) so the
            // growth origin is exact no matter how the panel is scaled
            const header = $('#siteHeader');
            const base = header ? header.getBoundingClientRect() : panel.getBoundingClientRect();
            const br = openBtn.getBoundingClientRect();
            const width = panel.offsetWidth || base.width;
            panel.style.setProperty('--ox', clamp(br.left + br.width / 2 - base.left, 24, Math.max(width - 24, 24)) + 'px');
            panel.style.setProperty('--oy', '0px');
            void panel.offsetWidth;
            panel.classList.add('is-open');
            openBtn.setAttribute('aria-expanded', 'true');
            squash(openBtn);
            window.setTimeout(() => input.focus(), 60);
        }
        function close() {
            panel.classList.remove('is-open');
            openBtn.setAttribute('aria-expanded', 'false');
            window.setTimeout(() => { panel.hidden = true; }, 240);
        }

        openBtn.addEventListener('click', () => {
            if (panel.hidden) open(); else close();
        });
        if (closeBtn) closeBtn.addEventListener('click', close);
        input.addEventListener('input', onInput);
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (current.length) { close(); window.setTimeout(() => current[0].action(), 60); }
            }
            if (e.key === 'Escape') close();
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && !panel.hidden) close();
        });
        document.addEventListener('click', e => {
            if (panel.hidden) return;
            if (!panel.contains(e.target) && !openBtn.contains(e.target)) close();
        });
    }

    /* ============ Immersive backdrop — scroll parallax ============ */
    function initBackdrop() {
        const layer = $('.bg-photo-parallax');
        if (!layer || reduceMotion()) return;
        const update = raf(() => {
            const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
            const p = clamp(window.scrollY / max, 0, 1);
            // ±2vh drift — stays inside the plate's -8% bleed
            layer.style.transform = `translate3d(0, ${((p - 0.5) * -4).toFixed(2)}vh, 0)`;
        });
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    }

    /* ============ Continuous SVG accent line ============ */
    function initAccentLine() {
        const rail = $('.accent-rail');
        const path = $('.accent-path');
        const node = $('#accentNode');
        if (!rail || !path) return;

        let len = 0;
        try { len = path.getTotalLength(); } catch (e) { len = 0; }

        const update = raf(() => {
            const docH = rail.offsetHeight || 1;
            const p = clamp((window.scrollY + window.innerHeight * 0.82) / docH, 0, 1);
            path.style.strokeDashoffset = String(1 - p);
            if (node && len) {
                try {
                    const pt = path.getPointAtLength(p * len);
                    node.style.transform = `translate(${(pt.x / 100) * rail.offsetWidth}px, ${(pt.y / 1000) * docH}px)`;
                    node.classList.add('is-live');
                } catch (e) { /* ignore */ }
            }
        });

        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    }

    /* ============ Magnetic buttons ============ */
    function bindMagnetic(el) {
        if (!el || el.dataset.magneticBound) return;
        if (!canHover() || reduceMotion()) return;
        el.dataset.magneticBound = '1';

        const move = e => {
            const r = el.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            el.style.transform = `translate3d(${(dx * 0.2).toFixed(2)}px, ${(dy * 0.24).toFixed(2)}px, 0) rotate(${(dx * 0.018).toFixed(2)}deg)`;
            el.style.setProperty('--mx', (dx * 0.34).toFixed(2) + 'px');
            el.style.setProperty('--my', (dy * 0.34).toFixed(2) + 'px');
            el.classList.add('is-magnetic');
        };
        const leave = () => {
            el.style.transform = '';
            el.classList.remove('is-magnetic');
            el.style.removeProperty('--mx');
            el.style.removeProperty('--my');
        };
        el.addEventListener('pointerenter', move);
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        el.addEventListener('blur', leave);
    }
    function initMagnetic() {
        $$('.btn-magnetic').forEach(bindMagnetic);
    }

    /* ============ 3D tilt (CSS 3D, pointer only) ============ */
    function bindTilt(frame, media) {
        if (!frame || !media) return;
        if (!canHover() || reduceMotion()) return;
        if (frame.dataset.tiltBound) return;
        frame.dataset.tiltBound = '1';
        frame.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
        frame.style.transformStyle = 'preserve-3d';

        frame.addEventListener('pointermove', e => {
            const r = frame.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            frame.style.transform = `rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg)`;
        });
        frame.addEventListener('pointerleave', () => { frame.style.transform = ''; });
    }

    /* ============ Scrollspy ============ */
    function initScrollSpy() {
        const nav = $('#mainNav');
        const links = $$('#mainNav a[data-nav]');
        if (!links.length) return;
        const glide = initGlide(nav, '.nav-link', 'is-active');
        if (!('IntersectionObserver' in window)) return;

        const targets = links
            .map(a => document.getElementById((a.getAttribute('href') || '').slice(1)))
            .filter(Boolean);

        const spy = new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (!en.isIntersecting) return;
                links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
                if (glide) glide.place();
            });
        }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
        targets.forEach(t => spy.observe(t));
    }

    /* ============ Back to top ============ */
    function initFab() {
        const fab = $('#toTopFab');
        if (!fab) return;
        const onScroll = () => fab.classList.toggle('is-visible', window.scrollY > 640);
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        fab.addEventListener('click', () => {
            squash(fab);
            window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
        });
    }

    /* ============ Graceful image fallbacks ============ */
    function initFallbacks() {
        $$('img[data-fallback]').forEach(img => {
            img.addEventListener('error', () => {
                if (img.dataset.fallbackUsed) return;
                img.dataset.fallbackUsed = '1';
                img.src = img.dataset.fallback;
            }, { once: true });
        });
        const strip = $('.studio-strip');
        if (strip) {
            $$('.strip-track img', strip).forEach(img => {
                img.addEventListener('error', () => {
                    const fig = img.closest('figure');
                    if (fig) fig.hidden = true;
                    if (!$$('figure:not([hidden])', strip).length) strip.hidden = true;
                });
            });
        }
    }

    /* ============ Init ============ */
    function init() {
        Theme.init();
        initHeader();
        initNav();
        initFab();
        initFallbacks();

        // hero + footer typography
        $$('[data-split="chars"]').forEach(splitChars);
        document.body.classList.add('hero-ready');

        renderWorkList();
        renderWorkGrid();
        initFilters();
        renderGalleryRow();

        initDocTabs();
        renderDocs('word');

        renderProcess();
        initProcessScroll();

        renderServices();
        renderToolCats();

        renderTestimonials();
        initContactForm();
        initSearch();
        initScrollSpy();

        initAccentLine();
        initBackdrop();
        initMagnetic();

        // modal close hooks
        const modal = $('#modal');
        if (modal) $$('[data-close]', modal).forEach(el => el.addEventListener('click', modalClose));

        const year = $('#year');
        if (year) year.textContent = String(new Date().getFullYear());

        observeReveals();
        initCounters();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
