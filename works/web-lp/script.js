(function () {
  'use strict';

  // ---- ビフォーアフター ----
  var baStage = document.querySelector('.ba-stage');
  if (baStage) {
    var baRange = baStage.querySelector('input'), touched = false;
    var setBa = function (v) { baStage.style.setProperty('--p', v + '%'); baRange.value = v; };
    baRange.addEventListener('input', function () { touched = true; setBa(baRange.value); });
    baRange.addEventListener('pointerdown', function () { touched = true; });
    // 最初に一度だけ自分で動いて、動かせることを見せる
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var t0 = null, keys = [[0, 92], [900, 92], [2500, 15], [3100, 15], [4300, 55]];
      var tick = function (t) {
        if (touched) return;
        if (t0 === null) t0 = t;
        var e = t - t0, i = 1;
        while (i < keys.length - 1 && e > keys[i][0]) i++;
        var a = keys[i - 1], b = keys[i], k = Math.min(1, Math.max(0, (e - a[0]) / (b[0] - a[0])));
        k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        setBa(a[1] + (b[1] - a[1]) * k);
        if (e < keys[keys.length - 1][0]) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  // ---- ふわっと表示 ----
  var revealTargets = document.querySelectorAll('.sec-title, .empathy-list li, .tl-card, .steps li, .price-table-wrap, .safe, .staff-list li, .phone, .cancel-table, .faq-list details');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  // ---- スマホ固定CTA：ファーストビューを過ぎたら出し、申込欄では隠す ----
  var sticky = document.getElementById('stickyCta');
  var fv = document.querySelector('.fv');
  var apply = document.getElementById('apply');
  if (sticky && 'IntersectionObserver' in window) {
    var fvVisible = true, applyVisible = false;
    var update = function () { sticky.classList.toggle('is-on', !fvVisible && !applyVisible); };
    new IntersectionObserver(function (en) { fvVisible = en[0].isIntersecting; update(); }, { threshold: 0.05 }).observe(fv);
    new IntersectionObserver(function (en) { applyVisible = en[0].isIntersecting; update(); }, { threshold: 0 }).observe(apply);
  }

  // ---- 申込フォーム（デモ：送信しない） ----
  var form = document.getElementById('applyForm');
  var done = document.getElementById('done');
  var doneList = document.getElementById('doneList');
  var $ = function (id) { return document.getElementById(id); };

  // 希望日は3日後以降
  var dateInput = $('f-date');
  function ymd(d) {
    var m = ('0' + (d.getMonth() + 1)).slice(-2), day = ('0' + d.getDate()).slice(-2);
    return d.getFullYear() + '-' + m + '-' + day;
  }
  var minDate = new Date(); minDate.setHours(0, 0, 0, 0); minDate.setDate(minDate.getDate() + 3);
  var maxDate = new Date(minDate); maxDate.setDate(maxDate.getDate() + 90);
  dateInput.min = ymd(minDate);
  dateInput.max = ymd(maxDate);

  function setErr(key, msg, input) {
    var el = $('f-' + key + '-err');
    el.textContent = msg || '';
    var target = input || $('f-' + key);
    if (target) {
      if (msg) {
        if (target.matches('input, select, textarea')) target.setAttribute('aria-invalid', 'true');
        else target.classList.add('is-invalid');
        target.setAttribute('aria-describedby', el.id);
      } else {
        target.removeAttribute('aria-invalid');
        target.classList.remove('is-invalid');
      }
    }
    return !msg;
  }

  function validate() {
    var errors = [];
    function rule(key, msg, focusEl) {
      var ok = setErr(key, msg);
      if (!ok) errors.push(focusEl || $('f-' + key));
    }
    var name = $('f-name').value.trim();
    rule('name', name ? '' : 'お名前を入力してください。');

    var kana = $('f-kana').value.trim();
    rule('kana', !kana ? 'フリガナを入力してください。'
      : (/^[ァ-ヶー　 ]+$/.test(kana) ? '' : 'フリガナは全角カタカナで入力してください。'));

    var tel = $('f-tel').value.trim().replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
    var digits = tel.replace(/[-－ー\s]/g, '');
    rule('tel', !tel ? '電話番号を入力してください。'
      : (/^0\d{9,10}$/.test(digits) ? '' : '電話番号は0から始まる10〜11桁で入力してください。'));

    var mail = $('f-mail').value.trim();
    rule('mail', !mail ? 'メールアドレスを入力してください。'
      : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail) ? '' : 'メールアドレスの形式が正しくありません。'));

    rule('area', $('f-area').value ? '' : 'お住まいのエリアを選んでください。');

    var dv = dateInput.value, dmsg = '';
    if (!dv) dmsg = '第1希望日を選んでください。';
    else if (dv < dateInput.min) dmsg = '3日後（' + dateInput.min.replace(/-/g, '/') + '）以降の日付を選んでください。';
    else if (dv > dateInput.max) dmsg = '90日以内の日付を選んでください。';
    rule('date', dmsg);

    var time = form.querySelector('input[name="time"]:checked');
    rule('time', time ? '' : '時間帯を選んでください。', form.querySelector('input[name="time"]'));

    var tasks = form.querySelectorAll('input[name="task"]:checked');
    rule('task', tasks.length ? '' : '1つ以上選んでください。', form.querySelector('input[name="task"]'));

    var agree = $('f-agree').checked;
    var aok = setErr('agree', agree ? '' : 'キャンセル規定と個人情報の取り扱いへの同意が必要です。', $('f-agree'));
    if (!aok) errors.push($('f-agree'));

    return errors;
  }

  var tried = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    tried = true;
    var errors = validate();
    if (errors.length) {
      errors[0].focus();
      return;
    }
    // ここでは送信しない（fetch / XHR 等は一切使わない）
    var tasks = Array.prototype.map.call(form.querySelectorAll('input[name="task"]:checked'), function (i) { return i.value; });
    var rows = [
      ['お名前', $('f-name').value.trim() + '（' + $('f-kana').value.trim() + '）'],
      ['電話番号', $('f-tel').value.trim()],
      ['メール', $('f-mail').value.trim()],
      ['エリア', $('f-area').value + ($('f-room').value ? '／' + $('f-room').value : '')],
      ['第1希望', dateInput.value.replace(/-/g, '/') + '　' + form.querySelector('input[name="time"]:checked').value],
      ['お願いしたいこと', tasks.join('、')]
    ];
    if ($('f-note').value.trim()) rows.push(['備考', $('f-note').value.trim()]);
    doneList.textContent = '';
    rows.forEach(function (r) {
      var div = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = r[0];
      var dd = document.createElement('dd'); dd.textContent = r[1];
      div.appendChild(dt); div.appendChild(dd); doneList.appendChild(div);
    });
    form.hidden = true;
    done.hidden = false;
    done.scrollIntoView({ behavior: 'smooth', block: 'start' });
    done.focus({ preventScroll: true });
  });

  form.addEventListener('input', function () { if (tried) validate(); });
  form.addEventListener('change', function () { if (tried) validate(); });

  $('backBtn').addEventListener('click', function () {
    done.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('f-name').focus({ preventScroll: true });
  });
})();
