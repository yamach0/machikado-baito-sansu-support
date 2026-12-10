// ページの言語を決める：一度えらんだ言語があればそれ、なければブラウザの言語（日本語なら日本語、スペイン語ならスペイン語、それ以外は英語）。
// Picks the page language: the one chosen before, otherwise the browser's (Japanese → Japanese, Spanish → Spanish, anything else → English).
(function () {
  var page = document.documentElement.lang === 'ja' ? 'ja' : document.documentElement.lang === 'es' ? 'es' : 'en';
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var nav = ((navigator.languages && navigator.languages[0]) || navigator.language || 'ja').toLowerCase();
  var want = saved === 'ja' || saved === 'en' || saved === 'es' ? saved : (nav.indexOf('ja') === 0 ? 'ja' : nav.indexOf('es') === 0 ? 'es' : 'en');
  // 言語を選び直すのは日本語のトップ（./）を開いたときだけ。en.html・es.html を直接開いたときや、このサイトの中のリンク・「戻る」で来たときは、そのページのまま。
  // Only the Japanese top page (./) re-picks the language. Opening en.html / es.html directly, following a link on this site, or going Back keeps the page as is.
  var fromSite = document.referrer.indexOf(location.origin + '/') === 0;
  var nav0 = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
  var back = nav0 && nav0.type === 'back_forward';
  if (page === 'ja' && want !== page && !fromSite && !back) { location.replace((want === 'ja' ? './' : want === 'es' ? 'es.html' : 'en.html') + location.hash); return; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lang]');
    if (a) { try { localStorage.setItem('lang', a.getAttribute('data-lang')); } catch (err) {} }
  });
})();
