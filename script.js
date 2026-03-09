/* ===========================================================
   script.js  —  Three.js 3D scene  +  GSAP scroll animations
                 +  Tilt cards  +  Cursor glow  +  Nav logic
   =========================================================== */

// ─── THREE.JS  —  Animated 3D Background ────────────────────
(function initThreeBackground() {
  const canvas = document.getElementById('bg-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  // ── Lights ──
  const ambient = new THREE.AmbientLight(0x8b5cf6, 0.4);
  scene.add(ambient);

  const point1 = new THREE.PointLight(0x38e8ff, 1.4, 60);
  point1.position.set(15, 15, 15);
  scene.add(point1);

  const point2 = new THREE.PointLight(0xf9a8d4, 1.0, 60);
  point2.position.set(-15, -10, 10);
  scene.add(point2);

  // ── Materials ──
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.18,
    roughness: 0.1,
    metalness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    wireframe: false,
  });

  const wireframeMat = new THREE.MeshBasicMaterial({
    color: 0x38e8ff,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
  });

  // ── Geometries ──
  const shapes = [];

  function addShape(geometry, mat, x, y, z, scale) {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(scale);
    mesh.userData = {
      baseX: x, baseY: y, baseZ: z,
      rotSpeed: { x: (Math.random() - 0.5) * 0.005, y: (Math.random() - 0.5) * 0.005 },
      floatOffset: Math.random() * Math.PI * 2,
      floatAmp: 0.3 + Math.random() * 0.5,
      floatSpeed: 0.3 + Math.random() * 0.4,
    };
    scene.add(mesh);
    shapes.push(mesh);
    return mesh;
  }

  // Icosahedrons (crystal-like)
  addShape(new THREE.IcosahedronGeometry(1, 0), glassMat, -12, 6, -5, 2.2);
  addShape(new THREE.IcosahedronGeometry(1, 1), wireframeMat, 14, -4, -8, 3);

  // Octahedrons
  addShape(new THREE.OctahedronGeometry(1, 0), glassMat, 10, 8, -10, 1.8);
  addShape(new THREE.OctahedronGeometry(1, 0), wireframeMat, -8, -8, -6, 2.5);

  // Torus
  addShape(new THREE.TorusGeometry(1, 0.35, 16, 50), glassMat, 0, -10, -12, 2);
  addShape(new THREE.TorusGeometry(1.5, 0.2, 16, 60), wireframeMat, -14, 0, -15, 2);

  // Dodecahedron
  addShape(new THREE.DodecahedronGeometry(1, 0), glassMat, 6, 12, -14, 1.6);

  // Torus Knots
  addShape(new THREE.TorusKnotGeometry(0.8, 0.25, 80, 12), wireframeMat, 16, 4, -12, 1.5);
  addShape(new THREE.TorusKnotGeometry(1, 0.3, 80, 12), glassMat, -6, 14, -18, 1.2);

  // Small spheres
  for (let i = 0; i < 12; i++) {
    const x = (Math.random() - 0.5) * 40;
    const y = (Math.random() - 0.5) * 30;
    const z = -8 - Math.random() * 20;
    const s = 0.15 + Math.random() * 0.35;
    addShape(new THREE.SphereGeometry(1, 8, 8), wireframeMat, x, y, z, s);
  }

  // ── Mouse tracking ──
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ── Scroll tracking ──
  let scrollProgress = 0;
  window.addEventListener('scroll', () => {
    scrollProgress = window.scrollY / (document.body.scrollHeight - window.innerHeight);
  }, { passive: true });

  // ── Animate ──
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    shapes.forEach((mesh) => {
      const d = mesh.userData;
      mesh.rotation.x += d.rotSpeed.x;
      mesh.rotation.y += d.rotSpeed.y;
      mesh.position.y = d.baseY + Math.sin(t * d.floatSpeed + d.floatOffset) * d.floatAmp;
      mesh.position.x = d.baseX + Math.cos(t * d.floatSpeed * 0.7 + d.floatOffset) * d.floatAmp * 0.5;
    });

    // Camera reacts to mouse + scroll
    camera.position.x += (mouseX * 3 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 2 - camera.position.y) * 0.02;
    camera.rotation.z = scrollProgress * 0.15;
    camera.lookAt(0, 0, -10);

    // Move lights
    point1.position.x = Math.sin(t * 0.3) * 18;
    point1.position.y = Math.cos(t * 0.2) * 12;
    point2.position.x = Math.cos(t * 0.25) * 16;
    point2.position.y = Math.sin(t * 0.35) * 10;

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();


// ─── CURSOR GLOW ─────────────────────────────────────────────
(function initCursorGlow() {
  const glow = document.getElementById('cursorGlow');
  if (!glow || window.innerWidth < 768) return;

  let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  let gx = cx, gy = cy;

  document.addEventListener('mousemove', (e) => {
    cx = e.clientX;
    cy = e.clientY;
  });

  function tick() {
    gx += (cx - gx) * 0.08;
    gy += (cy - gy) * 0.08;
    glow.style.left = gx + 'px';
    glow.style.top  = gy + 'px';
    requestAnimationFrame(tick);
  }
  tick();
})();


// ─── NAVBAR ──────────────────────────────────────────────────
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  const links     = document.querySelectorAll('.nav-link');
  const sections  = document.querySelectorAll('.section, .hero');
  const backToTop = document.getElementById('backToTop');

  // Scroll state
  function onScroll() {
    const sy = window.scrollY;
    navbar.classList.toggle('scrolled', sy > 60);
    backToTop.classList.toggle('visible', sy > 500);

    // Active highlight
    let current = '';
    sections.forEach((sec) => {
      if (sy >= sec.offsetTop - 120) current = sec.id;
    });
    links.forEach((l) => {
      l.classList.toggle('active', l.dataset.section === current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  links.forEach((l) =>
    l.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
    })
  );

  // Back to top
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


// ─── GSAP SCROLL ANIMATIONS ─────────────────────────────────
(function initGSAP() {
  gsap.registerPlugin(ScrollTrigger);

  // Hero entrance
  const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });
  heroTL
    .from('.hero-profile',  { scale: 0.5, opacity: 0, duration: 1, ease: 'back.out(1.4)' })
    .from('.hero-badge',   { y: 30, opacity: 0, duration: 0.8 }, '-=0.5')
    .from('.hero-name',    { y: 50, opacity: 0, duration: 1, scale: 0.95 }, '-=0.4')
    .from('.hero-title-wrapper', { y: 30, opacity: 0, duration: 0.8 }, '-=0.5')
    .from('.hero-tagline', { y: 20, opacity: 0, duration: 0.8 }, '-=0.4')
    .from('.hero-cta .btn', { y: 20, opacity: 0, duration: 0.6, stagger: 0.15 }, '-=0.3')
    .from('.hero-scroll-hint', { y: 10, opacity: 0, duration: 0.8 }, '-=0.2');

  // Section headings
  gsap.utils.toArray('.section-heading').forEach((heading) => {
    gsap.from(heading, {
      scrollTrigger: { trigger: heading, start: 'top 85%', toggleActions: 'play none none none' },
      x: -40, opacity: 0, duration: 0.8, ease: 'power2.out',
    });
  });

  // About
  gsap.from('.about-image-col', {
    scrollTrigger: { trigger: '#about', start: 'top 75%' },
    x: -60, opacity: 0, duration: 1, ease: 'power2.out',
  });
  gsap.from('.about-text-col', {
    scrollTrigger: { trigger: '#about', start: 'top 75%' },
    x: 60, opacity: 0, duration: 1, ease: 'power2.out',
  });

  // Skill cards
  gsap.utils.toArray('.skill-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 85%' },
      y: 60, opacity: 0, duration: 0.8, delay: i * 0.15, ease: 'power2.out',
    });
  });

  // Project cards
  gsap.utils.toArray('.project-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 85%' },
      y: 80, opacity: 0, rotationY: 8, duration: 0.9, delay: i * 0.15, ease: 'power3.out',
      clearProps: 'transform',
    });
  });

  // Contact items
  gsap.utils.toArray('.contact-item').forEach((item, i) => {
    gsap.from(item, {
      scrollTrigger: { trigger: item, start: 'top 90%' },
      x: -40, opacity: 0, duration: 0.6, delay: i * 0.1, ease: 'power2.out',
    });
  });

  // Contact form
  gsap.from('.contact-form', {
    scrollTrigger: { trigger: '.contact-form', start: 'top 80%' },
    x: 60, opacity: 0, duration: 1, ease: 'power2.out',
  });

  // Skill chips stagger
  gsap.utils.toArray('.skill-card').forEach((card) => {
    const chips = card.querySelectorAll('.skill-chip');
    gsap.from(chips, {
      scrollTrigger: { trigger: card, start: 'top 80%' },
      scale: 0.7, opacity: 0, duration: 0.4, stagger: 0.05, ease: 'back.out(1.4)',
    });
  });

  // Footer social icons stagger
  gsap.from('.footer-socials a', {
    scrollTrigger: { trigger: '.footer', start: 'top 90%' },
    y: 20, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(1.7)',
  });

  // About highlights counter pop
  gsap.utils.toArray('.highlight-item').forEach((item, i) => {
    gsap.from(item, {
      scrollTrigger: { trigger: item, start: 'top 90%' },
      scale: 0.6, opacity: 0, duration: 0.6, delay: i * 0.12, ease: 'back.out(1.5)',
    });
  });
})();


// ─── 3D TILT CARDS ───────────────────────────────────────────
(function initTiltCards() {
  if (window.innerWidth < 768) return;

  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -8;
      const rotateY = ((x - cx) / cx) * 8;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      card.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
      setTimeout(() => { card.style.transition = ''; }, 500);
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });
})();


// ─── CONTACT FORM (UI-only) ─────────────────────────────────
document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  form.innerHTML = `
    <div class="form-success">
      <i class="fas fa-check-circle"></i>
      <h3>Message Sent!</h3>
      <p>Thank you for reaching out. I'll get back to you soon.</p>
    </div>
  `;
});
