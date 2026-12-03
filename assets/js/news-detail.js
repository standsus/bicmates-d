/**
 * news-detail.js - お知らせ詳細記事表示（クエリパラメータ検証・安全なテキスト描画）
 */
(function () {
  'use strict';

  function renderNotFound(container, message) {
    const bm = window.BicMates;
    container.innerHTML = '';
    const box = bm.createStateMessage(message, true);
    const wrap = bm.createEl('div', 'news-detail__footer');
    const backLink = bm.createEl('a', 'btn btn--outline', 'お知らせ一覧へ戻る');
    backLink.href = 'news.html';
    backLink.appendChild(bm.createArrowSvg('btn__arrow'));
    wrap.appendChild(backLink);
    container.appendChild(box);
    container.appendChild(wrap);
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const bm = window.BicMates;
    const container = document.querySelector('[data-news-detail]');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const rawId = params.get('id') || '';

    // クエリパラメータの安全な形式検証
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(rawId)) {
      renderNotFound(container, '指定されたお知らせ記事が見つかりませんでした。URLをご確認のうえ、お知らせ一覧からお選びください。');
      return;
    }

    try {
      const data = await bm.fetchJson('assets/data/news.json');
      if (!Array.isArray(data)) {
        throw new Error('データ形式エラー');
      }

      const article = data.find(function (item) {
        return item && item.id === rawId && item.published !== false;
      });

      if (!article) {
        renderNotFound(container, '指定された記事は存在しないか、公開が終了しています。');
        return;
      }

      document.title = (article.title || 'お知らせ詳細') + ' | 株式会社ビックメイツ';

      const breadcrumbTitle = document.querySelector('[data-breadcrumb-current]');
      if (breadcrumbTitle) {
        breadcrumbTitle.textContent = article.title || 'お知らせ詳細';
      }

      container.innerHTML = '';
      const articleEl = bm.createEl('article', 'news-detail-article');

      const meta = bm.createEl('div', 'news-detail__meta');
      const time = bm.createEl('time', 'news-detail__date', bm.formatDateDots(article.date));
      time.setAttribute('datetime', article.date || '');
      const badge = bm.createEl('span', 'badge badge--category', article.category || 'お知らせ');
      meta.appendChild(time);
      meta.appendChild(badge);
      articleEl.appendChild(meta);

      const h1 = bm.createEl('h1', 'news-detail__title', article.title || '');
      articleEl.appendChild(h1);

      if (article.image && bm.isSafeRelativePath(article.image)) {
        const figure = bm.createEl('figure', 'news-detail__figure');
        const img = bm.createEl('img', 'news-detail__img');
        img.src = article.image;
        img.alt = article.imageAlt || article.title || 'お知らせ関連写真';
        img.loading = 'lazy';
        figure.appendChild(img);
        articleEl.appendChild(figure);
      }

      const bodyWrap = bm.createEl('div', 'news-detail__body');
      const paragraphs = Array.isArray(article.body) ? article.body : [String(article.body || '')];
      paragraphs.forEach(function (paraText) {
        if (typeof paraText === 'string' && paraText.trim()) {
          bodyWrap.appendChild(bm.createEl('p', '', paraText));
        }
      });
      articleEl.appendChild(bodyWrap);

      const footer = bm.createEl('div', 'news-detail__footer');
      const backBtn = bm.createEl('a', 'btn btn--outline', 'お知らせ一覧へ戻る');
      backBtn.href = 'news.html';
      backBtn.appendChild(bm.createArrowSvg('btn__arrow'));
      footer.appendChild(backBtn);
      if (bm.isSafeHttpsUrl(article.sourceUrl)) { const a=bm.createEl('a','btn btn--outline','公式サイトの掲載情報'); a.href=article.sourceUrl; footer.appendChild(a); }
      articleEl.appendChild(footer);

      container.appendChild(articleEl);
    } catch (_) {
      renderNotFound(container, 'お知らせデータの読み込みに失敗しました。しばらく時間をおいて再度お試しください。');
    }
  });
})();
