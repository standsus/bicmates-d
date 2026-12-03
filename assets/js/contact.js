/**
 * contact.js - お問い合わせフォーム（検証・確認画面・外部サービス未設定時の安全制御）
 * 個人情報は localStorage / sessionStorage 等に一切保存しません。
 */
(function () {
  'use strict';

  const MAX_LENGTHS = {
    company: 100,
    name: 60,
    email: 120,
    phone: 20,
    message: 2000
  };

  document.addEventListener('DOMContentLoaded', async function () {
    const bm = window.BicMates;
    const form = document.querySelector('[data-contact-form]');
    const inputPanel = document.querySelector('[data-contact-input-panel]');
    const confirmPanel = document.querySelector('[data-contact-confirm-panel]');
    const confirmList = document.querySelector('[data-contact-confirm-list]');
    const stepInput = document.querySelector('[data-step-indicator="input"]');
    const stepConfirm = document.querySelector('[data-step-indicator="confirm"]');
    const backBtn = document.querySelector('[data-contact-back]');
    const submitBtn = document.querySelector('[data-contact-submit]');
    const statusArea = document.querySelector('[data-contact-status]');
    const configNotice = document.querySelector('[data-contact-config-notice]');
    const charCountEl = document.querySelector('[data-message-count]');

    if (!form || !inputPanel || !confirmPanel) return;

    let contactConfig = {
      enabled: false,
      endpoint: '',
      statusMessage: '現在、Webフォームからの自動送信は外部送信サービスの接続設定前です。'
    };

    try {
      const cfg = await bm.fetchJson('assets/data/config.json');
      if (cfg && cfg.contact) {
        contactConfig = cfg.contact;
      }
    } catch (_) {
      // 未設定フォールバックを維持
    }

    const isServiceReady = Boolean(contactConfig.enabled && bm.isSafeHttpsUrl(contactConfig.endpoint));

    if (configNotice && !isServiceReady) {
      configNotice.removeAttribute('hidden');
    }

    const fields = {
      company: form.querySelector('#contact-company'),
      name: form.querySelector('#contact-name'),
      email: form.querySelector('#contact-email'),
      phone: form.querySelector('#contact-phone'),
      category: form.querySelector('#contact-category'),
      message: form.querySelector('#contact-message'),
      privacy: form.querySelector('#contact-privacy')
    };

    const requested = new URLSearchParams(location.search).get('category'); if (requested && Array.from(fields.category.options).some(o=>o.value===requested)) fields.category.value=requested;
    // 文字数カウンター更新
    if (fields.message && charCountEl) {
      const updateCount = function () {
        charCountEl.textContent = fields.message.value.length + ' / ' + MAX_LENGTHS.message + '文字';
      };
      updateCount();
      fields.message.addEventListener('input', updateCount);
    }

    function setError(fieldKey, msg) {
      const input = fields[fieldKey];
      const errEl = form.querySelector('[data-error-for="' + fieldKey + '"]');
      if (input) {
        if (msg) {
          input.classList.add('is-invalid');
          input.setAttribute('aria-invalid', 'true');
        } else {
          input.classList.remove('is-invalid');
          input.removeAttribute('aria-invalid');
        }
      }
      if (errEl) {
        errEl.textContent = msg || '';
      }
    }

    function validateAll() {
      let firstInvalid = null;
      let isValid = true;

      const check = function (key, msg) {
        setError(key, msg);
        if (msg) {
          isValid = false;
          if (!firstInvalid && fields[key]) firstInvalid = fields[key];
        }
      };

      const companyVal = fields.company.value.trim();
      const nameVal = fields.name.value.trim();
      const emailVal = fields.email.value.trim();
      const phoneVal = fields.phone.value.trim();
      const categoryVal = fields.category.value.trim();
      const messageVal = fields.message.value.trim();

      if (companyVal.length > MAX_LENGTHS.company) {
        check('company', '会社名・団体名は' + MAX_LENGTHS.company + '文字以内でご入力ください。');
      } else {
        check('company', '');
      }

      if (!nameVal) {
        check('name', 'お名前をご入力ください。');
      } else if (nameVal.length > MAX_LENGTHS.name) {
        check('name', 'お名前は' + MAX_LENGTHS.name + '文字以内でご入力ください。');
      } else {
        check('name', '');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailVal) {
        check('email', 'メールアドレスをご入力ください。');
      } else if (!emailRegex.test(emailVal) || emailVal.length > MAX_LENGTHS.email) {
        check('email', '正しい形式のメールアドレスをご入力ください。');
      } else {
        check('email', '');
      }

      if (phoneVal && (!/^[0-9\-+()\s]{8,20}$/.test(phoneVal) || phoneVal.length > MAX_LENGTHS.phone)) {
        check('phone', '電話番号は半角数字とハイフン等で正しくご入力ください。');
      } else {
        check('phone', '');
      }

      if (!categoryVal) {
        check('category', 'お問い合わせ種別を選択してください。');
      } else {
        check('category', '');
      }

      if (!messageVal) {
        check('message', 'お問い合わせ内容をご入力ください。');
      } else if (messageVal.length < 10) {
        check('message', 'お問い合わせ内容は10文字以上でご入力ください。');
      } else if (messageVal.length > MAX_LENGTHS.message) {
        check('message', 'お問い合わせ内容は' + MAX_LENGTHS.message + '文字以内でご入力ください。');
      } else {
        check('message', '');
      }

      if (!fields.privacy.checked) {
        check('privacy', '個人情報の取り扱いへの同意にチェックを入れてください。');
      } else {
        check('privacy', '');
      }

      if (firstInvalid) {
        firstInvalid.focus();
      }
      return isValid;
    }

    function getFormDataObject() {
      return {
        company: fields.company.value.trim(),
        name: fields.name.value.trim(),
        email: fields.email.value.trim(),
        phone: fields.phone.value.trim(),
        category: fields.category.value.trim(),
        message: fields.message.value.trim()
      };
    }

    function showConfirmStep() {
      const values = getFormDataObject();
      confirmList.innerHTML = '';

      const rows = [
        ['会社名・団体名', values.company || '（未入力）'],
        ['お名前', values.name],
        ['メールアドレス', values.email],
        ['電話番号', values.phone || '（未入力）'],
        ['お問い合わせ種別', values.category],
        ['お問い合わせ内容', values.message],
        ['個人情報の取り扱い', '同意する']
      ];

      rows.forEach(function (pair) {
        const row = bm.createEl('div', 'confirm-list__row');
        row.appendChild(bm.createEl('dt', '', pair[0]));
        row.appendChild(bm.createEl('dd', '', pair[1]));
        confirmList.appendChild(row);
      });

      if (statusArea) statusArea.innerHTML = '';

      inputPanel.setAttribute('hidden', '');
      confirmPanel.removeAttribute('hidden');
      if (stepInput) stepInput.classList.remove('is-active');
      if (stepConfirm) stepConfirm.classList.add('is-active');
      confirmPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function showInputStep() {
      confirmPanel.setAttribute('hidden', '');
      inputPanel.removeAttribute('hidden');
      if (stepConfirm) stepConfirm.classList.remove('is-active');
      if (stepInput) stepInput.classList.add('is-active');
      inputPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // 確認画面へ進む
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (validateAll()) {
        showConfirmStep();
      }
    });

    // 入力内容の修正へ戻る
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        showInputStep();
      });
    }

    // 送信ボタン処理（送信環境未設定時に送信完了と偽装しない）
    if (submitBtn) {
      submitBtn.addEventListener('click', async function () {
        if (!statusArea) return;
        statusArea.innerHTML = '';

        if (!isServiceReady) {
          const v = getFormDataObject();
          const body = ['会社名: '+v.company,'氏名: '+v.name,'メール: '+v.email,'電話: '+v.phone,'種別: '+v.category,'',v.message].join('\n');
          const link = bm.createEl('a','btn btn--outline','メールアプリで開く');
          link.href = 'mailto:info@bicmates.com?subject='+encodeURIComponent('お問い合わせ：'+v.category)+'&body='+encodeURIComponent(body);
          statusArea.appendChild(bm.createStateMessage('まだ送信されていません。メールアプリで内容を確認し、送信してください。',false));
          statusArea.appendChild(link);
          const copy=bm.createEl('button','btn btn--outline','内容をコピー'); copy.type='button'; copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(body);copy.textContent='コピーしました';}catch(e){const a=bm.createEl('textarea','form-control');a.value=body;statusArea.appendChild(a);a.select();}});statusArea.appendChild(copy);
          return;
        }

        // 外部送信サービスが正式設定されている場合のみHTTPS POSTを実行
        submitBtn.disabled = true;
        try {
          const payload = getFormDataObject();
          const res = await fetch(contactConfig.endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify(payload)
          });

          if (!res.ok) {
            throw new Error('送信エラー');
          }

          form.reset();
          if (charCountEl) charCountEl.textContent = '0 / ' + MAX_LENGTHS.message + '文字';
          confirmList.innerHTML = '';
          const okBox = bm.createEl('div', 'notice-box');
          okBox.setAttribute('role', 'status');
          okBox.textContent = 'お問い合わせを送信いたしました。担当者より内容を確認のうえご連絡いたします。';
          statusArea.appendChild(okBox);
          submitBtn.setAttribute('hidden', '');
          if (backBtn) backBtn.setAttribute('hidden', '');
        } catch (_) {
          statusArea.appendChild(
            bm.createStateMessage('送信中にエラーが発生しました。時間をおいて再度お試しいただくか、お電話（024-983-4742）にてご連絡ください。', true)
          );
          submitBtn.disabled = false;
        }
      });
    }
  });
})();
