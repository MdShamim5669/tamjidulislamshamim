'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import TextFx from './TextFx';
import { curtainDelay, markNavigation } from './curtain';
import './scroll-fx.css';

/**
 * Additive scroll animation layer. It finds existing elements by class name and
 * animates them with data attributes, so no section component has to change.
 */
const REVEALS: Array<[selector: string, effect: string]> = [
  // Home: skills
  ['.skills-section .section-tag', 'fade'],
  ['.skills-tab-bar', 'rise'],
  ['.skill-meter-card', 'flip'],
  // Home: education and process
  ['.ref-edu-badge-pill', 'pop'],
  ['.ref-simple-edu-card', 'left'],
  ['.ref-simple-process-card', 'right'],
  ['.ref-simple-edu-item', 'rise'],
  ['.ref-process-point-row', 'rise'],
  // Home: horizontal project and course tracks
  ['.horizontal-scroll-pin-section .ref-carousel-card', 'slide'],
  ['.horizontal-course-card', 'slide'],
  // Home: experience
  ['.ref-exp-badge-pill', 'pop'],
  ['.ref-exp-card-box', 'rise'],
  ['.ref-exp-deliverable-item', 'left'],
  // Home: services
  ['.ref-eyebrow-dash', 'left'],
  ['.ref-service-card', 'flip'],
  ['.ref-services-bottom-row', 'pop'],
  // Home: footer
  ['.ref-footer-cell', 'rise'],
  ['.ref-info-item', 'left'],
  ['.ref-footer-bottom', 'fade'],
  // Projects, services and courses pages
  ['.category-pill', 'pop'],
  ['.project-archive-card', 'rise'],
  ['.service-catalog-card', 'rise'],
  ['.course-split-catalog-card', 'rise'],
  ['.services-cta-banner', 'rise'],
];

const ALL_REVEALS = REVEALS.map(([selector]) => selector).join(',');
const STAGGER_MS = 80;
const MAX_STAGGER = 6;
const LONGEST_EFFECT_MS = 1800;

const isScrollLayer = (node: HTMLElement) =>
  node.tagName === 'TEXTAREA' ||
  node.matches('[class*="modal"], [role="dialog"], .navbar-mobile-overlay');

export default function ScrollFx() {
  const pathname = usePathname();
  const progressRef = useRef<HTMLDivElement>(null);
  const isAdmin = pathname?.startsWith('/admin') ?? false;

  // Entrances wait for the page curtain after a route change
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (firstPath.current !== pathname) markNavigation();
    firstPath.current = pathname;
  }, [pathname]);

  // Inertial wheel scrolling. Touch scrolling stays native.
  useEffect(() => {
    if (isAdmin || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({ autoRaf: true, lerp: 0.11, prevent: isScrollLayer });
    const bar = CSS.supports('animation-timeline: scroll()') ? null : progressRef.current;

    lenis.on('scroll', () => {
      const marquee = document.querySelector<HTMLElement>('.skills-marquee-container');
      if (marquee) {
        const skew = Math.max(-5, Math.min(5, lenis.velocity * 0.08));
        marquee.style.transform = Math.abs(skew) < 0.05 ? '' : `skewX(${skew.toFixed(2)}deg)`;
      }
      if (bar) bar.style.transform = `scaleX(${lenis.progress || 0})`;
    });

    // Nav links start their own smooth scroll, so drop leftover wheel inertia first.
    const settle = () => {
      if (lenis.isScrolling === 'smooth') lenis.scrollTo(lenis.scroll, { immediate: true });
    };
    document.addEventListener('click', settle, true);

    return () => {
      document.removeEventListener('click', settle, true);
      lenis.destroy();
    };
  }, [isAdmin]);

  // Reveal elements as they enter the viewport
  useEffect(() => {
    if (isAdmin || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const seen = new WeakSet<Element>();
    const waiting = new Set<HTMLElement>();
    const timers = new Set<ReturnType<typeof setTimeout>>();

    const clear = (el: HTMLElement) => {
      el.removeAttribute('data-fx');
      el.removeAttribute('data-fx-on');
      el.style.removeProperty('--fx-delay');
      waiting.delete(el);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const perParent = new Map<Element | null, number>();
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.intersectionRatio < 0.12 && entry.intersectionRect.height < 120) continue;

          const el = entry.target as HTMLElement;
          const order = perParent.get(el.parentElement) ?? 0;
          perParent.set(el.parentElement, order + 1);
          const delay = curtainDelay() + Math.min(order, MAX_STAGGER) * STAGGER_MS;

          observer.unobserve(el);
          el.style.setProperty('--fx-delay', `${delay}ms`);
          el.setAttribute('data-fx-on', '');

          // Hand the element back untouched once its animation is over
          const timer = setTimeout(() => {
            timers.delete(timer);
            clear(el);
          }, delay + LONGEST_EFFECT_MS);
          timers.add(timer);
        }
      },
      { threshold: [0, 0.12, 0.3] }
    );

    const register = (el: HTMLElement, skipVisible: boolean) => {
      if (seen.has(el)) return;
      seen.add(el);
      if (skipVisible) {
        // Already painted for the visitor: hiding it now would flash
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) return;
      }
      const match = REVEALS.find(([selector]) => el.matches(selector));
      if (!match) return;
      el.setAttribute('data-fx', match[1]);
      waiting.add(el);
      observer.observe(el);
    };

    const scan = (root: ParentNode, skipVisible: boolean) =>
      root.querySelectorAll<HTMLElement>(ALL_REVEALS).forEach((el) => register(el, skipVisible));

    scan(document, true);

    // Sections that load from the API, tab switches and route changes add elements later
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches(ALL_REVEALS)) register(node, false);
          if (node.firstElementChild) scan(node, false);
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      timers.forEach(clearTimeout);
      waiting.forEach(clear);
    };
  }, [isAdmin]);

  if (isAdmin) return null;
  return (
    <>
      <div ref={progressRef} className="fx-progress" aria-hidden="true" />
      <TextFx />
    </>
  );
}
