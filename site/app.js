/* ==========================================================================
   DAR SARH (دار صَرح) — Interactive Storefront Engine (Vanilla JS)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_CART = 'sarh_cart_v2';
  const STORAGE_LANG = 'sarh_lang_v2';
  const STORAGE_CURR = 'sarh_curr_v2';

  const state = {
    lang: localStorage.getItem(STORAGE_LANG) === 'en' ? 'en' : 'ar',
    currency: ['TRY', 'USD', 'SAR'].includes(localStorage.getItem(STORAGE_CURR))
      ? localStorage.getItem(STORAGE_CURR)
      : 'TRY',
    filter: 'all',
    selectedSizes: Object.fromEntries(PERFUMES.map((p) => [p.id, 100])),
    cart: loadCart(),
    quizStep: 0,
    quizAnswers: {},
    modalPerfumeId: null,
    modalSize: 100
  };

  function loadCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_CART) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          PERFUMES.some((p) => p.id === item.id) &&
          (item.size === 50 || item.size === 100) &&
          Number.isInteger(item.qty) &&
          item.qty > 0
      );
    } catch (_) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(state.cart));
    } catch (_) {}
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.ar[key] || key;
  }

  function getPerfume(id) {
    return PERFUMES.find((p) => p.id === id);
  }

  function pName(p) {
    return state.lang === 'ar' ? p.nameAr : p.nameEn;
  }

  function pSub(p) {
    return state.lang === 'ar' ? p.subtitleAr : p.subtitleEn;
  }

  function formatPrice(tryAmount) {
    const cfg = SARH_CONFIG.rates[state.currency] || SARH_CONFIG.rates.TRY;
    const raw = tryAmount * cfg.rate;
    const rounded = state.currency === 'TRY' ? Math.round(raw) : Math.max(1, Math.round(raw));
    const numStr = rounded.toLocaleString('en-US');
    if (state.currency === 'USD') {
      return `$${numStr}`;
    }
    const sym = state.lang === 'ar' ? cfg.symbolAr : cfg.symbolEn;
    return `${numStr} ${sym}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function quizIconSvg(name) {
    const icons = {
      crown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 18h18l-2-10-4.5 4L12 5l-2.5 7L5 8l-2 10z"/></svg>',
      briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
      gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="8" width="18" height="13" rx="1.5"/><path d="M12 8v13M3 12h18M12 8c-1.5-3-5-3-5-1s2 1 5 1zm0 0c1.5-3 5-3 5-1s-2 1-5 1z"/></svg>',
      wind: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8a2.5 2.5 0 1 1-2.5 2.5"/></svg>',
      flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3s5 4.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4.5 2.5-6 0 2 1 3 1.5 3 .5-2.5 1-5 1-7z"/></svg>',
      sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/></svg>',
      gem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3h12l4 6-10 12L2 9l4-6z"/><path d="M2 9h20M12 21l-4-12 4-6 4 6-4 12z"/></svg>',
      drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3C9 7.5 6 11 6 14.5a6 6 0 0 0 12 0C18 11 15 7.5 12 3z"/></svg>',
      moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.8 6.8 0 0 0 20 14.5z"/></svg>',
      sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
      infinity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/></svg>'
    };
    return icons[name] || icons.sparkle;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ========================================================================
     LANGUAGE & STATIC TEXT SYNC
     ======================================================================== */
  function applyLanguage() {
    const isAr = state.lang === 'ar';
    document.documentElement.lang = isAr ? 'ar' : 'en';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.title = t('docTitle');

    const langBtn = document.getElementById('langToggle');
    if (langBtn) {
      langBtn.textContent = isAr ? 'EN' : 'العربية';
      langBtn.setAttribute('aria-label', isAr ? 'Switch to English' : 'التبديل إلى العربية');
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', t(key));
    });

    // Update corporate quantity select options cleanly
    const qtySel = document.getElementById('corpQty');
    if (qtySel) {
      const opts = isAr
        ? [
            ['10-25', '10 – 25 زجاجة (هدايا خاصة)'],
            ['25-100', '25 – 100 زجاجة (تخصيص شعار / مناسبات)'],
            ['100+', 'أكثر من 100 زجاجة (شركات وكبار الشخصيات)']
          ]
        : [
            ['10-25', '10 – 25 Bottles (Private Gifting)'],
            ['25-100', '25 – 100 Bottles (Custom Foil / Events)'],
            ['100+', '100+ Bottles (Corporate VIP Suites)']
          ];
      const current = qtySel.value || '25-100';
      qtySel.innerHTML = opts
        .map(([val, label]) => `<option value="${val}" ${val === current ? 'selected' : ''}>${escapeHtml(label)}</option>`)
        .join('');
    }

    const sizeSel = document.getElementById('corpSize');
    if (sizeSel) {
      const opts = isAr
        ? [
            ['100ml', '100 مل (الحجم الملكي)'],
            ['50ml', '50 مل (حجم الهدايا والتوزيعات)'],
            ['mix', 'مزيج من 50 مل و 100 مل']
          ]
        : [
            ['100ml', '100ml (Signature Flacon)'],
            ['50ml', '50ml (Gifting Edition)'],
            ['mix', 'Mixed 50ml & 100ml']
          ];
      const current = sizeSel.value || '100ml';
      sizeSel.innerHTML = opts
        .map(([val, label]) => `<option value="${val}" ${val === current ? 'selected' : ''}>${escapeHtml(label)}</option>`)
        .join('');
    }

    renderCurrencyButtons();
    renderCollection();
    renderQuiz();
    renderCart();
    if (state.modalPerfumeId) {
      renderModalContent();
    }
  }

  function renderCurrencyButtons() {
    document.querySelectorAll('.curr-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.curr === state.currency);
    });
  }

  /* ========================================================================
     COLLECTION RENDERING & FILTERING
     ======================================================================== */
  function renderCollection() {
    const grid = document.getElementById('perfumeGrid');
    if (!grid) return;

    const list =
      state.filter === 'all'
        ? PERFUMES
        : PERFUMES.filter((p) => p.categories.includes(state.filter));

    grid.innerHTML = list
      .map((p) => {
        const size = state.selectedSizes[p.id] || 100;
        const priceStr = formatPrice(p.prices[size]);
        const name = pName(p);
        const sub = pSub(p);
        const badge = state.lang === 'ar' ? p.badgeAr : p.badgeEn;
        const desc = state.lang === 'ar' ? p.descAr : p.descEn;
        const longevity = state.lang === 'ar' ? p.longevityAr : p.longevityEn;
        const notesPreview = state.lang === 'ar' ? p.notes.topAr : p.notes.topEn;
        const notesLbl = state.lang === 'ar' ? 'أبرز النوتات:' : 'Key Notes:';

        return `
          <article class="perfume-card" data-id="${p.id}">
            <div class="card-media" data-action="open-modal" data-id="${p.id}" role="button" tabindex="0" aria-label="${escapeHtml(name)}">
              <img src="${p.image}" alt="SARH ${escapeHtml(p.nameEn)} - ${escapeHtml(p.nameAr)}" loading="lazy" width="832" height="1248">
              <div class="card-top-badges">
                <span class="card-num">N° ${p.number}</span>
                <span class="card-tag">${escapeHtml(badge)}</span>
              </div>
              <span class="card-spec-pill">${p.concentration} · ${escapeHtml(longevity)}</span>
            </div>
            <div class="card-body">
              <div class="card-title-row">
                <h3 class="card-name">${escapeHtml(name)}</h3>
                <span class="card-code">${escapeHtml(p.code)}</span>
              </div>
              <div class="card-sub">${escapeHtml(sub)}</div>
              <p class="card-desc">${escapeHtml(desc)}</p>
              <div class="card-notes-preview">
                <strong>${notesLbl}</strong> ${escapeHtml(notesPreview)}
              </div>
              <div class="card-purchase">
                <div class="size-price-row">
                  <div class="size-toggle" role="group" aria-label="${t('modalChooseSize')}">
                    <button type="button" class="size-opt ${size === 50 ? 'active' : ''}" data-action="set-size" data-id="${p.id}" data-size="50">${t('size50')}</button>
                    <button type="button" class="size-opt ${size === 100 ? 'active' : ''}" data-action="set-size" data-id="${p.id}" data-size="100">${t('size100')}</button>
                  </div>
                  <div class="card-price" dir="ltr">${escapeHtml(priceStr)}</div>
                </div>
                <div class="card-actions">
                  <button type="button" class="btn btn-outline btn-sm" data-action="open-modal" data-id="${p.id}">
                    ${escapeHtml(t('cardNotesBtn'))}
                  </button>
                  <button type="button" class="btn btn-gold btn-sm" data-action="add-cart" data-id="${p.id}">
                    ${escapeHtml(t('cardAddBtn'))}
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* ========================================================================
     SCENT FINDER QUIZ (3 QUESTIONS -> PERSONALIZED MATCH)
     ======================================================================== */
  function scorePerfumes(answers) {
    const scored = PERFUMES.map((p) => {
      let score = 58;
      if (answers.occasion && p.quizProfile.occasions.includes(answers.occasion)) {
        score += p.quizProfile.occasions[0] === answers.occasion ? 16 : 10;
      }
      if (answers.character && p.quizProfile.characters.includes(answers.character)) {
        score += p.quizProfile.characters[0] === answers.character ? 18 : 11;
      }
      if (answers.time && p.quizProfile.times.includes(answers.time)) {
        score += p.quizProfile.times[0] === answers.time ? 10 : 6;
      }
      return { perfume: p, score: Math.min(99, score) };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored;
  }

  function renderQuiz() {
    const shell = document.getElementById('quizShell');
    if (!shell) return;

    if (state.quizStep < QUIZ_QUESTIONS.length) {
      const q = QUIZ_QUESTIONS[state.quizStep];
      const pct = Math.round(((state.quizStep + 1) / QUIZ_QUESTIONS.length) * 100);
      const stepLbl = state.lang === 'ar' ? q.stepAr : q.stepEn;
      const title = state.lang === 'ar' ? q.titleAr : q.titleEn;

      shell.innerHTML = `
        <div class="quiz-progress-wrap">
          <span class="quiz-step-text">${escapeHtml(stepLbl)}</span>
          <div class="quiz-bar"><div class="quiz-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <h3 class="quiz-question">${escapeHtml(title)}</h3>
        <div class="quiz-options">
          ${q.options
            .map((opt) => {
              const oTitle = state.lang === 'ar' ? opt.titleAr : opt.titleEn;
              const oDesc = state.lang === 'ar' ? opt.descAr : opt.descEn;
              return `
                <button type="button" class="quiz-option" data-quiz-q="${q.id}" data-quiz-val="${opt.value}">
                  <span class="quiz-opt-icon">${quizIconSvg(opt.icon)}</span>
                  <span>
                    <strong class="quiz-opt-title">${escapeHtml(oTitle)}</strong>
                    <span class="quiz-opt-desc">${escapeHtml(oDesc)}</span>
                  </span>
                </button>
              `;
            })
            .join('')}
        </div>
        <div class="quiz-footer">
          ${
            state.quizStep > 0
              ? `<button type="button" class="btn btn-outline btn-sm" id="quizBackBtn">${escapeHtml(t('quizBack'))}</button>`
              : '<span></span>'
          }
          <span class="quiz-step-text" dir="ltr">${pct}%</span>
        </div>
      `;
    } else {
      const ranked = scorePerfumes(state.quizAnswers);
      const top = ranked[0];
      const second = ranked[1];
      const p = top.perfume;
      const p2 = second.perfume;
      const isAr = state.lang === 'ar';

      shell.innerHTML = `
        <div class="quiz-result">
          <div class="quiz-result-img">
            <img src="${p.image}" alt="SARH ${escapeHtml(p.nameEn)}">
          </div>
          <div>
            <span class="quiz-match-pill">${escapeHtml(t('quizTopResult'))} · ${top.score}%</span>
            <h3 class="quiz-result-name">${escapeHtml(pName(p))} <span class="card-code">${escapeHtml(p.code)}</span></h3>
            <p class="card-sub">${escapeHtml(pSub(p))} · ${escapeHtml(isAr ? p.familyAr : p.familyEn)}</p>
            <p style="color:var(--ivory-soft);font-size:.95rem">${escapeHtml(isAr ? p.descAr : p.descEn)}</p>
            <div class="quiz-result-notes">
              <div class="note-box"><span>${escapeHtml(t('modalTop'))}</span><p>${escapeHtml(isAr ? p.notes.topAr : p.notes.topEn)}</p></div>
              <div class="note-box"><span>${escapeHtml(t('modalHeart'))}</span><p>${escapeHtml(isAr ? p.notes.heartAr : p.notes.heartEn)}</p></div>
              <div class="note-box"><span>${escapeHtml(t('modalBase'))}</span><p>${escapeHtml(isAr ? p.notes.baseAr : p.notes.baseEn)}</p></div>
            </div>
            <div class="quiz-result-actions">
              <button type="button" class="btn btn-gold btn-sm" data-action="quiz-add" data-id="${p.id}" data-size="100">
                ${escapeHtml(t('quizAddMatch'))} (100ml · ${escapeHtml(formatPrice(p.prices[100]))})
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-action="quiz-add" data-id="${p.id}" data-size="50">
                50ml · ${escapeHtml(formatPrice(p.prices[50]))}
              </button>
              <button type="button" class="btn btn-outline btn-sm" id="quizRestartBtn">
                ${escapeHtml(t('quizRestart'))}
              </button>
            </div>
          </div>
        </div>
        <div class="quiz-runner-up">
          <span>${escapeHtml(t('quizAlsoLike'))} <strong style="color:var(--gold-bright)">${escapeHtml(pName(p2))} (${escapeHtml(p2.code)})</strong> — ${escapeHtml(pSub(p2))}</span>
          <button type="button" class="btn btn-outline btn-sm" data-action="open-modal" data-id="${p2.id}">
            ${escapeHtml(t('quizViewDetails'))}
          </button>
        </div>
      `;
    }
  }

  /* ========================================================================
     PERFUME DETAIL MODAL
     ======================================================================== */
  function openModal(id) {
    const p = getPerfume(id);
    if (!p) return;
    state.modalPerfumeId = id;
    state.modalSize = state.selectedSizes[id] || 100;
    renderModalContent();
    const backdrop = document.getElementById('perfumeModal');
    if (backdrop) {
      backdrop.classList.add('open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
    }
  }

  function closeModal() {
    const backdrop = document.getElementById('perfumeModal');
    if (backdrop) {
      backdrop.classList.remove('open');
      backdrop.setAttribute('aria-hidden', 'true');
    }
    state.modalPerfumeId = null;
    if (!document.getElementById('cartDrawer')?.classList.contains('open')) {
      document.body.classList.remove('no-scroll');
    }
  }

  function renderModalContent() {
    const body = document.getElementById('modalBody');
    const p = getPerfume(state.modalPerfumeId);
    if (!body || !p) return;
    const isAr = state.lang === 'ar';
    const priceStr = formatPrice(p.prices[state.modalSize]);

    body.innerHTML = `
      <div class="modal-grid">
        <div class="modal-media">
          <img src="${p.image}" alt="SARH ${escapeHtml(p.nameEn)}">
        </div>
        <div class="modal-content">
          <span class="card-num" style="display:inline-block;margin-bottom:10px">N° ${p.number} · ${escapeHtml(isAr ? p.genderAr : p.genderEn)}</span>
          <div class="card-title-row">
            <h2 class="card-name" style="font-size:2.1rem">${escapeHtml(pName(p))}</h2>
            <span class="card-code">${escapeHtml(p.code)}</span>
          </div>
          <p class="card-sub">${escapeHtml(pSub(p))}</p>
          <p style="font-size:.93rem;color:var(--ivory-soft);margin-bottom:14px">${escapeHtml(isAr ? p.descAr : p.descEn)}</p>

          <div class="modal-specs-row">
            <div class="mini-spec"><span>${escapeHtml(t('modalConcentration'))}</span><strong>${p.concentration}</strong></div>
            <div class="mini-spec"><span>${escapeHtml(t('modalLongevity'))}</span><strong>${escapeHtml(isAr ? p.longevityAr : p.longevityEn)}</strong></div>
            <div class="mini-spec"><span>${escapeHtml(t('modalBottle'))}</span><strong>${escapeHtml(t('modalBottleVal'))}</strong></div>
          </div>

          <div class="quiz-result-notes" style="margin-block:14px">
            <div class="note-box"><span>${escapeHtml(t('modalTop'))}</span><p>${escapeHtml(isAr ? p.notes.topAr : p.notes.topEn)}</p></div>
            <div class="note-box"><span>${escapeHtml(t('modalHeart'))}</span><p>${escapeHtml(isAr ? p.notes.heartAr : p.notes.heartEn)}</p></div>
            <div class="note-box"><span>${escapeHtml(t('modalBase'))}</span><p>${escapeHtml(isAr ? p.notes.baseAr : p.notes.baseEn)}</p></div>
          </div>

          <div class="meters-wrap">
            <div class="meter-row"><span>${escapeHtml(t('modalSillage'))}</span><div class="meter-track"><div class="meter-fill" style="width:${p.sillage}%"></div></div><strong dir="ltr">${p.sillage}%</strong></div>
            <div class="meter-row"><span>${escapeHtml(t('modalStay'))}</span><div class="meter-track"><div class="meter-fill" style="width:${p.longevityScore}%"></div></div><strong dir="ltr">${p.longevityScore}%</strong></div>
            <div class="meter-row"><span>${escapeHtml(t('modalWarmth'))}</span><div class="meter-track"><div class="meter-fill" style="width:${p.warmth}%"></div></div><strong dir="ltr">${p.warmth}%</strong></div>
          </div>

          <div class="size-price-row" style="margin-bottom:14px">
            <div class="size-toggle">
              <button type="button" class="size-opt ${state.modalSize === 50 ? 'active' : ''}" data-action="modal-size" data-size="50">${t('size50')}</button>
              <button type="button" class="size-opt ${state.modalSize === 100 ? 'active' : ''}" data-action="modal-size" data-size="100">${t('size100')}</button>
            </div>
            <div class="card-price" dir="ltr">${escapeHtml(priceStr)}</div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <button type="button" class="btn btn-gold btn-sm" data-action="modal-add">${escapeHtml(t('modalAdd'))}</button>
            <button type="button" class="btn btn-wa btn-sm" data-action="modal-direct-wa">${escapeHtml(t('modalDirectWa'))}</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     SHOPPING CART & DIRECT WHATSAPP ORDER
     ======================================================================== */
  function addToCart(id, size, openDrawerAfter = false) {
    const p = getPerfume(id);
    if (!p) return;
    const vol = size === 50 ? 50 : 100;
    const existing = state.cart.find((item) => item.id === id && item.size === vol);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id, size: vol, qty: 1 });
    }
    saveCart();
    renderCart();
    const label = `${pName(p)} (${vol}ml) — ${t('cardAddedBtn')}`;
    showToast(label);
    if (openDrawerAfter) openCart();
  }

  function updateCartQty(id, size, delta) {
    const idx = state.cart.findIndex((i) => i.id === id && i.size === size);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveCart();
    renderCart();
  }

  function removeCartItem(id, size) {
    state.cart = state.cart.filter((i) => !(i.id === id && i.size === size));
    saveCart();
    renderCart();
  }

  function cartTotals() {
    let count = 0;
    let totalTry = 0;
    state.cart.forEach((item) => {
      const p = getPerfume(item.id);
      if (!p) return;
      count += item.qty;
      totalTry += p.prices[item.size] * item.qty;
    });
    return { count, totalTry };
  }

  function openCart() {
    document.getElementById('drawerBackdrop')?.classList.add('open');
    document.getElementById('cartDrawer')?.classList.add('open');
    document.body.classList.add('no-scroll');
  }

  function closeCart() {
    document.getElementById('drawerBackdrop')?.classList.remove('open');
    document.getElementById('cartDrawer')?.classList.remove('open');
    if (!state.modalPerfumeId) {
      document.body.classList.remove('no-scroll');
    }
  }

  function renderCart() {
    const { count, totalTry } = cartTotals();
    const badge = document.getElementById('cartCount');
    if (badge) badge.textContent = String(count);

    const itemsWrap = document.getElementById('cartItems');
    const checkoutWrap = document.getElementById('cartCheckoutWrap');
    const footWrap = document.getElementById('cartDrawerFoot');
    const subEl = document.getElementById('cartSubtotalVal');

    if (!itemsWrap) return;

    if (state.cart.length === 0) {
      itemsWrap.innerHTML = `
        <div class="cart-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>
          <h3 style="font-family:var(--font-display);font-size:1.4rem;color:var(--gold);margin-bottom:8px">${escapeHtml(t('cartEmptyTitle'))}</h3>
          <p style="font-size:.9rem;color:var(--muted)">${escapeHtml(t('cartEmptyDesc'))}</p>
        </div>
      `;
      if (checkoutWrap) checkoutWrap.style.display = 'none';
      if (footWrap) footWrap.style.display = 'none';
      return;
    }

    if (checkoutWrap) checkoutWrap.style.display = 'flex';
    if (footWrap) footWrap.style.display = 'flex';
    if (subEl) subEl.textContent = formatPrice(totalTry);

    itemsWrap.innerHTML = `
      <div class="cart-gift-banner">${escapeHtml(t('cartGiftBanner'))}</div>
      ${state.cart
        .map((item) => {
          const p = getPerfume(item.id);
          if (!p) return '';
          const linePrice = formatPrice(p.prices[item.size] * item.qty);
          return `
            <div class="cart-item">
              <img src="${p.image}" alt="${escapeHtml(p.nameEn)}">
              <div>
                <div class="cart-item-title">${escapeHtml(pName(p))} <span style="font-family:var(--font-latin);font-size:.78rem;color:var(--muted)">${escapeHtml(p.code)}</span></div>
                <div class="cart-item-meta">${item.size}ml · ${p.concentration} · <strong dir="ltr">${escapeHtml(linePrice)}</strong></div>
                <div class="qty-ctrl">
                  <button type="button" data-action="qty-dec" data-id="${p.id}" data-size="${item.size}" aria-label="-">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-action="qty-inc" data-id="${p.id}" data-size="${item.size}" aria-label="+">+</button>
                </div>
              </div>
              <button type="button" class="cart-remove" data-action="remove-item" data-id="${p.id}" data-size="${item.size}" aria-label="Remove">✕</button>
            </div>
          `;
        })
        .join('')}
    `;
  }

  function buildWhatsAppOrderText() {
    const name = (document.getElementById('custName')?.value || '').trim();
    const city = (document.getElementById('custCity')?.value || '').trim();
    const note = (document.getElementById('custNote')?.value || '').trim();
    const { totalTry } = cartTotals();

    const isAr = state.lang === 'ar';
    const lines = [];

    if (isAr) {
      lines.push('✨ *طلب جديد — دار صَرح للعطور (SARH)* ✨');
      lines.push('━━━━━━━━━━━━━━━━━━');
      state.cart.forEach((item, i) => {
        const p = getPerfume(item.id);
        if (!p) return;
        const unitPrice = formatPrice(p.prices[item.size] * item.qty);
        lines.push(`${i + 1}. *${p.nameAr} (${p.code})* — الحجم: ${item.size}ml × الكمية: ${item.qty} (${unitPrice})`);
      });
      lines.push('━━━━━━━━━━━━━━━━━━');
      lines.push(`💰 *المجموع التقديري:* ${formatPrice(totalTry)}`);
      lines.push(`👤 *الاسم:* ${name || '—'}`);
      lines.push(`📍 *المدينة:* ${city || '—'}`);
      if (note) lines.push(`📝 *ملاحظات:* ${note}`);
      lines.push('🎁 يشمل عينة التجربة المجانية.');
      lines.push('أرجو تأكيد الطلب وتفاصيل الشحن، شكراً لكم.');
    } else {
      lines.push('✨ *New Order — SARH Parfums* ✨');
      lines.push('━━━━━━━━━━━━━━━━━━');
      state.cart.forEach((item, i) => {
        const p = getPerfume(item.id);
        if (!p) return;
        const unitPrice = formatPrice(p.prices[item.size] * item.qty);
        lines.push(`${i + 1}. *${p.nameEn} (${p.nameAr})* — Size: ${item.size}ml × Qty: ${item.qty} (${unitPrice})`);
      });
      lines.push('━━━━━━━━━━━━━━━━━━');
      lines.push(`💰 *Estimated Total:* ${formatPrice(totalTry)}`);
      lines.push(`👤 *Name:* ${name || '—'}`);
      lines.push(`📍 *City:* ${city || '—'}`);
      if (note) lines.push(`📝 *Notes:* ${note}`);
      lines.push('🎁 Includes complimentary discovery sample.');
      lines.push('Please confirm order & delivery details. Thank you!');
    }

    return { text: lines.join('\n'), name, city };
  }

  function submitWhatsAppCart() {
    const errEl = document.getElementById('cartError');
    const { text, name, city } = buildWhatsAppOrderText();

    if (!name || !city) {
      if (errEl) {
        errEl.textContent = t('cartValidationErr');
        errEl.classList.add('show');
      }
      if (!name) document.getElementById('custName')?.focus();
      else document.getElementById('custCity')?.focus();
      return;
    }

    if (errEl) errEl.classList.remove('show');
    const url = `https://wa.me/${SARH_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener');
  }

  function copyOrderMessage() {
    const { text } = buildWhatsAppOrderText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(t('cartCopied')));
    } else {
      showToast(t('cartCopied'));
    }
  }

  function submitCorporateForm(e) {
    e.preventDefault();
    const org = (document.getElementById('corpName')?.value || '').trim();
    const contact = (document.getElementById('corpContact')?.value || '').trim();
    const qty = document.getElementById('corpQty')?.value || '25-100';
    const size = document.getElementById('corpSize')?.value || '100ml';
    const city = (document.getElementById('corpCity')?.value || '').trim();
    const notes = (document.getElementById('corpNotes')?.value || '').trim();

    const isAr = state.lang === 'ar';
    const lines = isAr
      ? [
          '🏛️ *طلب هدايا شركات / مناسبة خاصة — دار صَرح (SARH)*',
          '━━━━━━━━━━━━━━━━━━',
          `🏢 *الشركة / المناسبة:* ${org || '—'}`,
          `👤 *الاسم:* ${contact || '—'}`,
          `📦 *الكمية التقديرية:* ${qty}`,
          `🧴 *الحجم المفضّل:* ${size}`,
          `📍 *المدينة / الدولة:* ${city || '—'}`,
          notes ? `📝 *تفاصيل إضافية:* ${notes}` : '',
          'نرجو تزويدنا بعرض السعر وخيارات التغليف والتخصيص.'
        ].filter(Boolean)
      : [
          '🏛️ *Corporate Gifting / Bespoke Order — SARH Parfums*',
          '━━━━━━━━━━━━━━━━━━',
          `🏢 *Company / Event:* ${org || '—'}`,
          `👤 *Contact Name:* ${contact || '—'}`,
          `📦 *Estimated Quantity:* ${qty}`,
          `🧴 *Preferred Volume:* ${size}`,
          `📍 *City / Country:* ${city || '—'}`,
          notes ? `📝 *Additional Details:* ${notes}` : '',
          'Please share bespoke volume pricing and custom packaging options.'
        ].filter(Boolean);

    const url = `https://wa.me/${SARH_CONFIG.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
  }

  /* ========================================================================
     EVENT DELEGATION & INITIALIZATION
     ======================================================================== */
  function bindEvents() {
    // Language toggle
    document.getElementById('langToggle')?.addEventListener('click', () => {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      localStorage.setItem(STORAGE_LANG, state.lang);
      applyLanguage();
    });

    // Currency buttons
    document.querySelectorAll('.curr-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currency = btn.dataset.curr;
        localStorage.setItem(STORAGE_CURR, state.currency);
        renderCurrencyButtons();
        renderCollection();
        renderQuiz();
        renderCart();
        if (state.modalPerfumeId) renderModalContent();
      });
    });

    // Filter pills
    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.filter = pill.dataset.filter;
        document.querySelectorAll('.filter-pill').forEach((el) => el.classList.remove('active'));
        pill.classList.add('active');
        renderCollection();
      });
    });

    // Mobile nav toggle
    const menuBtn = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    menuBtn?.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    navLinks?.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuBtn?.setAttribute('aria-expanded', 'false');
      });
    });

    // Open / Close Cart
    document.getElementById('openCartBtn')?.addEventListener('click', openCart);
    document.getElementById('closeCartBtn')?.addEventListener('click', closeCart);
    document.getElementById('drawerBackdrop')?.addEventListener('click', closeCart);
    document.getElementById('cartWaBtn')?.addEventListener('click', submitWhatsAppCart);
    document.getElementById('cartCopyBtn')?.addEventListener('click', copyOrderMessage);

    // Clear validation error on typing
    ['custName', 'custCity'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => {
        document.getElementById('cartError')?.classList.remove('show');
      });
    });

    // Close modal
    document.getElementById('closeModalBtn')?.addEventListener('click', closeModal);
    document.getElementById('perfumeModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'perfumeModal') closeModal();
    });

    // Corporate form
    document.getElementById('corporateForm')?.addEventListener('submit', submitCorporateForm);

    // Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeCart();
      }
    });

    // Global click delegation for dynamic elements
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action], [data-quiz-val], #quizBackBtn, #quizRestartBtn');
      if (!target) return;

      if (target.id === 'quizBackBtn') {
        state.quizStep = Math.max(0, state.quizStep - 1);
        renderQuiz();
        return;
      }

      if (target.id === 'quizRestartBtn') {
        state.quizStep = 0;
        state.quizAnswers = {};
        renderQuiz();
        return;
      }

      if (target.dataset.quizVal) {
        state.quizAnswers[target.dataset.quizQ] = target.dataset.quizVal;
        state.quizStep += 1;
        renderQuiz();
        return;
      }

      const action = target.dataset.action;
      const id = target.dataset.id;

      if (action === 'set-size') {
        state.selectedSizes[id] = Number(target.dataset.size);
        renderCollection();
      } else if (action === 'add-cart') {
        addToCart(id, state.selectedSizes[id] || 100, false);
      } else if (action === 'open-modal') {
        openModal(id);
      } else if (action === 'quiz-add') {
        addToCart(id, Number(target.dataset.size) || 100, true);
      } else if (action === 'modal-size') {
        state.modalSize = Number(target.dataset.size);
        renderModalContent();
      } else if (action === 'modal-add') {
        addToCart(state.modalPerfumeId, state.modalSize, true);
        closeModal();
      } else if (action === 'modal-direct-wa') {
        const p = getPerfume(state.modalPerfumeId);
        if (!p) return;
        const msg =
          state.lang === 'ar'
            ? `✨ السلام عليكم دار صَرح، أرغب بطلب عطر *${p.nameAr} (${p.code})* حجم *${state.modalSize}ml* (${formatPrice(p.prices[state.modalSize])}).`
            : `✨ Hello SARH Parfums, I would like to order *${p.nameEn} (${p.nameAr})* — *${state.modalSize}ml* (${formatPrice(p.prices[state.modalSize])}).`;
        window.open(`https://wa.me/${SARH_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      } else if (action === 'qty-inc') {
        updateCartQty(id, Number(target.dataset.size), 1);
      } else if (action === 'qty-dec') {
        updateCartQty(id, Number(target.dataset.size), -1);
      } else if (action === 'remove-item') {
        removeCartItem(id, Number(target.dataset.size));
      }
    });

    // Keyboard activation for card media
    document.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card-media[data-action="open-modal"]')) {
        e.preventDefault();
        openModal(e.target.dataset.id);
      }
    });

    // Header scroll & progress bar
    const header = document.getElementById('siteHeader');
    const prog = document.getElementById('scrollProgress');
    const onScroll = () => {
      const y = window.scrollY;
      header?.classList.toggle('scrolled', y > 36);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (prog) prog.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Intersection Observer for subtle reveal animations
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    } else {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    applyLanguage();
  });
})();
