
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// MOBILE NAVIGATION
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

menuButton?.addEventListener('click', () => {
  nav.classList.toggle('open');
});

nav?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => nav.classList.remove('open'));
});

// SCROLL REVEAL ANIMATIONS
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.feature, .service').forEach((item, index) => {
  item.classList.add('reveal');
  item.style.transitionDelay = `${(index % 4) * 100}ms`;
  observer.observe(item);
});

// INTERACTIVE THREE.JS 3D SCENE
const mount = document.querySelector('#hero-3d');

if (mount) {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    35,
    mount.clientWidth / mount.clientHeight,
    0.1,
    100
  );

  camera.position.z = 8;

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.setSize(mount.clientWidth, mount.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  mount.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 1.7));

  const light = new THREE.DirectionalLight(0xffffff, 2.5);
  light.position.set(4, 5, 6);
  scene.add(light);

  const greenLight = new THREE.PointLight(0x8ec7a8, 28, 20);
  greenLight.position.set(-4, -2, 4);
  scene.add(greenLight);

  const group = new THREE.Group();
  scene.add(group);

  const jade = new THREE.MeshPhysicalMaterial({
    color: 0x6caa91,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 1
  });

  const pale = new THREE.MeshPhysicalMaterial({
    color: 0xd8eee0,
    roughness: 0.28,
    clearcoat: 0.8
  });

  const dark = new THREE.MeshStandardMaterial({
    color: 0x285e55,
    roughness: 0.25,
    metalness: 0.2
  });

  // Main abstract 3D sculpture
  const core = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.05, 0.29, 150, 24, 2, 3),
    jade
  );

  core.rotation.set(0.45, 0.25, 0.2);
  group.add(core);

  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 48, 48),
    pale
  );

  orb.position.set(0.05, 0.05, 0.2);
  group.add(orb);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.65, 0.025, 12, 120),
    dark
  );

  ring.rotation.x = Math.PI / 2.6;
  ring.rotation.y = 0.3;
  group.add(ring);

  const smallOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 24, 24),
    dark
  );

  smallOrb.position.set(1.65, 0.25, 0.2);
  group.add(smallOrb);

  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;

  mount.addEventListener('pointermove', event => {
    const rect = mount.getBoundingClientRect();

    targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.65;
    targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.45;
  });

  mount.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
  });

  let animationFrame;

  function animate() {
    animationFrame = requestAnimationFrame(animate);

    pointerX += (targetX - pointerX) * 0.035;
    pointerY += (targetY - pointerY) * 0.035;

    group.rotation.y += 0.0025;
    group.rotation.x = pointerX + Math.sin(Date.now() * 0.00045) * 0.08;
    group.rotation.z = pointerY;

    renderer.render(scene, camera);
  }

  animate();

  function resizeScene() {
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
  }

  window.addEventListener('resize', resizeScene);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animationFrame);
    } else {
      animate();
    }
  });
}

// DEMO CONTACT FORM
const form = document.querySelector('.contact-form');

form?.addEventListener('submit', event => {
  event.preventDefault();

  const data = new FormData(form);

  const subject = encodeURIComponent(
    `Hillin Hospital enquiry: ${data.get('topic')}`
  );

  const body = encodeURIComponent(
    `Name: ${data.get('name')}\n` +
    `Email: ${data.get('email')}\n` +
    `Topic: ${data.get('topic')}\n\n` +
    `Message:\n${data.get('message')}`
  );

  const feedback = document.querySelector('.form-feedback');

  feedback.textContent =
    'Opening your email application. Please verify the hospital email address before publishing.';

  window.location.href =
    `mailto:hello@hillinhospital.example?subject=${subject}&body=${body}`;
});
