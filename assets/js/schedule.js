/**
 * schedule.js - 出店スケジュール（日本時間基準の月別カレンダー・予定一覧）
 */
(function () {
  'use strict';

  const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

  /**
   * 日本標準時（Asia/Tokyo）の現在年月日を取得する
   * @returns {{ year: number, month: number, day: number, iso: string }}
   */
  function getJstToday() {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Tokyo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const parts = formatter.formatToParts(new Date());
    const map = {};
    parts.forEach(function (p) {
      map[p.type] = p.value;
    });
    const year = Number(map.year);
    const month = Number(map.month);
    const day = Number(map.day);
    return {
      year: year,
      month: month,
      day: day,
      iso: map.year + '-' + map.month + '-' + map.day
    };
  }

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  function getStatusMeta(status) {
    switch (status) {
      case '開催予定':
        return { badgeClass: 'badge--scheduled', chipClass: '', cardClass: '' };
      case '開催終了':
        return { badgeClass: 'badge--ended', chipClass: 'calendar-event-chip--ended', cardClass: 'schedule-card--ended' };
      case '中止':
        return { badgeClass: 'badge--cancelled', chipClass: 'calendar-event-chip--cancelled', cardClass: 'schedule-card--cancelled' };
      case '延期':
        return { badgeClass: 'badge--postponed', chipClass: 'calendar-event-chip--postponed', cardClass: 'schedule-card--postponed' };
      default:
        return { badgeClass: 'badge--scheduled', chipClass: '', cardClass: '' };
    }
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const bm = window.BicMates;
    const calendarEl = document.querySelector('[data-schedule-calendar]');
    const listEl = document.querySelector('[data-schedule-list]');
    const monthLabelEl = document.querySelector('[data-calendar-month]');
    const prevBtn = document.querySelector('[data-calendar-prev]');
    const nextBtn = document.querySelector('[data-calendar-next]');
    const todayBtn = document.querySelector('[data-calendar-today]');

    if (!calendarEl || !listEl) return;

    const jstToday = getJstToday();
    let viewYear = jstToday.year;
    let viewMonth = jstToday.month; // 1-12
    let events = [];

    function render() {
      const ymPrefix = viewYear + '-' + pad2(viewMonth) + '-';
      if (monthLabelEl) {
        monthLabelEl.textContent = viewYear + '年' + viewMonth + '月';
      }

      // 対象月のイベントを日付・開始時刻昇順で抽出
      const monthEvents = events
        .filter(function (ev) {
          return ev && typeof ev.date === 'string' && ev.date.startsWith(ymPrefix);
        })
        .sort(function (a, b) {
          const cmp = String(a.date).localeCompare(String(b.date));
          if (cmp !== 0) return cmp;
          return String(a.startTime || '').localeCompare(String(b.startTime || ''));
        });

      const eventsByDate = {};
      monthEvents.forEach(function (ev) {
        if (!eventsByDate[ev.date]) eventsByDate[ev.date] = [];
        eventsByDate[ev.date].push(ev);
      });

      // カレンダー描画
      calendarEl.innerHTML = '';
      WEEKDAYS.forEach(function (label, index) {
        let cls = 'calendar-weekday';
        if (index === 0) cls += ' calendar-weekday--sun';
        if (index === 6) cls += ' calendar-weekday--sat';
        calendarEl.appendChild(bm.createEl('div', cls, label));
      });

      // UTC基準で月の1日の曜日と日数を算出（ブラウザのタイムゾーン差を排除）
      const firstDayOfWeek = new Date(Date.UTC(viewYear, viewMonth - 1, 1)).getUTCDay();
      const daysInMonth = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();

      for (let i = 0; i < firstDayOfWeek; i += 1) {
        calendarEl.appendChild(bm.createEl('div', 'calendar-cell calendar-cell--empty'));
      }

      for (let day = 1; day <= daysInMonth; day += 1) {
        const dow = (firstDayOfWeek + day - 1) % 7;
        const isoDate = ymPrefix + pad2(day);
        let cellCls = 'calendar-cell';
        if (dow === 0) cellCls += ' calendar-cell--sun';
        if (dow === 6) cellCls += ' calendar-cell--sat';
        if (isoDate === jstToday.iso) cellCls += ' calendar-cell--today';

        const cell = bm.createEl('div', cellCls);
        const dayEl = bm.createEl('span', 'calendar-cell__day', String(day));
        if (isoDate === jstToday.iso) {
          dayEl.setAttribute('aria-label', day + '日（本日）');
        }
        cell.appendChild(dayEl);

        const dayEvents = eventsByDate[isoDate] || [];
        dayEvents.forEach(function (ev) {
          const statusMeta = getStatusMeta(ev.status);
          const chip = bm.createEl(
            'button',
            'calendar-event-chip' + (statusMeta.chipClass ? ' ' + statusMeta.chipClass : ''),
            ev.title || '出店予定'
          );
          chip.type = 'button';
          chip.title = (ev.title || '') + '（' + (ev.status || '開催予定') + '）';
          chip.addEventListener('click', function () {
            const targetCard = document.getElementById('event-' + ev.id);
            if (targetCard) {
              targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
              targetCard.focus({ preventScroll: true });
            }
          });
          cell.appendChild(chip);
        });

        calendarEl.appendChild(cell);
      }

      const trailingCells = (7 - ((firstDayOfWeek + daysInMonth) % 7)) % 7;
      for (let j = 0; j < trailingCells; j += 1) {
        calendarEl.appendChild(bm.createEl('div', 'calendar-cell calendar-cell--empty'));
      }

      // 月別出店予定一覧描画
      listEl.innerHTML = '';
      if (!monthEvents.length) {
        listEl.appendChild(
          bm.createStateMessage(viewYear + '年' + viewMonth + '月の出店予定は現在登録されていません。前後の月をご確認いただくか、最新のお知らせをご覧ください。', false)
        );
        return;
      }

      monthEvents.forEach(function (ev) {
        const statusMeta = getStatusMeta(ev.status);
        const card = bm.createEl('article', 'schedule-card' + (statusMeta.cardClass ? ' ' + statusMeta.cardClass : ''));
        card.id = 'event-' + (ev.id || '');
        card.setAttribute('tabindex', '-1');

        const dateCol = bm.createEl('div', 'schedule-card__date-col');
        const dateParts = ev.date.split('-');
        const dowIndex = new Date(Date.UTC(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]))).getUTCDay();
        const dateLabel = Number(dateParts[1]) + '月' + Number(dateParts[2]) + '日（' + WEEKDAYS[dowIndex] + '）';
        dateCol.appendChild(bm.createEl('div', 'schedule-card__date', dateLabel));

        if (ev.startTime || ev.endTime) {
          const timeStr = (ev.startTime || '') + (ev.endTime ? ' 〜 ' + ev.endTime : '');
          dateCol.appendChild(bm.createEl('div', 'schedule-card__time', timeStr));
        }

        const bodyCol = bm.createEl('div', 'schedule-card__body');
        const head = bm.createEl('div', 'schedule-card__head');
        head.appendChild(bm.createEl('span', 'badge ' + statusMeta.badgeClass, ev.status || '開催予定'));
        head.appendChild(bm.createEl('h3', 'schedule-card__title', ev.title || ''));
        bodyCol.appendChild(head);

        if (ev.location) {
          bodyCol.appendChild(bm.createEl('p', 'schedule-card__meta', '開催場所：' + ev.location));
        }
        if (ev.details) {
          bodyCol.appendChild(bm.createEl('p', 'schedule-card__details', ev.details));
        }
        if (ev.mapUrl && bm.isSafeHttpsUrl(ev.mapUrl)) {
          const mapLink = bm.createEl('a', 'schedule-card__map', '地図を開く（外部サイト）');
          mapLink.href = ev.mapUrl;
          mapLink.target = '_blank';
          mapLink.rel = 'noopener noreferrer';
          mapLink.appendChild(bm.createArrowSvg(''));
          bodyCol.appendChild(mapLink);
        }

        card.appendChild(dateCol);
        card.appendChild(bodyCol);
        listEl.appendChild(card);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        viewMonth -= 1;
        if (viewMonth < 1) {
          viewMonth = 12;
          viewYear -= 1;
        }
        render();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        viewMonth += 1;
        if (viewMonth > 12) {
          viewMonth = 1;
          viewYear += 1;
        }
        render();
      });
    }

    if (todayBtn) {
      todayBtn.addEventListener('click', function () {
        viewYear = jstToday.year;
        viewMonth = jstToday.month;
        render();
      });
    }

    try {
      const data = await bm.fetchJson('assets/data/schedule.json');
      if (!Array.isArray(data)) {
        throw new Error('データ形式エラー');
      }
      events = data;
      render();
    } catch (_) {
      calendarEl.innerHTML = '';
      listEl.innerHTML = '';
      listEl.appendChild(
        bm.createStateMessage('出店スケジュールを読み込めませんでした。しばらく時間をおいて再度お試しください。', true)
      );
    }
  });
})();
