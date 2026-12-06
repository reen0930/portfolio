(function () {
  'use strict';

  // ふわっと表示（JSが無効でも内容は見える）
  var targets = document.querySelectorAll('.sec-head, .svc, .ledger, .example, .message-body, .flow-list li, .faq-list, .map, .access-info, .contact-form');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  // スマホ固定バー：お問い合わせ欄が見えている間だけ隠す（フォーム入力のじゃまをしない）
  var bar = document.querySelector('.mobile-bar');
  var contact = document.getElementById('contact');
  if (bar && contact && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('is-hidden', entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(contact);
  }

  // お問い合わせフォーム（デモ：送信しない）
  var form = document.getElementById('contactForm');
  var done = document.getElementById('contactDone');
  if (!form) return;

  function setError(input, id, msg) {
    var el = document.getElementById(id);
    el.textContent = msg || '';
    if (input) {
      if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', id); }
      else { input.removeAttribute('aria-invalid'); }
    }
    return !msg;
  }

  function validate() {
    var name = document.getElementById('c-name'), mail = document.getElementById('c-mail'), tel = document.getElementById('c-tel');
    var ok = true, first = null;
    function check(cond, input, id, msg) {
      var r = setError(input, id, cond ? '' : msg);
      if (!r && !first) first = input;
      ok = ok && r;
    }
    check(name.value.trim() !== '', name, 'c-name-err', 'お名前を入力してください。');
    var mv = mail.value.trim();
    check(mv !== '' , mail, 'c-mail-err', 'メールアドレスを入力してください。');
    if (mv !== '') check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mv), mail, 'c-mail-err', 'メールアドレスの形式が正しくありません（例：name@example.com）。');
    var tv = tel.value.trim();
    check(tv === '' || /^[0-9０-９\-－ ]{10,14}$/.test(tv), tel, 'c-tel-err', '電話番号は数字とハイフンで入力してください。');
    var topic = form.querySelector('input[name="topic"]:checked');
    var chips = form.querySelector('.chips');
    var tr = setError(null, 'c-topic-err', topic ? '' : 'ご相談の内容を1つ選んでください。');
    chips.classList.toggle('invalid', !tr);
    if (!tr && !first) first = form.querySelector('input[name="topic"]');
    ok = ok && tr;
    return { ok: ok, first: first };
  }

  var tried = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    tried = true;
    var r = validate();
    if (!r.ok) { r.first.focus(); return; }
    // デモのため、どこにも送信しない
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });

  // 入力しなおしたらエラーを消す
  form.addEventListener('input', function (e) {
    if (tried) validate();
  });
})();
