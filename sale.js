// 期間限定セールの帯と価格表示。期間外は何もしない。?sale=1 で期間外でも見本を表示。
(function () {
  var START = Date.parse('2026-12-20T08:00:00Z'); // App Store の値段が切り替わる時刻（米国太平洋時間の0時）
  var END = Date.parse('2027-01-08T08:00:00Z');
  var now = Date.now();
  if (!(now >= START && now < END) && !/[?&]sale=1/.test(location.search)) return;
  var en = document.documentElement.lang === 'en';
  var t = en
    ? { band: '<b>Winter Sale</b> Full version 50% off: <s>$6.99</s> <strong>$3.49</strong> through Jan 7', old: '$6.99', now: '$3.49', tag: '50% off until Jan 7' }
    : { band: '<b>冬休みセール</b> 完全版が半額 <s>980円</s> → <strong>490円</strong>（1月7日まで）', old: '980円', now: '490円', tag: '1月7日まで 半額' };
  var bar = document.createElement('a');
  bar.className = 'sale-band'; bar.href = '#price'; bar.innerHTML = t.band;
  document.body.insertBefore(bar, document.body.firstChild);
  var p = document.querySelector('#price .plan.featured .price');
  if (p) {
    var small = p.querySelector('small');
    p.innerHTML = '<s class="was">' + t.old + '</s> ' + t.now + ' ' + (small ? small.outerHTML : '');
    var tag = document.createElement('div'); tag.className = 'sale-tag'; tag.textContent = t.tag;
    p.parentNode.insertBefore(tag, p);
  }
})();
