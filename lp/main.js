// まちかどバイト算数 LP（リッチ版の試作）の動き。どれも軽い処理だけで、動画とダウンロードボタンには触れない。
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CH = 'lp/chars/', VO = 'lp/voice/';
  function src(c, face) { return CH + c + (face ? '_' + face : '') + '.webp'; }

  // スクロールで見えたら、ふわっと出す
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  // いちばん上の動画の音
  var v = document.getElementById('pv'), b = document.getElementById('pv-sound');
  function label() {
    b.setAttribute('aria-pressed', String(!v.muted));
    b.textContent = v.muted ? b.dataset.off : b.dataset.on;
    b.setAttribute('aria-label', v.muted ? b.dataset.offLabel : b.dataset.onLabel);
  }
  function muteVideo() { if (v && !v.muted) { v.muted = true; label(); } }
  if (v && b) b.addEventListener('click', function () {
    stopVoice();
    v.muted = !v.muted;
    if (!v.muted) { v.currentTime = 0; v.play(); }
    label();
  });

  // 声を鳴らして、そのあいだ口をパクパク（通常の絵としゃべる絵を交互に）、終わったら笑顔
  var audio = null, flap = null, cur = null;
  function stopVoice() {
    if (audio) { audio.pause(); audio = null; }
    if (flap) { clearInterval(flap); flap = null; }
    if (cur) { cur.box.classList.remove('playing'); cur.img.src = src(cur.c); cur = null; }
  }
  function speak(box, img, c, file) {
    stopVoice(); muteVideo();
    cur = { box: box, img: img, c: c };
    new Image().src = src(c, 'talk'); new Image().src = src(c, 'happy');
    audio = new Audio(VO + file + '.mp3');
    var open = false, me = cur;
    box.classList.add('playing');
    flap = setInterval(function () { open = !open; img.src = src(c, open ? 'talk' : ''); }, 150);
    audio.addEventListener('ended', function () {
      if (cur !== me) return;
      clearInterval(flap); flap = null; box.classList.remove('playing');
      img.src = src(c, 'happy'); cheer(box);
      setTimeout(function () { if (cur === me || !cur) img.src = src(c); if (cur === me) cur = null; }, 1400);
    });
    audio.play().catch(function () { stopVoice(); });
  }
  function cheer(el) { if (reduce) return; el.classList.remove('cheer'); void el.offsetWidth; el.classList.add('cheer'); }

  document.querySelectorAll('.talker').forEach(function (t) {
    t.addEventListener('click', function () {
      if (cur && cur.box === t) { stopVoice(); return; }
      speak(t, t.querySelector('img'), t.dataset.c, t.dataset.v);
    });
  });

  // 6つの言語：同じセリフを、えらんだ言語で（文は各ページの #lang-lines）
  var LINES = {};
  try { LINES = JSON.parse(document.getElementById('lang-lines').textContent); } catch (e) {}
  var stage = document.querySelector('.lang-stage'), bub = document.getElementById('lang-bubble'), limg = document.getElementById('lang-char');
  var lbtns = document.querySelectorAll('.langbtns button');
  lbtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var l = btn.dataset.l;
      lbtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === btn)); });
      bub.classList.add('swap');
      setTimeout(function () { bub.innerHTML = LINES[l] || ''; bub.lang = l; bub.classList.remove('swap'); }, 120);
      speak(stage, limg, 'granny', 'lang-' + l);
    });
  });

  // 丘のキャラクター：タップすると笑顔でジャンプ
  document.querySelectorAll('.parade img').forEach(function (p) {
    p.addEventListener('click', function () {
      var c = p.dataset.c; p.src = src(c, 'happy');
      p.animate && !reduce && p.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-34px) scale(1.08)' }, { transform: 'translateY(0)' }], { duration: 520, easing: 'cubic-bezier(.2,1.4,.4,1)' });
      setTimeout(function () { p.src = src(c); }, 1200);
    });
  });

  // 通りをゆっくり自動で流す（さわったら止める）。奥の山や町は手前よりゆっくり動かす
  var st = document.querySelector('.street'), far = document.querySelector('.road .far');
  if (st && far) st.addEventListener('scroll', function () {
    var z = parseFloat(getComputedStyle(st).getPropertyValue('--z')) || 1;
    var view = st.clientWidth / z, x = st.scrollLeft / z;
    var r = Math.max(0, (1890 - view) / (4320 - view));
    far.style.transform = 'translateX(' + (x * (1 - r)) + 'px)';
  }, { passive: true });
  if (st && !reduce) {
    var paused = false, dir = 1, last = 0, vis = false;
    ['pointerdown', 'wheel', 'touchstart', 'focus'].forEach(function (ev) { st.addEventListener(ev, function () { paused = true; }, { passive: true }); });
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(st);
    (function step(t) {
      if (!paused && vis && last) {
        st.scrollLeft += dir * (t - last) * 0.05;
        if (st.scrollLeft + st.clientWidth >= st.scrollWidth - 1) dir = -1;
        else if (st.scrollLeft <= 0) dir = 1;
      }
      last = t;
      if (!paused) requestAnimationFrame(step);
    })(0);
  }

  // PCのマウスでも通りをつかんで左右に動かせるようにする（指は元からスワイプできる）
  if (st) {
    var drag = null;
    st.addEventListener('dragstart', function (e) { e.preventDefault(); });
    st.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, left: st.scrollLeft, v: 0, t: e.timeStamp, px: e.clientX };
      st.classList.add('dragging');
      st.setPointerCapture(e.pointerId);
    });
    st.addEventListener('pointermove', function (e) {
      if (!drag) return;
      st.scrollLeft = drag.left - (e.clientX - drag.x);
      var dt = e.timeStamp - drag.t;
      if (dt > 0) { drag.v = (drag.px - e.clientX) / dt; drag.t = e.timeStamp; drag.px = e.clientX; }
    });
    var endDrag = function () {
      if (!drag) return;
      var v = drag.v; drag = null;
      st.classList.remove('dragging');
      if (reduce) return;
      (function glide() {   // 手をはなしたあと少しすべる
        if (Math.abs(v) < 0.02 || drag) return;
        st.scrollLeft += v * 16; v *= 0.9;
        requestAnimationFrame(glide);
      })();
    };
    st.addEventListener('pointerup', endDrag);
    st.addEventListener('pointercancel', endDrag);
  }

  // 通りは駅のあたりから見せる
  if (st) requestAnimationFrame(function () {
    var z = parseFloat(getComputedStyle(st).getPropertyValue('--z')) || 1;
    st.scrollLeft = Math.max(0, 1000 * z - st.clientWidth * 0.1);
  });

  // スマホ下のダウンロードボタンは、最初の画面を過ぎてから出す
  var sticky = document.querySelector('.sticky-cta'), hero = document.querySelector('.hero');
  if (sticky && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { sticky.classList.toggle('show', !es[0].isIntersecting); }).observe(hero);
  } else if (sticky) sticky.classList.add('show');
})();

// Android の端末では、大きなダウンロードボタンを Google Play に向ける
if (/Android/i.test(navigator.userAgent)) {
  document.querySelectorAll('a[data-gplay]').forEach(function (a) {
    a.href = a.getAttribute('data-gplay');
    a.textContent = a.getAttribute('data-gplay-text');
  });
}
