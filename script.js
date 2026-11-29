// ============================================
// NOVOELECTRA LANDING - SCRIPT CON DEBUG
// ============================================

console.log('🔍 Script.js cargado...');

// CONFIGURACIÓN ADMIN
// La contraseña NO se guarda aquí: solo su huella cifrada (PBKDF2-SHA256).
// Para cambiarla, ejecuta: tools/cambiar-contrasena-admin.ps1
const ADMIN_SALT = '13c868d7fbf78d55a7b1b09df9779721';
const ADMIN_HASH = 'eb802b97634e3cdc373714bea3fe5f199b1c592236c365238bb2996112d377e9';
const ADMIN_ITERATIONS = 200000;
const ADMIN_URL = 'admin/index.html';

async function hashAdminPassword(password) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(ADMIN_SALT), iterations: ADMIN_ITERATIONS },
    key, 256
  );
  return Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ============================================
// MENÚ MÓVIL
// ============================================
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger && navMenu) {
  hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    document.body.classList.toggle('menu-open', navMenu.classList.contains('active'));
  });

  document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      document.body.classList.remove('menu-open');
    });
  });
}

// ============================================
// ACCESO ADMIN - DIRECTO SIN DOMCONTENTLOADED
// ============================================
console.log('🔍 Buscando logo con ID: adminAccessLogo');
const logo = document.getElementById('adminAccessLogo');
console.log('🔍 Logo encontrado:', logo);

if (logo) {
  console.log('✅ Logo encontrado. Agregando eventos...');
  
  let pressTimer;
  let pressStartTime;
  const modal = document.getElementById('adminLoginModal');
  const progressBar = document.getElementById('adminPressProgress');
  const passwordField = document.getElementById('adminPassword');
  const errorEl = document.getElementById('adminLoginError');
  const cancelBtn = document.getElementById('cancelAdminLogin');

  console.log('🔍 Modal:', modal);
  console.log('🔍 ProgressBar:', progressBar);
  console.log('🔍 Password:', passwordField);

  function startPress(e) {
    console.log('👆 Logo presionado');
    e.preventDefault();
    pressStartTime = Date.now();
    
    if (progressBar) {
      progressBar.style.width = '0%';
      progressBar.style.transition = 'width 3s linear';
    }
    
    logo.classList.add('logo-pressed');
    
    pressTimer = setTimeout(() => {
      console.log('⏰ 3 segundos completados!');
      logo.classList.remove('logo-pressed');
      
      if (modal) {
        modal.style.display = 'flex';
        console.log('✅ Modal mostrado');
      }
      
      if (passwordField) passwordField.focus();
      
      if (progressBar) {
        progressBar.style.width = '100%';
        progressBar.style.background = '#15486B';
      }
      
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    }, 3000);
    
    function updateProgress() {
      if (!pressTimer) return;
      const elapsed = Date.now() - pressStartTime;
      const progress = Math.min((elapsed / 3000) * 100, 100);
      if (progressBar) progressBar.style.width = progress + '%';
      if (progress < 100) requestAnimationFrame(updateProgress);
    }
    
    updateProgress();
  }

  function cancelPress() {
    console.log('❌ Presión cancelada');
    clearTimeout(pressTimer);
    pressTimer = null;
    if (progressBar) {
      progressBar.style.width = '0%';
      progressBar.style.transition = 'width 0.3s ease';
    }
    logo.classList.remove('logo-pressed');
  }

  // Eventos mouse
  logo.addEventListener('mousedown', startPress);
  logo.addEventListener('mouseup', cancelPress);
  logo.addEventListener('mouseleave', cancelPress);
  
  // Eventos touch (móvil)
  logo.addEventListener('touchstart', startPress);
  logo.addEventListener('touchend', cancelPress);
  logo.addEventListener('touchcancel', cancelPress);

  // Cancelar modal
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      if (modal) modal.style.display = 'none';
      if (errorEl) errorEl.style.display = 'none';
      if (passwordField) passwordField.value = '';
    });
  }

  // Cerrar modal click fuera
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.style.display = 'none';
        if (errorEl) errorEl.style.display = 'none';
        if (passwordField) passwordField.value = '';
      }
    });
  }

  // Login form
  const loginForm = document.getElementById('adminLoginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const password = passwordField.value;
      let ok = false;
      if (ADMIN_HASH && ADMIN_SALT && window.crypto && crypto.subtle) {
        try {
          ok = (await hashAdminPassword(password)) === ADMIN_HASH;
        } catch (err) {
          console.error('Error verificando contraseña:', err);
        }
      }

      if (ok) {
        console.log('✅ Contraseña correcta!');
        sessionStorage.setItem('novo_admin', 'true');
        console.log('✅ Sesión guardada:', sessionStorage.getItem('novo_admin'));
        
        if (errorEl) {
          errorEl.textContent = '✅ Acceso correcto. Redirigiendo...';
          errorEl.style.background = '#F4F5F7';
          errorEl.style.color = '#15486B';
          errorEl.style.display = 'block';
        }
        
        setTimeout(() => {
          console.log('🔄 Redirigiendo a:', ADMIN_URL);
          window.location.href = ADMIN_URL;
        }, 1000);
      } else {
        console.log('❌ Contraseña incorrecta');
        if (errorEl) {
          errorEl.textContent = '❌ Contraseña incorrecta';
          errorEl.style.background = '#0E1B24';
          errorEl.style.color = '#E2FF00';
          errorEl.style.display = 'block';
        }
        if (passwordField) passwordField.value = '';
      }
    });
  }

  console.log('✅ Eventos de admin agregados correctamente');
} else {
  console.error('❌ NO se encontró el logo con ID "adminAccessLogo"');
  console.error('❌ Revisa que el HTML tenga: id="adminAccessLogo" en la imagen del logo');
}

