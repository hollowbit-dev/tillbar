// Links come from config.js, so changing the checkout is one edit.
const cfg = window.TILLBAR || {};
document.querySelectorAll('[data-buy]').forEach(a => {
  if (cfg.salesOpen) { a.href = cfg.buyUrl; return; }
  // Not on sale yet: say so instead of sending people to a checkout that can't take payment.
  const s = document.createElement('span');
  s.className = 'btn soon'; s.textContent = 'On sale soon, $9';
  a.replaceWith(s);
});
document.querySelectorAll('[data-download]').forEach(a => { if (cfg.downloadUrl) a.href = cfg.downloadUrl; });
const $ = id => document.getElementById(id);
const tick = () => { $('clock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }); };
tick(); setInterval(tick, 15000);

if ($('panel')) {
  const money = { today: 14200, month: 312700, mrr: 186400 };
  const fmt = c => '$' + Math.round(c / 100).toLocaleString('en-US');
  const buyers = [['Alex M.', 900], ['sam@indie.so', 2900], ['Noor A.', 900], ['Chris P.', 1900], ['Elena V.', 900]];
  let metric = 'today', n = 0, ctx;
  const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const draw = () => {
    for (const k of ['today', 'month', 'mrr']) $(k).textContent = fmt(money[k]);
    $('tillValue').textContent = fmt(money[metric]);
  };
  // Same two-strike bell as the app.
  function chime() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const strike = (delay, freqs, decay, gain) => freqs.forEach((f, k) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain / (k + 1), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 4 / decay);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 4 / decay + 0.05);
    });
    strike(0, [1568, 2349, 3136], 18, 0.12); strike(0.11, [2093, 3136, 4186, 5274], 5.5, 0.16);
  }
  function sale() {
    const [who, amount] = buyers[n++ % buyers.length];
    money.today += amount; money.month += amount;
    draw(); replay($('till'), 'hit');
    const li = document.createElement('li');
    li.className = 'new'; li.innerHTML = '<span></span><em>now</em><b></b>';
    li.firstChild.textContent = who; li.lastChild.textContent = fmt(amount);
    $('sales').prepend(li);
    while ($('sales').children.length > 3) $('sales').lastElementChild.remove();
    $('noteTitle').textContent = 'New sale: ' + fmt(amount); $('noteWho').textContent = who; replay($('note'), 'hit');
  }
  window.tillbarDemoSale = sale;
  $('ring').addEventListener('click', () => { sale(); chime(); });
  $('till').addEventListener('click', () => {
    const closed = $('panel').classList.toggle('closed');
    $('till').setAttribute('aria-expanded', String(!closed));
  });
  document.querySelectorAll('[data-metric]').forEach(b => b.addEventListener('click', () => {
    metric = b.dataset.metric;
    document.querySelectorAll('[data-metric]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    draw(); replay($('till'), 'hit');
  }));
  // One silent sale shows what the page is about. ?record leaves it to a script.
  if (!location.search.includes('record')) setTimeout(sale, 1600);
}
