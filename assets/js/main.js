/**
 * main.js - 共通ユーティリティ・初期化処理
 */
(function () {
  'use strict';

  // JS有効クラスを付与（JS無効時はCSS側で全要素表示を維持）
  document.documentElement.classList.add('js-enabled');

  /**
   * 同一オリジンからJSONデータを取得する
   * @param {string} url
   * @returns {Promise<any>}
   */
  async function fetchJson(url) {
    if (location.protocol === 'file:') { const key = url.split('/').pop(); if (window.BicMatesOffline && Object.hasOwn(window.BicMatesOffline,key)) return JSON.parse(JSON.stringify(window.BicMatesOffline[key])); }
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      cache: 'no-cache'
    });
    if (!response.ok) {
      throw new Error('データの読み込みに失敗しました（ステータス: ' + response.status + '）');
    }
    return response.json();
  }

  /**
   * YYYY-MM-DD を YYYY.MM.DD 形式に変換する
   * @param {string} dateStr
   * @returns {string}
   */
  function formatDateDots(dateStr) {
    if (typeof dateStr !== 'string') return '';
    const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return dateStr;
    return match[1] + '.' + match[2] + '.' + match[3];
  }

  /**
   * HTTPS URLかどうかを安全に検証する
   * @param {string} url
   * @returns {boolean}
   */
  function isSafeHttpsUrl(url) {
    if (typeof url !== 'string' || !url.trim()) return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  /**
   * 相対画像パスが安全かどうかを検証する
   * @param {string} path
   * @returns {boolean}
   */
  function isSafeRelativePath(path) {
    if (typeof path !== 'string' || !path.trim()) return false;
    if (path.includes('..') || path.startsWith('//') || /^[a-zA-Z]+:/.test(path)) {
      return false;
    }
    return /^assets\/images\/[a-zA-Z0-9_\-/]+\.(webp|png|jpg|jpeg|svg)$/.test(path);
  }

  /**
   * 要素を安全に作成するヘルパー（テキストはtextContent使用）
   * @param {string} tag
   * @param {string} [className]
   * @param {string} [text]
   * @returns {HTMLElement}
   */
  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === 'string') el.textContent = text;
    return el;
  }

  /**
   * 右矢印SVGアイコンを生成する
   * @param {string} [className]
   * @returns {SVGElement}
   */
  function createArrowSvg(className) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    if (className) svg.setAttribute('class', className);

    const path1 = document.createElementNS(ns, 'path');
    path1.setAttribute('d', 'M5 12h14');
    const path2 = document.createElementNS(ns, 'path');
    path2.setAttribute('d', 'm13 6 6 6-6 6');

    svg.appendChild(path1);
    svg.appendChild(path2);
    return svg;
  }

  /**
   * 状態メッセージボックス（空・エラー表示）を生成する
   * @param {string} message
   * @param {boolean} [isError]
   * @returns {HTMLElement}
   */
  function createStateMessage(message, isError) {
    const box = createEl('div', 'state-message' + (isError ? ' state-message--error' : ''));
    box.setAttribute('role', isError ? 'alert' : 'status');
    box.textContent = message;
    return box;
  }

  /**
   * ページ上部へ戻るボタンのスムーズスクロール
   */
  function initBackToTop() {
    const buttons = document.querySelectorAll('[data-back-to-top]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function (event) {
        event.preventDefault();
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
          top: 0,
          behavior: prefersReduced ? 'auto' : 'smooth'
        });
      });
    });
  }

  // グローバル名前空間に公開
  window.BicMates = {
    fetchJson: fetchJson,
    formatDateDots: formatDateDots,
    isSafeHttpsUrl: isSafeHttpsUrl,
    isSafeRelativePath: isSafeRelativePath,
    createEl: createEl,
    createArrowSvg: createArrowSvg,
    createStateMessage: createStateMessage
  };

  document.addEventListener('DOMContentLoaded', function () {
    initBackToTop();
  });
})();
