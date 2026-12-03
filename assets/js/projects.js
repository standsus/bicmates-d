/**
 * projects.js - 活動・実績一覧（カテゴリー絞り込み・新しい順・拡大詳細モーダル）
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', async function () {
    const bm = window.BicMates;
    const gridEl = document.querySelector('[data-projects-grid]');
    const filterEl = document.querySelector('[data-projects-filters]');
    const modalOverlay = document.querySelector('[data-project-modal]');
    const modalCloseBtn = document.querySelector('[data-modal-close]');
    const modalImg = document.querySelector('[data-modal-img]');
    const modalMeta = document.querySelector('[data-modal-meta]');
    const modalTitle = document.querySelector('[data-modal-title]');
    const modalBody = document.querySelector('[data-modal-body]');

    if (!gridEl) return;

    let allItems = [];
    let currentCategory = 'すべて';
    let lastFocusedEl = null;

    function openModal(item, triggerEl) {
      if (!modalOverlay) return;
      lastFocusedEl = triggerEl || document.activeElement;

      if (modalImg && bm.isSafeRelativePath(item.image)) {
        modalImg.src = item.image;
        modalImg.alt = item.imageAlt || item.title || '';
      }
      if (modalMeta) {
        modalMeta.innerHTML = '';
        const dateEl = bm.createEl('time', 'project-card__date', bm.formatDateDots(item.date));
        dateEl.setAttribute('datetime', item.date || '');
        const badge = bm.createEl('span', 'badge badge--category', item.category || '活動');
        modalMeta.appendChild(dateEl);
        modalMeta.appendChild(badge);
      }
      if (modalTitle) {
        modalTitle.textContent = item.title || '';
      }
      if (modalBody) {
        modalBody.textContent = item.details || item.summary || '';
      }

      modalOverlay.classList.add('is-open');
      modalOverlay.removeAttribute('hidden');
      document.body.style.overflow = 'hidden';
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeModal() {
      if (!modalOverlay) return;
      modalOverlay.classList.remove('is-open');
      modalOverlay.setAttribute('hidden', '');
      document.body.style.overflow = '';
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    }

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }
    if (modalOverlay) {
      modalOverlay.addEventListener('click', function (event) {
        if (event.target === modalOverlay) closeModal();
      });
    }
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('is-open')) {
        closeModal();
      }
    });

    function renderFilters() {
      if (!filterEl) return;
      const categorySet = ['すべて'];
      allItems.forEach(function (item) {
        if (item.category && !categorySet.includes(item.category)) {
          categorySet.push(item.category);
        }
      });

      filterEl.innerHTML = '';
      categorySet.forEach(function (cat) {
        const btn = bm.createEl('button', 'filter-btn' + (cat === currentCategory ? ' is-active' : ''), cat);
        btn.type = 'button';
        btn.setAttribute('aria-pressed', cat === currentCategory ? 'true' : 'false');
        btn.addEventListener('click', function () {
          currentCategory = cat;
          renderFilters();
          renderGrid();
        });
        filterEl.appendChild(btn);
      });
    }

    function renderGrid() {
      gridEl.innerHTML = '';
      const filtered = currentCategory === 'すべて'
        ? allItems
        : allItems.filter(function (item) {
            return item.category === currentCategory;
          });

      if (!filtered.length) {
        gridEl.appendChild(bm.createStateMessage('該当するカテゴリーの活動情報はまだありません。', false));
        return;
      }

      filtered.forEach(function (item) {
        const card = bm.createEl('article', 'project-card');

        const thumbBtn = bm.createEl('button', 'project-card__thumb-btn');
        thumbBtn.type = 'button';
        thumbBtn.setAttribute('aria-label', (item.title || '活動写真') + 'を拡大して詳細を見る');
        thumbBtn.addEventListener('click', function () {
          openModal(item, thumbBtn);
        });

        if (bm.isSafeRelativePath(item.image)) {
          const img = bm.createEl('img', 'project-card__img');
          img.src = item.image;
          img.alt = item.imageAlt || item.title || '';
          img.loading = 'lazy';
          thumbBtn.appendChild(img);
        }
        thumbBtn.appendChild(bm.createEl('span', 'project-card__zoom-hint', '拡大・詳細'));

        const body = bm.createEl('div', 'project-card__body');
        const meta = bm.createEl('div', 'project-card__meta');
        const time = bm.createEl('time', 'project-card__date', bm.formatDateDots(item.date));
        time.setAttribute('datetime', item.date || '');
        const badge = bm.createEl('span', 'badge badge--category', item.category || '活動');
        meta.appendChild(time);
        meta.appendChild(badge);

        const title = bm.createEl('h2', 'project-card__title', item.title || '');
        const summary = bm.createEl('p', 'project-card__summary', item.summary || '');

        const detailBtn = bm.createEl('button', 'project-card__detail-btn', '詳しく見る');
        detailBtn.type = 'button';
        detailBtn.appendChild(bm.createArrowSvg(''));
        detailBtn.addEventListener('click', function () {
          openModal(item, detailBtn);
        });

        body.appendChild(meta);
        body.appendChild(title);
        body.appendChild(summary);
        body.appendChild(detailBtn);

        card.appendChild(thumbBtn);
        card.appendChild(body);
        gridEl.appendChild(card);
      });
    }

    try {
      const data = await bm.fetchJson('assets/data/projects.json');
      if (!Array.isArray(data)) throw new Error('形式エラー');
      allItems = data
        .filter(function (item) {
          return item && item.published !== false;
        })
        .sort(function (a, b) {
          return String(b.date || '').localeCompare(String(a.date || ''));
        });

      renderFilters();
      renderGrid();
    } catch (_) {
      gridEl.innerHTML = '';
      gridEl.appendChild(
        bm.createStateMessage('活動・実績データを読み込めませんでした。しばらく時間をおいて再度ご覧ください。', true)
      );
    }
  });
})();
