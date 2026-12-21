
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.14.2/index.js';
import { ScrollTrigger } from 'https://cdn.jsdelivr.net/npm/gsap@3.14.2/ScrollTrigger.js';

gsap.registerPlugin(ScrollTrigger);

// PAGE LOADER
window.addEventListener('load', () => {
  const loader = document.querySelector('#loader');

  if (loader) {
    gsap.to(loader, {
      opacity: 0,
      duration: 0.7,
      delay: 0.3,
      onComplete: () => loader.classList.add('hide')
    });
  }

  ScrollTrigger.refresh();
});

// MOBILE NAVIGATION
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');

menuButton?.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.textContent = open ? '×' : '☰';
  menuButton.setAttribute('aria-expanded', String(open));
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

// PREMIUM SCROLL ANIMATIONS
gsap.utils.toArray('.reveal').forEach(element => {
  gsap.fromTo(element,
    { opacity: 0, y: 35 },
    {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 88%',
        once: true
      }
    }
  );
});

// HERO TEXT ANIMATION
const heroContent = document.querySelector('.hero-content');

if (heroContent) {
  gsap.from(heroContent.children, {
    opacity: 0,
    y: 35,
    duration: 1,
    stagger: 0.15,
    ease: 'power3.out',
    delay: 0.5
  });
}

// THREE.JS MEDICAL EXPERIENCE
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

    camera.position.z = 7;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(hero.clientWidth, hero.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    hero.appendChild(renderer.domElement);

    // Main medical ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.035, 16, 120),
      new THREE.MeshStandardMaterial({
        color: 0x9dd9c1,
        metalness: 0.6,
        roughness: 0.2
      })
    );

    ring.rotation.x = 0.8;
    scene.add(ring);

    // Inner ring
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.2, 0.018, 12, 100),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.4,
        roughness: 0.3
      })
    );

    innerRing.rotation.x = 1;
    innerRing.rotation.y = 0.5;
    scene.add(innerRing);

    // 3D medical cross
    const cross = new THREE.Group();

    const crossMaterial = new THREE.MeshStandardMaterial({
      color: 0xd9f5e8,
      metalness: 0.3,
      roughness: 0.2
    });

    cross.add(
      new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 1.4, 0.3),
        crossMaterial
      ),
      new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.4, 0.3),
        crossMaterial
      )
    );

    scene.add(cross);

    // Floating particles
    const count = 150;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 8;
    }

    const particleGeometry = new THREE.BufferGeometry();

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
    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const light = new THREE.PointLight(0x9de5c8, 35);
    light.position.set(3, 3, 5);
    scene.add(light);

    // Animation
    const clock = new THREE.Clock();
    let animationFrame;

    function animate() {
      animationFrame = requestAnimationFrame(animate);

      const time = clock.getElapsedTime();

      ring.rotation.z = time * 0.15;
      innerRing.rotation.z = -time * 0.2;

      cross.rotation.y = Math.sin(time * 0.5) * 0.2;
      cross.position.y = Math.sin(time * 0.8) * 0.12;

      particles.rotation.y = time * 0.025;

      renderer.render(scene, camera);
    }

    animate();

    // Responsive 3D scene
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
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      renderer.dispose();
      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose();

        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
    }, { once: true });

  } catch (error) {
    console.error('3D experience error:', error);
  }
}

// APPOINTMENT BOOKING
const bookingForm = document.querySelector('#bookingForm');
const dateInput = document.querySelector('#appointmentDate');

if (dateInput) {
  const today = new Date();
  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');

  dateInput.min = localToday;
}

bookingForm?.addEventListener('submit', event => {
  event.preventDefault();

  if (!bookingForm.reportValidity()) return;

  const message = document.querySelector('#bookingMessage');

  message.textContent =
    'Your form is ready, but online booking has not yet been connected to the hospital. Please contact reception to arrange your appointment.';

  message.style.color = '#286b65';

  // A real booking backend must be connected here
  // before appointment requests can be received or stored.
});
