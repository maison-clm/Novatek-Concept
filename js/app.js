const html = document.documentElement;
const themeBtn = document.getElementById('themeToggle');
const logoImg = document.querySelector('.logo-img');
const LOGO_LIGHT = 'assets/logo-dark.png';
const LOGO_DARK = 'assets/logo-light.png';

function setLogoFor(theme) {
  if (!logoImg) return;
  logoImg.src = theme === 'dark' ? LOGO_DARK : LOGO_LIGHT;
}

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('novatek-theme', theme);
  setLogoFor(theme);
}

(function initTheme() {
  const saved = localStorage.getItem('novatek-theme');
  applyTheme(saved || html.getAttribute('data-theme') || 'light');
})();

themeBtn?.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  applyTheme(next);
});

document.querySelectorAll('[data-scroll]').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.querySelector(btn.getAttribute('data-scroll'));
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

const phoneImg = document.getElementById('phoneImage');
const colorMap = {
  rose: 'assets/hero-phone.png',
  graphite: 'assets/products/nova-x1-pro.jpg',
  silver: 'assets/products/nova-tab-studio.jpg',
  violet: 'assets/products/nova-flip-air.jpg'
};

document.querySelectorAll('.swatch').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach(item => item.classList.remove('active'));
    btn.classList.add('active');
    const next = colorMap[btn.dataset.color];
    if (phoneImg && next) {
      phoneImg.style.opacity = 0.5;
      setTimeout(() => {
        phoneImg.src = next;
        phoneImg.onload = () => { phoneImg.style.opacity = 1; };
      }, 120);
    }
  });
});

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => toast.classList.remove('show'), 2400);
}
window.showToast = showToast;

function cardTemplate(product) {
  return `
    <article class="card">
      <img src="${product.img}" alt="${product.name}">
      <div class="p">
        <h3>${product.name}</h3>
        <div class="row">
          <span class="price">${product.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</span>
          <button class="btn-ghost" onclick="showToast('Ajouté au panier (démo)')">Ajouter</button>
        </div>
      </div>
    </article>
  `;
}

function renderGrid(list, mount) {
  mount.innerHTML = list.map(cardTemplate).join('');
}

function initProductsPage(data) {
  const grid = document.getElementById('grid');
  if (!grid) return;

  const search = document.getElementById('search');
  const segs = [...document.querySelectorAll('.seg')];
  let state = { q: '', cat: 'all' };

  function apply() {
    let out = data.filter(product => state.cat === 'all' || product.cat === state.cat);
    if (state.q) {
      out = out.filter(product => product.name.toLowerCase().includes(state.q.toLowerCase()));
    }
    renderGrid(out, grid);
  }

  apply();

  search?.addEventListener('input', (event) => {
    state.q = event.target.value;
    apply();
  });

  segs.forEach(seg => {
    seg.addEventListener('click', () => {
      segs.forEach(item => item.classList.remove('active'));
      seg.classList.add('active');
      state.cat = seg.dataset.cat;
      apply();
      history.replaceState(null, '', `#${state.cat}`);
    });
  });

  const hash = location.hash.replace('#', '');
  if (hash && hash !== 'all') {
    const target = segs.find(seg => seg.dataset.cat === hash);
    target?.click();
  }
}
window.initProductsPage = initProductsPage;
