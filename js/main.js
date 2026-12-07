// Sarah Packages — Main JS
const WA = '923326180631';

document.addEventListener('DOMContentLoaded', () => {

  /* ── HAMBURGER ── */
  const hamburger = document.getElementById('hamburger');
  const mobMenu   = document.getElementById('mobMenu');
  if (hamburger && mobMenu) {
    hamburger.addEventListener('click', () => mobMenu.classList.toggle('open'));
    mobMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobMenu.classList.remove('open')));
  }

  /* ── HERO SLIDER ── */
  const slides = document.querySelectorAll('.hero-slide');
  const dots   = document.querySelectorAll('.hdot');
  let cur = 0, timer;
  const goTo = i => {
    slides[cur].classList.remove('active'); dots[cur].classList.remove('active');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('active'); dots[cur].classList.add('active');
  };
  const start = () => { timer = setInterval(() => goTo(cur + 1), 5000); };
  const reset = () => { clearInterval(timer); start(); };
  start();
  document.getElementById('heroPrev')?.addEventListener('click', () => { goTo(cur - 1); reset(); });
  document.getElementById('heroNext')?.addEventListener('click', () => { goTo(cur + 1); reset(); });
  dots.forEach(d => d.addEventListener('click', () => { goTo(+d.dataset.i); reset(); }));

  /* ── SCROLL TOP ── */
  const stBtn = document.getElementById('scrollTop');
  window.addEventListener('scroll', () => stBtn?.classList.toggle('show', window.scrollY > 500), { passive: true });
  stBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ── REVEAL ON SCROLL ── */
  const ro = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); ro.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => ro.observe(el));

  // Also observe cat-blocks individually
  const catObs = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        e.target.style.transitionDelay = (i * 0.08) + 's';
        e.target.classList.add('visible');
        catObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.05 });
  document.querySelectorAll('.cat-block').forEach(el => catObs.observe(el));

  /* ── CONTACT FORM ── */
  document.getElementById('contactForm')?.addEventListener('submit', e => {
    e.preventDefault(); showToast('Message sent! We will contact you shortly.'); e.target.reset();
  });

  /* ── TOAST ── */
  function showToast(msg) {
    const t = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3500);
  }

  /* ── CART STATE ── */
  let cart = [];
  try {
    const stored = JSON.parse(localStorage.getItem('sp_cart') || '[]');
    cart = stored.filter(i => typeof i.name === 'string' && !i.name.includes('$') && i.name.length < 120);
  } catch { cart = []; }

  function saveCart() { localStorage.setItem('sp_cart', JSON.stringify(cart)); }

  /* ── RENDER CART ── */
  function renderCart() {
    const list    = document.getElementById('cartList');
    const empty   = document.getElementById('cartEmpty');
    const footer  = document.getElementById('cartFooter');
    const total   = cart.reduce((s, i) => s + i.qty, 0);

    // Badges
    ['cartCount','cartCountMob'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = total;
      el.classList.toggle('show', total > 0);
    });
    const hc = document.getElementById('cartHeaderCount');
    if (hc) hc.textContent = total + (total === 1 ? ' item' : ' items');

    if (!list) return;
    empty.style.display   = cart.length ? 'none' : 'flex';
    footer.style.display  = cart.length ? 'flex' : 'none';

    list.innerHTML = '';
    cart.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'c-item';
      li.innerHTML = `
        <img class="c-item-img" src="images/${item.img || 'logo.png'}" alt="${item.name}"/>
        <div class="c-item-info">
          <div class="c-item-cat">${item.cat}</div>
          <div class="c-item-name">${item.name}</div>
          <div class="c-item-row">
            <div class="c-qty">
              <button class="qb" data-idx="${idx}" data-a="dec">−</button>
              <span class="qn">${item.qty}</span>
              <button class="qb" data-idx="${idx}" data-a="inc">+</button>
            </div>
            <button class="c-remove" data-idx="${idx}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        </div>`;
      list.appendChild(li);
    });

    list.querySelectorAll('.qb').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.idx;
      b.dataset.a === 'inc' ? cart[i].qty++ : cart[i].qty--;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      saveCart(); renderCart();
    }));
    list.querySelectorAll('.c-remove').forEach(b => b.addEventListener('click', () => {
      cart.splice(+b.dataset.idx, 1); saveCart(); renderCart();
    }));
  }

  /* ── CART OPEN/CLOSE ── */
  const drawer  = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartOverlay');
  const openCart  = () => { drawer.classList.add('open'); overlay.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const closeCart = () => { drawer.classList.remove('open'); overlay.classList.remove('open'); document.body.style.overflow = ''; };

  document.getElementById('cartToggle')?.addEventListener('click', openCart);
  document.getElementById('cartToggleMob')?.addEventListener('click', openCart);
  document.getElementById('cartClose')?.addEventListener('click', closeCart);
  overlay?.addEventListener('click', closeCart);

  /* ── ADD TO CART (product page buttons) ── */
  document.querySelectorAll('.atc-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.p;
      const cat  = btn.dataset.c;
      const img  = btn.dataset.img || 'logo.png';
      const ex   = cart.find(i => i.name === name);
      if (ex) ex.qty++;
      else cart.push({ name, cat, img, qty: 1 });
      saveCart(); renderCart();

      const orig = btn.innerHTML;
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg> Added!';
      btn.classList.add('added');
      setTimeout(() => { btn.innerHTML = orig; btn.classList.remove('added'); }, 2000);
      openCart();
    });
  });

  /* ── CLEAR CART ── */
  document.getElementById('cartClearBtn')?.addEventListener('click', () => { cart = []; saveCart(); renderCart(); });

  /* ── WHATSAPP CHECKOUT ── */
  document.getElementById('cartWhatsappBtn')?.addEventListener('click', () => {
    if (!cart.length) return;
    const note = document.getElementById('cartNote')?.value.trim();
    let msg = '*Sarah Packages — Product Enquiry*\n\n*Requested Products:*\n';
    cart.forEach((item, i) => { msg += `${i+1}. ${item.name}  ×${item.qty}  _(${item.cat})_\n`; });
    if (note) msg += `\n*Notes:*\n${note}`;
    msg += '\n\n_Please share pricing, MOQ, and delivery timeline._';
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank');
  });

  /* ── INIT ── */
  renderCart();
});
