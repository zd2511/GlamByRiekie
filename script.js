(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  menu?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? '×' : '☰';
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menu?.setAttribute('aria-expanded', 'false'); if (menu) menu.textContent = '☰';
  }));
  document.querySelectorAll('.enquire-link').forEach(button => button.addEventListener('click', () => {
    const brand = button.dataset.brand;
    const product = button.dataset.product;
    const message = product ? `Hi Riekie! I'd like to enquire about ${product} from ${brand}. Could you please help me with availability and ordering?` : `Hi Riekie! I'd like to enquire about ${brand}. Could you please help me with the available products and ordering?`;
    window.open(`https://wa.me/27730546775?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }));
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
  }), {threshold: .12});
  document.querySelectorAll('.hero-copy,.section-heading,.product-card,.brand-intro,.brand-tile,.ritual-copy,.brochure-card,.contact-glass').forEach(el => {el.classList.add('reveal'); observer.observe(el);});
  document.getElementById('year').textContent = new Date().getFullYear();
})();
