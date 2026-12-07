// Products Page JS

document.addEventListener('DOMContentLoaded', () => {

  const grid     = document.getElementById('prodGrid');
  const sidebar  = document.getElementById('sidebarCats');
  const showing  = document.getElementById('prodShowing');
  const view4    = document.getElementById('view4');
  const view2    = document.getElementById('view2');

  /* ── COUNTER ANIMATION ── */
  const cnObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animCount(e.target);
        cnObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.pg-stat-n[data-count]').forEach(el => cnObs.observe(el));

  function animCount(el) {
    const target = parseInt(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const start  = performance.now();
    const dur    = 1400;
    const tick   = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(tick);
  }

  /* ── FILTER ── */
  function applyFilter(filter) {
    const cards    = grid.querySelectorAll('.pg-card');
    const labels   = grid.querySelectorAll('.pg-section-label');
    let visible    = 0;

    cards.forEach(c => {
      const show = filter === 'all' || c.dataset.cat === filter;
      c.classList.toggle('hidden', !show);
      if (show) visible++;
    });

    // Hide section labels with no visible cards
    labels.forEach(lbl => {
      const cat = lbl.dataset.cat;
      if (filter === 'all' || cat === filter) {
        lbl.classList.remove('hidden');
      } else {
        lbl.classList.add('hidden');
      }
    });

    if (showing) showing.innerHTML = `Showing <strong>${visible}</strong> product${visible !== 1 ? 's' : ''}`;

    // Animate visible cards
    cards.forEach((c, i) => {
      if (!c.classList.contains('hidden')) {
        c.style.animationDelay = (i % 8) * 0.05 + 's';
        c.style.animation = 'none';
        void c.offsetWidth;
        c.style.animation = '';
      }
    });
  }

  /* ── SIDEBAR CLICKS ── */
  if (sidebar) {
    sidebar.querySelectorAll('.sc-item').forEach(item => {
      item.addEventListener('click', () => {
        sidebar.querySelectorAll('.sc-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        applyFilter(item.dataset.filter);
        // Scroll to products on mobile
        if (window.innerWidth < 768) {
          document.querySelector('.prod-content')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ── VIEW TOGGLE ── */
  view4?.addEventListener('click', () => {
    grid.className = 'pg-grid cols-4';
    view4.classList.add('active');
    view2?.classList.remove('active');
  });
  view2?.addEventListener('click', () => {
    grid.className = 'pg-grid cols-2';
    view2.classList.add('active');
    view4?.classList.remove('active');
  });

  /* ── ADD TO ENQUIRY (products page) ── */
  document.querySelectorAll('.pg-atc').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.p;
      const cat  = btn.dataset.c;
      const img  = btn.dataset.img || 'logo.png';

      // Use cart from main.js localStorage
      let cart = [];
      try { cart = JSON.parse(localStorage.getItem('sp_cart') || '[]'); } catch {}
      const ex = cart.find(i => i.name === name);
      if (ex) ex.qty++;
      else cart.push({ name, cat, img, qty: 1 });
      localStorage.setItem('sp_cart', JSON.stringify(cart));

      // Update badge
      const total = cart.reduce((s, i) => s + i.qty, 0);
      ['cartCount', 'cartCountMob'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = total;
        el.classList.toggle('show', total > 0);
      });

      // Button feedback
      const orig = btn.innerHTML;
      btn.innerHTML = '✓ Added to Cart!';
      btn.classList.add('added');
      setTimeout(() => { btn.innerHTML = orig; btn.classList.remove('added'); }, 2000);

      // Open cart drawer
      document.getElementById('cartDrawer')?.classList.add('open');
      document.getElementById('cartOverlay')?.classList.add('open');
      document.body.style.overflow = 'hidden';

      // Re-render cart
      if (window.renderCartFn) window.renderCartFn();
      else {
        // trigger main.js cart render via event
        window.dispatchEvent(new CustomEvent('cartUpdated'));
      }
    });
  });

  /* ── SCROLL TO SECTION from URL hash ── */
  if (window.location.hash) {
    const target = window.location.hash.replace('#sec-', '');
    if (target) {
      const item = document.querySelector(`.sc-item[data-filter="${target}"]`);
      if (item) {
        setTimeout(() => item.click(), 400);
      }
    }
  }

});
