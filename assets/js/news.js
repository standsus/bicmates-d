/**
 * news.js - お知らせ一覧（トップページ最新3件 & お知らせ一覧ページ絞り込み・ページネーション）
 */
(function () {
  'use strict';

  const CATEGORIES = ['すべて', '出店情報', 'イベント情報', '活動報告', '企業からのお知らせ'];
  const PER_PAGE = 6;

  function sortByDateDesc(items) {
    return items.slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
  }

  function renderTopNews(container, items) {
    const bm = window.BicMates;
    container.innerHTML = '';

    const published = sortByDateDesc(items.filter(function (item) {
      return item && item.published !== false;
    })).slice(0, 3);

    if (!published.length) {
      container.appendChild(bm.createStateMessage('現在お知らせはありません。', false));
      return;
    }

    const ul = bm.createEl('ul', 'news-list');
    published.forEach(function (item) {
      const li = bm.createEl('li', 'news-list__item');
      const link = bm.createEl('a', 'news-list__link');
      link.href = 'news-detail.html?id=' + encodeURIComponent(item.id);

      const time = bm.createEl('time', 'news-list__date', bm.formatDateDots(item.date));
      time.setAttribute('datetime', item.date || '');

      const title = bm.createEl('span', 'news-list__title', item.title || '');
      const arrow = bm.createArrowSvg('news-list__arrow');

      link.appendChild(time);
      link.appendChild(title);
      link.appendChild(arrow);
      li.appendChild(link);
      ul.appendChild(li);
    });

    container.appendChild(ul);
  }

  function initArchiveNews(container, filterContainer, paginationContainer, items) {
    const bm = window.BicMates;
    const allItems = sortByDateDesc(items.filter(function (item) {
      return item && item.published !== false;
    }));

    let currentCategory = 'すべて';
    let currentPage = 1;

    function renderFilters() {
      if (!filterContainer) return;
      filterContainer.innerHTML = '';
      CATEGORIES.forEach(function (cat) {
        const btn = bm.createEl('button', 'filter-btn' + (cat === currentCategory ? ' is-active' : ''), cat);
        btn.type = 'button';
        btn.setAttribute('aria-pressed', cat === currentCategory ? 'true' : 'false');
        btn.addEventListener('click', function () {
          currentCategory = cat;
          currentPage = 1;
          renderFilters();
          renderList();
        });
        filterContainer.appendChild(btn);
      });
    }

    function renderPagination(totalPages) {
      if (!paginationContainer) return;
      paginationContainer.innerHTML = '';
      if (totalPages <= 1) return;

      const prevBtn = bm.createEl('button', 'pagination__btn', '前へ');
      prevBtn.type = 'button';
      prevBtn.disabled = currentPage <= 1;
      prevBtn.addEventListener('click', function () {
        if (currentPage > 1) {
          currentPage -= 1;
          renderList();
        }
      });
      paginationContainer.appendChild(prevBtn);

      for (let p = 1; p <= totalPages; p += 1) {
        (function (pageNum) {
          const btn = bm.createEl('button', 'pagination__btn' + (pageNum === currentPage ? ' is-current' : ''), String(pageNum));
          btn.type = 'button';
          if (pageNum === currentPage) btn.setAttribute('aria-current', 'page');
          btn.addEventListener('click', function () {
            currentPage = pageNum;
            renderList();
          });
          paginationContainer.appendChild(btn);
        })(p);
      }

      const nextBtn = bm.createEl('button', 'pagination__btn', '次へ');
      nextBtn.type = 'button';
      nextBtn.disabled = currentPage >= totalPages;
      nextBtn.addEventListener('click', function () {
        if (currentPage < totalPages) {
          currentPage += 1;
          renderList();
        }
      });
      paginationContainer.appendChild(nextBtn);
    }

    function renderList() {
      container.innerHTML = '';
      const filtered = currentCategory === 'すべて'
        ? allItems
        : allItems.filter(function (item) {
            return item.category === currentCategory;
          });

      if (!filtered.length) {
        container.appendChild(bm.createStateMessage('該当するカテゴリーのお知らせはありません。', false));
        renderPagination(0);
        return;
      }

      const totalPages = Math.ceil(filtered.length / PER_PAGE);
      const start = (currentPage - 1) * PER_PAGE;
      const pageItems = filtered.slice(start, start + PER_PAGE);

      const ul = bm.createEl('ul', 'news-archive-list');
      pageItems.forEach(function (item) {
        const li = bm.createEl('li', 'news-archive-item');
        const link = bm.createEl('a', 'news-archive-link');
        link.href = 'news-detail.html?id=' + encodeURIComponent(item.id);

        const time = bm.createEl('time', 'news-list__date', bm.formatDateDots(item.date));
        time.setAttribute('datetime', item.date || '');

        const badge = bm.createEl('span', 'badge badge--category', item.category || 'お知らせ');
        const title = bm.createEl('span', 'news-list__title', item.title || '');
        const arrow = bm.createArrowSvg('news-list__arrow');

        link.appendChild(time);
        link.appendChild(badge);
        link.appendChild(title);
        link.appendChild(arrow);
        li.appendChild(link);
        ul.appendChild(li);
      });

      container.appendChild(ul);
      renderPagination(totalPages);
    }

    renderFilters();
    renderList();
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const bm = window.BicMates;
    const topContainer = document.querySelector('[data-news-top]');
    const archiveContainer = document.querySelector('[data-news-archive]');

    if (!topContainer && !archiveContainer) return;

    try {
      const data = await bm.fetchJson('assets/data/news.json');
      if (!Array.isArray(data)) {
        throw new Error('お知らせデータの形式が正しくありません。');
      }
      if (topContainer) {
        renderTopNews(topContainer, data);
      }
      if (archiveContainer) {
        const filterContainer = document.querySelector('[data-news-filters]');
        const paginationContainer = document.querySelector('[data-news-pagination]');
        initArchiveNews(archiveContainer, filterContainer, paginationContainer, data);
      }
    } catch (_) {
      const target = topContainer || archiveContainer;
      target.innerHTML = '';
      target.appendChild(
        bm.createStateMessage('お知らせ情報を読み込めませんでした。しばらく時間をおいて再度ご覧ください。', true)
      );
    }
  });
})();
