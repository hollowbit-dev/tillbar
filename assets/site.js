// Links come from config.js so switching Polar sandbox -> live is one edit.
const cfg = window.TILLBAR || {};
document.querySelectorAll('[data-buy]').forEach(a => { a.href = cfg.buyUrl || '#pricing'; });
document.querySelectorAll('[data-download]').forEach(a => { a.href = cfg.downloadUrl || '#'; });

// --- Live demo ---------------------------------------------------------
const $ = id => document.getElementById(id);
if ($('panel')) {
  const fmt = c => '$' + Math.round(c / 100).toLocaleString('en-US');
  let today = 14200, month = 312700, mrr = 186400, stars = 1284, sess = 64;
  const buyers = ['Alex M.', 'sam@indie.so', 'Noor A.', 'Chris P.', 'Kenji T.', 'Elena V.', 'dev@shiplab.io'];
  const prices = [900, 900, 2900, 900, 1900, 900, 4900];
  let soundOn = false, ctx;

  const clock = () => {
    const d = new Date();
    $('clock').textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  clock(); setInterval(clock, 15000);

  // Same two-strike bell as the app, made with the Web Audio API.
  function chime() {
    if (!soundOn) return;
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const strike = (delay, freqs, decay, gain) => freqs.forEach((f, k) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      const t = ctx.currentTime + delay;
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain / (k + 1), t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 4 / decay);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 4 / decay + 0.05);
    });
    strike(0, [1568, 2349, 3136], 18, 0.12);
    strike(0.11, [2093, 3136, 4186, 5274], 5.5, 0.16);
  }

  $('sound').addEventListener('click', e => {
    soundOn = !soundOn;
    e.currentTarget.setAttribute('aria-pressed', soundOn);
    e.currentTarget.textContent = soundOn ? 'Sound on' : 'Sound off';
    if (soundOn) chime();
  });

  let i = 0;
  function sale() {
    const amount = prices[i % prices.length], who = buyers[i % buyers.length];
    i++;
    today += amount; month += amount;
    if (amount === 2900 || amount === 4900) mrr += amount;
    $('today').textContent = fmt(today);
    $('tillValue').textContent = fmt(today);
    $('month').textContent = fmt(month);
    $('mrr').textContent = fmt(mrr);
    const till = $('till'); till.classList.remove('bump'); void till.offsetWidth; till.classList.add('bump');

    const li = document.createElement('li');
    li.className = 'new';
    li.innerHTML = '<span></span><em>now</em><b></b>';
    li.querySelector('span').textContent = who;
    li.querySelector('b').textContent = fmt(amount);
    const list = $('sales');
    list.prepend(li);
    while (list.children.length > 3) list.lastElementChild.remove();

    $('toastWho').textContent = who;
    $('toast').querySelector('b').textContent = 'New sale: ' + fmt(amount);
    $('toast').classList.add('show');
    setTimeout(() => $('toast').classList.remove('show'), 2600);
    chime();

    if (Math.random() < 0.5) { stars += 1; $('stars').textContent = stars.toLocaleString('en-US'); }
    sess = Math.min(97, sess + 3); $('sessPct').textContent = sess + '%'; $('sess').style.width = sess + '%';
    if (sess >= 97) setTimeout(() => { sess = 12; $('sessPct').textContent = '12%'; $('sess').style.width = '12%'; }, 1500);
  }

  // ?record turns off the timer so a recording script can call sales itself.
  window.tillbarDemoSale = sale;
  // Only run while the demo is on screen.
  let timer;
  if (!location.search.includes('record')) new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) { timer = setInterval(sale, 4200); setTimeout(sale, 900); }
  }).observe($('panel'));
}
