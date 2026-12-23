'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { curtainDelay } from './curtain';
import './text-fx.css';

type TextEffect = 'words' | 'wipe' | 'soft';

/** Headings that already have their own animation (ScrambleText and so on) are left out. */
const TEXTS: Array<[selector: string, effect: TextEffect]> = [
  // Headings
  ['.services-hero-title', 'words'],
  ['.cta-banner-title', 'words'],
  ['.ref-service-name', 'words'],
  ['.ref-simple-degree-title', 'words'],
  ['.point-title-text', 'words'],
  ['.ref-status-eyebrow', 'words'],
  ['.service-card-title', 'words'],
  ['.course-split-title', 'words'],
  // Labels and one-line titles
  ['.ref-service-eyebrow-tag', 'wipe'],
  ['.ref-exp-deliverables-header', 'wipe'],
  ['.ref-clean-project-title', 'wipe'],
  ['.project-card-title', 'wipe'],
  ['.services-hero-eyebrow', 'wipe'],
  ['.service-card-category', 'wipe'],
  ['.course-split-eyebrow', 'wipe'],
  ['.ref-visiting-tag', 'wipe'],
  // Supporting lines
  ['.services-hero-desc', 'soft'],
  ['.ref-status-desc', 'soft'],
  ['.point-desc-text', 'soft'],
];
const ALL_TEXTS = TEXTS.map(([selector]) => selector).join(',');

/** Paragraphs whose words light up with the scroll position */
const READING = '.ref-services-subtitle, .ref-exp-overview-desc, .cta-banner-desc, .service-card-overview';

const MAGNETS =
  '.btn-primary, .btn-secondary, .nav-talk-btn, .ref-action-pill-btn, .ref-view-all-pill-btn, .cta-primary-btn, .cta-secondary-btn, .hero-social-circle';

const AFTER_CARD_MS = 160;
const WORD_MS = 60;
const EFFECT_MS = 1000;

const textNodes = (root: Element) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  return nodes;
};

/**
 * Wraps every word for the length of the animation. React's own text nodes are
 * kept and put back by the returned function, so later updates still work.
 */
function splitWords(el: HTMLElement) {
  let index = 0;
  const swaps: Array<[wrapper: HTMLElement, original: Text]> = [];

  for (const node of textNodes(el)) {
    if (!node.data.trim()) continue;
    const wrapper = document.createElement('span');
    wrapper.style.display = 'contents';
    for (const part of node.data.split(/(\s+)/)) {
      if (!part) continue;
      if (!part.trim()) {
        wrapper.append(part);
        continue;
      }
      const mask = document.createElement('span');
      const word = document.createElement('span');
      mask.className = 'fx-word';
      word.textContent = part;
      word.style.setProperty('--fx-i', String(index++));
      mask.append(word);
      wrapper.append(mask);
    }
    node.replaceWith(wrapper);
    swaps.push([wrapper, node]);
  }

  return {
    count: index,
    restore: () => swaps.forEach(([wrapper, node]) => wrapper.parentNode && wrapper.replaceWith(node)),
  };
}

