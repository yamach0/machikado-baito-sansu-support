// ページの言語を決める：一度えらんだ言語があればそれ、なければブラウザの言語（日本語・スペイン語・ドイツ語・フランス語・イタリア語はその言語、それ以外は英語）。
// Picks the page language: the one chosen before, otherwise the browser's (Japanese, Spanish, German, French, Italian → that language, anything else → English).
(function () {
  var URL = { ja: './', en: 'en.html', es: 'es.html', de: 'de.html', fr: 'fr.html', it: 'it.html' };
  var page = URL[document.documentElement.lang] ? document.documentElement.lang : 'en';
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var nav = ((navigator.languages && navigator.languages[0]) || navigator.language || 'ja').toLowerCase().slice(0, 2);
  var want = URL[saved] ? saved : (URL[nav] ? nav : 'en');
  // 言語を選び直すのは日本語のトップ（./）を開いたときだけ。ほかの言語のページを直接開いたときや、このサイトの中のリンク・「戻る」で来たときは、そのページのまま。
  // Only the Japanese top page (./) re-picks the language. Opening another language's page directly, following a link on this site, or going Back keeps the page as is.
  var fromSite = document.referrer.indexOf(location.origin + '/') === 0;
  var nav0 = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
  var back = nav0 && nav0.type === 'back_forward';
  if (page === 'ja' && want !== page && !fromSite && !back) { location.replace(URL[want] + location.hash); return; }
  function remember(lang) { try { localStorage.setItem('lang', lang); } catch (err) {} }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lang]');
    if (a) remember(a.getAttribute('data-lang'));
  });
  document.addEventListener('change', function (e) {
    var s = e.target;
    if (s.id !== 'lang-select') return;
    var o = s.options[s.selectedIndex];
    remember(o.getAttribute('lang'));
    location.href = o.value;
  });
  // 「戻る」でこのページに戻ったとき、プルダウンを このページの言語に戻す。 / When coming Back, show this page's language again.
  window.addEventListener('pageshow', function () {
    var s = document.getElementById('lang-select');
    if (s) for (var i = 0; i < s.options.length; i++) if (s.options[i].defaultSelected) s.selectedIndex = i;
  });
})();
