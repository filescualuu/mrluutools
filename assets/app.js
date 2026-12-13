(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- hero chat ---------- */
  const scripts = [
    { time: '23:47', lines: [
      ['in', 'Nồi chiên này giá bao nhiêu vậy shop?'],
      ['out', 'Dạ nồi chiên 5L bên em đang 459.000đ, tặng kèm giấy lót ạ. Nhà mình mấy người để em tư vấn cỡ cho vừa nha?', 'AI trả lời sau 3 giây'],
      ['in', 'Nhà 4 người'],
      ['out', 'Dạ 5L là vừa đẹp luôn ạ. Chị để lại số điện thoại và địa chỉ, em lên đơn giao trong ngày nha 🚚'],
      ['in', '0912 *** 888, Thủ Đức'],
      ['lead', 'Nhu cầu: nồi chiên 5L', 'Giai đoạn: chốt đơn'],
    ]},
    { time: '00:12', lines: [
      ['in', 'Kem chống nắng còn hàng không shop, da dầu dùng được không?'],
      ['out', 'Dạ còn ạ! Bản cho da dầu mỏng nhẹ, không bết. Chị hay ra nắng nhiều hay chủ yếu ở văn phòng ạ?', 'AI trả lời sau 3 giây'],
      ['in', 'Đi xe máy cả ngày á'],
      ['out', 'Vậy chị lấy loại chống nước nha, em gửi kèm mẫu thử. Chị cho em xin số điện thoại để lên đơn ạ ☀️'],
      ['in', '0987 *** 321, Gò Vấp'],
      ['lead', 'Nhu cầu: kem chống nắng da dầu', 'Giai đoạn: chốt đơn'],
    ]},
  ];

  const thread = $('#thread');
  const clock = $('#clock');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const check = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function el(kind, a, b) {
    const d = document.createElement('div');
    if (kind === 'lead') {
      d.className = 'lead';
      d.innerHTML = `<span class="ok">${check}</span><div><b>Đã lưu khách vào phễu</b><span>${a}<br>${b}</span></div><span class="zl">Nhắn Zalo</span>`;
    } else if (kind === 'typing') {
      d.className = 'typing';
      d.innerHTML = '<i></i><i></i><i></i>';
    } else {
      d.className = 'msg ' + kind;
      d.innerHTML = (b ? `<span class="tag">${b}</span>` : '') + a;
    }
    return d;
  }

  function renderStatic(s) {
    clock.textContent = s.time;
    thread.innerHTML = '';
    s.lines.forEach(l => thread.appendChild(el(...l)));
  }

  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(thread);
  }
  const waitVisible = async () => { while (!visible || document.hidden) await sleep(400); };

  async function play() {
    let i = 0;
    while (true) {
      const s = scripts[i++ % scripts.length];
      clock.textContent = s.time;
      thread.classList.remove('fade');
      thread.innerHTML = '';
      await sleep(600);
      for (const l of s.lines) {
        await waitVisible();
        if (l[0] === 'out') {
          const t = el('typing');
          thread.appendChild(t);
          await sleep(1300);
          t.remove();
        } else if (l[0] === 'lead') {
          await sleep(500);
        }
        thread.appendChild(el(...l));
        await sleep(l[0] === 'in' ? 1100 : l[0] === 'lead' ? 3600 : 1700);
      }
      thread.classList.add('fade');
      await sleep(650);
    }
  }
  if (thread) reduce ? renderStatic(scripts[0]) : play();

  /* ---------- header + dock ---------- */
  const top = $('#top'), dock = $('#dock'), offer = $('#nhan-mien-phi');
  let offerVisible = false;
  if (offer && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { offerVisible = e.isIntersecting; onScroll(); }).observe(offer);
  }
  function onScroll() {
    const y = scrollY;
    top.classList.toggle('scrolled', y > 10);
    dock.classList.toggle('show', y > 600 && !offerVisible);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- day timeline ---------- */
  const steps = $$('#steps .step');
  const imgs = $$('#dayimgs img');
  const dt = $('#daytime'), dl = $('#daylabel');
  const labels = ['Hộp thư khách', 'Tự động theo dự án', 'Trang Hôm nay', 'Phễu khách hàng', 'Giọng đọc và Video', 'Lịch đăng', 'Nội dung ra tiền'];
  function activate(step) {
    steps.forEach(s => s.classList.toggle('on', s === step));
    const k = +step.dataset.img;
    imgs.forEach((im, j) => im.classList.toggle('on', j === k));
    if (dt) { dt.textContent = step.querySelector('time').textContent; dl.textContent = labels[k]; }
  }
  if (steps.length) {
    activate(steps[0]);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        es.forEach(e => { if (e.isIntersecting) activate(e.target); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(s => io.observe(s));
    }
  }

  /* ---------- tabs ---------- */
  const tabs = $$('[role="tab"]');
  function select(tab, focus) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      const p = document.getElementById(t.getAttribute('aria-controls'));
      p.hidden = !on;
      p.classList.toggle('show', on);
    });
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  /* ---------- chép số tài khoản ---------- */
  document.querySelectorAll('.copy[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); } catch (e) { return; }
      const old = btn.textContent;
      btn.textContent = 'Đã chép'; btn.classList.add('done');
      setTimeout(() => { btn.textContent = old; btn.classList.remove('done'); }, 1800);
    });
  });

  /* ---------- các bản cập nhật: lấy bản mới nhất từ GitHub ---------- */
  const vers = document.getElementById('vers');
  if (vers) {
    const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    fetch('https://raw.githubusercontent.com/filescualuu/mr-luu-tools/main/lich-su-phien-ban.json', {cache: 'no-cache'})
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (!d || !Array.isArray(d.ban) || !d.ban.length) return;
        vers.innerHTML = d.ban.map((b, i) => {
          const [y, m, dd] = String(b.date || '').split('-');
          return `<article class="ver${i ? '' : ' moi'}"><header><b>Bản ${esc(b.version)}</b><time datetime="${esc(b.date)}">${esc(dd)}/${esc(m)}/${esc(y)}</time>${i ? '' : '<em>Mới nhất</em>'}</header><ul>${(b.items || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></article>`;
        }).join('');
      })
      .catch(() => {});
  }

  /* ---------- video ---------- */
  const vid = $('#vid'), vplay = $('#vplay');
  if (vid && vplay) {
    vplay.addEventListener('click', () => {
      vid.controls = true;
      vplay.remove();
      vid.play().catch(() => {});
    });
  }
})();
