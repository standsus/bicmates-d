/**
 * navigation.js - 固定ヘッダー・ハンバーガーメニュー制御
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const header = document.querySelector('.site-header');
    const toggleBtn = document.querySelector('[data-nav-toggle]');
    const mobileNav = document.querySelector('[data-mobile-nav]');

    // スクロール時のヘッダー影表示
    if (header) {
      const updateHeaderState = function () {
        if (window.scrollY > 12) {
          header.classList.add('is-scrolled');
        } else {
          header.classList.remove('is-scrolled');
        }
      };
      updateHeaderState();
      window.addEventListener('scroll', updateHeaderState, { passive: true });
    }

    if (!toggleBtn || !mobileNav) return;

    function openMenu() {
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.setAttribute('aria-label', 'メニューを閉じる');
      mobileNav.classList.add('is-open');
      mobileNav.removeAttribute('hidden');
      document.body.style.overflow = 'hidden';
    }

    function closeMenu(returnFocus) {
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', 'メニューを開く');
      mobileNav.classList.remove('is-open');
      mobileNav.setAttribute('hidden', '');
      document.body.style.overflow = '';
      if (returnFocus) {
        toggleBtn.focus();
      }
    }

    toggleBtn.addEventListener('click', function () {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    // メニュー内リンククリック時に自動で閉じる
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu(false);
      });
    });

    // Escキーで閉じる
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
      }
    });

    // PC幅へリサイズされた際に自動で閉じる
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024 && toggleBtn.getAttribute('aria-expanded') === 'true') {
        closeMenu(false);
      }
    });
  });
})();