export default function TextFx() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin') ?? false;

  useEffect(() => {
    if (isAdmin || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    /* ---------- Entrances ---------- */
    const seen = new WeakSet<Element>();
    const active = new Map<HTMLElement, { count: number; restore: () => void }>();
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const held = new Set<HTMLElement>();
    let heldFrame = 0;

    const clear = (el: HTMLElement) => {
      active.get(el)?.restore();
      active.delete(el);
      el.removeAttribute('data-fx-text');
      el.removeAttribute('data-fx-text-on');
      el.style.removeProperty('--fx-text-delay');
    };

    const play = (el: HTMLElement) => {
      const card = el.closest<HTMLElement>('[data-fx]');
      if (card && !card.hasAttribute('data-fx-on')) {
        // The card around this text is still hidden: start together with it
        held.add(el);
        return;
      }
      held.delete(el);
      const delay = card
        ? (parseFloat(card.style.getPropertyValue('--fx-delay')) || 0) + AFTER_CARD_MS
        : curtainDelay();
      el.style.setProperty('--fx-text-delay', `${delay}ms`);
      el.setAttribute('data-fx-text-on', '');
      const timer = setTimeout(() => {
        timers.delete(timer);
        clear(el);
      }, delay + (active.get(el)?.count ?? 0) * WORD_MS + EFFECT_MS);
      timers.add(timer);
    };

    const releaseHeld = () => {
      held.forEach((el) => (el.isConnected ? play(el) : held.delete(el)));
      heldFrame = held.size ? requestAnimationFrame(releaseHeld) : 0;
    };

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        play(entry.target as HTMLElement);
      }
      if (held.size && !heldFrame) heldFrame = requestAnimationFrame(releaseHeld);
    });

    const register = (el: HTMLElement, skipVisible: boolean) => {
      if (seen.has(el)) return;
      seen.add(el);
      if (skipVisible) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) return;
      }
      const effect = TEXTS.find(([selector]) => el.matches(selector))?.[1];
      if (!effect) return;
      el.setAttribute('data-fx-seen', '');
      el.setAttribute('data-fx-text', effect);
      active.set(el, effect === 'words' ? splitWords(el) : { count: 0, restore: () => {} });
      observer.observe(el);
    };

    /* ---------- Reading paragraphs ---------- */
    const canHighlight = typeof Highlight !== 'undefined' && 'highlights' in CSS;
    const onScreen = new Set<HTMLElement>();
    const unread = canHighlight ? new Highlight() : null;
    const reading = canHighlight ? new Highlight() : null;
    if (unread && reading) {
      CSS.highlights.set('fx-unread', unread);
      CSS.highlights.set('fx-reading', reading);
    }
    let readFrame = 0;

    const paint = () => {
      readFrame = 0;
      if (!unread || !reading) return;
      unread.clear();
      reading.clear();
      const vh = window.innerHeight;
      const maxScroll = document.documentElement.scrollHeight - vh;
      onScreen.forEach((el) => {
        if (!el.isConnected) return onScreen.delete(el);
        const top = el.getBoundingClientRect().top + window.scrollY;
        // Already readable before any scrolling: leave it alone
        if (top < vh * 0.94) return;
        // Always finishes, even for text near the bottom of the page
        const end = Math.max(0, Math.min(top - vh * 0.58, maxScroll - 8));
        const start = Math.min(top - vh * 0.94, end - 160);
        const progress = (window.scrollY - start) / (end - start);
        if (progress >= 1) return;

        const nodes = textNodes(el);
        const total = nodes.reduce((sum, node) => sum + node.data.length, 0);
        const lit = Math.max(0, progress) * total;
        let offset = 0;
        for (const node of nodes) {
          for (const match of Array.from(node.data.matchAll(/\S+/g))) {
            const at = offset + match.index!;
            if (at + match[0].length <= lit - 14) continue;
            const range = new StaticRange({
              startContainer: node,
              startOffset: match.index!,
              endContainer: node,
              endOffset: match.index! + match[0].length,
            });
            (at <= lit && progress > 0 ? reading : unread).add(range);
          }
          offset += node.data.length;
        }
      });
    };
    const queuePaint = () => {
      if (onScreen.size && !readFrame) readFrame = requestAnimationFrame(paint);
    };
    const readObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) onScreen.add(el);
        else onScreen.delete(el);
      }
      if (!readFrame) readFrame = requestAnimationFrame(paint);
    });
    window.addEventListener('scroll', queuePaint, { passive: true });

    /* ---------- Find text, now and as sections load ---------- */
    const scan = (root: ParentNode, skipVisible: boolean) => {
      root.querySelectorAll<HTMLElement>(ALL_TEXTS).forEach((el) => register(el, skipVisible));
      if (canHighlight) root.querySelectorAll(READING).forEach((el) => readObserver.observe(el));
    };
    scan(document, true);

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement) || !node.parentElement) return;
          if (node.matches(ALL_TEXTS)) register(node, false);
          if (canHighlight && node.matches(READING)) readObserver.observe(node);
          if (node.firstElementChild) scan(node, false);
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    /* ---------- Magnetic buttons (mouse only) ---------- */
    let magnet: HTMLElement | null = null;
    const release = () => {
      magnet?.style.removeProperty('--fx-mx');
      magnet?.style.removeProperty('--fx-my');
      magnet = null;
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(MAGNETS) : null;
      if (target !== magnet) release();
      if (!target) return;
      magnet = target;
      target.setAttribute('data-fx-magnet', '');
      const rect = target.getBoundingClientRect();
      const pull = (point: number, start: number, size: number) =>
        `${(((point - start) / size - 0.5) * 10).toFixed(1)}px`;
      target.style.setProperty('--fx-mx', pull(event.clientX, rect.left, rect.width));
      target.style.setProperty('--fx-my', pull(event.clientY, rect.top, rect.height));
    };
    document.addEventListener('pointermove', onPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);

    return () => {
      mutations.disconnect();
      observer.disconnect();
      readObserver.disconnect();
      window.removeEventListener('scroll', queuePaint);
      document.removeEventListener('pointermove', onPointer);
      document.documentElement.removeEventListener('pointerleave', release);
      release();
      cancelAnimationFrame(readFrame);
      cancelAnimationFrame(heldFrame);
      timers.forEach(clearTimeout);
      active.forEach((_, el) => clear(el));
      if (canHighlight) {
        CSS.highlights.delete('fx-unread');
        CSS.highlights.delete('fx-reading');
      }
    };
  }, [isAdmin]);

  return null;
}
