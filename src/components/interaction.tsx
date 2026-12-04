'use client';

import {useEffect, useRef} from 'react';

export function SiteMotion() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let destroy: (() => void) | undefined;
    let generation = 0;
    async function configure() {
      const current = ++generation;
      destroy?.();
      destroy = undefined;
      if (reduced.matches || !window.matchMedia('(pointer: fine)').matches) return;
      const {default: Lenis} = await import('lenis');
      if (current !== generation) return;
      const lenis = new Lenis({autoRaf: true, anchors: true, smoothWheel: true, lerp: 0.13});
      destroy = () => lenis.destroy();
    }
    void configure();
    reduced.addEventListener('change', configure);
    return () => {
      generation++;
      destroy?.();
      reduced.removeEventListener('change', configure);
    };
  }, []);
  return null;
}

export function PageMotion({hero = false}: {hero?: boolean}) {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    function openService() {
      const match = document.getElementById(location.hash.slice(1));
      if (match instanceof HTMLDetailsElement && match.closest('.service-list')) match.open = true;
    }
    openService();
    window.addEventListener('hashchange', openService);
    return () => window.removeEventListener('hashchange', openService);
  }, []);
  useEffect(() => {
    const root = marker.current?.parentElement;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let clear: (() => void) | undefined;
    let generation = 0;
    async function setup() {
      const current = ++generation;
      clear?.();
      clear = undefined;
      if (!root || reduced.matches) return;
      const [{gsap}, {ScrollTrigger}] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (current !== generation) return;
      gsap.registerPlugin(ScrollTrigger);
      const scope = gsap.context(() => {
        if (hero) {
          gsap.to('[data-hero-depth]', {yPercent: 7, ease: 'none', scrollTrigger: {trigger: '[data-hero]', start: 'top top', end: 'bottom top', scrub: true}});
        }
        root.querySelectorAll<HTMLElement>('[data-reveal]').forEach(element => {
          if (element.getBoundingClientRect().top < window.innerHeight * 0.9) return;
          gsap.from(element, {y: 20, duration: 0.74, ease: 'power3.out',
            scrollTrigger: {trigger: element, start: 'top 96%', once: true}});
        });
        root.querySelectorAll<HTMLElement>('[data-clip]').forEach(element => {
          if (element.getBoundingClientRect().top < window.innerHeight * 0.9) return;
          gsap.from(element, {clipPath: 'inset(5% 0 5% 0)', duration: 0.78, ease: 'power3.out',
            scrollTrigger: {trigger: element, start: 'top 97%', once: true}});
        });
      }, root);
      const scene = root.querySelector<HTMLElement>('[data-hero]');
      const target = scene?.querySelector<HTMLElement>('[data-magnetic]');
      function moveArt(event: PointerEvent) {
        if (event.pointerType !== 'mouse' || !scene) return;
        const bounds = scene.getBoundingClientRect();
        scene.style.setProperty('--pointer-x', ((event.clientX - bounds.left) / bounds.width - 0.5) * 13 + 'px');
        scene.style.setProperty('--pointer-y', ((event.clientY - bounds.top) / bounds.height - 0.5) * 9 + 'px');
      }
      function resetArt() {
        scene?.style.removeProperty('--pointer-x');
        scene?.style.removeProperty('--pointer-y');
      }
      function moveButton(event: PointerEvent) {
        if (event.pointerType !== 'mouse' || !target) return;
        const bounds = target.getBoundingClientRect();
        target.style.setProperty('--mag-x', (event.clientX - bounds.left - bounds.width / 2) * 0.08 + 'px');
        target.style.setProperty('--mag-y', (event.clientY - bounds.top - bounds.height / 2) * 0.13 + 'px');
      }
      function resetButton() {
        target?.style.removeProperty('--mag-x');
        target?.style.removeProperty('--mag-y');
      }
      scene?.addEventListener('pointermove', moveArt);
      scene?.addEventListener('pointerleave', resetArt);
      target?.addEventListener('pointermove', moveButton);
      target?.addEventListener('pointerleave', resetButton);
      clear = () => {
        scope.revert();
        scene?.removeEventListener('pointermove', moveArt);
        scene?.removeEventListener('pointerleave', resetArt);
        target?.removeEventListener('pointermove', moveButton);
        target?.removeEventListener('pointerleave', resetButton);
        resetArt();
        resetButton();
      };
    }
    let active = false;
    function activate() {
      if (active) return;
      active = true;
      void setup();
    }
    function motionPreferenceChanged() {
      if (active) void setup();
    }
    if (window.scrollY > 0) activate();
    window.addEventListener('scroll', activate, {once: true, passive: true});
    if (window.matchMedia('(pointer: fine)').matches) {
      root.addEventListener('pointermove', activate, {once: true, passive: true});
    }
    reduced.addEventListener('change', motionPreferenceChanged);
    return () => {
      generation++;
      clear?.();
      window.removeEventListener('scroll', activate);
      root.removeEventListener('pointermove', activate);
      reduced.removeEventListener('change', motionPreferenceChanged);
    };
  }, [hero]);
  return <span hidden ref={marker}/>;
}
