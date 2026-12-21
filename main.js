
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

// MOBILE NAVIGATION
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');

menuButton?.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.textContent = isOpen ? '×' : '☰';
});

navigation?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navigation.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    if (menuButton) menuButton.textContent = '☰';
  });
});

// CURRENT YEAR
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// SCROLL REVEAL ANIMATIONS
const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach(element => observer.observe(element));
} else {
  revealElements.forEach(element => element.classList.add('visible'));
}

// THREE.JS 3D HERO
const hero = document.querySelector('#hero3d');

if (hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  try {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      hero.clientWidth / hero.clientHeight,
      0.1,
      100
    );

    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(hero.clientWidth, hero.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    hero.appendChild(renderer.domElement);

    // Main floating glass-like ring
    const ringGeometry = new THREE.TorusGeometry(1.65, 0.035, 16, 120);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0x9dd9c1,
      metalness: 0.6,
      roughness: 0.22
    });

    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = 0.8;
    scene.add(ring);

    // Inner ring
    const innerGeometry = new THREE.TorusGeometry(1.2, 0.018, 12, 100);
    const innerMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.4,
      roughness: 0.3
    });

    const innerRing = new THREE.Mesh(innerGeometry, innerMaterial);
    innerRing.rotation.x = 1.1;
    innerRing.rotation.y = 0.5;
    scene.add(innerRing);

    // Medical cross
    const cross = new THREE.Group();

    const material = new THREE.MeshStandardMaterial({
      color: 0xd9f5e8,
      metalness: 0.25,
      roughness: 0.2
    });

    const vertical = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 1.45, 0.3),
      material
    );

    const horizontal = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.42, 0.3),
      material
    );

    cross.add(vertical, horizontal);
    scene.add(cross);

    // Floating particles
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 7;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }

    particleGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    );

    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xb3e5ce,
        size: 0.035,
        transparent: true,
        opacity: 0.7
      })
    );

    scene.add(particles);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.6));

    const light = new THREE.PointLight(0x9de5c8, 35);
    light.position.set(3, 3, 5);
    scene.add(light);

    // Animation
    let frame;
    const clock = new THREE.Clock();

    function animate() {
      frame = requestAnimationFrame(animate);

      const time = clock.getElapsedTime();

      ring.rotation.z = time * 0.16;
      ring.rotation.y = Math.sin(time * 0.4) * 0.25;

      innerRing.rotation.z = -time * 0.22;

      cross.rotation.y = Math.sin(time * 0.6) * 0.2;
      cross.position.y = Math.sin(time * 0.8) * 0.12;

      particles.rotation.y = time * 0.025;

      renderer.render(scene, camera);
    }

    animate();

    // Responsive canvas
    const resizeObserver = new ResizeObserver(() => {
      const width = hero.clientWidth;
      const height = hero.clientHeight;

      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });

    resizeObserver.observe(hero);

    window.addEventListener('pagehide', () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      renderer.dispose();
      ringGeometry.dispose();
      innerGeometry.dispose();
      particleGeometry.dispose();
      ringMaterial.dispose();
      innerMaterial.dispose();
    }, { once: true });

  } catch (error) {
    console.error('3D experience could not load:', error);
  }
}

// CONTACT FORM
const contactForm = document.querySelector('#contactForm');

contactForm?.addEventListener('submit', event => {
  event.preventDefault();

  if (!contactForm.reportValidity()) return;

  const data = new FormData(contactForm);

  const name = data.get('name');
  const email = data.get('email');
  const subject = data.get('subject');
  const message = data.get('message');

  // Replace with the hospital's verified email address.
  const hospitalEmail = 'REPLACE_WITH_OFFICIAL_EMAIL';

  if (hospitalEmail === 'REPLACE_WITH_OFFICIAL_EMAIL') {
    document.querySelector('#formNote').textContent =
      'The form is ready. Add the hospital email address in main.js to enable email preparation.';
    return;
  }

  const body = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\n\n${message}`
  );

  window.location.href =
    `mailto:${hospitalEmail}?subject=${encodeURIComponent(subject)}&body=${body}`;
});
