/**
 * company.js - 会社情報（company.json読み込み・アクセスマップ制御）
 */
(function () {
  'use strict';

  function appendRow(tbody, label, valueNode) {
    const bm = window.BicMates;
    const tr = bm.createEl('tr');
    const th = bm.createEl('th', '', label);
    th.scope = 'row';
    const td = bm.createEl('td');
    if (typeof valueNode === 'string') {
      td.textContent = valueNode;
    } else if (valueNode instanceof Node) {
      td.appendChild(valueNode);
    }
    tr.appendChild(th);
    tr.appendChild(td);
    tbody.appendChild(tr);
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const bm = window.BicMates;
    const tableBody = document.querySelector('[data-company-table]');
    const mapBox = document.querySelector('[data-company-map]');

    if (!tableBody) return;

    try {
      const data = await bm.fetchJson('assets/data/company.json');
      tableBody.innerHTML = '';

      appendRow(tableBody, '会社名', data.name || '株式会社ビックメイツ');
      appendRow(tableBody, '英語表記', data.nameEn || 'BIC MATES Co.,Ltd.');
      appendRow(tableBody, '代表者', data.representative || '確認中');
      appendRow(tableBody, '設立年月', data.established || '確認中');
      appendRow(tableBody, '所在地', data.address || '確認中');

      // 電話番号はタップ発信可能に
      if (data.phone && /^[0-9\-+()]+$/.test(data.phone)) {
        const telLink = bm.createEl('a', '', data.phone);
        telLink.href = 'tel:' + data.phone.replace(/[^0-9+]/g, '');
        telLink.style.color = 'var(--color-main)';
        telLink.style.fontWeight = '600';
        appendRow(tableBody, '電話番号', telLink);
      } else {
        appendRow(tableBody, '電話番号', data.phone || '確認中');
      }

      appendRow(tableBody, '資本金', data.capital || '');
      appendRow(tableBody, 'メール', data.email || '');
      appendRow(tableBody, 'FAX番号', data.fax || '確認中');
      appendRow(tableBody, '営業時間', data.businessHours || '確認中');

      if (Array.isArray(data.businesses) && data.businesses.length) {
        const ul = bm.createEl('ul', 'bullet-list');
        data.businesses.forEach(function (b) {
          ul.appendChild(bm.createEl('li', '', String(b)));
        });
        appendRow(tableBody, '事業内容', ul);
      }

      if (mapBox) {
        mapBox.innerHTML = '';
        if (data.mapEmbedUrl && bm.isSafeHttpsUrl(data.mapEmbedUrl)) {
          const iframe = bm.createEl('iframe', 'access-map-iframe');
          iframe.src = data.mapEmbedUrl;
          iframe.title = (data.name || '株式会社ビックメイツ') + ' アクセスマップ';
          iframe.loading = 'lazy';
          iframe.referrerPolicy = 'no-referrer-when-downgrade';
          mapBox.appendChild(iframe);
        } else {
          const placeholder = bm.createEl('div', 'access-map-placeholder');
          placeholder.appendChild(
            bm.createEl('p', '', data.mapNote || 'アクセスマップは正式な所在地が確定した後に設定されます。')
          );
          if (bm.isSafeHttpsUrl(data.mapUrl)) { const link = bm.createEl('a','btn btn--outline','Google マップで所在地を見る'); link.href=data.mapUrl; placeholder.appendChild(link); }
          mapBox.appendChild(placeholder);
        }
      }
    } catch (_) {
      tableBody.innerHTML = '';
      const tr = bm.createEl('tr');
      const td = bm.createEl('td');
      td.colSpan = 2;
      td.appendChild(bm.createStateMessage('会社情報の読み込みに失敗しました。', true));
      tr.appendChild(td);
      tableBody.appendChild(tr);
    }
  });
})();