// ============================================
// FAQ ACCORDION
// ============================================
document.querySelectorAll('.faq-question').forEach(button => {
  button.addEventListener('click', () => {
    const faqItem = button.parentElement;
    const isActive = faqItem.classList.contains('active');
    
    document.querySelectorAll('.faq-item').forEach(item => {
      item.classList.remove('active');
    });
    
    if (!isActive) {
      faqItem.classList.add('active');
    }
  });
});

// ============================================
// ANIMACIÓN AL SCROLL
// ============================================
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

document.querySelectorAll('.fade-in').forEach(el => {
  observer.observe(el);
});

// ============================================
// SMOOTH SCROLL
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// ============================================
// NAVBAR SCROLL
// ============================================
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  if (window.pageYOffset > 100) {
    navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
  } else {
    navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
  }
});

console.log('✅ Script.js inicializado correctamente');
// ============================================
// GALERÍA DE TRABAJOS + VISOR
// ============================================
(function () {
  const grid = document.querySelector('.works-grid');
  if (!grid) return;

  const items = Array.from(grid.querySelectorAll('.work'));
  const filters = document.querySelectorAll('.works-filter');
  const countEl = document.querySelector('.works-count');
  if (countEl) countEl.textContent = items.length;

  items.forEach(item => {
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
  });

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      grid.classList.toggle('filtered', f !== 'todos');
      filters.forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      items.forEach(item => {
        const show = f === 'todos' || item.dataset.cat === f;
        item.classList.toggle('is-hidden', !show);
        if (show) {
          item.style.animation = 'none';
          void item.offsetWidth;
          item.style.animation = '';
        }
      });
    });
  });

  // Visor
  const lb = document.getElementById('lightbox');
  const lbImg = lb.querySelector('.lightbox-img');
  const lbCap = lb.querySelector('.lightbox-caption');
  let visible = [];
  let index = 0;
  let lastFocus = null;

  function show(i) {
    index = (i + visible.length) % visible.length;
    const img = visible[index].querySelector('img');
    lbImg.src = img.dataset.full || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = visible[index].querySelector('figcaption').textContent;
    const n = document.createElement('span');
    n.textContent = (index + 1) + ' / ' + visible.length;
    lbCap.appendChild(n);
  }

  function open(item) {
    visible = items.filter(it => !it.classList.contains('is-hidden'));
    lastFocus = item;
    show(visible.indexOf(item));
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    lb.querySelector('.lightbox-close').focus();
  }

  function close() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    lbImg.removeAttribute('src');
    if (lastFocus) lastFocus.focus();
  }

  items.forEach(item => {
    item.addEventListener('click', () => open(item));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(item); }
    });
  });

  lb.querySelector('.lightbox-close').addEventListener('click', close);
  lb.querySelector('.prev').addEventListener('click', e => { e.stopPropagation(); show(index - 1); });
  lb.querySelector('.next').addEventListener('click', e => { e.stopPropagation(); show(index + 1); });
  lb.addEventListener('click', e => { if (e.target === lb) close(); });

  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });

  // Deslizar en el móvil
  let startX = null;
  lb.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();

// ============================================
// OPINIONES DE CLIENTES (desde testimonios.json)
// ============================================
(function () {
  const grid = document.getElementById('testimonialsGrid');
  if (!grid) return;

  const iniciales = nombre => nombre.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();

  function tarjeta(t) {
    const fig = document.createElement('figure');
    fig.className = 'testimonial-card';
    const quote = document.createElement('blockquote');
    quote.textContent = '"' + t.texto + '"';
    const cap = document.createElement('figcaption');
    cap.className = 'testimonial-author';
    const avatar = document.createElement('span');
    avatar.className = 'author-avatar';
    avatar.textContent = iniciales(t.nombre);
    const info = document.createElement('span');
    info.className = 'author-info';
    const nombre = document.createElement('strong');
    nombre.textContent = t.nombre;
    const detalle = document.createElement('span');
    detalle.textContent = [t.instalacion, t.fuente].filter(Boolean).join(' · ');
    info.append(nombre, detalle);
    cap.append(avatar, info);
    fig.append(quote, cap);
    return fig;
  }

  fetch('testimonios.json?t=' + Date.now())
    .then(r => r.ok ? r.json() : { testimonios: [] })
    .then(data => {
      const lista = (data.testimonios || []).filter(t => t && t.nombre && t.texto);
      if (!lista.length) return;
      lista.forEach(t => grid.appendChild(tarjeta(t)));
      grid.hidden = false;
      const titulo = document.getElementById('feedbackTitle');
      if (titulo) titulo.textContent = '¿Quieres dejar tu opinión?';
    })
    .catch(() => { /* sin opiniones: se muestra solo la invitación */ });
})();
